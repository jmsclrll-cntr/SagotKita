import { useEffect } from 'react'
import BrandLogo from '../components/BrandLogo.jsx'

export default function AuthLayout({
  isOpen = true,
  onClose,
  titleId,
  headlineTop,
  headlineHighlight,
  asideCaption,
  children,
}) {
  useEffect(() => {
    if (!isOpen || !onClose) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17123a]/55 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto flex w-full max-w-[900px] flex-wrap overflow-hidden rounded-[24px] border-2 border-[#17123a] bg-white font-sans text-[#17123a] shadow-[10px_10px_0_#17123a]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#17123a] bg-[#f3f0ff] text-[#17123a] transition-colors hover:bg-[#e3defa]"
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>

        <aside className="box-border flex flex-[1_1_320px] flex-col justify-between gap-8 bg-[#4b2ee6] p-8 text-white sm:p-10">
          <BrandLogo className="text-[24px]" />

          <p className="m-0 font-display text-[38px] leading-[1.08] font-extrabold sm:text-[44px]">
            {headlineTop}
            <br />
            <span className="text-[#ffd23f]">{headlineHighlight}</span>
          </p>

          <span className="text-[15px]">{asideCaption}</span>
        </aside>

        <main className="box-border flex flex-[1_1_380px] items-center justify-center px-6 py-10 sm:px-10">
          {children}
        </main>
      </div>
    </div>
  )
}
