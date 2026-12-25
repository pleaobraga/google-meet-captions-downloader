import {
  STORAGE_KEYS,
  clearLiveStatus,
  getSettings,
  getStoppedCodes,
  onSettingsChange,
  onStorageKeysChange,
  setLiveStatus,
} from '@/shared/storage'
import { DEFAULT_SETTINGS, type Settings } from '@/shared/types'
import { CaptionsAutostart } from './captions-autostart'
import { parseMeetingCode } from './meeting-identity'
import {
  findCaptionsRegion,
  getMeetingTitle,
  hasCaptionText,
  isInCall,
  readCaptionBlocks,
  readCaptionsState,
} from './meet-dom'
import type { AcquireMeetingLock } from './meeting-lock'
import {
  createCaptionsStore,
  type CaptionsStore,
  type FloatingStatus,
} from '@/features/floating-captions/captions-store'
import {
  hideCaptions,
  showCaptions,
} from '@/features/floating-captions/hide-captions'
import {
  ensureFloatingButton,
  removeFloatingButton,
} from '@/features/floating-captions/meet-button'
import type { FloatingWindowHandle } from '@/features/floating-captions/open-floating-window'
import { HEARTBEAT_MS, Recorder } from './recorder'

export const POLL_MS = 1_000
export const OBSERVE_DEBOUNCE_MS = 100

export type ControllerDeps = {
  doc: Document
  win: Window
  now: () => number
  createId: () => string
  tabToken: string
  acquireLock: AcquireMeetingLock
  /** Fica falso quando a extensão é recarregada com o Meet aberto. */
  isExtensionAlive: () => boolean
  openFloatingWindow?: (options: {
    win: Window
    store: CaptionsStore
    onClose: () => void
  }) => Promise<FloatingWindowHandle | null>
}

