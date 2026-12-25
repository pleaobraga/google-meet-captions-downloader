import { beforeEach, describe, expect, test, vi } from 'vitest'
import {
  MEET_IN_CALL_EN,
  MEET_LANDING,
  meetWithPanel,
} from '@/features/recording/__fixtures__/meet-dom'
import type { Box } from './box'
import {
  BUTTON_GAP,
  BUTTON_SIZE,
  FLOATING_BUTTON_ID,
  chooseButtonSpot,
  ensureFloatingButton,
  removeFloatingButton,
} from './meet-button'

describe('botão da janela flutuante', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  test('fica ao lado da barra do Meet e acompanha a posição dela', () => {
    document.body.innerHTML = meetWithPanel({ on: true, open: false })
    let top = 775
    document.getElementById('bar')!.getBoundingClientRect = () =>
      DOMRect.fromRect({ x: 652, y: top, width: 616, height: 72 })
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      value: 1920,
    })
    const button = ensureFloatingButton(document, () => {})
    expect(button).toHaveAttribute(
      'aria-label',
      'Abrir legendas em janela flutuante'
    )
    expect(button.style.left).toBe('588px')
    expect(button.style.top).toBe('787px')
    top = 700
    ensureFloatingButton(document, () => {})
    expect(button.style.top).toBe('712px')
  })

  test('some junto quando o Meet esconde a barra', () => {
    document.body.innerHTML = meetWithPanel({ on: true, open: false })
    const button = ensureFloatingButton(document, () => {})
    expect(button.style.display).toBe('none')
  })

  test('sem botão de legendas, fica fixo na tela', () => {
    document.body.innerHTML = MEET_LANDING
    const button = ensureFloatingButton(document, () => {})
    expect(button.parentElement).toBe(document.body)
    expect(button.style.position).toBe('fixed')
  })

  test('não duplica e usa o clique mais recente', () => {
    document.body.innerHTML = MEET_IN_CALL_EN
    const first = vi.fn()
    const second = vi.fn()
    const a = ensureFloatingButton(document, first)
    const b = ensureFloatingButton(document, second)
    expect(b).toBe(a)
    expect(document.querySelectorAll(`#${FLOATING_BUTTON_ID}`)).toHaveLength(1)
    a.click()
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  test('recria o botão se o Meet o removeu', () => {
    document.body.innerHTML = MEET_IN_CALL_EN
    ensureFloatingButton(document, () => {})
    document.body.innerHTML = MEET_IN_CALL_EN
    ensureFloatingButton(document, () => {})
    expect(document.querySelectorAll(`#${FLOATING_BUTTON_ID}`)).toHaveLength(1)
  })

  test('remove', () => {
    document.body.innerHTML = MEET_IN_CALL_EN
    ensureFloatingButton(document, () => {})
    removeFloatingButton(document)
    expect(document.getElementById(FLOATING_BUTTON_ID)).toBeNull()
  })
})

describe('chooseButtonSpot', () => {
  const box = (left: number, top: number, width: number, height: number) => ({
    left,
    top,
    width,
    height,
  })
  // Medidas reais do Meet numa janela de 1920 x 855.
  const BAR: Box = box(652, 775, 616, 72)
  const ASK_GEMINI = box(12, 795, 292, 32)
  const CHAT = box(1760, 787, 48, 48)
  const left = BAR.left - BUTTON_GAP - BUTTON_SIZE
  const right = BAR.left + BAR.width + BUTTON_GAP

  test('prefere a esquerda da barra, longe do botão de sair', () => {
    expect(chooseButtonSpot(BAR, [ASK_GEMINI, CHAT], 1920)).toEqual({
      left,
      top: 787,
    })
  })

  test('vai para a direita se a esquerda estiver ocupada', () => {
    const wide = box(12, 795, 600, 32)
    expect(chooseButtonSpot(BAR, [wide, CHAT], 1920).left).toBe(right)
  })

  test('sem espaço nos lados, fica acima da barra', () => {
    const narrow = box(10, 775, 616, 72)
    expect(chooseButtonSpot(narrow, [], 640)).toEqual({
      left: 10 + (616 - BUTTON_SIZE) / 2,
      top: 775 - BUTTON_GAP - BUTTON_SIZE,
    })
  })
})
