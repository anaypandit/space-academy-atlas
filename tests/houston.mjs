// Run with node tests/houston.mjs [staged-dist]. Probe the actual Houston
// mesh in local metres, independently of the functions generating its roofs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const dist = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../dist/', import.meta.url));
const load = file => import(pathToFileURL(join(dist, file)));
const {make} = await load('models.js');
const {Box3, Ray, Triangle, Vector3} = await load('three.js');
const tx = JSON.parse(readFileSync(join(dist, 'data.json'))).find(site => site.id === 'tx');
const box = (a,b) => new Box3(new Vector3(...a), new Vector3(...b));
const focus = box([-264,-24,-1], [240,800,50]);
const faces = [], triangle = new Triangle();

// Include transparent panes as well as the opaque mesh. A glass sheet across
// the channel is just as much an obstruction as a wall in the flight model.
for (const {geometry} of make(tx).children) {
  const {position, surface} = geometry.attributes;
  if (!surface) continue;
  for (let i = 0; i < position.count; i += 3) {
    triangle.a.fromBufferAttribute(position,i);
    triangle.b.fromBufferAttribute(position,i+1);
    triangle.c.fromBufferAttribute(position,i+2);
    if (!focus.intersectsTriangle(triangle)) continue;
    faces.push({tri:triangle.clone(), kind:surface.getX(i)});
  }
}

function hits(start, direction, limit = 60) {
  const ray = new Ray(new Vector3(...start), new Vector3(...direction).normalize());
  const p = new Vector3(), list = [];
  for (const {tri:{a,b,c}, kind} of faces) {
    if (!ray.intersectTriangle(a,b,c,false,p)) continue;
    const distance = p.distanceTo(ray.origin);
    if (distance <= limit) list.push({distance, kind, z:p.z, y:p.y});
  }
  return list.sort((a,b) => a.distance-b.distance);
}
function clear(a,b,label) {
  const bounds = box(a,b);
  assert.ok(!faces.some(({tri}) => bounds.intersectsTriangle(tri)), label + ' is blocked');
}
function near(value, target, tolerance, label) {
  assert.ok(Math.abs(value-target) <= tolerance, label + ' expected ' + target + ' ± ' + tolerance + ', got ' + value);
}
function roof(x,y,h) {
  near(hits([x,y,40],[0,0,-1])[0]?.z,h,1.4,'Roof elevation at ' + [x,y]);
}

// Rasterize the roof above the western island. Flood-fill connected patches
// of sky, rejecting those that touch the outside of the sampling window.
const x0 = -263, y0 = -23, step = .25, n = 620, cutoff = 14.89;
const mask = new Uint8Array(n*n);
for (const {tri:{a,b,c}} of faces) {
  if (Math.max(a.z,b.z,c.z) < cutoff) continue;
  const ux = b.x-a.x, uy = b.y-a.y, vx = c.x-a.x, vy = c.y-a.y;
  const det = ux*vy-uy*vx;
  if (Math.abs(det) < 1e-9) continue;
  const left = Math.max(0,Math.floor((Math.min(a.x,b.x,c.x)-x0)/step));
  const right = Math.min(n-1,Math.floor((Math.max(a.x,b.x,c.x)-x0)/step));
  const top = Math.max(0,Math.floor((Math.min(a.y,b.y,c.y)-y0)/step));
  const bottom = Math.min(n-1,Math.floor((Math.max(a.y,b.y,c.y)-y0)/step));
  for (let j = top; j <= bottom; j++) for (let i = left; i <= right; i++) {
    const x = x0+(i+.5)*step-a.x, y = y0+(j+.5)*step-a.y;
    const u = (x*vy-y*vx)/det, v = (y*ux-x*uy)/det;
    if (u < -1e-8 || v < -1e-8 || u+v > 1+1e-8) continue;
    if (a.z+u*(b.z-a.z)+v*(c.z-a.z) >= cutoff) mask[j*n+i] = 1;
  }
}
const holes = [];
for (let i = 0; i < mask.length; i++) {
  if (mask[i]) continue;
  const stack = [i];
  let count = 0, sx = 0, sy = 0, outside = false;
  mask[i] = 2;
  while (stack.length) {
    const q = stack.pop(), x = q%n, y = Math.floor(q/n);
    if (!x || !y || x === n-1 || y === n-1) outside = true;
    sx += x; sy += y; count++;
    for (const j of [q-n, q+n, x ? q-1 : -1, x < n-1 ? q+1 : -1]) {
      if (mask[j] === 0) { mask[j] = 2; stack.push(j); }
    }
  }
  if (!outside && count*step*step > 1) {
    holes.push([x0+step*(sx/count+.5), y0+step*(sy/count+.5), step*Math.sqrt(count/Math.PI)]);
  }
}
assert.equal(holes.length,5,'Western laboratory must have five enclosed roof apertures');
for (const [x,y,r] of [[-178,46,15.5],[-223,48,10],[-191,13,9.6],[-207,79,10],[-174,81,9.7]]) {
  const match = holes.find(([a,b]) => Math.hypot(a-x,b-y) < .6);
  near(match?.[2],r,.4,'Aperture radius at ' + [x,y]);
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] !== 1) continue;
    const dx = x0+step*(i%n+.5)-x, dy = y0+step*(Math.floor(i/n)+.5)-y;
    assert.ok(dx*dx+dy*dy > (r-.5)**2,'Roof panel obstructs the aperture at ' + [x,y]);
  }
}

