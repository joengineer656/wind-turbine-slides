import '@fontsource/schibsted-grotesk/400.css'
import '@fontsource/schibsted-grotesk/500.css'
import '@fontsource/schibsted-grotesk/700.css'
import '@fontsource/schibsted-grotesk/800.css'
import '@fontsource/schibsted-grotesk/900.css'
import './poster.css'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { useDeck, type DeckState } from '../core/useDeck'
import Scene, { PART_LIST } from '../scene/Scene'
import type { Fact, Slide } from '../content/slides'
import { EST_NOTE, N, RPM_RANGE, fmt, unbalanceResponse } from '../content/numbers'
import { PHOTOS, SKETCHES, STOCK, VIDEO } from '../content/media'
import { DANGER_BAND, curvePath } from '../core/resonance'
import type { DeckDef, Hero, Section } from './look'
import KinematicDiagram from './KinematicDiagram'

/** The deck version being shown; set once by Poster. */
const Def = createContext<DeckDef>(null!)

type Vars = CSSProperties & Record<`--${string}`, string | number>

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(q.matches)
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])
  return reduced
}

/** Giant figure size in grid units, so long values still fit their columns. */
function heroSize(v: string, room: number, max: number) {
  const em = [...v].reduce((s, c) => s + (/[0-9]/.test(c) ? 0.6 : /[.,\s]/.test(c) ? 0.28 : 0.62), 0)
  return Math.min(max, room / em)
}

const Est = () => <abbr className="est" title="Estimated value">est.</abbr>

/** Where the model goes on content slides, in viewport pixels. */
interface Box { l: number; t: number; w: number; h: number }
const SlotReport = createContext<(b: Box) => void>(() => {})

/** An empty grid cell the model canvas is placed over, so the model never sits on top of text. */
function ModelSlot() {
  const report = useContext(SlotReport)
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const measure = () => {
      const r = el.getBoundingClientRect()
      report({ l: r.left, t: r.top, w: r.width, h: r.height })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [report])
  return <div ref={ref} className="slot" aria-hidden="true" />
}

function Figure({ f }: { f: Fact }) {
  return (
    <div className={`fig${f.value.length > 11 ? ' long' : ''}`}>
      <div className="fig-v">{f.value}{f.unit && <span className="fig-u"> {f.unit}</span>}{f.est && <Est />}</div>
      <div className="fig-l">{f.label}</div>
    </div>
  )
}

function HeroFigure({ slide }: { slide: Slide }) {
  const h = useContext(Def).hero[slide.id]
  const f = h && slide.facts?.[h.fact]
  if (!h || !f) return null
  const value = h.value ?? f.value
  // a short unit sits beside the giant number; a phrase like "in 3 stages" joins the label instead
  const unit = h.unit ?? f.unit
  const shortUnit = unit && unit.length <= 4 ? unit : undefined
  return (
    <div className="hero" style={{ '--hs': heroSize(value, 30, (slide.facts?.length ?? 0) > 3 ? 8 : 10) } as Vars}>
      <div className="hero-v"><span className="hero-n">{value}</span>{shortUnit && <span className="hero-u">{shortUnit}</span>}</div>
      <div className="hero-l">{f.label}{h.value && <> {f.value}</>}{unit && !shortUnit && <> {unit}</>}{f.est && <Est />}</div>
    </div>
  )
}

function otherFacts(slide: Slide, hero: Record<string, Hero>) {
  const h = hero[slide.id]
  return (slide.facts ?? []).filter((_, i) => !h || i !== h.fact)
}

function Figures({ facts }: { facts: Fact[] }) {
  if (!facts.length) return null
  return <div className="figs">{facts.map(f => <Figure key={f.label} f={f} />)}</div>
}

function Head({ slide }: { slide: Slide }) {
  return (
    <header className="head">
      <h1>{slide.title}</h1>
      {slide.lead && <p className="lead">{slide.lead}</p>}
    </header>
  )
}

