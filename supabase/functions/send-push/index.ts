// Body: { "user_id": "...", "title": "...", "body": "...", "url": "/" }
import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2'

const env = (name: string) => {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Missing secret: ${name}`)
  return value
}

webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'))
const supabase = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
const secret = env('WEBHOOK_SECRET')

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== secret) return new Response('Unauthorized', { status: 401 })

  const { user_id, title, body, url } = await req.json()
  const { data: subs, error } = await supabase.from('push_subscriptions')
    .select('endpoint, subscription').eq('user_id', user_id)
  if (error) return new Response(error.message, { status: 500 })

  const payload = JSON.stringify({ title, body, url })
  await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification(s.subscription, payload)
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode
      if (status === 404 || status === 410)
        await supabase.from('push_subscriptions').delete().eq('endpoint', s.endpoint) // expired
      else console.error(e)
    }
  }))

  return new Response('ok')
})
