import type { AcquireMeetingLock } from '../meeting-lock'

/** Trava entre abas para os testes: o jsdom não tem `navigator.locks`. */
export function createFakeLock(): AcquireMeetingLock {
  const held = new Set<string>()
  return async (code) => {
    if (held.has(code)) return null
    held.add(code)
    return () => {
      held.delete(code)
    }
  }
}
