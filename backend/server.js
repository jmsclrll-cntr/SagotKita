import 'dotenv/config'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import cors from 'cors'
import express from 'express'
import multer from 'multer'
import { PDFParse } from 'pdf-parse'
import { GoogleGenAI, Type } from '@google/genai'
import {
  ABSOLUTE_MAX_FILE_BYTES,
  AUTO_DELETE_DAYS,
  LEGACY_MAX_FILE_BYTES,
  PLAN_LIMITS,
  formatBytes,
  getLimits,
  refundGuestQuestion,
  reserveGuestQuestion,
} from './lib/limits.js'
import {
  FILE_BUCKET,
  getOrCreateProfile,
  isDatabaseEnabled,
  supabaseAdmin,
} from './lib/supabase.js'
import { getUsageSummary } from './lib/usage.js'
import { attachUser } from './middleware/auth.js'
import accountRouter from './routes/account.js'
import libraryRouter from './routes/library.js'

const app = express()
const port = Number(process.env.PORT) || 5000

app.use(cors())
app.use(express.json({ limit: '2mb' }))
app.use(attachUser)

const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: ABSOLUTE_MAX_FILE_BYTES },
  fileFilter: (_req, file, cb) => {
    const allowed =
      file.mimetype === 'application/pdf' ||
      file.mimetype.startsWith('image/')
    if (!allowed) {
      cb(new Error('Only PDF and image files are supported.'))
      return
    }
    cb(null, true)
  },
})

const docTextCache = new Map()
let geminiCooldownUntil = 0

function cacheDocText(key, text) {
  if (!key || !text) return
  if (docTextCache.size >= 30) {
    const oldestKey = docTextCache.keys().next().value
    docTextCache.delete(oldestKey)
  }
  const rawPages = text.split(/\n\n(?=\[Page \d+\])/)
  const pages = rawPages.map((p) => ({
    text: p,
    lower: p.toLowerCase(),
  }))
  docTextCache.set(key, { fullText: text, pages })
}

async function extractPdfInfo(filePath) {
  const buffer = await fs.readFile(filePath)
  const parser = new PDFParse({ data: buffer })
  try {
    const result = await parser.getText()
    if (Array.isArray(result?.pages) && result.pages.length > 0) {
      const pageList = result.pages.map((p, idx) => ({
        pageNumber: p.num || idx + 1,
        content: p.text || '',
      }))
      const text = pageList
        .map((p) => `[Page ${p.pageNumber}]\n${p.content}`)
        .join('\n\n')
      return { text, pageCount: pageList.length, pageList }
    }
    const text = result?.text || ''
    return {
      text,
      pageCount: text ? 1 : 0,
      pageList: text ? [{ pageNumber: 1, content: text }] : [],
    }
  } finally {
    await parser.destroy().catch(() => {})
  }
}

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is missing. Add it to backend/.env and restart the server.',
    )
  }
  return new GoogleGenAI({ apiKey })
}

async function uploadToGemini(filePath, mimeType, displayName) {
  const ai = getAiClient()
  const uploaded = await ai.files.upload({
    file: filePath,
    config: { mimeType, displayName },
  })

  let fileInfo = uploaded
  let attempts = 0
  while (fileInfo.state === 'PROCESSING' && attempts < 60) {
    await new Promise((r) => setTimeout(r, 300))
    fileInfo = await ai.files.get({ name: fileInfo.name })
    attempts += 1
  }

  if (fileInfo.state === 'FAILED') {
    throw new Error('Gemini failed to process this file.')
  }

  return {
    fileUri: fileInfo.uri,
    mimeType: fileInfo.mimeType || mimeType,
    expiresAt: new Date(Date.now() + 47 * 60 * 60 * 1000).toISOString(),
  }
}

async function loadDocumentPagesFromDb(documentId) {
  const { data, error } = await supabaseAdmin
    .from('document_pages')
    .select('page_number, content')
    .eq('document_id', documentId)
    .order('page_number', { ascending: true })
  if (error || !data?.length) return null

  const text = data
    .map((p) => `[Page ${p.page_number}]\n${p.content || ''}`)
    .join('\n\n')
  cacheDocText(`doc:${documentId}`, text)
  return docTextCache.get(`doc:${documentId}`)
}

