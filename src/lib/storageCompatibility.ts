// The only historical identifier needed to read installed clients. Never
// delete the source: devices can return after long periods offline.
const previousNamespace = 'valar-morghulis'

export function previousStorageKey(suffix: string) {
  return `${previousNamespace}:${suffix}`
}

export function migrateStorageKey(suffix: string) {
  const key = `skey:${suffix}`
  if (localStorage.getItem(key) === null) {
    const raw = localStorage.getItem(previousStorageKey(suffix))
    if (raw !== null) localStorage.setItem(key, raw)
  }
  return key
}

export function migrateWorkspace(familyId: string, userId: string) {
  const suffix = `family:${familyId}:user:${userId}:v3`
  migrateStorageKey(suffix)
  migrateStorageKey(`${suffix}:cloud-sync-pending`)
}
