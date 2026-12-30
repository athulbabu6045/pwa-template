import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { app } from '../../app.config'

export default function Login() {
  const [isSignUp, setSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setMessage('')
    const credentials = { email: email.trim(), password }
    const { data, error } = isSignUp
      ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword(credentials)
    setBusy(false)
    if (error) setMessage(error.message)
    else if (!data.session) setMessage('Check your email to confirm your account.')
  }

  const field = 'w-full rounded-lg border border-slate-300 bg-white px-4 py-3'

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-2xl font-bold text-teal-800">{isSignUp ? 'Create account' : `Log in to ${app.name}`}</h1>
      <input className={field} type="email" required autoComplete="email" aria-label="Email" placeholder="Email"
        value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={field} type="password" required minLength={isSignUp ? 8 : undefined} aria-label="Password"
        placeholder="Password" autoComplete={isSignUp ? 'new-password' : 'current-password'}
        value={password} onChange={(e) => setPassword(e.target.value)} />
      <button disabled={busy} className="w-full rounded-lg bg-teal-800 py-3 font-bold text-white disabled:opacity-60">
        {busy ? 'Please wait' : isSignUp ? 'Sign up' : 'Log in'}
      </button>
      <p role="status" className="text-sm text-rose-700">{message}</p>
      <button type="button" onClick={() => setSignUp(!isSignUp)} className="text-sm underline">
        {isSignUp ? 'I already have an account' : 'Create a new account'}
      </button>
    </form>
  )
}
