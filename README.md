# Space Academy Atlas

[**Explore the live map**](https://anaypandit.github.io/space-academy-atlas/) · [Walk through Mesa](https://anaypandit.github.io/space-academy-atlas/#mesa/view/1) · [Visit Kennedy Space Center](https://anaypandit.github.io/space-academy-atlas/#fl/view/2) · [See Houston](https://anaypandit.github.io/space-academy-atlas/#tx/view/1)

Explore **41 locations in 17 states** proposed for a U.S. Space Academy. Choose a campus, switch between aerial photography and an estimated 3D design, then inspect the proposal artwork alongside the model.

[![The model of Mesa’s entrance, with copper roofs, two flags and an observation tower](docs/mesa.jpg)](https://anaypandit.github.io/space-academy-atlas/#mesa/view/1)

*The Mesa approach, rendered in the browser. All screenshots here show the interactive 3D scenes.*

## Explore a campus

1. Search by city, state or site, or select a marker. **Renderings** filters for sites with published architectural imagery. Bookmarks stay in this browser.
2. Choose **Before** or **Proposal** to keep the same map angle while changing the overlay. Use **Close-up** to inspect the buildings or **Orbit** to circle the site.
3. Open **3D tour** to explore 119 exterior viewpoints across the atlas. Where a matching image exists, **Compare** gives you a draggable divider between the proposal image and the model.
4. Open the gallery to inspect a drawing at its available resolution. Zoom around the cursor, drag to pan, or open the full image in a separate tab. The source credit links to the original publication.

| [The reflecting pool in Florida](https://anaypandit.github.io/space-academy-atlas/#fl/view/2) | [Mesa’s copper dome at dusk](https://anaypandit.github.io/space-academy-atlas/#mesa/view/3) |
| --- | --- |
| ![The Florida mall and water garden](docs/kennedy.jpg) | ![Glass entrance between copper shells](docs/dome.jpg) |

## Controls

| View | Action | Mouse, touch or keyboard |
| --- | --- | --- |
| Map | Pan and zoom | Drag, scroll, pinch or use the arrow and plus/minus keys |
| Map | Rotate and tilt about a point | Hold **⌘** on Mac or **Ctrl** on Windows and drag, or right-drag. Shift + arrows works from the keyboard. |
| Map | Zoom to a point | **⌘** or **Ctrl** + click |
| Map | Search, close-up, tour, help | **/**, **C**, **V**, **?** |
| Tour | Look and move | Drag or use arrows to look, **W A S D** to move, **Q / E** for elevation, **Shift** for speed |
| Tour | Change viewpoint | **[** and **]**, or select a named stop |
| Tour | Lighting, comparison, reset | **G**, **X**, **R** |
| Gallery | Previous and next | Swipe or use **← / →** |
| Gallery | Zoom and fit | Click, double-tap, pinch, scroll or use **+ / −**. Press **0** to fit. |
| Any | Close the current view | **Esc** |

Share a campus or tour stop by copying the browser URL. For example, [the stadium ceremony](https://anaypandit.github.io/space-academy-atlas/#fl/view/3) opens directly at the third Florida viewpoint.

## What the models represent

The atlas covers state submissions, alternative sites, supporting campuses, supplemental land and one independent Nevada proposal. The source list reflects materials gathered through December 13, 2026.

- **11 architectural studies** use published renderings as visual references. Footprints, dimensions, heights and camera positions are estimates.
- **30 illustrative models** show possible layouts or reuse of existing facilities where architectural evidence is limited. Some markers represent a wider area. Each site panel explains the location choice and links to its source.
- **130 gallery entries** cover 129 distinct proposal images, plus a separate USGS aerial for each site. The viewer loads a preview, then the largest available local copy. Some original figures are small, so the gallery shows their pixel dimensions and avoids enlarging them until you zoom.

This independent visualization does not establish final designs, parcel boundaries, site selection or agency endorsement. Aerial imagery can predate a proposal. Landscaping, people, vehicles, lighting and reflections are illustrative.

## Run locally

The static site lives in `dist/`. Serve it over HTTP from the repository root. No build step or API key is required.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [localhost:8000](http://127.0.0.1:8000/) in a browser with WebGL 2 enabled. Internet access is needed for the national basemaps. The site-level aerials, elevation grids, source images and renderer are bundled.

### Tests

Use Node.js 22.12 or newer from the repository root. The tests use built-in modules.

```sh
node tests/atlas.mjs
node tests/gestures.mjs
node tests/scenes.mjs
```

The checks cover location records, camera framing, gesture anchors and cancellation, geometry, instanced assets, water elevations, terrain grids and image dimensions. For a visual check, orbit a reflecting pool, toggle the proposal, enter a tour, compare a matching photo and return to the same map.

### Site structure

| Files in `dist/` | Purpose |
| --- | --- |
| `data.json`, `description.js` | Proposal records, coordinates, sources, image credits and location notes |
| `app.js`, `gestures.js` | MapLibre layers, search, bookmarks, history, compass and camera interaction |
| `models.js`, `materials.js`, `scenery.js` | Site-specific geometry in local meters, Three.js shaders, shadows, terrain and reflected views |
| `viewpoints.js`, `visit.js`, `movement.js` | Exterior camera positions, comparison, movement and collision checks |
| `gallery.js`, `media/`, `plates/` | Responsive viewer, small previews and full-size images |
| `terrain/`, `region/`, `materials/` | Local aerials, regional imagery, elevation and surface textures |

GitHub Pages serves the root of the `gh-pages` branch. Publish the contents of `dist/` there and retain `.nojekyll`. The source, screenshots and tests live on `main`.

## Sources and credits

Proposal artwork belongs to its credited creators. The gallery and [site records](dist/data.json) link to the respective publications. Imagery is provided by [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) and contributors, [USGS National Map](https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer) and [USGS 3DEP](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer). Street data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Boundaries from [Natural Earth](https://www.naturalearthdata.com/).

Surface and sky textures from [Poly Haven](https://polyhaven.com/), including [Kloppenheim 05](https://polyhaven.com/a/kloppenheim_05_puresky) and [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06_puresky). People and planting use generated textures. Bundled software includes [MapLibre GL JS](dist/maplibre-license.txt), [Three.js](dist/three-license.txt) and [Inter](dist/inter-license.txt).
