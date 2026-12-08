// Navigation, keyboard, explode, notes, overview and the resonance speed slider.
// Every design calls this once and only decides how things look.
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Slide } from '../content/slides'
import { N, RPM_RANGE, shakeLevel } from '../content/numbers'
import { PART_LIST, type SceneProps } from '../scene/Scene'

type Setter<T> = (v: T | ((prev: T) => T)) => void

export interface DeckState {
  slides: Slide[]
  slide: Slide
  idx: number
  total: number
  go: (index: number) => void
  /** The model has loaded (designs can hold an intro until then). */
  ready: boolean
  /** Effective explode 0…1; setExplode(null) returns to the slide's value. */
  explode: number
  setExplode: Setter<number | null>
  hover: string | null
  setHover: Setter<string | null>
  pinned: string | null
  setPinned: Setter<string | null>
  notes: boolean
  setNotes: Setter<boolean>
  overview: boolean
  setOverview: Setter<boolean>
  hud: boolean
  setHud: Setter<boolean>
  /** Rotor speed on the resonance slide, rpm. */
  rpm: number
  setRpm: (rpm: number) => void
  /** Ready to spread into <Scene>; add theme, layoutShift, layoutShiftY. */
  scene: Omit<SceneProps, 'theme' | 'layoutShift' | 'layoutShiftY' | 'className'>
}

const clampIndex = (n: number, count: number) => Math.min(count - 1, Math.max(0, n))
const readHash = (count: number) => clampIndex((parseInt(location.hash.slice(1)) || 1) - 1, count)
// animation spin (rad/s) shown for a real rotor speed on the resonance slide
const SPIN_PER_RPM = 2.4 / N.rotorRpm

/**
 * Keys: ← → Space PageUp/Down navigate, Home/End, E explode, F fullscreen, N notes, O overview, H hide controls, Esc closes.
 * On the resonance slide ↑ ↓ change the rotor speed.
 */
export function useDeck(slides: Slide[]): DeckState {
  const count = slides.length
  const [idx, setIdx] = useState(() => readHash(count))
  const [ready, setReady] = useState(false)
  const [intro, setIntro] = useState(true)
  const [userExplode, setUserExplode] = useState<number | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [notes, setNotes] = useState(false)
  const [overview, setOverview] = useState(false)
  const [hud, setHud] = useState(true)
  const [rpm, setRpmRaw] = useState<number>(N.rotorRpm)
  const slide = slides[idx]
  const isResonance = slide.kind === 'resonance'

  const go = useCallback((n: number) => {
    const c = clampIndex(n, count)
    history.replaceState(null, '', `#${c + 1}`)
    setIdx(c)
  }, [count])
  const setRpm = useCallback((v: number) => setRpmRaw(Math.min(RPM_RANGE.max, Math.max(RPM_RANGE.min, Math.round(v / RPM_RANGE.step) * RPM_RANGE.step))), [])

  useEffect(() => {
    const h = () => setIdx(readHash(count))
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [count])
  useEffect(() => { setUserExplode(null); setPinned(null); setHover(null) }, [idx])
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setIntro(false), 700)
    return () => clearTimeout(t)
  }, [ready])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); go(idx + 1) }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); go(idx - 1) }
      else if (isResonance && (k === 'ArrowUp' || k === 'ArrowDown')) { e.preventDefault(); setRpm(rpm + (k === 'ArrowUp' ? 30 : -30)) }
      else if (k === 'Home') go(0)
      else if (k === 'End') go(count - 1)
      else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
      else if (k === 'n' || k === 'N') setNotes(v => !v)
      else if (k === 'o' || k === 'O') setOverview(v => !v)
      else if (k === 'h' || k === 'H') setHud(v => !v)
      else if (k === 'e' || k === 'E') setUserExplode(v => ((v ?? slide.scene.explode) > 0.5 ? 0 : 1))
      else if (k === 'Escape') { setOverview(false); setNotes(false); setPinned(null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, count, go, slide, isResonance, rpm, setRpm])

  const explode = userExplode ?? (idx === 0 && intro ? 1 : slide.scene.explode)
  const focus = hover ? [hover] : pinned ? [pinned] : slide.scene.focus
  const calloutIds = useMemo(() => {
    const ids = slide.scene.labels ?? (slide.scene.callouts === 'all' ? PART_LIST.map(p => p.id) : slide.scene.callouts === 'focus' ? slide.scene.focus : [])
    const extra = hover ?? pinned
    return extra ? [...new Set([...ids, extra])] : ids
  }, [slide, hover, pinned])
  const onReady = useCallback(() => setReady(true), [])

  return {
    slides, slide, idx, total: count, go,
    ready,
    explode, setExplode: setUserExplode,
    hover, setHover, pinned, setPinned,
    notes, setNotes, overview, setOverview, hud, setHud,
    rpm, setRpm,
    scene: {
      state: slide.scene,
      explode, focus, calloutIds,
      spin: isResonance ? rpm * SPIN_PER_RPM : slide.scene.spin,
      shake: isResonance ? shakeLevel(rpm) : slide.scene.shake,
      slideKey: slide.id,
      onReady,
    },
  }
}