function TextBody({ slide }: { slide: Slide }) {
  const { hero } = useContext(Def)
  return (
    <>
      <Head slide={slide} />
      <ModelSlot />
      <ul className="points">
        {slide.points?.map(p => <li key={p.h}><b>{p.h}</b><span>{p.t}</span></li>)}
      </ul>
      <HeroFigure slide={slide} />
      <Figures facts={otherFacts(slide, hero)} />
    </>
  )
}

function StepsBody({ slide, deck }: { slide: Slide; deck: DeckState }) {
  const { hero } = useContext(Def)
  return (
    <>
      <Head slide={slide} />
      <ModelSlot />
      <ol className="steps">
        {slide.steps?.map((s, i) => {
          const body = <><span className="step-n">{i + 1}</span><span className="step-t"><b>{s.h}:</b> {s.t}</span></>
          if (!s.part) return <li key={s.h}><div className="step">{body}</div></li>
          const part = s.part
          return (
            <li key={s.h}>
              <button
                type="button" className="step" aria-pressed={deck.pinned === part}
                title="Show this part on the model"
                onMouseEnter={() => deck.setHover(part)} onMouseLeave={() => deck.setHover(null)}
                onFocus={() => deck.setHover(part)} onBlur={() => deck.setHover(null)}
                onClick={() => deck.setPinned(p => (p === part ? null : part))}
              >{body}</button>
            </li>
          )
        })}
      </ol>
      <HeroFigure slide={slide} />
      <Figures facts={otherFacts(slide, hero)} />
    </>
  )
}

function CardsBody({ slide }: { slide: Slide }) {
  return (
    <>
      <Head slide={slide} />
      {slide.cards?.map((c, i) => {
        const speed = c.facts.find(f => f.label === 'Rotor speed')
        const rest = c.facts.filter(f => f !== speed)
        return (
          <article key={c.name} className={`card c${i + 1}`}>
            <h2>{c.name}</h2>
            <p className="medium">{c.medium}</p>
            {speed && (
              <div className="card-speed">
                <div className="card-n">{speed.value}<span className="card-u">{speed.unit}</span>{speed.est && <Est />}</div>
                <div className="fig-l">{speed.label}</div>
              </div>
            )}
            <p className="card-t">{c.t}</p>
            <dl className="card-facts">
              {rest.map(f => (
                <div key={f.label}><dt>{f.label}</dt><dd>{f.value}{f.unit && ` ${f.unit}`}{f.est && <Est />}</dd></div>
              ))}
            </dl>
          </article>
        )
      })}
    </>
  )
}

const CHART_W = 1000, CHART_H = 300
const TICKS = [0, 300, 600, 900, 1200]
const xOf = (rpm: number) => ((rpm - RPM_RANGE.min) / (RPM_RANGE.max - RPM_RANGE.min)) * 100

