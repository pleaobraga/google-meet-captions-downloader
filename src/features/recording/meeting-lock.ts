export type ReleaseLock = () => void

export type AcquireMeetingLock = (code: string) => Promise<ReleaseLock | null>

/**
 * Trava que deixa só uma aba gravar cada reunião (R2.6). Devolve `null` se outra
 * aba já está com ela. O Chrome solta a trava sozinho quando a página fecha ou
 * recarrega, então uma aba que sumiu nunca bloqueia as outras.
 */
export function createMeetingLock(locks: LockManager): AcquireMeetingLock {
  return (code) =>
    new Promise((resolve, reject) => {
      locks
        .request(`meet-captions:${code}`, { ifAvailable: true }, (lock) => {
          if (!lock) {
            resolve(null)
            return undefined
          }
          return new Promise<void>((release) => resolve(release))
        })
        .catch(reject)
    })
}
