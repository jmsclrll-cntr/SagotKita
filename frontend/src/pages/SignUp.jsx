import GoogleButton from '../components/GoogleButton.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'

export default function SignUp({ isOpen = true, onClose, onNavigate }) {
  const handleNavClick = (e, path) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onNavigate(path)
  }

  return (
    <AuthLayout
      isOpen={isOpen}
      onClose={onClose}
      titleId="signup-modal-title"
      headlineTop="Tara, simulan"
      headlineHighlight="na natin."
      asideCaption="Create an account to start asking your PDFs."
    >
      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex w-full max-w-[380px] flex-col gap-4"
      >
        <h1 id="signup-modal-title" className="m-0 font-display text-[36px] font-bold">
          Sign up
        </h1>

        <GoogleButton />

        <span className="text-center text-[13px] text-[#5a5675]">
          or use your email
        </span>

        <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
          Full name
          <input
            type="text"
            autoComplete="name"
            placeholder="Your name"
            className="box-border min-h-[48px] rounded-[12px] border-2 border-[#17123a] px-[14px] font-sans text-[15px] font-normal text-[#17123a] placeholder:text-[#8e8aa8] focus:outline-2 focus:outline-offset-2 focus:outline-[#4b2ee6]"
          />
        </label>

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
            autoComplete="new-password"
            placeholder="At least 8 characters"
            className="box-border min-h-[48px] rounded-[12px] border-2 border-[#17123a] px-[14px] font-sans text-[15px] font-normal text-[#17123a] placeholder:text-[#8e8aa8] focus:outline-2 focus:outline-offset-2 focus:outline-[#4b2ee6]"
          />
        </label>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-[10px] text-[14px]">
          <input
            type="checkbox"
            className="h-5 w-5 cursor-pointer accent-[#4b2ee6]"
          />
          <span>I agree to the Terms and Privacy Policy</span>
        </label>

        <button
          type="submit"
          className="min-h-[52px] cursor-pointer rounded-[12px] border-2 border-[#17123a] bg-[#ffd23f] font-sans text-[15px] font-semibold text-[#17123a] shadow-[5px_5px_0_#17123a] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
        >
          Create account
        </button>

        <p className="m-0 text-center text-[14px]">
          Already have an account?{' '}
          <a
            href="/signin"
            onClick={(e) => handleNavClick(e, '/signin')}
            className="font-semibold text-[#4b2ee6] hover:text-[#2f19a8]"
          >
            Sign in
          </a>
        </p>
      </form>
    </AuthLayout>
  )
}
