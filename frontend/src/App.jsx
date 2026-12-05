import { useEffect, useState } from 'react'
import Homepage from './pages/homepage.jsx'
import SignIn from './pages/SignIn.jsx'
import SignUp from './pages/SignUp.jsx'

const normalizePath = (pathname) => {
  const trimmed = pathname.toLowerCase().replace(/\/+$/, '')
  return trimmed || '/'
}

const PAGE_TITLES = {
  '/': 'SagotKita Home',
  '/signin': 'SagotKita Sign In',
  '/signup': 'SagotKita Sign Up',
}

function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname))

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

  const navigate = (to, { scrollTop = false } = {}) => {
    const nextPath = normalizePath(to)
    if (nextPath !== path) {
      window.history.pushState({}, '', nextPath)
      setPath(nextPath)
    }
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const closeAuthModal = () => navigate('/')

  return (
    <>
      <Homepage onNavigate={(to) => navigate(to, { scrollTop: to === '/' })} />

      <SignIn
        isOpen={path === '/signin'}
        onClose={closeAuthModal}
        onNavigate={navigate}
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
