'use client'

import { ContactShadows, Environment, Html, Lightformer, Sparkles, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CanvasTexture, Color, DoubleSide, Group, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, SRGBColorSpace, Vector3, type Object3D, type PointLight } from 'three'
import { key, legalMoves } from '@/lib/chess'
import { opponents, services, type PieceType, type Square } from '@/lib/site'

const S = 0.8 // square size
const PIECE_SCALE = 7.4
const modelNames: Record<PieceType, string> = { king: 'King', queen: 'Queen', bishop: 'Bishop', rook: 'Rook', knight: 'Knight', pawn: 'Pawn' }
const toWorld = ([f, r]: Square): [number, number] => [(f - 3.5) * S, (3.5 - r) * S]
const easeInOut = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOutBack = (t: number) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2) }

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}

type Nodes = Record<string, Object3D>

/* Tap detection: pointerdown + pointerup on the same target with little movement.
   More reliable than synthetic click events across mouse, pen and touch. */
let tap: { id: string; x: number; y: number } | null = null
function tapDown(event: ThreeEvent<PointerEvent>, id: string) {
  event.stopPropagation()
  tap = { id, x: event.nativeEvent.clientX, y: event.nativeEvent.clientY }
}
function tapUp(event: ThreeEvent<PointerEvent>, id: string, action: () => void) {
  if (!tap || tap.id !== id) return
  const moved = Math.hypot(event.nativeEvent.clientX - tap.x, event.nativeEvent.clientY - tap.y)
  tap = null
  event.stopPropagation()
  if (moved < 10) action()
}
type Mats = { ivory: MeshPhysicalMaterial; hover: MeshPhysicalMaterial; active: MeshStandardMaterial; enemy: MeshStandardMaterial; ghost: MeshStandardMaterial; glow: MeshBasicMaterial }

function PieceMesh({ nodes, type, material }: { nodes: Nodes; type: PieceType; material: MeshStandardMaterial }) {
  return <group scale={PIECE_SCALE}>
    <mesh geometry={(nodes[modelNames[type]] as Mesh).geometry} material={material} castShadow />
    {type === 'pawn' && <mesh geometry={(nodes.PawnTop as Mesh).geometry} material={material} position={[-.03125, -.014927, .03125]} castShadow />}
  </group>
}

function useIntro(delay: number, reduced: boolean) {
  const start = useRef<number | null>(null)
  return (elapsed: number) => {
    if (reduced) return 0
    if (start.current === null) start.current = elapsed
    const p = MathUtils.clamp((elapsed - start.current - delay) / .7, 0, 1)
    return (1 - easeOutBack(p)) * 3.2
  }
}

function EnemyPiece({ nodes, mats, type, square, delay, reduced }: { nodes: Nodes; mats: Mats; type: PieceType; square: Square; delay: number; reduced: boolean }) {
  const ref = useRef<Group>(null)
  const intro = useIntro(delay, reduced)
  const [x, z] = toWorld(square)
  useFrame(({ clock }) => { if (ref.current) ref.current.position.y = intro(clock.elapsedTime) })
  return <group ref={ref} position={[x, 3.2, z]} rotation={[0, Math.PI, 0]}><PieceMesh nodes={nodes} type={type} material={mats.enemy} /></group>
}

