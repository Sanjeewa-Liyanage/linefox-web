'use client'

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { ArrowRight, ArrowUpRight, Brain, Eye, Mail, Phone, Target } from 'lucide-react'
import { brand, openings, projects, services, type Project, type Service } from '@/lib/site'
import { discussService, pieceIcons } from './hero-section'

const ease = [.22, 1, .36, 1] as const

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion()
  return <motion.div className={className} initial={{ opacity: 0, y: reduced ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: .8, delay, ease }}>{children}</motion.div>
}

function SectionHead({ kicker, title, aside }: { kicker: string; title: ReactNode; aside?: string }) {
  return <div className="section-heading">
    <Reveal><div className="eyebrow"><span /> {kicker}</div><h2>{title}</h2></Reveal>
    {aside && <Reveal delay={.1}><p>{aside}</p></Reveal>}
  </div>
}

/* ───────────── Marquee ───────────── */
function Marquee() {
  const row = services.map(s => { const Icon = pieceIcons[s.piece]; return <span key={s.id} className="marquee-item"><Icon size={26} strokeWidth={1.4} /> {s.name}</span> })
  return <div className="marquee" aria-hidden="true"><div className="marquee-track">{row}{row}</div></div>
}

/* ───────────── Tilt card ───────────── */
function TiltCard({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  function onMove(event: ReactMouseEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = (event.clientX - r.left) / r.width, y = (event.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`)
    if (!reduced) el.style.transform = `perspective(900px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 9}deg) translateZ(0)`
  }
  function onLeave() { if (ref.current) ref.current.style.transform = '' }
  return <div ref={ref} className={`tilt-card ${className ?? ''}`} onMouseMove={onMove} onMouseLeave={onLeave} onClick={onClick}>{children}</div>
}

/* ───────────── Services (cards that stack while scrolling) ───────────── */
function ServiceCard({ service: s, index, progress }: { service: Service; index: number; progress: MotionValue<number> }) {
  const reduced = useReducedMotion()
  const Icon = pieceIcons[s.piece]
  const behind = services.length - 1 - index
  // Each card eases back a little as the ones after it land on top.
  const scale = useTransform(progress, [index / services.length, 1], [1, reduced ? 1 : 1 - behind * .025])
  return <div className="deck-slot" id={s.id} style={{ '--i': index } as CSSProperties}>
    <motion.article className="deck-card" style={{ scale }}>
      <div className="deck-intro">
        <div className="deck-glyph" aria-hidden="true"><Icon size={340} strokeWidth={.5} /></div>
        <span className="deck-piece"><Icon size={18} strokeWidth={1.6} /> {s.name}</span>
        <h3>{s.pageTitle}</h3>
        <p className="deck-trait">{s.trait}</p>
        <p className="deck-desc">{s.description}</p>
        <a href="#contact" className="button button-primary" onClick={() => discussService(s.id)}>Discuss {s.name} <ArrowUpRight size={18} /></a>
      </div>
      <ul className="deck-list">
        {s.includes.map(item => <li key={item.name}><h4>{item.name}</h4><p>{item.description}</p></li>)}
      </ul>
    </motion.article>
  </div>
}

function Services() {
  const deck = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: deck, offset: ['start start', 'end end'] })
  return <section className="section services" id="services">
    <div className="shell">
      <SectionHead kicker="YOUR PIECES" title={<>Four pieces.<br /><em className="serif">One strategy.</em></>} aside="Every service has a role on the board. Alone they're useful — together they win games. Keep scrolling to see what each one can do." />
      <div className="deck" ref={deck}>{services.map((s, i) => <ServiceCard key={s.id} service={s} index={i} progress={scrollYProgress} />)}</div>
      <Reveal delay={.1}><a href="#openings" className="cta-card"><span>Not sure which piece to play?</span><strong>Find your opening <ArrowRight size={20} /></strong></a></Reveal>
    </div>
  </section>
}

/* ───────────── Game plan (sticky scroll) ───────────── */
const phases = [
  { name: 'The Opening', tag: 'Discover', copy: 'We study the board first — your business, your audience, your competition — and agree on the strategy before a single piece moves.', pieces: [[1, 0], [6, 0], [4, 1], [3, 1]] },
  { name: 'The Middlegame', tag: 'Build & launch', copy: 'Pieces develop with purpose. Brand, website, content and campaigns come together and start working as one coordinated attack.', pieces: [[2, 2], [5, 2], [4, 3], [3, 3]] },
  { name: 'The Endgame', tag: 'Grow & optimise', copy: 'We measure, refine and push forward — doubling down on the moves that work until your brand reaches the last rank.', pieces: [[3, 5], [5, 4], [4, 6], [2, 7]] },
] as const
const phaseIcons = [pieceIcons.knight, pieceIcons.bishop, pieceIcons.queen, pieceIcons.pawn]

function MiniBoard({ phase }: { phase: number }) {
  return <div className="mini-board" aria-hidden="true">
    {Array.from({ length: 64 }, (_, i) => { const f = i % 8, r = 7 - Math.floor(i / 8); return <span key={i} className={(f + r) % 2 ? 'light' : 'dark'} /> })}
    {phases[phase].pieces.map(([f, r], i) => <motion.span key={`h-${phase}-${i}`} className="mini-square" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .3 + i * .08 }} style={{ left: `${f * 12.5}%`, top: `${(7 - r) * 12.5}%` }} />)}
    {phases[phase].pieces.map(([f, r], i) => {
      const Icon = phaseIcons[i]
      return <motion.span key={i} className={`mini-piece ${i === 0 ? 'is-lead' : ''}`} initial={false} animate={{ left: `${f * 12.5}%`, top: `${(7 - r) * 12.5}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: i * .08 }}><Icon strokeWidth={1.4} /></motion.span>
    })}
    <motion.span className="mini-trail" animate={{ opacity: [0, 1, 0] }} key={phase} transition={{ duration: 1.2 }} />
  </div>
}

