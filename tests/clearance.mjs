// Check tree locations against final scene geometry. Run with Node.js 22+.
// node tests/clearance.mjs [dist] [campus ...] [--json report.json] [--shrubs] [--strict]
// Tree coordinates come from the final GPU instance attributes, after all
// local rotations. A high finding requires both a center intersection and
// coverage around the trunk. "check" denotes a possible edge or obstruction.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';

const args=process.argv.slice(2);
function flag(key,parameter=false){
 const index=args.indexOf(key);
 if(index<0)return;
 if(!parameter){args.splice(index,1);return true}
 const value=args.splice(index,2)[1];
 assert(value,'Missing value after '+key);
 return value
}
const output=flag('--json',true),strict=flag('--strict'),shrubs=flag('--shrubs');
const dist=args.length?resolve(args.shift()):fileURLToPath(new URL('../dist/',import.meta.url));
const {make}=await import(pathToFileURL(join(dist,'models.js')));
const all=JSON.parse(readFileSync(join(dist,'data.json')));
const sites=args.length?args.map(id=>{
 const site=all.find(site=>site.id===id);
 assert(site,'Unknown campus '+id);
 return site
}):all;
const n=v=>Math.round(v*1000)/1000;
const ring=Array.from({length:16},(_,j)=>[Math.cos(j*Math.PI/8),Math.sin(j*Math.PI/8)]);
const oct=ring.filter((_,i)=>!(i%2));
const cell=x=>Math.floor(x/12);
const key=(x,y)=>x+y*65536;
const srgb=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055));
const colorOf=(color,i)=>'#'+[0,1,2].map(k=>srgb(color[i+k]).toString(16).padStart(2,'0')).join('');
const isWater=(type,c,i)=>type===5&&c[i+2]>c[i]; // some trim shares the stream's material
function isRoad(type,c,i){
 if(type!==4)return false;
 const r=srgb(c[i]),g=srgb(c[i+1]),b=srgb(c[i+2]);
 // Desert earth and green medians also use stone texture.
 return Math.max(r,g,b)-Math.min(r,g,b)<=19
}
function plants(model){
 const rows=[];
 for(const mesh of model.children){
  const {geometry:g,material:m}=mesh;
  const {plant,species,base,sizing}=g.attributes;
  if(m.defines.FOLIAGE){
   for(let i=0;i<g.instanceCount;i++){
    const r=plant.getZ(i);
    rows.push({i,x:plant.getX(i),y:plant.getY(i),r,h:r*species.getX(i)*2.35,z:0,shrub:false})
   }
  }else if(shrubs&&m.defines.DETAIL){
   for(let i=0;i<g.instanceCount;i++){
    // Do not treat small bank grasses and low border shrubs as trees.
    if(sizing.getY(i)<1.25||base.getZ(i)>1)continue;
    rows.push({i,x:base.getX(i),y:base.getY(i),r:sizing.getX(i)/2,h:sizing.getY(i),z:base.getZ(i),shrub:true})
   }
  }
 }
 return rows
}