/** Liga a gravação à página do Meet. */
export function startContentController(deps: ControllerDeps): {
  ready: Promise<void>
  dispose: () => Promise<void>
  store: CaptionsStore
} {
  let settings: Settings = DEFAULT_SETTINGS
  let disposed = false
  const autostart = new CaptionsAutostart(deps.now)
  const recorder = new Recorder({
    now: deps.now,
    createId: deps.createId,
    tabToken: deps.tabToken,
    acquireLock: deps.acquireLock,
    diagnosticsEnabled: () => settings.diagnostics,
    userAgent: deps.win.navigator.userAgent,
    language: deps.win.navigator.language,
  })

  const store = createCaptionsStore()
  let lastStoreKey = ''

  function syncStore(status: FloatingStatus) {
    const key = `${status}:${recorder.version}`
    if (key === lastStoreKey) return
    lastStoreKey = key
    const snap = recorder.snapshot()
    store.set(
      snap && status !== 'idle' && status !== 'stopped'
        ? {
            status: snap.state,
            utterances: snap.utterances,
            sessions: snap.sessions,
          }
        : { status, utterances: [], sessions: [] }
    )
  }

  let floating: FloatingWindowHandle | null = null

  function onFloatingButtonClick() {
    if (floating) {
      floating.close()
      return
    }
    if (!deps.openFloatingWindow) return
    // Chamada direta dentro do clique: a API exige um gesto do usuário.
    void deps
      .openFloatingWindow({
        win: deps.win,
        store,
        onClose: () => {
          floating = null
          showCaptions(deps.doc)
        },
      })
      .then((handle) => {
        floating = handle
        if (handle) hideCaptions(deps.doc)
      })
  }

  function closeFloating() {
    floating?.close()
    removeFloatingButton(deps.doc)
  }

  let stoppedCodes: string[] = []
  let lastStoppedPublishAt = 0

  async function clearStopped(): Promise<void> {
    if (lastStoppedPublishAt === 0) return
    lastStoppedPublishAt = 0
    await clearLiveStatus(deps.tabToken)
  }

  let queue: Promise<void> = Promise.resolve()
  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  function run(): Promise<void> {
    queue = queue.then(evaluate).catch((error: unknown) => {
      console.error('[meet-captions]', error)
    })
    return queue
  }

  async function evaluate(): Promise<void> {
    if (disposed) return
    let status: FloatingStatus = 'idle'
    try {
      status = await evaluateInner()
    } finally {
      if (status === 'idle' || status === 'stopped') closeFloating()
      syncStore(status)
    }
  }

  async function evaluateInner(): Promise<FloatingStatus> {
    if (!settings.enabled) {
      if (recorder.active) await recorder.leave()
      await clearStopped()
      return 'idle'
    }

    const code = parseMeetingCode(deps.win.location.href)
    const inCall = code !== null && isInCall(deps.doc)

    // Gravação parada só nesta reunião (R3.9): sai e publica o estado 'stopped'.
    const stopped = inCall && code !== null && stoppedCodes.includes(code)
    if (stopped) {
      if (recorder.active) await recorder.leave()
      const now = deps.now()
      if (
        lastStoppedPublishAt === 0 ||
        now - lastStoppedPublishAt >= HEARTBEAT_MS
      ) {
        lastStoppedPublishAt = now
        await setLiveStatus({
          meetingId: null,
          code,
          title: getMeetingTitle(deps.doc),
          since: now,
          heartbeatAt: now,
          state: 'stopped',
          utteranceCount: 0,
          tabToken: deps.tabToken,
        })
      }
      return 'stopped'
    }
    await clearStopped()

    if (recorder.active && (!inCall || recorder.code !== code)) {
      await recorder.leave()
    }
    if ((!recorder.active || recorder.blocked) && inCall && code) {
      autostart.reset()
      await recorder.join(code, getMeetingTitle(deps.doc))
      // Eu já desliguei as legendas nesta reunião: não religa ao recarregar (R3.3).
      if (recorder.captionsOffByUser) autostart.skip()
    }
    if (!recorder.active || recorder.blocked) return 'idle'

    autostart.tick(deps.doc)
    const region = findCaptionsRegion(deps.doc)
    const captionsState = readCaptionsState(deps.doc)
    // Legendas ligadas sem região: ninguém está falando e o Meet tirou a região da página.
    let blocks = region
      ? readCaptionBlocks(region)
      : captionsState === 'on'
        ? []
        : null
    // Região com texto mas nenhum bloco reconhecido: a leitura falhou (o Meet mudou a página).
    if (region && blocks?.length === 0 && hasCaptionText(region)) blocks = null
    recorder.observe(blocks, captionsState, region)
    ensureFloatingButton(deps.doc, onFloatingButtonClick)
    // O Meet pode recriar a região de legendas: esconde de novo a cada ciclo.
    if (floating) hideCaptions(deps.doc)

    const title = getMeetingTitle(deps.doc)
    if (title) recorder.setTitle(title)
    return 'recording'
  }

  const observer = new MutationObserver(() => {
    if (debounceTimer) return
    debounceTimer = setTimeout(() => {
      debounceTimer = null
      void run()
    }, OBSERVE_DEBOUNCE_MS)
  })
  observer.observe(deps.doc.body, {
    childList: true,
    subtree: true,
    characterData: true,
  })

  const poll = setInterval(() => {
    if (deps.isExtensionAlive()) void run()
    else abandon()
  }, POLL_MS)

  // A extensão foi recarregada: este script não consegue mais salvar. Solta a
  // reunião, para outra aba poder gravar, e tira o botão que não funciona mais.
  function abandon() {
    disposed = true
    observer.disconnect()
    if (debounceTimer) clearTimeout(debounceTimer)
    clearInterval(poll)
    recorder.abandon()
    closeFloating()
  }

  const unsubscribeSettings = onSettingsChange((next) => {
    settings = next
    void run()
  })
  const refreshStops = async () => {
    stoppedCodes = await getStoppedCodes(deps.now())
  }
  const unsubscribeStops = onStorageKeysChange([STORAGE_KEYS.stops], () => {
    void refreshStops().then(run)
  })
  const onPageHide = () => {
    // Pede para apagar o status já, sem esperar nada: depois do pagehide o
    // Chrome pode encerrar a página antes de o `leave` terminar.
    const publishing = recorder.active && !recorder.blocked
    if (publishing || lastStoppedPublishAt !== 0) void clearLiveStatus()
    void recorder.leave()
  }
  deps.win.addEventListener('pagehide', onPageHide)

  const ready = Promise.all([getSettings(), refreshStops()]).then(
    ([loaded]) => {
      settings = loaded
      return run()
    }
  )

  return {
    ready,
    store,
    dispose: async () => {
      disposed = true
      observer.disconnect()
      if (debounceTimer) clearTimeout(debounceTimer)
      clearInterval(poll)
      unsubscribeSettings()
      unsubscribeStops()
      deps.win.removeEventListener('pagehide', onPageHide)
      await queue
      await recorder.leave()
      await clearStopped()
      closeFloating()
    },
  }
}
