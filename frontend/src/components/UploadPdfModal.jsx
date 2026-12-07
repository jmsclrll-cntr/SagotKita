import { useRef } from 'react'

export default function UploadPdfModal({
  isOpen,
  onClose,
  onNavigate,
  user,
  onUploadFile,
}) {
  const fileInputRef = useRef(null)
  if (!isOpen) return null

  const handleFile = (file) => {
    if (!file) return
    onClose?.()
    onUploadFile?.(file)
  }

  const handleSignInClick = (e) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onClose?.()
    onNavigate('/signin')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-pdf-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1B18]/55 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[680px] rounded-[24px] border-2 border-[#1B1B18] bg-white p-7 text-[#1B1B18] shadow-[10px_10px_0_#1B1B18] sm:p-8"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="upload-pdf-title"
              className="m-0 font-display text-[28px] leading-tight font-extrabold sm:text-[32px]"
            >
              Upload your PDF
            </h2>
            <p className="m-0 mt-1 text-[14px] text-[#5C5A52]">
              Pick a file, then ask away.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload modal"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#1B1B18] bg-[#FBF6EA] text-[#1B1B18] transition-colors hover:bg-[#EFE6D2]"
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
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            handleFile(e.dataTransfer.files?.[0])
          }}
          className="mt-6 flex flex-col items-center justify-center gap-4 rounded-[18px] border-2 border-dashed border-[#1F5C4A] bg-[#FBF6EA] px-6 py-10 text-center"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <svg
            aria-hidden="true"
            width="42"
            height="42"
            viewBox="0 0 40 40"
            fill="none"
            className="text-[#1F5C4A]"
          >
            <path
              d="M11 5h12l8 8v20a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M23 5v8h8"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M20 27V18m0 0-3.5 3.5M20 18l3.5 3.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <p className="m-0 text-[16px] font-semibold text-[#1B1B18]">
            Drag &amp; drop your PDF here
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] cursor-pointer rounded-[12px] border-2 border-[#1B1B18] bg-[#F5A623] px-6 text-[15px] font-semibold text-[#1B1B18] shadow-[4px_4px_0_#1B1B18] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
          >
            Browse files
          </button>
        </div>

        {/* Divider */}
        <div className="mt-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-[#EFE6D2]" />
          <span className="text-[13px] text-[#5C5A52]">or upload from</span>
          <div className="h-px flex-1 bg-[#EFE6D2]" />
        </div>

        {/* Alternative sources */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {['Google Drive', 'Dropbox', 'Paste a link'].map((label) => (
            <button
              key={label}
              type="button"
              className="min-h-[46px] cursor-pointer rounded-[12px] border-2 border-[#1B1B18] bg-[#FBF6EA] px-4 text-[14px] font-semibold text-[#1B1B18] transition-colors hover:bg-[#EFE6D2]"
            >
              {label}
            </button>
          ))}
        </div>

        {/* Footer note */}
        <p className="m-0 mt-5 text-[13px] text-[#5C5A52]">
          PDF only, up to [SIZE LIMIT].{' '}
          {user ? (
            <>Signed in as {user.email}.</>
          ) : (
            <>
              <a
                href="/signin"
                onClick={handleSignInClick}
                className="font-medium text-[#1F5C4A] underline underline-offset-2 hover:text-[#174739]"
              >
                Sign in
              </a>{' '}
              to save your PDFs and chat history.
            </>
          )}
        </p>
      </div>
    </div>
  )
}
