// Perspective checks for the two Texas drawings that share a centerline.
// The image points are hand readings, given in pixels on 1600 and 1500 px
// working copies. They constrain the modeled view, not surveyed dimensions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=process.argv[2]?resolve(process.argv[2]):fileURLToPath(new URL('../dist/',import.meta.url));
const load=name=>import(pathToFileURL(join(root,name)));
const {make}=await load('models.js');
const {views}=await load('viewpoints.js');
const {localPerspective}=await load('scenery.js');
const {Vector3}=await load('three.js');
const site=JSON.parse(readFileSync(join(root,'data.json'))).find(s=>s.id==='tx');
const group=make(site);
const xyz=group.children[0].geometry.attributes.position.array;

// Coordinates in the 3D scene are hints for locating specific vertices.
// Compare the actual compiled geometry through the real tour projection.
function vertex([x,y,z]){
 let best=.65**2,pt;
 for(let i=0;i<xyz.length;i+=3){
  const a=xyz[i]-x;
  if(a*a>best)continue;
  const d=a*a+(xyz[i+1]-y)**2+(xyz[i+2]-z)**2;
  if(d<best){best=d;pt=new Vector3().fromArray(xyz,i)}
 }
 assert.ok(pt,`Missing architectural vertex near ${x}, ${y}, ${z}`);
 return pt
}
const pairs=[
 [[-57.84,436.58,23.85],[600,628]],
 [[57.84,436.58,23.85],[1030,631]],
 [[-57.84,349.82,23.85],[648,480]],
 [[57.84,349.82,23.85],[981,481]],
 [[-179.4,319.55,11.11],[340,470]],
 [[-93.78,276.47,11.11],[586,424]],
 [[-59.23,348.36,11.11],[645,509]],
 [[-145.15,393.36,11.11],[351,577]],
 [[-155.425,371.217,11.11],[347,540]],
 [[-91.48,338.12,11.11],[561,494]],
 [[-105.62,308.45,11.11],[539,458]],
 [[-169.47,340.95,11.11],[343,495]],
 [[94.85,285.63,11.11],[1053,436]],
 [[183.15,317.41,11.11],[1308,474]],
 [[143.36,386.78,11.11],[1271,574]],
 [[60.84,351.24,11.11],[992,516]],
 [[-104.8,181.6,16.19],[604,334],[172,656]],
 [[-48.84,205.15,16.19],[714,352],[458,700]],
 [[-82.61,261.56,16.19],[624,398],[217,826]],
 [[-140.25,239.36,16.19],[500,377]],
 [[104.8,182.65,16.19],[1031,335],[1276,656]],
 [[48.84,206.2,16.19],[924,353],[992,700]],
 [[82.61,262.61,16.19],[1017,402],[1232,826]],
 [[142.25,240.41,16.19],[1143,381]],
 [[-47.59,111.7,22.16],[729,281],[500,516]],
 [[47.59,111.7,22.16],[903,282],[946,517]],
 [[-50.2,193,22.16],[712,331],[455,646]],
 [[50.2,193,22.16],[922,331],[998,647]],
 [[-11.72,137.5,20.91],[794,296],[666,553]],
 [[11.72,137.5,20.91],[839,296],[781,554]],
 [[-12.01,175.5,21.78],[792,320],[665,615]],
 [[12.01,175.5,21.78],[841,320],[788,615]],
 [[0,193,12.95],[817,348],[725,692]],
 [[0,193,19.59],[817,336],[725,658]],
 [[-24,193,2.72],[769,369],[598,742]],
 [[24,193,2.72],[865,369],[854,742]],
 [[0,-.82,18.88],[818,234],[721,393]],
 [[-67.6,-242,34.59],[741,141],[524,155]],
 [[67.6,-242,34.59],[898,142],[922,155]],
 [[-68.35,-127.4,34.59],[729,170],[490,232]],
 [[68.35,-127.4,34.59],[909,172],[955,232]],
 [[0,-242,22.86],[819,156],[724,198]],
 [[0,-127.4,22.86],[819,185],[724,268]]
];
for(const [id,photo,width,k] of [[5,0,1600,1],[4,15,1500,2]]){
 const view=views.tx[id-1];
 assert.equal(view.photo,photo);
 const {eye:e,target:t,fov,shift}=view.comparison;
 const eye=new Vector3(...e),ray=new Vector3(...t).sub(eye).normalize();
 const pitch=Math.asin(ray.z),yaw=Math.atan2(ray.x,-ray.y);
 const item=site.gallery[photo],compareAspect=item.width/item.height,height=width/compareAspect;
 const camera=localPerspective({eye,yaw,pitch,shift,fov,compareAspect},width,height);
 const error=[];
 for(const row of pairs)if(row[k]){
  const v=vertex(row[0]).applyMatrix4(camera);
  const [x,y]=row[k],dx=(v.x+1)*width*.5-x,dy=(1-v.y)*height*.5-y;
  const miss=Math.hypot(dx,dy);
  assert.ok(miss<10,`${view.title} misses ${row[0]} by ${miss.toFixed(2)} px`);
  error.push(miss)
 }
 const mean=error.reduce((s,e)=>s+e,0)/error.length;
 assert.ok(mean<4,view.title);
 console.log(`${view.title} at ${width} px, ${error.length} landmarks, mean ${mean.toFixed(2)} px, max ${Math.max(...error).toFixed(2)} px.`)
}
