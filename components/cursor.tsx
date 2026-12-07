'use client'

import { useEffect, useRef } from 'react'

/** Soft follower ring for fine pointers. Grows over interactive elements. */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ring.current
    if (!el) return
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      el.classList.add('is-on')
      const t = e.target as HTMLElement
      el.classList.toggle('is-hover', Boolean(t.closest('a, button, label, input, textarea, select, [role=tab]')) || document.body.style.cursor === 'pointer')
    }
    const leave = () => el.classList.remove('is-on')
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; raf = requestAnimationFrame(loop) }
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave) }
  }, [])
  return <div className="cursor-ring" ref={ring} aria-hidden="true"><span /></div>
}
