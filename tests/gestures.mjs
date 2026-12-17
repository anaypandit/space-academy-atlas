import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {attachGestures,makeOrbit,compassControls} from '../dist/gestures.js';
global.maplibregl=createRequire(import.meta.url)('../dist/maplibre.js');
const M=maplibregl.MercatorCoordinate;
global.window=new EventTarget();
global.document={createElement:()=>({style:{}})};
const s=new EventTarget(),classes=new Set();
Object.assign(s,{appendChild(){assert.fail('Orbiting must not add a marker to the map')},getBoundingClientRect:()=>({width:960,height:0,left:330,top:0}),classList:{add:name=>classes.add(name),remove:name=>classes.delete(name)},closest(){return false}});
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
assert.equal(classes.has('inspecting'),true);
let turn=actions.pop();assert.equal(turn.pitch,66);assert.ok(Math.abs(turn.bearing-50)<1e-6);
move(950,45);frame();assert.equal(actions.pop().pitch,71.5);
move(950,65);end(950,65);assert.equal(actions.pop().pitch,67);
assert.equal(classes.has('inspecting'),false);assert.equal(actions.length,0);
press({ctrlKey:true});move(850,640);end(850,640);
assert.equal(actions.pop().pitch,0);
press();move(850,390);send(window,'keydown',0,0,{key:'Escape'});end(850,390);
assert.equal(actions.length,0);assert.equal(frame,null);
press();move(852,250);end(852,250);assert.equal(actions.length,0);
press();move(860,264);send(s,'lostpointercapture',860,264);end(860,264);
assert.equal(actions.length,0);assert.equal(classes.has('inspecting'),false);
press();end(930,250);assert.ok(Math.abs(actions.pop().bearing-44.2)<1e-6);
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
// A Cmd-drag starting near the top edge used to send a close-up kilometres
// away when the requested pitch exhausted the zoom range. Check the actual
// perspective projection and range after clamping on desktop and narrow screens.
const rad=Math.PI/180;
let edges=0,limited=0;
// The last two numbers are the expected projection of map.getCenter().
// Include the floating sidebar, a phone sheet and asymmetric safe areas.
const viewports=[
 [1200,800,{},600,400],
 [390,844,{},195,422],
 [912,414,{},456,207],
 [1200,800,{left:384},792,400],
 [390,844,{bottom:318},195,263],
 [912,414,{left:310,right:60,bottom:94,top:18},581,169],
 [1001,641,{left:0,right:225.5,top:104,bottom:0},387.75,372.5]
];
for(const [w,h,padding,cx,cy] of viewports){
 const lens=h/2/Math.tan(map.getVerticalFieldOfView()*rad/2);
 const near=lens/(512*2**map.getMaxZoom());
 for(const zoom of [1.45,12,16,18,19.1])for(const start of [0,44,57,68,71.5]){
  const camera={...map,getZoom:()=>zoom,getPitch:()=>start,getPadding:()=>padding};
  for(const x of [2,w*.5,w-2])for(const y of [0,10,h*.12,h*.37,h*.5,h*.91])for(const roof of [0,12,38]){
   const pivot=M.fromLngLat([-95.098,29.565],roof);
   const orbit=makeOrbit(camera,x,y,w,h,()=>pivot);
   if(pivot.z>=lens*Math.cos(start*rad)/(512*2**zoom)){
    const ground=makeOrbit(camera,x,y,w,h);
    assert.deepEqual(orbit.solve(21,57),ground.solve(21,57));
    continue
   }
   if(orbit.x!==x||orbit.y!==y){
    assert.equal(orbit.x,cx);assert.equal(orbit.y,cy);
    continue
   }
   const cos=Math.cos(start*rad),sin=Math.sin(start*rad);
   const original=(lens/(512*2**zoom)*cos-pivot.z)/(cos+(y-cy)/lens*sin);
   const initial=orbit.solve(map.getBearing(),start);
   assert.ok(Math.abs(initial.zoom-zoom)<1e-8&&initial.pitch===start);
   if(orbit.limit<camera.getMaxPitch())limited++;
   for(const bearing of [-191,21,128])for(const target of [0,37,64,71.5]){
    const r=orbit.solve(bearing,target),c=M.fromLngLat(r.center);
    assert.ok(r.pitch>=0&&r.pitch<=camera.getMaxPitch());
    assert.ok(r.zoom>=camera.getMinZoom()&&r.zoom<=camera.getMaxZoom());
    assert.ok(orbit.limit>=start);
    const X=pivot.x-c.x,Y=pivot.y-c.y;
    const a=bearing*rad,p=r.pitch*rad;
    const side=X*Math.cos(a)+Y*Math.sin(a),along=Y*Math.cos(a)-X*Math.sin(a);
    const d=lens/(512*2**r.zoom)-along*Math.sin(p)-pivot.z*Math.cos(p);
    assert.ok(d>0&&d<=Math.max(near,original*1.5)+1e-13,'pivot depth exceeded safe travel');
    const px=cx+lens*side/d,py=cy+lens*(along*Math.cos(p)-pivot.z*Math.sin(p))/d;
    const drift=Math.hypot(px-x,py-y);
    assert.ok(drift<.001,'edge pivot drifted '+drift+' px');
    error=Math.max(error,drift);edges++
   }
  }
 }
}
assert.ok(limited>0&&edges>80000);
const edgeMap={...map,getPitch:()=>0,getZoom:()=>18};
const edge=makeOrbit(edgeMap,600,10,1200,800);
assert.ok(edge.limit>30&&edge.limit<71.5);
const held=edge.solve(0,71.5);
assert.ok(held.center.distanceTo(maplibregl.LngLat.convert(map.unproject()))<600,'close-up left the campus');
const invalid=makeOrbit(map,480,325,960,650,()=>M.fromLngLat([-95.098,29.565],12000));
assert.ok(Math.abs(invalid.solve(21,57).zoom-16)<1e-8);
// The per-pivot tilt cap must reverse on the very next pointer movement.
map.getZoom=()=>19.1;
send(s,'pointerdown',810,65,{metaKey:true});
move(810,-105);frame();
const peak=actions.pop().pitch;
assert.ok(peak>57&&peak<71.5);
move(810,-95);end(810,-95);
assert.ok(Math.abs(actions.pop().pitch-(peak-2.25))<1e-8);
assert.equal(classes.has('inspecting'),false);
// A stale mesh pick from a cancelled fly-to must not move the camera on grab.
// Generate a point from the current camera to verify valid roof hits still work.
const current={...map,getCenter:()=>[-95.098,29.565],getZoom:()=>17,getPitch:()=>68};
const selected=M.fromLngLat(current.getCenter(),22);
const angle=current.getBearing()*rad,pitch=current.getPitch()*rad;
const D=f/(512*2**current.getZoom()),u=.11,v=-.13;
const depth=(D*Math.cos(pitch)-selected.z)/(Math.cos(pitch)+v*Math.sin(pitch));
const side=u*depth,along=D*Math.sin(pitch)+(v*Math.cos(pitch)-Math.sin(pitch))*depth;
selected.x+=side*Math.cos(angle)-along*Math.sin(angle);
selected.y+=side*Math.sin(angle)+along*Math.cos(angle);
for(const [padding,cx,cy] of [[{},480,325],[{left:362},661,325],[{bottom:289},480,180.5],[{left:260,bottom:155},610,247.5]]){
 const camera={...current,getPadding:()=>padding};
 const x=cx+u*f,y=cy+v*f;
 const aim=hit=>makeOrbit(camera,x,y,960,650,(nx,ny)=>{
  assert.ok(Math.abs(nx*960-x)<1e-7&&Math.abs(ny*650-y)<1e-7,'roof ray must use full-canvas coordinates');
  return hit
 });
 const roof=aim(selected),ground=aim(null);
 const steady=roof.solve(current.getBearing(),current.getPitch());
 assert.ok(steady.center.distanceTo(maplibregl.LngLat.convert(current.getCenter()))<.001);
 assert.notDeepEqual(roof.solve(38,50),ground.solve(38,50));
 const stale=aim(new M(selected.x+.00002,selected.y,selected.z));
 assert.deepEqual(stale.solve(38,50),ground.solve(38,50));
}
// Command-drag, right-drag, and middle-drag have the same sense above and
// below the centre, even if the browser only delivers a final pointerup.
map.getZoom=()=>16;map.getPitch=()=>57;
for(const y of [150,510])for(const dx of [-58,58])for(const dy of [-38,38]){
 const drag=opts=>{
  assert.equal(send(s,'pointerdown',810,y,opts),true);
  assert.equal(send(window,'pointerup',810+dx,y+dy,opts),true);
  return actions.pop()
 };
 const cmd=drag({metaKey:true});
 assert.ok(Math.abs(cmd.bearing-(21+.29*dx))<1e-9);
 assert.ok(Math.abs(cmd.pitch-(57-.225*dy))<1e-9);
 for(const opts of [{ctrlKey:true},{button:1},{button:2}])assert.deepEqual(drag(opts),cmd);
}
const reconfigured=[];
let enabled=true;
map.scrollZoom={isEnabled:()=>enabled,disable(){enabled=false},enable(opts){enabled=true;reconfigured.push(opts)}};
map.getPitch=()=>71.5;
map.unproject=point=>point;
send(s,'pointerdown',426,1,{metaKey:true});end(426,1);
assert.deepEqual(actions.pop(),{around:[480,325],zoom:17,duration:325});
send(s,'pointerdown',426,240,{metaKey:true});end(426,240);
assert.deepEqual(actions.pop(),{around:[96,240],zoom:17,duration:325});
// The native wheel event stays unmodified and enabled for trackpads too.
map.unproject=current.unproject;
press();move(880,250);assert.equal(classes.has('inspecting'),true);
assert.equal(send(s,'wheel',426,1,{deltaY:-100}),false);
assert.equal(classes.has('inspecting'),false);assert.equal(frame,null);
send(s,'wheel',426,2,{deltaY:-.83,ctrlKey:true});
send(s,'wheel',426,250,{deltaY:.73});
send(s,'wheel',426,260,{deltaY:1.47});
assert.deepEqual(reconfigured,[{around:'center'},true]);
enabled=false;send(s,'wheel',426,1,{deltaY:1});assert.equal(enabled,false);
assert.equal(press({}),false);
assert.equal(send(s,'dblclick',426,1),true);
assert.deepEqual(actions.pop(),{zoom:17,duration:300});
assert.equal(send(s,'dblclick',426,250),false);
// Changing the sidebar or phone sheet does not resize the canvas. Horizon
// checks, the orbit anchor and click shortcuts must all follow new padding.
let padding={left:354,bottom:72};
map.getPadding=()=>padding;
send(s,'pointerdown',426,1,{button:2});move(441,7);
const padded=makeOrbit(map,96,1,960,650);
assert.deepEqual([padded.x,padded.y],[657,289]);
send(window,'pointerup',441,7,{button:2});
assert.ok(actions.pop().pitch<71.5);
map.unproject=point=>point;
send(s,'pointerdown',426,1,{ctrlKey:true});end(426,1);
assert.deepEqual(actions.pop(),{around:[657,289],zoom:17,duration:325});
send(s,'pointerdown',426,1,{button:1});send(window,'pointerup',426,1,{button:1});
assert.deepEqual(actions.pop(),{center:[657,289],duration:300});
send(s,'pointerdown',426,72,{metaKey:true});end(426,72);
assert.deepEqual(actions.pop(),{around:[96,72],zoom:17,duration:325});
assert.equal(press({}),false);
assert.equal(send(s,'dblclick',426,72),false);
assert.equal(send(s,'dblclick',426,1,{shiftKey:true}),true);
assert.deepEqual(actions.pop(),{zoom:15,duration:300});
enabled=true;reconfigured.length=0;
send(s,'wheel',426,1,{deltaY:-.7});
padding={bottom:315};
send(s,'wheel',426,1,{deltaY:-.7});
assert.deepEqual(reconfigured,[{around:'center'},true]);
assert.equal(send(s,'dblclick',426,1),false);
send(s,'pointerdown',426,1,{ctrlKey:true});end(426,1);
assert.deepEqual(actions.pop(),{around:[96,1],zoom:17,duration:325});
// The compass must include the first angular movement, even on quick flicks.
const buttons={compass:{firstElementChild:{style:{}}}},listeners={};
document.getElementById=id=>buttons[id]??={dataset:{},setAttribute(k,v){this[k]=v}};
const controls={...map,on(k,fn){listeners[k]=fn},getPitch:()=>0,isRotating:()=>false,isZooming:()=>false};
const shortcuts=compassControls(controls,()=>{});
const compass=buttons.compass;
const needle=compass.firstElementChild,tilt=buttons.tilt;
assert.equal(needle.style.transform,'rotate(-21deg)');
assert.equal(tilt.textContent,'3D');assert.equal(tilt.dataset.tip,'Tilt the map');
assert.match(tilt['aria-label'],/3D/);
controls.getPitch=()=>46;controls.getBearing=()=>-42;listeners.move();
assert.equal(needle.style.transform,'rotate(42deg)');
assert.equal(tilt.textContent,'2D');assert.equal(tilt.dataset.tip,'View from above');
assert.match(tilt['aria-label'],/2D/);
tilt.onclick();assert.equal(actions.pop().pitch,0);
controls.getPitch=()=>0;controls.getBearing=()=>21;listeners.move();
tilt.onclick();assert.equal(actions.pop().pitch,46);
assert.match(tilt['aria-label'],/3D/);
Object.assign(compass,{getBoundingClientRect:()=>({left:100,top:100,width:40,height:40}),setPointerCapture(){}});
const pointer=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y});
compass.onpointerdown(pointer(120,104));compass.onpointermove(pointer(136,120));
assert.deepEqual(actions.pop(),{bearing:-69});
compass.onpointerup(pointer(136,120));compass.onclick({detail:1});
assert.equal(actions.length,0);
compass.onpointerdown(pointer(120,104));compass.onpointerup(pointer(104,120));
assert.deepEqual(actions.pop(),{bearing:111});
// A keyboard activation after dragging still resets north and tilt together.
controls.getPitch=()=>33;
compass.onclick({detail:0});
const reset=actions.pop();assert.equal(reset.bearing,0);assert.equal(reset.pitch,0);
shortcuts.reset('bearing');
const north=actions.pop();assert.equal(north.bearing,0);assert.equal(north.pitch,33);
shortcuts.reset('pitch');
const level=actions.pop();assert.equal(level.bearing,21);assert.equal(level.pitch,0);
shortcuts.stepPitch(60);assert.equal(actions.pop().pitch,71.5);
shortcuts.stepPitch(-60);assert.equal(actions.pop().pitch,0);
buttons.turnLeft.onclick();assert.equal(actions.pop().bearing,111);
buttons.turnRight.onclick();assert.equal(actions.pop().bearing,-69);
console.log('Passed padded roof, horizon zoom, wheel, trackpad, right-drag and compass checks.');
console.log('Checked '+edges+' constrained projections, including '+limited+' near-horizon tilt caps.');
console.log('Passed pointer capture, direct release, dead zone, tilt reversal, escape, ordinary pan and Ctrl tests. Checked '+n+' roof and ground pivots. Maximum drift '+error.toFixed(6)+' px.');
