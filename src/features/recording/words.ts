export type Word = { raw: string; norm: string }

export function toWords(text: string): Word[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => ({
      raw,
      norm: raw.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''),
    }))
    .filter((word) => word.norm.length > 0)
}

export function commonPrefixLength(
  a: Word[],
  aStart: number,
  b: Word[]
): number {
  let n = 0
  while (
    aStart + n < a.length &&
    n < b.length &&
    a[aStart + n].norm === b[n].norm
  ) {
    n++
  }
  return n
}
