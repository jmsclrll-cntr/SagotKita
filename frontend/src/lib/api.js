export async function uploadDocument(file) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || 'Failed to process file.')
  }
  return data
}

export async function askDocument({
  fileUri,
  mimeType,
  question,
  history = [],
  language = 'Taglish',
  length = 'Short',
}) {
  const response = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileUri,
      mimeType,
      question,
      history,
      language,
      length,
    }),
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || 'Failed to get an answer.')
  }
  return data
}
