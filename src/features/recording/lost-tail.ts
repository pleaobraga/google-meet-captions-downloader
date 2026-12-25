import { commonPrefixLength, toWords, type Word } from './words'

/**
 * Fim de fala que o Meet mostrou e depois tirou do bloco. Acontece quando
 * alguém interrompe: o Meet apaga a frase inacabada e segue com a próxima.
 */
export type LostTail = {
  words: Word[]
  /** Quantas palavras do texto do Meet vêm antes dele. */
  after: number
  /** A palavra logo antes, para achar o lugar de novo se o Meet corrigir o começo. */
  anchor: string | null
}

const MIN_LOST_WORDS = 4
const MIN_CONTENT_LENGTH = 4
const SAME_SPEECH = 0.5
const RETURNED = 0.7
const WINDOW_EXTRA = 2
const ANCHOR_SEARCH = 5
const MAX_CHANCE_WORDS = 2

function contentWords(words: Word[]): Set<string> {
  const all = words.map((word) => word.norm)
  const content = all.filter((norm) => norm.length >= MIN_CONTENT_LENGTH)
  return new Set(content.length > 0 ? content : all)
}

/** Se os dois trechos são a mesma fala, só com outra transcrição. */
function isSameSpeech(a: Word[], b: Word[]): boolean {
  const wordsA = contentWords(a)
  const wordsB = contentWords(b)
  const hits = [...wordsA].filter((norm) => wordsB.has(norm)).length
  return hits / Math.min(wordsA.size, wordsB.size) >= SAME_SPEECH
}

const hasDigit = (word: Word) => /\d/.test(word.norm)

/** "trezentos e vinte e cinco reais" vira "R$ 325": é correção. */
function isOnlyNumbers(words: Word[]): boolean {
  return (
    words.some(hasDigit) &&
    words.every(
      (word) => hasDigit(word) || word.norm.length < MIN_CONTENT_LENGTH
    )
  )
}

/**
 * Volta até o começo da frase quando ela mal começou: "The customer…" e "The
 * second…" têm a primeira palavra igual por acaso.
 */
function backToSentenceStart(words: Word[], index: number): number {
  for (let back = 0; back <= MAX_CHANCE_WORDS; back++) {
    if (/[.!?…]$/.test(words[index - back - 1]?.raw ?? '')) return index - back
  }
  return index
}

/** O que sumiu entre dois textos do mesmo bloco, ou `null` se foi só correção. */
export function findLostTail(before: string, after: string): LostTail | null {
  const old = toWords(before)
  const next = toWords(after)
  const start = backToSentenceStart(old, commonPrefixLength(old, 0, next))
  const lost = old.slice(start)
  const added = next.slice(start)
  if (lost.length < MIN_LOST_WORDS || added.length * 2 > lost.length) {
    return null
  }
  if (added.length > 0) {
    if (isOnlyNumbers(added) || isSameSpeech(lost, added)) return null
  }
  return { words: lost, after: start, anchor: old[start - 1]?.norm ?? null }
}

/** Junta um trecho novo aos que já tinham sumido, na ordem em que foram ditos. */
export function addLostTail(tails: LostTail[], tail: LostTail): LostTail[] {
  return [
    ...tails.filter((other) => other.after <= tail.after),
    tail,
    ...tails.filter((other) => other.after > tail.after),
  ]
}

function findPlace(base: Word[], tail: LostTail): number {
  if (tail.anchor === null) return 0
  const last = Math.min(tail.after, base.length)
  for (let distance = 0; distance <= ANCHOR_SEARCH; distance++) {
    for (const place of [last - distance, last + distance]) {
      if (base[place - 1]?.norm === tail.anchor) return place
    }
  }
  return last
}

/**
 * Recoloca no texto do Meet os trechos que sumiram. Se o Meet mostrar um deles
 * de novo, fica a versão do Meet, e o trecho sai da lista.
 */
export function restoreLostTails(
  text: string,
  tails: LostTail[]
): { text: string; tails: LostTail[] } {
  if (tails.length === 0) return { text, tails }
  const base = toWords(text)
  const kept: LostTail[] = []
  const output: Word[] = []
  let used = 0

  for (const tail of tails) {
    const place = Math.max(used, findPlace(base, tail))
    const size = tail.words.length
    const shown = base.slice(place, place + size + WINDOW_EXTRA)
    const returning =
      shown.length >= MIN_LOST_WORDS && isSameSpeech(tail.words, shown)
    // Idêntico até aqui, mas ainda menor: pode estar voltando aos poucos.
    const partial =
      shown.length < size &&
      commonPrefixLength(tail.words, 0, shown) === shown.length
    if (returning && !partial && shown.length >= size * RETURNED) continue

    kept.push({ ...tail, after: place })
    output.push(...base.slice(used, place), ...tail.words)
    // Ainda voltando aos poucos: mostra o trecho inteiro no lugar do pedaço.
    used = returning ? place + shown.length : place
  }

  if (kept.length === 0) return { text, tails: kept }
  output.push(...base.slice(used))
  return { text: output.map((word) => word.raw).join(' '), tails: kept }
}
