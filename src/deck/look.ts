// Poster system: one flat colour field per section, its inks, the model printed in the same inks,
// and the giant figure per slide. A DeckDef bundles one version of the deck with its look.
import { N, fmt } from '../content/numbers'
import { DECK, SLIDES, type DeckMeta, type Slide } from '../content/slides'
import type { Theme } from '../scene/theme'

export interface Section { no: number; name: string; field: string; ink: string; ink2: string; theme: Theme }

const toon = (colors: Theme['colors'], accent: string): Theme => ({
  render: 'toon', colors, accent, metal: 0, rough: 1, ghost: 0.35, edge: '#000000',
  light: { key: '#ffffff', fill: '#ffffff', rim: '#ffffff', env: 0, exposure: 0.85 },
  shadow: null,
})

export const RED: Omit<Section, 'no' | 'name'> = {
  field: '#D7261E', ink: '#FFFFFF', ink2: '#000000',
  theme: toon({ rotor: '#FFFFFF', stator: '#161616', drive: '#FFD200', static: '#F2F2F2' }, '#FFD200'),
}
export const BLUE: Omit<Section, 'no' | 'name'> = {
  field: '#2337C6', ink: '#FFFFFF', ink2: '#FFD200',
  theme: toon({ rotor: '#FFFFFF', stator: '#141414', drive: '#FFD200', static: '#E4E8FF' }, '#FFD200'),
}
export const YELLOW: Omit<Section, 'no' | 'name'> = {
  field: '#FFD200', ink: '#000000', ink2: '#D7261E',
  theme: toon({ rotor: '#1A1A1A', stator: '#FFFFFF', drive: '#D7261E', static: '#FFFFFF' }, '#D7261E'),
}
export const GREEN: Omit<Section, 'no' | 'name'> = {
  field: '#00A35C', ink: '#000000', ink2: '#FFFFFF',
  theme: toon({ rotor: '#FFFFFF', stator: '#141414', drive: '#FFD200', static: '#F2F2F2' }, '#FFD200'),
}

const TURBINES: Section = { no: 1, name: 'Turbines', ...RED }
const GEARS: Section = { no: 2, name: 'Gears and fits', ...BLUE }
const VIBRATION: Section = { no: 3, name: 'Vibration', ...YELLOW }
const OURS: Section = { no: 4, name: 'Our turbine', ...GREEN }
const CLOSE: Section = { no: 5, name: 'Questions', ...RED }

export const SECTION_OF: Record<string, Section> = {
  title: TURBINES, components: TURBINES, types: TURBINES, how: TURBINES,
  gears: GEARS, kinematics: GEARS, 'press-fit': GEARS,
  resonance: VIBRATION, sources: VIBRATION, 'base-failure': VIBRATION, prevent: VIBRATION,
  project: OURS, walkthrough: OURS, airflow: OURS, 'our-path': OURS,
  end: CLOSE,
}

/** The giant figure: a fact of the slide (by index), optionally with a shorter display value. */
export interface Hero { fact: number; value?: string; unit?: string }

export const HERO: Record<string, Hero> = {
  how: { fact: 0 },
  gears: { fact: 0, value: fmt(N.spurRatio, 2), unit: '×' },
  'press-fit': { fact: 3 },
  sources: { fact: 2 },
  'base-failure': { fact: 0 },
  prevent: { fact: 1 },
  project: { fact: 1 },
  'our-path': { fact: 3 },
}

/** Title and end posters: the model bleeds off the edge. Box in viewport units: left vw, top vh, width vw, height vh. */
export const CROP: Record<string, [number, number, number, number]> = {
  title: [40, -12, 76, 132],
  end: [34, -16, 84, 136],
}

export interface DeckDef {
  meta: DeckMeta
  slides: Slide[]
  /** Section (colour field and model theme) by slide id; every slide needs one. */
  sections: Record<string, Section>
  hero: Record<string, Hero>
  crop: Record<string, [number, number, number, number]>
}

export const V1: DeckDef = { meta: DECK, slides: SLIDES, sections: SECTION_OF, hero: HERO, crop: CROP }
