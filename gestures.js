const radians=Math.PI/180;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const maxDepth=3.5;
// MapLibre's padding moves the optical centre. Its field of view and the
// raycaster's normalised coordinates still cover the entire canvas.
function mapLens(map,width,height){
 const {left=0,right=0,top=0,bottom=0}=map.getPadding?.()||{};
 return {
  cx:clamp((left+width-right)/2,0,width),
  cy:clamp((top+height-bottom)/2,0,height),
  f:.5*height/Math.tan(map.getVerticalFieldOfView()*radians*.5)
 }
}
// Ground depth divided by the distance to the optical centre is 1/(1+v tan(pitch)).
// At full tilt a top-edge zoom can otherwise fly to a point over 250 times as far.
function distantGround(pitch,y,{cy,f}){
 return 1+(y-cy)/f*Math.tan(pitch*radians)<1/maxDepth
}
// Coordinates are in the flat Mercator frame used by the satellite map.
// d is the distance along the optical axis to the selected roof or the ground.
// Keeping d fixed prevents the anchor from rushing toward the camera as it tilts.
export function makeOrbit(map,x,y,width,height,pick){
 const M=maplibregl.MercatorCoordinate;
 const pitch=map.getPitch(),bearing=map.getBearing(),zoom=map.getZoom();
 const lens=mapLens(map,width,height),{cx,cy,f}=lens;
 const D=f/(512*2**zoom),theta=pitch*radians;
 const u=(x-cx)/f,v=(y-cy)/f;
 const surface=pick?.(x/width,y/height);
 if(!surface&&distantGround(pitch,y,lens))return makeOrbit(map,cx,cy,width,height);
 const anchor=surface||M.fromLngLat(map.unproject([x,y]));
 const altitude=anchor.z??0;
 const depth=(D*Math.cos(theta)-altitude)/(Math.cos(theta)+v*Math.sin(theta));
 const min=map.getMinZoom(),max=map.getMaxZoom();
 // Ignore impossible or stale roof hits, including a roof above the camera.
 if(surface&&(altitude<0||altitude>=D*Math.cos(theta)||!(depth>0)||!Number.isFinite(depth)||!Number.isFinite(anchor.x+anchor.y)))
  return makeOrbit(map,x,y,width,height);
 // The mesh can still be on the preceding frame when a fly-to is interrupted.
 // Do not snap the camera back to that frame to honour a stale raycast.
 if(surface&&map.getCenter){
  const center=M.fromLngLat(map.getCenter()),b=bearing*radians;
  const dx=surface.x-center.x,dy=surface.y-center.y;
  const side=dx*Math.cos(b)+dy*Math.sin(b),along=dy*Math.cos(b)-dx*Math.sin(b);
  const d=D-along*Math.sin(theta)-altitude*Math.cos(theta);
  const error=Math.hypot(side-u*d,along*Math.cos(theta)-altitude*Math.sin(theta)-v*d);
  if(!(d>0)||error*f>3*d)return makeOrbit(map,x,y,width,height)
 }
 // A point in the last few pixels of the horizon can be hundreds of km away.
 // In that case use the ground beneath the center of the lens as a stable pivot.
 if((depth<=0||!Number.isFinite(depth)||depth>D*maxDepth)&&(x!==cx||y!==cy))
  return makeOrbit(map,cx,cy,width,height);
 let limit=map.getMaxPitch();
 // Above the optical centre, tilting up requires zooming in. At maximum zoom
 // the intersection of the viewing ray and the ground recedes very rapidly.
 // Keep the pivot pinned and allow up to 50% more depth before stopping tilt.
 // For a roof very close to the lens, allow at least one focal distance.
 if(v<0){
  const near=f/(512*2**max),bound=Math.max(near,1.5*depth);
  // Solve (bound - near) cos(pitch) + bound v sin(pitch) + altitude = 0.
  const a=bound-near,b=-v*bound,r=Math.hypot(a,b);
  const cap=altitude<r?Math.acos(-altitude/r)-Math.atan2(b,a):Math.PI/2;
  const horizon=Math.atan2(.999,-v);
  limit=Math.max(pitch,Math.min(limit,cap/radians,horizon/radians));
 }
 const solve=(bearing,angle)=>{
  const pitch=clamp(angle,0,limit),a=pitch*radians,b=bearing*radians;
  const cosine=Math.cos(a),sine=Math.sin(a);
  const next=Math.max(1e-12,(altitude+depth*(cosine+v*sine))/cosine);
  const desired=Math.log2(f/(512*next)),z=clamp(desired,min,max);
  const distance=f/(512*2**z);
  const range=z===desired?depth:(distance*cosine-altitude)/Math.max(.0001,cosine+v*sine);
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
  // Drag right to turn the camera right, and up to look toward the horizon.
  g.bearing+=dx*.29;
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
   if(!g.zoom&&g.button!==1)return;
   const lens=mapLens(map,g.width,g.height);
   const point=map.unproject(distantGround(map.getPitch(),g.py,lens)?[lens.cx,lens.cy]:[g.px,g.py]);
   if(g.zoom)map.easeTo({around:point,zoom:Math.min(map.getMaxZoom(),map.getZoom()+1),duration:325});
   else if(g.button===1)map.easeTo({center:point,duration:300})
  }
 }
 surface.addEventListener('pointerdown',e=>{
  blockClick=false;
  if(e.pointerType==='touch'||e.isPrimary===false||e.target.closest('button,a'))return;
  // Native right-drag reverses horizontally at the canvas midpoint. Use one
  // consistent cursor pivot and direction for all desktop orbit gestures.
  if(!(e.button===1||e.button===2||e.button===0&&(e.metaKey||e.ctrlKey||e.shiftKey)))return;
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
 function nearHorizon(e){
  const box=map.getCanvas().getBoundingClientRect();
  return box.height>0&&distantGround(map.getPitch(),e.clientY-box.top,mapLens(map,box.width,box.height))
 }
 // Keep MapLibre's native trackpad/wheel smoothing. Only change the anchor
 // when the cursor moves into or out of the narrow strip near the horizon.
 let centered=false;
 surface.addEventListener('wheel',e=>{
  if(grab)release();
  const wheel=map.scrollZoom;
  if(!wheel?.isEnabled())return;
  const next=nearHorizon(e);
  if(next===centered)return;
  centered=next;
  wheel.disable();wheel.enable(centered?{around:'center'}:true)
 },{capture:true,passive:true});
 for(let event of ['mousedown','dblclick','click','contextmenu','auxclick']){
  surface.addEventListener(event,e=>{
   if(grab||blockClick||event==='contextmenu'&&(e.ctrlKey||e.metaKey)){
    e.preventDefault();e.stopImmediatePropagation()
   }else if(event==='dblclick'&&e.button===0&&nearHorizon(e)){
    e.preventDefault();e.stopImmediatePropagation();interrupt();
    map.easeTo({zoom:clamp(map.getZoom()+(e.shiftKey?-1:1),map.getMinZoom(),map.getMaxZoom()),duration:300})
   }
  },true)
 }
 return release
}

// A compass tap resets the view. Turning the needle directly preserves tilt.
export function compassControls(map,interrupt){
 const get=id=>document.getElementById(id);
 const compass=get('compass'),needle=compass.firstElementChild,tilt=get('tilt');
 let drag=null,turned=false,zoomTarget,turnTarget,lastPitch=55;
 let bearing,tilted;
 // Keep the needle and the action label in sync for drags, fly-to animations,
 // touch gestures and keyboard shortcuts, including the initial map state.
 function sync(){
  const angle=map.getBearing(),raised=map.getPitch()>8;
  if(bearing!==angle){
   bearing=angle;
   needle.style.transform='rotate('+(-angle)+'deg)'
  }
  if(tilted!==raised){
   tilted=raised;
   tilt.textContent=raised?'2D':'3D';
   tilt.dataset.tip=raised?'View from above':'Tilt the map';
   tilt.setAttribute('aria-label',raised?'Switch to 2D':'Tilt the map in 3D')
  }
 }
 sync();map.on('move',sync);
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
 tilt.onclick=()=>{
  const pitch=map.getPitch();
  if(pitch>8)lastPitch=pitch;
  smooth({pitch:pitch>8?0:Math.min(map.getMaxPitch(),lastPitch)},545)
 };
 compass.onpointerdown=e=>{
  if(e.button!==0||e.isPrimary===false||drag)return;
  interrupt();map.stop();forget();turned=false;
  compass.setPointerCapture(e.pointerId);
  const box=compass.getBoundingClientRect();
  drag={id:e.pointerId,start:map.getBearing(),x:e.clientX,y:e.clientY,cx:box.left+box.width/2,cy:box.top+box.height/2};
  if(Math.hypot(drag.x-drag.cx,drag.cy-drag.y)>=4)
   drag.adjust=drag.start+Math.atan2(drag.x-drag.cx,drag.cy-drag.y)/radians;
 };
 compass.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||(!turned&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4))return;
  turned=true;
  if(Math.hypot(e.clientX-drag.cx,drag.cy-e.clientY)<3)return;
  const angle=Math.atan2(e.clientX-drag.cx,drag.cy-e.clientY)/radians;
  if(drag.adjust===undefined)drag.adjust=drag.start+angle;
  if(drag.last===angle)return;
  drag.last=angle;
  map.jumpTo({bearing:drag.adjust-angle})
 };
 compass.onpointerup=e=>{if(drag?.id===e.pointerId){compass.onpointermove(e);drag=null}};
 compass.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
 compass.onpointercancel=e=>{if(drag?.id===e.pointerId){drag=null;turned=false}};
 compass.onclick=e=>{
  if(turned&&e.detail){turned=false;if(Math.abs(map.getBearing())<5)smooth({bearing:0},170);return}
  turned=false;reset()
 };
 return {reset,zoom,turn,stepPitch:delta=>smooth({pitch:Math.min(map.getMaxPitch(),Math.max(0,map.getPitch()+delta))},270)}
}