function SignalRings() {
  const rings = useRef<(Mesh | null)[]>([])
  useFrame(({ clock }) => rings.current.forEach((ring, i) => {
    if (!ring) return
    const p = (clock.elapsedTime * .55 + i / 3) % 1
    ring.scale.setScalar(.3 + p * 2.4)
    ;(ring.material as MeshBasicMaterial).opacity = (1 - p) * .7
  }))
  return <group position={[0, .03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    {[0, 1, 2].map(i => <mesh key={i} ref={el => { rings.current[i] = el }}><ringGeometry args={[.36, .4, 64]} /><meshBasicMaterial color="#ff7a1a" transparent toneMapped={false} side={DoubleSide} depthWrite={false} /></mesh>)}
  </group>
}

function ServicePiece({ index, nodes, mats, square, selected, hovered, reduced, onSelect, onHover }: {
  index: number; nodes: Nodes; mats: Mats; square: Square; selected: boolean; hovered: boolean; reduced: boolean
  onSelect: () => void; onHover: (hovered: boolean) => void
}) {
  const service = services[index]
  const outer = useRef<Group>(null)
  const inner = useRef<Group>(null)
  const ghost = useRef<Group>(null)
  const ring = useRef<Mesh>(null)
  const intro = useIntro(.15 + index * .12, reduced)
  const anim = useRef({ from: toWorld(square), to: toWorld(square), t: 1 })
  const [x, z] = toWorld(square)

  useEffect(() => {
    const current: [number, number] = outer.current ? [outer.current.position.x, outer.current.position.z] : toWorld(square)
    anim.current = { from: current, to: toWorld(square), t: reduced ? 1 : 0 }
  }, [square, reduced])

  useFrame(({ clock }, dt) => {
    if (!outer.current || !inner.current) return
    const a = anim.current
    a.t = Math.min(1, a.t + dt / (service.piece === 'knight' ? .75 : .55))
    const e = easeInOut(a.t)
    outer.current.position.x = MathUtils.lerp(a.from[0], a.to[0], e)
    outer.current.position.z = MathUtils.lerp(a.from[1], a.to[1], e)
    const arc = a.t < 1 ? Math.sin(Math.PI * e) * (service.piece === 'knight' ? 1.1 : .3) : 0
    outer.current.position.y = intro(clock.elapsedTime) + arc
    const lift = selected ? .28 + (reduced ? 0 : Math.sin(clock.elapsedTime * 2.2) * .05) : hovered ? .12 : 0
    const k = reduced ? 1 : Math.min(1, dt * 8)
    inner.current.position.y = MathUtils.lerp(inner.current.position.y, lift, k)
    inner.current.rotation.y = selected && !reduced ? inner.current.rotation.y + dt * .7 : MathUtils.lerp(inner.current.rotation.y, 0, k)
    if (ring.current) {
      const s = selected ? 1 + (reduced ? 0 : Math.sin(clock.elapsedTime * 3) * .06) : 0.001
      ring.current.scale.setScalar(MathUtils.lerp(ring.current.scale.x, s, k))
    }
    if (ghost.current) {
      ghost.current.rotation.y += dt * .9
      ghost.current.position.y = .95 + Math.sin(clock.elapsedTime * 1.6) * .08
    }
  })

  return <group ref={outer} position={[x, 3.2, z]}>
    <group ref={inner}
      onPointerDown={(event: ThreeEvent<PointerEvent>) => tapDown(event, `piece-${index}`)}
      onPointerUp={(event: ThreeEvent<PointerEvent>) => tapUp(event, `piece-${index}`, onSelect)}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => { event.stopPropagation(); onHover(true) }}
      onPointerOut={() => onHover(false)}>
      <PieceMesh nodes={nodes} type={service.piece} material={selected ? mats.active : hovered ? mats.hover : mats.ivory} />
      {/* generous invisible hit area so small pieces are easy to tap */}
      <mesh position={[0, .45, 0]} visible={false}><cylinderGeometry args={[.32, .32, .95, 12]} /></mesh>
      {selected && service.id === 'ai-solutions' && <group ref={ghost} scale={.75}><PieceMesh nodes={nodes} type="queen" material={mats.ghost} /></group>}
    </group>
    <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, .015, 0]} scale={.001} material={mats.glow}><ringGeometry args={[.3, .36, 64]} /></mesh>
    {selected && service.id === 'iot-solutions' && !reduced && <SignalRings />}
    {hovered && !selected && <Html position={[0, 1.55, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <div className="piece-tag"><b>{service.pieceName}</b><span>{service.name}</span></div>
    </Html>}
  </group>
}

function MoveDot({ square, hot }: { square: Square; hot: boolean }) {
  const ref = useRef<Mesh>(null)
  const born = useRef<number | null>(null)
  const [x, z] = toWorld(square)
  useFrame(({ clock }) => {
    if (!ref.current) return
    if (born.current === null) born.current = clock.elapsedTime
    const p = MathUtils.clamp((clock.elapsedTime - born.current) / .35, 0, 1)
    const s = easeOutBack(p) * (hot ? 1.9 : 1)
    ref.current.scale.setScalar(MathUtils.lerp(ref.current.scale.x, s, .3))
  })
  return <mesh ref={ref} position={[x, .012, z]} rotation={[-Math.PI / 2, 0, 0]} scale={0}>
    <circleGeometry args={[.11, 32]} />
    <meshBasicMaterial color={hot ? '#ffb070' : '#ff7a1a'} transparent opacity={hot ? .95 : .75} toneMapped={false} />
  </mesh>
}

function useBoardTexture() {
  return useMemo(() => {
    const size = 1024
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    const unit = size / 7.2
    const border = unit * .4
    ctx.fillStyle = '#0a0f17'; ctx.fillRect(0, 0, size, size)
    for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) {
      ctx.fillStyle = (f + r) % 2 ? '#1c2633' : '#0c121b'
      ctx.fillRect(border + f * unit * .8, border + (7 - r) * unit * .8, unit * .8, unit * .8)
    }
    ctx.strokeStyle = 'rgba(255,122,26,.55)'; ctx.lineWidth = 2
    ctx.strokeRect(border, border, unit * 6.4, unit * 6.4)
    ctx.fillStyle = 'rgba(167,176,191,.55)'; ctx.font = `600 ${unit * .17}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    for (let i = 0; i < 8; i++) {
      ctx.fillText('abcdefgh'[i], border + (i + .5) * unit * .8, size - border / 2)
      ctx.fillText(String(8 - i), border / 2, border + (i + .5) * unit * .8)
    }
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }, [])
}

function Stage({ selected, positions, reduced, onSelect, onMove, onReady }: {
  selected: number; positions: Square[]; reduced: boolean
  onSelect: (index: number) => void; onMove: (index: number, square: Square) => void; onReady: () => void
}) {
  const { nodes } = useGLTF('/chess-pieces.glb') as unknown as { nodes: Nodes }
  const { camera, pointer, size, invalidate } = useThree()
  const board = useRef<Group>(null)
  const light = useRef<PointLight>(null)
  const target = useRef(new Vector3())
  const [hovered, setHovered] = useState(-1)
  const [hotSquare, setHotSquare] = useState<string | null>(null)
  const texture = useBoardTexture()

  const mats = useMemo<Mats>(() => ({
    ivory: new MeshPhysicalMaterial({ color: '#e9dfd0', roughness: .3, metalness: .08, clearcoat: .7, clearcoatRoughness: .25 }),
    hover: new MeshPhysicalMaterial({ color: '#f3e6d4', roughness: .25, metalness: .1, clearcoat: .8, emissive: new Color('#ff6a00'), emissiveIntensity: .18 }),
    active: new MeshStandardMaterial({ color: '#ff7a1a', roughness: .22, metalness: .75, emissive: new Color('#ff4d00'), emissiveIntensity: .35 }),
    enemy: new MeshStandardMaterial({ color: '#151b24', roughness: .28, metalness: .6 }),
    ghost: new MeshStandardMaterial({ color: '#ff9a4a', emissive: new Color('#ff6a00'), emissiveIntensity: .8, transparent: true, opacity: .32, wireframe: true }),
    glow: new MeshBasicMaterial({ color: '#ff7a1a', toneMapped: false, transparent: true, opacity: .95, side: DoubleSide }),
  }), [])
  useEffect(() => () => { Object.values(mats).forEach(m => m.dispose()); texture.dispose() }, [mats, texture])
  useEffect(() => { onReady() }, [onReady])
  useEffect(() => { invalidate() }, [selected, positions, reduced, invalidate])
  useEffect(() => () => { document.body.style.cursor = '' }, [])

  const occupied = useMemo(() => new Set([...positions.map(key), ...opponents.map(o => key(o.square))]), [positions])
  const moves = useMemo(() => selected < 0 ? [] : legalMoves(services[selected].piece, positions[selected], occupied), [selected, positions, occupied])
  const moveKeys = useMemo(() => new Set(moves.map(key)), [moves])

  useEffect(() => { document.body.style.cursor = hovered >= 0 || hotSquare ? 'pointer' : '' }, [hovered, hotSquare])

  const wide = size.width > 900 && size.width / size.height > 1.15
  useFrame((_, dt) => {
    if (!board.current) return
    const k = reduced ? 1 : Math.min(1, dt * 2.5)
    const px = reduced ? 0 : pointer.x, py = reduced ? 0 : pointer.y
    board.current.position.x = MathUtils.lerp(board.current.position.x, wide ? 3.1 : 0, k)
    board.current.rotation.y = MathUtils.lerp(board.current.rotation.y, (wide ? -.42 : -.2) + px * .06, k)
    // gently bias the camera towards the selected piece
    const focus = new Vector3()
    if (selected >= 0) { const [fx, fz] = toWorld(positions[selected]); focus.set(fx, 0, fz); board.current.localToWorld(focus); focus.sub(board.current.position).multiplyScalar(.22) }
    const base = wide ? new Vector3(1.9 + px * .5, 6.3 + py * .35, 10.4) : new Vector3(px * .3, 7.6 + py * .2, 8.6)
    camera.position.lerp(base.add(focus), k)
    target.current.lerp(new Vector3(wide ? 2.15 : 0, -.2, wide ? -.1 : .6).add(focus), k)
    camera.lookAt(target.current)
    if (light.current && selected >= 0) {
      const [lx, lz] = toWorld(positions[selected])
      const world = board.current.localToWorld(new Vector3(lx, 2.2, lz))
      light.current.position.lerp(world, k)
    }
  })

  function squareFrom(event: ThreeEvent<PointerEvent | MouseEvent>): Square | null {
    if (!board.current) return null
    const local = board.current.worldToLocal(event.point.clone())
    const f = Math.floor(local.x / S + 4), r = Math.floor(4 - local.z / S)
    return f >= 0 && f < 8 && r >= 0 && r < 8 ? [f, r] : null
  }

  return <>
    <ambientLight intensity={.35} />
    <directionalLight position={[3, 8, 5]} intensity={1.6} color="#ffd2a8" castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight ref={light} position={[0, 2.5, 0]} intensity={selected >= 0 ? 14 : 0} distance={5} color="#ff7a1a" />
    <pointLight position={[-6, 3, -4]} intensity={40} color="#ff7900" distance={14} />
    <pointLight position={[6, 4, -6]} intensity={30} color="#7d9ccc" distance={16} />
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 5, -6]} scale={[10, 2, 1]} />
      <Lightformer form="rect" intensity={3} color="#ff8a3a" position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="rect" intensity={1.4} color="#9cb6db" position={[6, 2, 0]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="circle" intensity={2} color="#ffffff" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={3} />
    </Environment>
    <Sparkles count={reduced ? 0 : 70} scale={[14, 5, 12]} position={[2, 2, 0]} size={2.2} speed={.25} opacity={.55} color="#ff9a4a" />

    <group ref={board} position={[0, 0, 0]}>
      <mesh position={[0, -.17, 0]} receiveShadow><boxGeometry args={[7.2, .34, 7.2]} /><meshStandardMaterial color="#0a0f17" metalness={.75} roughness={.32} /></mesh>
      {[[0, 3.6, 7.24, .02], [0, -3.6, 7.24, .02], [3.6, 0, .02, 7.24], [-3.6, 0, .02, 7.24]].map(([x, z, w, d], i) =>
        <mesh key={i} position={[x, -.02, z]}><boxGeometry args={[w, .04, d]} /><meshBasicMaterial color="#ff7a1a" toneMapped={false} transparent opacity={.55} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .001, 0]} receiveShadow
        onPointerMove={(event) => { const sq = squareFrom(event); const k = sq && moveKeys.has(key(sq)) ? key(sq) : null; if (k !== hotSquare) setHotSquare(k) }}
        onPointerOut={() => setHotSquare(null)}
        onPointerDown={(event) => tapDown(event, 'board')}
        onPointerUp={(event) => tapUp(event, 'board', () => { const sq = squareFrom(event); if (sq && selected >= 0 && moveKeys.has(key(sq))) { setHotSquare(null); onMove(selected, sq) } })}>
        <planeGeometry args={[7.2, 7.2]} />
        <meshStandardMaterial map={texture} roughness={.42} metalness={.35} />
      </mesh>
      <ContactShadows position={[0, .004, 0]} scale={7.2} opacity={.65} blur={2.2} far={2.2} resolution={512} frames={reduced ? 1 : Infinity} />
      {moves.map(sq => <MoveDot key={`${selected}-${key(sq)}`} square={sq} hot={hotSquare === key(sq)} />)}
      {opponents.map((o, i) => <EnemyPiece key={i} nodes={nodes} mats={mats} type={o.piece} square={o.square} delay={.9 + i * .07} reduced={reduced} />)}
      {services.map((_, i) => <ServicePiece key={i} index={i} nodes={nodes} mats={mats} square={positions[i]} selected={selected === i} hovered={hovered === i} reduced={reduced}
        onSelect={() => onSelect(i)} onHover={h => setHovered(cur => h ? i : cur === i ? -1 : cur)} />)}
    </group>
  </>
}

export default function ChessBoard3D({ visible, selected, positions, onSelect, onMove, onReady, onError }: {
  visible: boolean; selected: number; positions: Square[]
  onSelect: (index: number) => void; onMove: (index: number, square: Square) => void; onReady: () => void; onError: () => void
}) {
  const [active, setActive] = useState(true)
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => { setActive(!document.hidden); setReduced(media.matches) }
    update(); document.addEventListener('visibilitychange', update); media.addEventListener('change', update)
    return () => { document.removeEventListener('visibilitychange', update); media.removeEventListener('change', update) }
  }, [])
  return <SceneBoundary onError={onError}>
    <Canvas shadows camera={{ position: [1.3, 6, 9], fov: 36 }} dpr={[1, 1.75]} frameloop={visible && active && !reduced ? 'always' : 'demand'} gl={{ alpha: true, antialias: true }} fallback={null}>
      <fog attach="fog" args={['#05080f', 12, 24]} />
      <Suspense fallback={null}>
        <Stage selected={selected} positions={positions} reduced={reduced} onSelect={onSelect} onMove={onMove} onReady={onReady} />
      </Suspense>
    </Canvas>
  </SceneBoundary>
}

useGLTF.preload('/chess-pieces.glb')
