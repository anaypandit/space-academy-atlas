// Run with Node.js 22.12+ from any directory. Pass an alternate dist/ as
// the first argument to check the same rooms in a staged deployment.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {resolve, join, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';

const dist = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../dist/', import.meta.url));
const load = name => import(pathToFileURL(join(dist, name)));
const {rooms, ensureRoom} = await load('rooms.js');
const {views, matchPhoto} = await load('viewpoints.js');
const {make} = await load('models.js');
const {localPerspective} = await load('scenery.js');
const {navigation, constrainRoom} = await load('movement.js');
const {releaseRoom} = await load('room-renderer.js');
const {Vector3, Triangle, Ray, Float32BufferAttribute, InterleavedBuffer, InterleavedBufferAttribute} = await load('three.js');
const sites = new Map(JSON.parse(readFileSync(join(dist, 'data.json'))).map(s => [s.id, s]));
const byId = Object.fromEntries(sites);
const key = r => r.site + '/' + r.photo;
const totals = {triangles: 0, screens: 0, steps: 0, collisions: 0, matrices: 0, clearance: Infinity};
const failures = [];
const testedImages = new Set();

function finite(values, label) {
  for (let i = 0; i < values.length; i++) {
    if (!Number.isFinite(values[i])) assert.fail(label + '[' + i + '] = ' + values[i]);
  }
}
function vector(data, length, name) {
  assert.ok(Array.isArray(data) && data.length === length, 'invalid ' + name);
  finite(data, name);
}
function close(actual, expected, name) {
  assert.ok(Math.abs(actual - expected) < 1e-6, name + ': expected ' + expected + ', got ' + actual);
}

function image(src, site) {
  assert.ok(typeof src === 'string' && src.length > 0, 'missing image URL');
  if (src.startsWith('https://')) {
    // The private deployment can use the public repository's full plates.
    assert.ok(site.gallery.some(g => g.full === src), 'unlisted external image ' + src);
    assert.equal(new URL(src).protocol, 'https:');
    return;
  }
  if (testedImages.has(src)) return;
  const file = resolve(dist, src);
  assert.ok(file.startsWith(resolve(dist) + sep) && !src.startsWith('/'), 'non-relative image ' + src);
  const stat = statSync(file);
  assert.ok(stat.isFile() && stat.size > 0, 'missing texture ' + src);
  testedImages.add(src);
}

function validateMetadata(r, site) {
  assert.ok(site, 'unknown site');
  assert.ok(r.interior === true && typeof r.title === 'string' && r.title.trim(), 'missing room title or flag');
  assert.match(r.file, /^[a-zA-Z0-9_-]+\.js$/);
  assert.ok(Number.isInteger(r.photo) && r.photo >= 0 && r.photo < site.gallery.length, 'invalid gallery index');
  const photo = site.gallery[r.photo];
  // Some photos also have a campus view. Opening that photo should prefer
  // the matching interior, leaving the old campus route available.
  const stops = views[site.id];
  const match = matchPhoto(site, r.photo, byId);
  assert.ok(match?.target === site && match.view?.interior && match.view.photo === r.photo &&
    stops[match.index] === match.view, 'photo opens the wrong tour stop');
  for (const n of [photo.width, photo.height]) assert.ok(Number.isInteger(n) && n > 0, 'invalid photo dimensions');
  image(photo.src, site);
  image(photo.full, site);
  vector(r.eye, 3, 'eye');
  vector(r.target, 3, 'target');
  const [x, y, z] = r.eye;
  finite([r.fov, r.shift ?? 0, r.fill ?? 1, r.floor ?? 0, r.ceiling ?? z+1, r.sun ?? 0], 'camera');
  assert.ok(r.fov > 0 && r.fov < 180 && (r.fill ?? 1) > 0, 'invalid field of view or exposure');
  if (key(r) === 'pittsburgh/36') assert.deepEqual([r.fov, r.portraitFov], [71.8, 105], 'dorm lenses');
  if (r.portraitFov !== undefined) {
    assert.ok(r.fov > 19 && r.fov < 110, 'starting lens needs room to zoom in and out');
    assert.ok(Number.isFinite(r.portraitFov) && r.portraitFov >= 19 && r.portraitFov <= 110,
      'portrait field of view outside zoom limits');
  }
  assert.ok(z > (r.floor ?? 0) && (r.ceiling === undefined || z < r.ceiling), 'eye outside floor/ceiling');
  if (r.bounds !== undefined) {
    vector(r.bounds, 4, 'bounds');
    const [left, top, right, bottom] = r.bounds;
    assert.ok(left < x && x < right && top < y && y < bottom, 'eye outside walkable bounds');
  }
  if (r.radius !== undefined) assert.ok(Number.isFinite(r.radius) && r.radius > 0, 'invalid walk radius');
  if (r.circle !== undefined) {
    vector(r.circle, 3, 'circle');
    const [cx, cy, radius] = r.circle;
    assert.ok(radius > 0 && Math.hypot(x-cx, y-cy) <= radius, 'eye outside circular room');
  }
  if (r.comparison) {
    const {fov = r.fov, shift = r.shift ?? 0} = r.comparison;
    finite([fov, shift], 'comparison pose');
    assert.ok(fov > 0 && fov < 180, 'invalid comparison field of view');
  }
  return photo;
}

