# Space Academy Atlas

Space Academy Atlas is an interactive 3D map of proposed U.S. Space Academy campuses. It brings together state proposals, architectural drawings and aerial imagery so you can see where each campus would sit and explore it from the ground.

**[Open the atlas](https://anaypandit.github.io/space-academy-atlas/)** · [Tour guide](docs/guide.md) · [Model sources and accuracy](docs/geometry.md)

[![Aerial view of the Houston campus model showing the entrance arches, canal and circular laboratories](docs/houston.jpg)](https://anaypandit.github.io/space-academy-atlas/#tx)

## Explore the proposals

The map covers **40 locations across 17 states**, including proposed campuses, alternative sites and supporting facilities. Select a pin or search for a city to see the site, its proposal and the sources behind it.

- **See the setting.** Switch between aerial imagery and the 3D model to see how a proposal fits into the surrounding landscape.
- **Tour the campus.** Start above the site, move down to street level or step inside one of 38 modeled interiors, from classrooms to robotics labs.
- **Compare the designs.** Drag a divider across a matching view to compare the model with the original artwork. Save favorite locations or share a link to a specific view.

| Mesa, Arizona | Merritt Island, Florida | Pittsburgh, Pennsylvania |
| :---: | :---: | :---: |
| [![Campus entrance framed by copper roofs in Mesa](docs/mesa.jpg)](https://anaypandit.github.io/space-academy-atlas/#mesa/view/1) | [![Reflecting pool at sunset on the Kennedy Space Center campus](docs/kennedy.jpg)](https://anaypandit.github.io/space-academy-atlas/#fl/view/2) | [![Chapel walk beneath the skytram in Pittsburgh](docs/pittsburgh.jpg)](https://anaypandit.github.io/space-academy-atlas/#pittsburgh/view/1) |

## How it works

[MapLibre GL JS](https://maplibre.org/) powers the national map. [Three.js](https://threejs.org/) renders the buildings, terrain and interiors in the browser. Each location combines aerial imagery and elevation data with a model built from the available plans, renderings and photographs.

The atlas is an independent visualization of state-backed proposals. **13 locations** have published architectural imagery to guide the models. The other **27 locations** use illustrative layouts or show how existing facilities could be reused. Heights, hidden surfaces and room depths are estimates. The [geometry guide](docs/geometry.md) explains what the sources support at each location.

## Run locally

The static site lives in `dist/`. Serve it over HTTP from the repository root. No build step or API key is required.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [localhost:8000](http://127.0.0.1:8000/) in a browser with WebGL 2 enabled for the full 3D tour. Without WebGL, the atlas keeps the national map, searchable list, bookmarks, room images, gallery and source links available. Internet access is needed for the national basemaps. The site-level aerials, elevation grids, source images and renderer are bundled.

## Project reference

<details>
<summary>Development, tests and repository structure</summary>

### Room catalog, overhead views and tests

Use Node.js 22.12 or newer from the repository root. After adding a room or changing its camera, title or image reference in `dist/interiors/`, run `node scripts/build-rooms.mjs` to regenerate `dist/rooms.js`. After changing exterior geometry, run `node scripts/build-overviews.mjs` to update the overhead framing in `dist/overviews.js`. Both scripts accept `--check` to verify the generated files without writing to disk.

```sh
node scripts/build-rooms.mjs --check
node scripts/build-overviews.mjs --check
node tests/atlas.mjs
node tests/alignment.mjs
node tests/houston.mjs
node tests/routing.mjs
node tests/gestures.mjs
node tests/scenes.mjs
node tests/interiors.mjs
node tests/navigation.mjs
node tests/terrain.mjs
node tests/depth.mjs
node tests/clearance.mjs --shrubs --strict
```

These checks cover proposal records, image credits, Houston drawing links, camera framing, gestures, geometry, water elevations and image dimensions. The interior suite checks room registration, display textures, camera clearance and movement. The terrain suite checks elevation grids and coastal corrections. The depth suite tests camera projections at three screen sizes. The clearance suite checks planting against the completed models. It flags major collisions and lists possible shoreline conflicts for review, including intentional reeds. For a visual check, open an airfield drawing, compare its 3D view, then try the same controls in Mesa’s lunar robotics lab.

### Site structure

| Files in `dist/` | Purpose |
| --- | --- |
| `data.json`, `description.js` | Proposal records, coordinates, sources, image credits and location notes |
| `index.html`, `atlas.css`, `app.js`, `gestures.js` | MapLibre layers, responsive site panel, search, bookmarks, history and camera interaction |
| `flat.js`, `flat.css` | National overview and image viewer for browsers without WebGL |
| `models.js`, `materials.js`, `scenery.js`, `planting.js` | Site-specific geometry in local meters, Three.js shaders, shadows, terrain, planting clearance and reflected views |
| `airfield.js`, `airfield-*.js` | Ellington terminal, apron, aircraft, gardens, parking and surrounding facilities |
| `houston-*.js`, `tempe.js` | Johnson Space Center campus and Tempe’s Horizon Bay complex |
| `viewpoints.js`, `coverage.js`, `overviews.js` | Tour stops, drawing matches and overhead framing for every site |
| `visit.js`, `movement.js` | Tour controls, comparison, movement and collision checks |
| `rooms.js`, `interiors/`, `room-renderer.js` | Room catalog, geometry loaded on demand, lighting and display textures |
| `gallery.js`, `media/`, `plates/` | Responsive viewer, small previews and full-size images |
| `terrain/`, `region/`, `materials/` | Local aerials, regional imagery, elevation and surface textures |

GitHub Pages serves the root of the `gh-pages` branch. Publish the contents of `dist/` there and retain `.nojekyll`. The source, screenshots and tests live on `main`.

</details>

## Sources and credits

Proposal artwork belongs to its credited creators. The gallery and [site records](dist/data.json) link to the respective publications. Imagery is provided by [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) and contributors, [USGS National Map](https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer) and [USGS 3DEP](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer). Street data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Boundaries from [Natural Earth](https://www.naturalearthdata.com/).

Building outlines were also checked against [Microsoft building footprints](https://github.com/microsoft/USBuildingFootprints) via Utah UGRC and WVGISTC under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). See the [geometry guide](docs/geometry.md#sources-and-checks) for additional sources.

Surface and sky textures from [Poly Haven](https://polyhaven.com/), including [Kloppenheim 05](https://polyhaven.com/a/kloppenheim_05_puresky) and [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06_puresky). Plantings use generated textures. Bundled software includes [MapLibre GL JS](dist/maplibre-license.txt), [Three.js](dist/three-license.txt) and [Inter](dist/inter-license.txt).
