# Penguin Portfolio

Procedural Three.js portfolio: slide a penguin across the ice to explore project islands. No 3D assets.

## Run locally
ES modules need a server (not `file://`):

    npx serve .          # or: python3 -m http.server 8000

## Add projects
Edit `projects.js`. Each entry becomes an island on the map:

    { id, title, color: 0x4fd0ff, theme: 'physics', tags: [], overview: '', images: ['img/a.png'], links: { live, github } }

- An empty array shows only the Welcome igloo.
- Images can be normal URLs or relative paths (e.g. an `img/` folder).
- `theme` is optional ('physics' and 'fusion' exist). Without it you get the glowing arch. Add new themes to the `THEMES` object in `main.js`.

## Controls
WASD / arrows, or click / tap (hold to steer). The Projects menu teleports to any island. Esc closes the menu.

## Notes
- Day/night cycle length: the `110` (seconds) inside `atmos()` in `main.js`. The aurora only shows at night.
- Three.js is pinned to r147 (classic build, loaded from jsDelivr). To go offline, download `three.min.js` into the folder and point the `<script>` tag at it.
- Deploy as static files: GitHub Pages, Netlify, Cloudflare Pages.
- Sound is synthesized with Web Audio; the mute choice is saved in localStorage.
