// Run with Node.js 22.12+ from any directory. Pass another dist/ as the
// first argument to check a staged copy.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join, relative, resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const dist = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../dist/', import.meta.url));
const read = file => readFileSync(join(dist, file), 'utf8');
const load = file => import(pathToFileURL(join(dist, file)));
const {descriptions} = await load('description.js');
const {matchPhoto, views} = await load('viewpoints.js');
const sites = JSON.parse(read('data.json'));
const byId = Object.fromEntries(sites.map(site => [site.id, site]));
const states = new Map(JSON.parse(read('states.json')).features.map(({properties: p}) => [p.abbr, p.name]));

// Each row is one state submission. Supporting facilities belong to that
// submission. Indiana lists four candidates without naming a lead campus.
const submissions = {
  TX: {main: 'tx', support: 'ellington'},
  FL: {main: 'fl'},
  AZ: {main: 'mesa', option: 'flagstaff', support: 'tempe'},
  PA: {main: 'pittsburgh', option: 'philadelphia', support: 'innovation'},
  CO: {main: 'springs', option: 'thirdcreek sterling heritage'},
  NV: {main: 'reno', option: 'northlv mesquite laughlin nellis'},
  OH: {main: 'oh'},
  CA: {main: 'ca', support: 'moffett'},
  WV: {main: 'bridgeport', option: 'sugargrove'},
  UT: {main: 'ut', option: 'eagle', support: 'kaysville falcon'},
  WA: {main: 'wa', support: 'auburn'},
  VA: {main: 'monroe', support: 'langley wallops'},
  MD: {main: 'md'},
  IN: {candidate: 'grissom leap purdue indy'},
  LA: {main: 'la'},
  AL: {main: 'al'},
  TN: {main: 'tn'}
};
const rendered = new Set([
  'tx', 'fl', 'mesa', 'pittsburgh', 'springs', 'reno', 'oh',
  'ellington', 'flagstaff', 'philadelphia', 'thirdcreek', 'tempe', 'innovation'
]);

// Primary publication, then any additional reference or image publishers.
const publishers = {
  TX: ['space.texas.gov', 'www.fly2houston.com'],
  FL: ['www.spaceflorida.gov', 'cdn.prod.website-files.com'],
  AZ: ['www.arizonaspaceacademy.com', 'azgovernor.gov'],
  PA: ['www.pa.gov', 'ussa.psu.edu'],
  CO: ['drive.google.com'],
  NV: ['goed.nv.gov', 'drive.google.com'],
  OH: ['www.moreno.senate.gov', 'www.wyso.org'],
  CA: ['business.ca.gov', 'ucop.edu'],
  WV: ['wvspaceacademy.com', 'governor.wv.gov'],
  UT: ['www.usu.edu', 'www.deseret.com'],
  WA: ['governor.wa.gov'],
  VA: ['www.governor.virginia.gov'],
  MD: ['commerce.maryland.gov', 'www.vanhollen.senate.gov'],
  IN: ['iedc.in.gov'],
  LA: ['www.opportunitylouisiana.gov'],
  AL: ['governor.alabama.gov'],
  TN: ['www.tn.gov', 'www.teknovation.biz']
};

// Gallery order is also the public photo index used by share links and tours.
// Colorado's Powers and Schriever drawings stay in the Springs appendix.
const artwork = {
  tx: 'tx3 tx2 tx1 tx4 tx5 tx6 tx7 tx8 tx9 tx10 tx11 tx12 tx13 tx14 tx15 tx16',
  ellington: 'tx7 tx6',
  fl: 'flpdf-img125 fl1 fl4 fl5 fl3 flpdf-img135 flpdf-img98 flpdf-img106 flpdf-img109 ' +
      'flpdf-img112 flpdf-img115 flpdf-img116 flpdf-img131 flpdf-img93 flpdf-img94',
  mesa: 'az7 az5 az6 az8 az9 az10 az11 az12 az13 az14 az1 az2 az3 az4',
  tempe: 'az1 az2 az3 az4',
  flagstaff: 'az15 az16 az17 az18 az19',
  pittsburgh: 'origpa4 origpa5 origpa7 origpa8 pa9 origpa10 origpa11 origpa12 origpa13 origpa14 ' +
      'origpa15 origpa16 origpa17 origpa18 origpa19 origpa20 origpa21 origpa22 origpa23 origpa24 ' +
      'origpa26 origpa27 origpa28 origpa29 origpa30 origpa31 origpa32 origpa33 origpa34 pa35 pa36 ' +
      'pa-brochure-31 pa-brochure-32 pa-brochure-33 pa-brochure-34 pa-brochure-35 pa-brochure-36',
  philadelphia: 'papdf-img9 papdf-img16',
  innovation: 'pa35 pa36',
  springs: 'aerial plan-full quad aerial-portrait phases entry courtyard operations lab observatory ' +
      'trail winter commencement plan-initial program growth-2 growth-3 growth-future access parcel ' +
      'context framework powers schriever',
  thirdcreek: 'third-creek-aerial third-creek-overview third-creek-plan third-creek-zoning',
  sterling: 'sterling regional',
  heritage: 'heritage regional',
  reno: 'aquila-aerial aquila-legend aquila-night aquila-ceremonial aquila-classrooms aquila-research',
  oh: 'gate aerial hall lab',
  ca: 'bay',
  moffett: 'bay',
  bridgeport: 'charles-pointe'
};