async function ensureFreshGeminiUri(doc) {
  const now = Date.now()
  const expiresMs = doc.gemini_expires_at
    ? new Date(doc.gemini_expires_at).getTime()
    : 0
  if (doc.gemini_file_uri && expiresMs > now + 5 * 60 * 1000) {
    return doc.gemini_file_uri
  }
  if (!process.env.GEMINI_API_KEY?.trim() || !doc.storage_path) {
    return ''
  }

  const { data: blob, error } = await supabaseAdmin.storage
    .from(FILE_BUCKET)
    .download(doc.storage_path)
  if (error || !blob) return ''

  const tempFile = path.join(os.tmpdir(), `sk-reupload-${doc.id}-${Date.now()}`)
  try {
    const buffer = Buffer.from(await blob.arrayBuffer())
    await fs.writeFile(tempFile, buffer)
    const uploaded = await uploadToGemini(tempFile, doc.mime_type, doc.file_name)
    await supabaseAdmin
      .from('documents')
      .update({
        gemini_file_uri: uploaded.fileUri,
        gemini_expires_at: uploaded.expiresAt,
      })
      .eq('id', doc.id)
    return uploaded.fileUri
  } finally {
    await fs.unlink(tempFile).catch(() => {})
  }
}

function getFileExtension(fileName, mimeType) {
  const ext = path.extname(fileName || '').toLowerCase()
  if (ext && /^[.][a-z0-9]{1,8}$/.test(ext)) return ext
  if (mimeType === 'application/pdf') return '.pdf'
  if (mimeType === 'image/png') return '.png'
  if (mimeType === 'image/webp') return '.webp'
  return '.jpg'
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    hasGroqKey: Boolean(process.env.GROQ_API_KEY?.trim()),
    hasDatabase: isDatabaseEnabled,
  })
})

