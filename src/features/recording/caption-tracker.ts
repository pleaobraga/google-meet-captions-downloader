import type { ObservedBlock, Utterance } from '@/shared/types'
import {
  addLostTail,
  findLostTail,
  restoreLostTails,
  type LostTail,
} from './lost-tail'
import { mergeCaptionText } from './merge-text'

type OpenBlock = {
  utterance: Utterance
  /** Último texto lido do bloco. */
  shown: string
  /** Texto da fala pelo Meet, sem os trechos recuperados. */
  base: string
  lostTails: LostTail[]
}

export class CaptionTracker {
  private list: Utterance[] = []
  private open = new Map<object, OpenBlock>()
  private readonly createId: () => string

  constructor(createId: () => string) {
    this.createId = createId
  }

  get utterances(): readonly Utterance[] {
    return this.list
  }

  load(existing: Utterance[]): void {
    this.list = existing.map((utterance) => ({ ...utterance, final: true }))
    this.open.clear()
  }

  sync(blocks: ObservedBlock[], now: number): boolean {
    let changed = false
    const seen = new Set<object>()

    for (const block of blocks) {
      const text = block.text.trim()
      if (!text) continue
      const speaker = block.speaker.trim()
      seen.add(block.key)

      const openBlock = this.open.get(block.key)
      if (!openBlock) {
        this.openUtterance(block.key, speaker, text, now)
        changed = true
        continue
      }

      const { utterance } = openBlock
      if (speaker && speaker !== utterance.speaker) {
        utterance.speaker = speaker
        changed = true
      }
      if (text === openBlock.shown) continue

      const merged = mergeCaptionText(openBlock.base, text)
      if (merged.kind === 'split') {
        utterance.final = true
        this.openUtterance(block.key, utterance.speaker, merged.text, now)
      } else {
        const lost = findLostTail(openBlock.base, merged.text)
        const restored = restoreLostTails(
          merged.text,
          lost ? addLostTail(openBlock.lostTails, lost) : openBlock.lostTails
        )
        openBlock.shown = text
        openBlock.base = merged.text
        openBlock.lostTails = restored.tails
        utterance.text = restored.text
      }
      changed = true
    }

    for (const [key, { utterance }] of this.open) {
      if (!seen.has(key)) {
        utterance.final = true
        this.open.delete(key)
        changed = true
      }
    }
    return changed
  }

  finalizeAll(): boolean {
    if (this.open.size === 0) return false
    for (const { utterance } of this.open.values()) utterance.final = true
    this.open.clear()
    return true
  }

  private openUtterance(
    key: object,
    speaker: string,
    text: string,
    now: number
  ) {
    const utterance: Utterance = {
      id: this.createId(),
      speaker,
      startedAt: now,
      text,
      final: false,
    }
    this.list.push(utterance)
    this.open.set(key, { utterance, shown: text, base: text, lostTails: [] })
  }
}
