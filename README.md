# Turbine slides

Two interactive slide decks for a Machine Components presentation at BAU University, in the same Swiss-poster style.

- **`turbine-slides.html`** (16 slides) is built around the real CAD model of our turbine: it turns, explodes part by part, shakes on the resonance slides, and shows the air zigzagging through the blade rows in a side view.
- **`turbine-slides-v2.html`** (13 slides) starts with turbines in general and the steam, water and wind types with photos and use cases. Then it shows our turbine in a SolidWorks-style window, with every component numbered and named and the airflow through it, followed by the kinematic diagram and gear ratio, resonance, how vibration breaks the base, how to protect it, and photos and video of our turbine. The 3D model appears only on the SolidWorks slide.

## Using it
| Key | Does |
|---|---|
| `←` `→` / `Space` | previous / next slide |
| `↑` `↓` | change the rotor speed on the resonance slide |
| `E` | explode or reassemble the model |
| `F` | fullscreen |
| `N` | speaker notes |
| `O` | slide overview |
| `H` | hide the controls |

Drag to orbit and scroll to zoom. On the SolidWorks slide, point at a component in the design tree to light it up on the model.

## Develop
```
npm install
npm run dev      # http://localhost:5173 (first deck), http://localhost:5173/v2.html (second deck)
npm run check    # type-check
npm run check:layout   # open every slide of both decks at 1366×768, 1920×1080 and 1280×800 in Chrome/Brave/Edge; report overlapping or cut-off text and a missing model
npm run build    # turbine-slides.html and turbine-slides-v2.html in this folder, each one offline file
```

- `src/content/`: slide text (`slides.ts` for the first deck, `slides-v2.ts` for the second), numbers and media.
- `src/core/`: navigation, keyboard, resonance slider state.
- `src/scene/`: the three.js model, airflow and section view.
- `src/deck/`: the poster layout and colours (`look.ts`, `look-v2.ts`).

Numbers marked "est." are estimates for teaching; the turbine was not tested on a rig. Sizes, blade counts and gear radii come from the CAD model.

The steam, water and wind turbine photos in the second deck come from Wikimedia Commons; each slide credits its author and licence.

The 3D model in `src/assets/turbine.glb` was converted from a SolidWorks STEP export by `tools/step-to-glb.mjs`, which groups the CAD bodies into the components listed in `tools/parts.mjs`. The original CAD files are not part of this repository.
