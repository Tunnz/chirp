# Chirp

Astronomy from zero, as a playground. A short scrolling story, then forty-three toys with sliders on five walls: black holes, planets, telescopes, galaxies and detectors. Every toy has challenges with hints, a plain explanation, and the physics behind a "Go deeper" button. Many come with an experiment you can do at home.

Live at https://tunnz.github.io/chirp/

It's plain HTML, CSS and JavaScript. No build step, no libraries, no tracking. Open `index.html` through any web server, for example `python3 -m http.server`.

## Files

`kit.js` holds the shared parts: storage, number words, drawing helpers, and `run()`, which turns a chapter object into a page. `plain.js` has the simple explanations, hints, home experiments and the word list. `zero.js` is the scrolling story. `app.js` builds the home page and moves between pages.

The toys live here:

- Black holes: `light.js`, `motion.js`, `holes.js`, `waves.js`, `story.js`
- Detectors: `detect.js`, `quiet.js`, `catch.js`, with real data in `data.js`
- Planets: `planets.js`
- Telescopes: `scopes.js`
- Galaxies: `cosmos.js`

To add a toy, copy a small `chapter({...})`, give it a new `id`, add that id to `ORDER` in `app.js`, and write its plain explanation in `plain.js`.

When you upload a change, raise the `?v=` number on every file in `index.html`. That makes browsers fetch the new files instead of mixing them with saved old ones.

## Data

The recording in `data.js` is four seconds of LIGO data around GW150914, from the [Gravitational Wave Open Science Center](https://gwosc.org) (CC BY 4.0), resampled to 1024 Hz. The land map comes from [Natural Earth](https://www.naturalearthdata.com) (public domain). All other sources are listed at the bottom of the home page.
