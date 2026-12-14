import {Vector3} from './three.js';
import {navigation} from './movement.js?v=5';
import {views} from './viewpoints.js?v=5';
const $=id=>document.getElementById(id);
const clamp=(a,min,max)=>Math.max(min,Math.min(max,a));
const d=Math.PI/180;
export function readLocation(){
 const [id,mode,n]=location.hash.slice(1).split('/');
 const stop=Number(n);
 return {id,index:mode==='view'&&Number.isSafeInteger(stop)&&stop>0?stop-1:mode==='view'?0:-1}
}
export function walkthrough({campus,map,site,reset,toggleLight,showLight,stop}){
 const host=$('tour'),pan=$('look'),track=$('angles'),photo=$('study'),bar=$('split');
 let index=0,mode=false,walk,origin,hot=false,comparing=false,tipTime;
 const pointers=new Map(),keys=new Set();
 let frame=0,last=0,step,priorPose=null,master=null;
 const refImage=$('refImg');
 const stops=()=>views[site()?.id]||[];
 function refresh(){
  const list=stops(),s=site(),row=list[index],ref=s.gallery[row.photo];
  $('spotTitle').textContent=row.title;
  $('spotPlace').textContent=s.city+', '+s.code+'  ·  '+(s.rendered?'3D study':'Illustrative model');
  track.innerHTML='';
  list.forEach((spot,i)=>{
    const el=document.createElement('button');
    el.textContent=spot.title;el.setAttribute('aria-pressed',i===index);
    el.onclick=()=>to(i);track.append(el)
  });
  track.hidden=list.length<2;
  $('stepBack').hidden=$('stepNext').hidden=track.hidden;
  $('compareStudy').hidden=!ref;
  if(ref){
    refImage.alt=ref.title;
    $('refCredit').textContent=ref.credit;$('refCredit').href=ref.url;
  }
  $('where').textContent=(index+1)+' / '+list.length;
  showLight();
  track.children[index]?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function compare(on=false){
  const ref=site()?.gallery[stops()[index]?.photo];
  comparing=!!(on&&ref);
  $('compareStudy').setAttribute('aria-pressed',comparing);
  photo.hidden=!comparing;bar.hidden=!comparing;
  $('refCredit').hidden=!comparing;$('matched').hidden=!comparing;
  $('walkHelp').hidden=comparing;
  $('viewPhoto').hidden=!comparing;
  if(master){master.onload=master.onerror=null;master.removeAttribute('src');master=null}
  if(!comparing){
   refImage.removeAttribute('src');
   if(priorPose&&mode){walk=priorPose;campus.visit(walk)}
   priorPose=null;return
  }
  clear();priorPose=walk;
  $('tourGuide').hidden=true;clearTimeout(tipTime);
  host.style.setProperty('--ref-aspect',ref.width/ref.height);
  $('viewPhoto').dataset.photo=stops()[index].photo;
  // Load only the active original. Keep its preview if the request fails.
  refImage.src=ref.src;
  if(ref.full){
   const job=master=new Image();
   job.decoding='async';
   job.onload=()=>{if(comparing&&master===job)refImage.src=ref.full};
   job.src=ref.full
  }
  resetPose();setSplit(50)
 }
 function setSplit(number){
  const n=clamp(number,0,100);
  host.style.setProperty('--split',n+'%');
  $('divider').value=n
 }
 $('divider').oninput=e=>setSplit(+e.target.value);
 $('compareStudy').onclick=()=>compare(!comparing);
 function resetPose(){
  const cfg=stops()[index],eye=new Vector3(...cfg.eye);
  const ray=new Vector3(...cfg.target).sub(eye).normalize();
  const yaw=Math.atan2(ray.x,-ray.y),pitch=Math.asin(ray.z);
  origin=eye.clone();
  walk={eye,yaw,startYaw:yaw,pitch,shift:cfg.shift||0,fov:cfg.fov,sun:cfg.sun,fill:cfg.fill||0,dusk:cfg.dusk||0};
  if(comparing){
   const ref=site().gallery[cfg.photo];
   walk.compareAspect=ref.width/ref.height
  }
  campus.visit(walk);
  step=navigation(campus.model)
 }
 function to(j,push='replace'){
  if(!site()||!stops().length)return;
  if(!Number.isSafeInteger(j))j=0;
  const count=stops().length;
  index=(j%count+count)%count;
  if(mode&&push==='push')push='replace';
  clear();
  if(!mode){
   stop();mode=true;hot=false;host.hidden=false;
   document.body.classList.add('walking');
   $('sidebar').inert=true;$('map').inert=true;
   map.resize();pan.focus({preventScroll:true});
   $('tourGuide').hidden=window.innerHeight<=515;
   clearTimeout(tipTime);tipTime=setTimeout(()=>{$('tourGuide').hidden=true},6800)
  }
  priorPose=null;compare(false);resetPose();refresh();
  const hash='#'+site().id+'/view/'+(index+1);
  if(push&&location.hash!==hash){
   if(push==='push')history.pushState({atlasTour:site().id},'',hash);
   else history.replaceState(history.state,'',hash)
  }
 }
 function close(update=true,focus=true){
  if(!mode)return;
  if(update&&history.state?.atlasTour===site()?.id&&history.length>1){
   history.back();return
  }
  mode=false;clear();compare(false);host.hidden=true;
  clearTimeout(tipTime);step=null;
  document.body.classList.remove('walking');
  $('sidebar').inert=false;$('map').inert=false;
  campus.visit(null);map.resize();reset();
  if(focus)$('visit').focus({preventScroll:true});
  if(update)history.replaceState(null,'','#'+site().id)
 }
 function clear(){
  for(const id of pointers.keys())if(pan.hasPointerCapture(id))pan.releasePointerCapture(id);
  pointers.clear();keys.clear();cancelAnimationFrame(frame);frame=0;last=0;
 }
 function redraw(){
  if(!hot){$('tourGuide').hidden=true;hot=true}
  map.triggerRepaint()
 }
 function zoom(factor){
  if(comparing||!mode)return;
  walk.fov=clamp(walk.fov*factor,19,105);
  redraw()
 }
 function move(side,fwd,up=0){
  const p=walk.eye,y=walk.yaw;
  const a=p.x+(side*Math.cos(y)+fwd*Math.sin(y)),b=p.y+(side*Math.sin(y)-fwd*Math.cos(y));
  // Keep each walk in the high detail neighbourhood of its camera stop.
  const radius=Math.max(45,origin.z*1.33);
  const limit=radius/Math.max(radius,Math.hypot(a-origin.x,b-origin.y));
  const height=clamp(p.z+up,1.72,Math.max(48,origin.z+70));
  step(p,origin.x+(a-origin.x)*limit-p.x,origin.y+(b-origin.y)*limit-p.y,height-p.z);
  redraw()
 }
 function advance(t){
  frame=0;
  if(!mode||keys.size===0||comparing||keys.size===1&&keys.has('shift')){last=0;return}
  const dt=last?Math.min(.074,(t-last)/1000):.018;last=t;
  const k=key=>Number(keys.has(key)),scale=dt*(k('shift')?11.8:4.4);
  move((k('d')-k('a'))*scale,(k('w')-k('s'))*scale,(k('e')-k('q'))*scale);
  walk.yaw+=(k('arrowright')-k('arrowleft'))*dt*.86;
  walk.pitch=clamp(walk.pitch+(k('arrowup')-k('arrowdown'))*dt*.72,-1.42,1.38);
  frame=requestAnimationFrame(advance)
 }
 function down(e){
  if(!mode||e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(e.repeat&&['v','g','x','r','escape','[',']'].includes(k))return;
  if((k===' '||k==='enter')&&e.target.tagName==='BUTTON')return;
  if(k==='escape'||k==='v'){e.preventDefault();if(comparing)compare(false);else close();return}
  if(e.target===$('divider')&&k.startsWith('arrow'))return;
  if(k==='['||k===']'){to(index+(k==='['?-1:1));return}
  if(k==='r'){clear();resetPose();if(comparing)setSplit(50);return}
  if(k==='g'){toggleLight();return}
  if(k==='x'&&!e.repeat){compare(!comparing);return}
  if(comparing)return;
  if(k==='+'||k==='='||k==='-'){zoom(k==='-'?1.13:.89);return}
  if(['w','a','s','d','q','e','shift','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
   if(k!=='shift')e.preventDefault();keys.add(k);if(!frame&&k!=='shift')frame=requestAnimationFrame(advance)
  }
 }
 function pinch(){const [a,b]=pointers.values();return Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))}
 pan.onpointerdown=e=>{
  if(comparing||!mode||pointers.size>=2)return;
  e.preventDefault();pan.focus({preventScroll:true});pan.setPointerCapture(e.pointerId);
  for(const p of pointers.values())p.dragged=true;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,
   dragged:pointers.size>0,modifier:e.button===0&&(e.metaKey||e.ctrlKey)});
 };
 pan.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p||!mode||comparing)return;
  if(!p.dragged&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<3)return;
  p.dragged=true;
  const multi=pointers.size>1,before=multi?pinch():0;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(multi){zoom(before/pinch());return}
  const speed=walk.fov*d/Math.max(400,pan.clientWidth)*1.12;
  walk.yaw-=dx*speed;walk.pitch=clamp(walk.pitch+dy*speed,-1.42,1.38);
  redraw()
 };
 pan.onpointerup=e=>{
  const p=pointers.get(e.pointerId);
  if(p?.modifier&&!p.dragged&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<4)zoom(.70);
  pointers.delete(e.pointerId)
 };
 pan.onlostpointercapture=pan.onpointercancel=e=>pointers.delete(e.pointerId);
 pan.onwheel=e=>{e.preventDefault();if(!comparing)zoom(Math.exp(clamp(e.deltaY,-110,110)*(e.ctrlKey?.009:.0016)))};
 pan.ondblclick=e=>{if(!e.ctrlKey&&!e.metaKey)zoom(.76)};pan.oncontextmenu=e=>e.preventDefault();
 window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());if(!keys.size)last=0});
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 $('walkExit').onclick=()=>close();
 $('walkReset').onclick=()=>{resetPose();if(comparing)setSplit(50)};
 $('stepBack').onclick=()=>to(index-1);$('stepNext').onclick=()=>to(index+1);
 $('walkLight').onclick=toggleLight;
 $('walkPlus').onclick=()=>zoom(.81);$('walkMinus').onclick=()=>zoom(1.21);
 $('visit').onclick=()=>to(0,'push');
 $('walkHelp').onclick=()=>{$('tourGuide').hidden=!$('tourGuide').hidden;hot=false;clearTimeout(tipTime)};
 $('fromPhoto').onclick=()=>{const i=+$('fromPhoto').dataset.index;$('lightbox').close();to(i,'push')};
 return {close,to,down,refresh,get open(){return mode},stops}
}
