import GoogleButton from '../components/GoogleButton.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'

export default function SignIn({ isOpen = true, onClose, onNavigate }) {
  const handleNavClick = (e, path) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onNavigate(path)
  }

  return (
    <AuthLayout
      isOpen={isOpen}
      onClose={onClose}
      titleId="signin-modal-title"
      headlineTop="Welcome back."
      headlineHighlight="May tanong ka?"
      asideCaption="Answers from your PDF, with the page to check."
    >
      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex w-full max-w-[380px] flex-col gap-[18px]"
      >
        <h1 id="signin-modal-title" className="m-0 font-display text-[36px] font-bold">
          Sign in
        </h1>

        <GoogleButton />

        <span className="text-center text-[13px] text-[#5a5675]">
          or use your email
        </span>

        <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
          Email
          <input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="box-border min-h-[48px] rounded-[12px] border-2 border-[#17123a] px-[14px] font-sans text-[15px] font-normal text-[#17123a] placeholder:text-[#8e8aa8] focus:outline-2 focus:outline-offset-2 focus:outline-[#4b2ee6]"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
          Password
          <input
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            className="box-border min-h-[48px] rounded-[12px] border-2 border-[#17123a] px-[14px] font-sans text-[15px] font-normal text-[#17123a] placeholder:text-[#8e8aa8] focus:outline-2 focus:outline-offset-2 focus:outline-[#4b2ee6]"
          />
        </label>

        <button
          type="button"
          className="min-h-[44px] cursor-pointer self-end border-0 bg-transparent p-0 font-sans text-[14px] text-[#4b2ee6] hover:text-[#2f19a8]"
        >
          Forgot password?
        </button>

        <button
          type="submit"
          className="min-h-[52px] cursor-pointer rounded-[12px] border-2 border-[#17123a] bg-[#ffd23f] font-sans text-[15px] font-semibold text-[#17123a] shadow-[5px_5px_0_#17123a] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
        >
          Sign in
        </button>

        <p className="m-0 text-center text-[14px]">
          No account yet?{' '}
          <a
            href="/signup"
            onClick={(e) => handleNavClick(e, '/signup')}
            className="font-semibold text-[#4b2ee6] hover:text-[#2f19a8]"
          >
            Sign up
          </a>
        </p>
      </form>
    </AuthLayout>
  )
}
