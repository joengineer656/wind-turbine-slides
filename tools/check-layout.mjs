// Layout check for the built deck: opens every slide at common projector/laptop sizes and reports
// text that overlaps other text or the 3D model, text cut off by the screen edge, and a missing model.
// Checks both decks, turbine-slides.html and turbine-slides-v2.html.
// Usage: npm run build && node tools/check-layout.mjs   (CHROME=/path/to/browser to pick the browser)
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import puppeteer from 'puppeteer-core'

const SIZES = [[1366, 768], [1920, 1080], [1280, 800]]
const decks = ['turbine-slides.html', 'turbine-slides-v2.html'].map(f => fileURLToPath(new URL('../' + f, import.meta.url)))
const browserPath = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/brave',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && existsSync(p))
for (const d of decks) if (!existsSync(d)) { console.error(`${d} not found: run npm run build first`); process.exit(2) }
if (!browserPath) { console.error('No Chrome/Chromium/Brave/Edge found: set CHROME=/path/to/browser'); process.exit(2) }

// runs inside the page; returns a list of problems on the current slide
function inspect() {
  const TEXT = '.meta > *, .head h1, .head .lead, .points li, .steps li, .hero, .fig, .card, .live-rpm, .live-read, .chart, .pic, .vid, .giant, .ask, .byline, .est-note, .hud, .callout, .kin-lists section, .kin-diagram, .kin-f, .kin-ratio, .kin-photo, .uses, .type-pic, .cad-hint, .sw-tree, .balloon, .air'
  const vw = innerWidth, vh = innerHeight
  const name = el => el.className && typeof el.className === 'string' ? `${el.tagName.toLowerCase()}.${el.className.split(' ')[0]}` : el.tagName.toLowerCase()
  const label = el => `${name(el)} "${(el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 32)}"`
  const area = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  const els = [...document.querySelectorAll(TEXT)].filter(el => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0'
  })
  const problems = []
  for (const el of els) {
    const r = el.getBoundingClientRect()
    if (r.left < -1 || r.top < -1 || r.right > vw + 1 || r.bottom > vh + 1) problems.push(`off screen: ${label(el)}`)
  }
  // the giant title words are meant to sit under the model on the title and end posters
  const overlapOk = (a, b) => a.contains(b) || b.contains(a) || a.matches('.giant') || b.matches('.giant')
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], b = els[j]
    if (overlapOk(a, b)) continue
    if (area(a.getBoundingClientRect(), b.getBoundingClientRect()) > 16) problems.push(`overlap: ${label(a)} / ${label(b)}`)
  }
  const crop = document.querySelector('.crop')
  const kind = [...document.querySelector('.poster').classList].find(c => c.startsWith('k-'))
  const hidden = crop.classList.contains('off')
  if (!hidden) {
    const c = crop.getBoundingClientRect()
    if (document.querySelector('.scene-error')) problems.push(`3D model failed: ${document.querySelector('.scene-error').textContent}`)
    // the chart is the main visual on the resonance slide, so its model may be smaller
    const minShare = kind === 'k-resonance' ? 0.1 : 0.12
    if (c.width * c.height < vw * vh * minShare) problems.push(`model area too small: ${Math.round(c.width)}×${Math.round(c.height)}`)
    if (kind !== 'k-title' && kind !== 'k-end') {
      for (const el of els) {
        if (el.matches('.callout, .balloon, .air, .meta > *, .hud, .est-note')) continue
        if (area(c, el.getBoundingClientRect()) > 16) problems.push(`model covers text: ${label(el)}`)
      }
      for (const el of document.querySelectorAll('.callout, .balloon, .air')) {
        const r = el.getBoundingClientRect()
        if (r.left < c.left - 2 || r.right > c.right + 2 || r.top < c.top - 2 || r.bottom > c.bottom + 2) problems.push(`label outside the model area: ${label(el)}`)
      }
    }
  }
  return problems
}

const browser = await puppeteer.launch({ executablePath: browserPath, headless: true, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
const page = await browser.newPage()
const errors = []
page.on('pageerror', e => errors.push(e.message))
let total = 0
for (const deck of decks) for (const [w, h] of SIZES) {
  await page.setViewport({ width: w, height: h })
  await page.goto(pathToFileURL(deck).href + '#1')
  await page.waitForSelector('.poster')
  const count = await page.evaluate(() => document.querySelectorAll('.progress i').length)
  const name = deck.split(/[\\/]/).pop()
  for (let s = 1; s <= count; s++) {
    await page.evaluate(n => { location.hash = '#' + n }, s)
    await new Promise(r => setTimeout(r, 1800))   // camera move and labels settle
    const title = await page.evaluate(() => document.querySelector('.body h1')?.textContent ?? '')
    const problems = await page.evaluate(inspect)
    for (const p of problems) console.log(`${name} ${w}×${h}  slide ${s} (${title}): ${p}`)
    total += problems.length
  }
}
for (const e of errors) console.log(`page error: ${e}`)
await browser.close()
console.log(total + errors.length ? `\n${total + errors.length} problem(s)` : 'Layout OK: no overlaps, cut-off text or missing model')
process.exit(total + errors.length ? 1 : 0)
