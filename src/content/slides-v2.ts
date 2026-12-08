// Version 2 of the deck: turbine types first, then our turbine in SolidWorks, its kinematics, and vibration.
// The 3D model appears on one slide only, the SolidWorks window; every other slide hides it.
import { N, fmt } from './numbers'
import { base, type DeckMeta, type SceneState, type Slide } from './slides'

export const DECK_V2: DeckMeta = {
  title: 'Turbines',
  subtitle: 'Steam, water and wind turbines, and the machine components of our own',
  course: 'Machine Components',
  university: 'BAU University',
}

/** No model on this slide. */
const flat: SceneState = { ...base, cam: { az: 38, el: 18, dist: 1.3 }, hidden: true, orbit: false }

export const SLIDES_V2: Slide[] = [
  {
    id: 'title', kind: 'title',
    title: DECK_V2.title,
    lead: DECK_V2.subtitle,
    notes: 'Introduce the group and the plan: what a turbine is, the three main types and where they are used, then our own turbine in SolidWorks, its gears, and why vibration can break its base.',
    scene: flat,
  },
  {
    id: 'intro', kind: 'text',
    title: 'What is a turbine?',
    lead: 'A turbine is a rotary machine that takes energy from a moving fluid and turns it into shaft rotation.',
    points: [
      { h: 'The fluid', t: 'steam, water, air or hot gas carries energy as pressure and speed.' },
      { h: 'Stator', t: 'fixed vanes or nozzles guide the fluid onto the blades at the right angle.' },
      { h: 'Rotor blades', t: 'the fluid pushes the blades and changes direction. The reaction force turns the rotor.' },
      { h: 'Shaft', t: 'carries the torque to the machine it drives, usually an electric generator.' },
      { h: 'Impulse or reaction', t: 'a fast jet hits the blades (impulse), or the pressure also drops across the blades, like air over a wing (reaction).' },
    ],
    facts: [
      { label: 'Turbine types in this talk', value: '3', unit: 'steam, water, wind' },
      { label: 'Shaft power', value: 'P = T · ω' },
    ],
    notes: 'Every turbine has the same parts: something to guide the fluid (the stator), something it pushes (the rotor blades), and a shaft that carries the torque out. Power is torque times angular speed. The fluid decides the size, the speed and the materials.',
    scene: flat,
  },
  {
    id: 'steam', kind: 'type', stock: 'steam',
    title: 'Steam turbine',
    lead: 'High-pressure steam from a boiler expands through many rows of blades. Each row takes a share of its energy, and the rotor drives the generator directly.',
    points: [
      { h: 'Thermal power plants', t: 'coal, gas and oil plants burn fuel to boil water into steam.' },
      { h: 'Nuclear power plants', t: 'the heat of the reactor makes the steam.' },
      { h: 'Combined-cycle plants', t: 'the hot exhaust of a gas turbine makes steam for a second turbine.' },
      { h: 'Ships and industry', t: 'large ships, refineries, and sugar and paper mills use them to drive pumps and compressors.' },
    ],
    facts: [
      { label: 'Rotor speed on a 50 Hz grid', value: '3,000', unit: 'rpm' },
      { label: 'Steam temperature', value: 'up to 600', unit: '°C' },
      { label: 'Largest units', value: 'about 1,700', unit: 'MW' },
    ],
    notes: 'Look at the photo: the blades get longer from one end of the rotor to the other. The steam expands as it loses pressure, so it needs more area at every row. A two-pole generator on a 50 Hz grid must turn at 3,000 rpm, so the steam turbine drives it directly, no gearbox.',
    scene: flat,
  },
  {
    id: 'water', kind: 'type', stock: 'water',
    title: 'Water turbine',
    lead: 'Water falling from a dam or flowing in a river turns the runner. The head (the height of the fall) and the flow decide the type.',
    points: [
      { h: 'Hydroelectric dams', t: 'Francis turbines, the most common type, for medium heads.' },
      { h: 'Rivers and low dams', t: 'Kaplan turbines, with adjustable propeller blades, for low heads and large flows.' },
      { h: 'Mountain plants', t: 'Pelton wheels, hit by fast water jets, for very high heads.' },
      { h: 'Pumped storage', t: 'pumps water uphill when power is cheap and runs as a turbine when it is needed.' },
    ],
    facts: [
      { label: 'Best efficiency, large units', value: '95', unit: '%' },
      { label: 'Rotor speed', value: '75–1,000', unit: 'rpm' },
      { label: 'Largest units', value: 'about 1,000', unit: 'MW' },
    ],
    notes: 'The photo shows a Francis runner: water enters around the outside, flows inward through the curved blades and leaves downward through the middle. Water is about 800 times denser than air, so a water turbine is much smaller than a wind turbine of the same power, and it is the most efficient turbine type.',
    scene: flat,
  },
  {
    id: 'wind', kind: 'type', stock: 'wind',
    title: 'Wind turbine',
    lead: 'Moving air pushes the blades. Large rotors turn slowly, so most use a gearbox to raise the speed for the generator.',
    points: [
      { h: 'Onshore wind farms', t: 'rows of turbines on open land, hills and coasts.' },
      { h: 'Offshore wind farms', t: 'bigger turbines at sea, where the wind is stronger and steadier.' },
      { h: 'Small turbines', t: 'power for farms, homes, boats and remote telecom masts.' },
      { h: 'Water pumping', t: 'windmills still pump water on farms far from the grid.' },
    ],
    facts: [
      { label: 'Rotor speed', value: '10–20', unit: 'rpm' },
      { label: 'Betz limit', value: '59.3', unit: '%' },
      { label: 'Largest units', value: 'over 15', unit: 'MW' },
    ],
    notes: 'Power in the wind is ½ ρ A v³: double the wind speed and the power goes up eight times. The Betz limit says no rotor can take more than 59.3 % of it, because the air has to keep moving after the rotor. Our project is a small ducted wind turbine.',
    scene: flat,
  },
  {
    id: 'cad', kind: 'cad',
    title: 'Our turbine in SolidWorks',
    lead: `The full assembly, every component named. The streaks are the air: in at the nose cone, through ${N.blades.total} blades in 3 rotor stages, out at the back.`,
    notes: 'Point at the components in the design tree on the left: each one lights up on the model. Show the path of the air from the nose cone through stator vanes A, rotor stage A, stator vanes B, rotor stages B and C. Drag to turn the model; press E to explode it fully.',
    scene: { ...base, cam: { az: 36, el: 22, dist: 1.45 }, explode: 0.35, spin: 1.2, flow: true, balloons: true, orbit: false },
  },
  {
    id: 'kinematics', kind: 'kinematic', sketch: 'gears',
    title: 'Kinematic diagram and gear ratio',
    lead: 'The drive as a mechanism: rigid links joined by pins and gear meshes. The driver turns the coupler, the coupler turns the follower.',
    links: [
      { n: 1, name: 'Frame', parts: 'casing, stator vanes, pedestal mounts' },
      { n: 2, name: 'Driver', parts: `rotor, main shaft, gear on shaft, r ${N.gearRadius.shaft} mm` },
      { n: 3, name: 'Coupler', parts: `idler gear on its own pin, r ${N.gearRadius.idler} mm` },
      { n: 4, name: 'Follower', parts: `small pinion, r ${N.gearRadius.pinion} mm, and bevel pinion` },
      { n: 5, name: 'Output', parts: 'bevel gear and DC motor shaft' },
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
    facts: [
      { label: 'Spur ratio, driver to follower', value: `r₂ / r₄ = ${N.gearRadius.shaft} / ${N.gearRadius.pinion} = ${fmt(N.spurRatio, 2)}` },
      { label: 'Bevel pair, follower to output', value: `${N.bevelRadius.pinion} / ${N.bevelRadius.gear} = ${fmt(N.bevelRatio, 1)}`, est: true },
      { label: 'Whole train', value: `${fmt(N.spurRatio, 2)} × ${fmt(N.bevelRatio, 1)} = ${fmt(N.trainValue, 2)}`, est: true },
      { label: 'Rotor to motor speed', value: `${fmt(N.rotorRpm)} → ${fmt(N.motorRpm)}`, unit: 'rpm', est: true },
    ],
    notes: `Speed ratio of a gear pair = r_driver / r_driven. The coupler sits between driver and follower, so its radius cancels: (27 / 37) × (37 / 12) = 27 / 12 = 2.25. It only reverses the direction. The bevel pair then works the other way, ${N.bevelRadius.pinion} / ${N.bevelRadius.gear} = 0.6, so the motor turns ${fmt(N.trainValue, 2)} times the rotor speed. Gruebler: F = 3(n − 1) − 2j₁ − j₂ = 1, so one input, the wind, drives every link. The bevel radii are read from the CAD model, so treat them as estimates.`,
    scene: flat,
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
    notes: `Move the speed slider slowly from 0 up to 1,200 rpm. The vibration peaks at ${N.criticalRpm} rpm, where the forcing frequency equals the ${N.baseNaturalFreq} Hz natural frequency of the base. With damping ratio ζ = ${N.damping} the peak is 1 / 2ζ = ${N.peakFactor} times bigger. Above resonance the vibration drops again. Our rotor runs at about ${fmt(N.rotorRpm)} rpm, only ${fmt((1 - N.rotorRpm / N.criticalRpm) * 100)} % below the critical speed.`,
    scene: flat,
  },
  {
    id: 'base-failure', kind: 'steps',
    title: 'How vibration breaks the base',
    lead: 'The base does not break in one hit. Millions of small load cycles do it.',
    steps: [
      { h: 'A rotating force', t: 'the imbalanced rotor pulls on the base once every turn.' },
      { h: 'Resonance amplifies it', t: `near ${fmt(N.criticalRpm)} rpm the base moves ${fmt(N.peakFactor)} times more.` },
      { h: 'Bolts loosen', t: 'the shaking slowly unscrews the mounting bolts, and the loose joint hits harder.' },
      { h: 'Fatigue cracks start', t: 'at sharp corners, bolt holes and between printed layers.' },
      { h: 'The mount breaks', t: 'the crack grows a little every cycle until the part fails.' },
    ],
    facts: [
      { label: 'Load cycles per hour', value: fmt(N.cyclesPerHour), est: true },
      { label: 'In an 8-hour day', value: fmt(N.cyclesPerHour * 8), est: true },
      { label: 'Imbalance force', value: fmt(N.unbalanceForce, 2), unit: 'N', est: true },
    ],
    notes: `Every turn of the rotor is one load cycle on the base. Fatigue failure happens at stresses far below the ultimate strength once the number of cycles is large enough. 3D-printed parts are weakest between layers, so cracks start there. Imbalance force F = m·e·ω² with ${N.unbalance.grams} g at ${N.unbalance.radiusMm} mm.`,
    scene: flat,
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
    scene: flat,
  },
  {
    id: 'project', kind: 'photos',
    title: 'Our turbine',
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
    scene: flat,
  },
  {
    id: 'walkthrough', kind: 'video',
    title: 'Inside our turbine',
    lead: 'The casing opened up: the blade rings, the steel shaft, the gears and the DC motor.',
    notes: 'Play the clip and name each part as it appears: blade rings, shaft, the press-fitted gears, then the DC motor.',
    scene: flat,
  },
  {
    id: 'end', kind: 'end',
    title: 'Thank you',
    lead: 'Questions?',
    notes: 'Offer to go back to the SolidWorks slide or the resonance slider.',
    scene: flat,
  },
]