// Only the parent copy of an exterior image can point to a second site.
// Both lounge images and the shared regional maps stay in their own galleries.
const destinations = {
  tx: {tx6: 'ellington', tx7: 'ellington'},
  mesa: {az1: 'tempe', az2: 'tempe', az4: 'tempe'},
  pittsburgh: {pa35: 'innovation', pa36: 'innovation'}
};

function checkSource(value, hosts, label) {
  const url = new URL(value);
  assert.ok(url.protocol === 'https:' && !url.username && !url.password &&
    hosts.includes(url.host), `${label} unapproved source ${value}`);
  return url;
}

// Drive hosts unrelated projects too. Verify the specific documents used
// by the state submissions, including the order of Nevada's six images.
const springsDocument = '/file/d/1e0T4DPnL8JlvzdM0O9t7hsUeWaW9KDaG/view';
const coloradoAppendix = '/file/d/1KCHk0EEa-fN2PMOo3X0c9pE9cnRpDSkj/view';
const aquilaFolder = '/drive/folders/1v_ogXpTJU_9XeTeNkUJqJpQGPGx9vszI';
const aquilaFiles = [
  '13Wq2zNUFW1eNd9FAfPJtAQdf0Cs2q_QV', '1NSFki3Tg7F0AlYhUj1PQDkrv3ZALq5l_',
  '1PYUDTQdkfY4zvXcUG6qyhpiSYk5GBRZy', '1VOict1KbYYCXDE_Tj-3GfRujyA2qtxmL',
  '1o3bCTcdrvOKvMkP01mw8UZmdzyRLW2ZB', '1d_KThlfMalOuiUrnOQjOijInzqV_2wA1'
];
const brochurePages = [7, 21, 18, 18, 18, 23];

const images = new Map();
function checkGallery({id, code, gallery}) {
  const names = artwork[id]?.split(' ') ?? [];
  assert.ok(Array.isArray(gallery), `${id} missing gallery`);
  assert.equal(gallery.length, names.length, `${id} gallery size`);
  for (const [index, name] of names.entries()) {
    const {model, ...photo} = gallery[index];
    const path = `${code.toLowerCase()}/${name}`;
    assert.equal(photo.src, `media/${path}.webp`, `${id} photo ${index}`);
    assert.match(photo.full, new RegExp(`^plates/${path}\\.(webp|jpg|png)$`), photo.src);
    assert.ok(photo.title?.trim() && photo.credit?.trim(), `${photo.src} missing title or credit`);
    const url = checkSource(photo.url, publishers[code], photo.src);
    if (code === 'TX') assert.equal(photo.url, byId.tx.url + '#page=' + name.slice(2), photo.src);
    if (code === 'AZ') assert.equal(photo.url, 'https://www.arizonaspaceacademy.com/#campus', photo.src);
    if (id === 'pittsburgh' && name.startsWith('pa-brochure-')) {
      assert.equal(photo.full, `plates/pa/pa-brochure-${index}.png`);
      assert.equal(url.host, 'ussa.psu.edu');
      assert.ok(url.pathname.endsWith('/ussa-penn-state-pittsburgh-brochure.pdf'), photo.src);
      assert.equal(url.hash, '#page=' + brochurePages[index - 31], photo.src);
    }
    if (code === 'CO') {
      const appendix = id !== 'springs' || name === 'powers' || name === 'schriever';
      assert.equal(url.pathname, appendix ? coloradoAppendix : springsDocument, photo.src);
    }
    if (code === 'NV') {
      assert.equal(url.host, 'drive.google.com');
      assert.equal(url.pathname, `/file/d/${aquilaFiles[index]}/view`, photo.src);
    }
    assert.equal(model, destinations[id]?.[name], `${id} model link for ${photo.src}`);
    if (images.has(photo.src)) assert.deepEqual(photo, images.get(photo.src), `${photo.src} conflicting credits`);
    images.set(photo.src, photo);
  }
}

