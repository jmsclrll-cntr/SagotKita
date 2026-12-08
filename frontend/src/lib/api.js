import { getAccessToken } from './supabase.js'

async function authHeaders(extra = {}) {
  const token = await getAccessToken()
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra
}

async function apiRequest(url, options = {}) {
  const headers = await authHeaders(options.headers || {})
  const response = await fetch(url, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || 'Request failed.')
  }
  return data
}

export async function uploadDocument(file) {
  const formData = new FormData()
  formData.append('file', file)
  return apiRequest('/api/upload', {
    method: 'POST',
    body: formData,
  })
}

export async function askDocument({
  documentId,
  chatId,
  fileUri,
  mimeType,
  question,
  history = [],
  language,
  length,
}) {
  return apiRequest('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      documentId,
      chatId,
      fileUri,
      mimeType,
      question,
      history,
      language,
      length,
    }),
  })
}

export function fetchAccount() {
  return apiRequest('/api/me')
}

export function updateAccount(patch) {
  return apiRequest('/api/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  })
}

export function exportAccountData() {
  return apiRequest('/api/me/export')
}

export function deleteAccount() {
  return apiRequest('/api/me', { method: 'DELETE' })
}

export function fetchDocuments() {
  return apiRequest('/api/documents')
}

export function fetchDocumentById(documentId, chatId) {
  const query = chatId ? `?chat=${encodeURIComponent(chatId)}` : ''
  return apiRequest(`/api/documents/${encodeURIComponent(documentId)}${query}`)
}

export function getDocumentDownloadUrl(documentId) {
  return apiRequest(`/api/documents/${encodeURIComponent(documentId)}/download`)
}

export function renameDocument(documentId, fileName) {
  return apiRequest(`/api/documents/${encodeURIComponent(documentId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName }),
  })
}

export function deleteDocument(documentId) {
  return apiRequest(`/api/documents/${encodeURIComponent(documentId)}`, {
    method: 'DELETE',
  })
}

export function fetchChats() {
  return apiRequest('/api/chats')
}

export function fetchChatMessages(chatId) {
  return apiRequest(`/api/chats/${encodeURIComponent(chatId)}`)
}

export function renameChat(chatId, title) {
  return apiRequest(`/api/chats/${encodeURIComponent(chatId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
}

export function deleteChat(chatId) {
  return apiRequest(`/api/chats/${encodeURIComponent(chatId)}`, {
    method: 'DELETE',
  })
}

export function clearAllChats() {
  return apiRequest('/api/chats', { method: 'DELETE' })
}