function GamePlan() {
  const ref = useRef<HTMLElement>(null)
  const [phase, setPhase] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  useEffect(() => scrollYProgress.on('change', v => setPhase(Math.min(2, Math.floor(v * 3)))), [scrollYProgress])
  return <section className="gameplan" id="process" ref={ref}>
    <div className="gameplan-sticky">
      <div className="shell gameplan-inner">
        <div className="gameplan-copy">
          <div className="eyebrow"><span /> THE GAME PLAN</div>
          <h2 className="gameplan-title">Think three<br />moves <em className="serif">ahead.</em></h2>
          <div className="phase-list">
            {phases.map((p, i) => <div key={p.name} className={`phase ${i === phase ? 'is-active' : ''} ${i < phase ? 'is-done' : ''}`}>
              <span className="phase-num">0{i + 1}</span>
              <div><small>{p.tag}</small><h3>{p.name}</h3><AnimatePresence initial={false}>{i === phase && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .4, ease }}>{p.copy}</motion.p>}</AnimatePresence></div>
            </div>)}
          </div>
          <div className="phase-bar"><motion.i style={{ width: bar }} /></div>
        </div>
        <MiniBoard phase={phase} />
      </div>
    </div>
  </section>
}

/* ───────────── Choose your opening ───────────── */
function Openings() {
  const [pick, setPick] = useState<number | null>(null)
  const opening = pick === null ? null : openings[pick]
  return <section className="section openings" id="openings">
    <div className="shell">
      <SectionHead kicker="CHOOSE YOUR OPENING" title={<>What&apos;s your<br /><em className="serif">next move?</em></>} aside="Pick the goal that sounds most like you. We'll show you the opening we'd play — and the pieces that make it work." />
      <div className="openings-grid">
        <div className="goal-list" role="radiogroup" aria-label="Your goal">
          {openings.map((o, i) => <button key={o.id} type="button" role="radio" aria-checked={pick === i} className={`goal ${pick === i ? 'is-active' : ''}`} onClick={() => setPick(i)}>
            <span className="goal-notation">{o.notation}</span><span className="goal-text">{o.goal}</span><ArrowRight size={18} />
          </button>)}
        </div>
        <div className="opening-result">
          <AnimatePresence mode="wait">
            {opening ? <motion.div key={opening.id} className="result-card" initial={{ opacity: 0, y: 20, rotateX: -8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .45, ease }}>
              <small>RECOMMENDED OPENING · {opening.notation}</small>
              <h3>{opening.name}</h3>
              <p>{opening.summary}</p>
              <div className="result-pieces">
                {opening.services.map((id, i) => { const s = services.find(x => x.id === id)!; const Icon = pieceIcons[s.piece]; return <motion.div key={id} className="result-piece" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .15 + i * .1 }}><Icon size={30} strokeWidth={1.4} /><span>{s.name}</span></motion.div> })}
              </div>
              <a href="#contact" className="button button-primary" onClick={() => discussService(opening.services[0])}>Play this opening <ArrowUpRight size={18} /></a>
            </motion.div> : <motion.div key="empty" className="result-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="empty-board" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <span key={i} style={{ animationDelay: `${(i % 4 + Math.floor(i / 4)) * .12}s` }} />)}</div>
              <p>← Choose a goal to reveal your opening</p>
            </motion.div>}
          </AnimatePresence>
        </div>
      </div>
    </div>
  </section>
}

/* ───────────── About (scroll-linked text) ───────────── */
function RevealWord({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [.14, 1])
  return <motion.span style={{ opacity }} className="reveal-word">{word} </motion.span>
}

