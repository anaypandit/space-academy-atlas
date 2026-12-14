# Space Academy Atlas

Explore U.S. Space Academy proposals in a satellite map with 3D campus studies. Select a marker or search for a site to see its proposal, references and images.

[Open the live atlas](https://anaypandit.github.io/space-academy-atlas/) · [Houston](https://anaypandit.github.io/space-academy-atlas/#tx) · [Merritt Island](https://anaypandit.github.io/space-academy-atlas/#fl) · [Pittsburgh](https://anaypandit.github.io/space-academy-atlas/#pittsburgh)

## Run locally

The deployable website lives in `dist/`. It works without a build step or an API key. From the repository root, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [localhost](http://127.0.0.1:8000/) in a browser with WebGL 2. The satellite and street layers require internet access. The project includes a local USGS aerial image at each site.

## Explore a campus

| Action | Controls |
| --- | --- |
| Pan and zoom | Drag, scroll, pinch, double-click or use the arrow and zoom keys |
| Rotate and tilt | Command-drag on Mac or Ctrl-drag on Windows to pivot around a building or ground point. Right-drag and Shift with arrow keys also work |
| Move closer | Command-click or Ctrl-click on a location. Use the same shortcut on a site to open its close-up |
| Reorient | Drag the compass to turn, hover for quarter turns or click the needle to reset north and tilt |
| Lighting | Select the sun icon to switch between daylight and golden hour. The water reflects the architecture at close range |
| Compare | Switch between Before and Proposal without changing the viewpoint |
| Frame a site | Press C for a close-up or the full campus. Orbit circles the current center |
| Search or find shortcuts | Press / for search or ? for the shortcut guide |

## What the map shows

The December 13, 2026 collection covers 41 sites in 17 states, including alternatives, supporting sites and a private Nevada concept. Eleven studies interpret publicly available architectural renderings. Thirty others show illustrative campus layouts or reuse of existing structures. All heights, dimensions and placement are estimates. Some markers identify a general area. Each site includes location notes and source links. The Before layer shows available imagery, which varies in capture date.

The map uses MapLibre GL JS, Three.js and Inter. Vendor license files accompany those assets. The About panel credits Esri and imagery contributors, USGS, OpenStreetMap, Natural Earth and Poly Haven. Source galleries retain their own credits and links. Check the original sources before redistributing third-party materials.

## Project files

- `dist/data.json` and `dist/description.js` contain site metadata, descriptions, source URLs and gallery records.
- `dist/models.js` builds geometry in local meters. `dist/materials.js` handles surface textures, shadows, reflections and foliage.
- `dist/app.js` manages map layers, camera presets and selection. `dist/gestures.js` provides modifier-key gestures and compass controls.
- `dist/index.html` and `dist/atlas.css` provide the responsive interface.

Run the data, geometry, camera and gesture checks from the repository root using Node.js 22.12 or later.

```sh
node tests/atlas.mjs
node tests/gestures.mjs
```

## GitHub Pages

The public site is served from the root of the `gh-pages` branch. Its files mirror the contents of `dist/` on `main`, with `.nojekyll` to keep static assets unchanged. To publish an update, sync the contents of `dist/` to the root of `gh-pages` and retain `.nojekyll`.
