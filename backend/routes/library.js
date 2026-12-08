import { Router } from 'express'
import { requireUser } from '../middleware/auth.js'
import { FILE_BUCKET, supabaseAdmin } from '../lib/supabase.js'
import { toClientMessage } from '../lib/usage.js'

const router = Router()

function toClientDocument(d) {
  return {
    id: d.id,
    fileName: d.file_name,
    mimeType: d.mime_type,
    sizeBytes: Number(d.size_bytes) || 0,
    pageCount: d.page_count || 0,
    chatCount: Array.isArray(d.chats) ? d.chats[0]?.count || 0 : 0,
    createdAt: d.created_at,
    lastOpenedAt: d.last_opened_at,
  }
}

async function findOwnedDocument(userId, documentId, columns = '*') {
  const { data, error } = await supabaseAdmin
    .from('documents')
    .select(columns)
    .eq('id', documentId)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data
}

async function loadMessages(chatId) {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .select('id, role, content, page, quote, follow_ups, created_at')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return (data || []).map(toClientMessage)
}

function sendError(res, err, fallback) {
  return res.status(500).json({
    error: err instanceof Error ? err.message : fallback,
  })
}

// ── Documents ──────────────────────────────────────────────

router.get('/documents', requireUser, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('documents')
      .select(
        'id, file_name, mime_type, size_bytes, page_count, created_at, last_opened_at, chats(count)',
      )
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return res.json({ documents: (data || []).map(toClientDocument) })
  } catch (err) {
    return sendError(res, err, 'Could not load your PDFs.')
  }
})

router.get('/documents/:id', requireUser, async (req, res) => {
  try {
    const doc = await findOwnedDocument(req.user.id, req.params.id)
    if (!doc) {
      return res
        .status(404)
        .json({ error: 'This file could not be found. It may have been deleted.' })
    }

    const { data: signed, error: signError } = await supabaseAdmin.storage
      .from(FILE_BUCKET)
      .createSignedUrl(doc.storage_path, 60 * 60)
    if (signError) throw new Error(signError.message)

    const requestedChat = String(req.query.chat || '')
    let chat = null
    if (requestedChat && requestedChat !== 'new') {
      const { data } = await supabaseAdmin
        .from('chats')
        .select('id')
        .eq('id', requestedChat)
        .eq('document_id', doc.id)
        .eq('user_id', req.user.id)
        .maybeSingle()
      chat = data
    } else if (!requestedChat) {
      const { data } = await supabaseAdmin
        .from('chats')
        .select('id')
        .eq('document_id', doc.id)
        .eq('user_id', req.user.id)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      chat = data
    }

    const messages = chat ? await loadMessages(chat.id) : []

    await supabaseAdmin
      .from('documents')
      .update({ last_opened_at: new Date().toISOString() })
      .eq('id', doc.id)

    return res.json({
      documentId: doc.id,
      chatId: chat?.id || null,
      fileName: doc.file_name,
      mimeType: doc.mime_type,
      pageCount: doc.page_count,
      overview: doc.overview || '',
      suggestedQuestions: Array.isArray(doc.suggested_questions)
        ? doc.suggested_questions
        : [],
      signedUrl: signed.signedUrl,
      messages,
    })
  } catch (err) {
    return sendError(res, err, 'Could not open this file.')
  }
})

router.get('/documents/:id/download', requireUser, async (req, res) => {
  try {
    const doc = await findOwnedDocument(
      req.user.id,
      req.params.id,
      'id, file_name, storage_path',
    )
    if (!doc) return res.status(404).json({ error: 'File not found.' })

    const { data, error } = await supabaseAdmin.storage
      .from(FILE_BUCKET)
      .createSignedUrl(doc.storage_path, 5 * 60, { download: doc.file_name })
    if (error) throw new Error(error.message)
    return res.json({ url: data.signedUrl })
  } catch (err) {
    return sendError(res, err, 'Could not prepare the download.')
  }
})

router.patch('/documents/:id', requireUser, async (req, res) => {
  try {
    const fileName = String(req.body?.fileName || '').trim().slice(0, 150)
    if (!fileName) return res.status(400).json({ error: 'Please enter a name.' })

    const { data, error } = await supabaseAdmin
      .from('documents')
      .update({ file_name: fileName })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select('id')
      .maybeSingle()
    if (error) throw new Error(error.message)
    if (!data) return res.status(404).json({ error: 'File not found.' })
    return res.json({ ok: true, fileName })
  } catch (err) {
    return sendError(res, err, 'Could not rename this file.')
  }
})

router.delete('/documents/:id', requireUser, async (req, res) => {
  try {
    const doc = await findOwnedDocument(
      req.user.id,
      req.params.id,
      'id, storage_path',
    )
    if (!doc) return res.status(404).json({ error: 'File not found.' })

    await supabaseAdmin.storage.from(FILE_BUCKET).remove([doc.storage_path])
    const { error } = await supabaseAdmin
      .from('documents')
      .delete()
      .eq('id', doc.id)
      .eq('user_id', req.user.id)
    if (error) throw new Error(error.message)
    return res.json({ ok: true })
  } catch (err) {
    return sendError(res, err, 'Could not delete this file.')
  }
})

// ── Chats ──────────────────────────────────────────────────

router.get('/chats', requireUser, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('chats')
      .select(
        'id, title, document_id, created_at, updated_at, documents(file_name), messages(id, role, content, page, quote, follow_ups, created_at)',
      )
      .eq('user_id', req.user.id)
      .order('updated_at', { ascending: false })
      .order('created_at', { referencedTable: 'messages', ascending: true })
      .limit(100)
    if (error) throw new Error(error.message)

    return res.json({
      chats: (data || []).map((c) => ({
        id: c.id,
        title: c.title || 'Untitled chat',
        documentId: c.document_id,
        fileName: c.documents?.file_name || 'Deleted file',
        createdAt: c.created_at,
        updatedAt: c.updated_at,
        messages: Array.isArray(c.messages)
          ? c.messages.map(toClientMessage)
          : [],
      })),
    })
  } catch (err) {
    return sendError(res, err, 'Could not load your chats.')
  }
})

router.get('/chats/:id', requireUser, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .select('id, role, content, page, quote, follow_ups, created_at')
      .eq('chat_id', req.params.id)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: true })
    if (error) throw new Error(error.message)

    return res.json({ messages: (data || []).map(toClientMessage) })
  } catch (err) {
    return sendError(res, err, 'Could not load this chat.')
  }
})

router.patch('/chats/:id', requireUser, async (req, res) => {
  try {
    const title = String(req.body?.title || '').trim().slice(0, 120)
    if (!title) return res.status(400).json({ error: 'Please enter a name.' })

    const { data, error } = await supabaseAdmin
      .from('chats')
      .update({ title })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select('id')
      .maybeSingle()
    if (error) throw new Error(error.message)
    if (!data) return res.status(404).json({ error: 'Chat not found.' })
    return res.json({ ok: true, title })
  } catch (err) {
    return sendError(res, err, 'Could not rename this chat.')
  }
})

router.delete('/chats/:id', requireUser, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('chats')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
    if (error) throw new Error(error.message)
    return res.json({ ok: true })
  } catch (err) {
    return sendError(res, err, 'Could not delete this chat.')
  }
})

router.delete('/chats', requireUser, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('chats')
      .delete()
      .eq('user_id', req.user.id)
    if (error) throw new Error(error.message)
    return res.json({ ok: true })
  } catch (err) {
    return sendError(res, err, 'Could not clear your chat history.')
  }
})

export default router
