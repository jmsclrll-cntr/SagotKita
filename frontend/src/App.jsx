import { useCallback, useEffect, useState } from 'react'
import {
  fetchAccount,
  fetchDocumentById,
  updateAccount,
  uploadDocument,
} from './lib/api.js'
import { isSupabaseConfigured, supabase } from './lib/supabase.js'
import Avatars from './pages/Avatars.jsx'
import ChatViewer from './pages/ChatViewer.jsx'
import Homepage from './pages/homepage.jsx'
import Profile from './pages/Profile.jsx'
import SignIn from './pages/SignIn.jsx'
import SignUp from './pages/SignUp.jsx'

const STORAGE_KEY = 'sagotkita_user'

const normalizePath = (pathname) => {
  const trimmed = pathname.toLowerCase().replace(/\/+$/, '')
  return trimmed || '/'
}

const getChatDocumentId = (pathname) => {
  const match = pathname.match(/^\/chat\/([^/]+)$/)
  return match ? decodeURIComponent(match[1]) : null
}

const PAGE_TITLES = {
  '/': 'SagotKita',
  '/signin': 'SagotKita Sign In',
  '/signup': 'SagotKita Sign Up',
  '/profile': 'SagotKita Profile',
  '/avatars': 'SagotKita Default Avatars',
  '/chat': 'SagotKita Chat',
}

