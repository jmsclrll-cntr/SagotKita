import { getLimits, todayInManila } from './limits.js'
import { supabaseAdmin } from './supabase.js'

export async function getUsageSummary(userId, plan) {
  const limits = getLimits(plan)

  const [usageResult, docsResult] = await Promise.all([
    supabaseAdmin
      .from('usage_daily')
      .select('questions_asked')
      .eq('user_id', userId)
      .eq('day', todayInManila())
      .maybeSingle(),
    supabaseAdmin.from('documents').select('size_bytes').eq('user_id', userId),
  ])

  const docs = docsResult.data || []
  const storageUsed = docs.reduce(
    (sum, d) => sum + (Number(d.size_bytes) || 0),
    0,
  )

  return {
    plan: plan || 'free',
    questionsToday: usageResult.data?.questions_asked || 0,
    questionsLimit: limits.questionsPerDay,
    storageUsed,
    storageLimit: limits.maxStorageBytes,
    documentCount: docs.length,
    documentLimit: limits.maxDocuments,
    maxFileBytes: limits.maxFileBytes,
    maxPages: limits.maxPages,
  }
}

export function toClientProfile(profile, user) {
  return {
    id: profile.id,
    name: profile.full_name || user?.email?.split('@')[0] || 'User',
    email: user?.email || profile.email || '',
    org: profile.organization || '',
    avatar: typeof profile.avatar_id === 'number' ? profile.avatar_id : null,
    plan: profile.plan || 'free',
    language: profile.language || 'Taglish',
    answerLength: profile.answer_length || 'Short',
    saveHistory: profile.save_history !== false,
    emailUpdates: Boolean(profile.email_updates),
    providers: user?.app_metadata?.providers || [],
    createdAt: profile.created_at,
  }
}

export function toClientMessage(m) {
  return {
    id: m.id,
    role: m.role,
    text: m.content,
    page: m.page || '',
    quote: m.quote || '',
    followUps: Array.isArray(m.follow_ups) ? m.follow_ups : [],
    createdAt: m.created_at,
  }
}
