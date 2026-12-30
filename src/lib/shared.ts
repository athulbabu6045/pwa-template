/** Returns the files another app shared with us (saved by the service worker), then clears them. */
export async function takeSharedFiles(): Promise<File[]> {
  if (!('caches' in window) || !(await caches.has('shared-files'))) return []
  const cache = await caches.open('shared-files')
  const files = await Promise.all((await cache.keys()).map(async (request, i) => {
    const blob = await (await cache.match(request))!.blob()
    return new File([blob], `shared-${i}`, { type: blob.type })
  }))
  await caches.delete('shared-files')
  return files
}
