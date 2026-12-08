// Slide content and the 3D scene state for each slide. Shared by every design in src/designs.
// Camera: az/el in degrees around the model centre. az 0 = side view (axis left-right), az 90 = looking down the axis.
import { N, fmt } from './numbers'

export interface Cam { az: number; el: number; dist: number; ty?: number }
export interface SceneState {
  cam: Cam
  explode: number            // 0 assembled … 1 fully exploded
  focus: string[]            // part ids lit up; everything else ghosts
  spin: number               // rotor speed, rad/s of the animation (not the real rpm)
  flow: boolean              // illustrative airflow streaks
  callouts: 'none' | 'focus' | 'all'
  labels?: string[]          // limit callouts to these parts
  orbit: boolean             // idle auto-orbit
  shake: number              // 0 still … 1 shaking hard (vibration slides)
  hidden: boolean            // slide is about something else (cards, photos); designs may hide or shrink the model
  section: boolean           // side view with casing, rings and mounts removed; air shown zigzagging through the blade rows
  balloons?: boolean         // numbered balloons on every part (PART_LIST order), plus "Air in" / "Air out" when flow is on (CAD slide)
}

/** A number on a slide. `est` marks an assumed value (see EST_NOTE). */
export interface Fact { label: string; value: string; unit?: string; est?: boolean }
export interface Point { h: string; t: string }
/** A turbine type (slide 3). */
export interface Card { name: string; medium: string; t: string; facts: Fact[] }
/** One step of a chain (energy path, failure path). The content is a sequence, so steps may be numbered. */
export interface Step { h: string; t: string; part?: string }
export interface Photo { key: 'front' | 'side' | 'inside'; caption: string }
/** A stock photo of a turbine type, see STOCK in media.ts. */
export type StockKey = 'steam' | 'water' | 'wind'
/** An annotated picture of our own parts, see SKETCHES in media.ts. */
export type SketchKey = 'gears'
/** A rigid link of the mechanism (kinematics slide). */
export interface Link { n: number; name: string; parts: string }
/** A joint between two links: a pin (lower pair, 1 DOF) or a gear mesh (higher pair, 2 DOF). */
export interface Joint { id: string; kind: 'pin' | 'mesh'; links: [number, number] }

export type Kind = 'title' | 'text' | 'cards' | 'steps' | 'resonance' | 'kinematic' | 'photos' | 'video' | 'end' | 'type' | 'cad'

export interface Slide {
  id: string
  kind: Kind
  title: string
  lead?: string
  points?: Point[]
  facts?: Fact[]
  cards?: Card[]
  steps?: Step[]
  photos?: Photo[]
  links?: Link[]
  joints?: Joint[]
  /** 'type' slides: the photo of the turbine type. */
  stock?: StockKey
  /** 'kinematic' slides: a picture of the real gears shown beside the diagram. */
  sketch?: SketchKey
  notes: string
  scene: SceneState
}

export interface DeckMeta { title: string; subtitle: string; course: string; university: string }

export const DECK: DeckMeta = {
  title: 'Wind turbine',
  subtitle: 'Machine components in a small axial wind turbine',
  course: 'Machine Components',
  university: 'BAU University',
}

export const base: Omit<SceneState, 'cam'> = { explode: 0, focus: [], spin: 1.6, flow: false, callouts: 'none', orbit: true, shake: 0, hidden: false, section: false }
const GEARS = ['gear-shaft', 'gear-idler', 'gear-pinion', 'gear-bevel-pinion', 'gear-bevel']
const ROTOR = ['blades-a', 'blades-b', 'blades-c', 'hubs']

