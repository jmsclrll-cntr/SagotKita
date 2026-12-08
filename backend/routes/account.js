import { Router } from 'express'
import { requireUser } from '../middleware/auth.js'
import {
  FILE_BUCKET,
  getOrCreateProfile,
  supabaseAdmin,
} from '../lib/supabase.js'
import {
  getUsageSummary,
  toClientMessage,
  toClientProfile,
} from '../lib/usage.js'

const router = Router()

const LANGUAGES = ['Taglish', 'English', 'Tagalog']
const LENGTHS = ['Short', 'Detailed']

router.get('/me', requireUser, async (req, res) => {
  try {
    const profile = await getOrCreateProfile(req.user)
    const usage = await getUsageSummary(req.user.id, profile.plan)
    return res.json({ user: toClientProfile(profile, req.user), usage })
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Could not load your account.',
    })
  }
})

router.patch('/me', requireUser, async (req, res) => {
  try {
    await getOrCreateProfile(req.user)
    const body = req.body || {}
    const patch = { updated_at: new Date().toISOString() }

    if (typeof body.name === 'string' && body.name.trim()) {
      patch.full_name = body.name.trim().slice(0, 80)
    }
    if (typeof body.org === 'string') {
      patch.organization = body.org.trim().slice(0, 120)
    }
    if (typeof body.avatar === 'number' || body.avatar === null) {
      patch.avatar_id = body.avatar
    }
    if (LANGUAGES.includes(body.language)) patch.language = body.language
    if (LENGTHS.includes(body.answerLength)) patch.answer_length = body.answerLength
    if (typeof body.saveHistory === 'boolean') patch.save_history = body.saveHistory
    if (typeof body.emailUpdates === 'boolean') patch.email_updates = body.emailUpdates

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(patch)
      .eq('id', req.user.id)
      .select('*')
      .single()
    if (error) throw new Error(error.message)

    return res.json({ user: toClientProfile(data, req.user) })
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Could not save your changes.',
    })
  }
})

router.get('/me/export', requireUser, async (req, res) => {
  try {
    const profile = await getOrCreateProfile(req.user)
    const [docsResult, chatsResult, messagesResult] = await Promise.all([
      supabaseAdmin
        .from('documents')
        .select('id, file_name, mime_type, size_bytes, page_count, overview, created_at, last_opened_at')
        .eq('user_id', req.user.id),
      supabaseAdmin
        .from('chats')
        .select('id, title, document_id, created_at, updated_at')
        .eq('user_id', req.user.id),
      supabaseAdmin
        .from('messages')
        .select('id, chat_id, role, content, page, quote, follow_ups, created_at')
        .eq('user_id', req.user.id)
        .order('created_at', { ascending: true }),
    ])

    const messagesByChat = new Map()
    for (const m of messagesResult.data || []) {
      const list = messagesByChat.get(m.chat_id) || []
      list.push(toClientMessage(m))
      messagesByChat.set(m.chat_id, list)
    }

    return res.json({
      exportedAt: new Date().toISOString(),
      account: toClientProfile(profile, req.user),
      documents: docsResult.data || [],
      chats: (chatsResult.data || []).map((c) => ({
        ...c,
        messages: messagesByChat.get(c.id) || [],
      })),
    })
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Could not prepare your data.',
    })
  }
})

router.delete('/me', requireUser, async (req, res) => {
  try {
    const { data: docs } = await supabaseAdmin
      .from('documents')
      .select('storage_path')
      .eq('user_id', req.user.id)

    const paths = (docs || []).map((d) => d.storage_path).filter(Boolean)
    for (let i = 0; i < paths.length; i += 100) {
      await supabaseAdmin.storage.from(FILE_BUCKET).remove(paths.slice(i, i + 100))
    }

    // Deleting the auth user cascades to profiles → documents → chats → messages
    const { error } = await supabaseAdmin.auth.admin.deleteUser(req.user.id)
    if (error) throw new Error(error.message)

    return res.json({ ok: true })
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Could not delete your account.',
    })
  }
})

export default router
