// Run with Node.js 22.12+ from any directory. An optional argument selects a
// different built atlas, e.g. node tests/scenes.mjs path/to/dist.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const dist = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../dist/', import.meta.url));
const read = file => readFileSync(join(dist, file));
const load = file => import(pathToFileURL(join(dist, file)));
const {make} = await load('models.js');
const {localPerspective, relief} = await load('scenery.js');
const {views, matchPhoto, tourOrder} = await load('viewpoints.js');
const {additional} = await load('coverage.js');
const {bounds} = await load('overviews.js');
const {rooms} = await load('rooms.js');
const {Vector3} = await load('three.js');
const sites = JSON.parse(read('data.json'));
const byId = Object.fromEntries(sites.map(site => [site.id, site]));

const expected = {sites: 40, originalExterior: 123, photos: 142, rooms: 38, shared: 1};
// These six existing plan stops double as their site's overview. Others
// receive a separate overview at the end, after all stable share links.
const planTitles = {
  tx: 'Campus plan', fl: 'Regional plan', springs: 'Phase III plan',
  thirdcreek: 'District plan', oh: 'Campus plan', philadelphia: 'Five district parcels'
};
// Most locations have three exterior stops. Protect the start of each
// site's interior tour, even if edits elsewhere leave the total unchanged.
const exteriorCounts = {
  ca: 2, ut: 2, monroe: 2, langley: 2, sugargrove: 2, wallops: 2, moffett: 2,
  kaysville: 2, falcon: 2, auburn: 2, innovation: 2, mesa: 4, pittsburgh: 4,
  flagstaff: 4, tx: 5, fl: 5, ellington: 7, tempe: 6
};
const aerialSizes = {
  tx: 4096, fl: 4096, mesa: 2048, pittsburgh: 2048, philadelphia: 2048,
  bridgeport: 2048, heritage: 2048, sterling: 2048
};
const gridSize = 257;
const counts = {meshes: 0, instances: 0, exterior: 0, interior: 0, photos: 0, reflectors: 0, overviews: 0, shared: 0};

// Read the actual encoded size, independent of the file name and metadata.
// This checks container headers, not the visual contents of the image.
function dimensions(bytes) {
  const tag = offset => bytes.toString('latin1', offset, offset + 4);
  if (bytes.toString('hex', 0, 8) === '89504e470d0a1a0a') {
    assert.equal(tag(12), 'IHDR');
    assert.equal(tag(bytes.length - 8), 'IEND');
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  }
  if (tag(0) === 'RIFF' && tag(8) === 'WEBP') {
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, 'invalid RIFF length');
    switch (tag(12)) {
      case 'VP8X':
        return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
      case 'VP8L': {
        assert.equal(bytes[20], 0x2f);
        const packed = bytes.readUInt32LE(21);
        return [1 + (packed & 0x3fff), 1 + ((packed >>> 14) & 0x3fff)];
      }
      case 'VP8 ':
        assert.equal(bytes.readUIntLE(23, 3), 0x2a019d);
        return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
    }
  }
  if (bytes.readUInt16BE(0) === 0xffd8) {
    assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9, 'missing JPEG end marker');
    // Skip variable-length metadata segments up to the first start of frame.
    for (let i = 2; i < bytes.length;) {
      assert.equal(bytes[i++], 0xff, 'invalid JPEG marker');
      while (bytes[i] === 0xff) i++;
      const marker = bytes[i++];
      if (marker === 0xda || marker === 0xd9) break;
      const size = bytes.readUInt16BE(i);
      assert.ok(size >= 2 && i + size <= bytes.length, 'invalid JPEG segment');
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        assert.ok(size >= 8, 'short JPEG frame');
        return [bytes.readUInt16BE(i + 5), bytes.readUInt16BE(i + 3)];
      }
      i += size;
    }
  }
  assert.fail('missing or unsupported image header');
}

function imageSize(file) {
  try {
    const size = dimensions(read(file));
    assert.ok(size.every(value => value > 0), 'empty image');
    return size;
  } catch (cause) {
    throw new Error(`${file}: ${cause.message}`, {cause});
  }
}

