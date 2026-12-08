import { useEffect, useState } from 'react'
import AvatarIcon from '../components/AvatarIcon.jsx'
import BrandLogo from '../components/BrandLogo.jsx'
import {
  clearAllChats,
  deleteAccount,
  deleteChat,
  deleteDocument,
  exportAccountData,
  fetchChatMessages,
  fetchChats,
  fetchDocuments,
  getDocumentDownloadUrl,
  renameChat,
} from '../lib/api.js'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

const INITIAL_CHATS = [
  {
    id: 'a',
    question: 'How early should I file a leave?',
    file: 'sample-handbook.pdf',
    when: 'Today',
    answer: 'File it at least five working days in advance. (Source: page 12)',
  },
  {
    id: 'b',
    question: 'Which section covers leave?',
    file: 'sample-handbook.pdf',
    when: 'Today',
    answer: 'Section 4, Leave Policy. (Source: page 12)',
  },
  {
    id: 'c',
    question: 'Summarize chapter 2',
    file: 'sample-notes.pdf',
    when: 'Yesterday',
    answer: '[Sample summary of chapter 2]',
  },
  {
    id: 'd',
    question: 'List the key points of this report',
    file: 'sample-report.pdf',
    when: 'Last 7 days',
    answer: '[Sample list of key points]',
  },
]

const INITIAL_FILES = [
  { id: 'h', name: 'sample-handbook.pdf', meta: '24 pages · 2 chats' },
  { id: 'n', name: 'sample-notes.pdf', meta: '[PAGES] pages · 1 chat' },
  { id: 'r', name: 'sample-report.pdf', meta: '[PAGES] pages · 1 chat' },
]

const TABS = ['History', 'My PDFs', 'Account', 'Privacy and security']