function checkSite(id, code, kind) {
  const site = byId[id];
  assert.ok(site, `missing ${code} ${kind} site ${id}`);
  assert.equal(site.code, code, `${id} submission`);
  assert.equal(site.kind, kind, `${id} location role`);
  assert.equal(site.state.toUpperCase(), states.get(code), `${id} state label`);
  assert.equal(site.rendered, rendered.has(id), `${id} rendering status`);
  assert.ok(site.city?.trim() && site.place?.trim() && site.note?.trim() && descriptions[id]?.trim(),
    `${id} missing location details`);
  assert.ok(site.coord.length === 2 && site.coord.every(Number.isFinite), `${id} coordinate pair`);
  const [lon, lat] = site.coord;
  assert.ok(lon > -126 && lon < -66 && lat > 24 && lat < 50, `${id} coordinates`);
  assert.ok([site.angle, site.extent, site.size].every(Number.isFinite) &&
    site.size > 0 && site.extent >= 2 * site.size, `${id} orientation or terrain extent`);
  const [primary, secondary = primary] = publishers[code];
  const samePublisher = id === 'tx' || id === 'sugargrove' || (code === 'NV' && id !== 'reno');
  const proposal = checkSource(site.url, [primary], `${id} proposal`);
  const reference = checkSource(site.reference, [samePublisher ? primary : secondary], `${id} reference`);
  if (kind === 'support') {
    assert.equal(site.url.split('#')[0], byId[submissions[code].main].url, `${id} parent submission`);
  }
  if (code === 'CO') {
    assert.equal(proposal.pathname, id === 'springs' ? springsDocument : coloradoAppendix, id);
    assert.equal(reference.pathname, proposal.pathname, id);
  }
  if (id === 'reno') assert.equal(reference.pathname, aquilaFolder);
  if (id === 'tn') assert.equal(reference.pathname, '/tennessee-throws-its-hat-in-the-ring-for-the-u-s-space-academy/');
  checkGallery(site);
}

function checkFiles(dir, expected) {
  const files = readdirSync(join(dist, dir), {recursive: true, withFileTypes: true})
    .filter(entry => entry.isFile() && entry.name !== '.DS_Store')
    .map(entry => relative(dist, join(entry.parentPath, entry.name)).split(sep).join('/'));
  assert.deepEqual(files.sort(), expected.sort(), `${dir} missing or unlisted assets`);
  for (const file of files) assert.ok(statSync(join(dist, file)).size > 1200, `${file} truncated`);
}

function checkPins() {
  // Small shifts within each campus are fine. A shared photo must never
  // put a supporting campus at its parent's coordinates.
  for (const [id, city, lon, lat, radius] of [
    ['tx', 'Houston', -95.098, 29.563, 1.5],
    ['ellington', 'Houston', -95.160, 29.596, 1.5],
    ['mesa', 'Mesa', -111.6779, 33.2939, 1.5],
    ['tempe', 'Tempe', -111.91431, 33.42836, .25],
    ['pittsburgh', 'Pittsburgh', -80.235, 40.4778, 1.5],
    ['innovation', 'Oakdale', -80.18922, 40.42477, .6],
    ['ca', 'San Francisco', -122.45853, 37.80033, 1.5],
    ['moffett', 'Mountain View', -122.059, 37.415, 1.5]
  ]) {
    const site = byId[id];
    assert.equal(site.city, city, `${id} city`);
    const longitudeScale = Math.round(111.32 * Math.cos(lat * Math.PI / 180));
    const km = Math.hypot((site.coord[0] - lon) * longitudeScale, (site.coord[1] - lat) * 111);
    assert.ok(km < radius, `${id} pin outside its ${city} campus`);
  }
}