function checkGallery(site) {
  imageSize(`thumb/${site.id}.webp`);
  for (const photo of site.gallery) {
    const [w, h] = imageSize(photo.src);
    const [width, height] = imageSize(photo.full);
    assert.deepEqual([width, height], [photo.width, photo.height], photo.full);
    const x = width / w, y = height / h;
    assert.ok(Math.min(x, y) >= 1, `${photo.full} is smaller than ${photo.src}`);
    // The source art includes slightly different crops, up to 1.2% in Texas.
    assert.ok(Math.max(x, y) / Math.min(x, y) <= 1.02, `${photo.full} aspect mismatch`);
    counts.photos++;
  }
}

function finite(values, label) {
  for (let i = 0; i < values.length; i++) {
    if (!Number.isFinite(values[i])) assert.fail(`${label}[${i}] is ${values[i]}`);
  }
}

function checkGeometry(geometry, label) {
  const {attributes, index, instanceCount} = geometry;
  const position = attributes.position;
  assert.equal(position?.itemSize, 3, `${label} missing XYZ positions`);
  assert.ok(Number.isInteger(position.count) && position.count > 0, `${label} vertex count`);
  if (geometry.isInstancedBufferGeometry) {
    assert.ok(Number.isInteger(instanceCount) && instanceCount > 0, `${label} instance count`);
    counts.instances += instanceCount;
  }

  // Glazing shares a single interleaved buffer. Tree and shrub attributes
  // advance per instance, while the card vertices and UVs advance per vertex.
  const scanned = new Set();
  for (const [name, attr] of Object.entries(attributes)) {
    const key = `${label}.${name}`;
    const buffer = attr.isInterleavedBufferAttribute ? attr.data : attr;
    const perInstance = buffer.isInstancedBufferAttribute || buffer.isInstancedInterleavedBuffer;
    const required = perInstance ? Math.ceil(instanceCount / buffer.meshPerAttribute) : position.count;
    assert.equal(attr.count, required, `${key} count`);
    assert.ok(attr.itemSize > 0, `${key} item size`);
    assert.equal(buffer.array.length, required * (buffer.stride ?? attr.itemSize), `${key} buffer size`);
    if (attr.isInterleavedBufferAttribute) {
      assert.ok(attr.offset >= 0 && attr.offset + attr.itemSize <= buffer.stride, `${key} layout`);
    }
    if (!scanned.has(buffer)) {
      finite(buffer.array, key);
      scanned.add(buffer);
    }
  }
  const elements = index ? index.count : position.count;
  assert.ok(elements > 0 && elements % 3 === 0, `${label} incomplete triangles`);
  if (index) {
    assert.equal(index.itemSize, 1, `${label} index layout`);
    assert.equal(index.array.length, index.count, `${label} index count`);
    for (const n of index.array) {
      if (!Number.isInteger(n) || n < 0 || n >= position.count) {
        assert.fail(`${label} vertex index ${n} outside [0, ${position.count})`);
      }
    }
  }
}

// Check representative water levels in metres, including both the Houston
// channels and the higher pools. Blue bicycle frames must not enable mirrors.
const poolLevels = {
  flagstaff: [1.012], philadelphia: [0.795], tx: [0.187, 0.370],
  ellington: [0.186, 0.360], oh: [0.310]
};
function checkReflections(id, {water, planes, bounds}) {
  assert.equal(water, planes.length > 0, `${id} water flag`);
  assert.equal(bounds.length, planes.reduce((n, p) => n + p.bounds.length, 0), `${id} mirror bounds`);
  if (id === 'mesa' || id === 'langley') assert.equal(water, false, `${id} spurious mirror`);
  for (const level of poolLevels[id] ?? []) {
    assert.ok(planes.some(p => Math.abs(p.z - level) < 0.001), `${id} missing pool at ${level} m`);
  }
  for (const plane of planes) {
    finite([plane.z, plane.area], `${id} reflector`);
    assert.ok(plane.area > 20 && plane.bounds.length, `${id} invalid reflector`);
    for (const box of plane.bounds) {
      finite([...box.min.toArray(), ...box.max.toArray()], `${id} mirror bounds`);
      assert.ok(!box.isEmpty() && box.min.z <= plane.z && plane.z <= box.max.z,
        `${id} mirror bounds exclude water level`);
    }
    counts.reflectors++;
  }
}

