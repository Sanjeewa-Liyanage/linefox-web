'use client'

import dynamic from 'next/dynamic'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, ChessBishop, ChessKing, ChessKnight, ChessPawn, ChessQueen, ChessRook, MousePointerClick, Pause, Play, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { notation, pieceLetter } from '@/lib/chess'
import { brand, services, type PieceType, type Square } from '@/lib/site'

const ChessBoard3D = dynamic(() => import('./chess-board-3d'), { ssr: false })
const AUTOPLAY_MS = 7000

export const pieceIcons: Record<PieceType, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  king: ChessKing, queen: ChessQueen, rook: ChessRook, bishop: ChessBishop, knight: ChessKnight, pawn: ChessPawn,
}

export function discussService(id: string) {
  window.dispatchEvent(new CustomEvent('linefox:discuss', { detail: id }))
}

const initialPositions = () => services.map(s => [...s.square] as Square)

export function HeroSection() {
  const hero = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [positions, setPositions] = useState<Square[]>(initialPositions)
  const [log, setLog] = useState<string[]>([])
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  const [webgl, setWebgl] = useState<boolean | null>(null)
  const [ready, setReady] = useState(false)
  const service = services[index]
  const positionsRef = useRef(positions)
  positionsRef.current = positions

  useEffect(() => {
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    try {
      const context = document.createElement('canvas').getContext('webgl2')
      setWebgl(Boolean(context))
      context?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch { setWebgl(false) }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .05 })
    if (hero.current) observer.observe(hero.current)
    const onVis = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  useEffect(() => {
    if (!playing || !visible || !pageVisible) return
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % services.length), AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [index, playing, visible, pageVisible])

  const select = useCallback((i: number) => { setPlaying(false); setIndex(i) }, [])
  const move = useCallback((i: number, to: Square) => {
    setPlaying(false)
    const from = positionsRef.current[i]
    setLog(l => [`${pieceLetter[services[i].piece]}${notation(from)}–${notation(to)}`, ...l].slice(0, 4))
    setPositions(current => current.map((sq, j) => (j === i ? to : sq)))
  }, [])
  const onReady = useCallback(() => setReady(true), [])
  const onError = useCallback(() => setWebgl(false), [])
  const reset = () => { setPositions(initialPositions()); setLog([]) }

  const words = service.name.split(' ')
  const last = words.pop()

  return <section className="hero" id="home" ref={hero} aria-label="Interactive chess board — each piece is a LINEFOX service">
    <div className="hero-bg" aria-hidden="true"><div className="hero-grid" /><div className="hero-glow" /></div>

    <div className={`hero-stage ${ready ? 'is-ready' : ''}`} aria-hidden="true">
      <div className="stage-fallback">
        {services.map((s, i) => <img key={s.id} src={s.image} alt="" className={i === index ? 'is-active' : ''} />)}
      </div>
      {webgl && <div className="stage-canvas"><ChessBoard3D visible={visible} selected={index} positions={positions} onSelect={select} onMove={move} onReady={onReady} onError={onError} /></div>}
    </div>

    <div className="shell hero-inner">
      <div className="hero-copy">
        <div className="hero-eyebrow">
          <span className="live-dot" /> YOUR MOVE
          <span className="sep" />
          <AnimatePresence mode="wait"><motion.span key={`${index}-${notation(positions[index])}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .25 }}>
            {service.pieceName.toUpperCase()} · {notation(positions[index]).toUpperCase()}
          </motion.span></AnimatePresence>
        </div>

        <div className="hero-dynamic" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
          <AnimatePresence mode="wait">
            <motion.div key={service.id} initial="hidden" animate="show" exit="exit" variants={{ hidden: {}, show: { transition: { staggerChildren: reduced ? 0 : .06 } }, exit: { opacity: 0, transition: { duration: .18 } } }}>
              <h1>
                {words.map((w, i) => <Word key={i} reduced={!!reduced}>{w}</Word>)}
                <Word reduced={!!reduced}><em>{last}.</em></Word>
              </h1>
              <motion.p className="hero-trait" variants={fade(!!reduced)}>{service.trait}</motion.p>
              <motion.p className="hero-lede" variants={fade(!!reduced)}>{service.heroLine}</motion.p>
              <motion.ul className="hero-tags" variants={fade(!!reduced)}>{service.focus.map(f => <li key={f}>{f}</li>)}</motion.ul>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="hero-actions">
          <a className="button button-primary magnetic" href="#contact" onClick={() => discussService(service.id)}>Plan this move <ArrowUpRight size={18} /></a>
          <a className="button button-ghost" href={brand.whatsapp} target="_blank" rel="noopener noreferrer">Talk on WhatsApp <ArrowUpRight size={18} /></a>
        </div>
      </div>
    </div>

    {webgl && ready && log.length === 0 && <div className="board-hint" aria-hidden="true"><MousePointerClick size={15} /> Click a piece, then a glowing square to make your move</div>}
    {log.length > 0 && <div className="move-log" aria-live="polite">
      <span className="move-log-title">MOVES</span>
      <ol>{log.map((m, i) => <li key={`${m}-${log.length - i}`}><small>{log.length - i}.</small> {m}</li>)}</ol>
      <button type="button" onClick={reset} aria-label="Reset the board"><RotateCcw size={14} /></button>
    </div>}

    <div className="hero-hud">
      <div className="shell hud-inner">
        <div className="piece-picker" role="tablist" aria-label="Choose a piece / service">
          {services.map((s, i) => {
            const Icon = pieceIcons[s.piece]
            return <button key={s.id} type="button" role="tab" aria-selected={i === index} className={`picker-item ${i === index ? 'is-active' : ''}`} onClick={() => select(i)}>
              <span className="picker-icon"><Icon size={18} strokeWidth={1.6} /></span>
              <span className="picker-text"><small>{String(i + 1).padStart(2, '0')}</small>{s.name}</span>
              {i === index && <span className={`picker-progress ${playing && visible && pageVisible ? 'is-running' : ''}`} style={{ animationDuration: `${AUTOPLAY_MS}ms` }} key={`p-${index}-${playing}`} />}
            </button>
          })}
        </div>
        <button type="button" className="hud-play" onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Pause automatic tour' : 'Play automatic tour'}>{playing ? <Pause size={15} /> : <Play size={15} />}</button>
      </div>
    </div>
  </section>
}

const fade = (reduced: boolean) => ({ hidden: { opacity: 0, y: reduced ? 0 : 14 }, show: { opacity: 1, y: 0, transition: { duration: .5, ease: [.22, 1, .36, 1] as const } } })

function Word({ children, reduced }: { children: React.ReactNode; reduced: boolean }) {
  return <span className="word-mask"><motion.span className="word" variants={{ hidden: { y: reduced ? 0 : '105%', opacity: reduced ? 0 : 1, filter: reduced ? 'none' : 'blur(6px)' }, show: { y: '0%', opacity: 1, filter: 'blur(0px)', transition: { duration: .7, ease: [.22, 1, .36, 1] } } }}>{children}</motion.span></span>
}
