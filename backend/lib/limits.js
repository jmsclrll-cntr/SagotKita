// All usage limits live here so they can be changed in one place.
const MB = 1024 * 1024

export const PLAN_LIMITS = {
  guest: {
    maxDocuments: 0,
    maxFileBytes: 10 * MB,
    maxPages: 50,
    maxStorageBytes: 0,
    questionsPerDay: 5,
  },
  free: {
    maxDocuments: 5,
    maxFileBytes: 10 * MB,
    maxPages: 100,
    maxStorageBytes: 25 * MB,
    questionsPerDay: 30,
  },
  pro: {
    maxDocuments: 100,
    maxFileBytes: 50 * MB,
    maxPages: 500,
    maxStorageBytes: 1024 * MB,
    questionsPerDay: 300,
  },
}

// Legacy stateless mode (no Supabase keys) keeps the original 25 MB limit.
export const LEGACY_MAX_FILE_BYTES = 25 * MB

// Largest file any plan accepts (used for the upload parser limit).
export const ABSOLUTE_MAX_FILE_BYTES = Math.max(
  LEGACY_MAX_FILE_BYTES,
  ...Object.values(PLAN_LIMITS).map((p) => p.maxFileBytes),
)

// Saved files not opened for this many days are deleted. Set 0 to disable.
export const AUTO_DELETE_DAYS = 90

export function getLimits(plan) {
  return PLAN_LIMITS[plan] || PLAN_LIMITS.free
}

export function formatBytes(bytes) {
  const value = Number(bytes) || 0
  if (value >= 1024 * MB) return `${(value / (1024 * MB)).toFixed(1)} GB`
  if (value >= MB) return `${(value / MB).toFixed(1)} MB`
  if (value >= 1024) return `${Math.round(value / 1024)} KB`
  return `${value} B`
}

export function todayInManila() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

// Guests are tracked in memory by IP address (resets when the server restarts).
const guestUsage = new Map()

export function reserveGuestQuestion(ip) {
  const key = `${ip || 'unknown'}:${todayInManila()}`
  const used = guestUsage.get(key) || 0
  if (used >= PLAN_LIMITS.guest.questionsPerDay) return null
  if (guestUsage.size > 5000) guestUsage.clear()
  guestUsage.set(key, used + 1)
  return used + 1
}

export function refundGuestQuestion(ip) {
  const key = `${ip || 'unknown'}:${todayInManila()}`
  const used = guestUsage.get(key) || 0
  if (used > 0) guestUsage.set(key, used - 1)
}
