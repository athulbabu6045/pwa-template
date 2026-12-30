import { useEffect, useState } from 'react'

export default function StorageCard() {
  const [usage, setUsage] = useState('unknown')
  const [persisted, setPersisted] = useState<boolean>()

  useEffect(() => {
    void navigator.storage?.estimate?.().then((e) => setUsage(`${((e.usage ?? 0) / 1024 / 1024).toFixed(1)} MB`))
    void navigator.storage?.persisted?.().then(setPersisted)
  }, [])

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-3">
      <h2 className="font-semibold">Storage</h2>
      <p>Used: {usage}</p>
      {persisted === true && <p>Your saved data is protected.</p>}
      {persisted === false && (
        <button type="button" onClick={async () => setPersisted(await navigator.storage.persist())} className="mt-2 text-teal-800 underline">
          Protect saved data
        </button>
      )}
    </section>
  )
}
