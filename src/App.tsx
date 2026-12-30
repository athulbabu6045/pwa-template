import { useEffect } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import { app } from '../app.config'
import OfflineBanner from './components/OfflineBanner'
import UpdatePrompt from './components/UpdatePrompt'
import { supabase } from './lib/supabase'
import { startSync } from './lib/sync'
import { useSession } from './lib/useSession'
import Home from './pages/Home'
import Login from './pages/Login'
import Settings from './pages/Settings'

export default function App() {
  const session = useSession()
  const userId = session?.user.id

  useEffect(() => startSync(), [userId]) // restarts after login

  if (session === undefined) return <p className="p-6">Loading…</p>

  // with a backend you must log in; demo mode is open
  const signedIn = !supabase || Boolean(session)

  return (
    <BrowserRouter>
      <OfflineBanner />
      {signedIn && (
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-xl items-center justify-between p-4">
            <Link to="/" className="text-lg font-bold text-teal-800">{app.shortName}</Link>
            <Link to="/settings" className="font-semibold">Settings</Link>
          </nav>
        </header>
      )}
      <main className="mx-auto max-w-xl p-4 pb-24">
        {signedIn ? (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        ) : (
          <Login />
        )}
      </main>
      <UpdatePrompt />
    </BrowserRouter>
  )
}
