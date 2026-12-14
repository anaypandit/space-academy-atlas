import {Vector3,Triangle} from './three.js';

const eyeRadius=.38,standingHeight=1.72;
const bodyRadius=.25,stepHeight=.24,bodyDepths=[.45,.88,1.21];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const minHeight=room=>Math.min(room.eye[2],(room.floor??0)+1.25);

// Work in the room's own coordinates. Bounds and the circle are absolute,
// while a radius is measured from the original camera. Keep a low saved
// viewpoint intact when walking horizontally or returning to the photo.
export function constrainRoom(room,eye){
 let x=eye.x??eye[0],y=eye.y??eye[1],z=eye.z??eye[2];
 const {bounds,circle,radius}=room,[x0,y0,z0]=room.eye;
 if(bounds){
  x=clamp(x,bounds[0],bounds[2]);
  y=clamp(y,bounds[1],bounds[3])
 }
 if(circle){
  const [cx,cy,r]=circle;
  const d=Math.hypot(x-cx,y-cy);
  if(d>r){
   const a=cx+(x-cx)*r/d,b=cy+(y-cy)*r/d;
   if(bounds&&(a<bounds[0]||a>bounds[2]||b<bounds[1]||b>bounds[3])){
    // The centre of a partly accessible circular hall may be outside the
    // permitted rectangle. Intersect the ray from the saved view instead.
    const dx=(x-x0),dy=(y-y0),len=Math.hypot(dx,dy);
    const u=x0-cx,v=y0-cy,along=(u*dx+v*dy)/len;
    const k=(Math.sqrt(Math.max(0,along*along+r*r-u*u-v*v))-along)/len;
    x=x0+dx*k;y=y0+dy*k
   }else{x=a;y=b}
  }
 }
 // Moving towards the saved view stays inside both convex regions.
 if(radius!=null){
  const d=Math.hypot(x-x0,y-y0);
  if(d>radius){x=x0+(x-x0)*radius/d;y=y0+(y-y0)*radius/d}
 }
 const top=Math.max(z0,(room.ceiling??Infinity)-eyeRadius);
 return [x,y,clamp(z,minHeight(room),top)]
}