function inside(room, xyz) {
  vector(xyz, 3, 'constrained eye');
  const [x, y, z] = xyz, [x0, y0, z0] = room.eye;
  const tolerance = 1e-6;
  assert.ok(z >= Math.min(z0, (room.floor ?? 0) + 1.25) - tolerance, 'below seated height');
  assert.ok(z <= Math.max(z0, (room.ceiling ?? Infinity) - .38) + tolerance, 'above ceiling');
  if (room.bounds) {
    const [left, top, right, bottom] = room.bounds;
    assert.ok(left-tolerance <= x && x <= right+tolerance && top-tolerance <= y && y <= bottom+tolerance,
      'escaped walkable rectangle');
  }
  if (room.circle) {
    const [cx, cy, r] = room.circle;
    assert.ok(Math.hypot(x-cx, y-cy) <= r+tolerance, 'escaped circular hall');
  }
  if (room.radius) assert.ok(Math.hypot(x-x0, y-y0) <= room.radius+tolerance, 'escaped camera radius');
}

function checkLimits(room) {
  const original = [...room.eye], [x, y, z] = original;
  assert.deepEqual(constrainRoom(room, room.eye), original, 'horizontal movement would shift the saved camera');
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8;
    const eye = new Vector3(x + 250*Math.cos(angle), y + 250*Math.sin(angle), z + (i % 2 ? 200 : -200));
    const before = eye.clone();
    const limited = constrainRoom(room, eye);
    inside(room, limited);
    close(eye.distanceTo(before), 0, 'clamp mutated the proposal');
    const reapplied = constrainRoom(room, limited);
    close(new Vector3(...reapplied).distanceTo(new Vector3(...limited)), 0, 'non-idempotent limits');
  }
  assert.deepEqual(room.eye, original, 'clamp mutated the saved view');
}

// An elevated floor must not enlarge the indoor collision sphere. This wall
// starts beyond the nearby geometry cache and the move also slides along it.
function checkSyntheticWalk() {
  const room = {eye: [0,0,19.6], floor: 18, ceiling: 22, radius: 6};
  checkLimits(room);
  close(constrainRoom(room, [8,0,16])[0], 6, 'radius reach');
  close(constrainRoom(room, [0,0,16])[2], 19.25, 'elevated floor');
  close(constrainRoom(room, [0,0,24])[2], 21.62, 'ceiling clearance');
  const position = new Float32BufferAttribute([
    4,-4,18, 4,4,18, 4,4,22, 4,-4,18, 4,4,22, 4,-4,22
  ], 3);
  const step = navigation({userData: {room}, children: [{geometry: {attributes: {position}}}]});
  const eye = new Vector3(...room.eye);
  step(eye, 5, 1, 0);
  assert.ok(eye.x > 3.4 && eye.x <= 3.62 + 1e-6, 'failed to stop close to a wall');
  close(eye.y, 1, 'wall slide');
  step(eye, -1, 0, 0);
  assert.ok(eye.x < 2.63, 'stuck against a wall');
  const arc = {eye: [3,0,1.1], bounds: [2,-5,5,5], circle: [0,0,4], radius: 3.8, ceiling: 3};
  checkLimits(arc);
  const [x,y] = constrainRoom(arc, [2,5,1.1]);
  close(Math.hypot(x,y), 4, 'clipped circular boundary');

  // A low threshold is passable. A seat and an interleaved glass railing
  // should block the body even with clear space at eye level.
  const level = {eye: [0,0,1.7], floor: 0, ceiling: 4, radius: 9};
  const barrier = (x,h) => [x,-3,0, x,3,0, x,3,h, x,-3,0, x,3,h, x,-3,h];
  const opaque = new Float32BufferAttribute([...barrier(1,.18), ...barrier(3,.46)], 3);
  const pane = barrier(-3,1.04).flatMap((n,i) => i%3 === 2 ? [n,.6,.7,.8,17] : [n]);
  const glass = new InterleavedBufferAttribute(new InterleavedBuffer(Float32Array.from(pane), 7), 3, 0);
  const move = navigation({userData: {room: level}, children: [
    {geometry: {attributes: {position: opaque}}},
    {geometry: {attributes: {position: glass}}, material: {defines: {GLAZED: 1}}}
  ]});
  const seated = new Vector3(0,0,1.25);
  move(seated, 2, 0, 0);
  close(seated.x, 2, 'threshold blocked the lowered camera');
  for (const sign of [-1,1]) {
    const viewer = new Vector3(...level.eye);
    move(viewer, sign*5, 1, 0);
    assert.ok(viewer.x*sign >= 2.5 && viewer.x*sign <= 2.76, 'threshold or lower-body collision');
    close(viewer.y, 1, 'low obstacle slide');
    move(viewer, 0, 0, 1);
    move(viewer, sign*2, 0, 0);
    assert.ok(viewer.x*sign >= 4.5, 'raised camera caught on a low obstacle');
  }
}