const loadStoredUser = () => {
  if (isSupabaseConfigured) return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname))
  const [user, setUser] = useState(loadStoredUser)
  const [usage, setUsage] = useState(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [activeDoc, setActiveDoc] = useState(null)
  const [openUploadOnHome, setOpenUploadOnHome] = useState(false)

  useEffect(() => {
    const handlePopState = () => {
      setPath(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const baseTitle = path.startsWith('/chat')
      ? PAGE_TITLES['/chat']
      : PAGE_TITLES[path] || PAGE_TITLES['/']
    document.title = baseTitle
  }, [path])

  const refreshAccount = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return
    try {
      const data = await fetchAccount()
      if (data?.user) setUser(data.user)
      if (data?.usage) setUsage(data.usage)
    } catch {
      // Keep fallback auth user if backend is offline
    }
  }, [])

  // Sync Supabase auth session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined
    let mounted = true

    const syncSession = async (session) => {
      if (!mounted) return
      if (!session?.user) {
        setUser(null)
        setUsage(null)
        setAuthReady(true)
        return
      }

      const authUser = session.user
      setUser((prev) => ({
        ...(prev || {}),
        id: authUser.id,
        email: authUser.email || '',
        name:
          prev?.name ||
          authUser.user_metadata?.full_name ||
          authUser.user_metadata?.name ||
          authUser.email?.split('@')[0] ||
          'User',
      }))
      setAuthReady(true)

      try {
        const data = await fetchAccount()
        if (!mounted) return
        if (data?.user) setUser(data.user)
        if (data?.usage) setUsage(data.usage)
      } catch {
        // Backend may not be running yet
      }
    }

    supabase.auth.getSession().then(({ data }) => syncSession(data?.session))
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSession(session)
    })

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [])

  const persistUser = (nextUser) => {
    if (!isSupabaseConfigured) {
      try {
        if (nextUser) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
        } else {
          window.localStorage.removeItem(STORAGE_KEY)
        }
      } catch {
        // Ignore storage errors
      }
    }
    setUser(nextUser)
  }

  const navigate = useCallback(
    (to, { scrollTop = false, replace = false } = {}) => {
      const [rawPath, hash] = to.split('#')
      const nextPath = normalizePath(rawPath || '/')
      const nextUrl = hash ? `${nextPath}#${hash}` : nextPath

      if (nextPath !== path) {
        if (replace) {
          window.history.replaceState({}, '', nextUrl)
        } else {
          window.history.pushState({}, '', nextUrl)
        }
        setPath(nextPath)
      } else if (hash) {
        window.history.replaceState({}, '', nextUrl)
      }

      if (hash) {
        requestAnimationFrame(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
        })
        return
      }

      if (scrollTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [path],
  )

  const handleSignIn = (userData) => {
    persistUser(userData)
    if (isSupabaseConfigured) {
      refreshAccount()
    }
    navigate('/profile', { scrollTop: true })
  }

  const handleUpdateUser = async (patch) => {
    if (!user) return
    persistUser({ ...user, ...patch })
    if (isSupabaseConfigured) {
      try {
        const res = await updateAccount(patch)
        if (res?.user) setUser(res.user)
      } catch {
        // Keep optimistic UI state
      }
    }
  }

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {})
    }
    persistUser(null)
    setUsage(null)
    setActiveDoc(null)
    navigate('/', { scrollTop: true })
  }

  const closeAuthModal = () => navigate('/')

  const handleOpenSavedDocument = useCallback(
    async (documentId, chatId) => {
      if (!documentId) return
      setActiveDoc({
        status: 'reading',
        documentId,
        fileName: 'Opening saved file…',
        mimeType: 'application/pdf',
      })
      navigate(`/chat/${encodeURIComponent(documentId)}`, { scrollTop: true })

      try {
        const data = await fetchDocumentById(documentId, chatId)
        setActiveDoc({
          status: 'ready',
          documentId: data.documentId,
          chatId: data.chatId,
          fileName: data.fileName,
          mimeType: data.mimeType,
          pageCount: data.pageCount,
          overview: data.overview || '',
          suggestedQuestions: data.suggestedQuestions || [],
          previewUrl: data.signedUrl,
          initialMessages: data.messages || [],
          saved: true,
        })
      } catch (err) {
        setActiveDoc({
          status: 'error',
          documentId,
          fileName: 'Saved file',
          mimeType: 'application/pdf',
          error:
            err instanceof Error ? err.message : 'Could not open this file.',
        })
      }
    },
    [navigate],
  )

  // Reopen saved PDF if the user refreshes /chat/:documentId
  const routeDocId = getChatDocumentId(path)
  useEffect(() => {
    if (
      !routeDocId ||
      !isSupabaseConfigured ||
      !authReady ||
      !user ||
      activeDoc?.documentId === routeDocId
    ) {
      return
    }
    let cancelled = false
    fetchDocumentById(routeDocId)
      .then((data) => {
        if (cancelled) return
        setActiveDoc({
          status: 'ready',
          documentId: data.documentId,
          chatId: data.chatId,
          fileName: data.fileName,
          mimeType: data.mimeType,
          pageCount: data.pageCount,
          overview: data.overview || '',
          suggestedQuestions: data.suggestedQuestions || [],
          previewUrl: data.signedUrl,
          initialMessages: data.messages || [],
          saved: true,
        })
      })
      .catch((err) => {
        if (cancelled) return
        setActiveDoc({
          status: 'error',
          documentId: routeDocId,
          fileName: 'Saved file',
          mimeType: 'application/pdf',
          error:
            err instanceof Error ? err.message : 'Could not open this file.',
        })
      })
    return () => {
      cancelled = true
    }
  }, [routeDocId, authReady, user, activeDoc?.documentId])

  const handleUploadFile = async (file) => {
    if (!file) return
    if (activeDoc?.previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(activeDoc.previewUrl)
    }
    const previewUrl = URL.createObjectURL(file)
    setActiveDoc({
      status: 'reading',
      fileName: file.name,
      mimeType: file.type || 'application/pdf',
      previewUrl,
    })
    navigate('/chat', { scrollTop: true })

    try {
      const result = await uploadDocument(file)
      if (result.usage) setUsage(result.usage)
      setActiveDoc({
        status: 'ready',
        documentId: result.documentId || null,
        chatId: null,
        fileUri: result.fileUri,
        mimeType: result.mimeType,
        fileName: result.fileName,
        pageCount: result.pageCount || 0,
        overview: result.overview || '',
        suggestedQuestions: result.suggestedQuestions || [],
        previewUrl,
        initialMessages: [],
        saved: Boolean(result.saved),
      })
      if (result.documentId) {
        navigate(`/chat/${encodeURIComponent(result.documentId)}`, {
          replace: true,
        })
      }
    } catch (err) {
      setActiveDoc({
        status: 'error',
        fileName: file.name,
        mimeType: file.type || 'application/pdf',
        previewUrl,
        error: err instanceof Error ? err.message : 'Failed to process file.',
      })
    }
  }

  const isProtectedRoute = path === '/profile' || path === '/avatars'
  const showChat = path === '/chat' || Boolean(routeDocId)
  const showAvatars = path === '/avatars' && Boolean(user)
  const showProfile = path === '/profile' && Boolean(user)
  const showSignIn =
    path === '/signin' || (authReady && isProtectedRoute && !user)

  return (
    <>
      {showChat ? (
        <ChatViewer
          key={`${activeDoc?.documentId || activeDoc?.previewUrl || 'empty'}-${activeDoc?.status || ''}`}
          activeDoc={activeDoc}
          user={user}
          usage={usage}
          onUsageChange={(nextUsage) => {
            if (nextUsage) setUsage(nextUsage)
          }}
          onNavigate={(to) => {
            setOpenUploadOnHome(false)
            navigate(to, { scrollTop: true })
          }}
          onUploadAnother={() => {
            setOpenUploadOnHome(true)
            navigate('/', { scrollTop: true })
          }}
        />
      ) : showAvatars ? (
        <Avatars
          user={user}
          onSelectAvatar={(avatarId) => handleUpdateUser({ avatar: avatarId })}
          onNavigate={(to) => navigate(to, { scrollTop: true })}
        />
      ) : showProfile ? (
        <Profile
          user={user}
          usage={usage}
          onRefreshAccount={refreshAccount}
          onOpenDocument={handleOpenSavedDocument}
          onNavigate={(to) => navigate(to, { scrollTop: to === '/' })}
          onUpdateUser={handleUpdateUser}
          onSignOut={handleSignOut}
        />
      ) : (
        <Homepage
          user={user}
          onNavigate={(to) => {
            setOpenUploadOnHome(false)
            navigate(to, { scrollTop: to === '/' })
          }}
          onUploadFile={handleUploadFile}
          initialUploadOpen={openUploadOnHome}
          onUploadModalClose={() => setOpenUploadOnHome(false)}
        />
      )}

      <SignIn
        isOpen={showSignIn}
        onClose={closeAuthModal}
        onNavigate={navigate}
        onSignIn={handleSignIn}
      />

      <SignUp
        isOpen={path === '/signup'}
        onClose={closeAuthModal}
        onNavigate={navigate}
        onSignIn={handleSignIn}
      />
    </>
  )
}

export default App