function ResonanceBody({ slide, deck }: { slide: Slide; deck: DeckState }) {
  const { rpm, setRpm } = deck
  const amp = unbalanceResponse(rpm)
  const level = Math.min(1, amp / N.peakFactor)
  const danger = rpm >= DANGER_BAND.from && rpm <= DANGER_BAND.to
  const path = curvePath(CHART_W, CHART_H)
  return (
    <>
      <Head slide={slide} />
      <ModelSlot />
      <div className={`live${danger ? ' danger' : ''}`} aria-live="polite">
        <div className="live-rpm"><span className="hero-n">{fmt(rpm)}</span><span className="hero-u">rpm</span></div>
        <div className="live-read">
          <div className="fig"><div className="fig-v">{fmt(rpm / 60, 1)}<span className="fig-u"> Hz</span></div><div className="fig-l">Forcing frequency</div></div>
          <div className="fig"><div className="fig-v">×{fmt(amp, 1)}</div><div className="fig-l">Relative vibration</div></div>
          <p className="live-state">{danger ? 'Inside the danger band' : rpm < DANGER_BAND.from ? 'Below the danger band' : 'Above the danger band'}</p>
        </div>
      </div>
      <div className="chart">
        <div className="plot">
          <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none" aria-hidden="true">
            <rect className="band" x={xOf(DANGER_BAND.from) * CHART_W / 100} y={0} width={(xOf(DANGER_BAND.to) - xOf(DANGER_BAND.from)) * CHART_W / 100} height={CHART_H} />
            <path className="curve" d={path} vectorEffect="non-scaling-stroke" />
            <line className="mark" x1={xOf(rpm) * CHART_W / 100} x2={xOf(rpm) * CHART_W / 100} y1={0} y2={CHART_H} vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="dot" style={{ left: `${xOf(rpm)}%`, top: `${(1 - level) * 100}%` }} />
          <span className="band-label" style={{ left: `${xOf(DANGER_BAND.from)}%`, width: `${xOf(DANGER_BAND.to) - xOf(DANGER_BAND.from)}%` }}>
            Danger band {fmt(DANGER_BAND.from)}–{fmt(DANGER_BAND.to)} rpm
          </span>
          <span className="axis-y">Vibration</span>
        </div>
        <input
          type="range" className="rpm" aria-label="Rotor speed in rpm"
          min={RPM_RANGE.min} max={RPM_RANGE.max} step={RPM_RANGE.step} value={rpm}
          aria-valuetext={`${fmt(rpm)} rpm`}
          onChange={e => setRpm(Number(e.target.value))}
        />
        <div className="ticks">{TICKS.map(t => <span key={t} style={{ left: `${xOf(t)}%` }}>{fmt(t)}</span>)}<span className="ticks-u">rpm</span></div>
      </div>
      <Figures facts={slide.facts ?? []} />
    </>
  )
}

