import { expect, test } from 'vitest'
import { LIVE_STALE_MS } from '@/shared/storage'
import type { LiveStatus } from '@/shared/types'
import { LIVE_EXPIRY_ALARM, scheduleLiveExpiry } from './live-expiry'

test('confere o selo de novo logo depois de o status vencer', async () => {
  const live: LiveStatus = {
    meetingId: 'm1',
    code: 'abc-defg-hij',
    title: 'Daily',
    since: 0,
    heartbeatAt: 100_000,
    state: 'recording',
    utteranceCount: 1,
    tabToken: 't',
  }
  await scheduleLiveExpiry(live)
  expect(chrome.alarms.create).toHaveBeenCalledWith(LIVE_EXPIRY_ALARM, {
    when: 100_000 + LIVE_STALE_MS + 1_000,
  })
})
