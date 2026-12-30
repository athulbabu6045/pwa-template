import { useSyncExternalStore } from 'react'

type InstallEvent = Event & { prompt: () => Promise<unknown> }

let saved: InstallEvent | null = null
const listeners = new Set<() => void>()

function set(event: InstallEvent | null) {
  saved = event
  listeners.forEach((listener) => listener())
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  set(e as InstallEvent)
})
window.addEventListener('appinstalled', () => set(null))

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** `install` is null when the browser is not offering installation. */
export function useInstall() {
  const event = useSyncExternalStore(subscribe, () => saved)
  if (!event) return null
  return async () => {
    await event.prompt()
    set(null) // each event can be used once
  }
}