function checkScene(site) {
  const group = make(site);
  assert.ok(!Object.hasOwn(group.userData.u, 'walkers'), `${site.id} retained the pedestrian texture`);
  checkReflections(site.id, group.userData);
  group.updateMatrixWorld(true);
  let buildings = false, meshIndex = 0;
  group.traverse(object => {
    if (!object.isMesh) return;
    const label = `${site.id} mesh ${meshIndex++}`;
    assert.ok(!Object.hasOwn(object.material.defines ?? {}, 'PEOPLE'), `${label} draws pedestrians`);
    assert.ok(!Object.hasOwn(object.material.uniforms ?? {}, 'walkers'), `${label} samples the pedestrian texture`);
    finite(object.matrixWorld.elements, label);
    checkGeometry(object.geometry, label);
    if (object.geometry.attributes.surface) {
      buildings = true;
      object.geometry.computeBoundingBox();
      const {min, max} = object.geometry.boundingBox;
      assert.ok(Math.max(-min.x, -min.y, max.x, max.y) <= site.extent / 2,
        `${label} outside the local aerial image`);
    }
    counts.meshes++;
  });
  assert.ok(buildings, `${site.id} has no campus geometry`);

  const bytes = read(`region/${site.id}.bin`);
  assert.equal(bytes.length, gridSize ** 2 * 2, `${site.id} elevation grid size`);
  const heights = Int16Array.from({length: gridSize ** 2}, (_, i) => bytes.readInt16LE(i * 2));
  assert.ok(heights.some(h => h !== heights[0]), `${site.id} empty elevation grid`);
  const terrain = relief(heights, site.angle * Math.PI / 180, site.extent, group.userData.pad);
  assert.equal(terrain.attributes.position.count, heights.length, `${site.id} terrain vertices`);
  checkGeometry(terrain, `${site.id} terrain`);
  const origin = new Vector3().fromBufferAttribute(terrain.attributes.position, Math.floor(heights.length / 2));
  assert.ok(origin.length() < 0.001, `${site.id} terrain centre offset from campus`);
  assert.deepEqual(imageSize(`region/${site.id}.webp`), [2048, 2048], `${site.id} region`);
  const size = aerialSizes[site.id] ?? 1280;
  assert.deepEqual(imageSize(`terrain/${site.id}.jpg`), [size, size], `${site.id} aerial resolution`);
  checkOverview(site, group.children[0].geometry.attributes.position.array);
}

function checkPose(site, stop, label, photo) {
  const cfg = photo ? {...stop, ...stop.comparison} : stop;
  for (const point of [cfg.eye, cfg.target]) {
    assert.ok(Array.isArray(point) && point.length === 3, `${label} expected XYZ coordinates`);
    finite(point, label);
    if (!cfg.interior) {
      assert.ok(Math.max(Math.abs(point[0]), Math.abs(point[1])) <= site.extent / 2,
        `${label} outside the local aerial image`);
    }
  }
  const [x, y, z] = cfg.eye;
  const [dx, dy, dz] = cfg.target.map((v, j) => v - cfg.eye[j]);
  assert.ok(z > 0 && Math.hypot(dx, dy, dz) > 0, `${label} invalid sightline`);
  const {fov, shift = 0, shiftX = 0, sun = 0, fill = 0, dusk = 0} = cfg;
  finite([fov, shift, shiftX, sun, fill, dusk], label);
  assert.ok(fov > 0 && fov < 180, `${label} field of view`);
  const yaw = Math.atan2(dx, -dy), pitch = Math.atan2(dz, Math.hypot(dx, dy));
  const pose = {eye: {x, y, z}, yaw, pitch, fov, shift, shiftX, plan: cfg.plan, room: cfg.interior ? cfg : null};
  if (photo) pose.compareAspect = photo.width / photo.height;
  for (const [w, h] of [[1600, 1000], [390, 844]]) {
    const matrix = localPerspective(pose, w, h);
    finite(matrix.elements, label);
    assert.notEqual(matrix.determinant(), 0, `${label} singular projection`);
  }
  return pose;
}

