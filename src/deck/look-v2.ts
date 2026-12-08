// Look of deck version 2: same poster sections, and a SolidWorks-style shaded-with-edges model for the CAD slide.
import { DECK_V2, SLIDES_V2 } from '../content/slides-v2'
import type { Theme } from '../scene/theme'
import { BLUE, GREEN, RED, YELLOW, type DeckDef, type Section } from './look'

/** Grey parts with dark edges on the SolidWorks viewport gradient; the airflow and highlight in blue. */
const SOLIDWORKS: Theme = {
  render: 'pbr',
  colors: { rotor: '#C3C8D0', stator: '#6B7280', drive: '#3A3E45', static: '#E6E8EC' },
  accent: '#0B5CFF', metal: 0.3, rough: 0.5, edge: '#1E2228', ghost: 0.2,
  light: { key: '#FFFFFF', fill: '#E3E9F4', rim: '#FFFFFF', env: 0.9, exposure: 1 },
  shadow: null,
}

const TURBINES: Section = { no: 1, name: 'Turbines', ...RED }
const DESIGN: Section = { no: 2, name: 'Our design', ...BLUE }
const VIBRATION: Section = { no: 3, name: 'Vibration', ...YELLOW }
const OURS: Section = { no: 4, name: 'Our turbine', ...GREEN }
const CLOSE: Section = { no: 5, name: 'Questions', ...RED }

export const V2: DeckDef = {
  meta: DECK_V2,
  slides: SLIDES_V2,
  sections: {
    title: TURBINES, intro: TURBINES, steam: TURBINES, water: TURBINES, wind: TURBINES,
    cad: { ...DESIGN, theme: SOLIDWORKS }, kinematics: DESIGN,
    resonance: VIBRATION, 'base-failure': VIBRATION, prevent: VIBRATION,
    project: OURS, walkthrough: OURS,
    end: CLOSE,
  },
  hero: {
    intro: { fact: 0 },
    steam: { fact: 0 },
    water: { fact: 0 },
    wind: { fact: 0 },
    'base-failure': { fact: 0 },
    prevent: { fact: 1 },
    project: { fact: 1 },
  },
  crop: {},
}