export const SLIDES: Slide[] = [
  {
    id: 'title', kind: 'title',
    title: DECK.title,
    lead: DECK.subtitle,
    notes: 'Let the model assemble itself. Introduce the group and say the plan: what parts a turbine is made of, how the gears are joined, why vibration is dangerous, and then our own model.',
    scene: { ...base, cam: { az: 38, el: 18, dist: 1.3 }, spin: 1.2 },
  },
  {
    id: 'components', kind: 'text',
    title: 'Machine components in a turbine',
    lead: 'A turbine is a group of standard machine parts working together. Each part has one job.',
    points: [
      { h: 'Shaft', t: 'carries the torque from the rotor to the output.' },
      { h: 'Gears', t: 'change the speed and the torque between shafts.' },
      { h: 'Bearings', t: 'let the shaft turn with little friction and keep it in line.' },
      { h: 'Joints and fits', t: 'lock parts together: press fits, keys, bolts.' },
      { h: 'Frame and base', t: 'hold everything still and carry the loads to the ground.' },
    ],
    notes: 'Point at each part on the exploded model while you name it. Ask: which of these parts turn and which stay still?',
    scene: { ...base, cam: { az: 24, el: 16, dist: 1.75 }, explode: 1, spin: 0.8, callouts: 'all', labels: ['blades-a', 'gear-idler', 'mounts'] },
  },
  {
    id: 'types', kind: 'cards',
    title: 'Types of turbines',
    lead: 'Every turbine turns the energy of a moving fluid into shaft rotation. The fluid sets the design.',
    cards: [
      {
        name: 'Wind turbine', medium: 'Moving air',
        t: 'Air pushes the blades. Large units turn slowly and use a gearbox to reach generator speed.',
        facts: [{ label: 'Rotor speed', value: '10–20', unit: 'rpm' }, { label: 'Largest units', value: '15', unit: 'MW' }, { label: 'Used in', value: 'wind farms on land and at sea' }],
      },
      {
        name: 'Water turbine', medium: 'Falling or flowing water',
        t: 'Water from a dam drives the runner. Common types are Francis, Kaplan and Pelton.',
        facts: [{ label: 'Efficiency', value: 'up to 90', unit: '%' }, { label: 'Rotor speed', value: '75–1000', unit: 'rpm' }, { label: 'Used in', value: 'hydroelectric dams' }],
      },
      {
        name: 'Steam turbine', medium: 'High-pressure steam',
        t: 'Steam from a boiler expands through many rows of blades and drives the generator directly.',
        facts: [{ label: 'Rotor speed', value: '3,000', unit: 'rpm' }, { label: 'Steam temperature', value: 'up to 600', unit: '°C' }, { label: 'Used in', value: 'gas, coal and nuclear power plants' }],
      },
    ],
    notes: 'Compare speed: wind is slow, steam is fast. That is why a wind turbine needs a gearbox and a steam turbine does not.',
    scene: { ...base, cam: { az: 40, el: 18, dist: 1.4 }, spin: 1.0, hidden: true },
  },
  {
    id: 'how', kind: 'steps',
    title: 'How a wind turbine works',
    lead: 'The power follows one path from the wind to the generator. Every step is a machine component.',
    steps: [
      { h: 'Wind', t: 'moving air carries kinetic energy.' },
      { h: 'Rotor blades', t: 'the air pushes the blades and the rotor turns.', part: 'blades-a' },
      { h: 'Main shaft', t: 'carries the torque, supported by bearings.', part: 'shaft' },
      { h: 'Gearbox', t: 'raises the speed for the generator.', part: 'gear-idler' },
      { h: 'Generator', t: 'turns rotation into electricity.' },
      { h: 'Tower and base', t: 'hold the machine up and take all the loads.', part: 'mounts' },
    ],
    facts: [{ label: 'Betz limit', value: '59.3', unit: '%', }, { label: 'Wind power', value: '½ ρ A v³' }],
    notes: 'The Betz limit: no turbine can take more than 59.3 % of the energy in the wind, because the air has to keep moving after the rotor. Power grows with v³, so double the wind speed gives eight times the power.',
    scene: { ...base, cam: { az: 28, el: 14, dist: 1.0 }, spin: 2.4, flow: true },
  },
  {
    id: 'gears', kind: 'text',
    title: 'The gear train',
    lead: `Three spur gears speed the rotation up ${fmt(N.spurRatio, 2)} times, then a bevel pair turns it 90° into the DC motor.`,
    points: [
      { h: 'Gear on shaft', t: `the driver, pitch radius ${N.gearRadius.shaft} mm.` },
      { h: 'Idler gear', t: `pitch radius ${N.gearRadius.idler} mm. It changes the direction, not the ratio.` },
      { h: 'Small pinion', t: `pitch radius ${N.gearRadius.pinion} mm. The bevel pinion sits on the same shaft.` },
      { h: 'Bevel pair', t: `${N.bevelRadius.pinion} mm pinion on a ${N.bevelRadius.gear} mm gear: turns the drive 90° onto the motor shaft.` },
    ],
    facts: [
      { label: 'Spur ratio', value: `${N.gearRadius.shaft} / ${N.gearRadius.pinion} = ${fmt(N.spurRatio, 2)}` },
      { label: 'Whole train', value: `${fmt(N.spurRatio, 2)} × ${fmt(N.bevelRatio, 1)} = ${fmt(N.trainValue, 2)}`, est: true },
      { label: 'Rotor speed', value: fmt(N.rotorRpm), unit: 'rpm', est: true },
      { label: 'Motor speed', value: fmt(N.motorRpm), unit: 'rpm', est: true },
    ],
    notes: `The idler sits between the driver and the pinion, so its size cancels out: spur ratio = r_driver / r_driven = 27 / 12 = 2.25. The bevel pair then works the other way, ${N.bevelRadius.pinion} / ${N.bevelRadius.gear} = 0.6, so the motor turns ${fmt(N.trainValue, 2)} times the rotor speed: ${fmt(N.motorRpm)} rpm at ${fmt(N.rotorRpm)} rpm. The bevel radii are read from the CAD model, so treat them as estimates.`,
    scene: { ...base, cam: { az: 150, el: 22, dist: 0.9 }, focus: GEARS, spin: 1.8, callouts: 'focus', labels: ['gear-idler'], orbit: false },
  },
  {
    id: 'kinematics', kind: 'kinematic',
    title: 'Kinematic diagram: links and joints',
    lead: 'The drive drawn as a mechanism: rigid links joined by pins and gear meshes. Counting them tells us how many inputs it needs.',
    links: [
      { n: 1, name: 'Frame', parts: 'casing, stator vanes, pedestal mounts' },
      { n: 2, name: 'Rotor shaft', parts: '3 rotor stages, main shaft, shaft gear' },
      { n: 3, name: 'Idler gear', parts: 'idler on its own pin' },
      { n: 4, name: 'Pinion shaft', parts: 'small pinion and bevel pinion' },
      { n: 5, name: 'Motor shaft', parts: 'bevel gear and DC motor rotor' },
    ],
    joints: [
      { id: 'A', kind: 'pin', links: [1, 2] },
      { id: 'B', kind: 'pin', links: [1, 3] },
      { id: 'C', kind: 'pin', links: [1, 4] },
      { id: 'D', kind: 'pin', links: [1, 5] },
      { id: 'E', kind: 'mesh', links: [2, 3] },
      { id: 'F', kind: 'mesh', links: [3, 4] },
      { id: 'G', kind: 'mesh', links: [4, 5] },
    ],
    notes: 'Gruebler/Kutzbach: F = 3(n − 1) − 2j₁ − j₂. Every pin removes 2 of the 3 planar freedoms, every gear mesh removes 1. F = 1 means one input, the wind turning the rotor, fixes the position of every other link. The bevel pair is really a 3D joint; counting it as one gear mesh is the usual textbook simplification.',
    scene: { ...base, cam: { az: 150, el: 22, dist: 0.9 }, focus: GEARS, spin: 1.2, orbit: false, hidden: true },
  },
  {
    id: 'press-fit', kind: 'text',
    title: 'How the gears are joined: press fit',
    lead: 'Our gears have no key and no screw. The hole in each gear is a little smaller than the shaft, so the gear is pressed on and friction holds it.',
    points: [
      { h: 'How it works', t: 'the hub stretches around the shaft and squeezes it. That pressure creates the friction that carries the torque.' },
      { h: 'Why we chose it', t: 'simple, keeps the gear centred, and no keyway to weaken the shaft.' },
      { h: 'Weak points', t: 'heat and time can relax a plastic hub, and the gear is hard to remove.' },
    ],
    facts: [
      { label: 'Shaft diameter', value: String(N.shaftDiameter), unit: 'mm' },
      { label: `Interference, standard fit ${N.fitStandard.name}`, value: `${N.fitStandard.minUm}–${N.fitStandard.maxUm}`, unit: 'µm' },
      { label: 'Our interference', value: fmt(N.fitInterference, 2), unit: 'mm', est: true },
      { label: 'Holding torque', value: fmt(N.fitHoldTorque, 0), unit: 'N·m', est: true },
      { label: 'Torque needed', value: fmt(N.shaftTorque, 2), unit: 'N·m', est: true },
    ],
    notes: `Holding torque T = μ·p·π·d²·L / 2 with μ = ${N.fitFriction}, p = ${N.fitPressure} MPa, d = 20 mm, L = 20 mm, about ${fmt(N.fitHoldTorque)} N·m. The shaft only carries about ${fmt(N.shaftTorque, 2)} N·m, so the fit has a big margin. A plastic printed hub needs more interference than the steel H7/p6 fit because plastic is much softer.`,
    scene: { ...base, cam: { az: 96, el: 18, dist: 0.75 }, focus: ['gear-shaft', 'shaft'], spin: 1.2, callouts: 'focus', orbit: false },
  },
  {
    id: 'resonance', kind: 'resonance',
    title: 'What is resonance?',
    lead: 'Every structure has a natural frequency. If the rotor pushes it at that same frequency, each push adds to the last and the vibration grows.',
    facts: [
      { label: 'Forcing frequency', value: 'f = rpm / 60' },
      { label: 'Base natural frequency', value: String(N.baseNaturalFreq), unit: 'Hz', est: true },
      { label: 'Critical speed', value: fmt(N.criticalRpm), unit: 'rpm', est: true },
      { label: 'Amplification at resonance', value: `×${fmt(N.peakFactor)}`, est: true },
    ],
    notes: `Move the speed slider slowly from 0 up to 1,200 rpm. The model shakes hardest at ${N.criticalRpm} rpm, where the forcing frequency equals the ${N.baseNaturalFreq} Hz natural frequency of the base. With damping ratio ζ = ${N.damping} the peak is 1 / 2ζ = ${N.peakFactor} times bigger. Above resonance the vibration drops again.`,
    scene: { ...base, cam: { az: 30, el: 12, dist: 1.25 }, spin: 1.6, orbit: false, focus: ['mounts'] },
  },
  {
    id: 'sources', kind: 'text',
    title: 'Resonance in our turbine',
    lead: 'The turbine shakes itself at several frequencies at once. Each one must stay away from the natural frequency of the base.',
    points: [
      { h: 'Rotor imbalance', t: `once per turn: ${fmt(N.rotorRpm / 60)} Hz at ${fmt(N.rotorRpm)} rpm.` },
      { h: 'Blade passing', t: `${N.blades.a} blades pass the vanes every turn: ${fmt(N.bladePassHz)} Hz.` },
      { h: 'Gear mesh', t: `${N.gearTeeth} teeth on the shaft gear: ${fmt(N.gearMeshHz)} Hz.` },
    ],
    facts: [
      { label: 'Running speed', value: `${fmt(N.rotorRpm / 60)}`, unit: 'Hz', est: true },
      { label: 'Base natural frequency', value: String(N.baseNaturalFreq), unit: 'Hz', est: true },
      { label: 'Gap', value: fmt((1 - N.rotorRpm / N.criticalRpm) * 100), unit: '%', est: true },
      { label: 'Imbalance force', value: fmt(N.unbalanceForce, 2), unit: 'N', est: true },
    ],
    notes: `Rule of thumb: keep the running speed at least ${N.safeBand * 100} % away from any natural frequency. We run at 10 Hz and the base is at 12 Hz, only 17 % apart. That is too close, so a small gust that speeds the rotor up puts us right on resonance. Imbalance force F = m·e·ω² with ${N.unbalance.grams} g at ${N.unbalance.radiusMm} mm.`,
    scene: { ...base, cam: { az: 50, el: 14, dist: 1.0 }, explode: 0.3, focus: ROTOR, spin: 2.2, callouts: 'focus', labels: ['blades-a'], orbit: false, shake: 0.2 },
  },
  {
    id: 'base-failure', kind: 'steps',
    title: 'How vibration breaks the base',
    lead: 'The base does not break in one hit. Millions of small load cycles do it.',
    steps: [
      { h: 'A rotating force', t: 'the imbalanced rotor pulls on the base once every turn.', part: 'blades-a' },
      { h: 'Resonance amplifies it', t: `near ${fmt(N.criticalRpm)} rpm the base moves ${fmt(N.peakFactor)} times more.`, part: 'mounts' },
      { h: 'Bolts loosen', t: 'the shaking slowly unscrews the mounting bolts, and the joint gets loose and hits harder.', part: 'mounts' },
      { h: 'Fatigue cracks start', t: 'at sharp corners, bolt holes and between printed layers.', part: 'mounts' },
      { h: 'The mount breaks', t: 'the crack grows a little every cycle until the part fails.', part: 'mounts' },
    ],
    facts: [
      { label: 'Load cycles per hour', value: fmt(N.cyclesPerHour), est: true },
      { label: 'In an 8-hour day', value: fmt(N.cyclesPerHour * 8), est: true },
    ],
    notes: 'Every turn of the rotor is one load cycle on the base. Fatigue failure happens at stresses far below the ultimate strength once the number of cycles is large enough. 3D-printed parts are weakest between layers, so cracks start there.',
    scene: { ...base, cam: { az: 20, el: 6, dist: 1.05 }, focus: ['mounts', 'casing'], callouts: 'focus', labels: ['mounts'], spin: 2.6, orbit: false, shake: 0.65 },
  },
  {
    id: 'prevent', kind: 'text',
    title: 'How to protect the base',
    lead: 'Remove the force, move the natural frequency, or absorb the energy.',
    points: [
      { h: 'Balance the rotor', t: 'less imbalance means a smaller force every turn.' },
      { h: 'Stiffen the base', t: 'ribs, fillets and thicker walls raise the natural frequency away from the running speed.' },
      { h: 'Add damping', t: 'rubber pads under the mounts soak up the vibration.' },
      { h: 'Lock the bolts', t: 'lock washers, thread locker and the right tightening torque.' },
      { h: 'Avoid the critical speed', t: `keep the running speed ${N.safeBand * 100} % away from ${fmt(N.criticalRpm)} rpm.` },
    ],
    facts: [
      { label: 'Natural frequency', value: 'fₙ = (1 / 2π) √(k / m)' },
      { label: 'Double the stiffness', value: `${N.baseNaturalFreq} → ${fmt(N.stiffnessDoubledFreq)}`, unit: 'Hz', est: true },
    ],
    notes: 'Natural frequency grows with the square root of stiffness. Double the stiffness of the mounts and the base moves from 12 Hz to about 17 Hz, so our 10 Hz running speed is now 41 % away and safe.',
    scene: { ...base, cam: { az: 30, el: 28, dist: 1.4 }, explode: 0.5, focus: ['mounts', 'casing'], callouts: 'focus', labels: ['mounts'], spin: 1.0, orbit: false },
  },
  {
    id: 'project', kind: 'photos',
    title: 'Our project',
    lead: 'A three-stage axial turbine. We designed it in SolidWorks and built it from 3D-printed parts, metal blades and a steel shaft.',
    photos: [
      { key: 'front', caption: 'Front: rotor stage A inside the duct' },
      { key: 'side', caption: 'On its pedestal mounts, with the DC motor box' },
      { key: 'inside', caption: 'Casing open: blade rings, shaft and gears' },
    ],
    facts: [
      { label: 'Rotor diameter', value: String(N.rotorDiameter), unit: 'mm' },
      { label: 'Rotor blades', value: String(N.blades.total), unit: 'in 3 stages' },
      { label: 'Stator vanes', value: String(N.vanes) },
      { label: 'Gear train', value: fmt(N.trainValue, 2), est: true },
      { label: 'Generator', value: 'DC motor' },
    ],
    notes: 'Pass the real model around if you have it. Point out the three blade rings, the stator vanes that straighten the air between them, and the red DC motor box.',
    scene: { ...base, cam: { az: 38, el: 18, dist: 1.3 }, spin: 1.2, hidden: true },
  },
  {
    id: 'walkthrough', kind: 'video',
    title: 'Inside our turbine',
    lead: 'The casing opened up: the blade rings, the steel shaft, the gears and the DC motor.',
    notes: 'Play the clip and name each part as it appears: blade rings, shaft, the press-fitted gears, then the DC motor.',
    scene: { ...base, cam: { az: 38, el: 18, dist: 1.3 }, spin: 1.2, hidden: true },
  },
  {
    id: 'airflow', kind: 'steps',
    title: 'How the air moves inside',
    lead: 'A side view with the casing removed. The air enters around the nose cone and zigzags through the blade rows.',
    steps: [
      { h: 'Nose cone', t: 'guides the air outward into the ring of blades.', part: 'hubs' },
      { h: 'Stator vanes A', t: 'fixed vanes turn the air sideways so it hits the rotor blades at the right angle.', part: 'vanes-a' },
      { h: 'Rotor stage A', t: 'the blades turn the air back. The air pushes on the blades and the rotor turns.', part: 'blades-a' },
      { h: 'Stator vanes B', t: 'turn the air again, ready for the next stage.', part: 'vanes-b' },
      { h: 'Rotor stage B', t: 'takes a second share of the energy.', part: 'blades-b' },
      { h: 'Rotor stage C', t: 'the last, smaller stage takes what is left, and the air leaves straight.', part: 'blades-c' },
    ],
    facts: [
      { label: 'Rotor stages', value: '3' },
      { label: 'Stator rows', value: '2' },
      { label: 'Air speed in', value: String(N.windSpeed), unit: 'm/s', est: true },
    ],
    notes: 'Newton\'s third law: when a blade turns the air, the air pushes back on the blade. The stator vanes do not move, so they only set up the angle of the air. The rotor blades turn the air back the other way, and the push they feel is the torque on the shaft. Each stage takes a part of the energy, so the air leaves slower and straight.',
    scene: { ...base, cam: { az: 0, el: 4, dist: 0.95 }, spin: 1.0, orbit: false, section: true },
  },
  {
    id: 'our-path', kind: 'steps',
    title: 'How our turbine works',
    lead: 'From air to electricity in five steps.',
    steps: [
      { h: 'Stator vanes', t: `${N.vanes} fixed vanes straighten the air before each rotor stage.`, part: 'vanes-a' },
      { h: 'Rotor stages', t: `${N.blades.total} blades in 3 stages turn the shaft at about ${fmt(N.rotorRpm)} rpm.`, part: 'blades-a' },
      { h: 'Shaft and gears', t: `the spur gears speed it up ${fmt(N.spurRatio, 2)} times and the bevel pair turns it into the motor at ${fmt(N.motorRpm)} rpm.`, part: 'gear-idler' },
      { h: 'DC motor', t: `used as a generator: about ${N.motorVolts} V and ${N.motorAmps} A.` },
      { h: 'Pedestal mounts', t: 'hold the turbine on the table and take the vibration.', part: 'mounts' },
    ],
    facts: [
      { label: 'Wind speed', value: String(N.windSpeed), unit: 'm/s', est: true },
      { label: 'Power in the air', value: fmt(N.airPower, 1), unit: 'W', est: true },
      { label: 'Shaft power', value: fmt(N.shaftPower, 1), unit: 'W', est: true },
      { label: 'Electric power', value: fmt(N.electricPower, 1), unit: 'W', est: true },
    ],
    notes: `A DC motor works as a generator when you turn its shaft: the speed makes a voltage. Power in the air through our ${N.rotorDiameter} mm rotor at ${N.windSpeed} m/s is about ${fmt(N.airPower, 1)} W. A small rotor catches about ${N.cp * 100} % of it, and the motor and gears lose some more.`,
    scene: { ...base, cam: { az: 24, el: 16, dist: 1.6 }, explode: 0.8, spin: 1.6, flow: true, callouts: 'focus', focus: [], labels: ['vanes-a', 'mounts'] },
  },
  {
    id: 'end', kind: 'end',
    title: 'Thank you',
    lead: 'Questions?',
    notes: 'Leave the model turning. Offer to go back to the resonance slide and move the slider again.',
    scene: { ...base, cam: { az: 36, el: 16, dist: 1.05 }, spin: 1.4 },
  },
]