app.post('/api/upload', upload.single('file'), async (req, res) => {
  const tempPath = req.file?.path
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' })
    }

    const isPdf = req.file.mimetype === 'application/pdf'
    let profile = null
    let limits = null

    if (isDatabaseEnabled) {
      if (req.user) {
        profile = await getOrCreateProfile(req.user)
        limits = getLimits(profile.plan)
      } else {
        limits = PLAN_LIMITS.guest
      }

      if (req.file.size > limits.maxFileBytes) {
        return res.status(400).json({
          error: `File is too large. Your plan allows up to ${formatBytes(limits.maxFileBytes)} per file.`,
        })
      }

      if (req.user) {
        const usage = await getUsageSummary(req.user.id, profile.plan)
        if (usage.documentCount >= limits.maxDocuments) {
          return res.status(400).json({
            error: `You reached the limit of ${limits.maxDocuments} saved PDFs. Delete an older PDF in Profile → My PDFs to upload a new one.`,
          })
        }
        if (usage.storageUsed + req.file.size > limits.maxStorageBytes) {
          return res.status(400).json({
            error: `Not enough storage left (${formatBytes(usage.storageUsed)} of ${formatBytes(limits.maxStorageBytes)} used). Delete an older PDF to free space.`,
          })
        }
      }
    } else if (req.file.size > LEGACY_MAX_FILE_BYTES) {
      return res.status(400).json({
        error: `File is too large. Maximum size is ${formatBytes(LEGACY_MAX_FILE_BYTES)}.`,
      })
    }

    const pdfInfoPromise = isPdf
      ? extractPdfInfo(tempPath).catch(() => ({
          text: '',
          pageCount: 0,
          pageList: [],
        }))
      : Promise.resolve({ text: '', pageCount: 1, pageList: [] })

    const pdfInfo = await pdfInfoPromise
    if (isDatabaseEnabled && isPdf && limits && pdfInfo.pageCount > limits.maxPages) {
      return res.status(400).json({
        error: `This PDF has ${pdfInfo.pageCount} pages, which exceeds your limit of ${limits.maxPages} pages.`,
      })
    }

    const extractedText = pdfInfo.text
    const shouldPersist = Boolean(isDatabaseEnabled && req.user && profile)
    const documentId = shouldPersist ? crypto.randomUUID() : null
    const ext = getFileExtension(req.file.originalname, req.file.mimetype)
    const storagePath = shouldPersist ? `${req.user.id}/${documentId}${ext}` : ''

    // Run Gemini upload, overview generation, and Supabase Storage upload in parallel
    const geminiPromise = process.env.GEMINI_API_KEY?.trim()
      ? uploadToGemini(
          tempPath,
          req.file.mimetype,
          req.file.originalname,
        ).catch((geminiErr) => {
          if (!isPdf || !process.env.GROQ_API_KEY?.trim()) {
            throw geminiErr
          }
          return null
        })
      : Promise.resolve(null)

    const briefPromise = generateQuickOverview(
      extractedText,
      req.file.originalname,
    )

    const storagePromise = shouldPersist
      ? fs.readFile(tempPath).then(async (fileBuffer) => {
          const { error: storageError } = await supabaseAdmin.storage
            .from(FILE_BUCKET)
            .upload(storagePath, fileBuffer, {
              contentType: req.file.mimetype,
              upsert: false,
            })
          if (storageError) throw new Error(storageError.message)
        })
      : Promise.resolve()

    const [geminiResult, brief] = await Promise.all([
      geminiPromise,
      briefPromise,
      storagePromise,
    ])

    let fileUri = geminiResult?.fileUri || ''
    const mimeType = geminiResult?.mimeType || req.file.mimetype
    const geminiExpiresAt = geminiResult?.expiresAt || null

    if (!fileUri) {
      if (isPdf && extractedText && process.env.GROQ_API_KEY?.trim()) {
        fileUri = `local-pdf-${Date.now()}`
      } else {
        if (shouldPersist) {
          await supabaseAdmin.storage.from(FILE_BUCKET).remove([storagePath])
        }
        throw new Error(
          'Could not upload file. Add GEMINI_API_KEY (or GROQ_API_KEY for text PDFs) in backend/.env.',
        )
      }
    }

    if (extractedText) {
      cacheDocText(fileUri, extractedText)
    }

    // Persist metadata & extracted pages for signed-in users
    if (shouldPersist) {
      const { error: docError } = await supabaseAdmin.from('documents').insert({
        id: documentId,
        user_id: req.user.id,
        file_name: req.file.originalname,
        storage_path: storagePath,
        mime_type: mimeType,
        size_bytes: req.file.size,
        page_count: pdfInfo.pageCount || (isPdf ? 0 : 1),
        overview: brief.overview,
        suggested_questions: brief.suggestedQuestions,
        gemini_file_uri: fileUri.startsWith('local-pdf-') ? null : fileUri,
        gemini_expires_at: fileUri.startsWith('local-pdf-')
          ? null
          : geminiExpiresAt,
      })

      if (docError) {
        await supabaseAdmin.storage.from(FILE_BUCKET).remove([storagePath])
        throw new Error(docError.message)
      }

      if (pdfInfo.pageList.length > 0) {
        const rows = pdfInfo.pageList.map((p) => ({
          document_id: documentId,
          page_number: p.pageNumber,
          content: p.content,
        }))
        const inserts = []
        for (let i = 0; i < rows.length; i += 50) {
          inserts.push(
            supabaseAdmin.from('document_pages').insert(rows.slice(i, i + 50)),
          )
        }
        await Promise.all(inserts)
        cacheDocText(`doc:${documentId}`, extractedText)
      }

      const usage = await getUsageSummary(req.user.id, profile.plan)

      return res.json({
        documentId,
        fileUri,
        mimeType,
        fileName: req.file.originalname,
        sizeBytes: req.file.size,
        pageCount: pdfInfo.pageCount,
        overview: brief.overview,
        suggestedQuestions: brief.suggestedQuestions,
        saved: true,
        usage,
      })
    }

    return res.json({
      fileUri,
      mimeType,
      fileName: req.file.originalname,
      sizeBytes: req.file.size,
      pageCount: pdfInfo.pageCount,
      overview: brief.overview,
      suggestedQuestions: brief.suggestedQuestions,
      saved: false,
    })
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to upload file.',
    })
  } finally {
    if (tempPath) {
      await fs.unlink(path.resolve(tempPath)).catch(() => {})
    }
  }
})

const MODEL_CANDIDATES = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-flash-latest',
]

function isTransientError(err) {
  const msg = err instanceof Error ? err.message : String(err)
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('RESOURCE_EXHAUSTED')
  )
}

