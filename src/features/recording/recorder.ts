import {
  clearLiveStatus,
  findLatestMeetingByCode,
  getDiagnostics,
  getMeeting,
  isCaptionsOff,
  saveDiagnostics,
  saveMeeting,
  setCaptionsOff,
  setLiveStatus,
} from '@/shared/storage'
import type {
  CaptionsState,
  LiveState,
  Meeting,
  ObservedBlock,
  Session,
  Utterance,
} from '@/shared/types'
import { CaptionTracker } from './caption-tracker'
import { DiagnosticRecorder } from './diagnostics'
import { shouldContinueMeeting } from './meeting-identity'
import type { AcquireMeetingLock, ReleaseLock } from './meeting-lock'

export const SAVE_INTERVAL_MS = 1_000
export const HEARTBEAT_MS = 15_000
export const UNAVAILABLE_AFTER_MS = 20_000

export type RecorderOptions = {
  now: () => number
  createId: () => string
  tabToken: string
  acquireLock: AcquireMeetingLock
  diagnosticsEnabled: () => boolean
  userAgent: string
  language: string
}

/**
 * Grava uma reunião: transforma os blocos do Meet em falas, salva no storage
 * no máximo uma vez por segundo e publica o status ao vivo.
 */
export class Recorder {
  private readonly options: RecorderOptions
  private meeting: Meeting | null = null
  private persisted = false
  private tracker: CaptionTracker
  private lastSaveAt = 0
  private saveTimer: ReturnType<typeof setTimeout> | null = null
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null
  private missingSince: number | null = null
  private state: LiveState = 'waiting'
  private diagnostics: DiagnosticRecorder | null = null
  private blockedCode: string | null = null
  private releaseLock: ReleaseLock | null = null
  private sawCaptionsOn = false
  private sawSpeech = false
  private offByUser = false
  private versionCounter = 0

  constructor(options: RecorderOptions) {
    this.options = options
    this.tracker = new CaptionTracker(options.createId)
  }

  get active(): boolean {
    return this.meeting !== null || this.blockedCode !== null
  }

  get blocked(): boolean {
    return this.blockedCode !== null
  }

  get code(): string | null {
    return this.meeting?.code ?? this.blockedCode ?? null
  }

  /** Aumenta sempre que algo visível muda (falas, estado, entrar ou sair). */
  get version(): number {
    return this.versionCounter
  }

  snapshot(): {
    utterances: Utterance[]
    sessions: Session[]
    state: LiveState
  } | null {
    const meeting = this.meeting
    if (!meeting) return null
    return {
      utterances: this.tracker.utterances.map((u) => ({ ...u })),
      sessions: meeting.sessions.map((s) => ({ ...s })),
      state: this.state,
    }
  }

  get captionsOffByUser(): boolean {
    return this.meeting !== null && this.offByUser
  }

  /** Entra na reunião. Se outra aba já a grava, fica bloqueado: chame de novo. */
  async join(code: string, title: string): Promise<void> {
    const release = await this.options.acquireLock(code)
    this.blockedCode = release ? null : code
    if (!release) return
    this.releaseLock = release
    try {
      await this.open(code, title)
    } catch (error) {
      // Sem soltar, a própria aba ficaria bloqueada na próxima tentativa.
      this.unlock()
      throw error
    }
  }

  private async open(code: string, title: string): Promise<void> {
    const now = this.options.now()
    this.tracker = new CaptionTracker(this.options.createId)
    this.persisted = false
    this.sawCaptionsOn = false
    this.sawSpeech = false
    this.offByUser = await isCaptionsOff(code, now)

    const previous = await findLatestMeetingByCode(code)
    const existing =
      previous && shouldContinueMeeting(previous, now)
        ? await getMeeting(previous.id)
        : undefined

    if (existing) {
      existing.sessions.push({ startedAt: now, endedAt: now })
      this.meeting = existing
      this.persisted = true
      this.tracker.load(existing.utterances)
    } else {
      this.meeting = {
        id: `${code}_${now}`,
        code,
        title,
        startedAt: now,
        sessions: [{ startedAt: now, endedAt: now }],
        utterances: [],
      }
    }

    this.diagnostics = this.options.diagnosticsEnabled()
      ? new DiagnosticRecorder(
          {
            meetingId: this.meeting.id,
            code,
            startedAt: now,
            userAgent: this.options.userAgent,
            language: this.options.language,
          },
          await getDiagnostics(this.meeting.id)
        )
      : null

    this.state = 'waiting'
    this.missingSince = null
    this.versionCounter++
    this.heartbeatTimer = setInterval(() => this.heartbeat(), HEARTBEAT_MS)
    await this.publishLive()
  }