function About() {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const statement = 'We play marketing like chess. We read the board, plan several moves ahead and make sure every move — every post, page and campaign — puts your brand in a stronger position.'
  const words = statement.split(' ')
  const principles = [
    { icon: Eye, title: 'Read the board', copy: 'Understand your market, audience and goals before we move.' },
    { icon: Brain, title: 'Think ahead', copy: 'Plan for what comes next, not just for this week.' },
    { icon: Target, title: 'Every move counts', copy: 'Purposeful work across marketing, design and technology.' },
  ]
  return <section className="section about" id="about">
    <div className="shell">
      <div className="eyebrow"><span /> ABOUT LINEFOX</div>
      <p className="about-statement" ref={ref}>{words.map((w, i) => <RevealWord key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />)}</p>
      <div className="principles">
        {principles.map((p, i) => <Reveal key={p.title} delay={i * .1}><TiltCard className="principle"><p.icon size={26} strokeWidth={1.4} /><h3>{p.title}</h3><p>{p.copy}</p></TiltCard></Reveal>)}
      </div>
      <Reveal className="about-services"><p>LINEFOX offers digital marketing, web development, AI solutions and IoT solutions.</p></Reveal>
    </div>
  </section>
}

/* ───────────── Selected work (shown when projects exist) ───────────── */
export function SelectedWork({ items }: { items: Project[] }) {
  const [category, setCategory] = useState('All')
  if (!items.length) return null
  const categories = ['All', ...Array.from(new Set(items.map(item => item.category)))]
  return <section className="section shell" id="work"><SectionHead kicker="SELECTED WORK" title={<>Games we&apos;ve <em className="serif">played.</em></>} /><div className="work-filters">{categories.map(item => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="work-grid">{items.filter(item => category === 'All' || item.category === category).map(item => <article key={item.title}><img src={item.image} alt="" /><p>{item.category}</p><h3>{item.title}</h3><p>{item.description}</p>{item.url && <a href={item.url} target="_blank" rel="noopener noreferrer">View project <ArrowUpRight size={16} /></a>}</article>)}</div></section>
}

/* ───────────── Contact ───────────── */
function Contact() {
  const [selected, setSelected] = useState('')
  const [flash, setFlash] = useState(false)
  useEffect(() => {
    const on = (event: Event) => { setSelected((event as CustomEvent<string>).detail); setFlash(true); window.setTimeout(() => setFlash(false), 1400) }
    window.addEventListener('linefox:discuss', on)
    return () => window.removeEventListener('linefox:discuss', on)
  }, [])
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.reportValidity()) return
    const data = new FormData(form)
    const service = services.find(item => item.id === data.get('service'))
    const message = `Hello LINEFOX, I'd like to discuss a project.\n\nName: ${String(data.get('name')).trim()}\nEmail: ${String(data.get('email')).trim()}\nService: ${service?.name ?? ''}\nProject: ${String(data.get('message')).trim()}`
    window.open(`${brand.whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }
  return <section className="section contact" id="contact">
    <div className="shell contact-inner">
      <div className="contact-copy">
        <Reveal><div className="eyebrow"><span /> LET&apos;S PLAY</div><h2 className="contact-title">Your<br /><em className="serif">move.</em></h2></Reveal>
        <Reveal delay={.1}><p>Have an idea in mind? Tell us a little about it and let&apos;s plan the next step together.</p></Reveal>
        <Reveal delay={.15}><div className="contact-links">
          <a href={`tel:${brand.phone}`}><Phone size={18} /><span><small>CALL US</small>{brand.phone}</span><ArrowUpRight size={17} /></a>
          <a href={`mailto:${brand.email}`}><Mail size={18} /><span><small>EMAIL US</small>{brand.email}</span><ArrowUpRight size={17} /></a>
          <a href={brand.whatsapp} target="_blank" rel="noopener noreferrer"><MessageIcon /><span><small>WHATSAPP</small>Chat with us now</span><ArrowUpRight size={17} /></a>
        </div></Reveal>
      </div>
      <Reveal delay={.1}>
        <form className={`contact-form ${flash ? 'is-flash' : ''}`} onSubmit={submit}>
          <div className="form-title"><div><span>START A CONVERSATION</span><h3>Tell us about your idea.</h3></div><ArrowUpRight size={20} /></div>
          <div className="form-grid">
            <label>Name<input name="name" autoComplete="name" placeholder="Your name" required maxLength={100} /></label>
            <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} /></label>
          </div>
          <fieldset className="service-chips"><legend>Which piece do you need?</legend>
            {services.map(s => { const Icon = pieceIcons[s.piece]; return <label key={s.id} className={selected === s.id ? 'is-checked' : ''}><input type="radio" name="service" value={s.id} checked={selected === s.id} onChange={() => setSelected(s.id)} required /><Icon size={15} strokeWidth={1.6} />{s.name}</label> })}
          </fieldset>
          <label>Project message<textarea name="message" placeholder="A little about what you have in mind..." rows={4} required maxLength={2000} /></label>
          <button className="button button-primary form-submit" type="submit">Continue on WhatsApp <ArrowUpRight size={18} /></button>
          <p className="form-note">WhatsApp will open to complete your enquiry.</p>
        </form>
      </Reveal>
    </div>
  </section>
}

function MessageIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg> }

export function Experience() {
  return <><Marquee /><Services /><GamePlan /><Openings /><About /><SelectedWork items={projects} /><Contact /></>
}
