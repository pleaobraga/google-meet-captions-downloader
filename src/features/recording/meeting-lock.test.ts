import { expect, test } from 'vitest'
import { createMeetingLock } from './meeting-lock'

/** Só o que a trava usa do Web Locks: pedido com `ifAvailable`. */
function createLocks(): LockManager {
  const held = new Set<string>()
  const request = async (
    name: string,
    _options: LockOptions,
    callback: (lock: Lock | null) => Promise<void> | undefined
  ) => {
    if (held.has(name)) return callback(null)
    held.add(name)
    try {
      return await callback({ name, mode: 'exclusive' })
    } finally {
      held.delete(name)
    }
  }
  return { request, query: async () => ({}) } as unknown as LockManager
}

test('só uma aba consegue a trava da mesma reunião', async () => {
  const acquire = createMeetingLock(createLocks())
  const results = await Promise.all([
    acquire('abc-defg-hij'),
    acquire('abc-defg-hij'),
    acquire('abc-defg-hij'),
  ])
  expect(results.filter((release) => release !== null)).toHaveLength(1)
  expect(await acquire('xyz-abcd-efg')).not.toBeNull()
})

test('depois de soltar, outra aba consegue', async () => {
  const acquire = createMeetingLock(createLocks())
  const release = await acquire('abc-defg-hij')
  release!()
  await Promise.resolve()
  await Promise.resolve()
  expect(await acquire('abc-defg-hij')).not.toBeNull()
})