  observe(
    blocks: ObservedBlock[] | null,
    captionsState: CaptionsState,
    region: Element | null
  ): void {
    const meeting = this.meeting
    if (!meeting) return
    const now = this.options.now()
    const previousState = this.state
    let changed: boolean

    this.diagnostics?.record(blocks, region, captionsState, now)

    if (blocks === null) {
      changed = this.tracker.sync([], now)
      if (captionsState === 'off') {
        this.state = 'captions-off'
        this.missingSince = null
        if (this.sawCaptionsOn) this.rememberOffByUser(meeting.code, true)
      } else {
        this.missingSince ??= now
        if (now - this.missingSince >= UNAVAILABLE_AFTER_MS) {
          this.state = 'captions-unavailable'
        }
      }
    } else {
      this.missingSince = null
      this.sawCaptionsOn = true
      if (blocks.length > 0) this.sawSpeech = true
      this.state = this.sawSpeech ? 'recording' : 'waiting'
      changed = this.tracker.sync(blocks, now)
      this.rememberOffByUser(meeting.code, false)
    }

    if (changed) this.scheduleSave()
    if (changed || this.state !== previousState) this.versionCounter++
    if (this.state !== previousState) void this.publishLive()
  }

  setTitle(title: string): void {
    const meeting = this.meeting
    if (!meeting || !title || title === meeting.title) return
    meeting.title = title
    if (this.persisted) this.scheduleSave()
  }

  async flush(): Promise<void> {
    this.clearSaveTimer()
    const meeting = this.meeting
    if (!meeting) return
    this.lastSaveAt = this.options.now()
    await this.persist(meeting)
  }

  async leave(): Promise<void> {
    if (this.blockedCode !== null) {
      this.blockedCode = null
      return
    }
    const meeting = this.meeting
    if (!meeting) return
    // Zera antes de qualquer await: um timer pendente não pode salvar depois.
    this.reset()

    try {
      this.tracker.finalizeAll()
      const session = meeting.sessions.at(-1)
      if (session) session.endedAt = this.options.now()

      await this.persist(meeting)
      this.diagnostics = null
      await clearLiveStatus(this.options.tabToken)
    } finally {
      this.unlock()
    }
  }

  /** Larga a reunião sem salvar, quando o Chrome já cortou o acesso ao storage. */
  abandon(): void {
    this.blockedCode = null
    this.reset()
    this.unlock()
  }

  private reset(): void {
    this.meeting = null
    this.versionCounter++
    this.clearSaveTimer()
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer)
    this.heartbeatTimer = null
  }

  private unlock(): void {
    this.releaseLock?.()
    this.releaseLock = null
  }

  private rememberOffByUser(code: string, off: boolean): void {
    if (this.offByUser === off) return
    this.offByUser = off
    void setCaptionsOff(code, this.options.now(), off)
  }

  private scheduleSave(): void {
    if (this.saveTimer) return
    const delay = Math.max(
      0,
      this.lastSaveAt + SAVE_INTERVAL_MS - this.options.now()
    )
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null
      void this.flush()
    }, delay)
  }

  private clearSaveTimer(): void {
    if (this.saveTimer) clearTimeout(this.saveTimer)
    this.saveTimer = null
  }

  private async persist(meeting: Meeting): Promise<void> {
    meeting.utterances = this.tracker.utterances.map((utterance) => ({
      ...utterance,
    }))
    if (this.diagnostics) await saveDiagnostics(this.diagnostics.toLog())
    if (!this.persisted && meeting.utterances.length === 0) return
    this.persisted = true
    // Preserva o título que eu dei na tela de reuniões (R5.8).
    const stored = await getMeeting(meeting.id)
    if (stored?.customTitle) meeting.customTitle = stored.customTitle
    else delete meeting.customTitle
    await saveMeeting(structuredClone(meeting))
    if (this.meeting === meeting) void this.publishLive()
  }

  private heartbeat(): void {
    const meeting = this.meeting
    if (!meeting) return
    const session = meeting.sessions.at(-1)
    if (session) session.endedAt = this.options.now()
    if (this.persisted) this.scheduleSave()
    void this.publishLive()
  }

  private async publishLive(): Promise<void> {
    const meeting = this.meeting
    if (!meeting) return
    const now = this.options.now()
    await setLiveStatus({
      meetingId: this.persisted ? meeting.id : null,
      code: meeting.code,
      title: meeting.title,
      since: meeting.sessions.at(-1)?.startedAt ?? meeting.startedAt,
      heartbeatAt: now,
      state: this.state,
      utteranceCount: this.tracker.utterances.length,
      tabToken: this.options.tabToken,
    })
  }
}
