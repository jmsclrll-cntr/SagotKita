import { useEffect, useState } from 'react'
import AvatarIcon from './AvatarIcon.jsx'
import BrandLogo from './BrandLogo.jsx'

export default function Navbar({ onNavigate, user }) {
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

  const initial = user?.name?.charAt(0)?.toUpperCase() || 'U'

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b-2 bg-[#FBF6EA] text-[#1B1B18] transition-colors ${
        isScrolled
          ? 'border-[#1B1B18] shadow-[0_4px_0_rgba(27,27,24,0.12)]'
          : 'border-transparent'
      }`}
    >
      <div className="mx-auto box-border flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 p-6">
        <a
          href="/"
          onClick={(e) => handleRouteClick(e, '/')}
          className="text-[#1B1B18] no-underline"
        >
          <BrandLogo className="text-[26px]" accentClassName="text-[#F5A623]" />
        </a>

        <nav className="flex items-center gap-[28px] text-[15px] font-semibold">
          <a
            href="/#home"
            onClick={(e) => handleRouteClick(e, '/#home')}
            className="inline-flex min-h-[44px] items-center text-[#1B1B18] no-underline transition-colors hover:text-[#1F5C4A]"
          >
            Home
          </a>
          <a
            href="/#about"
            onClick={(e) => handleRouteClick(e, '/#about')}
            className="inline-flex min-h-[44px] items-center text-[#1B1B18] no-underline transition-colors hover:text-[#1F5C4A]"
          >
            About
          </a>
          <a
            href="/#download"
            onClick={(e) => handleRouteClick(e, '/#download')}
            className="inline-flex min-h-[44px] items-center text-[#1B1B18] no-underline transition-colors hover:text-[#1F5C4A]"
          >
            Download
          </a>
          {user ? (
            <a
              href="/profile"
              onClick={(e) => handleRouteClick(e, '/profile')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border-2 border-[#1B1B18] bg-[#FFE08A] py-1 pr-4 pl-1.5 text-[15px] font-semibold text-[#1B1B18] no-underline transition-transform hover:-translate-y-0.5"
            >
              {typeof user.avatar === 'number' ? (
                <AvatarIcon
                  avatarId={user.avatar}
                  className="h-7 w-7 overflow-hidden rounded-full border border-[#1B1B18]"
                />
              ) : (
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#1B1B18] bg-[#1F5C4A] text-[13px] font-bold text-white">
                  {initial}
                </span>
              )}
              <span>{user.name}</span>
            </a>
          ) : (
            <a
              href="/signin"
              onClick={(e) => handleRouteClick(e, '/signin')}
              className="inline-flex min-h-[40px] items-center rounded-full border-2 border-[#1B1B18] bg-[#F5A623] px-5 text-[15px] font-semibold text-[#1B1B18] no-underline transition-transform hover:-translate-y-0.5"
            >
              Sign in
            </a>
          )}
        </nav>
      </div>
    </header>
  )
}
