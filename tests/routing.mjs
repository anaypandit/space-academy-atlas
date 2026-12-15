// Node.js 22.12+. Pass an optional dist/ path to check a staged build offline.
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const publicDist = fileURLToPath(new URL('../dist/', import.meta.url));
const dist = process.argv[2] ? resolve(process.argv[2]) : publicDist;
const load = file => import(pathToFileURL(join(dist, file)));
const {matchPhoto, views, tourOrder} = await load('viewpoints.js');
const {walkthrough, readLocation} = await load('visit.js');
const {imageViewer} = await load('gallery.js');
const sites = JSON.parse(readFileSync(join(dist, 'data.json')));
const byId = Object.fromEntries(sites.map(s => [s.id, s]));
const base = 'https://anaypandit.github.io/space-academy-atlas/';

// Expect every gallery position, including context images without a 3D
// destination (zero). Nonzero values are permanent one-based URL numbers.
const links = {
  tx: [5,10,11,16,1,2,1,6,7,8,2,3,9,17,18,4],
  fl: [5,6,2,7,13,10,22,8,9,12,4,11,3,6,6],
  mesa: [4,11,1,2,3,5,6,7,8,9,1,2,10,3],
  tempe: [1,2,7,3],
  pittsburgh: [23,24,25,26,27,28,29,3,4,1,5,30,6,6,6,7,8,9,10,11,12,13,14,15,16,31,32,33,0,3,4,17,18,19,20,21,22],
  springs: [6,7,1,14,13,2,3,4,5,10,9,11,12,8,15,16,17,18,19,0,0,0,0,0],
  reno: [4,5,6,1,2,3], oh: [1,3,2,4], ellington: [1,2],
  flagstaff: [1,5,6,7,0], philadelphia: [1,4], thirdcreek: [2,4,5,10],
  ca: [0], bridgeport: [5], sterling: [4,0], heritage: [4,0],
  moffett: [0], innovation: [3,4]
};
// Only these gallery items leave the current site. The destination index
// identifies the matching source image on its own site's gallery.
const transfers = {
  tx: {5: ['ellington', 1], 6: ['ellington', 0]},
  mesa: {10: ['tempe', 0], 11: ['tempe', 1], 13: ['tempe', 3]},
  pittsburgh: {29: ['innovation', 0], 30: ['innovation', 1]}
};
const tempeLounge = views.tempe[6];
assert.equal(tempeLounge.sourceRoom, views.mesa[9], 'Tempe reuses the original lounge');
assert.equal(tempeLounge.site, 'tempe');
assert.equal(tempeLounge.photo, 2);
assert.equal(byId.tempe.gallery[2].src, byId.mesa.gallery[12].src);
assert.equal(views.tempe[7].overview, true, 'Tempe plan follows the lounge');
assert.deepEqual(tourOrder(views.tempe), [0,1,2,3,4,5,7,6], 'Tempe plan precedes the lounge in the picker');