// These paths follow real aisles at the saved camera height. A touch user
// should be able to reach the other side without adjusting their altitude.
const theater = [[-12,0], [12,0]];
const aisles = {
  'fl/3': theater, 'fl/8': theater,
  'mesa/8': [[67,309]],
  'mesa/9': [[3,0], [3,-30.2], [-5,-30.2], [-5,1], [0,1]],
  // Through the open glass doors, past the rover, and back into the plaza.
  'pittsburgh/15': [[0,-15.5],[-4.32,-15.5],[-4.32,-21.1],[-3.44,-22.8],[-1,-23.62],[1.6,-23.62],
    [-1,-23.62],[-3.44,-22.8],[-4.32,-21.1],[-4.32,-15.5],[0,-15.5]],
  'pittsburgh/31': [[-2.2,-2.65], [0,0], [2.68,1.85]],
  'pittsburgh/32': [[1.65,0], [1.65,-6.4], [1.65,0]], // through the laboratory door
  'pittsburgh/33': [[-6,0], [6,0]],
  'pittsburgh/34': [[0,-2], [0,5]],
  'pittsburgh/35': [[2,-5]],
  'pittsburgh/36': [[0,-2.6], [0,1.5]],
  'springs/7': [[.6,0], [.6,-6], [-6,-6], [.6,-6], [.6,0]],
  'tx/8': [[0,.68]],
  'tx/9': [[6.70,20.86], [2.96,10.63], [6.70,20.86]]
};
function checkAisles(id, step, eye) {
  if (!aisles[id]) return;
  const walker = eye.clone();
  for (const [x,y] of [...aisles[id], [eye.x,eye.y]]) {
    step(walker, x-walker.x, y-walker.y, 0);
    close(walker.distanceTo(new Vector3(x,y,eye.z)), 0, 'blocked aisle to ' + [x,y]);
    totals.steps++;
  }
  if (id === 'pittsburgh/31') {
    const viewer = eye.clone();
    step(viewer, 2.7, -2.96, 0);
    const radius = Math.hypot(viewer.x-10.36, viewer.y+11.44);
    assert.ok(radius > 14.3 && radius < 14.8, 'atrial glass guard failed to stop the viewer');
    totals.collisions++;
  }
  if (id !== 'mesa/9') return;
  // Test the four edges independently, plus the low sofa nearest the path.
  for (const [x,y,dx,dy] of [
    [-1.08,-7.75,0,-4], [3,-13,-4,0], [-5,-13,4,0], [-1.08,-31,0,4], [1.1,-4,-2.25,0]
  ]) {
    const start = new Vector3(x,y,eye.z), viewer = start.clone();
    step(viewer, dx, dy, 0);
    const distance = viewer.distanceTo(start);
    assert.ok(distance > .1 && distance < 1.8, 'crossed an atrium railing or sofa');
    totals.collisions++;
  }
}

