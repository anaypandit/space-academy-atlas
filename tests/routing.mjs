// Node.js 22.12+. Pass an optional dist/ path to check a staged build offline.
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const publicDist = fileURLToPath(new URL('../dist/', import.meta.url));
const dist = process.argv[2] ? resolve(process.argv[2]) : publicDist;
const load = file => import(pathToFileURL(join(dist, file)));
const {matchPhoto, views} = await load('viewpoints.js');
const {walkthrough, readLocation} = await load('visit.js');
const {imageViewer} = await load('gallery.js');
const sites = JSON.parse(readFileSync(join(dist, 'data.json')));
const byId = Object.fromEntries(sites.map(s => [s.id, s]));
const base = 'https://anaypandit.github.io/space-academy-atlas/';

// The gallery positions are zero-based. Values are the published one-based
// view IDs. Zero and omitted trailing entries have no 3D destination.
const links = {
  tx: [5,0,0,0,1,2,1,6,7,8,2,3,9,0,0,4],
  fl: [5,6,2,7,0,0,0,8,9,0,4,0,3,6,6],
  mesa: [4,0,1,2,3,5,6,7,8,9,0,0,10],
  pittsburgh: [0,0,0,0,0,0,0,3,4,1,5,0,6,6,6,7,8,9,10,11,12,13,14,15,16,0,0,0,0,0,0,17,18,19,20,21,22],
  springs: [0,0,1,0,0,2,3,4,5],
  reno: [0,0,0,1,2,3], oh: [1,3,2,4], ellington: [1,2],
  flagstaff: [1,5,6,7], philadelphia: [1], thirdcreek: [2]
};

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
  const transfer = s.id === 'tx' && (i === 5 || i === 6);
  const id = transfer ? 'ellington' : s.id;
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
  assert.equal(match.view, stop, label);
  const crop = (i === 13 || i === 14) ? {fl: 1, pittsburgh: 12}[id] : undefined;
  const photo = transfer ? 6 - i : (crop ?? i);
  assert.equal(stop.photo, photo, label);
  if (crop) assert.ok(stop.interior, label);
  if (transfer) {
    const {model, ...source} = item;
    assert.deepEqual(source, byId[id].gallery[photo], label);
  }
}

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
  const buttons = get('angles').children.flatMap(group => group.children.slice(1));
  assert.equal(buttons.length, views[s.id].length, hash);
  assert.deepEqual(buttons.map(b => b['aria-pressed'] === 'true'), buttons.map((_, i) => i === index), hash);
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
let rooms = 0, matched = 0;
for (const s of sites) {
  active = s;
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
  for (const [i, image] of s.gallery.entries()) {
    assert.ok(statSync(join(dist, image.src)).isFile(), image.src);
    const path = image.src.replace(/^media\//, 'plates/').replace(/\.webp$/, '');
    const full = new URL(image.full, base).href;
    assert.ok(['.webp', '.jpg', '.png'].some(ext => full === base + path + ext), image.full);
    // Private builds serve previews locally and point at public masters.
    const master = image.full.startsWith(base) ? join(publicDist, image.full.slice(base.length)) : join(dist, image.full);
    assert.ok(statSync(master).isFile(), image.full);
    checkPhoto(s, i);
    if (links[s.id]?.[i]) matched++;
  }
  checkPhoto(s, s.gallery.length); // the extra aerial in every gallery
  for (const i of [-1, s.gallery.length + 1]) assert.equal(matchPhoto(s, i, byId), null, s.id);
}
assert.deepEqual([sites.length, hashes.size, rooms, matched], [39, 155, 38, 74]);

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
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
  assert.ok(hashes.has(hash), 'README links to missing view ' + hash);
  const [id, , number] = hash.slice(1).split('/');
  const title = views[id][number - 1].title;
  const caption = label.includes('docs/mesa.jpg') ? 'Campus entrance' : (aliases.get(label) ?? label);
  assert.ok(caption.toLowerCase().includes(title.toLowerCase()), label + ' opens ' + title);
  documented.add(hash);
}
const expected = {
  tx: [1,6], ellington: [1,2], mesa: [1,3,6], fl: [2,3,6], flagstaff: [5],
  springs: [4], oh: [4], pittsburgh: [5,7,17,18,19,20,21,22]
};
const examples = Object.entries(expected).flatMap(([id, ids]) => ids.map(n => '#' + id + '/view/' + n));
assert.deepEqual(documented, new Set(examples), 'README tour destinations');
console.log(`Verified ${hashes.size} tour links, ${rooms} interiors, ${matched} linked gallery images and ${documented.size} README destinations.`);
