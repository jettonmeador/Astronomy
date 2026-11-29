# SkyLens AR

Point your phone at the sky and see what's there, day or night: planets, the Sun and Moon, thousands of stars,
constellations, galaxies and nebulae, and live satellites like the ISS, drawn as a 3D augmented-reality overlay on
your camera view.

**Open it on your phone:** https://jettonmeador.github.io/astronomy/
(then use Share → *Add to Home Screen* to install it like an app).

## What it does

- **AR sky view** with your rear camera, driven by the compass and gyroscope.
- **Overlay switch: Off / Lite / 3D.** Off shows only the camera (tapping still identifies things), Lite draws simple
  dots and labels, 3D adds lit planet globes with correct phases and pole tilt, Saturn's rings, a glowing Sun,
  twinkling stars, satellite trails, deep-sky objects and the ecliptic.
- **Tap anything** to learn what it is: distance, brightness, whether you can see it right now and why, rise and set
  times, and fun facts. Tap empty sky to learn which constellation you're pointing at.
- **Search** for any planet, star, constellation, Messier object or satellite; an arrow and live "turn left 40°, tilt
  up 15°" hints lead you to it, with a buzz when it's centered.
- **Photos**: the shutter saves an annotated picture. Things you can really see in the shot are circled with info
  callouts; everything else is drawn in 3D. Share or save it.
- **Align** (🎯): phone compasses are often 5–20° off. Center the Moon, a planet or a bright star and tap Lock, or
  nudge by hand. Magnetic declination is corrected automatically (NOAA WMM2025).
- **Time travel** (tap the clock): scrub ±24 h, jump days or weeks, or run a time-lapse.
- Settings for layers, sky darkness (city/suburbs/dark), camera field of view, manual location and a red
  night-vision mode. Works offline after the first visit.

## Accuracy

| What | Source | Accuracy |
|---|---|---|
| Sun, Moon, planets | astronomy-engine (VSOP87 / ELP), topocentric with refraction | ~1 arcminute |
| 8,920 stars to mag 6.5 | HYG v4.1, with proper motion, precession, nutation, refraction | 0.35′ worst vs. reference (`npm test`) |
| Satellites | CelesTrak elements, SGP4 (satellite.js), refreshed every 2 h | ~km level for fresh elements |
| Compass | device sensors + WMM2025 declination + one-tap alignment | limited by the phone's sensors |

What you see on screen is only as good as the phone's compass; use 🎯 Align once per session for best results.

## Development

```sh
npm install
npm run dev        # local dev server (use https or localhost for camera/sensors)
npm test           # accuracy checks
npm run build      # static build in dist/
node scripts/build-data.mjs <rawDir>   # rebuild catalogs from HYG + d3-celestial sources
```

Deploys automatically to GitHub Pages from `main` via `.github/workflows/deploy.yml`, which also refreshes a
satellite-element snapshot every 6 hours (used if CelesTrak can't be reached live) and fetches optional planet
textures.

## Credits

HYG Database (astronexus, CC BY-SA 4.0) · d3-celestial constellation data (Olaf Frohn, BSD-3) · astronomy-engine
(Don Cross, MIT) · satellite.js (MIT) · three.js (MIT) · geomagnetism / NOAA WMM · CelesTrak (Dr. T.S. Kelso) ·
Solar System Scope textures (CC BY 4.0).