function formatFriendlyError(err) {
  const msg = err instanceof Error ? err.message : 'Failed to answer question.'
  if (isTransientError(err)) {
    if (!process.env.GROQ_API_KEY?.trim()) {
      return 'Gemini is temporarily busy due to high demand. Add GROQ_API_KEY to backend/.env (and restart the backend) for automatic fallback, or try again in a few seconds.'
    }
    return 'Gemini is temporarily busy due to high demand. Please re-upload the PDF or try asking again in a few seconds.'
  }
  return msg
}

async function generateWithRetry(ai, contents, config, maxAttempts = 2) {
  let lastError
  for (const model of MODEL_CANDIDATES) {
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        return await ai.models.generateContent({
          model,
          contents,
          config,
        })
      } catch (err) {
        lastError = err
        if (!isTransientError(err)) {
          const msg = err instanceof Error ? err.message : ''
          if (msg.includes('404') || msg.includes('NOT_FOUND')) {
            break
          }
          throw err
        }
        if (attempt + 1 < maxAttempts) {
          await new Promise((r) => setTimeout(r, 500 * (attempt + 1)))
        }
      }
    }
  }
  throw lastError
}

const GROQ_MODEL_CANDIDATES = [
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b',
]

function extractTruncatedField(text, fieldName) {
  const regex = new RegExp(`"${fieldName}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)`)
  const match = text.match(regex)
  if (!match) return ''
  try {
    return JSON.parse(`"${match[1]}"`)
  } catch {
    return match[1].replace(/\\n/g, '\n').replace(/\\"/g, '"')
  }
}

function extractJsonResponse(rawText) {
  const cleaned = String(rawText || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```json\s*/gi, '')
    .replace(/```/g, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1))
      } catch {
        // Fall through to truncated JSON extraction
      }
    }

    const answer = extractTruncatedField(cleaned, 'answer')
    if (answer) {
      return {
        answer,
        page: extractTruncatedField(cleaned, 'page'),
        quote: extractTruncatedField(cleaned, 'quote'),
      }
    }

    return { answer: cleaned || 'No answer returned.', page: '', quote: '' }
  }
}

function selectRelevantPages(cachedDoc, question, maxChars = 11000) {
  const fullText = typeof cachedDoc === 'string' ? cachedDoc : cachedDoc.fullText
  if (!fullText || fullText.length <= maxChars) {
    return fullText
  }

  const pages =
    typeof cachedDoc === 'string'
      ? fullText.split(/\n\n(?=\[Page \d+\])/).map((p) => ({
          text: p,
          lower: p.toLowerCase(),
        }))
      : cachedDoc.pages

  if (pages.length <= 1) {
    return fullText.slice(0, maxChars)
  }

  const qLower = question.toLowerCase()
  const isBroadQuery =
    /\b(summarize|summary|overview|key points|reviewer|about|topics)\b/.test(
      qLower,
    )

  const keywords = qLower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3)

  const scored = pages.map((page, idx) => {
    let score = idx === 0 ? 1 : 0
    if (!isBroadQuery) {
      for (const kw of keywords) {
        if (page.lower.includes(kw)) score += 3
      }
    } else {
      score += idx % Math.max(1, Math.floor(pages.length / 5)) === 0 ? 2 : 0
    }
    return { idx, text: page.text, score }
  })

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx)

  const picked = []
  let totalChars = 0
  for (const item of scored) {
    if (totalChars + item.text.length > maxChars && picked.length > 0) {
      continue
    }
    picked.push(item)
    totalChars += item.text.length
    if (totalChars >= maxChars) break
  }

  picked.sort((a, b) => a.idx - b.idx)
  return picked.map((p) => p.text).join('\n\n')
}

