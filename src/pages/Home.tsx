// Demo screen: replace it with your app. It shows the offline queue, photo compression and sharing.
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import SyncList from '../components/SyncList'
import { compressImage } from '../lib/image'
import { takeSharedFiles } from '../lib/shared'
import { enqueue } from '../lib/sync'
import type { NotePayload } from '../lib/handlers'

export default function Home() {
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState<File>()
  const [message, setMessage] = useState('')

  async function loadPhoto(file: File) {
    try {
      setPhoto(await compressImage(file))
      setMessage('')
    } catch {
      setMessage('Could not read that photo. Try a JPG or PNG.')
    }
  }

  useEffect(() => {
    void takeSharedFiles().then((files) => {
      if (files[0]) void loadPhoto(files[0]) // the demo keeps only the first one
    })
  }, [])

  function choose(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // lets you pick the same photo again
    if (file) void loadPhoto(file)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    try {
      await enqueue('note', body, { text: body, photo } satisfies NotePayload)
      setText('')
      setPhoto(undefined)
      setMessage('Saved.')
    } catch {
      setMessage('Could not save on this device.')
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="space-y-3">
        <textarea value={text} onChange={(e) => setText(e.target.value)} required maxLength={500}
          aria-label="Note" placeholder="Write a note (works offline)"
          className="w-full rounded-lg border border-slate-300 bg-white p-3" />
        <label className="block text-sm">
          Photo (optional)
          <input type="file" accept="image/*" onChange={choose} className="mt-1 block w-full" />
        </label>
        {photo && (
          <p className="text-sm text-slate-500">
            Photo ready ({Math.round(photo.size / 1024)} KB){' '}
            <button type="button" onClick={() => setPhoto(undefined)} className="underline">Remove</button>
          </p>
        )}
        <button className="w-full rounded-lg bg-teal-800 py-3 font-bold text-white">Save note</button>
        <p role="status" className="text-sm">{message}</p>
      </form>
      <SyncList />
    </div>
  )
}
