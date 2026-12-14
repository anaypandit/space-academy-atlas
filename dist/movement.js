import {Vector3,Triangle} from './three.js';

// Broad phase around the camera. Rebuild only after moving several metres.
// Only physical architecture and glass can stop motion. Ignore sprites,
// contact shadows and the sky, and never change the position of a saved view.
export function navigation(model){
 const center=new Vector3(Infinity,Infinity,Infinity);
 const probe=new Vector3(),closest=new Vector3(),motion=new Vector3();
 const sources=model.children.filter((o,i)=>i===0||o.material.defines?.GLAZED)
  .map(m=>m.geometry.attributes.position);
 const t=new Triangle(),near=[];
 function gather(eye){
  center.copy(eye);near.length=0;
  const {x,y,z}=eye,d=10;
  for(const src of sources){
   const data=src.array,stride=src.isInterleavedBufferAttribute?src.data.stride:3;
   for(let i=0,j=0;i<data.length;i+=stride*3,j+=3){
    const a=i+stride,b=a+stride;
    if(data[i]<x-d&&data[a]<x-d&&data[b]<x-d||data[i]>x+d&&data[a]>x+d&&data[b]>x+d)continue;
    if(data[i+1]<y-d&&data[a+1]<y-d&&data[b+1]<y-d||data[i+1]>y+d&&data[a+1]>y+d&&data[b+1]>y+d)continue;
    if(data[i+2]<z-d&&data[a+2]<z-d&&data[b+2]<z-d||data[i+2]>z+d&&data[a+2]>z+d&&data[b+2]>z+d)continue;
    if(data[i+2]<1&&data[a+2]<1&&data[b+2]<1)continue;
    near.push(src,j)
   }
  }
 }
 function free(p,from,r2){
  for(let i=0;i<near.length;i+=2){
   const source=near[i],j=near[i+1];
   t.a.fromBufferAttribute(source,j);
   t.b.fromBufferAttribute(source,j+1);
   t.c.fromBufferAttribute(source,j+2);
   const d=t.closestPointToPoint(p,closest).distanceToSquared(p);
   // Let a camera that starts close to a surface move away from it.
   if(d<r2&&d<t.closestPointToPoint(from,closest).distanceToSquared(from)-1e-9)return false
  }
  return true
 }
 return function step(eye,dx,dy,dz){
  const travel=Math.hypot(dx,dy,dz);
  if(travel<1e-7)return;
  const count=Math.ceil(travel/.20);
  motion.set(dx/count,dy/count,dz/count);
  for(let i=0;i<count;i++){
   if(eye.distanceToSquared(center)>25)gather(eye);
   const r2=Math.min(3,Math.max(.38,eye.z*.058))**2;
   probe.copy(eye).add(motion);
   if(free(probe,eye,r2)){eye.copy(probe);continue}
   // Slide along a façade instead of stopping both axes at a grazing hit.
   for(const axis of ['x','y','z']){
    if(!motion[axis])continue;
    probe.copy(eye);probe[axis]+=motion[axis];
    if(free(probe,eye,r2))eye[axis]=probe[axis]
   }
  }
 }
}