function buildLocalOverview(extractedText, fileName) {
  const clean = String(extractedText || '')
    .replace(/\[Page \d+\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  const overview = clean
    ? `${clean.slice(0, 180).trim()}${clean.length > 180 ? '…' : ''}`
    : `Ready to answer questions about ${fileName}.`

  return {
    overview,
    suggestedQuestions: [
      'What is this file all about?',
      'What are the key points?',
      'Explain this in simple terms',
    ],
  }
}

async function generateQuickOverview(extractedText, fileName) {
  const fallback = buildLocalOverview(extractedText, fileName)
  if (!extractedText) return fallback

  const snippet = extractedText.slice(0, 2500)
  const groqKey = process.env.GROQ_API_KEY?.trim()
  if (!groqKey) return fallback

  try {
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-20b',
          messages: [
            {
              role: 'system',
              content:
                'Return ONLY valid JSON with keys "overview" (1-2 short sentences describing what this document is about) and "suggestedQuestions" (array of 3 short, specific questions a reader can ask about this document, max 10 words each).',
            },
            {
              role: 'user',
              content: `File: ${fileName}\nExcerpt:\n${snippet}`,
            },
          ],
          temperature: 0.2,
          max_tokens: 260,
        }),
      },
    )

    if (!response.ok) return fallback
    const data = await response.json().catch(() => ({}))
    const parsed = extractJsonResponse(
      data.choices?.[0]?.message?.content || '{}',
    )
    const questions = Array.isArray(parsed.suggestedQuestions)
      ? parsed.suggestedQuestions
          .filter((q) => typeof q === 'string' && q.trim())
          .slice(0, 3)
      : []

    return {
      overview:
        typeof parsed.overview === 'string' && parsed.overview.trim()
          ? parsed.overview.trim()
          : fallback.overview,
      suggestedQuestions:
        questions.length > 0 ? questions : fallback.suggestedQuestions,
    }
  } catch {
    return fallback
  }
}

async function askWithGroq({
  documentText,
  question,
  history,
  systemInstruction,
}) {
  const groqKey = process.env.GROQ_API_KEY?.trim()
  if (!groqKey) {
    throw new Error('GROQ_API_KEY is not configured.')
  }

  const trimmedDoc = selectRelevantPages(documentText, question, 11000)
  const messages = [
    {
      role: 'system',
      content: `${systemInstruction} Keep "quote" to 1-2 short sentences (never copy an entire list or table of contents into "quote"). Also include "followUps": an array of 2 short follow-up questions (max 10 words each) based on the document. Respond with ONLY a valid JSON object (no markdown, no code fences) with exact keys "answer", "page", "quote", and "followUps".`,
    },
    {
      role: 'user',
      content: `Document content:\n${trimmedDoc}`,
    },
    ...history.slice(-2).map((item) => ({
      role: item.role === 'user' ? 'user' : 'assistant',
      content: item.text,
    })),
    {
      role: 'user',
      content: `Question: ${question.trim()}`,
    },
  ]

  let lastError = 'Groq request failed.'
  for (const model of GROQ_MODEL_CANDIDATES) {
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.2,
          max_tokens: 1400,
        }),
      },
    )

    const data = await response.json().catch(() => ({}))
    if (response.ok) {
      const rawText = data.choices?.[0]?.message?.content || '{}'
      return extractJsonResponse(rawText)
    }

    lastError = data.error?.message || `Groq request failed (${response.status}).`
  }

  throw new Error(lastError)
}