function checkGeometry(mesh, label) {
  assert.ok(!Object.hasOwn(mesh.material.defines ?? {}, 'PEOPLE'), label + ' draws pedestrians');
  assert.ok(!Object.hasOwn(mesh.material.uniforms ?? {}, 'walkers'), label + ' samples the pedestrian texture');
  const {attributes, index, instanceCount} = mesh.geometry;
  const n = attributes.position?.count;
  assert.ok(Number.isInteger(n) && n > 0 && attributes.position.itemSize === 3, label + ' invalid position buffer');
  if (mesh.geometry.isInstancedBufferGeometry) {
    assert.ok(Number.isInteger(instanceCount) && instanceCount > 0, label + ' invalid instance count');
  }
  const size = index ? index.count : n;
  assert.ok(size > 0 && size % 3 === 0, label + ' incomplete triangles');
  if (index) {
    assert.equal(index.itemSize, 1);
    for (const v of index.array) assert.ok(Number.isInteger(v) && v >= 0 && v < n, label + ' bad vertex index');
  }
  const seen = new Set();
  for (const [name, attr] of Object.entries(attributes)) {
    const data = attr.isInterleavedBufferAttribute ? attr.data : attr;
    const perInstance = data.isInstancedBufferAttribute || data.isInstancedInterleavedBuffer;
    const count = perInstance ? Math.ceil(instanceCount / data.meshPerAttribute) : n;
    assert.equal(attr.count, count, label + ' ' + name + ' length');
    const stride = data.stride ?? attr.itemSize;
    const offset = attr.offset ?? 0;
    assert.ok(attr.itemSize > 0 && offset >= 0 && offset + attr.itemSize <= stride, label + ' bad stride');
    assert.equal(data.array.length, count * stride, label + ' ' + name + ' buffer');
    if (!seen.has(data)) finite(data.array, label + ' ' + name);
    seen.add(data);
  }
  finite(mesh.matrixWorld.elements, label + ' transform');
}

function checkDisplays(model, site) {
  const displays = new Set();
  const tile = new Triangle();
  for (const {screen, source, fallback} of model.userData.displays) {
    assert.ok(screen?.parent === model && !displays.has(screen), 'missing or duplicate screen mesh');
    displays.add(screen);
    image(source, site);
    image(fallback, site);
    assert.ok(!fallback.startsWith('https://'), 'screen needs a local fallback');
    const photo = site.gallery.find(g => g.full === source);
    if (photo) assert.equal(fallback, photo.src, 'wrong preview for ' + source);
    const {position, uv} = screen.geometry.attributes;
    assert.equal(position.count % 6, 0, 'incomplete screen quad');
    assert.equal(uv.itemSize, 2, 'screen UV dimensions');
    assert.equal(uv.count, position.count);
    for (const n of uv.array) if (n < 0 || n > 1) assert.fail(source + ': screen UV outside [0,1]: ' + n);
    // A curved display can clamp individual edge tiles at the crop boundary.
    // The entire display must still sample a two-dimensional image.
    let textured = false, tileArea = 0;
    for (let i = 0; i < uv.count; i += 3) {
      // Arched displays taper to a single triangle at either end.
      tile.a.fromBufferAttribute(position, i);
      tile.b.fromBufferAttribute(position, i+1);
      tile.c.fromBufferAttribute(position, i+2);
      const physical = tile.getArea();
      if (i % 6 === 0) tileArea = physical;
      else assert.ok(tileArea + physical > 0, source + ': collapsed screen quad ' + (i-3)/6);
      const a = uv.getX(i), b = uv.getY(i);
      const area = (uv.getX(i+1)-a)*(uv.getY(i+2)-b) - (uv.getX(i+2)-a)*(uv.getY(i+1)-b);
      if (physical > 0 && Math.abs(area) > 1e-12) textured = true;
    }
    assert.ok(textured, 'collapsed screen UVs in ' + source);
    totals.screens += uv.count / 6;
  }
  return displays;
}