function formatBytes(bytes) {
  const value = Number(bytes) || 0
  if (value >= 1024 * 1024 * 1024)
    return `${(value / (1024 * 1024 * 1024)).toFixed(1)} GB`
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`
  if (value >= 1024) return `${Math.round(value / 1024)} KB`
  return `${value} B`
}

function formatWhen(isoDate) {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  const diffDays = Math.floor((Date.now() - date.getTime()) / 86400000)
  if (diffDays <= 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return 'Last 7 days'
  return date.toLocaleDateString()
}

function triggerFileDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function Profile({
  user,
  usage,
  onRefreshAccount,
  onOpenDocument,
  onNavigate,
  onUpdateUser,
  onSignOut,
}) {
  const isLive = isSupabaseConfigured && Boolean(user?.id)

  const [tab, setTab] = useState(0)
  const [dialog, setDialog] = useState(null)
  const [draft, setDraft] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [exportFormat, setExportFormat] = useState('Text')
  const [toast, setToast] = useState('')
  const [query, setQuery] = useState('')

  // Demo-mode state
  const [pickedChatId, setPickedChatId] = useState('a')
  const [pickedFileId, setPickedFileId] = useState('h')
  const [goneChats, setGoneChats] = useState([])
  const [goneFiles, setGoneFiles] = useState([])
  const [renamedChats, setRenamedChats] = useState({})

  // Live Supabase data
  const [liveChats, setLiveChats] = useState([])
  const [liveFiles, setLiveFiles] = useState([])
  const [liveMessages, setLiveMessages] = useState({})
  const [loadingLibrary, setLoadingLibrary] = useState(isLive)

  // Preferences & details
  const [language, setLanguage] = useState(user?.language || 'Taglish')
  const [length, setLength] = useState(user?.answerLength || 'Short')
  const [updatesOn, setUpdatesOn] = useState(Boolean(user?.emailUpdates))
  const [historyOn, setHistoryOn] = useState(user?.saveHistory !== false)
  const [googleConnected, setGoogleConnected] = useState(
    Boolean(user?.providers?.includes('google')),
  )

  const [fullName, setFullName] = useState(user?.name || '')
  const [emailInput, setEmailInput] = useState(user?.email || '')
  const [orgInput, setOrgInput] = useState(user?.org || '')

  // Fetch saved chats & documents when Supabase is active
  useEffect(() => {
    if (!isLive) return undefined
    let cancelled = false

    async function loadLibrary() {
      try {
        const [chatsRes, docsRes] = await Promise.all([
          fetchChats(),
          fetchDocuments(),
        ])
        if (cancelled) return
        const preloadedMessages = {}
        const nextChats = (chatsRes.chats || []).map((c) => {
          if (Array.isArray(c.messages)) {
            preloadedMessages[c.id] = c.messages
          }
          return {
            id: c.id,
            documentId: c.documentId,
            title: c.title,
            question: c.title,
            file: c.fileName,
            when: formatWhen(c.updatedAt || c.createdAt),
          }
        })
        const nextFiles = (docsRes.documents || []).map((d) => {
          const pagesLabel =
            d.mimeType === 'application/pdf'
              ? `${d.pageCount || 0} ${d.pageCount === 1 ? 'page' : 'pages'}`
              : 'Image'
          const chatsLabel = `${d.chatCount || 0} ${d.chatCount === 1 ? 'chat' : 'chats'}`
          return {
            id: d.id,
            name: d.fileName,
            meta: `${pagesLabel} · ${chatsLabel} · ${formatBytes(d.sizeBytes)}`,
          }
        })
        setLiveMessages((prev) => ({ ...prev, ...preloadedMessages }))
        setLiveChats(nextChats)
        setLiveFiles(nextFiles)
        if (nextChats[0]) setPickedChatId(nextChats[0].id)
        if (nextFiles[0]) setPickedFileId(nextFiles[0].id)
      } catch (err) {
        if (!cancelled) {
          setToast(
            err instanceof Error ? err.message : 'Could not load your library.',
          )
        }
      } finally {
        if (!cancelled) setLoadingLibrary(false)
      }
    }

    loadLibrary()
    return () => {
      cancelled = true
    }
  }, [isLive])

  const handleNavClick = (e, path) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onNavigate(path)
  }

  const allChats = isLive
    ? liveChats
    : INITIAL_CHATS.map((c) => ({
        ...c,
        title: renamedChats[c.id] || c.question,
      }))

  const files = isLive
    ? liveFiles
    : INITIAL_FILES.filter((f) => !goneFiles.includes(f.id))

  const goneFileNames = INITIAL_FILES.filter((f) =>
    goneFiles.includes(f.id),
  ).map((f) => f.name)

  const q = query.trim().toLowerCase()
  const chats = allChats.filter((c) => {
    if (!isLive && (goneChats.includes(c.id) || goneFileNames.includes(c.file)))
      return false
    return `${c.title} ${c.file}`.toLowerCase().includes(q)
  })

  const activeChat = chats.find((c) => c.id === pickedChatId) || chats[0]
  const activeFile = files.find((f) => f.id === pickedFileId) || files[0]

  // Load messages for the selected live chat if not already preloaded
  const activeLiveChatId = isLive ? activeChat?.id : null
  const hasLoadedActiveMessages = Boolean(
    activeLiveChatId && Object.hasOwn(liveMessages, activeLiveChatId),
  )
  useEffect(() => {
    if (!activeLiveChatId || hasLoadedActiveMessages) return undefined
    let cancelled = false
    fetchChatMessages(activeLiveChatId)
      .then((res) => {
        if (cancelled) return
        setLiveMessages((prev) => ({
          ...prev,
          [activeLiveChatId]: res.messages || [],
        }))
      })
      .catch(() => {
        if (cancelled) return
        setLiveMessages((prev) => ({
          ...prev,
          [activeLiveChatId]: [],
        }))
      })
    return () => {
      cancelled = true
    }
  }, [activeLiveChatId, hasLoadedActiveMessages])

  const openDialog = (kind, initialDraft = '') => {
    setDialog(kind)
    setDraft(initialDraft)
    setNewPassword('')
    setToast('')
  }

  const closeDialog = () => {
    setDialog(null)
    setDraft('')
    setNewPassword('')
  }

  const finishDialog = (message) => {
    setDialog(null)
    setDraft('')
    setNewPassword('')
    setToast(message)
  }

  const dialogConfigs = {
    rename: {
      title: 'Rename chat',
      body: 'Give this chat a name you will remember.',
      confirmLabel: 'Save name',
      danger: false,
      run: async () => {
        const nextTitle = draft.trim()
        if (!activeChat || !nextTitle) return closeDialog()
        if (isLive) {
          try {
            await renameChat(activeChat.id, nextTitle)
            setLiveChats((prev) =>
              prev.map((c) =>
                c.id === activeChat.id ? { ...c, title: nextTitle } : c,
              ),
            )
            finishDialog('Chat renamed.')
          } catch (err) {
            finishDialog(
              err instanceof Error ? err.message : 'Could not rename chat.',
            )
          }
          return
        }
        setRenamedChats((prev) => ({ ...prev, [activeChat.id]: nextTitle }))
        finishDialog('Chat renamed.')
      },
    },
    export: {
      title: 'Export chat',
      body: 'Save the questions, answers and page numbers.',
      confirmLabel: 'Export',
      danger: false,
      run: async () => {
        if (!activeChat) return closeDialog()
        if (isLive) {
          try {
            let msgs = liveMessages[activeChat.id]
            if (!msgs) {
              const res = await fetchChatMessages(activeChat.id)
              msgs = res.messages || []
            }
            const lines = [
              `SagotKita Chat Export — ${activeChat.title}`,
              `File: ${activeChat.file}`,
              '',
              ...msgs.map((m) => {
                const who = m.role === 'user' ? 'You' : 'SagotKita'
                const cite = m.page ? ` (${m.page})` : ''
                const quote = m.quote ? `\n  "${m.quote}"` : ''
                return `${who}${cite}:\n${m.text}${quote}\n`
              }),
            ]
            const safeName = activeChat.title
              .replace(/[^a-z0-9-_]+/gi, '-')
              .slice(0, 40)
            const ext = exportFormat === 'Word' ? 'doc' : 'txt'
            triggerFileDownload(
              `${safeName || 'chat'}.${ext}`,
              lines.join('\n'),
              'text/plain;charset=utf-8',
            )
            finishDialog('Chat exported.')
          } catch (err) {
            finishDialog(
              err instanceof Error ? err.message : 'Could not export chat.',
            )
          }
          return
        }
        finishDialog('Export is a preview only. No file was made.')
      },
    },
    deleteChat: {
      title: 'Delete this chat?',
      body: 'The PDF stays in My PDFs.',
      confirmLabel: 'Delete chat',
      danger: true,
      run: async () => {
        if (!activeChat) return closeDialog()
        if (isLive) {
          try {
            await deleteChat(activeChat.id)
            setLiveChats((prev) => prev.filter((c) => c.id !== activeChat.id))
            finishDialog('Chat deleted.')
          } catch (err) {
            finishDialog(
              err instanceof Error ? err.message : 'Could not delete chat.',
            )
          }
          return
        }
        setGoneChats((prev) => [...prev, activeChat.id])
        finishDialog('Chat deleted.')
      },
    },
    download: {
      title: 'Download PDF',
      body: 'Get a copy of the file you uploaded.',
      confirmLabel: 'Download',
      danger: false,
      run: async () => {
        if (!activeFile) return closeDialog()
        if (isLive) {
          try {
            const { url } = await getDocumentDownloadUrl(activeFile.id)
            window.open(url, '_blank', 'noopener,noreferrer')
            finishDialog('Download started.')
          } catch (err) {
            finishDialog(
              err instanceof Error ? err.message : 'Could not download file.',
            )
          }
          return
        }
        finishDialog('Download is a preview only. No file was saved.')
      },
    },
    deleteFile: {
      title: 'Delete PDF and its chats?',
      body: 'This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
      run: async () => {
        if (!activeFile) return closeDialog()
        if (isLive) {
          try {
            await deleteDocument(activeFile.id)
            setLiveFiles((prev) => prev.filter((f) => f.id !== activeFile.id))
            setLiveChats((prev) =>
              prev.filter((c) => c.documentId !== activeFile.id),
            )
            onRefreshAccount?.()
            finishDialog('PDF and its chats deleted.')
          } catch (err) {
            finishDialog(
              err instanceof Error ? err.message : 'Could not delete file.',
            )
          }
          return
        }
        setGoneFiles((prev) => [...prev, activeFile.id])
        finishDialog('PDF and its chats deleted.')
      },
    },
    password: {
      title: 'Change password',
      body: 'Use at least 8 characters.',
      confirmLabel: 'Update password',
      danger: false,
      run: async () => {
        if (isLive && supabase) {
          if (newPassword.length < 8) {
            finishDialog('New password must be at least 8 characters.')
            return
          }
          const { error } = await supabase.auth.updateUser({
            password: newPassword,
          })
          finishDialog(error ? error.message : 'Password updated.')
          return
        }
        finishDialog('Password change is a preview only.')
      },
    },
    google: {
      title: googleConnected ? 'Disconnect Google?' : 'Connect Google',
      body: googleConnected
        ? 'You will sign in with your email and password.'
        : 'Sign in faster with your Google account.',
      confirmLabel: googleConnected ? 'Disconnect' : 'Connect',
      danger: false,
      run: async () => {
        if (isLive && supabase && !googleConnected) {
          const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: `${window.location.origin}/profile` },
          })
          if (error) finishDialog(error.message)
          return
        }
        const next = !googleConnected
        setGoogleConnected(next)
        finishDialog(next ? 'Google connected.' : 'Google disconnected.')
      },
    },
    signOutAll: {
      title: 'Sign out other devices?',
      body: 'You stay signed in on this one.',
      confirmLabel: 'Sign out all',
      danger: false,
      run: async () => {
        if (isLive && supabase) {
          const { error } = await supabase.auth.signOut({ scope: 'others' })
          finishDialog(error ? error.message : 'Other devices signed out.')
          return
        }
        finishDialog('Other devices signed out.')
      },
    },
    data: {
      title: 'Download my data',
      body: 'We will prepare your chats and files.',
      confirmLabel: 'Prepare download',
      danger: false,
      run: async () => {
        if (isLive) {
          try {
            const payload = await exportAccountData()
            triggerFileDownload(
              'sagotkita-data.json',
              JSON.stringify(payload, null, 2),
              'application/json',
            )
            finishDialog('Your data download is ready.')
          } catch (err) {
            finishDialog(
              err instanceof Error ? err.message : 'Could not export your data.',
            )
          }
          return
        }
        finishDialog('Data download is a preview only.')
      },
    },
    clear: {
      title: 'Clear all chat history?',
      body: 'Every saved chat will be removed. This cannot be undone.',
      confirmLabel: 'Clear history',
      danger: true,
      run: async () => {
        if (isLive) {
          try {
            await clearAllChats()
            setLiveChats([])
            setLiveMessages({})
            finishDialog('Chat history cleared.')
          } catch (err) {
            finishDialog(
              err instanceof Error
                ? err.message
                : 'Could not clear chat history.',
            )
          }
          return
        }
        setGoneChats(['a', 'b', 'c', 'd'])
        finishDialog('Chat history cleared.')
      },
    },
    deleteAccount: {
      title: 'Delete your account?',
      body: 'Your chats and PDFs will be removed for good.',
      confirmLabel: 'Delete account',
      danger: true,
      run: async () => {
        if (draft.trim() !== 'DELETE') return
        if (isLive) {
          try {
            await deleteAccount()
            closeDialog()
            onSignOut?.()
          } catch (err) {
            finishDialog(
              err instanceof Error ? err.message : 'Could not delete account.',
            )
          }
          return
        }
        finishDialog('Account deletion is a preview only.')
      },
    },
  }

  const activeDialog = dialog ? dialogConfigs[dialog] : null
  const hasCustomAvatar = typeof user?.avatar === 'number'

  const handleSaveDetails = async () => {
    await onUpdateUser?.({
      name: fullName.trim() || user?.name || 'Cantre',
      email: isLive ? user?.email : emailInput.trim() || user?.email || 'cantre@gmail.com',
      org: orgInput.trim(),
    })
    setToast(isLive ? 'Changes saved.' : 'Changes saved (preview only).')
  }

  const activeChatMsgs =
    isLive && activeChat ? liveMessages[activeChat.id] || [] : null

  const usageQuestionsText = usage
    ? `${usage.questionsToday} of ${usage.questionsLimit} questions today`
    : '[USED] of [LIMIT] questions today'

  const storageSummaryText = usage
    ? `${formatBytes(usage.storageUsed)} of ${formatBytes(usage.storageLimit)} (${usage.documentCount} of ${usage.documentLimit} PDFs)`
    : '[USED] of [LIMIT]'

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FBF6EA] font-sans text-[#1B1B18]">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3d9bf] bg-[#FBF6EA] px-8 py-3.5 text-[#1B1B18]">
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="text-[#1B1B18] no-underline"
        >
          <BrandLogo className="text-[24px]" accentClassName="text-[#F5A623]" />
        </a>

        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-[#1B1B18] hover:text-[#1F5C4A]"
        >
          Back to chat
        </a>
      </header>

      <main className="mx-auto box-border flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-6 py-8">
        {/* User header row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <a
              href="/avatars"
              onClick={(e) => handleNavClick(e, '/avatars')}
              aria-label="Change profile picture"
              className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F5A623]"
            >
              <AvatarIcon
                avatarId={user?.avatar ?? null}
                className={
                  hasCustomAvatar ? 'h-full w-full' : 'h-[38px] w-[38px]'
                }
              />
            </a>

            <div>
              <h1 className="m-0 font-display text-[32px] font-bold">
                {user?.name || '[Your Name]'}
              </h1>
              <span className="text-[14px] text-[#5C5A52]">
                {user?.email || '[you@example.com]'} · {usageQuestionsText}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Profile"
          className="flex flex-wrap gap-1 border-b border-[#e3d9bf]"
        >
          {TABS.map((label, idx) => {
            const isSelected = tab === idx
            return (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setTab(idx)
                  setToast('')
                }}
                className={`min-h-[48px] cursor-pointer border-0 border-b-4 bg-transparent px-[18px] font-sans text-[15px] font-semibold transition-colors ${isSelected
                    ? 'border-b-[#1F5C4A] text-[#1F5C4A]'
                    : 'border-b-transparent text-[#1B1B18] hover:text-[#1F5C4A]'
                  }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* Tab 0: History */}
        {tab === 0 && (
          <div className="flex flex-wrap items-stretch gap-6">
            <section
              aria-label="Chat list"
              className="box-border flex flex-[1_1_360px] flex-col gap-4 rounded-[18px] border border-[#e3d9bf] bg-white p-6"
            >
              <input
                type="search"
                aria-label="Search chats"
                placeholder="Search questions or file names"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="box-border min-h-[48px] rounded-[12px] border border-[#8a8371] bg-white px-[14px] font-sans text-[15px] font-normal text-[#1B1B18] placeholder:text-[#9C988B] focus:outline-2 focus:outline-offset-1 focus:outline-[#1F5C4A]"
              />

              {loadingLibrary && (
                <p className="m-0 text-[14px] text-[#5C5A52]">
                  Loading your chats…
                </p>
              )}

              {chats.map((chat) => {
                const isSelected = activeChat?.id === chat.id
                return (
                  <button
                    key={chat.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setPickedChatId(chat.id)}
                    className={`flex w-full cursor-pointer flex-col gap-1 rounded-[12px] px-4 py-3.5 text-left font-sans text-[#1B1B18] transition-colors ${isSelected
                        ? 'border-2 border-[#1F5C4A] bg-[#FBF6EA]'
                        : 'border border-[#e3d9bf] bg-white hover:bg-[#FBF6EA]/60'
                      }`}
                  >
                    <strong>{chat.title}</strong>
                    <span className="text-[14px] text-[#5C5A52]">
                      {chat.file} · {chat.when}
                    </span>
                  </button>
                )
              })}

              {!loadingLibrary && chats.length === 0 && (
                <p className="m-0 text-[14px] text-[#5C5A52]">
                  No chats found. Try another word, or start a new PDF chat.
                </p>
              )}
            </section>

            <section
              aria-label="Chat preview"
              className="box-border flex min-h-[560px] flex-[2_1_520px] flex-col gap-4 rounded-[18px] border border-[#e3d9bf] bg-white p-6"
            >
              {activeChat && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="m-0 font-display text-[24px] font-bold">
                        {activeChat.title}
                      </h2>
                      <span className="text-[14px] text-[#5C5A52]">
                        {activeChat.file} · {activeChat.when}
                      </span>
                    </div>

                    {isLive && activeChat.documentId ? (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDocument?.(activeChat.documentId, activeChat.id)
                        }
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[12px] border border-[#1B1B18] bg-[#F5A623] px-4 text-[14px] font-semibold text-[#1B1B18]"
                      >
                        Continue chat
                      </button>
                    ) : (
                      <a
                        href="/"
                        onClick={(e) => handleNavClick(e, '/')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] border border-[#1B1B18] bg-[#F5A623] px-4 text-[14px] font-semibold text-[#1B1B18] no-underline"
                      >
                        Continue chat
                      </a>
                    )}
                  </div>

                  {isLive ? (
                    !hasLoadedActiveMessages ? (
                      <p className="m-0 text-[14px] text-[#5C5A52]">
                        Loading messages…
                      </p>
                    ) : activeChatMsgs && activeChatMsgs.length > 0 ? (
                      <div className="flex flex-col gap-3 overflow-y-auto max-h-[380px]">
                        {activeChatMsgs.map((m) => (
                          <p
                            key={m.id}
                            className={
                              m.role === 'user'
                                ? 'm-0 max-w-[80%] self-end rounded-[18px_18px_4px_18px] bg-[#EFE6D2] px-[18px] py-3 whitespace-pre-wrap'
                                : 'm-0 max-w-[80%] self-start rounded-[18px_18px_18px_4px] bg-[#FBF6EA] px-[18px] py-3 leading-[1.6] whitespace-pre-wrap'
                            }
                          >
                            {m.text}
                            {m.page ? ` (${m.page})` : ''}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="m-0 text-[14px] text-[#5C5A52]">
                        No messages saved in this chat yet. Click Continue chat to
                        ask a question.
                      </p>
                    )
                  ) : (
                    <>
                      <p className="m-0 max-w-[80%] self-end rounded-[18px_18px_4px_18px] bg-[#EFE6D2] px-[18px] py-3">
                        {activeChat.question}
                      </p>

                      <p className="m-0 max-w-[80%] self-start rounded-[18px_18px_18px_4px] bg-[#FBF6EA] px-[18px] py-3 leading-[1.6]">
                        {activeChat.answer}
                      </p>
                    </>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openDialog('rename', activeChat.title)}
                        className="min-h-[44px] cursor-pointer border-0 bg-transparent px-2 font-sans text-[14px] text-[#1F5C4A] underline"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => openDialog('export')}
                        className="min-h-[44px] cursor-pointer border-0 bg-transparent px-2 font-sans text-[14px] text-[#1F5C4A] underline"
                      >
                        Export
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => openDialog('deleteChat')}
                      className="min-h-[44px] cursor-pointer border-0 bg-transparent px-2 font-sans text-[14px] text-[#b3261e] underline"
                    >
                      Delete chat
                    </button>
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {/* Tab 1: My PDFs */}
        {tab === 1 && (
          <div className="flex flex-wrap items-stretch gap-6">
            <section className="box-border flex flex-[2_1_640px] flex-col gap-4 rounded-[18px] border border-[#e3d9bf] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0 font-display text-[24px] font-bold">
                  My PDFs
                </h2>
              </div>

              {loadingLibrary && (
                <p className="m-0 text-[14px] text-[#5C5A52]">
                  Loading your PDFs…
                </p>
              )}

              {files.map((f) => {
                const isSelected = activeFile?.id === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setPickedFileId(f.id)}
                    className={`flex w-full cursor-pointer flex-col gap-1 rounded-[12px] px-4 py-3.5 text-left font-sans text-[#1B1B18] ${isSelected
                        ? 'border-2 border-[#1F5C4A] bg-[#FBF6EA]'
                        : 'border border-[#e3d9bf] bg-white hover:bg-[#FBF6EA]/60'
                      }`}
                  >
                    <strong>{f.name}</strong>
                    <span className="text-[14px] text-[#5C5A52]">{f.meta}</span>
                  </button>
                )
              })}

              {!loadingLibrary && files.length === 0 && (
                <p className="m-0 text-[14px] text-[#5C5A52]">
                  No PDFs yet. Upload one to start asking.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                <span className="text-[14px] text-[#5C5A52]">Storage</span>
                <strong>{storageSummaryText}</strong>
              </div>
            </section>

            <aside
              aria-label="Selected PDF"
              className="box-border flex flex-[1_1_340px] flex-col gap-4 rounded-[18px] border border-[#e3d9bf] bg-white p-6"
            >
              {activeFile && (
                <>
                  <div className="box-border flex h-[260px] w-[200px] flex-col gap-3 self-center rounded-[6px] border border-[#8a8371] p-5">
                    <div className="h-[10px] w-[60%] bg-[#1B1B18]" />
                    <div className="h-[8px] bg-[#EFE6D2]" />
                    <div className="h-[8px] bg-[#EFE6D2]" />
                    <div className="h-[8px] w-[70%] bg-[#EFE6D2]" />
                    <div className="h-[18px] bg-[#F5A623]" />
                    <div className="h-[8px] bg-[#EFE6D2]" />
                  </div>

                  <h2 className="m-0 text-center font-display text-[20px] font-bold">
                    {activeFile.name}
                  </h2>
                  <span className="text-center text-[14px] text-[#5C5A52]">
                    {activeFile.meta}
                  </span>

                  {isLive ? (
                    <button
                      type="button"
                      onClick={() => onOpenDocument?.(activeFile.id, 'new')}
                      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[12px] border border-[#1B1B18] bg-[#F5A623] px-4 text-[14px] font-semibold text-[#1B1B18]"
                    >
                      Ask this PDF
                    </button>
                  ) : (
                    <a
                      href="/"
                      onClick={(e) => handleNavClick(e, '/')}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] border border-[#1B1B18] bg-[#F5A623] px-4 text-[14px] font-semibold text-[#1B1B18] no-underline"
                    >
                      Ask this PDF
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => openDialog('download')}
                    className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#1B1B18] bg-white px-4 font-sans text-[14px] font-semibold text-[#1B1B18]"
                  >
                    Download
                  </button>

                  <button
                    type="button"
                    onClick={() => openDialog('deleteFile')}
                    className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#b3261e] bg-white px-4 font-sans text-[14px] font-semibold text-[#b3261e]"
                  >
                    Delete PDF and its chats
                  </button>
                </>
              )}
            </aside>
          </div>
        )}

        {/* Tab 2: Account */}
        {tab === 2 && (
          <div className="flex flex-wrap items-stretch gap-6">
            <section className="box-border flex flex-[1_1_280px] flex-col items-center justify-center gap-5 rounded-[18px] border border-[#e3d9bf] bg-white p-6 text-center">
              <div
                aria-hidden="true"
                className="flex h-[160px] w-[160px] items-center justify-center overflow-hidden rounded-full bg-[#F5A623]"
              >
                <AvatarIcon
                  avatarId={user?.avatar ?? null}
                  className={
                    hasCustomAvatar ? 'h-full w-full' : 'h-[88px] w-[88px]'
                  }
                />
              </div>

              <a
                href="/avatars"
                onClick={(e) => handleNavClick(e, '/avatars')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] border border-[#1B1B18] bg-white px-4 text-[14px] font-semibold text-[#1B1B18] no-underline hover:bg-[#FBF6EA]"
              >
                Choose avatar
              </a>
            </section>

            <section className="box-border flex flex-[2_1_460px] flex-col gap-4 rounded-[18px] border border-[#e3d9bf] bg-white p-6">
              <h2 className="m-0 font-display text-[24px] font-bold">
                Your details
              </h2>

              <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
                Full name
                <input
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="[Your Name]"
                  className="box-border min-h-[48px] rounded-[12px] border border-[#8a8371] bg-white px-[14px] font-sans text-[15px] font-normal text-[#1B1B18]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
                Email
                <input
                  type="email"
                  autoComplete="email"
                  value={emailInput}
                  disabled={isLive}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="[you@example.com]"
                  className="box-border min-h-[48px] rounded-[12px] border border-[#8a8371] bg-white px-[14px] font-sans text-[15px] font-normal text-[#1B1B18] disabled:bg-[#FBF6EA] disabled:text-[#5C5A52]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
                School or company (optional)
                <input
                  type="text"
                  value={orgInput}
                  onChange={(e) => setOrgInput(e.target.value)}
                  placeholder="Where you study or work"
                  className="box-border min-h-[48px] rounded-[12px] border border-[#8a8371] bg-white px-[14px] font-sans text-[15px] font-normal text-[#1B1B18]"
                />
              </label>

              <button
                type="button"
                onClick={handleSaveDetails}
                className="min-h-[44px] cursor-pointer self-start rounded-[12px] border border-[#1B1B18] bg-[#F5A623] px-4 font-sans text-[14px] font-semibold text-[#1B1B18]"
              >
                Save changes
              </button>
            </section>

            <section className="box-border flex flex-[1_1_340px] flex-col gap-4 rounded-[18px] border border-[#e3d9bf] bg-white p-6">
              <h2 className="m-0 font-display text-[24px] font-bold">
                Preferences
              </h2>

              <span className="text-[14px] font-semibold">Answer language</span>
              <div className="flex flex-wrap gap-2">
                {['Taglish', 'English', 'Tagalog'].map((opt) => {
                  const isActive = language === opt
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setLanguage(opt)
                        onUpdateUser?.({ language: opt })
                        setToast('Preference saved.')
                      }}
                      className={`min-h-[44px] cursor-pointer rounded-full border px-[18px] font-sans text-[14px] ${isActive
                          ? 'border-[#1F5C4A] bg-[#1F5C4A] text-white'
                          : 'border-[#1B1B18] bg-white text-[#1B1B18]'
                        }`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>

              <span className="text-[14px] font-semibold">Answer length</span>
              <div className="flex flex-wrap gap-2">
                {['Short', 'Detailed'].map((opt) => {
                  const isActive = length === opt
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setLength(opt)
                        onUpdateUser?.({ answerLength: opt })
                        setToast('Preference saved.')
                      }}
                      className={`min-h-[44px] cursor-pointer rounded-full border px-[18px] font-sans text-[14px] ${isActive
                          ? 'border-[#1F5C4A] bg-[#1F5C4A] text-white'
                          : 'border-[#1B1B18] bg-white text-[#1B1B18]'
                        }`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                <span>Email me updates</span>
                <button
                  type="button"
                  aria-label="Email me updates"
                  aria-pressed={updatesOn}
                  onClick={() => {
                    const next = !updatesOn
                    setUpdatesOn(next)
                    onUpdateUser?.({ emailUpdates: next })
                  }}
                  className={`min-h-[44px] min-w-[72px] cursor-pointer rounded-full border border-[#1B1B18] font-sans font-semibold text-[#1B1B18] ${updatesOn ? 'bg-[#F5A623]' : 'bg-white'
                    }`}
                >
                  {updatesOn ? 'On' : 'Off'}
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Tab 3: Privacy and security */}
        {tab === 3 && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-stretch gap-6">
              <section className="box-border flex flex-[1_1_420px] flex-col gap-4 rounded-[18px] border border-[#e3d9bf] bg-white p-6">
                <h2 className="m-0 font-display text-[24px] font-bold">
                  Sign-in and security
                </h2>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                  <span>Password</span>
                  <button
                    type="button"
                    onClick={() => openDialog('password')}
                    className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#1B1B18] bg-white px-4 font-sans text-[14px] font-semibold text-[#1B1B18]"
                  >
                    Change password
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                  <span>Google sign-in</span>
                  <button
                    type="button"
                    onClick={() => openDialog('google')}
                    className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#1B1B18] bg-white px-4 font-sans text-[14px] font-semibold text-[#1B1B18]"
                  >
                    {googleConnected ? 'Disconnect' : 'Connect'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                  <span>This device</span>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#1B1B18] bg-white px-4 font-sans text-[14px] font-semibold text-[#1B1B18]"
                  >
                    Sign out
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                  <span>Other devices</span>
                  <button
                    type="button"
                    onClick={() => openDialog('signOutAll')}
                    className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#1B1B18] bg-white px-4 font-sans text-[14px] font-semibold text-[#1B1B18]"
                  >
                    Sign out all
                  </button>
                </div>
              </section>

              <section className="box-border flex flex-[1_1_420px] flex-col gap-4 rounded-[18px] border border-[#e3d9bf] bg-white p-6">
                <h2 className="m-0 font-display text-[24px] font-bold">
                  Privacy
                </h2>

                <p className="m-0 leading-[1.6]">
                  Your PDFs are stored privately in Supabase Storage and read by
                  our AI service to answer your questions. Unused files are
                  automatically removed after 90 days of inactivity, or anytime
                  you delete them.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                  <span>Save my chat history</span>
                  <button
                    type="button"
                    aria-label="Save my chat history"
                    aria-pressed={historyOn}
                    onClick={() => {
                      const next = !historyOn
                      setHistoryOn(next)
                      onUpdateUser?.({ saveHistory: next })
                    }}
                    className={`min-h-[44px] min-w-[72px] cursor-pointer rounded-full border border-[#1B1B18] font-sans font-semibold text-[#1B1B18] ${historyOn ? 'bg-[#F5A623]' : 'bg-white'
                      }`}
                  >
                    {historyOn ? 'On' : 'Off'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                  <span>Copy of my chats and files</span>
                  <button
                    type="button"
                    onClick={() => openDialog('data')}
                    className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#1B1B18] bg-white px-4 font-sans text-[14px] font-semibold text-[#1B1B18]"
                  >
                    Download my data
                  </button>
                </div>
              </section>
            </div>

            <section className="box-border flex flex-col gap-4 rounded-[18px] border-2 border-[#b3261e] bg-white p-6">
              <h2 className="m-0 font-display text-[24px] font-bold text-[#b3261e]">
                Danger zone
              </h2>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                <span>Remove every saved chat</span>
                <button
                  type="button"
                  onClick={() => openDialog('clear')}
                  className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#b3261e] bg-white px-4 font-sans text-[14px] font-semibold text-[#b3261e]"
                >
                  Clear chat history
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe6d0] pt-3">
                <span>Remove your account, chats and PDFs for good</span>
                <button
                  type="button"
                  onClick={() => openDialog('deleteAccount')}
                  className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#b3261e] bg-white px-4 font-sans text-[14px] font-semibold text-[#b3261e]"
                >
                  Delete account
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Toast status */}
        {toast && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-[#1B1B18] px-5 py-2 text-white"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast('')}
              className="min-h-[44px] cursor-pointer border-0 bg-transparent px-2 font-sans text-[14px] text-[#FFE08A] underline"
            >
              Dismiss
            </button>
          </div>
        )}
      </main>

      {/* Dialog Popup */}
      {activeDialog && (
        <div
          onClick={closeDialog}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1B18]/55 p-6"
        >
          <div
            role="dialog"
            aria-label={activeDialog.title}
            onClick={(e) => e.stopPropagation()}
            className="box-border flex w-full max-w-[480px] flex-col gap-4 rounded-[18px] border-2 border-[#1B1B18] bg-white p-6"
          >
            <h2 className="m-0 font-display text-[24px] font-bold">
              {activeDialog.title}
            </h2>
            <p className="m-0 leading-[1.6]">{activeDialog.body}</p>

            {dialog === 'rename' && (
              <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
                New name
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="box-border min-h-[48px] rounded-[12px] border border-[#8a8371] bg-white px-[14px] font-sans text-[15px] font-normal"
                />
              </label>
            )}

            {dialog === 'export' && (
              <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
                Format
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value)}
                  className="box-border min-h-[48px] rounded-[12px] border border-[#8a8371] bg-white px-[14px] font-sans text-[15px] font-normal"
                >
                  <option>Text</option>
                  <option>Word</option>
                </select>
              </label>
            )}

            {dialog === 'password' && (
              <>
                <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
                  Current password
                  <input
                    type="password"
                    autoComplete="current-password"
                    className="box-border min-h-[48px] rounded-[12px] border border-[#8a8371] bg-white px-[14px] font-sans text-[15px] font-normal"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
                  New password
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="box-border min-h-[48px] rounded-[12px] border border-[#8a8371] bg-white px-[14px] font-sans text-[15px] font-normal"
                  />
                </label>
              </>
            )}

            {dialog === 'deleteAccount' && (
              <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
                Type DELETE to confirm
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="box-border min-h-[48px] rounded-[12px] border border-[#8a8371] bg-white px-[14px] font-sans text-[15px] font-normal"
                />
              </label>
            )}

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={closeDialog}
                className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#1B1B18] bg-white px-4 font-sans text-[14px] font-semibold text-[#1B1B18]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={activeDialog.run}
                className={`min-h-[44px] cursor-pointer rounded-[12px] border px-4 font-sans text-[14px] font-semibold ${activeDialog.danger
                    ? 'border-[#b3261e] bg-white text-[#b3261e]'
                    : 'border-[#1B1B18] bg-[#F5A623] text-[#1B1B18]'
                  }`}
              >
                {activeDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
