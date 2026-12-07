import type { PieceType, Square } from './site'

export const FILES = 'abcdefgh'
export const key = ([f, r]: Square) => `${f},${r}`
export const notation = ([f, r]: Square) => `${FILES[f]}${r + 1}`
export const pieceLetter: Record<PieceType, string> = { king: 'K', queen: 'Q', rook: 'R', bishop: 'B', knight: 'N', pawn: '' }

const inside = (f: number, r: number) => f >= 0 && f < 8 && r >= 0 && r < 8

/** Simplified legal moves: no captures, no checks — just friendly, readable movement. */
export function legalMoves(type: PieceType, [f, r]: Square, occupied: Set<string>): Square[] {
  const out: Square[] = []
  const free = (ff: number, rr: number) => inside(ff, rr) && !occupied.has(`${ff},${rr}`)
  const ray = (dirs: number[][]) => dirs.forEach(([df, dr]) => {
    let ff = f + df, rr = r + dr
    while (free(ff, rr)) { out.push([ff, rr]); ff += df; rr += dr }
  })
  const steps = (dirs: number[][]) => dirs.forEach(([df, dr]) => { if (free(f + df, r + dr)) out.push([f + df, r + dr]) })
  const orth = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  const diag = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
  switch (type) {
    case 'king': steps([...orth, ...diag]); break
    case 'queen': ray([...orth, ...diag]); break
    case 'rook': ray(orth); break
    case 'bishop': ray(diag); break
    case 'knight': steps([[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]); break
    case 'pawn':
      if (free(f, r + 1)) { out.push([f, r + 1]); if (r === 1 && free(f, r + 2)) out.push([f, r + 2]) }
      break
  }
  return out
}
