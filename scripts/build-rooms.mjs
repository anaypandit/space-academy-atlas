// Regenerate the lazy room catalog from the definitions in dist/interiors/.
// Run with Node.js 22.12+ from any directory. --check never writes files.
import {lstatSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';

const dist = new URL('../dist/', import.meta.url);
const directory = new URL('interiors/', dist);
const output = new URL('rooms.js', dist);
const usage = 'Usage: node scripts/build-rooms.mjs [--check]';
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

function galleries() {
  const records = JSON.parse(readFileSync(new URL('data.json', dist), 'utf8'));
  if (!Array.isArray(records)) throw new Error('Expected a site list in dist/data.json');
  const sites = new Map();
  for (const {id, gallery} of records) {
    if (typeof id !== 'string' || !/^[A-Za-z0-9_-]+$/.test(id) || !Array.isArray(gallery)) {
      throw new Error(`Invalid site ID or gallery in dist/data.json for ${id}`);
    }
    if (sites.has(id)) throw new Error(`Duplicate site ID ${id} in dist/data.json`);
    sites.set(id, gallery);
  }
  return sites;
}

async function collect() {
  const sites = galleries();
  const photos = new Map(), titles = new Map(), rooms = [];
  const files = readdirSync(directory, {withFileTypes: true}).sort((a, b) => compare(a.name, b.name));
  for (const entry of files) {
    const file = entry.name;
    if (file === '.DS_Store') continue;
    if (!entry.isFile() || !/^[A-Za-z0-9_-]+\.js$/.test(file)) {
      throw new Error(`Invalid room module name or file type in dist/interiors/: ${file}`);
    }
    let definitions;
    try {
      definitions = (await import(new URL(file, directory))).rooms;
    } catch (error) {
      throw new Error(`Cannot load ${file}: ${error.message}`);
    }
    if (!Array.isArray(definitions) || !definitions.length) {
      throw new Error(`${file} must export a nonempty rooms array`);
    }
    for (const [index, room] of definitions.entries()) {
      const source = `${file} rooms[${index}]`;
      if (typeof room?.build !== 'function') throw new Error(`${source} needs a build function`);
      const {build, ...config} = room;
      const {site, photo, title} = config;
      const gallery = sites.get(site);
      if (!gallery) throw new Error(`${source} has unknown site ID ${site}`);
      if (!Number.isInteger(photo) || photo < 0 || photo >= gallery.length || !gallery[photo]) {
        throw new Error(`${source} has invalid gallery index ${photo} for ${site}`);
      }
      const owner = gallery[photo].model;
      if (owner && owner !== site) throw new Error(`${source} uses a photo routed to ${owner}`);
      if (typeof title !== 'string' || !title.trim()) throw new Error(`${source} needs a title`);
      const id = `${site}/${photo}`, name = `${site}/${title.trim().toLowerCase()}`;
      if (photos.has(id)) throw new Error(`Duplicate room ${id} in ${source} and ${photos.get(id)}`);
      if (titles.has(name)) throw new Error(`Duplicate title ${title} in ${source} and ${titles.get(name)}`);
      if ('file' in config || 'interior' in config) {
        throw new Error(`${source} must leave file and interior to the catalog generator`);
      }
      if (!isDeepStrictEqual(config, JSON.parse(JSON.stringify(config)))) {
        throw new Error(`${source} contains metadata that cannot be preserved as JSON`);
      }
      photos.set(id, source);
      titles.set(name, source);
      rooms.push({...config, file, interior: true});
    }
  }
  if (!rooms.length) throw new Error('No room definitions found in dist/interiors/');
  // Stop order is part of shared tour links. Avoid locale-dependent sorting.
  return rooms.sort((a, b) => compare(a.site, b.site) || a.photo - b.photo);
}

function render(rooms) {
  return `// Keep room code and high-resolution display textures off the map’s critical path.
export const rooms = [
${rooms.map(room => ' ' + JSON.stringify(room) + ',').join('\n')}
];
const cache=new Map();
export function ensureRoom(view){
 if(!view.interior||view.build)return Promise.resolve(view);
 if(view.sourceRoom)return ensureRoom(view.sourceRoom).then(room=>{view.build=room.build;return view});
 if(!cache.has(view.file))cache.set(view.file,import('./interiors/'+view.file+'?v=7').catch(e=>{cache.delete(view.file);throw e}));
 return cache.get(view.file).then(module=>{
   const room=module.rooms.find(r=>r.photo===view.photo&&r.site===view.site);
   if(!room)throw new Error('Room definition missing');
   view.build=room.build;return view
 })
}
`;
}

async function main(args) {
  if (args.length === 1 && args[0] === '--help') return console.log(usage);
  if (args.length && (args.length !== 1 || args[0] !== '--check')) throw new Error(usage);
  const rooms = await collect();
  const bytes = Buffer.from(render(rooms));
  const previous = lstatSync(output, {throwIfNoEntry: false});
  if (previous && !previous.isFile()) throw new Error('Expected a regular file at dist/rooms.js');
  if (previous && readFileSync(output).equals(bytes)) {
    console.log(`Verified ${rooms.length} rooms in dist/rooms.js`);
  } else if (args[0] === '--check') {
    throw new Error('dist/rooms.js is missing or stale. Run node scripts/build-rooms.mjs to regenerate it.');
  } else {
    writeFileSync(output, bytes);
    console.log(`Wrote ${rooms.length} rooms to dist/rooms.js`);
  }
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