function checkSharedGalleries() {
  const {tx, ellington, mesa, tempe, pittsburgh, innovation, ca, moffett} = byId;
  assert.equal(ellington.url, tx.url + '#page=6');
  assert.equal(ellington.gallery[0].url, tx.url + '#page=7');
  assert.equal(ellington.gallery[1].url, tx.url + '#page=6');
  // Image order differs between the galleries and need not match the
  // view order. Check the photo and public stop numbers independently.
  for (const [parent, source, local, image, stop] of [
    [tx, 6, ellington, 0, 0], [tx, 5, ellington, 1, 1],
    [mesa, 10, tempe, 0, 0], [mesa, 11, tempe, 1, 1], [mesa, 13, tempe, 3, 2],
    [pittsburgh, 29, innovation, 0, 2], [pittsburgh, 30, innovation, 1, 3]
  ]) {
    const label = parent.gallery[source].src;
    assert.equal(local.gallery[image].src, label, `${local.id} gallery order`);
    for (const [site, photo] of [[parent, source], [local, image]]) {
      const match = matchPhoto(site, photo, byId);
      assert.equal(match?.target, local, `${site.id} ${label} destination`);
      assert.equal(match.index, stop, `${site.id} ${label} stop`);
      assert.equal(match.view, views[local.id][stop], `${site.id} ${label} camera`);
      assert.equal(match.view.photo, image, `${site.id} ${label} comparison`);
      assert.ok(!match.view.interior, `${label} must open an exterior`);
    }
    assert.ok(views[parent.id].every(view => view.photo !== source), `${label} belongs at ${local.id}`);
  }

  // Mesa's existing lounge link and Tempe's local alias both open the
  // same room. Returning from either one must keep the active campus.
  assert.deepEqual(tempe.gallery[2], mesa.gallery[12], 'shared Horizon Bay lounge');
  for (const [site, photo, stop] of [[mesa, 12, 9], [tempe, 2, 6]]) {
    const match = matchPhoto(site, photo, byId);
    assert.equal(match?.target, site, `${site.id} lounge destination`);
    assert.equal(match.index, stop, `${site.id} lounge stop`);
    assert.equal(match.view, views[site.id][stop], `${site.id} lounge camera`);
    assert.ok(match.view.interior, `${site.id} lounge must open an interior`);
    assert.equal(match.view.site, site.id);
    assert.equal(match.view.photo, photo);
  }
  assert.equal(views.tempe[6].sourceRoom, views.mesa[9], 'Tempe lounge must reuse the Mesa room');
  assert.deepEqual(ca.gallery[0], moffett.gallery[0], 'shared California regional map');
  for (const site of [ca, moffett]) {
    assert.equal(matchPhoto(site, 0, byId), null, `${site.id} regional map is reference-only`);
  }
}

function checkPresets() {
  // Evaluate the real map preset function without loading the browser UI.
  const source = read('app.js');
  const start = source.indexOf('const shots=');
  const end = source.indexOf('function fitSite', start);
  assert.ok(start >= 0 && end > start, 'cannot locate map presets in app.js');
  const {shots, preset} = Function(source.slice(start, end) + '\nreturn {shots, preset}')();
  for (const id of Object.keys(shots)) assert.ok(Object.hasOwn(byId, id), `unknown map preset ${id}`);
  for (const id of rendered) assert.ok(Object.hasOwn(shots, id), `missing map preset ${id}`);
  for (const site of sites) {
    for (const close of [false, true]) {
      const view = preset(site, close);
      assert.ok(view.length === 5 && view.every(Number.isFinite), `${site.id} invalid preset`);
      assert.ok(view[0] > 0 && view[2] >= 0 && view[2] <= 71.5, `${site.id} preset span or pitch`);
    }
  }
}

assert.equal(sites.length, 40);
assert.equal(new Set(sites.map(s => s.code)).size, 17);
assert.equal(new Set(sites.map(s => s.coord.join(','))).size, sites.length, 'duplicate map coordinates');
const ids = [];
for (const [code, submission] of Object.entries(submissions)) {
  for (const [kind, group] of Object.entries(submission)) {
    for (const id of group.split(' ')) {
      ids.push(id);
      checkSite(id, code, kind);
    }
  }
}
assert.deepEqual(sites.map(s => s.id).sort(), ids.sort(), 'official location IDs');
assert.deepEqual(Object.keys(descriptions).sort(), ids, 'location descriptions');
assert.equal(sites.filter(site => site.rendered).length, 13);
const entries = sites.flatMap(site => site.gallery);
assert.equal(entries.length, 142);
assert.equal(images.size, 132);
checkFiles('media', [...images.keys()]);
checkFiles('plates', [...images.values()].map(photo => photo.full));
checkFiles('thumb', ids.map(id => `thumb/${id}.webp`));
checkFiles('terrain', ids.map(id => `terrain/${id}.jpg`));
checkFiles('region', ids.flatMap(id => [`region/${id}.webp`, `region/${id}.bin`]));
checkPins();
checkSharedGalleries();
checkPresets();
console.log(`Verified ${sites.length} locations across ${Object.keys(submissions).length} state submissions, ` +
  `${rendered.size} rendered and ${sites.length - rendered.size} illustrative sites, ${sites.length * 2} presets, ` +
  `${entries.length} gallery entries and ${images.size} distinct images.`);