app.post('/api/ask', async (req, res) => {
  let reservedKind = null
  let reservedUserId = null

  try {
    const {
      documentId,
      chatId: incomingChatId,
      fileUri: incomingFileUri,
      mimeType: incomingMimeType,
      question,
      history = [],
      language: requestedLanguage,
      length: requestedLength,
    } = req.body || {}

    if (!question?.trim()) {
      return res.status(400).json({ error: 'Question is required.' })
    }

    let profile = null
    let savedDoc = null
    let fileUri = incomingFileUri || ''
    let mimeType = incomingMimeType || ''
    let cachedDoc = fileUri ? docTextCache.get(fileUri) : null

    // Enforce quotas & load saved document when Supabase is active
    if (isDatabaseEnabled) {
      if (req.user) {
        profile = await getOrCreateProfile(req.user)
        const limits = getLimits(profile.plan)

        const { data: reservedCount, error: reserveErr } =
          await supabaseAdmin.rpc('reserve_question', {
            p_user_id: req.user.id,
            p_limit: limits.questionsPerDay,
          })
        if (reserveErr) throw new Error(reserveErr.message)
        if (reservedCount === null) {
          return res.status(429).json({
            error: `You reached your daily limit of ${limits.questionsPerDay} questions. It resets at midnight.`,
          })
        }
        reservedKind = 'user'
        reservedUserId = req.user.id

        if (documentId) {
          const { data: doc, error: docErr } = await supabaseAdmin
            .from('documents')
            .select('*')
            .eq('id', documentId)
            .eq('user_id', req.user.id)
            .maybeSingle()
          if (docErr) throw new Error(docErr.message)
          if (!doc) {
            return res.status(404).json({ error: 'Document not found.' })
          }
          savedDoc = doc
          mimeType = doc.mime_type
          cachedDoc =
            docTextCache.get(`doc:${doc.id}`) ||
            (await loadDocumentPagesFromDb(doc.id))

          try {
            fileUri = await ensureFreshGeminiUri(doc)
          } catch {
            fileUri = doc.gemini_file_uri || ''
          }
        }
      } else {
        const guestCount = reserveGuestQuestion(req.ip)
        if (guestCount === null) {
          return res.status(429).json({
            error: `Guest limit reached (${PLAN_LIMITS.guest.questionsPerDay} questions/day). Sign in for free to get ${PLAN_LIMITS.free.questionsPerDay} questions per day and saved PDFs.`,
          })
        }
        reservedKind = 'guest'
      }
    }

    if (!fileUri && !cachedDoc) {
      return res.status(400).json({
        error: 'fileUri or documentId is required.',
      })
    }

    const language = requestedLanguage || profile?.language || 'Taglish'
    const length = requestedLength || profile?.answer_length || 'Short'

    const systemInstruction = [
      'You are SagotKita, an accurate document Q&A assistant.',
      'Read the attached file carefully (all text, tables, headings, and visual details).',
      'Answer STRICTLY based on the attached file. Do not use outside knowledge or guess.',
      'If the answer is not in the file, clearly say that it is not found in the document.',
      'Understand questions written in English, Filipino, or Taglish.',
      `Reply in ${language} and keep the answer ${length === 'Detailed' ? 'detailed and thorough' : 'concise and clear'}.`,
      'When the file is a PDF, cite the exact page number (e.g., "Page 4") where the answer is found. For single images, set page to "Image".',
      'Include a short verbatim quote or key phrase from the file that supports your answer.',
    ].join(' ')

    const isLocalOnly = !fileUri || fileUri.startsWith('local-pdf-')
    const hasGroqFallback = Boolean(cachedDoc && process.env.GROQ_API_KEY?.trim())
    const geminiCoolingDown = hasGroqFallback && Date.now() < geminiCooldownUntil

    let answerResult = null

    if (!isLocalOnly && !geminiCoolingDown && process.env.GEMINI_API_KEY?.trim()) {
      try {
        const ai = getAiClient()
        const contents = [
          {
            role: 'user',
            parts: [
              {
                fileData: {
                  fileUri,
                  mimeType,
                },
              },
              ...history.slice(-4).map((item) => ({
                text: `${item.role === 'user' ? 'User' : 'Assistant'}: ${item.text}`,
              })),
              { text: `Question: ${question.trim()}` },
            ],
          },
        ]

        const response = await generateWithRetry(
          ai,
          contents,
          {
            systemInstruction,
            temperature: 0.2,
            maxOutputTokens: 700,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                answer: {
                  type: Type.STRING,
                  description: 'Accurate answer grounded strictly in the file.',
                },
                page: {
                  type: Type.STRING,
                  description:
                    'Exact page citation like "Page 12", or "Image" if not a multi-page PDF, or "Not found".',
                },
                quote: {
                  type: Type.STRING,
                  description:
                    'Complete verbatim sentence(s) from the document supporting the answer (do not abbreviate with "..."), or empty string if not found.',
                },
                followUps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    '2 short follow-up questions (max 10 words each) the user might ask next about this document.',
                },
              },
              required: ['answer', 'page', 'quote', 'followUps'],
            },
          },
          hasGroqFallback ? 1 : 2,
        )

        const rawText = response.text || '{}'
        let parsed
        try {
          parsed = JSON.parse(rawText)
        } catch {
          parsed = { answer: rawText, page: '', quote: '' }
        }

        answerResult = {
          answer: parsed.answer || 'No answer returned.',
          page: parsed.page || '',
          quote: parsed.quote || '',
          followUps: Array.isArray(parsed.followUps)
            ? parsed.followUps.slice(0, 3)
            : [],
          provider: 'gemini',
        }
      } catch (geminiErr) {
        if (!hasGroqFallback) {
          throw geminiErr
        }
        if (isTransientError(geminiErr)) {
          geminiCooldownUntil = Date.now() + 60_000
        }
      }
    }

    if (!answerResult && hasGroqFallback) {
      const parsed = await askWithGroq({
        documentText: cachedDoc,
        question,
        history,
        systemInstruction,
      })

      answerResult = {
        answer: parsed.answer || 'No answer returned.',
        page: parsed.page || '',
        quote: parsed.quote || '',
        followUps: Array.isArray(parsed.followUps)
          ? parsed.followUps.slice(0, 3)
          : [],
        provider: 'groq',
      }
    }

    if (!answerResult) {
      throw new Error(
        'No available AI provider could answer right now. Please try again.',
      )
    }

    // Save chat messages if signed in and save_history is enabled
    let chatId = incomingChatId || null
    let usage = null

    if (isDatabaseEnabled && req.user && profile) {
      if (savedDoc && profile.save_history !== false) {
        const nowIso = new Date().toISOString()
        if (!chatId) {
          const { data: createdChat } = await supabaseAdmin
            .from('chats')
            .insert({
              document_id: savedDoc.id,
              user_id: req.user.id,
              title: question.trim().slice(0, 80),
            })
            .select('id')
            .single()
          chatId = createdChat?.id || null
        } else {
          await supabaseAdmin
            .from('chats')
            .update({ updated_at: nowIso })
            .eq('id', chatId)
            .eq('user_id', req.user.id)
        }

        if (chatId) {
          const { error: msgInsertErr } = await supabaseAdmin
            .from('messages')
            .insert([
              {
                chat_id: chatId,
                user_id: req.user.id,
                role: 'user',
                content: question.trim(),
                page: null,
                quote: null,
                follow_ups: [],
                provider: null,
              },
              {
                chat_id: chatId,
                user_id: req.user.id,
                role: 'assistant',
                content: answerResult.answer,
                page: answerResult.page || null,
                quote: answerResult.quote || null,
                follow_ups: answerResult.followUps || [],
                provider: answerResult.provider || null,
              },
            ])
          if (msgInsertErr) {
            console.error('Failed to save chat messages:', msgInsertErr.message)
          }
        }

        await supabaseAdmin
          .from('documents')
          .update({ last_opened_at: nowIso })
          .eq('id', savedDoc.id)
      }

      usage = await getUsageSummary(req.user.id, profile.plan)
    }

    return res.json({
      ...answerResult,
      chatId,
      usage,
    })
  } catch (err) {
    if (reservedKind === 'user' && reservedUserId && isDatabaseEnabled) {
      await supabaseAdmin
        .rpc('refund_question', { p_user_id: reservedUserId })
        .catch(() => {})
    } else if (reservedKind === 'guest') {
      refundGuestQuestion(req.ip)
    }

    return res.status(503).json({
      error: formatFriendlyError(err),
    })
  }
})