function checkPerspective(room, photo, eye, target, forward) {
  const yaw = Math.atan2(forward.x, -forward.y);
  const right = new Vector3(Math.cos(yaw), Math.sin(yaw), 0);
  const up = new Vector3().crossVectors(forward, right);
  const aspect = photo.width / photo.height;
  for (const [width, height] of [[1600,1000], [390,844], [844,390]]) {
    for (const compareAspect of [undefined, aspect]) {
      const {fov, shift = 0} = compareAspect ? {...room, ...room.comparison} : room;
      const pose = {eye, yaw, pitch: Math.asin(forward.z), fov, shift, room, compareAspect};
      const matrix = localPerspective(pose, width, height);
      finite(matrix.elements, 'projection');
      if (room.portraitFov !== undefined) {
        // Compare with a fixed lens. Only the narrow phone tour should widen.
        const {portraitFov, ...fixed} = room;
        const phone = !compareAspect && width * 2 <= height;
        const baseline = fov => localPerspective({...pose, room: fixed, fov}, width, height);
        const expected = baseline(phone ? portraitFov : fov);
        matrix.elements.forEach((n, i) => close(n, expected.elements[i], 'responsive camera framing'));
        if (phone) for (const limit of [19, 110]) {
          const zoomed = localPerspective({...pose, fov: limit}, width, height);
          assert.ok(zoomed.equals(baseline(limit)), 'portrait correction changed the zoom limit ' + limit);
        }
      }
      assert.notEqual(matrix.determinant(), 0, 'singular projection');
      const projected = target.clone().applyMatrix4(matrix);
      close(projected.x, 0, 'view direction');
      assert.ok(Math.abs(projected.z) < 1, 'target beyond clip planes');
      const inverse = matrix.clone().invert();
      close(projected.clone().applyMatrix4(inverse).distanceTo(target), 0, 'camera round trip');
      if (compareAspect) {
        // The comparison image fits the viewport width. In photo coordinates
        // a point must project identically on portrait and landscape screens.
        const half = eye.distanceTo(target) * Math.tan(fov * Math.PI / 360);
        const sample = target.clone().addScaledVector(right, half*.6).addScaledVector(up, half*.4/aspect);
        const p = sample.applyMatrix4(matrix);
        close(p.x, .6, 'horizontal comparison alignment');
        close(p.y * height * aspect / width, .4 - shift, 'vertical comparison alignment');
      }
      totals.matrices++;
    }
  }
}

