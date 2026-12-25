import { LIVE_STALE_MS } from '@/shared/storage'
import type { LiveStatus } from '@/shared/types'

export const LIVE_EXPIRY_ALARM = 'live-expiry'
const MARGIN_MS = 1_000

/**
 * Agenda uma nova conferência do selo para quando este status vencer. Se a aba
 * do Meet fechar sem avisar, nada muda no storage e o selo ficaria preso em REC.
 */
export async function scheduleLiveExpiry(live: LiveStatus): Promise<void> {
  await chrome.alarms.create(LIVE_EXPIRY_ALARM, {
    when: live.heartbeatAt + LIVE_STALE_MS + MARGIN_MS,
  })
}
