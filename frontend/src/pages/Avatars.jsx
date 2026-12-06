import { useState } from 'react'
import AvatarIcon from '../components/AvatarIcon.jsx'
import BrandLogo from '../components/BrandLogo.jsx'
import { AVATAR_OPTIONS } from '../constants/avatars.js'

export default function Avatars({ user, onSelectAvatar, onNavigate }) {
  const [picked, setPicked] = useState(
    typeof user?.avatar === 'number' ? user.avatar : 0,
  )

  const handleNavClick = (e, path) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onNavigate(path)
  }

  const handleSave = (e) => {
    e.preventDefault()
    onSelectAvatar?.(picked)
    onNavigate?.('/profile')
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF6EA] font-sans text-[#1B1B18]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3d9bf] bg-[#FBF6EA] px-8 py-3.5 text-[#1B1B18]">
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="text-[#1B1B18] no-underline"
        >
          <BrandLogo className="text-[24px]" accentClassName="text-[#F5A623]" />
        </a>

        <a
          href="/profile"
          onClick={(e) => handleNavClick(e, '/profile')}
          className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-[#1B1B18] hover:text-[#1F5C4A]"
        >
          Back to profile
        </a>
      </header>

      <main className="mx-auto box-border flex w-full max-w-[1200px] flex-1 flex-col justify-center gap-7 px-6 py-12">
        <div>
          <h1 className="m-0 mb-2 font-display text-[36px] font-bold sm:text-[44px]">
            Pumili ng avatar
          </h1>
          <p className="m-0 text-[17px]">
            Choose a default profile picture. You can change it anytime.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5">
          {AVATAR_OPTIONS.map((avatar) => {
            const isSelected = picked === avatar.id
            return (
              <button
                key={avatar.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setPicked(avatar.id)}
                className={`flex cursor-pointer flex-col items-center gap-3 rounded-[18px] border-2 border-[#1B1B18] px-2 py-5 font-sans font-semibold text-[#1B1B18] transition-all ${
                  isSelected
                    ? 'bg-[#FFE08A] shadow-[6px_6px_0_#1B1B18]'
                    : 'bg-white hover:bg-[#FBF6EA]'
                }`}
              >
                <AvatarIcon
                  avatarId={avatar.id}
                  className="h-[140px] w-[140px] max-w-full"
                />
                <span>{avatar.name}</span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <span aria-live="polite" className="text-[17px]">
            Selected: <strong>{AVATAR_OPTIONS[picked]?.name}</strong>
          </span>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate?.('/profile')}
              className="min-h-[48px] cursor-pointer rounded-[12px] border-2 border-[#1B1B18] bg-white px-5 font-sans font-semibold text-[#1B1B18] transition-colors hover:bg-[#EFE6D2]"
            >
              Upload my own photo
            </button>
            <a
              href="/profile"
              onClick={handleSave}
              className="inline-flex min-h-[48px] items-center rounded-[12px] border-2 border-[#1B1B18] bg-[#F5A623] px-6 font-semibold text-[#1B1B18] no-underline transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              Save avatar
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
