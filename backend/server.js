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

function cacheDocText(uri, text) {
  if (!uri || !text) return
  if (docTextCache.size >= 20) {
    const oldestKey = docTextCache.keys().next().value
    docTextCache.delete(oldestKey)
  }
  docTextCache.set(uri, text)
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

    return res.json({
      fileUri,
      mimeType,
      fileName: req.file.originalname,
      sizeBytes: req.file.size,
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

async function generateWithRetry(ai, contents, config) {
  let lastError
  for (const model of MODEL_CANDIDATES) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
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
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)))
      }
    }
  }
  throw lastError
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

  const trimmedDoc = documentText.slice(0, 60000)
  const messages = [
    {
      role: 'system',
      content: `${systemInstruction} Return ONLY a valid JSON object with keys "answer", "page", and "quote".`,
    },
    {
      role: 'user',
      content: `Document content:\n${trimmedDoc}`,
    },
    ...history.slice(-4).map((item) => ({
      role: item.role === 'user' ? 'user' : 'assistant',
      content: item.text,
    })),
    {
      role: 'user',
      content: `Question: ${question.trim()}`,
    },
  ]

  const response = await fetch(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.2,
        max_tokens: 700,
        response_format: { type: 'json_object' },
      }),
    },
  )

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error?.message || 'Groq request failed.')
  }

  const rawText = data.choices?.[0]?.message?.content || '{}'
  return JSON.parse(rawText)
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

    const cachedText = docTextCache.get(fileUri)
    const isLocalOnly = fileUri.startsWith('local-pdf-')

    if (!isLocalOnly && process.env.GEMINI_API_KEY?.trim()) {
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

        const response = await generateWithRetry(ai, contents, {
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
            },
            required: ['answer', 'page', 'quote'],
          },
        })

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
          provider: 'gemini',
        })
      } catch (geminiErr) {
        if (!cachedText || !process.env.GROQ_API_KEY?.trim()) {
          throw geminiErr
        }
      }
    }

    if (cachedText && process.env.GROQ_API_KEY?.trim()) {
      const parsed = await askWithGroq({
        documentText: cachedText,
        question,
        history,
        systemInstruction,
      })

      return res.json({
        answer: parsed.answer || 'No answer returned.',
        page: parsed.page || '',
        quote: parsed.quote || '',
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

app.listen(port, () => {
  console.log(`SagotKita backend listening on http://localhost:${port}`)
})
