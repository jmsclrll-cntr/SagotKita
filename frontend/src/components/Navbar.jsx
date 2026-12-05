import { useEffect, useState } from 'react'
import BrandLogo from './BrandLogo.jsx'

export default function Navbar({ onNavigate }) {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleRouteClick = (e, path) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onNavigate(path)
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b-2 bg-[#4b2ee6] text-white transition-colors ${
        isScrolled
          ? 'border-[#17123a] shadow-[0_4px_0_rgba(23,18,58,0.15)]'
          : 'border-transparent'
      }`}
    >
      <div className="mx-auto box-border flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 p-6">
        <a
          href="/"
          onClick={(e) => handleRouteClick(e, '/')}
          className="text-white no-underline"
        >
          <BrandLogo className="text-[26px]" />
        </a>

        <nav className="flex items-center gap-[28px] text-[15px] font-semibold">
          <a
            href="#features"
            className="inline-flex min-h-[44px] items-center text-white no-underline transition-opacity hover:opacity-85"
          >
            Features
          </a>
          <a
            href="#about"
            className="inline-flex min-h-[44px] items-center text-white no-underline transition-opacity hover:opacity-85"
          >
            About
          </a>
          <a
            href="/signin"
            onClick={(e) => handleRouteClick(e, '/signin')}
            className="inline-flex min-h-[40px] items-center rounded-full bg-[#ffd23f] px-5 text-[15px] font-semibold text-[#17123a] no-underline transition-transform hover:-translate-y-0.5"
          >
            Sign in
          </a>
        </nav>
      </div>
    </header>
  )
}
