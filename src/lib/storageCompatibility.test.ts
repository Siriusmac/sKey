// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { migrateStorageKey, migrateWorkspace, previousStorageKey } from './storageCompatibility'
import { createCloudWorkspace, readPendingCloudSave } from './cloudSync'

afterEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

it('preserves pending work and blocks automatic submission after migration', () => {
  const suffix = 'family:a:user:one:v3'
  const raw = '{"version":3,"movements":[{"id":"offline"}]}'
  const pending = JSON.stringify({ mutationId: 'offline', createdAt: new Date().toISOString(), attempts: 1 })
  localStorage.setItem(previousStorageKey(suffix), raw)
  localStorage.setItem(previousStorageKey(suffix + ':cloud-sync-pending'), pending)
  migrateWorkspace('a', 'one')
  const workspace = createCloudWorkspace('skey:' + suffix)
  expect(localStorage.getItem(workspace)).toBe(raw)
  expect(readPendingCloudSave(workspace)).toMatchObject({ mutationId: 'offline', blocked: true })
  expect(localStorage.getItem(previousStorageKey(suffix))).toBe(raw)
  expect(localStorage.getItem(previousStorageKey(suffix + ':cloud-sync-pending'))).toBe(pending)
})

it('never overwrites current values or migrates another account', () => {
  for (const suffix of ['active-family:one', 'cloud-imported:a:one:v1', 'family:a:user:one:v3', 'family:a:user:one:v3:cloud-sync-pending']) {
    localStorage.setItem(previousStorageKey(suffix), 'old')
    const key = migrateStorageKey(suffix)
    expect(localStorage.getItem(key)).toBe('old')
    localStorage.setItem(key, 'current')
    expect(localStorage.getItem(migrateStorageKey(suffix))).toBe('current')
  }
  migrateWorkspace('b', 'one')
  migrateWorkspace('a', 'two')
  expect(localStorage.getItem('skey:family:b:user:one:v3')).toBeNull()
  expect(localStorage.getItem('skey:family:a:user:two:v3')).toBeNull()
})
