/** How a design wants the 3D model drawn. Each design exports one of these. */
export interface Theme {
  /**
   * pbr:  lit metal/plastic (MeshStandardMaterial)
   * toon: flat cel-shaded bands (MeshToonMaterial)
   * line: technical drawing, flat fill plus visible edges
   */
  render: 'pbr' | 'toon' | 'line'
  colors: { rotor: string; stator: string; drive: string; static: string }
  accent: string               // focus glow, airflow streaks
  metal: number                // pbr only
  rough: number                // pbr only
  edge?: string                // edge colour; required for 'line', optional outline for the others
  fillOpacity?: number         // 'line' fill opacity, default 1
  ghost?: number               // opacity of parts out of focus, default 0.13
  light: { key: string; fill: string; rim: string; env: number; exposure: number }
  shadow: { color: string; opacity: number } | null
}
