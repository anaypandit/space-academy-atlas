import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {attachGestures,makeOrbit} from '../dist/gestures.js';
global.maplibregl=createRequire(import.meta.url)('../dist/maplibre.js');
const M=maplibregl.MercatorCoordinate;
global.window=new EventTarget();
global.document={createElement:()=>({style:{}})};
const s=new EventTarget();
Object.assign(s,{appendChild(el){this.pivot=el},getBoundingClientRect:()=>({width:960,height:0,left:330,top:0}),classList:{add(){},remove(){}},closest(){return false}});
let raf=0,frame,actions=[];
global.requestAnimationFrame=fn=>{frame=fn;return ++raf};
global.cancelAnimationFrame=()=>{frame=null};
const map={getCanvas:()=>({focus(){},getBoundingClientRect:()=>({width:960,height:650,left:330,top:0})}),getCanvasContainer:()=>s,getMaxPitch:()=>71.5,getMaxZoom:()=>19.1,getMinZoom:()=>1.45,getVerticalFieldOfView:()=>36.86989765,stop(){},getZoom:()=>16,unproject:()=>[-95.098,29.565],getBearing:()=>21,getPitch:()=>57,easeTo:opts=>actions.push(opts),jumpTo:opts=>actions.push(opts)};
let interrupts=0;
const detach=attachGestures(map,()=>interrupts++);
function send(el,type,x,y,keys={}){
 const e=new Event(type,{cancelable:true});Object.assign(e,{pointerId:1,button:0,clientX:x,clientY:y,buttons:type==='pointerup'?0:1,...keys});el.dispatchEvent(e);return e.defaultPrevented
}
const press=(opts={metaKey:true})=>send(s,'pointerdown',850,250,opts);
const move=(x,y,id=1)=>send(window,'pointermove',x,y,{pointerId:id});
const end=(x,y)=>send(window,'pointerup',x,y);
assert.equal(press({}),false);
assert.equal(press({metaKey:true,pointerType:'touch'}),false);
assert.equal(press(),true);
end(850,250);assert.deepEqual(actions.pop(),{around:[-95.098,29.565],zoom:17,duration:325});
press();move(950,210,5);assert.equal(frame,null);move(950,210);frame();
assert.equal(s.pivot.hidden,false);
let turn=actions.pop();assert.equal(turn.pitch,66);assert.ok(Math.abs(turn.bearing+8)<1e-6);
move(950,45);frame();assert.equal(actions.pop().pitch,71.5);
move(950,65);end(950,65);assert.equal(actions.pop().pitch,67);
assert.equal(s.pivot.hidden,true);assert.equal(actions.length,0);
press({ctrlKey:true});move(850,640);end(850,640);
assert.equal(actions.pop().pitch,0);
press();move(850,390);send(window,'keydown',0,0,{key:'Escape'});end(850,390);
assert.equal(actions.length,0);assert.equal(frame,null);
press();move(852,250);end(852,250);assert.equal(actions.length,0);
press();move(860,264);send(s,'lostpointercapture',860,264);end(860,264);
assert.equal(actions.length,0);assert.equal(s.pivot.hidden,true);
press();end(930,250);assert.ok(Math.abs(actions.pop().bearing+2.2)<1e-6);
detach();
// Verify projection of a fixed point against an independent perspective camera.
const f=325/Math.tan(map.getVerticalFieldOfView()*Math.PI/360);
let error=0,n=0;
for(let height of [0,20,48])for(let x of [60,320,480,900])for(let y of [115,325,560]){
 const pivot=M.fromLngLat([-95.098,29.565],height);
 const orbit=makeOrbit(map,x,y,960,650,()=>pivot);
 for(const angle of [-225,0,26,108,320])for(let phi of [0,14,49,65,71.5]){
  const result=orbit.solve(angle,phi);
  const c=M.fromLngLat(result.center),k=512*2**result.zoom,A=angle*Math.PI/180,P=phi*Math.PI/180;
  const X=(pivot.x-c.x)*k,Y=(pivot.y-c.y)*k,Z=pivot.z*k;
  const xx=X*Math.cos(A)+Y*Math.sin(A),yy=-X*Math.sin(A)+Y*Math.cos(A);
  const d=f-yy*Math.sin(P)-Z*Math.cos(P);
  const px=480+f*xx/d,py=325+f*(yy*Math.cos(P)-Z*Math.sin(P))/d;
  error=Math.max(error,Math.hypot(px-x,py-y));n++;
 }
}
assert.ok(error<.001);
console.log('Passed pointer capture, direct release, dead zone, tilt reversal, escape, ordinary pan and Ctrl tests. Checked '+n+' roof and ground pivots. Maximum drift '+error.toFixed(6)+' px.');
