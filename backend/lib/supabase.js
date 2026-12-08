import { createClient } from '@supabase/supabase-js'

function normalizeSupabaseUrl(raw) {
  const trimmed = raw?.trim()
  if (!trimmed) return ''
  try {
    return new URL(trimmed).origin
  } catch {
    return trimmed.replace(/\/+$/, '')
  }
}

const supabaseUrl = normalizeSupabaseUrl(process.env.SUPABASE_URL)
const supabaseSecretKey = (
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
)?.trim()

// Server-side admin client. Only created when both keys exist, so the app
// keeps working in stateless mode when Supabase is not configured yet.
export const supabaseAdmin =
  supabaseUrl && supabaseSecretKey
    ? createClient(supabaseUrl, supabaseSecretKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null

export const isDatabaseEnabled = Boolean(supabaseAdmin)

export const FILE_BUCKET = 'pdfs'

const PROFILE_COLUMNS =
  'id, email, full_name, organization, avatar_id, plan, language, answer_length, save_history, email_updates, created_at'

export async function getOrCreateProfile(user) {
  if (!supabaseAdmin || !user) return null

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', user.id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (data) return data

  // Profile missing (e.g. user was created before the migration ran)
  const fallbackName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split('@')[0] ||
    'User'

  const { data: created, error: insertError } = await supabaseAdmin
    .from('profiles')
    .upsert({ id: user.id, email: user.email, full_name: fallbackName })
    .select(PROFILE_COLUMNS)
    .single()

  if (insertError) throw new Error(insertError.message)
  return created
}