function inspect(site){
 const model=make(site),geometry=model.children[0].geometry;
 const {position:{array:p},surface:{array:s},pigment:{array:c}}=geometry.attributes;
 const roots=plants(model);
 // Index only occupied cells and their immediate neighbors. The farthest
 // point in the walk continuity test is 8 m from a root.
 const cells=new Map();
 for(const {x,y} of roots){
  const u=cell(x),v=cell(y);
  for(let a=u-1;a<=u+1;a++)for(let b=v-1;b<=v+1;b++){
   const k=key(a,b);
   if(!cells.has(k))cells.set(k,[])
  }
 }
 for(let i=0;i<p.length;i+=9){
  const x=p[i],y=p[i+1],a=p[i+3]-x,b=p[i+4]-y,c=p[i+6]-x,d=p[i+7]-y;
  if(Math.abs(a*d-b*c)<.001)continue;
  const x0=cell(x+Math.min(0,a,c)),x1=cell(x+Math.max(0,a,c));
  const y0=cell(y+Math.min(0,b,d)),y1=cell(y+Math.max(0,b,d));
  for(let u=x0;u<=x1;u++)for(let v=y0;v<=y1;v++)cells.get(key(u,v))?.push(i)
 }
 // Interpolate z at the probe, rather than assuming the whole triangle is
 // level or using a building's rectangular bounds across open courts.
 function sample(x,y,t){
  let floor=-Infinity,base=-1,ceiling=-Infinity,roof=-1,water=-Infinity,above=Infinity;
  for(const i of cells.get(key(cell(x),cell(y)))){
   const X=p[i],Y=p[i+1],Z=p[i+2],a=p[i+3]-X,b=p[i+4]-Y,d=p[i+6]-X,e=p[i+7]-Y;
   const area=a*e-b*d,dx=x-X,dy=y-Y,u=(e*dx-d*dy)/area,v=(a*dy-b*dx)/area;
   if(u<-.000001||v<-.000001||u+v>1.000001)continue;
   const z=Z+(p[i+5]-Z)*u+(p[i+8]-Z)*v,kind=s[i/3];
   if(z>2.35){
    if(kind===2||kind===6||Math.abs(area)<.16)continue;
    if(z<t.z+t.h*.92){
     if(z>=ceiling){ceiling=z;roof=i}
    }else if(z<above)above=z
   }else{
    if(isWater(kind,c,i)&&z>water)water=z;
    if(z>=floor-1e-6){floor=z;base=i}
   }
  }
  const kind=base<0?-1:s[base/3];
  let type='';
  if(isWater(kind,c,base))type='water';
  else if(kind===3||kind===7&&floor>.65){
   if(floor>.17&&c[base]>.275)type='walk'
  }else if(isRoad(kind,c,base))type='road';
  if((type==='road'||type==='walk')&&water>-Infinity&&floor>water+.025)type='bridge';
  if(roof>=0)type='roof';
  return {type,kind,base,floor,ceiling,roof,water,above}
 }
 function diagnose(t){
  const {x,y,r,h,i,z,shrub}=t;
  const m=sample(x,y,t);
  if(!m.type)return;
  // A top layer of turf, mulch or soil masks the underlying road or
  // reflecting pool. High greenery and rooftop gardens have their own
  // supports and do not belong in the unplanted roof count.
  const type=m.type,isRoof=type==='roof';
  const j=isRoof?m.roof:m.base;
  const height=isRoof?m.ceiling:m.floor;
  if(shrub&&t.z>height+.23&&type!=='water')return;
  const around=(points,dist)=>points.map(([u,v])=>sample(x+dist*u,y+dist*v,t));
  const near=around(oct,shrub?Math.max(.71,Math.min(2,r*.55)):.58);
  const span=near.filter(s=>s.type===type).length;
  let high=span>=7;
  if(type==='walk'){
   if(span<6)return;
   // Protect planting rows in broad pedestrian plazas. Require a through
   // walk continuing 8 m both ways, with both sides off that same walk.
   const route=q=>q.type==='walk'&&Math.abs(q.floor-height)<.11;
   const inner=around(ring,1.2).map(route);
   const middle=around(ring,4.1).map(route);
   const outer=around(ring,8).map(route);
   let through=false;
   for(let a=0;a<8;a++){
    const b=a+8,c=(a+4)%16,d=(a+12)%16;
    if(!middle[a]||!middle[b]||!outer[a]||!outer[b])continue;
    if(outer[c]||outer[d]||middle[c]&&middle[d])continue;
    if(inner[c]&&inner[d]){through=true;break}
   }
   if(!through)return;
   high=span===8&&inner.filter(Boolean).length>=14
  }else if(type==='road'){
   if(span<5)return;
   const across=around(oct,1.4).filter(q=>q.type==='road').length;
   high=span===8&&across>=7
  }else if(type==='roof'){
   if(span<3)return;
   // Tiny furniture and broad tree-lined stone benches may be intentional.
   if(height<3.55||m.above<=t.h+.35||s[j/3]===15&&height<5)high=false
  }else if(span<4)return;
  if(shrub&&type==='water'&&t.z<=height+.1&&t.h<1.8)high=false;
  return {i,x:n(x),y:n(y),h:n(h),r:n(r),...(shrub?{shrub:true,base:n(z)}:{}),
    type,quality:high?'high':'check',z:n(height),surface:s[j/3],color:colorOf(c,j),span,triangle:j/9}
 }
 const issues=roots.map(diagnose).filter(Boolean);
 const count={};
 for(const q of issues){
  const label=q.type+(q.quality==='check'?'?':'');
  count[label]=(count[label]||0)+1
 }
 model.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
 const included=roots.filter(t=>t.shrub).length;
 return {id:site.id,trees:roots.length-included,shrubs:included,count,issues}
}
const rows=[];
for(const site of sites){
 const row=inspect(site);
 rows.push(row);
 console.error(row.id,row.trees,row.shrubs,JSON.stringify(row.count))
}
const stats=rows.reduce((a,r)=>{
 a.trees+=r.trees;a.shrubs+=r.shrubs;
 a.high+=r.issues.filter(i=>i.quality==='high').length;
 for(const k in r.count)a.count[k]=(a.count[k]||0)+r.count[k];
 return a
},{trees:0,shrubs:0,high:0,count:{}});
console.error(rows.length,'sites.',stats);
if(output){
 const data=JSON.stringify({...stats,sites:rows},null,1)+'\n';
 if(output==='-')process.stdout.write(data);
 else writeFileSync(output,data)
}
if(strict&&stats.high)process.exitCode=1;
