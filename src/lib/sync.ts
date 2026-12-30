import { db, type OutboxItem } from './db'
import { supabase } from './supabase'
import { handlers } from './handlers'

let running = false
let again = false // something changed while a sync was running

async function currentUserId() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.user.id ?? null
}

/** Save a change on the device first, then try to upload it. */
export async function enqueue(type: keyof typeof handlers, label: string, payload: unknown) {
  await db.outbox.add({
    id: crypto.randomUUID(),
    type,
    label,
    payload,
    userId: await currentUserId(),
    createdAt: Date.now(),
  })
  void syncOutbox()
}

async function upload(item: OutboxItem) {
  const handler = handlers[item.type as keyof typeof handlers]
  if (!handler) throw new Error(`No handler for "${item.type}"`)
  await handler(item)
}

export async function syncOutbox() {
  if (running) {
    again = true
    return
  }
  if (!navigator.onLine) return
  running = true
  try {
    const userId = await currentUserId()
    if (supabase && !userId) return // log in first

    for (const item of await db.outbox.orderBy('createdAt').toArray()) {
      if (item.userId !== userId) continue // belongs to another account
      try {
        await upload(item)
        await db.outbox.delete(item.id) // only after it fully succeeded
      } catch (error) {
        console.error('Upload failed:', item.label, error)
        await db.outbox.update(item.id, { error: (error as { message?: string }).message ?? String(error) })
      }
    }
  } finally {
    running = false
    if (again) {
      again = false
      void syncOutbox()
    }
  }
}

/** Sync on app start, on reconnect and when the app comes back to the screen. */
export function startSync() {
  const run = () => void syncOutbox()
  const onVisible = () => {
    if (document.visibilityState === 'visible') run()
  }
  run()
  window.addEventListener('online', run)
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    window.removeEventListener('online', run)
    document.removeEventListener('visibilitychange', onVisible)
  }
}