// The bridge has a continuous water passage and a separate rectangular
// opening through the roof, bounded by the deck on all four sides.
clear([-6,111,1.9],[6,193,7.7],'Canal passage under the bridge');
clear([-10,139,1.9],[10,174,27],'Bridge skylight');
for (const y of [132,156,182]) {
  for (const x of [-4,0,4]) {
    const hit = hits([x,y,1.9],[0,0,-1])[0];
    assert.equal(hit?.kind,5,'Expected water below the bridge at ' + [x,y]);
  }
}
for (const [x,y] of [[0,132],[0,181],[-15,156],[15,156]]) roof(x,y,21.3);

// Probe both arms and the crossbar of the western U. Look in from the lake
// at each storey so a wall across the open end also fails this check.
for (const [x,y] of [[-165,325],[-127,305],[-142,378],[-102,357],[-89,319]]) roof(x,y,11.2);
for (const [x,y] of [[-154,352],[-135,342],[-114,332]]) roof(x,y,.28);
for (const z of [2.4,7.4]) {
  near(hits([-168,359,z],[1,-.51,0],95)[0]?.distance,80,3,'Forecourt depth at height ' + z);
}

// A horizontal slice high on the entry picks out the ten individual ribs.
// Group nearby hits to ignore triangulation and any added surface trim.
clear([-4,348,2],[4,437,11],'Entrance route');
const frames = [];
for (const {y} of hits([.6,440,22.6],[0,-1,0],96)) {
  const last = frames.at(-1);
  if (!last || last.front-y > 3) frames.push({front:y,back:y});
  else last.back = y;
}
assert.equal(frames.length,10,'Entrance must have ten separate frames');
let width = Infinity, height = Infinity;
for (const [i,{front,back}] of frames.entries()) {
  const y = (front+back)/2;
  near(y,435.7-i*9.64,1,'Entrance rib ' + (i+1));
  near(front-back,1.72,.56,'Rib thickness at ' + y);
  const h = hits([.5,y,2],[0,0,1])[0]?.z;
  const r = hits([0,y,h/2],[1,0,0])[0]?.distance;
  const l = hits([0,y,h/2],[-1,0,0])[0]?.distance;
  near(l,r,.6,'Balanced arch at ' + y);
  assert.ok(h < height && r < width,'Arch openings must taper toward the campus at ' + y);
  if (i === 0 || i === 9) {
    near(h,i ? 13.7 : 18,1,'Arch clearance at ' + y);
    near(r,i ? 27.2 : 45,1.5,'Arch half-width at ' + y);
  }
  height = h; width = r;
}

// Two tall spans flank the southern workshop slot. The north end stays
// open above the lower strip while the south end bridges the recessed door.
for (const x of [77,210]) roof(x,750,24.8);
for (const y of [630,710,774]) roof(142,y,15.4);
roof(142,789,24.8);
const setback = z => hits([142,808,z],[0,-1,0],32)[0]?.distance;
near(setback(2.4)-setback(7.4),4.6,1,'Workshop entrance depth');

console.log('Verified Houston laboratory apertures, water passage, bridge skylight, open forecourt, ten entrance frames and workshop slot.');