// Model triangles are emitted in spatial groups. A tiny cached table of
// contiguous bounds skips whole buildings in long outdoor traversals.
// Weak keys release this cache with the scene when switching campuses.
const collisionPages=new WeakMap();
function pages(src){
 let cache=collisionPages.get(src);
 if(cache)return cache;
 const a=src.array,stride=src.isInterleavedBufferAttribute?src.data.stride:3;
 const n=192,table=new Float64Array(Math.ceil(src.count/n)*8);
 let ceiling=0;
 for(let first=0,k=0;first<src.count;first+=n,k+=8){
  const end=Math.min(src.count,first+n);
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let i=first*stride;i<end*stride;i+=stride){
   x0=Math.min(x0,a[i]);x1=Math.max(x1,a[i]);
   y0=Math.min(y0,a[i+1]);y1=Math.max(y1,a[i+1]);
   z0=Math.min(z0,a[i+2]);z1=Math.max(z1,a[i+2])
  }
  table.set([first,end,x0,y0,z0,x1,y1,z1],k);
  ceiling=Math.max(ceiling,z1)
 }
 cache={src,table,stride,ceiling};collisionPages.set(src,cache);return cache
}
export function outdoorLimits(site,origin,[x,y,z]){
 // Use local site coordinates. Long-range reference cameras can be above
 // the perimeter, so never snap them to the ground on the first keypress.
 const span=site.extent/2;
 const east=Math.max(span,Math.abs(origin.x)),south=Math.max(span,Math.abs(origin.y));
 return [clamp(x,-east,east),clamp(y,-south,south),
  clamp(z,Math.min(standingHeight,origin.z),Math.max(span,origin.z+120))]
}
// Terrain may replace the initial flat ground after navigation starts.
// Leave the original campus datum in force over lower ground and water.
export function outdoorFloor(terrain,eye){
 return standingHeight+Math.max(0,terrain?.userData?.heightAt?.(eye.x,eye.y)??0)
}
// Broad phase around the camera. Rebuild only after moving several metres.
// Only physical architecture and glass can stop motion. Ignore sprites,
// contact shadows and the sky, and never change the position of a saved view.
export function navigation(model){
 const room=model.userData?.room;
 // Indoor scenes contain a high density of small fittings. Use a tighter
 // neighbourhood and a constant eye radius even on elevated floors.
 const refresh=room?1.5:5,range=room?2.25:10;
 // A short chain of overlapping spheres keeps a standing visitor on the
 // near side of seats, tables and glass balustrades. The lowest sphere
 // clears ordinary thresholds and rises with the camera during flight.
 const below=room?(room.floor??0)+stepHeight:1;
 const low=below+bodyRadius;
 const depth=room?bodyDepths[bodyDepths.length-1]:0;
 const body=room?bodyDepths.map(offset=>({
  offset,at:new Vector3(),was:new Vector3(),reach2:(offset+bodyRadius)**2
 })):[];
 const center=new Vector3(Infinity,Infinity,Infinity);
 const probe=new Vector3(),closest=new Vector3(),motion=new Vector3();
 const sources=model.children.filter((o,i)=>i===0||o.material.defines?.GLAZED)
  .map(m=>m.geometry.attributes.position);
 let index=null;
 let terrain,follow;
 function settle(p){
  if(!terrain)return;
  const floor=outdoorFloor(terrain,p);
  p.z=follow?floor:Math.max(p.z,floor)
 }
 const t=new Triangle(),near=[];
 function gather(eye){
  center.copy(eye);near.length=0;
  const {x,y,z}=eye,d=range;
  index??=sources.map(pages);
  for(const {src,table,stride,ceiling} of index){
   if(z-d-depth>ceiling)continue;
   const data=src.array;
   for(let k=0;k<table.length;k+=8){
    if(table[k+2]>x+d||table[k+5]<x-d||table[k+3]>y+d||table[k+6]<y-d||
       table[k+4]>z+d||table[k+7]<Math.max(below,z-d-depth))continue;
    for(let j=table[k],i=j*stride;j<table[k+1];i+=stride*3,j+=3){
    const a=i+stride,b=a+stride;
    if(data[i]<x-d&&data[a]<x-d&&data[b]<x-d||data[i]>x+d&&data[a]>x+d&&data[b]>x+d)continue;
    if(data[i+1]<y-d&&data[a+1]<y-d&&data[b+1]<y-d||data[i+1]>y+d&&data[a+1]>y+d&&data[b+1]>y+d)continue;
    if(data[i+2]<z-d-depth&&data[a+2]<z-d-depth&&data[b+2]<z-d-depth||data[i+2]>z+d&&data[a+2]>z+d&&data[b+2]>z+d)continue;
    if(data[i+2]<below&&data[a+2]<below&&data[b+2]<below)continue;
    near.push(src,j)
    }
   }
  }
 }
 function free(p,from,r2){
  // Sliding just one axis around an obstacle can leave a circular room,
  // even when the intended diagonal move was inside it.
  if(room&&(room.circle||room.radius))p.fromArray(constrainRoom(room,p));
  settle(p);
  for(const b of body){
   b.at.copy(p).z=Math.max(low,p.z-b.offset);
   b.was.copy(from).z=Math.max(low,from.z-b.offset)
  }
  let before=r2,after=r2;
  for(let i=0;i<near.length;i+=2){
   const source=near[i],j=near[i+1];
   t.a.fromBufferAttribute(source,j);
   t.b.fromBufferAttribute(source,j+1);
   t.c.fromBufferAttribute(source,j+2);
   const d=t.closestPointToPoint(p,closest).distanceToSquared(p);
   // The outdoor margin grows with altitude. Compare overall clearance
   // inside that margin so a vertical slide can pass the diagonal seam
   // between two triangles of one wall. Keep the physical radius firm.
   if(d<r2){
    const prior=t.closestPointToPoint(from,closest).distanceToSquared(from);
    if((room||d<eyeRadius**2)&&d<prior-1e-9)return false;
    before=Math.min(before,prior);after=Math.min(after,d)
   }
   if(!room||d>(depth+bodyRadius)**2)continue;
   for(const b of body){
    if(d>b.reach2)continue;
    const d2=t.closestPointToPoint(b.at,closest).distanceToSquared(b.at);
    if(d2<bodyRadius**2&&d2<t.closestPointToPoint(b.was,closest).distanceToSquared(b.was)-1e-9)return false
   }
  }
  return after>=before-1e-9
 }
 return function step(eye,dx,dy,dz){
  if(room){
   const [x,y,z]=constrainRoom(room,[eye.x+dx,eye.y+dy,eye.z+dz]);
   dx=x-eye.x;dy=y-eye.y;dz=z-eye.z
  }
  const travel=Math.hypot(dx,dy,dz);
  if(travel<1e-7)return;
  terrain=room?null:model.userData?.terrain;
  follow=terrain&&dz<=0&&eye.z<=outdoorFloor(terrain,eye)+1e-7;
  if(!room&&index&&index.every(s=>s.ceiling+4<Math.min(eye.z,eye.z+dz))){
   eye.x+=dx;eye.y+=dy;eye.z+=dz;settle(eye);return
  }
  const count=Math.ceil(travel/.20);
  motion.set(dx/count,dy/count,dz/count);
  for(let i=0;i<count;i++){
   if(eye.distanceToSquared(center)>refresh*refresh)gather(eye);
   const r2=room?eyeRadius**2:Math.min(3,Math.max(eyeRadius,eye.z*.058))**2;
   probe.copy(eye).add(motion);
   if(free(probe,eye,r2)){eye.copy(probe);continue}
   // Slide along a façade instead of stopping both axes at a grazing hit.
   for(const axis of ['x','y','z']){
    if(!motion[axis])continue;
    probe.copy(eye);probe[axis]+=motion[axis];
    if(free(probe,eye,r2))eye.copy(probe)
   }
  }
 }
}