function PhotosBody({ slide }: { slide: Slide }) {
  const { hero } = useContext(Def)
  return (
    <>
      <Head slide={slide} />
      <HeroFigure slide={slide} />
      <Figures facts={otherFacts(slide, hero)} />
      <div className="pics">
        {slide.photos?.map(p => (
          <figure key={p.key} className={`pic ${p.key}`}>
            <img src={PHOTOS[p.key].src} width={PHOTOS[p.key].w} height={PHOTOS[p.key].h} alt={PHOTOS[p.key].alt} />
            <figcaption>{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </>
  )
}

/** One turbine type: use cases and key numbers on the left, a full-height photo on the right. */
function TypeBody({ slide }: { slide: Slide }) {
  const { hero } = useContext(Def)
  const p = STOCK[slide.stock!]
  return (
    <>
      <Head slide={slide} />
      <section className="uses">
        <h2>Use cases</h2>
        <ul className="points">
          {slide.points?.map(pt => <li key={pt.h}><b>{pt.h}</b><span>{pt.t}</span></li>)}
        </ul>
      </section>
      <HeroFigure slide={slide} />
      <Figures facts={otherFacts(slide, hero)} />
      <figure className="type-pic">
        <img src={p.src} width={p.w} height={p.h} alt={p.alt} style={{ objectPosition: p.focus }} />
        <figcaption>{p.caption}<small>Photo: <a href={p.page} target="_blank" rel="noreferrer">{p.credit}</a>, Wikimedia Commons</small></figcaption>
      </figure>
    </>
  )
}

/** SolidWorks view triad: X red, Y green, Z blue. */
function Triad() {
  return (
    <svg className="sw-triad" viewBox="-34 -38 70 56" aria-hidden="true">
      <line x1="0" y1="0" x2="24" y2="11" stroke="#D0021B" /><text x="26" y="17" fill="#D0021B">X</text>
      <line x1="0" y1="0" x2="0" y2="-26" stroke="#1E9E3A" /><text x="-3.5" y="-29" fill="#1E9E3A">Y</text>
      <line x1="0" y1="0" x2="-22" y2="11" stroke="#1F4FD8" /><text x="-32" y="17" fill="#1F4FD8">Z</text>
    </svg>
  )
}

const SW_TABS = ['Assembly', 'Layout', 'Sketch', 'Markup', 'Evaluate', 'MBD', 'Render Tools']
const SW_REFS = ['Front Plane', 'Top Plane', 'Right Plane', 'Origin']

/** The model in a SolidWorks-style window: the design tree lists every component with its balloon number. */
function CadBody({ slide, deck }: { slide: Slide; deck: DeckState }) {
  return (
    <>
      <Head slide={slide} />
      <p className="cad-hint">Balloon numbers on the model match the design tree. Point at a component to find it; drag to turn the model, press E to explode it.</p>
      <div className="sw">
        <div className="sw-bar" aria-hidden="true">
          <b>SOLIDWORKS</b><span>Turbine assembly.SLDASM *</span><span className="sw-win">–&#8194;□&#8194;×</span>
        </div>
        <div className="sw-tabs" aria-hidden="true">{SW_TABS.map((t, i) => <span key={t} className={i === 0 ? 'on' : undefined}>{t}</span>)}</div>
        <div className="sw-main">
          <nav className="sw-tree" aria-label="Design tree">
            <div className="sw-root">Turbine assembly (Default)</div>
            <ul className="sw-refs" aria-hidden="true">{SW_REFS.map(r => <li key={r}>{r}</li>)}</ul>
            <ol className="sw-parts">
              {PART_LIST.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button" aria-pressed={deck.pinned === p.id}
                    onMouseEnter={() => deck.setHover(p.id)} onMouseLeave={() => deck.setHover(null)}
                    onFocus={() => deck.setHover(p.id)} onBlur={() => deck.setHover(null)}
                    onClick={() => deck.setPinned(x => (x === p.id ? null : p.id))}
                  >
                    <span className="sw-n">{i + 1}</span>
                    <span className="sw-name">{p.kind === 'static' && '(f) '}{p.label}&lt;1&gt;</span>
                    {p.count > 1 && <small>×{p.count}</small>}
                  </button>
                </li>
              ))}
            </ol>
            <div className="sw-root" aria-hidden="true">Mates</div>
          </nav>
          <div className="sw-view">
            <ModelSlot />
            <Triad />
            <span className="sw-viewname" aria-hidden="true">*Isometric</span>
          </div>
        </div>
        <div className="sw-status" aria-hidden="true"><span>SOLIDWORKS Premium</span><span>Under Defined</span><span>Editing Assembly</span><span>MMGS</span></div>
      </div>
    </>
  )
}

function VideoBody({ slide }: { slide: Slide }) {
  // mounted only while this slide is on screen: play on arrival, the element goes away when the slide changes
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    v?.play().catch(() => {})
    return () => v?.pause()
  }, [])
  return (
    <>
      <Head slide={slide} />
      <figure className="vid">
        <video ref={ref} src={VIDEO.src} width={VIDEO.w} height={VIDEO.h} muted loop playsInline controls preload="auto" aria-label={slide.lead} />
      </figure>
    </>
  )
}

function TitleBody({ slide }: { slide: Slide }) {
  const { meta } = useContext(Def)
  const words = slide.title.split(' ')
  return (
    <>
      <h1 className="giant">{words.map(w => <span key={w}>{w}</span>)}</h1>
      <p className="lead">{slide.lead}</p>
      <p className="byline">{meta.course}<br />{meta.university}</p>
    </>
  )
}

function EndBody({ slide }: { slide: Slide }) {
  const { meta } = useContext(Def)
  return (
    <>
      <h1 className="giant">{slide.title.split(' ').map(w => <span key={w}>{w}</span>)}</h1>
      <p className="ask">{slide.lead}</p>
      <p className="byline">{meta.title}<br />{meta.course}, {meta.university}</p>
    </>
  )
}

