# Chirp

Twelve black hole toys with sliders: merge two holes and hear the chirp, bend light with an Einstein lens, throw planets into orbit, slow down time, get spaghettified, and more. One mode follows Theory Problem 1 (GW150914) from IPhO 2018.

Plain HTML, CSS and JavaScript. No build step.

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | What is in it |
|---|---|
| `index.html`, `style.css`, `app.js` | the wall of posters and page switching |
| `kit.js` | shared sliders, charts and drawing |
| `waves.js` | Crash: inspiral, merger, ringdown, signal matching, IPhO mode |
| `light.js` | Einstein's lens, What it looks like |
| `motion.js` | Orbits, Spin |
| `holes.js` | Squeeze, Sizes, Slow time, Spaghetti, Evaporate |
| `story.js` | History, Guess |

Each poster says what is simplified. Sources are listed at the bottom of the wall.
