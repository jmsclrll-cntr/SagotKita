import { useEffect, useState } from 'react'
import Avatars from './pages/Avatars.jsx'
import Homepage from './pages/homepage.jsx'
import Profile from './pages/Profile.jsx'
import SignIn from './pages/SignIn.jsx'
import SignUp from './pages/SignUp.jsx'

const STORAGE_KEY = 'sagotkita_user'

const normalizePath = (pathname) => {
  const trimmed = pathname.toLowerCase().replace(/\/+$/, '')
  return trimmed || '/'
}

const PAGE_TITLES = {
  '/': 'SagotKita',
  '/signin': 'SagotKita Sign In',
  '/signup': 'SagotKita Sign Up',
  '/profile': 'SagotKita Profile',
  '/avatars': 'SagotKita Default Avatars',
}

const loadStoredUser = () => {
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

  useEffect(() => {
    const handlePopState = () => {
      setPath(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    document.title = PAGE_TITLES[path] || PAGE_TITLES['/']
  }, [path])

  const persistUser = (nextUser) => {
    try {
      if (nextUser) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
      } else {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
    setUser(nextUser)
  }

  const navigate = (to, { scrollTop = false } = {}) => {
    const [rawPath, hash] = to.split('#')
    const nextPath = normalizePath(rawPath || '/')
    const nextUrl = hash ? `${nextPath}#${hash}` : nextPath

    if (nextPath !== path) {
      window.history.pushState({}, '', nextUrl)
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
  }

  const handleSignIn = (userData) => {
    persistUser(userData)
    navigate('/profile', { scrollTop: true })
  }

  const handleUpdateUser = (patch) => {
    if (!user) return
    persistUser({ ...user, ...patch })
  }

  const handleSignOut = () => {
    persistUser(null)
    navigate('/', { scrollTop: true })
  }

  const closeAuthModal = () => navigate('/')

  const isProtectedRoute = path === '/profile' || path === '/avatars'
  const showAvatars = path === '/avatars' && Boolean(user)
  const showProfile = path === '/profile' && Boolean(user)
  const showSignIn = path === '/signin' || (isProtectedRoute && !user)

  return (
    <>
      {showAvatars ? (
        <Avatars
          user={user}
          onSelectAvatar={(avatarId) => handleUpdateUser({ avatar: avatarId })}
          onNavigate={(to) => navigate(to, { scrollTop: true })}
        />
      ) : showProfile ? (
        <Profile
          user={user}
          onNavigate={(to) => navigate(to, { scrollTop: to === '/' })}
          onUpdateUser={handleUpdateUser}
          onSignOut={handleSignOut}
        />
      ) : (
        <Homepage
          user={user}
          onNavigate={(to) => navigate(to, { scrollTop: to === '/' })}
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
      />
    </>
  )
}

export default App
