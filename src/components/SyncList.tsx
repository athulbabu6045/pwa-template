import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { syncOutbox } from '../lib/sync'

export default function SyncList() {
  const items = useLiveQuery(() => db.outbox.orderBy('createdAt').toArray()) ?? []

  return (
    <section className="space-y-2">
      <h2 className="font-bold">Waiting to upload: {items.length}</h2>
      {items.length === 0 && <p className="text-sm text-slate-500">Everything is uploaded.</p>}
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="break-words">{item.label}</p>
            {item.error && <p className="text-sm text-rose-700">{item.error}</p>}
            <button type="button" onClick={() => db.outbox.delete(item.id)} className="text-sm underline">
              Discard
            </button>
          </li>
        ))}
      </ul>
      {items.length > 0 && (
        <button type="button" onClick={() => void syncOutbox()} className="text-teal-800 underline">
          Retry now
        </button>
      )}
    </section>
  )
}