// These three chairs formerly had figures baked into the architecture.
// A downward ray must reach the cushion, with the space above it clear.
const emptySeats = {'oh/3': [7.71,-15.863], 'springs/7': [-1.156,-1.29], 'springs/8': [3.616,-3.832]};
function checkWalk(model, room, photo, displays) {
  const eye = new Vector3(...room.eye), target = new Vector3(...room.target);
  const forward = target.clone().sub(eye).normalize();
  assert.ok(forward.lengthSq() > 0, 'zero camera direction');
  checkLimits(room);
  checkPerspective(room, photo, eye, target, forward);

  const step = navigation(model), endpoints = [];
  checkAisles(key(room), step, eye);
  for (const [dx, dy, dz] of [[3.6,1.6,.45], [-1.6,3.6,-.8], [-3.6,-1.6,.7], [1.6,-3.6,-.45]]) {
    const probe = eye.clone();
    step(probe, dx, dy, dz);
    inside(room, probe.toArray());
    assert.ok(probe.distanceTo(eye) > .05, 'unable to leave the saved view');
    endpoints.push(probe);
    totals.steps++;
  }

  // A blocked spawn can look movable because navigation allows escape.
  // Measure the distance to every physical triangle independently, including
  // low furniture, display panels and the interleaved transparent glazing.
  const triangle = new Triangle(), p = new Vector3(), down = new Ray(eye, new Vector3(0,0,-1));
  const seat = emptySeats[key(room)];
  const seatRay = seat && new Ray(new Vector3(...seat, 1.65), down.direction);
  let seatTop = -Infinity;
  const nearest = new Vector3(), obstruction = new Vector3();
  const cutoff = (room.floor ?? 0) + .24;
  const bodies = [eye, ...endpoints].map(position => ({
    position,
    centers: [.45, .88, 1.21].map(depth => position.clone().setZ(Math.max(position.z-depth, cutoff+.25)))
  }));
  let clearance = Infinity, solid = Infinity, supported = false;
  for (const mesh of model.children) {
    const physical = mesh === model.children[0] || mesh.material.defines?.GLAZED;
    if (!physical && !displays.has(mesh)) continue;
    const {attributes: {position}, index} = mesh.geometry;
    for (let i = 0, n = index ? index.count : position.count; i < n; i += 3) {
      triangle.a.fromBufferAttribute(position, index ? index.getX(i) : i);
      triangle.b.fromBufferAttribute(position, index ? index.getX(i+1) : i+1);
      triangle.c.fromBufferAttribute(position, index ? index.getX(i+2) : i+2);
      const d = triangle.closestPointToPoint(eye, p).distanceTo(eye);
      if (d < clearance) {clearance = d; nearest.copy(p)}
      // Decorative screens and low paving do not participate in navigation.
      if (physical && d < solid && Math.max(triangle.a.z, triangle.b.z, triangle.c.z) >= cutoff) {
        solid = d;
        obstruction.copy(p);
      }
      if (!physical) continue;
      if (!supported && down.intersectTriangle(triangle.a, triangle.b, triangle.c, false, p)) supported = true;
      if (seatRay?.intersectTriangle(triangle.a, triangle.b, triangle.c, false, p)) seatTop = Math.max(seatTop, p.z);
      for (const {position, centers} of bodies) {
        const dist2 = position === eye ? d*d : triangle.closestPointToPoint(position, p).distanceToSquared(position);
        if (position !== eye && dist2 < (.38-1e-5)**2) {
          assert.fail('walk ended inside geometry at ' + position.toArray());
        }
        if (dist2 > 1.46**2) continue;
        for (const center of centers) {
          if (triangle.closestPointToPoint(center, p).distanceToSquared(center) < (.25-1e-5)**2) {
            assert.fail('lower body overlaps a solid at ' + p.toArray());
          }
        }
      }
    }
  }
  assert.ok(supported, 'no floor below the viewer');
  if (seat) assert.ok(seatTop >= .4 && seatTop <= .6, 'missing or occupied chair at ' + seat + ', top ' + seatTop);
  assert.ok(Number.isFinite(clearance) && clearance >= .38,
    'initial eye clearance ' + clearance.toFixed(3) + ' m near ' + nearest.toArray().map(v => v.toFixed(2)));
  totals.clearance = Math.min(totals.clearance, clearance);

  const ahead = new Vector3(forward.x, forward.y, 0).normalize();
  if (!ahead.lengthSq()) ahead.set(0,-1,0);
  for (const direction of [ahead, new Vector3(-ahead.y, ahead.x, 0), new Vector3(0,0,1)]) {
    for (const sign of [-1, 1]) {
      const delta = direction.clone().multiplyScalar(sign*.12), probe = eye.clone();
      const expected = new Vector3(...constrainRoom(room, eye.clone().add(delta)));
      step(probe, delta.x, delta.y, delta.z);
      close(probe.distanceTo(expected), 0, 'initial movement ' + delta.toArray());
      step(probe, eye.x-probe.x, eye.y-probe.y, eye.z-probe.z);
      close(probe.distanceTo(eye), 0, 'return to start');
      totals.steps++;
    }
  }
  // A long step aimed at a real solid face should stop before the near
  // plane enters it.
  if (Number.isFinite(solid)) {
    const probe = eye.clone(), delta = obstruction.clone().sub(eye);
    step(probe, delta.x, delta.y, delta.z);
    assert.ok(probe.distanceTo(obstruction) > .042, 'camera entered a solid surface');
    totals.collisions++;
  }
}

async function checkRoom(record) {
  const site = sites.get(record.site);
  const photo = validateMetadata(record, site);
  const [room, second] = await Promise.all([ensureRoom({...record}), ensureRoom({...record})]);
  assert.equal(typeof room.build, 'function', 'lazy import did not resolve a builder');
  assert.equal(room.build, second.build, 'inconsistent concurrent imports');
  assert.equal(await ensureRoom(room), room);
  const model = make(site, room);
  try {
    const main = model.children[0], data = model.userData;
    assert.ok(!Object.hasOwn(data.u, 'walkers'), 'room retained the pedestrian texture');
    assert.ok(data.indoor && data.room === room && !data.ground.visible, 'room still showing exterior geometry');
    assert.ok(data.depthScene.children[0].geometry === main.geometry, 'depth pass uses the wrong room');
    assert.ok(main.geometry.attributes.surface && main.geometry.attributes.pigment, 'missing surface materials');
    for (const name of ['lights', 'hues']) {
      for (const v of data.u[name].value) finite(v.toArray(), name);
    }
    model.updateMatrixWorld(true);
    model.children.forEach((mesh, i) => checkGeometry(mesh, 'mesh ' + i));
    totals.triangles += main.geometry.attributes.position.count / 3;
    const displays = checkDisplays(model, site);
    checkWalk(model, room, photo, displays);
  } finally {
    releaseRoom(model);
  }
  assert.equal(model.userData.alive, false, 'disposed room would accept delayed texture updates');
}

