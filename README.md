# Chirp

Twenty-six physics toys with sliders, on two walls of posters.

**Black holes.** Merge two holes and hear the chirp, bend light with an Einstein lens, throw planets into orbit, slow down time, get spaghettified, and more. One mode follows Theory Problem 1 (GW150914) from IPhO 2018.

**Detectors.** How LIGO, Virgo and KAGRA measure a change smaller than a proton: split a laser, trap it between mirrors, pump out the air, hang the mirrors, freeze them, squeeze the light. Then dig the first wave out of the real recording and find where it came from.

Plain HTML, CSS and JavaScript. No build step.

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | What is in it |
|---|---|
| `index.html`, `style.css`, `app.js` | the two walls of posters and page switching |
| `kit.js` | shared sliders, charts and drawing |
| `waves.js` | Crash: inspiral, merger, ringdown, signal matching, IPhO mode |
| `light.js` | Einstein's lens, What it looks like |
| `motion.js` | Orbits, Spin |
| `holes.js` | Squeeze, Sizes, Slow time, Spaghetti, Evaporate |
| `story.js` | History, Guess |
| `detect.js` | Split light, Stretch, Tiny, Bounce, Nothing |
| `quiet.js` | Hold still, Cold, Grainy light, Build one |
| `catch.js` | Dig it out, Where, Wave or raven, Gold, Bigger ears |
| `data.js` | the GW150914 recording and a map of the land |

Each poster says what is simplified. Sources are listed at the bottom of the wall.

## Data

The recording in `data.js` is four seconds of LIGO data around GW150914, from the [Gravitational Wave Open Science Center](https://gwosc.org) (CC BY 4.0), resampled to 1024 Hz. The land map comes from [Natural Earth](https://www.naturalearthdata.com) (public domain).
