import { supabaseAdmin } from '../lib/supabase.js'

const tokenCache = new Map()
const TOKEN_CACHE_TTL_MS = 60 * 1000

// Reads the "Authorization: Bearer <token>" header and attaches req.user when
// the token is a valid Supabase session. Guests simply get req.user = null.
export async function attachUser(req, _res, next) {
  req.user = null
  if (!supabaseAdmin) return next()

  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) return next()

  const cached = tokenCache.get(token)
  if (cached && cached.expiresAt > Date.now()) {
    req.user = cached.user
    return next()
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token)
    if (!error && data?.user) {
      req.user = data.user
      if (tokenCache.size >= 200) {
        const oldest = tokenCache.keys().next().value
        tokenCache.delete(oldest)
      }
      tokenCache.set(token, {
        user: data.user,
        expiresAt: Date.now() + TOKEN_CACHE_TTL_MS,
      })
    }
  } catch {
    // Treat invalid tokens as guests
  }
  return next()
}

export function requireUser(req, res, next) {
  if (!supabaseAdmin) {
    return res.status(503).json({
      error:
        'The database is not set up yet. Add the Supabase keys to backend/.env and restart the backend.',
    })
  }
  if (!req.user) {
    return res.status(401).json({ error: 'Please sign in first.' })
  }
  return next()
}
