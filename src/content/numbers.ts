// Every number in the deck comes from here.
// Measured from the CAD model: sizes and blade/gear counts. Everything flagged `est` is an assumed value
// for teaching; the turbine was never tested on a rig.

export const EST_NOTE = 'Values marked est. are estimates for illustration. They were not measured on the model.'

const RPM = 600                        // est. rotor speed in a steady 6 m/s airflow
const OMEGA = (RPM * 2 * Math.PI) / 60 // rad/s
const AIR_POWER = 0.5 * 1.2 * 6 ** 3 * Math.PI * 0.1 ** 2   // ½ρAv³ through the Ø200 rotor disc, ≈ 4.1 W
const CP = 0.15                        // est. power coefficient of a small ducted rotor

export const N = {
  // from the CAD model
  rotorDiameter: 200,                  // mm
  blades: { a: 22, b: 22, c: 18, total: 62 },
  vanes: 44,
  shaftDiameter: 20,                   // mm
  gearWidth: 20,                       // mm, face width of the shaft gear
  gearRadius: { shaft: 27, idler: 37, pinion: 12 },   // pitch radii, mm
  spurRatio: 27 / 12,                  // 2.25, the idler cancels out
  bevelRadius: { pinion: 18, gear: 30 },   // est. from the CAD bounding boxes, mm
  bevelRatio: 18 / 30,                 // 0.6: the bevel pair slows the motor shaft
  trainValue: (27 / 12) * (18 / 30),   // 1.35, motor speed / rotor speed

  // operating point (est.)
  windSpeed: 6,                        // m/s
  rotorRpm: RPM,
  motorRpm: RPM * (27 / 12) * (18 / 30),   // 810
  tipSpeed: 0.1 * OMEGA,               // m/s at r = 100 mm
  airPower: AIR_POWER,
  cp: CP,
  shaftPower: AIR_POWER * CP,          // ≈ 0.61 W
  shaftTorque: (AIR_POWER * CP) / OMEGA,   // ≈ 0.01 N·m
  motorVolts: 4,                       // est. DC motor used as a generator
  motorAmps: 0.1,
  electricPower: 0.4,                  // W
  betz: 0.593,

  // press fit (est. for a 3D-printed gear on a steel shaft)
  fitStandard: { name: 'H7/p6', minUm: 1, maxUm: 35 },     // ISO 286 values for Ø20, real
  fitInterference: 0.1,                // mm, printed bore made smaller than the shaft
  fitPressure: 5,                      // MPa contact pressure
  fitFriction: 0.3,                    // steel on PLA
  // T = μ p π d² L / 2
  fitHoldTorque: (0.3 * 5e6 * Math.PI * 0.02 ** 2 * 0.02) / 2,   // ≈ 18.8 N·m

  // vibration (est.)
  baseNaturalFreq: 12,                 // Hz, first mode of the printed pedestal mounts
  criticalRpm: 12 * 60,                // 720
  damping: 0.05,                       // ζ
  peakFactor: 1 / (2 * 0.05),          // 10× at resonance
  unbalance: { grams: 2, radiusMm: 50 },
  unbalanceForce: 0.002 * 0.05 * OMEGA ** 2,   // m·e·ω² ≈ 0.39 N at 600 rpm
  bladePassHz: 22 * (RPM / 60),        // 220 Hz
  gearTeeth: 36,                       // est. shaft gear, module 1.5
  gearMeshHz: 36 * (RPM / 60),         // 360 Hz
  cyclesPerHour: RPM * 60,             // 36,000
  safeBand: 0.2,                       // keep running speed ±20 % away from the natural frequency
  stiffnessDoubledFreq: 12 * Math.SQRT2,   // ≈ 17 Hz
} as const

/** Rotating-unbalance response: amplitude relative to the far-above-resonance level (peak = 1/(2ζ)). */
export function unbalanceResponse(rpm: number, fnHz: number = N.baseNaturalFreq, zeta: number = N.damping) {
  const r = rpm / 60 / fnHz
  return (r * r) / Math.sqrt((1 - r * r) ** 2 + (2 * zeta * r) ** 2)
}

/** 0 … 1 shake level for the 3D model, 1 at resonance. */
export const shakeLevel = (rpm: number) => Math.min(1, unbalanceResponse(rpm) / N.peakFactor)

export const RPM_RANGE = { min: 0, max: 1200, step: 10 } as const

/** Format with a fixed number of decimals and thousands separators. */
export const fmt = (v: number, digits = 0) => v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
