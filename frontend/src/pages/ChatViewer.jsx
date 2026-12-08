import { useEffect, useRef, useState } from 'react'
import AvatarIcon from '../components/AvatarIcon.jsx'
import BrandLogo from '../components/BrandLogo.jsx'
import PdfHighlightViewer from '../components/PdfHighlightViewer.jsx'
import { askDocument } from '../lib/api.js'
import { isSupabaseConfigured } from '../lib/supabase.js'

function parsePageNumber(pageStr) {
  const match = String(pageStr || '').match(/\d+/)
  return match ? Number(match[0]) : null
}

const QUICK_PROMPTS = [
  'Summarize this file',
  'List the key points',
  'Reviewer mode',
]

export default function ChatViewer({
  activeDoc,
  user,
  usage,
  onUsageChange,
  onNavigate,
  onUploadAnother,
}) {
  const initialMessages = Array.isArray(activeDoc?.initialMessages)
    ? activeDoc.initialMessages
    : []
  const [viewMode, setViewMode] = useState(
    initialMessages.length > 0 ? 'split' : 'ready',
  )
  const [chatId, setChatId] = useState(activeDoc?.chatId || null)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState(initialMessages)
  const [isAsking, setIsAsking] = useState(false)
  const [askError, setAskError] = useState('')
  const [highlightState, setHighlightState] = useState({
    page: null,
    quote: '',
    key: 0,
  })
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isAsking])

  const handleNavHome = (e) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onNavigate('/')
  }

  const handleAsk = async (promptText) => {
    const trimmed = (promptText ?? question).trim()
    if (!trimmed || (!activeDoc?.fileUri && !activeDoc?.documentId) || isAsking)
      return

    setViewMode('split')
    setQuestion('')
    setAskError('')

    const userMsg = { id: `${Date.now()}-u`, role: 'user', text: trimmed }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setIsAsking(true)

    try {
      const result = await askDocument({
        documentId: activeDoc.documentId || undefined,
        chatId: chatId || undefined,
        fileUri: activeDoc.fileUri || undefined,
        mimeType: activeDoc.mimeType,
        question: trimmed,
        history: messages.map((m) => ({ role: m.role, text: m.text })),
        language: user?.language,
        length: user?.answerLength,
      })

      if (result.chatId) setChatId(result.chatId)
      if (result.usage) onUsageChange?.(result.usage)

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          role: 'assistant',
          text: result.answer,
          page: result.page,
          quote: result.quote,
          followUps: Array.isArray(result.followUps) ? result.followUps : [],
        },
      ])

      const parsedPage = parsePageNumber(result.page)
      if (parsedPage) {
        setHighlightState({
          page: parsedPage,
          quote: result.quote || '',
          key: Date.now(),
        })
      }
    } catch (err) {
      setAskError(
        err instanceof Error ? err.message : 'Could not get an answer.',
      )
    } finally {
      setIsAsking(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    handleAsk()
  }

  if (!activeDoc) {
    return (
      <div className="min-h-screen bg-[#FBF6EA] text-[#1B1B18] flex flex-col">
        <header className="flex items-center justify-between px-6 py-4 border-b border-[#e3d9bf]">
          <a href="/" onClick={handleNavHome} className="no-underline">
            <BrandLogo />
          </a>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-4">
          <h1 className="font-display text-2xl font-bold m-0">
            No document loaded yet
          </h1>
          <p className="text-sm text-[#57544a] max-w-md m-0">
            Upload a PDF or image from the home page to start asking questions.
          </p>
          <button
            type="button"
            onClick={() => onNavigate?.('/')}
            className="px-5 py-2.5 rounded-xl border border-[#1B1B18] bg-[#F5A623] font-semibold text-sm cursor-pointer"
          >
            Go to Home
          </button>
        </main>
      </div>
    )
  }

  const isPdf = activeDoc.mimeType === 'application/pdf'

  return (
    <div className="min-h-screen bg-[#FBF6EA] text-[#1B1B18] flex flex-col">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-3.5 border-b border-[#e3d9bf] bg-[#FBF6EA]">
        <a href="/" onClick={handleNavHome} className="no-underline">
          <BrandLogo />
        </a>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#57544a] hidden sm:inline">
            {usage
              ? `${Math.max(0, usage.questionsLimit - usage.questionsToday)} questions left today`
              : isSupabaseConfigured
                ? 'Guest mode · Sign in to save'
                : 'Stateless test mode'}
          </span>
          <button
            type="button"
            onClick={() => onNavigate?.(user ? '/profile' : '/signin')}
            aria-label="Account"
            className="w-9 h-9 rounded-full border border-[#1B1B18] bg-[#FFE08A] flex items-center justify-center cursor-pointer overflow-hidden"
          >
            {typeof user?.avatar === 'number' ? (
              <AvatarIcon avatarId={user.avatar} className="h-full w-full" />
            ) : (
              <span className="text-xs font-bold text-[#1B1B18]">
                {(user?.name?.[0] || 'C').toUpperCase()}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Stage 1: Reading / Processing */}
      {activeDoc.status === 'reading' && (
        <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#1B1B18] bg-white p-8 shadow-[6px_6px_0_#1B1B18] text-center flex flex-col items-center gap-5">
            <div className="w-20 h-24 rounded-xl border-2 border-[#1B1B18] bg-[#FBF6EA] p-3 flex flex-col justify-between relative overflow-hidden">
              <div className="h-2 w-12 rounded bg-[#d8d0bc]" />
              <div className="h-2 w-full rounded bg-[#d8d0bc]" />
              <div className="h-2 w-10 rounded bg-[#F5A623] animate-pulse" />
              <div className="h-2 w-14 rounded bg-[#d8d0bc]" />
              <div className="h-2 w-8 rounded bg-[#d8d0bc]" />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFE08A] border border-[#1B1B18] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#1F5C4A] animate-ping" />
              Reading {activeDoc.fileName}…
            </div>

            <div>
              <h1 className="font-display text-2xl font-bold text-[#1F5C4A] m-0">
                Binabasa na ng SagotKita…
              </h1>
              <p className="text-sm text-[#57544a] mt-2 mb-0">
                Processing your file with Google Gemini so every answer is
                accurate and cited.
              </p>
            </div>
          </div>
        </main>
      )}

      {/* Stage 1b: Upload Error */}
      {activeDoc.status === 'error' && (
        <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center gap-4">
          <div className="max-w-md rounded-2xl border-2 border-[#1B1B18] bg-white p-7 shadow-[6px_6px_0_#1B1B18]">
            <h1 className="font-display text-xl font-bold text-red-700 m-0">
              Could not process file
            </h1>
            <p className="text-sm text-[#57544a] mt-2 mb-5">
              {activeDoc.error || 'Please check your backend and GEMINI_API_KEY.'}
            </p>
            <button
              type="button"
              onClick={onUploadAnother}
              className="px-5 py-2.5 rounded-xl border border-[#1B1B18] bg-[#F5A623] font-semibold text-sm cursor-pointer"
            >
              Upload another file
            </button>
          </div>
        </main>
      )}

      {/* Stage 2: Ready Screen (matches uploaded image) */}
      {activeDoc.status === 'ready' && viewMode === 'ready' && (
        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-[260px_1fr] items-center gap-10">
            {/* Tilted Document Card */}
            <div className="flex justify-center">
              <div className="w-60 h-44 -rotate-2 rounded-2xl border-2 border-[#1B1B18] bg-white p-5 shadow-[6px_6px_0_#1B1B18] flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="h-2.5 w-24 rounded-full bg-[#e3d9bf]" />
                  <div className="h-2.5 w-full rounded-full bg-[#e3d9bf]" />
                  <div className="h-2.5 w-4/5 rounded-full bg-[#FFE08A]" />
                  <div className="h-2.5 w-3/4 rounded-full bg-[#e3d9bf]" />
                </div>
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#1B1B18] text-white text-[11px] font-semibold">
                    {isPdf && activeDoc.pageCount > 0
                      ? `${activeDoc.pageCount} ${activeDoc.pageCount === 1 ? 'page' : 'pages'}`
                      : isPdf
                        ? 'PDF Ready'
                        : 'Image Ready'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Prompt Area */}
            <div className="flex flex-col items-start gap-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE08A] border border-[#1B1B18]/40 text-xs font-semibold text-[#1B1B18]">
                ✓ Ready · {activeDoc.fileName}
              </span>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-tight m-0">
                <span className="text-[#1F5C4A] block">Handa na!</span>
                <span className="text-[#F5A623] block">Tanong ka na.</span>
              </h1>

              <p className="text-sm text-[#57544a] m-0 max-w-lg">
                {activeDoc.overview ||
                  `I read your file. Ask anything and I will answer from this ${
                    isPdf ? 'PDF' : 'image'
                  }, with the ${isPdf ? 'page number' : 'supporting detail'} so you can check.`}
              </p>

              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleAsk(chip)}
                    className="px-3.5 py-1.5 rounded-full bg-[#1F5C4A] text-white text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {activeDoc.suggestedQuestions?.length > 0 && (
                <div className="flex flex-col gap-1.5 w-full">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#57544a]">
                    Suggested questions from this file
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeDoc.suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleAsk(q)}
                        className="px-3 py-1.5 rounded-full bg-[#FFE08A] border border-[#1B1B18] text-[#1B1B18] text-xs font-semibold cursor-pointer hover:bg-[#F5A623] transition-colors text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="w-full flex items-center gap-2.5 mt-1"
              >
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about your file..."
                  className="flex-1 min-w-0 px-4 py-3 rounded-xl border-2 border-[#1B1B18] bg-white text-sm text-[#1B1B18] placeholder:text-[#8a8371] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl border-2 border-[#1B1B18] bg-[#F5A623] text-sm font-bold text-[#1B1B18] cursor-pointer hover:bg-[#e59819] transition-colors shrink-0"
                >
                  Ask
                </button>
              </form>

              <div className="flex items-center gap-4 text-xs font-semibold text-[#1F5C4A]">
                <button
                  type="button"
                  onClick={() => setViewMode('split')}
                  className="underline cursor-pointer bg-transparent border-0 p-0 text-[#1F5C4A] font-semibold"
                >
                  Open full chat
                </button>
                <button
                  type="button"
                  onClick={onUploadAnother}
                  className="underline cursor-pointer bg-transparent border-0 p-0 text-[#57544a] font-semibold"
                >
                  Upload another file
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Stage 3: Split View (Document Viewer + Q&A Chat) */}
      {activeDoc.status === 'ready' && viewMode === 'split' && (
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 min-h-0 animate-[fadeIn_0.3s_ease-out]">
          {/* Left: Document Viewer */}
          <section className="flex flex-col border-b lg:border-b-0 lg:border-r border-[#e3d9bf] bg-white min-h-[380px] lg:h-[calc(100vh-65px)]">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#e3d9bf] bg-[#FBF6EA]">
              <span className="text-xs font-bold truncate">
                {activeDoc.fileName}
              </span>
              <button
                type="button"
                onClick={onUploadAnother}
                className="text-xs font-semibold text-[#1F5C4A] underline cursor-pointer bg-transparent border-0"
              >
                Upload another
              </button>
            </div>

            <div className="flex-1 bg-[#f3eee2] flex flex-col min-h-0 overflow-hidden">
              {isPdf ? (
                <PdfHighlightViewer
                  url={activeDoc.previewUrl}
                  targetPage={highlightState.page}
                  highlightQuote={highlightState.quote}
                  highlightKey={highlightState.key}
                />
              ) : (
                <div className="flex-1 flex items-center justify-center overflow-auto">
                  <img
                    src={activeDoc.previewUrl}
                    alt={activeDoc.fileName}
                    className="max-w-full max-h-full object-contain p-4"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Right: Q&A Chat */}
          <section className="flex flex-col bg-[#FBF6EA] lg:h-[calc(100vh-65px)]">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.length === 0 && (
                <div className="rounded-xl border border-[#e3d9bf] bg-white p-5 text-sm text-[#57544a]">
                  Ask any question about <strong>{activeDoc.fileName}</strong> in
                  English, Filipino, or Taglish.
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm border ${
                      msg.role === 'user'
                        ? 'bg-[#FFE08A] border-[#1B1B18] text-[#1B1B18] font-medium'
                        : 'bg-white border-[#1B1B18] text-[#1B1B18] shadow-[3px_3px_0_#1B1B18]'
                    }`}
                  >
                    <p className="m-0 whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>

                    {msg.role === 'assistant' && msg.page && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        {parsePageNumber(msg.page) ? (
                          <button
                            type="button"
                            onClick={() =>
                              setHighlightState({
                                page: parsePageNumber(msg.page),
                                quote: msg.quote || '',
                                key: Date.now(),
                              })
                            }
                            title="Jump to page & highlight in PDF"
                            className="inline-block px-2.5 py-0.5 rounded-full bg-[#F5A623] border border-[#1B1B18] text-[11px] font-bold cursor-pointer hover:bg-[#e59819]"
                          >
                            {msg.page}
                          </button>
                        ) : (
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F5A623] border border-[#1B1B18] text-[11px] font-bold">
                            {msg.page}
                          </span>
                        )}
                      </div>
                    )}

                    {msg.role === 'assistant' && msg.quote && (
                      <blockquote className="mt-2 mb-0 pl-3 border-l-2 border-[#1F5C4A] text-xs text-[#57544a] italic">
                        “{msg.quote}”
                      </blockquote>
                    )}

                    {msg.role === 'assistant' && msg.followUps?.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#e3d9bf] flex flex-wrap gap-1.5">
                        {msg.followUps.map((followUp) => (
                          <button
                            key={followUp}
                            type="button"
                            disabled={isAsking}
                            onClick={() => handleAsk(followUp)}
                            className="px-2.5 py-1 rounded-full bg-[#FBF6EA] border border-[#1F5C4A] text-[#1F5C4A] text-[11px] font-semibold cursor-pointer hover:bg-[#1F5C4A] hover:text-white transition-colors disabled:opacity-50 text-left"
                          >
                            {followUp}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isAsking && (
                <div className="flex justify-start">
                  <div className="rounded-2xl px-4 py-3 text-sm bg-white border border-[#1B1B18] text-[#57544a] animate-pulse">
                    Finding your answer…
                  </div>
                </div>
              )}

              {askError && (
                <div className="rounded-xl border border-red-400 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                  {askError}
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-[#e3d9bf] bg-[#FBF6EA] flex items-center gap-2.5"
            >
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a follow-up question..."
                className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border-2 border-[#1B1B18] bg-white text-sm focus:outline-none"
              />
              <button
                type="submit"
                disabled={isAsking}
                className="px-5 py-2.5 rounded-xl border-2 border-[#1B1B18] bg-[#F5A623] text-sm font-bold text-[#1B1B18] cursor-pointer disabled:opacity-60"
              >
                Ask
              </button>
            </form>
          </section>
        </main>
      )}
    </div>
  )
}