assert.ok(rooms.length, 'empty interior catalog');
checkSyntheticWalk();
const registered = new Map(), titles = new Set();
for (const room of rooms) {
  const id = key(room), title = room.site + '/' + String(room.title).trim().toLowerCase();
  if (registered.has(id)) failures.push('Duplicate room for ' + id);
  if (titles.has(title)) failures.push('Duplicate title for ' + title);
  registered.set(id, room);
  titles.add(title);
  try {await checkRoom(room)}
  catch (error) {failures.push(id + ' (' + room.file + ', ' + room.title + '): ' + error.message)}
}

// Tempe's lounge is a second tour address for the Mesa room. Keep aliases
// separate from the catalog of unique builders checked below.
const expectedStops = new Map(registered);
const lounge = registered.get('mesa/12');
assert.ok(lounge, 'missing Mesa lounge');
assert.ok(!registered.has('tempe/2'), 'Tempe lounge duplicated in the room catalog');
expectedStops.set('tempe/2', {...lounge, site: 'tempe', photo: 2, sourceRoom: lounge});
const routed = new Set();
for (const [site, stops] of Object.entries(views)) {
  for (const stop of stops) {
    if (!stop.interior) continue;
    const id = key(stop);
    if (routed.has(id)) failures.push('Duplicate tour stop for ' + id);
    if (stop.site !== site || !isDeepStrictEqual(stop, expectedStops.get(id))) {
      failures.push('Unregistered interior stop ' + id + ' in ' + site);
    }
    if (id === 'tempe/2') {
      assert.equal(stop.sourceRoom, views.mesa.find(v => v.interior && v.photo === 12), 'detached lounge alias');
      assert.deepEqual(validateMetadata(stop, byId.tempe), byId.mesa.gallery[12], 'wrong Tempe lounge artwork');
      // Resolve copies to avoid adding a lazy builder to the shared tour record.
      const alias = await ensureRoom({...stop, sourceRoom: {...stop.sourceRoom}});
      assert.equal(alias.build, (await ensureRoom({...lounge})).build, 'Tempe uses a different room builder');
    }
    routed.add(id);
  }
}
for (const id of expectedStops.keys()) if (!routed.has(id)) failures.push('No tour stop for ' + id);
for (const id of Object.keys(aisles)) if (!routed.has(id)) failures.push('Missing walkable room ' + id);
for (const id of Object.keys(emptySeats)) if (!routed.has(id)) failures.push('Missing room for empty chair check ' + id);

// Catch forgotten or stale catalog entries even if none of the published
// routes references them. New rooms participate without a fixed scene count.
const declared = new Set();
for (const file of readdirSync(join(dist, 'interiors')).filter(f => f.endsWith('.js'))) {
  try {
    const module = await load('interiors/' + file);
    assert.ok(Array.isArray(module.rooms), 'missing rooms export');
    for (const {build, ...config} of module.rooms) {
      const id = key(config);
      if (typeof build !== 'function') failures.push(file + ' missing builder for ' + id);
      if (declared.has(id)) failures.push(file + ' duplicate module definition for ' + id);
      declared.add(id);
      const expected = {...config, file, interior: true};
      if (!isDeepStrictEqual(registered.get(id), expected)) failures.push(file + ' missing or stale catalog entry ' + id);
    }
  } catch (error) {failures.push(file + ': ' + error.message)}
}
for (const id of registered.keys()) if (!declared.has(id)) failures.push('Missing source definition for ' + id);
if (failures.length) assert.fail('Interior validation failed\n' + failures.join('\n'));
console.log('Verified ' + rooms.length + ' rooms, ' + totals.triangles + ' architecture triangles, ' +
  totals.screens + ' textured quads, ' + totals.steps + ' movement checks, ' + totals.collisions +
  ' collision probes and ' + totals.matrices +
  ' camera projections. Minimum eye clearance ' + totals.clearance.toFixed(2) + ' m.');
