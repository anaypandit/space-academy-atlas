// Node.js 22.12+. Run from any directory with an optional staged dist/ path.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const dist = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../dist/', import.meta.url));
const load = file => import(pathToFileURL(join(dist, file)));
const {navigation, outdoorLimits, outdoorFloor} = await load('movement.js');
const {views} = await load('viewpoints.js');
const {relief} = await load('scenery.js');
const {Vector3, Float32BufferAttribute, InterleavedBuffer, InterleavedBufferAttribute} = await load('three.js');
const sites = JSON.parse(readFileSync(join(dist, 'data.json')));
function close(a, b, label, tolerance = 1e-6) {
  assert.ok(Math.abs(a-b) < tolerance, label + ' expected ' + b + ', got ' + a);
}

// A low starting camera must be able to reach the opposite end of the site.
// A distant starting camera must keep its height on the first horizontal move.
let cameras = 0;
for (const site of sites) {
  const span = site.extent / 2;
  for (const view of views[site.id]) {
    if (view.interior) continue;
    const label = site.id + ' / ' + view.title, origin = new Vector3(...view.eye);
    assert.deepEqual(outdoorLimits(site, origin, view.eye), view.eye, label);
    for (const sign of [-1, 1]) {
      const corner = [span * sign, -span * sign, origin.z];
      assert.deepEqual(outdoorLimits(site, origin, corner), corner, label + ' blocked cross-campus flight');
    }
    assert.deepEqual(origin.toArray(), view.eye, label + ' changed origin');
    cameras++;
  }
}
const limits = (start, target) => outdoorLimits({extent: 1500}, new Vector3(...start), target);
assert.deepEqual(limits([4,8,2], [5000,-5000,9000]), [750,-750,750]);
assert.deepEqual(limits([-820,12,1040], [-900,990,2000]), [-820,750,1160]);
assert.deepEqual(limits([20,855,1.4], [-980,910,-150]), [-750,855,1.4]);
assert.deepEqual(limits([0,0,200], [0,0,-30]), [0,0,1.72]);

// Split a two-triangle wall across a full collision page and its partial
// successor. The only other solid is a taller, interleaved glass facade.
const wall = (x, h) => [x,-25,0, x,25,0, x,25,h, x,-25,0, x,25,h, x,-25,h];
const padding = Array.from({length: 63}, (_, i) => [i,80,0, i+1,80,0, i,81,1]).flat();
const roof = [140,-9,12, 180,-9,12, 180,9,12, 140,-9,12, 180,9,12, 140,9,12];
const mesh = (position, defines = {}) => ({geometry: {attributes: {position}}, material: {defines}});
const solid = data => mesh(new Float32BufferAttribute(data, 3));
const pane = wall(-578, 85).flatMap((n, i) => i%3 === 2 ? [n,.6,.7,.8,17] : [n]);
const glass = new InterleavedBufferAttribute(new InterleavedBuffer(Float32Array.from(pane), 7), 3, 0);
const model = {userData: {}, children: [
  solid([...padding, ...wall(620, 14), ...roof]),
  solid(wall(35, 280)), // decorative overlay, excluded from collisions
  mesh(glass, {GLAZED: 1})
]};
const step = navigation(model);
const p = new Vector3(0, -2, 1.72);
step(p, 705, 4, 0);
close(p.y, 2, 'slide along the building');
close(p.x, 619.52, 'ground-level wall clearance', .101);
step(p, -1500, 0, 0);
close(p.x, -577.52, 'return trip through cached neighborhoods', .101);
step(p, 0, 0, 140);
step(p, -710-p.x, 0, 0);
close(p.x, -710, 'fly above the glass');
step(p, 0, 0, 60-p.z);
step(p, 512, 0, 0);
close(p.x, -581.1, 'do not skip tall glass above the opaque roofs', .101);
step(p, 0, 0, 120);
step(p, 160-p.x, 0, 0);
step(p, 0, 0, 1.72-p.z);
close(p.z, 12.84, 'land on the roof after high flight', .12);

// A low indoor barrier can fall below the eye's local neighborhood.
// The standing visitor must still stop, while a raised camera passes.
const room = {eye: [-15,0,21.7], floor: 20, ceiling: 25, radius: 40};
const seat = wall(14,.48).map((n,i) => i%3 === 2 ? n+20 : n);
const inside = navigation({userData: {room}, children: [solid(seat)]});
const viewer = new Vector3(...room.eye);
inside(viewer, 35, 0, 0);
close(viewer.x, 13.65, 'distant low seat', .105);
inside(viewer, 0, 0, 1);
inside(viewer, 5, 0, 0);
assert.ok(viewer.x > 18, 'raised indoor camera caught on a seat');

// Rotate the terrain and independently sample on each side of a cell's
// diagonal. Bilinear interpolation would give the wrong ground clearance.
const heights = new Int16Array(257*257);
const a = 128*257+132;
heights[a] = 2; heights[a+1] = 10; heights[a+257] = 18; heights[a+258] = 50;
const grid = relief(heights, .63, 500), pos = grid.attributes.position;
const at = (i,j,k) => new Vector3().fromBufferAttribute(pos,i).multiplyScalar(.5)
  .addScaledVector(new Vector3().fromBufferAttribute(pos,j),.25)
  .addScaledVector(new Vector3().fromBufferAttribute(pos,k),.25);
const slope = {userData: {}, children: []}, walk = navigation(slope);
const eye = new Vector3(0,0,1.72);
walk(eye, 1, 0, 0);
slope.userData.terrain = grid; // loaded after navigation initialized
for (const point of [at(a,a+1,a+257), at(a+258,a+1,a+257), new Vector3()]) {
  close(outdoorFloor(grid,point), point.z+1.72, 'rotated relief height', .0001);
  walk(eye, point.x-eye.x, point.y-eye.y, 0);
  close(eye.z, point.z+1.72, 'walk up and down a slope', .0001);
}
grid.dispose();
console.log('Verified ' + cameras + ' outdoor cameras across ' + sites.length +
  ' campuses, long walks, glass, roof landings, indoor clearance and rotated terrain.');
