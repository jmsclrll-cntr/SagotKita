import { useState } from 'react'
import GoogleButton from '../components/GoogleButton.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'

const DEMO_EMAIL = 'cantre@gmail.com'
const DEMO_PASSWORD = '1234'

export default function SignIn({
  isOpen = true,
  onClose,
  onNavigate,
  onSignIn,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleNavClick = (e, path) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onNavigate(path)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (
      email.trim().toLowerCase() === DEMO_EMAIL &&
      password === DEMO_PASSWORD
    ) {
      setError('')
      onSignIn?.({ name: 'Cantre', email: DEMO_EMAIL })
      return
    }
    setError('Invalid email or password.')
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
        onSubmit={handleSubmit}
        className="flex w-full max-w-[380px] flex-col gap-[18px]"
      >
        <h1
          id="signin-modal-title"
          className="m-0 font-display text-[36px] font-bold"
        >
          Sign in
        </h1>

        <GoogleButton />

        <span className="text-center text-[13px] text-[#5C5A52]">
          or use your email
        </span>

        {error && (
          <p
            role="alert"
            className="m-0 rounded-[10px] border-2 border-[#1B1B18] bg-[#FFE08A] px-3.5 py-2.5 text-[13px] font-semibold text-[#1B1B18]"
          >
            {error}
          </p>
        )}

        <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (error) setError('')
            }}
            placeholder="you@example.com"
            required
            className="box-border min-h-[48px] rounded-[12px] border-2 border-[#1B1B18] px-[14px] font-sans text-[15px] font-normal text-[#1B1B18] placeholder:text-[#9C988B] focus:outline-2 focus:outline-offset-2 focus:outline-[#1F5C4A]"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (error) setError('')
            }}
            placeholder="Your password"
            required
            className="box-border min-h-[48px] rounded-[12px] border-2 border-[#1B1B18] px-[14px] font-sans text-[15px] font-normal text-[#1B1B18] placeholder:text-[#9C988B] focus:outline-2 focus:outline-offset-2 focus:outline-[#1F5C4A]"
          />
        </label>

        <button
          type="button"
          className="min-h-[44px] cursor-pointer self-end border-0 bg-transparent p-0 font-sans text-[14px] text-[#1F5C4A] hover:text-[#174739]"
        >
          Forgot password?
        </button>

        <button
          type="submit"
          className="min-h-[52px] cursor-pointer rounded-[12px] border-2 border-[#1B1B18] bg-[#F5A623] font-sans text-[15px] font-semibold text-[#1B1B18] shadow-[5px_5px_0_#1B1B18] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
        >
          Sign in
        </button>

        <p className="m-0 text-center text-[14px]">
          No account yet?{' '}
          <a
            href="/signup"
            onClick={(e) => handleNavClick(e, '/signup')}
            className="font-semibold text-[#1F5C4A] hover:text-[#174739]"
          >
            Sign up
          </a>
        </p>
      </form>
    </AuthLayout>
  )
}
