import NotificationToggle from '../components/NotificationToggle'
import StorageCard from '../components/StorageCard'
import { useInstall } from '../lib/install'
import { disablePush } from '../lib/push'
import { supabase } from '../lib/supabase'

export default function Settings() {
  const install = useInstall()

  async function logOut() {
    await disablePush().catch(console.error) // stop this device getting this user's messages
    await supabase?.auth.signOut()
  }

  const button = 'w-full rounded-lg border border-teal-700 p-3 font-semibold text-teal-800'

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Settings</h1>
      {install && <button type="button" onClick={install} className={button}>Install app</button>}
      <StorageCard />
      <NotificationToggle />
      {supabase && <button type="button" onClick={logOut} className={button}>Log out</button>}
    </div>
  )
}
