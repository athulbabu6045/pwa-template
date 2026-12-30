import { supabase } from './supabase'

export const pushSupported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const pushConfigured = Boolean(supabase && import.meta.env.VITE_VAPID_PUBLIC_KEY)

export async function isSubscribed() {
  if (!pushSupported || Notification.permission !== 'granted') return false
  const registration = await navigator.serviceWorker.getRegistration()
  return Boolean(await registration?.pushManager.getSubscription())
}

export async function enablePush() {
  if (!supabase || !pushSupported) throw new Error('Notifications are not available.')
  if ((await Notification.requestPermission()) !== 'granted')
    throw new Error('Notifications are blocked or were not allowed.')

  const registration = await navigator.serviceWorker.getRegistration()
  if (!registration) throw new Error('No service worker. Test with "npm run build" and "npm run preview".')

  const subscription = (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: import.meta.env.VITE_VAPID_PUBLIC_KEY,
    }))

  const { error } = await supabase.from('push_subscriptions')
    .upsert({ endpoint: subscription.endpoint, subscription: subscription.toJSON() })
  if (error) throw error
}

export async function disablePush() {
  if (!pushSupported) return
  const registration = await navigator.serviceWorker.getRegistration()
  const subscription = await registration?.pushManager.getSubscription()
  if (!subscription) return
  await supabase?.from('push_subscriptions').delete().eq('endpoint', subscription.endpoint)
  await subscription.unsubscribe()
}
