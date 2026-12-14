// Run with node tests/terrain.mjs [dist-directory].
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const dist = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../dist/', import.meta.url));
const {relief} = await import(pathToFileURL(join(dist, 'scenery.js')));
const sites = JSON.parse(readFileSync(join(dist, 'data.json')));
assert.equal(sites.length, 40, 'terrain site count');
assert.ok(sites.some(site => site.id === 'tempe'), 'missing Horizon Bay terrain');
const width = 257, spacing = 60000 / width;
const index = (x, y) => y * width + x;

// Positions independently identified in the supplied grids over open water.
// Heights in the files are relative to the campus, so sea level varies.
const coast = {
  fl: {level: -1, east: [13, 46, 118, 141, 174, 246]},
  langley: {level: -3, east: [22, 81, 100, 103]},
  wallops: {level: -11, east: [39, 63, 103, 120, 121, 167, 191, 231, 248, 249],
    south: [210, 230, 235, 237, 247, 249]},
};

// Compare the entire rendered grid with the unmodified projection, allowing
// only the listed samples to differ. This also catches changes to the fade,
// curvature, rotation and scale as well as any in-place changes to the data.
function verify({id, angle, extent}, heights, expected, pad = 0) {
  const original = heights?.slice() ?? heights;
  const rotation = angle * Math.PI / 180;
  const c = Math.cos(rotation), s = Math.sin(rotation);
  const grid = relief(heights, rotation, extent, pad);
  const position = grid.attributes.position;
  assert.equal(position.count, width * width);
  assert.deepEqual(heights, original, id + ' mutated the height source');
  const radius = Math.max(260, extent * .36, pad + spacing);
  for (let row = 0; row < width; row++) {
    for (let col = 0; col < width; col++) {
      const i = index(col, row);
      const x = Math.fround((col - 128) * spacing);
      const y = Math.fround((row - 128) * spacing);
      const r = Math.hypot(x, y);
      const t = Math.min(1, Math.max(0, (r - radius) / (radius * 1.84)));
      const drop = Math.max(0, r - 4300);
      const height = expected.get(i) ?? original?.[i] ?? 0;
      const z = Math.fround(height * t * t * (3 - 2 * t) - drop * drop / 12742000);
      if (position.getX(i) !== Math.fround(c * x + s * y) || position.getY(i) !== Math.fround(c * y - s * x)
        || position.getZ(i) !== z) {
        assert.fail(`${id} (${col},${row}) expected ${[Math.fround(c*x+s*y), Math.fround(c*y-s*x), z]}, got ${[position.getX(i), position.getY(i), position.getZ(i)]}`);
      }
    }
  }
  grid.dispose();
}

let changes = 0;
const grids = new Map();
for (const site of sites) {
  const bytes = readFileSync(join(dist, 'region', site.id + '.bin'));
  assert.equal(bytes.length, width * width * 2, site.id + ' grid size');
  // Sharing a gallery or a room must not reuse another pin's elevation
  // grid. Check the source before relief flattens the campus footprint.
  const digest = createHash('sha256').update(bytes).digest('hex');
  assert.ok(!grids.has(digest), `${site.id} duplicates terrain from ${grids.get(digest)}`);
  grids.set(digest, site.id);
  const data = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length / 2);
  assert.equal(data[index(128, 128)], 0, site.id + ' terrain datum');
  assert.ok(data.some(height => height !== 0), site.id + ' empty elevation grid');
  const expected = new Map();
  const location = coast[site.id];
  for (const row of location?.east ?? []) expected.set(index(256, row), location.level);
  for (const col of location?.south ?? []) expected.set(index(col, 256), location.level);
  for (const [i, level] of expected) assert.notEqual(data[i], level, 'obsolete outlier ' + site.id + '/' + i);
  changes += expected.size;
  verify(site, data, expected);
}
assert.equal(changes, 26);

const sample = {id: 'synthetic', angle: 37, extent: 1500};
const flat = new Int16Array(width * width).fill(8);
const repairs = new Map();
for (const [x, y, z] of [[0, 0, -120], [29, 0, -8], [0, 80, 1080], [256, 22, 168], [99, 256, 290], [100, 256, -47]]) {
  flat[index(x, y)] = z;
  repairs.set(index(x, y), 8);
}
// Preserve a sub-threshold variation, a sustained step, an inland peak,
// a steep shoreline and the end of a sloping ridge.
flat[index(0, 32)] = 9;
for (let x = 56; x < 59; x++) flat[index(x, 256)] = 700;
flat[index(212, 200)] = 2020;
flat[index(255, 88)] = 10;
flat[index(256, 88)] = 1738;
for (let y = 246; y <= 256; y++) flat[index(190, y)] = 20 * (y - 245);
verify(sample, flat, repairs, 1280);
verify(sample, null, new Map());
console.log(`Verified ${sites.length} terrain grids, ${sites.length * width * width} vertices and ${changes} corrected coastal samples, plus synthetic boundaries.`);
