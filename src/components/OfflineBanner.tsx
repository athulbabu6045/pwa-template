import { useOnline } from '../lib/useOnline'

export default function OfflineBanner() {
  if (useOnline()) return null
  return (
    <p role="status" className="bg-amber-300 px-4 py-2 text-center text-sm font-semibold">
      You are offline. Changes are saved on this device.
    </p>
  )
}
