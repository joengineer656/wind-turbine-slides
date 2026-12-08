import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Html, Lightformer, Line, OrbitControls, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import type { Line2, OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import glbUrl from '../assets/turbine.glb?inline'
import PARTS from '../parts.generated.json'
import type { SceneState } from '../content/slides'
import type { Theme } from './theme'

type Meta = { label: string; kind: 'rotor' | 'stator' | 'drive' | 'static'; spin: boolean; dir: number[]; count: number; center: number[]; min: number[]; max: number[]; axis: number[]; ratio: number; pivot: number[] }
const META = PARTS as Record<string, Meta>
const IDS = Object.keys(META)
const EXPLODE_DISTANCE = 0.22
/** Every part, ordered along the shaft axis. */
export const PART_LIST = IDS.map(id => ({ id, ...META[id] })).sort((a, b) => a.center[2] - b.center[2])

// model centre in STEP coords (metres); the root group re-centres on it and turns +Z (shaft axis) onto world +X
const ALL_MIN = [0, 1, 2].map(a => Math.min(...IDS.map(i => META[i].min[a])))
const ALL_MAX = [0, 1, 2].map(a => Math.max(...IDS.map(i => META[i].max[a])))
const CENTER = ALL_MIN.map((v, a) => (v + ALL_MAX[a]) / 2)
const DEG = Math.PI / 180
const FLOOR_Y = ALL_MIN[1] - CENTER[1] - 0.003

export interface SceneProps {
  theme: Theme
  state: SceneState
  /** Effective values; the deck hook derives them from the slide plus user input. */
  explode: number
  focus: string[]
  calloutIds: string[]
  spin: number
  shake: number
  /** Fraction of the canvas width/height to push the model right/down, to sit beside the copy. */
  layoutShift: number
  layoutShiftY: number
  slideKey: string
  /** Scale the slide's camera distance so the model fills this canvas, whatever its size and shape. */
  fit?: boolean
  onReady?: () => void
  className?: string
}

// several labels at once alternate above/below their part so neighbours don't collide
function calloutVariant(id: string, ids: string[]): 'side' | 'up' | 'down' | null {
  if (!ids.includes(id)) return null
  if (ids.length < 2) return 'side'
  const order = PART_LIST.filter(p => ids.includes(p.id)).map(p => p.id)
  return order.indexOf(id) % 2 === 0 ? 'up' : 'down'
}

function makeMaterial(theme: Theme, color: THREE.Color, accent: THREE.Color): THREE.Material & { color: THREE.Color; opacity: number } {
  const common = { color, transparent: true, side: THREE.DoubleSide }
  if (theme.render === 'toon') return new THREE.MeshToonMaterial({ ...common, emissive: accent, emissiveIntensity: 0 })
  if (theme.render === 'line') return new THREE.MeshBasicMaterial({ ...common, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
  return new THREE.MeshStandardMaterial({ ...common, metalness: theme.metal, roughness: theme.rough, emissive: accent, emissiveIntensity: 0 })
}

function Part({ id, geometry, theme, anim, focusRef, callout, cut }: {
  id: string; geometry: THREE.BufferGeometry; theme: Theme
  anim: React.MutableRefObject<{ explode: number; angle: number }>
  focusRef: React.MutableRefObject<string[]>; callout: 'side' | 'up' | 'down' | null
  /** removed for the section view */
  cut: boolean
}) {
  const m = META[id]
  const outer = useRef<THREE.Group>(null!)
  const spin = useRef<THREE.Group>(null!)
  // spin turns the part about its axis through its pivot; the mesh is offset so its geometry stays where it is
  const axis = useMemo(() => new THREE.Vector3(...m.axis).normalize(), [m.axis])
  const pivot = m.pivot as [number, number, number]
  const offset = m.pivot.map(v => -v) as [number, number, number]
  const dim = useRef(0)
  const glow = useRef(0)
  const baseColor = useMemo(() => new THREE.Color(theme.colors[m.kind]), [theme, m.kind])
  const accentColor = useMemo(() => new THREE.Color(theme.accent), [theme])
  const material = useMemo(() => makeMaterial(theme, baseColor.clone(), accentColor), [theme, baseColor, accentColor])
  const edges = useMemo(() => (theme.edge ? new THREE.EdgesGeometry(geometry, 28) : null), [theme.edge, geometry])
  const edgeMat = useMemo(() => (theme.edge ? new THREE.LineBasicMaterial({ color: theme.edge, transparent: true }) : null), [theme.edge])
  useEffect(() => () => { material.dispose(); edges?.dispose(); edgeMat?.dispose() }, [material, edges, edgeMat])

  const full = theme.render === 'line' ? theme.fillOpacity ?? 1 : 1
  const ghost = theme.ghost ?? 0.13
  useFrame((_, dt) => {
    const k = anim.current.explode * EXPLODE_DISTANCE
    outer.current.position.set(m.dir[0] * k, m.dir[1] * k, m.dir[2] * k)
    spin.current.quaternion.setFromAxisAngle(axis, m.spin ? anim.current.angle * m.ratio : 0)
    const f = focusRef.current
    dim.current = THREE.MathUtils.damp(dim.current, f.length > 0 && !f.includes(id) ? 1 : 0, 6, dt)
    glow.current = THREE.MathUtils.damp(glow.current, f.includes(id) ? 1 : 0, 6, dt)
    material.opacity = THREE.MathUtils.lerp(full, ghost * full, dim.current)   // everything not in focus ghosts out
    material.depthWrite = material.opacity > 0.6
    if ('emissiveIntensity' in material) (material as THREE.MeshStandardMaterial).emissiveIntensity = glow.current * 0.3
    material.color.copy(baseColor).lerp(accentColor, glow.current * 0.4)
    if (edgeMat) {
      edgeMat.opacity = THREE.MathUtils.lerp(1, ghost, dim.current)
      edgeMat.color.set(theme.edge!).lerp(accentColor, glow.current * 0.6)
    }
  })

  return (
    <group ref={outer} visible={!cut}>
      <group ref={spin} position={pivot}>
        <mesh geometry={geometry} material={material} position={offset} />
        {edges && edgeMat && <lineSegments geometry={edges} material={edgeMat} position={offset} />}
      </group>
      {callout && (
        <Html position={m.center as [number, number, number]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`callout ${callout}`} data-kind={m.kind}><b>{m.label}</b>{m.count > 1 && <span>{m.count} pieces</span>}</div>
        </Html>
      )}
    </group>
  )
}

// Illustrative airflow: thin streaks sliding along the shaft axis with a slight swirl, starting and ending FLOW_PAD past the model.
const FLOW_PAD = 0.07
function Flow({ theme, on }: { theme: Theme; on: boolean }) {
  const N = 150
  const ref = useRef<THREE.InstancedMesh>(null!)
  const mat = useRef<THREE.MeshBasicMaterial>(null!)
  const seed = useMemo(() => Array.from({ length: N }, () => ({ r: 0.02 + Math.random() * 0.115, a: Math.random() * 6.283, z: Math.random(), s: 0.5 + Math.random() })), [])
  const o = useMemo(() => new THREE.Object3D(), [])
  const len = ALL_MAX[2] - ALL_MIN[2] + FLOW_PAD * 2
  useFrame(({ clock }, dt) => {
    mat.current.opacity = THREE.MathUtils.damp(mat.current.opacity, on ? 0.42 : 0, 4, dt)
    ref.current.visible = mat.current.opacity > 0.01
    if (!ref.current.visible) return
    const t = clock.elapsedTime
    seed.forEach((p, i) => {
      // streaks run toward -Z (air flows the other way along the shaft)
      const z = (1 - ((p.z + t * 0.16 * p.s) % 1)) * len + ALL_MIN[2] - FLOW_PAD
      const a = p.a + (z - ALL_MIN[2]) * 3.2
      o.position.set(Math.cos(a) * p.r, Math.sin(a) * p.r, z)
      o.scale.set(1, 1, 0.5 + p.s * 0.8)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]} frustumCulled={false}>
      <boxGeometry args={[0.0014, 0.0014, 0.05]} />
      <meshBasicMaterial ref={mat} color={theme.accent} transparent opacity={0} depthWrite={false} />
    </instancedMesh>
  )
}

// Section view: what the air does between the blade rows, seen from the side with the casing removed.
// Looking at the near side of the annulus, the air's swirl shows up as up/down movement on screen.
// Each stator row turns the air one way; the rotor row behind it turns it back, and that push is what drives the rotor.
const SECTION_CUT = ['casing', 'rings', 'mounts']
const ROWS: { id: string; swirlOut: number }[] = [
  { id: 'vanes-a', swirlOut: 1 },
  { id: 'blades-a', swirlOut: -1 },
  { id: 'vanes-b', swirlOut: 1 },
  { id: 'blades-b', swirlOut: 0 },    // the air leaves the main stages straight
  { id: 'blades-c', swirlOut: 0 },
]
const CASCADE = (() => {
  // start just upstream of the nose cone, stop just past the last stage
  const zIn = ALL_MAX[2] + 0.03, zOut = META['blades-c'].min[2] - 0.02, SAMPLES = 400, TURN = 1.4
  const z: number[] = [], y: number[] = []
  let swirl = 0, swirlIn = 0, offset = 0
  for (let i = 0; i <= SAMPLES; i++) {
    const zi = zIn + ((zOut - zIn) * i) / SAMPLES
    // inside a row the swirl ramps from its inlet value to the row's outlet value; between rows it holds
    const row = ROWS.find(r => zi <= META[r.id].max[2] && zi >= META[r.id].min[2])
    if (row) {
      const k = (META[row.id].max[2] - zi) / (META[row.id].max[2] - META[row.id].min[2])
      swirl = THREE.MathUtils.lerp(swirlIn, row.swirlOut, k)
    } else swirlIn = swirl
    if (i > 0) offset += swirl * TURN * ((zIn - zOut) / SAMPLES)
    z.push(zi); y.push(offset)
  }
  // the turns don't cancel exactly, so tilt the zigzag section to enter and leave at the same height
  const zA = META['vanes-a'].max[2], zB = META['blades-b'].min[2]
  const drift = y[z.findIndex(v => v <= zB)]
  for (let i = 0; i < z.length; i++) y[i] -= drift * THREE.MathUtils.clamp((zA - z[i]) / (zA - zB), 0, 1)
  return { z, y }
})()
const LANES = [-0.06, -0.04, -0.02, 0, 0.02, 0.04, 0.06]
const NEAR_X = -0.112   // just outside the blade tips on the side facing the camera

function Cascade({ theme, on }: { theme: Theme; on: boolean }) {
  const PER_LANE = 6
  const ref = useRef<THREE.InstancedMesh>(null!)
  const mat = useRef<THREE.MeshBasicMaterial>(null!)
  const lineRefs = useRef<(Line2 | null)[]>([])
  const paths = useMemo(() => LANES.map(y0 => CASCADE.z.map((z, i) => [NEAR_X, y0 + CASCADE.y[i], z] as [number, number, number])), [])
  const cone = useMemo(() => new THREE.ConeGeometry(0.0045, 0.016, 12).rotateX(Math.PI / 2), [])   // tip along +Z
  useEffect(() => () => cone.dispose(), [cone])
  const o = useMemo(() => new THREE.Object3D(), [])
  const dir = useMemo(() => new THREE.Vector3(), [])
  const fwd = useMemo(() => new THREE.Vector3(0, 0, 1), [])
  useFrame(({ clock }, dt) => {
    mat.current.opacity = THREE.MathUtils.damp(mat.current.opacity, on ? 1 : 0, 4, dt)
    const show = mat.current.opacity > 0.01
    ref.current.visible = show
    lineRefs.current.forEach(l => {
      if (!l) return
      l.visible = show
      l.material.opacity = mat.current.opacity * 0.6
    })
    if (!show) return
    const n = CASCADE.z.length - 1, t = clock.elapsedTime
    for (let lane = 0; lane < LANES.length; lane++) {
      for (let k = 0; k < PER_LANE; k++) {
        const s = ((k + lane * 0.37) / PER_LANE + t * 0.09) % 1
        const i = Math.min(n - 1, Math.floor(s * n))
        o.position.set(NEAR_X, LANES[lane] + CASCADE.y[i], CASCADE.z[i])
        dir.set(0, CASCADE.y[i + 1] - CASCADE.y[i], CASCADE.z[i + 1] - CASCADE.z[i]).normalize()
        o.quaternion.setFromUnitVectors(fwd, dir)
        o.updateMatrix()
        ref.current.setMatrixAt(lane * PER_LANE + k, o.matrix)
      }
    }
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      {paths.map((p, i) => (
        <Line key={i} ref={el => { lineRefs.current[i] = el as Line2 | null }} points={p} color={theme.accent} lineWidth={2.5} transparent opacity={0} depthTest={false} />
      ))}
      <instancedMesh ref={ref} args={[cone, undefined, LANES.length * PER_LANE]} frustumCulled={false}>
        <meshBasicMaterial ref={mat} color={theme.accent} transparent opacity={0} depthTest={false} />
      </instancedMesh>
    </>
  )
}

// Balloons, as on a SolidWorks assembly: one numbered circle per part (PART_LIST order) on a leader to the top of the part,
// plus "Air in" and "Air out" tags at the ends of the airflow when it is shown. The tags sit evenly spaced along an
// ellipse around the model, in the same angular order as the points they mark, so leaders don't cross and neighbouring
// parts never stack their numbers. Drawn in a DOM layer over the canvas and moved every frame.
const ROTATIONS = 180   // start positions tried for the ring of tags
const ARC_STEPS = 720   // resolution of the arc-length table
const AIR_TAGS = [
  { id: 'air-in', text: 'Air in', at: [0, 0, ALL_MAX[2] + FLOW_PAD] },   // where the streaks start
  { id: 'air-out', text: 'Air out', at: [0, 0, ALL_MIN[2] - FLOW_PAD] },
]

function Balloons({ layer, group, anim, focusRef, air }: {
  layer: React.RefObject<HTMLDivElement | null>; group: React.RefObject<THREE.Group>
  anim: React.MutableRefObject<{ explode: number; angle: number }>; focusRef: React.MutableRefObject<string[]>
  air: boolean
}) {
  const v = useMemo(() => new THREE.Vector3(), [])
  const at = useRef<{ x: number; y: number }[] | null>(null)
  const frac = useMemo(() => new Float64Array(ARC_STEPS + 1), [])
  useFrame(({ camera, size }, dt) => {
    const el = layer.current
    if (!el) return
    const w = size.width, h = size.height
    const k = anim.current.explode * EXPLODE_DISTANCE
    const project = () => {
      group.current.localToWorld(v).project(camera)
      return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h }
    }
    const pts = PART_LIST.map(p => {
      v.set(p.center[0] + p.dir[0] * k, p.max[1] + p.dir[1] * k, p.center[2] + p.dir[2] * k)
      return project()
    })
    if (air) for (const a of AIR_TAGS) { v.set(a.at[0], a.at[1], a.at[2]); pts.push(project()) }
    const n = pts.length
    // ellipse as large as the canvas allows: the most room between tags
    const cx = w / 2, cy = h / 2, margin = Math.min(w, h) * 0.06
    const rx = cx - margin * 1.6, ry = cy - margin
    // parameter angle of the ellipse at each arc-length fraction, so the tags are evenly spaced along the curve
    let total = 0
    const arc = [0]
    for (let i = 1; i <= ARC_STEPS; i++) {
      const t = (2 * Math.PI * i) / ARC_STEPS
      total += Math.hypot(rx * Math.sin(t), ry * Math.cos(t))
      arc.push(total)
    }
    for (let i = 0, j = 0; i <= ARC_STEPS; i++) {
      while (j < ARC_STEPS && arc[j] < (i / ARC_STEPS) * total) j++
      frac[i] = (2 * Math.PI * j) / ARC_STEPS
    }
    const slot = (f: number) => frac[Math.round((f - Math.floor(f)) * ARC_STEPS)]
    const angle = pts.map(p => Math.atan2((p.y - cy) / ry, (p.x - cx) / rx))
    const order = pts.map((_, i) => i).sort((a, b) => angle[a] - angle[b])
    // turn the whole ring to the start that best matches the points' own angles
    let best = 0, bestCost = Infinity
    for (let s = 0; s < ROTATIONS; s++) {
      let cost = 0
      for (let j = 0; j < n; j++) {
        const d = angle[order[j]] - slot(s / ROTATIONS + j / n)
        const wrapped = Math.atan2(Math.sin(d), Math.cos(d))
        cost += wrapped * wrapped
      }
      if (cost < bestCost) { bestCost = cost; best = s / ROTATIONS }
    }
    const target: { x: number; y: number }[] = []
    order.forEach((i, j) => {
      const t = slot(best + j / n)
      target[i] = { x: cx + Math.cos(t) * rx, y: cy + Math.sin(t) * ry }
    })
    // ease toward the new layout so the tags glide instead of jumping while the model turns
    const cur = at.current?.length === n ? at.current : target.map(p => ({ ...p }))
    const ease = 1 - Math.exp(-12 * Math.min(dt, 0.2))
    cur.forEach((p, i) => { p.x += (target[i].x - p.x) * ease; p.y += (target[i].y - p.y) * ease })
    at.current = cur
    const lines = el.querySelectorAll('line'), dots = el.querySelectorAll('circle'), tags = el.querySelectorAll<HTMLElement>('.tag')
    for (let i = 0; i < n; i++) {
      lines[i].setAttribute('x1', String(pts[i].x)); lines[i].setAttribute('y1', String(pts[i].y))
      lines[i].setAttribute('x2', String(cur[i].x)); lines[i].setAttribute('y2', String(cur[i].y))
      dots[i].setAttribute('cx', String(pts[i].x)); dots[i].setAttribute('cy', String(pts[i].y))
      tags[i].style.transform = `translate(${cur[i].x}px, ${cur[i].y}px) translate(-50%, -50%)`
      if (i < PART_LIST.length) tags[i].classList.toggle('on', focusRef.current.includes(PART_LIST[i].id))
    }
    el.style.visibility = 'visible'   // hidden until the first layout, so the tags never flash at the corner
  })
  return null
}

/** The DOM side of the balloons: leaders in one SVG, tags on top, in the order Balloons fills them. */
function BalloonLayer({ layer, air }: { layer: React.RefObject<HTMLDivElement | null>; air: boolean }) {
  const marks = [...PART_LIST.map(p => p.id), ...(air ? AIR_TAGS.map(a => a.id) : [])]
  return (
    <div ref={layer} className="balloons" aria-hidden="true">
      <svg>{marks.map(id => <g key={id} className={id.startsWith('air') ? 'air-lead' : undefined}><line /><circle r={3} /></g>)}</svg>
      {PART_LIST.map((p, i) => <div key={p.id} className="tag balloon" title={p.label}>{i + 1}</div>)}
      {air && AIR_TAGS.map(a => <div key={a.id} className="tag air">{a.text}</div>)}
    </div>
  )
}

const SHAKE_METRES = 0.006

function Turbine(props: SceneProps & { balloonLayer: React.RefObject<HTMLDivElement | null> }) {
  const { theme, state, explode, focus, calloutIds, spin, shake } = props
  const { nodes } = useGLTF(glbUrl, false, false) as unknown as { nodes: Record<string, THREE.Mesh> }
  const root = useRef<THREE.Group>(null!)
  const model = useRef<THREE.Group>(null!)
  const anim = useRef({ explode, angle: 0 })
  const focusRef = useRef(focus)
  const target = useRef({ explode, spin, shake })
  focusRef.current = focus
  target.current = { explode, spin, shake }
  const live = useRef({ spin, shake: 0 })

  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, 0.05)
    anim.current.explode = THREE.MathUtils.damp(anim.current.explode, target.current.explode, 2.6, d)
    live.current.spin = THREE.MathUtils.damp(live.current.spin, target.current.spin, 2, d)
    live.current.shake = THREE.MathUtils.damp(live.current.shake, target.current.shake, 3, d)
    anim.current.angle -= live.current.spin * d
    // vibration: the whole machine rocks on its base; a fast vertical bounce plus a slower sideways sway
    const t = clock.elapsedTime, a = live.current.shake * SHAKE_METRES
    root.current.position.set(Math.sin(t * 41) * a * 0.4, Math.sin(t * 53) * a, 0)
    root.current.rotation.set(Math.sin(t * 47) * a * 1.5, Math.PI / 2, Math.sin(t * 37) * a * 2)
  })
  const { onReady } = props
  useEffect(() => { onReady?.() }, [onReady])

  return (
    <group ref={root} rotation={[0, Math.PI / 2, 0]}>
      <group ref={model} position={[-CENTER[0], -CENTER[1], -CENTER[2]]}>
        {IDS.map(id => nodes[id] && (
          <Part key={id} id={id} geometry={nodes[id].geometry} theme={theme} anim={anim} focusRef={focusRef}
            callout={calloutVariant(id, calloutIds)} cut={state.section && SECTION_CUT.includes(id)} />
        ))}
        {state.balloons && <Balloons layer={props.balloonLayer} group={model} anim={anim} focusRef={focusRef} air={state.flow} />}
        <Flow theme={theme} on={state.flow && !state.section} />
        <Cascade theme={theme} on={state.section} />
      </group>
    </group>
  )
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const toPos = (c: SceneState['cam'], scale = 1) => new THREE.Vector3(
  c.dist * Math.cos(c.el * DEG) * Math.sin(c.az * DEG), c.dist * Math.sin(c.el * DEG) + (c.ty ?? 0), c.dist * Math.cos(c.el * DEG) * Math.cos(c.az * DEG)).multiplyScalar(scale)

const FOV = 32
// slide distances are written for a full 16:9 screen where dist 1.3 shows the whole model;
// fitting maps dist 1.3 to the distance at which a sphere around the model just fills the canvas
const MODEL_RADIUS = 0.27, FULL_VIEW_DIST = 1.3
function fitScale(aspect: number) {
  const halfV = (FOV / 2) * DEG
  const half = Math.min(halfV, Math.atan(Math.tan(halfV) * aspect))
  return MODEL_RADIUS / Math.sin(half) / FULL_VIEW_DIST
}

function CameraRig({ state, layoutShift, layoutShiftY, slideKey, fit }: { state: SceneState; layoutShift: number; layoutShiftY: number; slideKey: string; fit: boolean }) {
  const { camera, size } = useThree()
  const controls = useRef<OrbitControlsImpl>(null)
  const tween = useRef<{ t: number; from: THREE.Vector3; to: THREE.Vector3 } | null>(null)
  const idle = useRef(true)
  const timer = useRef<number | undefined>(undefined)
  const scale = fit && size.height > 0 ? fitScale(size.width / size.height) : 1

  useEffect(() => {
    const c = controls.current
    if (!c) return
    tween.current = { t: 0, from: camera.position.clone(), to: toPos(state.cam, scale) }
    c.enabled = false
  }, [slideKey, scale]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.setViewOffset(size.width, size.height, -size.width * layoutShift, size.height * layoutShiftY, size.width, size.height)
    return () => cam.clearViewOffset()
  }, [camera, size.width, size.height, layoutShift, layoutShiftY])

  useEffect(() => {
    const c = controls.current
    if (!c) return
    const start = () => { idle.current = false; window.clearTimeout(timer.current) }
    const end = () => { timer.current = window.setTimeout(() => { idle.current = true }, 5000) }
    c.addEventListener('start', start); c.addEventListener('end', end)
    return () => { c.removeEventListener('start', start); c.removeEventListener('end', end) }
  }, [])

  useFrame((_, dt) => {
    const c = controls.current
    if (!c) return
    const tw = tween.current
    if (tw) {
      tw.t = Math.min(1, tw.t + dt / 1.15)
      const k = ease(tw.t)
      // interpolate in spherical space so the camera swings around the model instead of cutting through it
      const a = new THREE.Spherical().setFromVector3(tw.from), b = new THREE.Spherical().setFromVector3(tw.to)
      let dth = b.theta - a.theta
      dth = Math.atan2(Math.sin(dth), Math.cos(dth))
      const s = new THREE.Spherical(THREE.MathUtils.lerp(a.radius, b.radius, k), THREE.MathUtils.lerp(a.phi, b.phi, k), a.theta + dth * k)
      camera.position.setFromSpherical(s)
      camera.lookAt(0, 0, 0)
      if (tw.t >= 1) { tween.current = null; c.enabled = true }
    }
    c.autoRotate = state.orbit && idle.current && !tween.current
    c.autoRotateSpeed = 0.55
    c.update()
  })
  return <OrbitControls ref={controls} makeDefault enablePan={false} enableDamping dampingFactor={0.08} minDistance={0.35} maxDistance={3.2} target={[0, 0, 0]} />
}

function Lights({ theme }: { theme: Theme }) {
  const { light } = theme
  return (
    <>
      <ambientLight intensity={theme.render === 'toon' ? 0.9 : 0.25} />
      <directionalLight position={[2, 3, 2]} intensity={1.4 * light.exposure} color={light.key} />
      <directionalLight position={[-3, 1, -2]} intensity={0.6} color={light.fill} />
      {theme.render === 'pbr' && (
        <Environment resolution={256} environmentIntensity={light.env}>
          <Lightformer form="rect" intensity={4} position={[0, 4, 2]} scale={[8, 3, 1]} color={light.key} />
          <Lightformer form="rect" intensity={2} position={[-5, 1, 0]} rotation={[0, Math.PI / 2, 0]} scale={[6, 2, 1]} color={light.fill} />
          <Lightformer form="ring" intensity={3} position={[4, 0, -3]} scale={4} color={light.rim} />
          <Lightformer form="rect" intensity={1.2} position={[0, -3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 10, 1]} color={light.fill} />
        </Environment>
      )}
    </>
  )
}

/** If WebGL is missing or the model fails, show the slides without it instead of a blank page. */
class SceneBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return <p className="scene-error" role="status">3D model unavailable: {this.state.error.message}</p>
  }
}

/** The turbine model on a transparent canvas; the design paints the background behind it. */
export default function Scene(props: SceneProps) {
  const { theme } = props
  const balloonLayer = useRef<HTMLDivElement>(null)
  return (
    <SceneBoundary>
      <Canvas className={props.className ?? 'scene'} dpr={[1, 2]} camera={{ fov: FOV, near: 0.02, far: 40, position: toPos(props.state.cam).toArray() }} gl={{ alpha: true, antialias: true }}>
        <Suspense fallback={null}>
          <Lights theme={theme} />
          <Turbine {...props} balloonLayer={balloonLayer} />
          {theme.shadow && <ContactShadows position={[0, FLOOR_Y, 0]} opacity={theme.shadow.opacity} scale={3} blur={2.8} far={0.6} color={theme.shadow.color} />}
          <CameraRig state={props.state} layoutShift={props.layoutShift} layoutShiftY={props.layoutShiftY} slideKey={props.slideKey} fit={props.fit ?? false} />
        </Suspense>
      </Canvas>
      {props.state.balloons && <BalloonLayer layer={balloonLayer} air={props.state.flow} />}
    </SceneBoundary>
  )
}
