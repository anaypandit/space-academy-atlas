// Check the active layer's lens before any GPU calls. The mock renderer
// records no pixels, so this can run in Node alongside the geometry tests.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('../dist/', import.meta.url));
const load = file => import(pathToFileURL(join(root,file)));
const {Matrix4,Vector3,Camera,Frustum} = await load('three.js');
const {make,modelLayer} = await load('models.js');
const {views} = await load('viewpoints.js');
const {relief,localPerspective} = await load('scenery.js');
const sites = JSON.parse(readFileSync(join(root,'data.json')));
let total=0, adjusted=0, atGround=0;
const noop=()=>{};
const renderer={resetState:noop,setViewport:noop,setClearColor:noop,clear:noop,render:noop};
const viewport={clientWidth:1200,clientHeight:850};
const map={getZoom:()=>16,getContainer:()=>viewport};
const layer=Object.assign(modelLayer(),{renderer,map,frustum:new Frustum(),matrix:new Matrix4(),camera:new Camera(),inverseLens:new Matrix4()});

function check(label,baseline,eye,ceiling){
 const gl={drawingBufferWidth:viewport.clientWidth,drawingBufferHeight:viewport.clientHeight};
 layer.aerial=eye.z>80;
 layer.model.userData.u.localBox.value.set(eye.x,eye.y,180);
 layer.render(gl,{defaultProjectionData:{mainMatrix:baseline.elements}});
 const result=layer.camera.projectionMatrix;
 for(let i=0;i<16;++i){
  assert.ok(Number.isFinite(result.elements[i]),label+' invalid matrix component');
  if(i%4!==2) assert.equal(result.elements[i],baseline.elements[i],label+' screen projection changed');
 }
 const current=result.clone().invert();
 const orig=baseline.clone().invert();
 total++;
 if(eye.z<=ceiling){
  atGround++;
  assert.ok(result.equals(baseline),label+' shifted while below the model ceiling');
 }
 if(result.equals(baseline))return;
 ++adjusted;
 for(const x of [-1,1])for(const y of [-1,1]){
  const near=new Vector3(x,y,-1).applyMatrix4(current);
  const far=new Vector3(x,y,1).applyMatrix4(current);
  assert.ok(near.z>=ceiling,label+' near plane through model or terrain');
  assert.ok(far.distanceTo(new Vector3(x,y,1).applyMatrix4(orig))<1e-3,label+' far plane moved');
  const ray=near.sub(eye).normalize();
  assert.ok(ray.distanceTo(far.sub(eye).normalize())<1e-7,label+' hit ray changed');
 }
}
for(const site of sites){
 const {id}=site,model=make(site);
 layer.current=id;layer.model=model;layer.walk=null;
 const data=model.userData;
 data.bounds=[]; // Skip the mirror draw. It uses the same projection.
 for(const mesh of model.children){
  const g=mesh.geometry,{plant,species,base,sizing}=g.attributes;
  if(plant||base){
   for(let i=0;i<g.instanceCount;i++){
    const top=plant?2.35*plant.getZ(i)*species.getX(i):base.getZ(i)+sizing.getY(i);
    assert.ok(top<data.ceiling,id+' planting over ceiling');
   }
  }else{
   g.computeBoundingBox();
   assert.ok(g.boundingBox.max.z<data.ceiling,id+' geometry over ceiling');
  }
 }
 // Padded map cameras with a range of pitches and lens offsets.
 for(const pitch of [0,43,71.5])for(const h of [39,720,4600]){
  const t=pitch*Math.PI/180,eye=new Vector3(0,h*Math.tan(t),h);
  // A conventional map camera looks down from above. Reflecting map Y
  // keeps positive Y oriented toward the viewer.
  const q=new Matrix4().set(1,0,0,0,0,-Math.cos(t),Math.sin(t),0,0,Math.sin(t),Math.cos(t),0,0,0,0,1);
  q.multiply(new Matrix4().makeTranslation(0,-eye.y,-eye.z));
  const d=h/Math.cos(t),n=d/75;
  const projection=new Matrix4().makePerspective(-.76*n,.51*n,.34*n,-.31*n,n,5*d).multiply(q);
  check(id+' map '+pitch+' '+h,projection,eye,data.ceiling);
 }
 const grid=relief(new Int16Array(readFileSync(join(root,'region',id+'.bin')).buffer),site.angle*Math.PI/180,site.extent,data.pad);
 grid.computeBoundingBox();
 data.ground.geometry=grid;
 const ceiling=Math.max(data.ceiling,grid.boundingBox.max.z);
 for(const stop of views[id]){
  if(stop.interior)continue;
  for(const photo of [false,true]){
   if(photo&&!site.gallery[stop.photo])continue;
   const cfg=photo?{...stop,...stop.comparison}:stop;
   const eye=new Vector3(...cfg.eye),ray=new Vector3(...cfg.target).sub(eye).normalize();
   const pose={...cfg,eye,yaw:Math.atan2(ray.x,-ray.y),pitch:Math.asin(ray.z)};
   if(photo)pose.compareAspect=site.gallery[stop.photo].width/site.gallery[stop.photo].height;
   layer.walk=pose;
   for(const [w,h] of [[1440,900],[390,844],[844,390]]){
    viewport.clientWidth=w;viewport.clientHeight=h;
    check(id+' '+stop.title,localPerspective(pose,w,h),eye,ceiling);
   }
  }
 }
}
assert.ok(adjusted>sites.length*5&&atGround>sites.length,'insufficient camera coverage');
console.log('Verified '+total+' map and tour projections at '+sites.length+' sites, '+adjusted+' tightened above the scene and '+atGround+' unchanged beneath its ceiling.');

