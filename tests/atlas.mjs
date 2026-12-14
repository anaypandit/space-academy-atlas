import {make} from '../dist/models.js';import fs from 'node:fs';
const sites=JSON.parse(fs.readFileSync('dist/data.json'));
for (let site of sites) {
 const group=make(site);
 for(let mesh of group.children){
 for(const [key,attr] of Object.entries(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite),site.id+' invalid '+key);
 const p=mesh.geometry.attributes.position;
 if(!p.array.every(Number.isFinite)||(!mesh.geometry.index&&p.count%3))throw new Error(site.id);
 mesh.geometry.computeBoundingBox();
 const b=mesh.geometry.boundingBox;
 if(!mesh.geometry.index&&Math.max(...b.max.toArray())>site.extent/2)console.log('large',site.id,b)
 }
 console.log(site.id,group.children[0].geometry.attributes.position.count/3)
}
import {descriptions} from '../dist/description.js'
import assert from 'node:assert/strict'
assert.equal(sites.length,41);assert.equal(new Set(sites.map(s=>s.id)).size,41);
assert.equal(new Set(sites.map(s=>s.code)).size,17);
for(let s of sites){
 assert.ok(descriptions[s.id]&&s.coord[0]<-66&&s.coord[0]>-126&&s.coord[1]>24&&s.coord[1]<50);
 for(let url of [s.url,s.reference,...s.gallery.map(i=>i.url)])assert.ok(url.startsWith('https://'));
 for(let src of ['terrain/'+s.id+'.jpg','thumb/'+s.id+'.webp',...s.gallery.map(i=>i.src)])assert.ok(fs.statSync('dist/'+src).size>1200,src)
}
console.log('Verified locations, geometry, descriptions, URLs, '+sites.reduce((n,s)=>n+s.gallery.length,0)+' gallery records')

const cameraCode=fs.readFileSync('dist/app.js','utf8');
const preset=Function(cameraCode.slice(cameraCode.indexOf('const shots='),cameraCode.indexOf('function fitSite'))+'return preset')();
for(const site of sites){
 for(const near of [true,false]){
  const view=preset(site,near);assert.equal(view.length,5);assert.ok(view.every(Number.isFinite));assert.ok(view[0]>0&&view[2]<=71.5);
 }
}
assert.equal(sites.filter(s=>s.rendered).length,11);
console.log('Verified all 82 camera positions, 11 renderings and 30 illustrative sites');
