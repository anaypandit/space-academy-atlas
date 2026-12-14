const radians=Math.PI/180;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Coordinates are in the flat Mercator frame used by the satellite map.
// d is the distance along the optical axis to the selected roof or the ground.
// Keeping d fixed prevents the anchor from rushing toward the camera as it tilts.
export function makeOrbit(map,x,y,width,height,pick){
 const M=maplibregl.MercatorCoordinate;
 const pitch=map.getPitch(),bearing=map.getBearing(),zoom=map.getZoom();
 const f=.5*height/Math.tan(map.getVerticalFieldOfView()*radians*.5);
 const D=f/(512*2**zoom),theta=pitch*radians;
 const u=(x-width/2)/f,v=(y-height/2)/f;
 const surface=pick?.(x/width,y/height);
 const anchor=surface||M.fromLngLat(map.unproject([x,y]));
 const altitude=anchor.z||0;
 const depth=(D*Math.cos(theta)-altitude)/(Math.cos(theta)+v*Math.sin(theta));
 const min=map.getMinZoom(),max=map.getMaxZoom();
 // A point in the last few pixels of the horizon can be hundreds of km away.
 // In that case use the ground beneath the center of the lens as a stable pivot.
 if((depth<=0||!Number.isFinite(depth)||depth>D*3.5)&&y!==height/2)
  return makeOrbit(map,width/2,height/2,width,height);
 const limit=map.getMaxPitch();
 const solve=(bearing,angle)=>{
  const pitch=clamp(angle,0,limit),a=pitch*radians,b=bearing*radians;
  const cosine=Math.cos(a),sine=Math.sin(a);
  const next=Math.max(1e-12,(altitude+depth*(cosine+v*sine))/cosine);
  const z=clamp(Math.log2(f/(512*next)),min,max);
  const distance=f/(512*2**z);
  const range=(distance*cosine-altitude)/Math.max(.0001,cosine+v*sine);
  const dx=u*range,dy=distance*sine+(v*cosine-sine)*range;
  const center=new M(anchor.x-dx*Math.cos(b)+dy*Math.sin(b),anchor.y-dx*Math.sin(b)-dy*Math.cos(b));
  return {center:center.toLngLat(),zoom:z,bearing,pitch}
 };
 return {x,y,bearing,pitch,limit,solve}
}

export function attachGestures(map,interrupt,pick){
 const surface=map.getCanvasContainer();
 const pivot=document.createElement('div');
 pivot.id='pivot';pivot.hidden=true;surface.appendChild(pivot);
 let grab=null,frame=0,blockClick=false;
 function release(){
  const id=grab?.id;grab=null;
  cancelAnimationFrame(frame);frame=0;
  pivot.hidden=true;surface.classList.remove('inspecting');
  if(id!=null&&surface.hasPointerCapture?.(id))surface.releasePointerCapture(id);
  window.removeEventListener('pointermove',move,true);
  window.removeEventListener('pointerup',end,true);
  window.removeEventListener('pointercancel',cancelPointer,true);
  window.removeEventListener('keydown',cancelKey,true);
  window.removeEventListener('blur',release,true)
 }
 function cancelKey(e){
  if(e.key==='Escape'){e.stopImmediatePropagation();release()}
 }
 function cancelPointer(e){if(e.pointerId===grab?.id)release()}
 function render(){
  frame=0;
  if(!grab?.orbit)return;
  map.jumpTo(grab.orbit.solve(grab.bearing,grab.pitch))
 }
 function update(e){
  const g=grab,dist=Math.hypot(e.clientX-g.x,e.clientY-g.y);
  g.furthest=Math.max(g.furthest,dist);
  if(!g.orbit){
   if(dist<3)return;
   g.orbit=makeOrbit(map,g.px,g.py,g.width,g.height,pick);
   g.bearing=g.orbit.bearing;g.pitch=g.orbit.pitch;
   pivot.style.left=g.orbit.x+'px';pivot.style.top=g.orbit.y+'px';pivot.hidden=false;
  }
  // Work incrementally so reversing direction at a pitch limit has no dead travel.
  const dx=e.clientX-g.prevX,dy=e.clientY-g.prevY;
  g.prevX=e.clientX;g.prevY=e.clientY;
  if(!dx&&!dy)return;
  g.bearing-=dx*.29;
  g.pitch=clamp(g.pitch-dy*.225,0,g.orbit.limit);
  if(!frame)frame=requestAnimationFrame(render)
 }
 function move(e){
  if(!grab||e.pointerId!==grab.id)return;
  if(!e.buttons){release();return}
  e.preventDefault();e.stopImmediatePropagation();
  update(e)
 }
 function end(e){
  if(!grab||e.pointerId!==grab.id||e.button!==grab.button)return;
  e.preventDefault();e.stopImmediatePropagation();
  update(e);
  const g=grab;
  if(frame){cancelAnimationFrame(frame);render()}
  release();
  if(!g.orbit&&g.furthest<2&&performance.now()-g.began<330){
   const point=map.unproject([g.px,g.py]);
   if(g.zoom)map.easeTo({around:point,zoom:Math.min(map.getMaxZoom(),map.getZoom()+1),duration:325});
   else if(g.button===1)map.easeTo({center:point,duration:300})
  }
 }
 surface.addEventListener('pointerdown',e=>{
  blockClick=false;
  if(e.pointerType==='touch'||e.isPrimary===false||e.target.closest('button,a'))return;
  if(!(e.button===1||e.button===0&&(e.metaKey||e.ctrlKey||e.shiftKey)))return;
  e.preventDefault();e.stopImmediatePropagation();release();interrupt();map.stop();
  blockClick=true;
  map.getCanvas().focus({preventScroll:true});
  // The MapLibre container has absolutely positioned children and can have zero height.
  const box=map.getCanvas().getBoundingClientRect();
  if(!box.width||!box.height)return;
  grab={id:e.pointerId,button:e.button,zoom:e.metaKey||e.ctrlKey,
   x:e.clientX,y:e.clientY,prevX:e.clientX,prevY:e.clientY,furthest:0,began:performance.now(),
   px:e.clientX-box.left,py:e.clientY-box.top,width:box.width,height:box.height};
  surface.classList.add('inspecting');
  if(surface.setPointerCapture&&surface.ownerDocument?.hasFocus()){
   try{surface.setPointerCapture(e.pointerId)}catch{/* Window listeners still cover the map. */}
  }
  window.addEventListener('pointermove',move,true);
  window.addEventListener('pointerup',end,true);
  window.addEventListener('pointercancel',cancelPointer,true);
  window.addEventListener('keydown',cancelKey,true);
  window.addEventListener('blur',release,true)
 },true);
 surface.addEventListener('lostpointercapture',cancelPointer,true);
 surface.addEventListener('wheel',()=>{if(grab)release()},{capture:true,passive:true});
 for(let event of ['mousedown','dblclick','click','contextmenu','auxclick']){
  surface.addEventListener(event,e=>{
   if(grab||blockClick||event==='contextmenu'&&(e.ctrlKey||e.metaKey)){
    e.preventDefault();e.stopImmediatePropagation()
   }
  },true)
 }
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
