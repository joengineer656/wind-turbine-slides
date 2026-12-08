// Photos and video of the real model, and stock photos of each turbine type; inlined into the single-file build.
import front from '../assets/media/front.jpg?inline'
import side from '../assets/media/side.jpg?inline'
import inside from '../assets/media/inside.jpg?inline'
import walkthrough from '../assets/media/walkthrough.mp4?inline'
import steam from '../assets/media/steam.jpg?inline'
import water from '../assets/media/water.jpg?inline'
import wind from '../assets/media/wind.jpg?inline'
import gears from '../assets/media/gears.jpg?inline'
import type { Photo, SketchKey, StockKey } from './slides'

/** Photo sources by key, with pixel size for layout. */
export const PHOTOS: Record<Photo['key'], { src: string; w: number; h: number; alt: string }> = {
  front: { src: front, w: 1600, h: 1200, alt: 'The turbine from the front: grey duct ring around 22 metal blades and a black nose cone, on a white pedestal' },
  side: { src: side, w: 1600, h: 1200, alt: 'The turbine on its white pedestal mounts next to the red DC motor box and a tray of bolts' },
  inside: { src: inside, w: 900, h: 1200, alt: 'The casing opened: two grey blade rings with metal blades, the steel shaft and black printed gears behind them' },
}

/** Landscape clip, 854 × 480, 16 s, no sound. */
export const VIDEO = { src: walkthrough, w: 854, h: 480 }

export interface Stock { src: string; w: number; h: number; alt: string; caption: string; credit: string; page: string; focus: string }

/** Wikimedia Commons photos; the credit line is required by their licences. `focus` is the CSS object-position for cropping. */
export const STOCK: Record<StockKey, Stock> = {
  steam: {
    src: steam, w: 1000, h: 1195, focus: '50% 60%',
    alt: 'Workers assembling a large steam turbine: the open rotor with many rows of blades getting longer toward the low-pressure end',
    caption: 'Steam turbine rotor during assembly at Siemens',
    credit: 'Siemens Pressebild, CC BY-SA 3.0',
    page: 'https://commons.wikimedia.org/wiki/File:Dampfturbine_Montage01.jpg',
  },
  water: {
    src: water, w: 1200, h: 900, focus: '45% 50%',
    alt: 'A large grey Francis turbine runner with curved blades, displayed outdoors next to a river',
    caption: 'Francis runner from the Imatrankoski hydropower plant, Finland',
    credit: 'SeppVei, public domain',
    page: 'https://commons.wikimedia.org/wiki/File:Imatrankoski_Francis-turbine_runner.JPG',
  },
  wind: {
    src: wind, w: 906, h: 1400, focus: '40% 30%',
    alt: 'Offshore wind turbines standing in the sea under a blue sky, three blades each',
    caption: 'Offshore wind turbines at Thornton Bank, Belgium',
    credit: 'Hans Hillewaert, CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Windmills_D1-D4_(Thornton_Bank).jpg',
  },
}

/** Our own annotated CAD views. */
export const SKETCHES: Record<SketchKey, { src: string; w: number; h: number; alt: string; caption: string }> = {
  gears: {
    src: gears, w: 611, h: 570,
    alt: 'SolidWorks view of our gear train, marked by hand: the top gear is the driver, the large middle gear the coupler, the small pinion the follower; the gear shafts and the black stand are the frame, the red dots are the joints',
    caption: 'Our gear train in SolidWorks: driver, coupler, follower and frame',
  },
}
