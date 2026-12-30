// One upload function per kind of offline change. Add yours here.
// A handler must be safe to run twice: a retry happens if the connection drops halfway.
import type { OutboxItem } from './db'
import { supabase } from './supabase'

export type NotePayload = { text: string; photo?: File }

async function note(item: OutboxItem) {
  const { text, photo } = item.payload as NotePayload

  if (!supabase) {
    await new Promise((resolve) => setTimeout(resolve, 800)) // demo mode: pretend to upload
    return
  }

  let photoPath: string | null = null
  if (photo) {
    photoPath = `${item.userId}/${item.id}.jpg`
    const { error } = await supabase.storage.from('uploads').upload(photoPath, photo)
    if (error && !error.message.toLowerCase().includes('already exists')) throw error
  }

  const { error } = await supabase.from('notes').insert({ id: item.id, body: text, photo_path: photoPath })
  if (error && error.code !== '23505') throw error // 23505 = already uploaded
}

export const handlers = { note }
