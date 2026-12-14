// Like holding Command over a globe, dragging always pivots around the grabbed point.
export function attachGestures(map,interrupt){
 const surface=map.getCanvasContainer();
 const pivot=document.createElement('div');
 pivot.id='pivot';pivot.hidden=true;surface.appendChild(pivot);
 let grab=null,frame=0;
 const listen=(event,fn)=>window.addEventListener(event,fn,true);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const pitchLimit=angle=>clamp(angle,0,map.getMaxPitch());
 const velocity=(current,previous,ms)=>clamp((current-previous)/Math.max(10,ms),-1.3,1.3);
 function release(){
  grab=null;pivot.hidden=true;surface.classList.remove('inspecting');
  cancelAnimationFrame(frame);frame=0;
  window.removeEventListener('mousemove',move,true);
  window.removeEventListener('mouseup',end,true);
  window.removeEventListener('keydown',cancel,true);
  window.removeEventListener('blur',release,true)
 }
 function cancel(e){
  if(e.key==='Escape'){e.stopImmediatePropagation();release()}
 }
 function render(){
  frame=0;
  if(!grab)return;
  const {start,bearing,pitch,dx,dy,offset}=grab;
  map.easeTo({
    center:start,offset,bearing:bearing-dx*.32,
    pitch:pitchLimit(pitch-dy*.265),duration:0,animate:false
  })
 }
 function move(e){
  if(!grab)return;
  if(e.buttons===0){release();return}
  e.preventDefault();e.stopImmediatePropagation();
  const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
  if(!grab.dragged&&Math.hypot(dx,dy)<3)return;
  let t=performance.now(),dt=t-grab.time;
  const decay=dt>65?0:.42;
  grab.vx=grab.vx*decay+velocity(dx,grab.dx,dt)*(1-decay);
  grab.vy=grab.vy*decay+velocity(dy,grab.dy,dt)*(1-decay);
  grab.dx=dx;grab.dy=dy;grab.time=t;
  grab.dragged=true;pivot.hidden=false;
  if(!frame)frame=requestAnimationFrame(render)
 }
 function end(e){
  if(!grab||e.button!==grab.button)return;
  e.preventDefault();e.stopImmediatePropagation();
  const {dragged,start,offset,vx,vy,time,clickZoom,button}=grab;
  if(frame){cancelAnimationFrame(frame);render()}
  release();
  if(!dragged){
   if(clickZoom)map.easeTo({center:start,zoom:Math.min(map.getMaxZoom(),map.getZoom()+1),duration:430});
   else if(button===1)map.easeTo({center:start,duration:300});
   return
  }
  // A stationary release should never move further. Carry the last short flick only.
  const weight=clamp(1-(performance.now()-time)/73,0,1);
  const speed=Math.hypot(vx,vy)*weight;
  if(speed<.125||window.matchMedia?.('(prefers-reduced-motion:reduce)').matches)return;
  const duration=clamp(112+speed*90,140,245);
  map.easeTo({center:start,offset,bearing:map.getBearing()-vx*weight*duration*.081,
   pitch:pitchLimit(map.getPitch()-vy*weight*duration*.058),
   duration,easing:t=>1-(1-t)**4});
 }
 surface.addEventListener('mousedown',e=>{
  if(!(e.button===1||e.button===0&&(e.metaKey||e.ctrlKey||e.shiftKey))||e.target.closest('button,a'))return;
  e.preventDefault();e.stopImmediatePropagation();release();interrupt();map.stop();
  map.getCanvas().focus({preventScroll:true});
  const rect=surface.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
  grab={x:e.clientX,y:e.clientY,start:map.unproject([x,y]),offset:[x-rect.width/2,y-rect.height/2],
    button:e.button,clickZoom:e.metaKey||e.ctrlKey,time:performance.now(),vx:0,vy:0,dx:0,dy:0,
    bearing:map.getBearing(),pitch:map.getPitch(),dragged:false};
  pivot.style.left=x+'px';pivot.style.top=y+'px';
  surface.classList.add('inspecting');
  listen('mousemove',move);listen('mouseup',end);listen('keydown',cancel);listen('blur',release)
 },true);
 surface.addEventListener('contextmenu',e=>{
  if(grab||e.ctrlKey||e.metaKey){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 return release
}

// A compass tap resets the view. Turning the needle directly preserves tilt.
export function compassControls(map,interrupt){
 const get=id=>document.getElementById(id);
 const compass=get('compass');
 let drag=null,turned=false,zoomTarget,turnTarget,lastPitch=55;
 function smooth(opts,ms=395){
  interrupt();map.easeTo({...opts,duration:ms,easing:t=>1-(1-t)**3})
 }
 function reset(which='both'){
  if(map.getPitch()>8)lastPitch=map.getPitch();
  smooth({bearing:which==='pitch'?map.getBearing():0,pitch:which==='bearing'?map.getPitch():0},490)
 }
 function zoom(delta){
  const z=map.getZoom();
  if(!map.isZooming()||zoomTarget===undefined||Math.abs(zoomTarget-z)>2.75)zoomTarget=z;
  zoomTarget=Math.max(map.getMinZoom(),Math.min(map.getMaxZoom(),zoomTarget+delta));
  smooth({zoom:zoomTarget},320)
 }
 function turn(step){
  if(!map.isRotating()||turnTarget===undefined)turnTarget=map.getBearing();
  turnTarget+=step;
  smooth({bearing:turnTarget},Math.abs(step)>30?485:275)
 }
 // Direct interaction takes priority over pending button presses.
 function forget(){turnTarget=zoomTarget=undefined}
 for(let key of ['mousedown','wheel','touchstart'])map.on(key,forget);
 get('turnLeft').onclick=()=>turn(90);
 get('turnRight').onclick=()=>turn(-90);
 get('plus').onclick=()=>zoom(1);
 get('minus').onclick=()=>zoom(-1);
 get('tilt').onclick=()=>{
  const pitch=map.getPitch();
  if(pitch>8)lastPitch=pitch;
  smooth({pitch:pitch>8?0:lastPitch},545)
 };
 compass.onpointerdown=e=>{
  if(e.button!==0)return;
  interrupt();map.stop();forget();turned=false;
  compass.setPointerCapture(e.pointerId);
  const box=compass.getBoundingClientRect();
  drag={start:map.getBearing(),x:e.clientX,y:e.clientY,cx:box.left+box.width/2,cy:box.top+box.height/2};
 };
 compass.onpointermove=e=>{
  if(!drag||(!turned&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4))return;
  turned=true;
  const angle=Math.atan2(e.clientX-drag.cx,drag.cy-e.clientY)*180/Math.PI;
  if(drag.adjust===undefined)drag.adjust=drag.start+angle;
  map.jumpTo({bearing:drag.adjust-angle})
 };
 compass.onlostpointercapture=()=>{drag=null};
 compass.onpointercancel=()=>{drag=null;turned=false};
 compass.onclick=e=>{
  if(turned&&e.detail){turned=false;if(Math.abs(map.getBearing())<5)smooth({bearing:0},170);return}
  turned=false;reset()
 };
 return {reset,zoom,turn,stepPitch:delta=>smooth({pitch:Math.min(map.getMaxPitch(),Math.max(0,map.getPitch()+delta))},270)}
}