// Exercise the actual gallery and tour controls with no renderer, image
// downloads or browser. Image completion is triggered explicitly below.
const noop = () => {};
class Element extends EventTarget {
  children = [];
  dataset = {};
  classList = {add: noop, remove: noop, toggle: noop};
  style = {setProperty: noop};
  lastElementChild = {style: {}};
  get childElementCount() { return this.children.length; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(key, value) { this[key] = String(value); }
  removeAttribute(key) { delete this[key]; }
  querySelector() { return this; }
  focus() {}
  showModal() { this.open = true; }
  insertAdjacentHTML() {}
  scrollIntoView() {}
}
const elements = new Map();
function get(id) {
  if (!elements.has(id)) elements.set(id, new Element());
  return elements.get(id);
}
let active, pending;
globalThis.window = new EventTarget();
globalThis.document = Object.assign(new EventTarget(), {
  body: new Element(), getElementById: get, createElement: () => new Element()
});
globalThis.Image = class extends Element { constructor() { super(); pending = this; } };
globalThis.ResizeObserver = class { observe() {} };
globalThis.requestAnimationFrame = fn => fn();
globalThis.cancelAnimationFrame = noop;
globalThis.location = new URL(base);
const navigate = (_, title, hash) => { location.hash = hash; };
globalThis.history = {pushState: navigate, replaceState: navigate};
const site = () => active;
const tour = walkthrough({site, stop: noop, showLight: noop, icon: noop, map: {resize: noop},
  campus: {visit: noop, model: {children: []}}, toast: message => assert.fail(message)});
const images = s => [...s.gallery, {src: 'terrain/' + s.id + '.jpg'}];
const album = imageViewer({site, images, match: (s, i) => matchPhoto(s, i, byId), stopRotation: noop});

function checkPhoto(s, i) {
  const item = images(s)[i], label = s.id + ' gallery ' + i;
  const number = links[s.id]?.[i] || 0;
  const transfer = transfers[s.id]?.[i];
  const id = transfer?.[0] ?? s.id;
  assert.equal(item.model, transfer?.[0], label + ' model destination');
  album.open(i);
  const button = get('fromPhoto');
  assert.equal(button.hidden, !number, label);
  assert.equal(button.dataset.site, number ? id : '', label);
  assert.equal(button.dataset.index, number ? number - 1 : '', label);
  assert.equal(get('photoOriginal').href, item.full || item.src, label);
  assert.equal(get('credit').href, item.url, label);
  assert.equal(get('credit').textContent, item.credit, label);
  assert.equal(pending.src, item.full || item.src, label);
  // Exercise failure both before and after the full image is assigned.
  if (i % 2 && item.full) {
    pending.onload();
    assert.equal(get('full').src, item.full, label);
    get('full').onerror();
  } else pending.onerror();
  assert.equal(get('full').src, item.src, label + ' preview fallback');
  const match = matchPhoto(s, i, byId);
  if (!number) return assert.equal(match, null, label);
  const stop = views[id][number - 1];
  assert.equal(match.target, byId[id], label);
  assert.equal(match.index, number - 1, label);
  assert.equal(match.view, stop, label);
  const crop = (i === 13 || i === 14) ? {fl: 1, pittsburgh: 12}[id] : undefined;
  const photo = transfer?.[1] ?? crop ?? i;
  assert.equal(stop.photo, photo, label);
  if (crop) assert.ok(stop.interior, label);
  if (transfer) {
    const {model, ...source} = item;
    assert.deepEqual(source, byId[id].gallery[photo], label);
  }
}

const pickerButtons = () => get('angles').children.flatMap(group => group.children.slice(1));
async function checkStop(s, index) {
  const stop = views[s.id][index], hash = '#' + s.id + '/view/' + (index + 1);
  location.hash = hash;
  const parsed = readLocation();
  assert.deepEqual(parsed, {id: s.id, index}, hash);
  location.hash = '';
  await tour.to(parsed.index);
  assert.equal(location.hash, hash, 'copyable URL for ' + hash);
  assert.equal(get('spotTitle').textContent, stop.title, hash);
  assert.equal(get('tour').dataset.roomReady, stop.interior ? s.id + '/' + stop.photo : undefined, hash);
  const buttons = pickerButtons();
  const list = views[s.id], order = tourOrder(list);
  assert.equal(get('where').textContent, (order.indexOf(index) + 1) + ' / ' + list.length, hash + ' position');
  assert.equal(buttons.length, list.length, hash);
  assert.deepEqual(buttons.map(b => b.children.at(-1)), order.map(i => list[i].title), hash + ' picker titles');
  assert.deepEqual(buttons.map(b => b['aria-pressed'] === 'true'), order.map(i => i === index), hash + ' active stop');
  const ref = s.gallery[stop.photo];
  assert.equal(get('compareStudy').hidden, !ref, hash);
  if (!ref) return;
  get('compareStudy').onclick();
  assert.equal(get('refCredit').href, ref.url, hash);
  assert.equal(get('viewPhoto').dataset.photo, stop.photo, hash);
  assert.equal(get('refImg').src, ref.src, hash);
  assert.equal(pending.src, ref.full, hash);
  pending.onload();
  assert.equal(get('refImg').src, ref.full, hash);
}

const hashes = new Set();
let rooms = 0, matched = 0, photos = 0;
for (const s of sites) {
  active = s;
  assert.equal(s.gallery.length, links[s.id]?.length ?? 0, s.id + ' gallery size');
  const list = views[s.id], indices = list.map((_, i) => i);
  const expectedOrder = [...indices.filter(i => !list[i].interior), ...indices.filter(i => list[i].interior)];
  assert.deepEqual(tourOrder(list), expectedOrder, s.id + ' picker order');
  assert.equal(list.filter(v => v.overview).length, 1, s.id + ' site plan');
  location.hash = '#' + s.id;
  assert.deepEqual(readLocation(), {id: s.id, index: -1});
  for (const suffix of ['/view', '/view/0', '/view/invalid']) {
    location.hash = '#' + s.id + suffix;
    assert.deepEqual(readLocation(), {id: s.id, index: 0}, location.hash);
  }
  await get('visit').onclick();
  assert.equal(location.hash, '#' + s.id + '/view/1');
  for (const [i, stop] of views[s.id].entries()) {
    await checkStop(s, i);
    hashes.add(location.hash);
    if (stop.interior) {
      rooms++;
      assert.equal(links[s.id]?.[stop.photo], i + 1, location.hash);
    }
  }
  // Start with the rooms loaded, then open each item by its visible picker
  // position. The URL must keep the original numeric view ID.
  for (const [position, index] of expectedOrder.entries()) {
    await pickerButtons()[position].onclick();
    const hash = '#' + s.id + '/view/' + (index + 1);
    assert.equal(location.hash, hash, s.id + ' picker position ' + position);
    assert.equal(get('spotTitle').textContent, list[index].title, hash + ' picker destination');
    const next = expectedOrder[(position + 1) % list.length];
    await get('stepNext').onclick();
    assert.equal(location.hash, '#' + s.id + '/view/' + (next + 1), hash + ' next');
    await get('stepBack').onclick();
    assert.equal(location.hash, hash, hash + ' previous');
  }
  for (const [i, image] of s.gallery.entries()) {
    assert.ok(statSync(join(dist, image.src)).isFile(), image.src);
    const path = image.src.replace(/^media\//, 'plates/').replace(/\.webp$/, '');
    const full = new URL(image.full, base).href;
    assert.ok(['.webp', '.jpg', '.png'].some(ext => full === base + path + ext), image.full);
    // Private builds serve previews locally and point at public masters.
    const master = image.full.startsWith(base) ? join(publicDist, image.full.slice(base.length)) : join(dist, image.full);
    assert.ok(statSync(master).isFile(), image.full);
    photos++;
    checkPhoto(s, i);
    if (links[s.id]?.[i]) matched++;
  }
  checkPhoto(s, s.gallery.length); // the extra aerial in every gallery
  for (const i of [-1, s.gallery.length + 1]) assert.equal(matchPhoto(s, i, byId), null, s.id);
}
assert.deepEqual([sites.length, hashes.size, rooms, photos, matched], [40, 343, 39, 142, 131]);

const readme = ['../README.md', '../docs/guide.md'].map(path => readFileSync(new URL(path, import.meta.url), 'utf8')).join('\n');
const documented = new Set();
const aliases = new Map([
  ['Walk through Mesa', 'Campus entrance'], ['See Houston’s airfield', 'Flight apron'],
  ['Johnson Space Center', 'Astronaut memorial'], ['Ellington Airport', 'Flight apron'],
  ['Chapel', 'Inside the chapel']
]);
const markdownLinks = /\[(!\[[^\]]+\]\([^)]+\)|[^\[\]]+)\]\(([^)]+#[^)]+\/view\/[^)]+)\)/g;
for (const [, label, url] of readme.matchAll(markdownLinks)) {
  const {hash} = new URL(url);
  assert.equal(url, base + hash, url);
  assert.ok(hashes.has(hash), 'Documentation links to missing view ' + hash);
  const [id, , number] = hash.slice(1).split('/');
  const title = views[id][number - 1].title;
  const caption = aliases.get(label) ?? label;
  assert.ok(caption.toLowerCase().includes(title.toLowerCase()), label + ' opens ' + title);
  documented.add(hash);
}
const expected = {
  tx: [1,4,5,6,10,12], ellington: [1,2], mesa: [1,3,6], fl: [2,3,6], flagstaff: [5],
  springs: [4], oh: [4], pittsburgh: [1,5,7,17,18,19,20,21,22]
};
const examples = Object.entries(expected).flatMap(([id, ids]) => ids.map(n => '#' + id + '/view/' + n));
assert.deepEqual(documented, new Set(examples), 'Documented tour destinations');
console.log(`Verified ${hashes.size} tour links, ${rooms} interior stops, ${matched} of ${photos} gallery images linked and ${documented.size} documented destinations.`);
