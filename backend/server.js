import 'dotenv/config'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import cors from 'cors'
import express from 'express'
import multer from 'multer'
import { PDFParse } from 'pdf-parse'
import { GoogleGenAI, Type } from '@google/genai'

const app = express()
const port = Number(process.env.PORT) || 5000

app.use(cors())
app.use(express.json({ limit: '2mb' }))

const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: 25 * 1024 * 1024 },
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

function cacheDocText(uri, text) {
  if (!uri || !text) return
  if (docTextCache.size >= 20) {
    const oldestKey = docTextCache.keys().next().value
    docTextCache.delete(oldestKey)
  }
  const rawPages = text.split(/\n\n(?=\[Page \d+\])/)
  const pages = rawPages.map((p) => ({
    text: p,
    lower: p.toLowerCase(),
  }))
  docTextCache.set(uri, { fullText: text, pages })
}

async function extractPdfText(filePath) {
  const buffer = await fs.readFile(filePath)
  const parser = new PDFParse({ data: buffer })
  try {
    const result = await parser.getText()
    if (Array.isArray(result?.pages) && result.pages.length > 0) {
      return result.pages
        .map((p, idx) => `[Page ${p.num || idx + 1}]\n${p.text || ''}`)
        .join('\n\n')
    }
    return result?.text || ''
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

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    hasGroqKey: Boolean(process.env.GROQ_API_KEY?.trim()),
  })
})

app.post('/api/upload', upload.single('file'), async (req, res) => {
  const tempPath = req.file?.path
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' })
    }

    const isPdf = req.file.mimetype === 'application/pdf'
    const textPromise = isPdf
      ? extractPdfText(tempPath).catch(() => '')
      : Promise.resolve('')

    let fileUri = ''
    let mimeType = req.file.mimetype

    if (process.env.GEMINI_API_KEY?.trim()) {
      try {
        const ai = getAiClient()
        const uploaded = await ai.files.upload({
          file: tempPath,
          config: {
            mimeType: req.file.mimetype,
            displayName: req.file.originalname,
          },
        })

        let fileInfo = uploaded
        let attempts = 0
        while (fileInfo.state === 'PROCESSING' && attempts < 60) {
          await new Promise((r) => setTimeout(r, 300))
          fileInfo = await ai.files.get({ name: fileInfo.name })
          attempts += 1
        }

        if (fileInfo.state !== 'FAILED') {
          fileUri = fileInfo.uri
          mimeType = fileInfo.mimeType || req.file.mimetype
        }
      } catch (geminiErr) {
        if (!isPdf || !process.env.GROQ_API_KEY?.trim()) {
          throw geminiErr
        }
      }
    }

    const extractedText = await textPromise
    if (!fileUri) {
      if (isPdf && extractedText && process.env.GROQ_API_KEY?.trim()) {
        fileUri = `local-pdf-${Date.now()}`
      } else {
        throw new Error(
          'Could not upload file. Add GEMINI_API_KEY (or GROQ_API_KEY for text PDFs) in backend/.env.',
        )
      }
    }

    if (extractedText) {
      cacheDocText(fileUri, extractedText)
    }

    const brief = await generateQuickOverview(
      extractedText,
      req.file.originalname,
    )

    return res.json({
      fileUri,
      mimeType,
      fileName: req.file.originalname,
      sizeBytes: req.file.size,
      overview: brief.overview,
      suggestedQuestions: brief.suggestedQuestions,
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
          // Try next model on 404/unsupported; otherwise throw immediately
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
      // Sample evenly across the document for summaries/key points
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
  try {
    const {
      fileUri,
      mimeType,
      question,
      history = [],
      language = 'Taglish',
      length = 'Short',
    } = req.body || {}

    if (!fileUri || !mimeType || !question?.trim()) {
      return res.status(400).json({
        error: 'fileUri, mimeType, and question are required.',
      })
    }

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

    const cachedDoc = docTextCache.get(fileUri)
    const isLocalOnly = fileUri.startsWith('local-pdf-')
    const hasGroqFallback = Boolean(cachedDoc && process.env.GROQ_API_KEY?.trim())
    const geminiCoolingDown = hasGroqFallback && Date.now() < geminiCooldownUntil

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

        return res.json({
          answer: parsed.answer || 'No answer returned.',
          page: parsed.page || '',
          quote: parsed.quote || '',
          followUps: Array.isArray(parsed.followUps)
            ? parsed.followUps.slice(0, 3)
            : [],
          provider: 'gemini',
        })
      } catch (geminiErr) {
        if (!hasGroqFallback) {
          throw geminiErr
        }
        if (isTransientError(geminiErr)) {
          geminiCooldownUntil = Date.now() + 60_000
        }
      }
    }

    if (hasGroqFallback) {
      const parsed = await askWithGroq({
        documentText: cachedDoc,
        question,
        history,
        systemInstruction,
      })

      return res.json({
        answer: parsed.answer || 'No answer returned.',
        page: parsed.page || '',
        quote: parsed.quote || '',
        followUps: Array.isArray(parsed.followUps)
          ? parsed.followUps.slice(0, 3)
          : [],
        provider: 'groq',
      })
    }

    throw new Error(
      'No available AI provider could answer right now. Please try again.',
    )
  } catch (err) {
    return res.status(503).json({
      error: formatFriendlyError(err),
    })
  }
})

app.use((err, _req, res, _next) => {
  res.status(400).json({
    error: err instanceof Error ? err.message : 'Request failed.',
  })
})

app.listen(port, () => {
  console.log(`SagotKita backend listening on http://localhost:${port}`)
})
