// Kinematic diagram of the drive, front view along the main shaft, in textbook symbols:
// pitch circles for gears, pin joints on grounded bearings (hatched), bevel pair seen edge-on.
// Sizes are the real pitch radii in mm; gear directions follow the CAD model.
import { N } from '../content/numbers'
import type { Joint } from '../content/slides'

const DEG = Math.PI / 180
const R = N.gearRadius, B = N.bevelRadius
const at = (o: [number, number], dist: number, deg: number): [number, number] => [o[0] + dist * Math.cos(deg * DEG), o[1] + dist * Math.sin(deg * DEG)]

const O2: [number, number] = [0, 0]
const O3 = at(O2, R.shaft + R.idler, 48)     // idler sits down and right of the shaft gear
const O4 = at(O3, R.idler + R.pinion, 65)    // small pinion further down
const E = at(O2, R.shaft, 48)
const F = at(O3, R.idler, 65)
const G: [number, number] = [O4[0] + B.pinion, O4[1]]
const BEVEL_X = O4[0] + B.pinion               // bevel gear face, edge-on
const D: [number, number] = [BEVEL_X + 44, O4[1]]
const MOTOR_X = D[0] + 14

/** Grounded pin: a pin circle on a bearing triangle standing on hatched ground. */
function Ground({ p, label, on }: { p: [number, number]; label: string; on: boolean }) {
  const [x, y] = p
  return (
    <g className={`kd-joint${on ? ' on' : ''}`}>
      <path className="kd-bearing" d={`M${x} ${y} L${x - 6} ${y + 11} L${x + 6} ${y + 11} Z`} />
      <line className="kd-ground" x1={x - 10} x2={x + 10} y1={y + 11} y2={y + 11} />
      {[-8, -3, 2, 7].map(d => <line key={d} className="kd-hatch" x1={x + d} y1={y + 11} x2={x + d - 4} y2={y + 16} />)}
      <circle className="kd-pin" cx={x} cy={y} r={2.6} />
      <text className="kd-jl" x={x - 12} y={y + 4} textAnchor="end">{label}</text>
    </g>
  )
}

/** Gear mesh: a filled dot at the pitch point. */
function Mesh({ p, label, dx, dy, on }: { p: [number, number]; label: string; dx: number; dy: number; on: boolean }) {
  return (
    <g className={`kd-joint${on ? ' on' : ''}`}>
      <circle className="kd-mesh" cx={p[0]} cy={p[1]} r={2.4} />
      <text className="kd-jl" x={p[0] + dx} y={p[1] + dy}>{label}</text>
    </g>
  )
}

function LinkNo({ p, n }: { p: [number, number]; n: number }) {
  return (
    <g className="kd-no">
      <circle cx={p[0]} cy={p[1]} r={6.2} />
      <text x={p[0]} y={p[1] + 2.9} textAnchor="middle">{n}</text>
    </g>
  )
}

export default function KinematicDiagram({ joints, link, joint }: { joints: Joint[]; link: number | null; joint: string | null }) {
  const cls = (n: number) => `kd-link l${n}${link === n ? ' on' : ''}`
  // a joint lights up when it is picked, or when one of the links it connects is picked
  const j = (id: string) => joint === id || (link !== null && !!joints.find(x => x.id === id)?.links.includes(link))
  return (
    <svg className="kd" viewBox="-52 -58 226 194" role="img"
      aria-label="Kinematic diagram: rotor shaft gear 2 drives idler 3, which drives pinion 4; a bevel pair turns the drive onto motor shaft 5. Each turns on a pin in the frame 1.">
      {/* link 2: rotor shaft and its gear; the curved arrow is the wind turning it */}
      <g className={cls(2)}>
        <circle cx={O2[0]} cy={O2[1]} r={R.shaft} />
        <path className="kd-arrow" d={`M ${-R.shaft - 10} 0 A ${R.shaft + 10} ${R.shaft + 10} 0 0 1 0 ${-R.shaft - 10}`} markerEnd="url(#kd-head)" />
        <text className="kd-note" x={-50} y={-47}>Input: rotor</text>
      </g>
      {/* link 3: idler */}
      <g className={cls(3)}><circle cx={O3[0]} cy={O3[1]} r={R.idler} /></g>
      {/* link 4: pinion, with the bevel pinion on the same shaft (dashed, behind) */}
      <g className={cls(4)}>
        <circle className="kd-behind" cx={O4[0]} cy={O4[1]} r={B.pinion} />
        <circle cx={O4[0]} cy={O4[1]} r={R.pinion} />
      </g>
      {/* link 5: bevel gear edge-on, motor shaft and DC motor */}
      <g className={cls(5)}>
        <path d={`M${BEVEL_X} ${O4[1] - B.gear} L${BEVEL_X + 7} ${O4[1] - B.gear + 6} L${BEVEL_X + 7} ${O4[1] + B.gear - 6} L${BEVEL_X} ${O4[1] + B.gear} Z`} />
        <line x1={BEVEL_X + 7} y1={O4[1]} x2={MOTOR_X} y2={O4[1]} />
        <rect x={MOTOR_X} y={O4[1] - 12} width={26} height={24} />
        <text className="kd-m" x={MOTOR_X + 13} y={O4[1] + 4.5} textAnchor="middle">M</text>
        <text className="kd-note" x={MOTOR_X + 13} y={O4[1] + 24} textAnchor="middle">DC motor</text>
      </g>

      <Ground p={O2} label="A" on={j('A')} />
      <Ground p={O3} label="B" on={j('B')} />
      <Ground p={O4} label="C" on={j('C')} />
      <Ground p={D} label="D" on={j('D')} />
      <Mesh p={E} label="E" dx={5} dy={-4} on={j('E')} />
      <Mesh p={F} label="F" dx={-11} dy={2} on={j('F')} />
      <Mesh p={G} label="G" dx={10} dy={-22} on={j('G')} />

      <LinkNo p={[30, -30]} n={2} />
      <LinkNo p={[O3[0] + 22, O3[1] - 8]} n={3} />
      <LinkNo p={[O4[0] - 8, O4[1] + 30]} n={4} />
      <LinkNo p={[BEVEL_X + 26, O4[1] - 16]} n={5} />
      <LinkNo p={[O2[0] - 16, O2[1] + 22]} n={1} />

      <defs>
        <marker id="kd-head" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" className="kd-headfill" />
        </marker>
      </defs>
    </svg>
  )
}

