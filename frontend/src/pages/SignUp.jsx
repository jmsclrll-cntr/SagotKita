import { useState } from 'react'
import GoogleButton from '../components/GoogleButton.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

export default function SignUp({
  isOpen = true,
  onClose,
  onNavigate,
  onSignIn,
}) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleNavClick = (e, path) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onNavigate(path)
  }

  const handleGoogleSignUp = async () => {
    setError('')
    setNotice('')
    if (!isSupabaseConfigured || !supabase) {
      setError('Add your Supabase keys first to use Google sign-up.')
      return
    }
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/profile` },
    })
    if (oauthErr) setError(oauthErr.message)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')

    if (!agreed) {
      setError('Please agree to the Terms and Privacy Policy to continue.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (!isSupabaseConfigured || !supabase) {
      setNotice(
        'Demo mode is active (Supabase keys not set yet). Sign in with cantre@gmail.com / 1234.',
      )
      return
    }

    setIsSubmitting(true)
    try {
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() || email.trim().split('@')[0] },
        },
      })
      if (signUpErr) {
        setError(signUpErr.message)
        return
      }
      if (data.session && data.user) {
        onSignIn?.({
          id: data.user.id,
          name: fullName.trim() || data.user.email?.split('@')[0] || 'User',
          email: data.user.email || email.trim(),
        })
        return
      }
      setNotice(
        'Account created! Check your email to confirm your address, then sign in.',
      )
    } finally {
      setIsSubmitting(false)
    }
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
        onSubmit={handleSubmit}
        className="flex w-full max-w-[380px] flex-col gap-4"
      >
        <h1
          id="signup-modal-title"
          className="m-0 font-display text-[36px] font-bold"
        >
          Sign up
        </h1>

        <GoogleButton onClick={handleGoogleSignUp} />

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

        {notice && (
          <p
            role="status"
            className="m-0 rounded-[10px] border-2 border-[#1F5C4A] bg-[#FBF6EA] px-3.5 py-2.5 text-[13px] font-semibold text-[#1F5C4A]"
          >
            {notice}
          </p>
        )}

        <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
          Full name
          <input
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name"
            required
            className="box-border min-h-[48px] rounded-[12px] border-2 border-[#1B1B18] px-[14px] font-sans text-[15px] font-normal text-[#1B1B18] placeholder:text-[#9C988B] focus:outline-2 focus:outline-offset-2 focus:outline-[#1F5C4A]"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="box-border min-h-[48px] rounded-[12px] border-2 border-[#1B1B18] px-[14px] font-sans text-[15px] font-normal text-[#1B1B18] placeholder:text-[#9C988B] focus:outline-2 focus:outline-offset-2 focus:outline-[#1F5C4A]"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
          Password
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
            minLength={8}
            className="box-border min-h-[48px] rounded-[12px] border-2 border-[#1B1B18] px-[14px] font-sans text-[15px] font-normal text-[#1B1B18] placeholder:text-[#9C988B] focus:outline-2 focus:outline-offset-2 focus:outline-[#1F5C4A]"
          />
        </label>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-[10px] text-[14px]">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="h-5 w-5 cursor-pointer accent-[#1F5C4A]"
          />
          <span>I agree to the Terms and Privacy Policy</span>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[52px] cursor-pointer rounded-[12px] border-2 border-[#1B1B18] bg-[#F5A623] font-sans text-[15px] font-semibold text-[#1B1B18] shadow-[5px_5px_0_#1B1B18] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:opacity-60"
        >
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>

        <p className="m-0 text-center text-[14px]">
          Already have an account?{' '}
          <a
            href="/signin"
            onClick={(e) => handleNavClick(e, '/signin')}
            className="font-semibold text-[#1F5C4A] hover:text-[#174739]"
          >
            Sign in
          </a>
        </p>
      </form>
    </AuthLayout>
  )
}
