import {
  findCaptionsPanelButton,
  findLeaveCallButton,
} from '@/features/recording/meet-dom'
import { overlaps, visibleBoxes, type Box } from './box'

export const FLOATING_BUTTON_ID = 'meet-captions-floating-button'
export const BUTTON_SIZE = 48
export const BUTTON_GAP = 16

const LABEL = 'Abrir legendas em janela flutuante'
const CONTROLS = 'button, [role="button"], input, textarea'

// Estilo inline: dentro da página do Meet não existe o Tailwind da extensão.
const BASE_STYLE = `position: fixed; z-index: 1; width: ${BUTTON_SIZE}px; height: ${BUTTON_SIZE}px; border-radius: 50%; border: none; background: #3c4043; color: #fff; font-size: 20px; cursor: pointer;`
const CORNER_STYLE = 'right: 16px; bottom: 96px;'

let currentOnClick: () => void = () => {}

/** Lugar do botão: encostado na barra do Meet, do lado que não cobre nada. */
export function chooseButtonSpot(
  bar: Box,
  controls: Box[],
  viewportWidth: number
): { left: number; top: number } {
  const top = bar.top + (bar.height - BUTTON_SIZE) / 2
  const sides = [
    bar.left - BUTTON_GAP - BUTTON_SIZE,
    bar.left + bar.width + BUTTON_GAP,
  ]
  const free = sides.find((left) => {
    const spot = { left, top, width: BUTTON_SIZE, height: BUTTON_SIZE }
    return (
      left >= 0 &&
      left + BUTTON_SIZE <= viewportWidth &&
      !controls.some((control) => overlaps(control, spot))
    )
  })
  if (free !== undefined) return { left: free, top }
  return {
    left: bar.left + (bar.width - BUTTON_SIZE) / 2,
    top: bar.top - BUTTON_GAP - BUTTON_SIZE,
  }
}

/** A barra central do Meet: contém o botão de legendas e o de sair. */
function findControlBar(doc: Document): HTMLElement | null {
  const captions = findCaptionsPanelButton(doc)
  const leave = findLeaveCallButton(doc)
  if (!captions || !leave) return null
  let bar = leave.parentElement
  while (bar && !bar.contains(captions)) bar = bar.parentElement
  return bar === doc.body ? null : bar
}

function placementStyle(doc: Document, button: HTMLElement): string {
  const bar = findControlBar(doc)
  if (!bar) return CORNER_STYLE
  const barBox = bar.getBoundingClientRect()
  // O Meet escondeu a barra: o botão some junto.
  if (barBox.width === 0) return 'display: none;'
  const others = Array.from(doc.querySelectorAll(CONTROLS)).filter(
    (el) => el !== button && !bar.contains(el)
  )
  const spot = chooseButtonSpot(
    barBox,
    visibleBoxes(others),
    doc.documentElement.clientWidth
  )
  return `left: ${Math.round(spot.left)}px; top: ${Math.round(spot.top)}px;`
}

/**
 * Coloca o botão da janela flutuante ao lado da barra do Meet, sem duplicar
 * (R4.1). O Meet apaga o que é posto dentro da barra, então o botão fica por
 * fora e acompanha a posição dela a cada chamada.
 */
export function ensureFloatingButton(
  doc: Document,
  onClick: () => void
): HTMLButtonElement {
  currentOnClick = onClick
  const existing = doc.getElementById(FLOATING_BUTTON_ID)
  const button =
    existing instanceof HTMLButtonElement ? existing : createButton(doc)
  button.style.cssText = `${BASE_STYLE} ${placementStyle(doc, button)}`
  return button
}

function createButton(doc: Document): HTMLButtonElement {
  const button = doc.createElement('button')
  button.type = 'button'
  button.id = FLOATING_BUTTON_ID
  button.setAttribute('aria-label', LABEL)
  button.title = LABEL
  button.textContent = '⧉'
  button.addEventListener('click', () => currentOnClick())
  doc.body.append(button)
  return button
}

export function removeFloatingButton(doc: Document): void {
  doc.getElementById(FLOATING_BUTTON_ID)?.remove()
}
