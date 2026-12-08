// Geometry for drawing the resonance chart. Each design draws it in its own style.
import { N, RPM_RANGE, unbalanceResponse } from '../content/numbers'

export interface CurvePoint { rpm: number; amp: number }

/** Vibration amplitude over the slider range, amp normalised so the resonance peak is 1. */
export const CURVE: CurvePoint[] = Array.from({ length: 241 }, (_, i) => {
  const rpm = RPM_RANGE.min + ((RPM_RANGE.max - RPM_RANGE.min) * i) / 240
  return { rpm, amp: unbalanceResponse(rpm) / N.peakFactor }
})

/** Running-speed band to avoid: ±20 % around the critical speed, rpm. */
export const DANGER_BAND = { from: N.criticalRpm * (1 - N.safeBand), to: N.criticalRpm * (1 + N.safeBand) }

/** SVG path "M x y L …" for CURVE inside a w × h box (y grows downward). */
export function curvePath(w: number, h: number): string {
  return CURVE.map((p, i) => `${i ? 'L' : 'M'}${((p.rpm - RPM_RANGE.min) / (RPM_RANGE.max - RPM_RANGE.min) * w).toFixed(1)} ${(h - p.amp * h).toFixed(1)}`).join(' ')
}