function KinematicBody({ slide }: { slide: Slide }) {
  // pointing at a link or joint in the lists lights it up in the diagram
  const [link, setLink] = useState<number | null>(null)
  const [joint, setJoint] = useState<string | null>(null)
  const links = slide.links ?? [], joints = slide.joints ?? []
  // Gruebler/Kutzbach, counted straight from the lists so the numbers always match the diagram
  const n = links.length
  const j1 = joints.filter(jt => jt.kind === 'pin').length
  const j2 = joints.length - j1
  const dof = 3 * (n - 1) - 2 * j1 - j2
  return (
    <>
      <Head slide={slide} />
      <div className="kin-lists">
        <section>
          <h2>Links</h2>
          <ol className="kin-links">
            {links.map(l => (
              <li key={l.n}>
                <button type="button" aria-pressed={link === l.n} onMouseEnter={() => setLink(l.n)} onMouseLeave={() => setLink(null)}
                  onFocus={() => setLink(l.n)} onBlur={() => setLink(null)}>
                  <span className="kin-n">{l.n}</span><span><b>{l.name}</b><small>{l.parts}</small></span>
                </button>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h2>Joints</h2>
          <ol className="kin-joints">
            {joints.map(jt => (
              <li key={jt.id}>
                <button type="button" aria-pressed={joint === jt.id} onMouseEnter={() => setJoint(jt.id)} onMouseLeave={() => setJoint(null)}
                  onFocus={() => setJoint(jt.id)} onBlur={() => setJoint(null)}>
                  <span className="kin-j">{jt.id}</span>
                  <span><b>{jt.kind === 'pin' ? 'Pin' : 'Gear mesh'}</b>, links {jt.links[0]}–{jt.links[1]}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>
      {slide.facts && (
        <section className="kin-ratio">
          <h2>Gear ratio</h2>
          <dl>
            {slide.facts.map(f => (
              <div key={f.label}><dt>{f.label}</dt><dd>{f.value}{f.unit && ` ${f.unit}`}{f.est && <Est />}</dd></div>
            ))}
          </dl>
        </section>
      )}
      {slide.sketch && (
        <figure className="kin-photo">
          <img src={SKETCHES[slide.sketch].src} width={SKETCHES[slide.sketch].w} height={SKETCHES[slide.sketch].h} alt={SKETCHES[slide.sketch].alt} />
          <figcaption>{SKETCHES[slide.sketch].caption}</figcaption>
        </figure>
      )}
      <figure className="kin-diagram">
        <KinematicDiagram joints={joints} link={link} joint={joint} />
      </figure>
      <div className="kin-count">
        {/* with a gear ratio block there is no room for the counts; the formula below still spells them out */}
        {!slide.facts && <Figures facts={[
          { label: 'Links, n', value: String(n) },
          { label: 'Pin joints, j₁', value: String(j1) },
          { label: 'Gear meshes, j₂', value: String(j2) },
        ]} />}
        <div className="kin-f">
          <div className="kin-formula">F = 3(n − 1) − 2j₁ − j₂ = 3({n} − 1) − 2·{j1} − {j2}</div>
          <div className="hero-v"><span className="hero-n">F = {dof}</span></div>
          <div className="fig-l">One input, the wind on the rotor, drives every link.</div>
        </div>
      </div>
    </>
  )
}

function Body({ slide, deck }: { slide: Slide; deck: DeckState }) {
  switch (slide.kind) {
    case 'title': return <TitleBody slide={slide} />
    case 'end': return <EndBody slide={slide} />
    case 'text': return <TextBody slide={slide} />
    case 'steps': return <StepsBody slide={slide} deck={deck} />
    case 'cards': return <CardsBody slide={slide} />
    case 'resonance': return <ResonanceBody slide={slide} deck={deck} />
    case 'kinematic': return <KinematicBody slide={slide} />
    case 'photos': return <PhotosBody slide={slide} />
    case 'video': return <VideoBody slide={slide} />
    case 'type': return <TypeBody slide={slide} />
    case 'cad': return <CadBody slide={slide} deck={deck} />
  }
}

function sectionVars(s: Section): Vars {
  return { '--field': s.field, '--ink': s.ink, '--ink2': s.ink2 }
}

function Overview({ deck }: { deck: DeckState }) {
  const { sections } = useContext(Def)
  const first = useRef<HTMLButtonElement>(null)
  useEffect(() => { first.current?.focus() }, [])
  return (
    <div className="overview" role="dialog" aria-label="All slides">
      <div className="ov-head">
        <h2>Slides</h2>
        <button type="button" className="btn" onClick={() => deck.setOverview(false)}>Close</button>
      </div>
      <ol className="ov-grid">
        {deck.slides.map((s, i) => (
          <li key={s.id}>
            <button
              type="button" ref={i === deck.idx ? first : undefined}
              className={`ov-tile${i === deck.idx ? ' on' : ''}`} style={sectionVars(sections[s.id])}
              aria-current={i === deck.idx ? 'page' : undefined}
              onClick={() => { deck.go(i); deck.setOverview(false) }}
            >
              <span className="ov-n">{i + 1}</span>
              <span className="ov-t">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function Poster({ def }: { def: DeckDef }) {
  const deck = useDeck(def.slides)
  const { slide, idx, total } = deck
  const section = def.sections[slide.id]
  const reduced = useReducedMotion()
  const hidden = slide.scene.hidden
  const [slot, setSlot] = useState<Box | null>(null)
  const reportSlot = useCallback((b: Box) => setSlot(s => (s && s.l === b.l && s.t === b.t && s.w === b.w && s.h === b.h ? s : b)), [])
  // title and end slides bleed the model off the edge; content slides put it in their model slot
  const bleed = def.crop[slide.id]
  const cropStyle: CSSProperties = bleed
    ? { left: `${bleed[0]}vw`, top: `${bleed[1]}vh`, width: `${bleed[2]}vw`, height: `${bleed[3]}vh` }
    : slot ? { left: slot.l, top: slot.t, width: slot.w, height: slot.h } : {}
  const hasEst = (slide.facts ?? []).some(f => f.est) || (slide.cards ?? []).some(c => c.facts.some(f => f.est))
  const state = reduced ? { ...deck.scene.state, orbit: false } : deck.scene.state

  // Enter/Space on a focused control should press it, not turn the page.
  const keepKeys = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement
    if ((e.key === 'Enter' || e.key === ' ') && el.closest('button, a, video, summary')) e.stopPropagation()
  }

  return (
    <Def.Provider value={def}>
    <SlotReport.Provider value={reportSlot}>
    <div className={`poster k-${slide.kind} s-${slide.id}${hidden ? ' flat' : ''}`} style={sectionVars(section)} onKeyDown={keepKeys}>
      <div className={`crop${hidden ? ' off' : ''}`} style={cropStyle} aria-hidden={hidden}>
        <Scene {...deck.scene} state={state} theme={section.theme} layoutShift={0} layoutShiftY={0} fit={!bleed} />
      </div>

      <div className="meta">
        <span className="m-course">{def.meta.course}<br />{def.meta.university}</span>
        <span className="m-section">{section.no}<br />{section.name}</span>
        <span className="m-deck">{def.meta.title}<br />{def.meta.subtitle}</span>
      </div>

      <main className="body" key={slide.id}>
        <Body slide={slide} deck={deck} />
      </main>

      <footer className="foot">
        <p className="est-note">{hasEst ? EST_NOTE : ''}</p>
        {deck.hud && (
          <nav className="hud" aria-label="Presentation controls">
            <div className="progress" aria-hidden="true">
              {deck.slides.map((s, i) => <i key={s.id} className={i <= idx ? 'done' : ''} />)}
            </div>
            <span className="count">{idx + 1} / {total}</span>
            <label className="explode">
              <span>Explode</span>
              <input type="range" min={0} max={1} step={0.01} value={deck.explode} onChange={e => deck.setExplode(Number(e.target.value))} />
            </label>
            <button type="button" className="btn" aria-pressed={deck.notes} onClick={() => deck.setNotes(v => !v)}>Notes</button>
            <button type="button" className="btn" aria-pressed={deck.overview} onClick={() => deck.setOverview(v => !v)}>Slides</button>
          </nav>
        )}
      </footer>

      {deck.notes && (
        <aside className="notes" aria-label="Speaker notes">
          <div className="notes-head">
            <h2>Notes, slide {idx + 1}</h2>
            <button type="button" className="btn" onClick={() => deck.setNotes(false)}>Close</button>
          </div>
          <p>{slide.notes}</p>
        </aside>
      )}
      {deck.overview && <Overview deck={deck} />}
    </div>
    </SlotReport.Provider>
    </Def.Provider>
  )
}
