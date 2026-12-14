import assert from 'node:assert/strict';
import {attachGestures} from '../dist/gestures.js';
const surface=new EventTarget();
Object.assign(surface,{appendChild(el){this.pivot=el},getBoundingClientRect:()=>({width:900,height:640,left:350,top:0}),classList:{add(){},remove(){}},closest(){return false}});
global.window=new EventTarget();
global.document={createElement(){return {style:{}}}};
let raf=0,frame,actions=[];
global.requestAnimationFrame=(fn)=>{frame=fn;return ++raf}
global.cancelAnimationFrame=()=>{frame=null};
let bearing=10,pitch=50;
const map={getCanvas:()=>({focus(){}}),getCanvasContainer:()=>surface,getMaxPitch:()=>73,getMaxZoom:()=>19,stop(){},getZoom:()=>15,unproject:pt=>pt,getBearing:()=>bearing,getPitch:()=>pitch,easeTo(opts){actions.push(opts);bearing=opts.bearing??bearing;pitch=opts.pitch??pitch}};
let interrupts=0;
const detach=attachGestures(map,()=>{interrupts++});
function send(el,type,x,y,keys={}){
 const e=new Event(type,{cancelable:true});Object.assign(e,{button:0,clientX:x,clientY:y,buttons:type==='mouseup'?0:1,...keys});el.dispatchEvent(e);return e.defaultPrevented
}
assert.equal(send(surface,'mousedown',850,250),false);
assert.equal(send(surface,'mousedown',850,250,{metaKey:true}),true);
send(window,'mouseup',850,250);assert.deepEqual(actions.pop(),{center:[500,250],zoom:16,duration:430});
send(surface,'mousedown',850,250,{metaKey:true});send(window,'mousemove',950,210);frame();
assert.equal(surface.pivot.hidden,false);
assert.deepEqual(actions.pop(),{center:[500,250],offset:[50,-70],bearing:-22,pitch:60.6,duration:0,animate:false});
send(window,'mousemove',950,45);send(window,'mouseup',950,45);
assert.equal(actions.pop().pitch,73);actions.length=0;assert.equal(surface.pivot.hidden,true);
send(surface,'mousedown',850,250,{ctrlKey:true});send(window,'mousemove',850,640);send(window,'mouseup',850,640);
assert.equal(actions.pop().pitch,0);actions.length=0;assert.equal(interrupts,3);
send(surface,'mousedown',850,250,{metaKey:true});send(window,'mousemove',850,390);send(window,'keydown',0,0,{key:'Escape'});send(window,'mouseup',850,390);
assert.equal(actions.length,0);assert.equal(frame,null);detach();
console.log('Command-click, orbit, tilt limits, cleanup, Ctrl equivalent and unmodified drag passed.');