// The walk starts closer than the full page. In comparison mode, recover
// the original plan at 0.90 metres per pixel, including scale and orientation.
function checkAirfieldPlan(pose, {width, height}) {
  assert.ok(pose.plan, 'missing Ellington plan framing');
  const matrix = localPerspective(pose, width, height);
  for (const [x, y] of [[1237, 779], [1546, 472], [750, 1000]]) {
    const p = new Vector3((x - 1237) * 0.90, (y - 779) * 0.90, 0.217).applyMatrix4(matrix);
    const error = Math.hypot((1 + p.x) * width / 2 - x, (1 - p.y) * height / 2 - y);
    assert.ok(error < 1, `Ellington plan at ${x}, ${y} misaligned by ${error} pixels`);
  }
}

function checkOverview(site, positions) {
  const {id} = site;
  const plans = views[id].filter(stop => stop.overview);
  assert.equal(plans.length, 1, `${id} needs exactly one overview`);
  const [stop] = plans;
  assert.ok(!stop.interior, `${id} interior overview`);
  assert.equal(stop.title, planTitles[id] ?? 'Full site', `${id} overview title`);
  const [x, y, z, width, height] = bounds[id];
  finite([x, y, z, width, height], `${id} overview bounds`);
  assert.ok(z > 0 && width > 0 && height > 0, `${id} invalid overview dimensions`);
  assert.deepEqual(stop.eye, [x, y, z], `${id} overview position`);
  assert.deepEqual(stop.plan, {width, height, heightAtOpen: z}, `${id} overview span`);
  // Test real projected mesh coverage independently of the bounds generator.
  // Compare homogeneous coordinates to avoid allocating a vector per vertex.
  const pose = checkPose(site, stop, `${id} overview`);
  for (const [w, h] of [[1600, 1000], [390, 844]]) {
    const m = localPerspective(pose, w, h).elements;
    for (let i = 0; i < positions.length; i += 3) {
      const a = positions[i], b = positions[i + 1], c = positions[i + 2];
      const d = m[3] * a + m[7] * b + m[11] * c + m[15];
      const u = m[0] * a + m[4] * b + m[8] * c + m[12];
      const v = m[1] * a + m[5] * b + m[9] * c + m[13];
      const depth = m[2] * a + m[6] * b + m[10] * c + m[14];
      if (d <= 0 || Math.max(Math.abs(u), Math.abs(v), Math.abs(depth)) > d) {
        assert.fail(`${id} overview clips vertex ${i / 3} at ${w}×${h}`);
      }
    }
  }
  counts.overviews++;
}

