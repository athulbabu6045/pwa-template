import { useEffect, useState } from 'react'
import { disablePush, enablePush, isSubscribed, pushConfigured, pushSupported } from '../lib/push'

export default function NotificationToggle() {
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    void isSubscribed().then(setOn)
  }, [])

  if (!pushSupported) return <p className="text-sm text-slate-500">Notifications are not supported on this device.</p>
  if (!pushConfigured) return <p className="text-sm text-slate-500">Notifications need Supabase and a VAPID key (see README).</p>

  async function toggle() {
    setBusy(true)
    setMessage('')
    try {
      if (on) await disablePush()
      else await enablePush()
    } catch (e) {
      setMessage((e as { message?: string }).message ?? String(e))
    }
    setOn(await isSubscribed())
    setBusy(false)
  }

  return (
    <div>
      <button type="button" onClick={toggle} disabled={busy} className="w-full rounded-lg border border-teal-700 p-3 font-semibold text-teal-800 disabled:opacity-50">
        {busy ? 'Please wait...' : on ? 'Turn off notifications' : 'Turn on notifications'}
      </button>
      <p role="status" className="mt-1 text-sm text-slate-500">{message || (on ? 'Notifications are on.' : 'Notifications are off.')}</p>
    </div>
  )
}
