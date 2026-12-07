'use client'

import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { brand } from '@/lib/site'

const links = [
  { href: '#home', label: 'Board' },
  { href: '#services', label: 'Services' },
  { href: '#process', label: 'Game Plan' },
  { href: '#openings', label: 'Openings' },
  { href: '#about', label: 'About' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 30)
      const ids = [...links.map(l => l.href), '#contact']
      const current = [...ids].reverse().find(href => { const s = document.querySelector(href); return s && s.getBoundingClientRect().top <= 160 })
      setActive(current?.slice(1) ?? 'home')
    }
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('keydown', onKey); onScroll()
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('keydown', onKey) }
  }, [])

  return <header className={`site-header ${scrolled || open ? 'is-scrolled' : ''}`}>
    <motion.div className="scroll-progress" style={{ scaleX: progress }} />
    <div className="shell header-inner">
      <a className="brand-lockup" href="#home" aria-label="LINEFOX home" onClick={() => setOpen(false)}><img src={brand.logo} alt="" width="54" height="54" /><span>LINEFOX<small>DIGITAL MARKETING AGENCY</small></span></a>
      <nav aria-label="Main navigation" className={`main-nav ${open ? 'is-open' : ''}`} id="main-navigation">
        {links.map(link => { const on = active === link.href.slice(1); return <a key={link.href} href={link.href} className={on ? 'active' : ''} aria-current={on ? 'location' : undefined} onClick={() => setOpen(false)}>
          {on && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}<span>{link.label}</span>
        </a> })}
        <a href="#contact" className="mobile-nav-cta" onClick={() => setOpen(false)}>Let&apos;s Talk <ArrowUpRight size={16} /></a>
      </nav>
      <a className="header-cta" href="#contact">Let&apos;s Talk <ArrowUpRight size={16} /></a>
      <button className="menu-toggle" type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>
}