function checkCameras(site) {
  const {id} = site;
  const stops = views[id];
  assert.ok(Array.isArray(stops) && stops.length && !stops[0].interior, `${id} missing exterior`);
  // Shares use the original exteriors followed by the site's room block.
  // Subsequent camera additions must leave all those indices unchanged.
  const original = exteriorCounts[id] ?? 3;
  assert.ok(stops.slice(0, original).every(stop => !stop.interior), `${id} original exteriors`);
  const interiors = rooms.filter(room => room.site === id);
  if (id === 'tempe') {
    const source = views.mesa.find(room => room.interior && room.photo === 12);
    const lounge = stops[original];
    assert.ok(source && lounge?.interior, 'missing shared Tempe lounge');
    assert.equal(lounge.sourceRoom, source, 'Tempe lounge must reuse the Mesa room');
    assert.deepEqual(lounge, {...source, site: id, photo: 2, sourceRoom: source}, 'Tempe lounge pose');
    assert.equal(site.gallery[2].full, byId.mesa.gallery[source.photo].full, 'Tempe lounge artwork');
    interiors.push(lounge);
  }
  const start = original + interiors.length;
  assert.deepEqual(stops.slice(original, start), interiors, `${id} original room order`);
  assert.ok(stops.slice(start).every(stop => !stop.interior), `${id} unexpected additional room`);
  const more = additional[id] ?? [];
  const end = start + more.length;
  assert.equal(stops.length, end + (planTitles[id] ? 0 : 1), `${id} added camera count`);
  assert.deepEqual(stops.slice(start, end).map(stop => stop.title), more.map(stop => stop.title),
    `${id} appended exterior order`);
  if (!planTitles[id]) assert.ok(stops[end].overview, `${id} missing final overview`);
  const indices = stops.map((_, i) => i);
  assert.deepEqual(tourOrder(stops), [...indices.filter(i => !stops[i].interior),
    ...indices.filter(i => stops[i].interior)], `${id} tour menu order`);
  counts.exterior += stops.length - interiors.length;
  counts.interior += interiors.length;
  counts.shared += stops.filter(stop => stop.sourceRoom).length;
  for (const [i, stop] of stops.entries()) {
    const label = `${site.id}/view/${i + 1}`;
    assert.ok(stop.title?.trim(), `${label} missing title`);
    checkPose(site, stop, label);
    if (stop.photo === undefined) {
      assert.ok(!stop.interior && !stop.comparison, `${label} missing photo`);
      continue;
    }
    assert.ok(Number.isInteger(stop.photo) && stop.photo >= 0 && stop.photo < site.gallery.length,
      `${label} bad gallery index ${stop.photo}`);
    const photo = site.gallery[stop.photo];
    assert.ok(!photo.model || photo.model === site.id, `${label} photo belongs to ${photo.model}`);
    if (stop.interior) {
      // Some drawings also have exterior stops. Their gallery button must
      // always prefer the room, including the appended Pittsburgh brochure.
      const match = matchPhoto(site, stop.photo, byId);
      assert.equal(match?.target, site, `${label} gallery destination`);
      assert.equal(match?.index, i, `${label} gallery stop`);
      assert.equal(match?.view, stop, `${label} gallery room`);
    }
    const pose = checkPose(site, stop, label + '/comparison', photo);
    if (site.id === 'ellington' && stop.photo === 1) checkAirfieldPlan(pose, photo);
  }
}

// Check the served tree too. An unused file can survive a staged deployment.
for (const entry of readdirSync(dist, {recursive: true, withFileTypes: true})) {
  if (entry.name === 'walkers.webp' || entry.name === 'indoor-figures.js') {
    assert.fail(entry.name + ' remains in the served build');
  }
}
assert.equal(sites.length, expected.sites);
assert.equal(Object.keys(byId).length, expected.sites, 'unique site IDs');
assert.equal(rooms.length, expected.rooms, 'unique room count');
assert.equal(new Set(rooms.map(room => `${room.site}/${room.photo}`)).size, expected.rooms,
  'unique room references');
assert.deepEqual(Object.keys(bounds).sort(), Object.keys(byId).sort(), 'overview/site IDs');
for (const id of Object.keys(additional)) assert.ok(byId[id], `unknown site in coverage: ${id}`);
assert.deepEqual(Object.keys(views).sort(), sites.map(site => site.id).sort(), 'camera/site IDs');
for (const site of sites) {
  checkScene(site);
  checkGallery(site);
  checkCameras(site);
}
const addedCount = Object.values(additional).reduce((sum, cameras) => sum + cameras.length, 0);
assert.equal(counts.exterior, expected.originalExterior + addedCount + expected.sites - Object.keys(planTitles).length,
  'exterior camera stop count');
assert.equal(counts.overviews, expected.sites, 'overview count');
assert.equal(counts.shared, expected.shared, 'shared room count');
assert.equal(counts.interior, expected.rooms + expected.shared, 'interior camera stop count');
assert.equal(counts.photos, expected.photos, 'gallery entry count');
console.log(`Verified ${sites.length} scenes and terrain grids, ${counts.meshes} meshes, ` +
  `${counts.instances} instances, ${counts.reflectors} reflection planes, ` +
  `${counts.exterior} exterior stops including ${counts.overviews} overviews, ` +
  `${rooms.length} rooms plus ${counts.shared} shared lounge and ${counts.photos} gallery entries.`);