// Clean up saved PDFs not opened for AUTO_DELETE_DAYS
async function cleanupInactiveDocuments() {
  if (!isDatabaseEnabled || AUTO_DELETE_DAYS <= 0) return
  try {
    const cutoff = new Date(
      Date.now() - AUTO_DELETE_DAYS * 24 * 60 * 60 * 1000,
    ).toISOString()
    const { data: expired } = await supabaseAdmin
      .from('documents')
      .select('id, storage_path')
      .lt('last_opened_at', cutoff)
      .limit(100)

    if (!expired?.length) return
    const paths = expired.map((d) => d.storage_path).filter(Boolean)
    if (paths.length) {
      await supabaseAdmin.storage.from(FILE_BUCKET).remove(paths)
    }
    await supabaseAdmin
      .from('documents')
      .delete()
      .in(
        'id',
        expired.map((d) => d.id),
      )
  } catch {
    // Silent background cleanup
  }
}

app.use('/api', libraryRouter)
app.use('/api', accountRouter)

app.use((err, _req, res, _next) => {
  res.status(400).json({
    error: err instanceof Error ? err.message : 'Request failed.',
  })
})

app.listen(port, () => {
  console.log(`SagotKita backend listening on http://localhost:${port}`)
  if (isDatabaseEnabled) {
    cleanupInactiveDocuments()
    setInterval(cleanupInactiveDocuments, 12 * 60 * 60 * 1000)
  }
})
