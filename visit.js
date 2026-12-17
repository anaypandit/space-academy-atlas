import {Vector3} from './three.js';
import {navigation,constrainRoom,outdoorLimits} from './movement.js?v=9';
import {planFrame} from './scenery.js?v=9';
import {views,tourOrder} from './viewpoints.js?v=9';
import {ensureRoom} from './rooms.js?v=9';
const $=id=>document.getElementById(id);
const clamp=(a,min,max)=>Math.max(min,Math.min(max,a));
const d=Math.PI/180;
export function readLocation(){
 const [id,mode,n]=location.hash.slice(1).split('/');
 const stop=Number(n);
 return {id,index:mode==='view'&&Number.isSafeInteger(stop)&&stop>0?stop-1:mode==='view'?0:-1}
}
export function walkthrough({campus,map,site,reset,toggleLight,showLight,stop,icon,toast}){
 const host=$('tour'),pan=$('look'),track=$('angles'),photo=$('study'),bar=$('split');
 const pad=$('joystick'),refImage=$('refImg'),picker=$('chooseView');
 const pointers=new Map(),keys=new Set();
 let index=0,mode=false,walk,origin,comparing=false,busy=false,serial=0,wait,gesture;
 let frame=0,last=0,step,priorPose=null,master=null,padActive=null,right=0,forward=0;
 let opener=null;
 const stops=()=>views[site()?.id]||[];
 function adjacent(delta){
  const order=tourOrder(stops());
  return to(order[(order.indexOf(index)+delta+order.length)%order.length])
 }
 function guide(on=false){
  $('tourGuide').hidden=!on;
  $('walkHelp').setAttribute('aria-expanded',on);
  if(on)menu(false)
 }
 function menu(on=false){
  const restore=!on&&mode&&document.activeElement?.closest?.('#angles');
  track.hidden=!on;picker.setAttribute('aria-expanded',on);
  if(restore)picker.focus({preventScroll:true});
  if(on){
   guide();clear();
   const current=track.querySelector('[aria-pressed=true]');
   current?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
   current?.focus({preventScroll:true})
  }
 }
 picker.onclick=()=>menu(track.hidden);
 host.addEventListener('focusin',e=>{
  if(!track.hidden&&e.target!==picker&&!track.contains(e.target))menu()
 });
 function refresh(){
  const list=stops(),s=site(),row=list[index],ref=s.gallery[row.photo];
  const order=tourOrder(list);
  host.classList.toggle('overhead',!!row.overview);
  $('spotTitle').textContent=row.title;
  $('spotPlace').textContent=s.city+', '+s.code+'  ·  '+(row.interior?'Interior':!s.rendered?'Illustration':s.id==='ellington'?'Airfield':'Campus');
  track.replaceChildren();
  for(const interior of [false,true]){
   const group=document.createElement('section');
   group.className='viewList';
   const heading=document.createElement('h3');
   heading.textContent=interior?'Interiors':s.id==='ellington'?'Airfield':'Exterior';
   group.append(heading);
   list.forEach((spot,i)=>{
    if(!!spot.interior!==interior)return;
    const button=document.createElement('button'),art=s.gallery[spot.photo];
    if(art){
     const img=document.createElement('img');img.alt='';img.loading='lazy';img.src=art.src;button.append(img)
    }else{
     const num=document.createElement('span');num.className='viewNum';num.textContent=String(order.indexOf(i)+1).padStart(2,'0');button.append(num)
    }
    button.append(spot.title);button.setAttribute('aria-pressed',i===index);
    if(i===index)button.insertAdjacentHTML('beforeend',icon('check'));
    button.onclick=()=>{to(i);picker.focus({preventScroll:true})};group.append(button)
   });
   if(group.childElementCount>1)track.append(group)
  }
  $('stepBack').hidden=$('stepNext').hidden=list.length<2;
  picker.disabled=list.length<2;
  if(!ref&&document.activeElement===$('compareStudy'))pan.focus({preventScroll:true});
  $('compareStudy').hidden=!ref;
  if(ref){
    refImage.alt=ref.title;
    $('refCredit').textContent=ref.credit;$('refCredit').href=ref.url;
  }
  $('where').textContent=(order.indexOf(index)+1)+' / '+list.length;
  showLight()
 }
 function compare(on=false){
  const returnFocus=comparing&&[$('divider'),$('viewPhoto'),$('refCredit')].includes(document.activeElement);
  const ref=site()?.gallery[stops()[index]?.photo];
  comparing=!!(on&&ref&&!busy&&mode&&walk);
  pan.inert=comparing;
  host.classList.toggle('comparing',comparing);
  $('compareStudy').setAttribute('aria-pressed',comparing);
  photo.hidden=bar.hidden=$('refCredit').hidden=$('matched').hidden=$('viewPhoto').hidden=!comparing;
  $('walkHelp').hidden=comparing;
  if(master){master.onload=master.onerror=null;master.removeAttribute('src');master=null}
  if(!comparing){
   refImage.removeAttribute('src');
   if(priorPose&&mode){walk=priorPose;origin=priorPose.origin;step=navigation(campus.model);campus.visit(walk)}
   priorPose=null;
   if(mode&&returnFocus)$('compareStudy').focus({preventScroll:true});
   return
  }
  clear();menu();guide();priorPose={...walk,origin};
  host.style.setProperty('--ref-aspect',ref.width/ref.height);
  $('viewPhoto').dataset.photo=stops()[index].photo;
  refImage.src=ref.src;
  if(ref.full){
   const job=master=new Image();
   job.decoding='async';
   job.onload=()=>{if(comparing&&master===job)refImage.src=ref.full};
   job.src=ref.full
  }
  resetPose();setSplit(50);
  $('divider').focus({preventScroll:true})
 }
 function setSplit(number){
  const n=clamp(number,0,100);
  host.style.setProperty('--split',n+'%');
  $('divider').value=n
 }
 $('divider').oninput=e=>setSplit(+e.target.value);
 $('compareStudy').onclick=()=>compare(!comparing);
 function resetPose(){
  const view=stops()[index],cfg=comparing&&view.comparison?{...view,...view.comparison}:view;
  const eye=new Vector3(...cfg.eye),ray=new Vector3(...cfg.target).sub(eye).normalize();
  const yaw=Math.atan2(ray.x,-ray.y),pitch=Math.asin(clamp(ray.z,-1,1));
  origin=eye.clone();
  walk={eye,yaw,startYaw:yaw,pitch,shift:cfg.shift||0,shiftX:cfg.shiftX||0,fov:cfg.fov,sun:cfg.sun,fill:cfg.fill||0,dusk:cfg.dusk||0,
    room:view.interior?view:null,plan:cfg.plan??false,planZoom:1,winter:!!cfg.winter,night:!!cfg.night};
  if(comparing){
   const ref=site().gallery[view.photo];
   walk.compareAspect=ref.width/ref.height
  }
  campus.visit(walk);
  step=navigation(campus.model)
 }
 function loading(value){
  busy=value;clearTimeout(wait);
  host.setAttribute('aria-busy',value);
  $('loadingRoom').hidden=true;
  if(value)wait=setTimeout(()=>{$('loadingRoom').hidden=false},240);
  for(const id of ['compareStudy','walkReset','walkPlus','walkMinus']){
   if(value&&document.activeElement===$(id))pan.focus({preventScroll:true});
   $(id).disabled=value
  }
 }
 async function to(j,push='replace'){
  if(!site()||!stops().length)return;
  if(!Number.isSafeInteger(j))j=0;
  const key=++serial,s=site(),count=stops().length;
  index=(j%count+count)%count;
  const cfg=stops()[index];
  if(mode&&push==='push')push='replace';
  delete host.dataset.roomReady;clear();menu();guide();
  if(!mode){
   // Remember the original launcher across changes of viewpoint and
   // native gallery dialogs, before hiding the scrolling site panel.
   opener=document.activeElement?.closest?.('button,a[href],summary,[tabindex="0"]');
   stop();mode=true;host.hidden=false;
   document.body.classList.add('walking');
   $('sidebar').inert=true;$('maparea').inert=true;$('expand').inert=true;
   map.resize();pan.focus({preventScroll:true})
  }
  priorPose=null;compare(false);refresh();
  const hash='#'+s.id+'/view/'+(index+1);
  if(push&&location.hash!==hash){
   if(push==='push')history.pushState({atlasTour:s.id},'',hash);
   else history.replaceState(history.state,'',hash)
  }
  if(cfg.interior&&!cfg.build){
   loading(true);
   try{await ensureRoom(cfg)}
   catch(err){
    if(key!==serial||!mode)return;
    console.warn('Room could not be loaded',err);loading(false);
    toast('Unable to load this room. Check your connection and try again.');
    return to(0)
   }
  }
  if(key!==serial||!mode||site()!==s)return;
  loading(false);resetPose();
  if(cfg.interior)requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(mode&&serial===key)host.dataset.roomReady=s.id+'/'+cfg.photo
  }))
 }
 function close(update=true,focus=true){
  if(!mode)return;
  if(update&&history.state?.atlasTour===site()?.id&&history.length>1){
   history.back();return
  }
  mode=false;serial++;clear();loading(false);compare(false);menu();guide();host.hidden=true;
  delete host.dataset.roomReady;walk=null;step=null;
  document.body.classList.remove('walking');
  $('sidebar').inert=false;$('maparea').inert=false;$('expand').inert=false;
  campus.visit(null);map.resize();reset();
  if(focus){
   opener?.focus({preventScroll:true});
   if(document.activeElement!==opener)($('expand').hidden?$('visit'):$('expand')).focus({preventScroll:true})
  }
  opener=null;
  if(update)history.replaceState(null,'','#'+site().id)
 }
 function neutral(){
  padActive=null;right=forward=0;pad.classList.remove('active');pad.lastElementChild.style.transform=''
 }
 function clear(){
  for(const id of pointers.keys())if(pan.hasPointerCapture(id))pan.releasePointerCapture(id);
  if(padActive!=null&&pad.hasPointerCapture(padActive))pad.releasePointerCapture(padActive);
  neutral();pointers.clear();keys.clear();cancelAnimationFrame(frame);frame=0;last=0
 }
 function redraw(){if(!$('tourGuide').hidden)guide();map.triggerRepaint()}
 function panPlan(dx,dy){
  const {clientWidth:w,clientHeight:h}=pan;
  const scale=planFrame(walk.plan,w,h).span*walk.planZoom*walk.eye.z/(walk.plan.heightAtOpen*w);
  move(dx*scale,-dy*scale)
 }
 function zoom(factor,cursor){
  if(comparing||!mode||busy||!walk)return;
  if(walk.plan?.width){
   const prior=walk.planZoom,next=clamp(prior*factor,.026,1.65);
   if(cursor){
    const {clientWidth:w,clientHeight:h}=pan;
    const {shift}=planFrame(walk.plan,w,h);
    panPlan((cursor.clientX-w/2)*(1-next/prior),(cursor.clientY-h*(1+shift)/2)*(1-next/prior))
   }
   walk.planZoom=next
  }else walk.fov=clamp(walk.fov*factor,19,110);
  redraw()
 }
 function move(side,fwd,up=0){
  const p=walk.eye,y=walk.yaw;
  let a=p.x+(side*Math.cos(y)+fwd*Math.sin(y)),b=p.y+(side*Math.sin(y)-fwd*Math.cos(y)),c=p.z+up;
  if(walk.room)[a,b,c]=constrainRoom(walk.room,[a,b,c]);
  else [a,b,c]=outdoorLimits(site(),origin,[a,b,c]);
  step(p,a-p.x,b-p.y,c-p.z);redraw()
 }
 function advance(t){
  frame=0;
  if(!mode||comparing||busy||!walk||(!right&&!forward&&(keys.size===0||keys.size===1&&keys.has('shift')))){last=0;return}
  const dt=last?Math.min(.074,(t-last)/1000):.018;last=t;
  const k=key=>Number(keys.has(key)),base=walk.room?2.5:Math.max(4.4,Math.min(288,walk.eye.z*.56));
  const scale=dt*base*(k('shift')?2.7:1)*(walk.planZoom||1);
  move((right+k('d')-k('a'))*scale,(forward+k('w')-k('s'))*scale,(k('e')-k('q'))*scale);
  walk.yaw+=(k('arrowright')-k('arrowleft'))*dt*.86;
  walk.pitch=clamp(walk.pitch+(k('arrowup')-k('arrowdown'))*dt*.72,-Math.PI/2,1.51);
  frame=requestAnimationFrame(advance)
 }
 function down(e){
  if(!mode||e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(e.repeat&&['v','g','x','r','escape','[',']'].includes(k))return;
  if((k===' '||k==='enter')&&e.target.tagName==='BUTTON')return;
  if(k==='escape'||k==='v'){
   e.preventDefault();
   if(!track.hidden){menu();picker.focus()}
   else if(!$('tourGuide').hidden)guide();
   else if(comparing)compare(false);else close();return
  }
  if(!track.hidden&&['arrowdown','arrowup','home','end'].includes(k)){
   e.preventDefault();
   const rows=Array.from(track.querySelectorAll('button')),at=rows.indexOf(document.activeElement);
   rows[k==='home'?0:k==='end'?rows.length-1:(at+rows.length+(k==='arrowup'?-1:1))%rows.length]?.focus();return
  }
  if(e.target===$('divider')&&k.startsWith('arrow'))return;
  if(k==='p'&&!e.repeat){to(stops().findIndex(v=>v.overview));return}
  if(k==='['||k===']'){adjacent(k==='['?-1:1);return}
  if(k==='g'){toggleLight();return}
  if(k==='?'){guide($('tourGuide').hidden);return}
  if(busy||!walk)return;
  if(k==='r'){clear();resetPose();if(comparing)setSplit(50);return}
  if(k==='x'&&!e.repeat){compare(!comparing);return}
  if(comparing)return;
  if(k==='+'||k==='='||k==='-'){zoom(k==='-'?1.13:.89);return}
  if(['w','a','s','d','q','e','shift','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
   if(k!=='shift')e.preventDefault();keys.add(k);if(!frame&&k!=='shift')frame=requestAnimationFrame(advance)
  }
 }
 function steer(e){
  if(padActive!==e.pointerId)return;
  const box=pad.getBoundingClientRect(),x=e.clientX-box.x-box.width*.5,y=e.clientY-box.y-box.height*.5;
  const limit=box.width*.31,scale=Math.max(limit,Math.hypot(x,y));
  right=x/scale;forward=-y/scale;
  pad.lastElementChild.style.transform='translate('+right*limit+'px,'+(-forward*limit)+'px)';
  if(!frame)frame=requestAnimationFrame(advance)
 }
 pad.onpointerdown=e=>{
  if(padActive!=null||busy||comparing||!walk)return;
  e.preventDefault();padActive=e.pointerId;pad.setPointerCapture(e.pointerId);pad.classList.add('active');steer(e)
 };
 pad.onpointermove=steer;
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===padActive)neutral()};
 host.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.walkFoot'))menu();
  if(!e.target.closest('#tourGuide,#walkHelp'))guide()
 });

 function pinch(){const [a,b]=pointers.values();return Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))}
 pan.onpointerdown=e=>{
  if(comparing||!mode||busy||!walk||pointers.size>=2)return;
  e.preventDefault();pan.focus({preventScroll:true});pan.setPointerCapture(e.pointerId);
  for(const p of pointers.values())p.dragged=true;
  gesture=null;
  const modifier=e.button===0&&(e.metaKey||e.ctrlKey);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,
   dragged:pointers.size>0,modifier,look:e.button===2||modifier});
  if(pointers.size===2){
   const [a,b]=pointers.values();
   gesture={y:(a.y+b.y)/2,gap:pinch(),type:null,fov:walk.fov,planZoom:walk.planZoom}
  }
 };
 pan.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p||!mode||comparing||busy||!walk)return;
  if(!p.dragged&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<3)return;
  p.dragged=true;
  const multi=pointers.size>1;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(multi){
   const [a,b]=pointers.values(),y=(a.y+b.y)/2,gap=pinch();
   const delta=gesture.y-y,spread=Math.abs(gesture.gap-gap);
   if(!gesture.type&&Math.max(Math.abs(delta),spread)>=7&&(Math.abs(a.y-a.oy)>1&&Math.abs(b.y-b.oy)>1||spread>16))
     gesture.type=Math.abs(delta)>spread*.87?'height':'zoom';
   if(gesture.type==='height'){
    const range=walk.room?4.8:Math.max(15,walk.eye.z*.62);
    move(0,0,delta*range/Math.max(300,Math.min(pan.clientWidth,pan.clientHeight)));
    gesture.y=y
   }else if(gesture.type==='zoom')zoom((walk.plan?.width?gesture.planZoom/walk.planZoom:gesture.fov/walk.fov)*gesture.gap/gap);
   return
  }
  if(walk.plan?.width){panPlan(-dx,-dy);return}
  // Modified drags aim the camera. Plain drags and touch move the scene.
  const speed=walk.fov*d/Math.max(400,pan.clientWidth)*1.12*(p.look?1:-1);
  walk.yaw+=dx*speed;walk.pitch=clamp(walk.pitch-dy*speed,-Math.PI/2,1.51);
  redraw()
 };
 pan.onpointerup=e=>{
  const p=pointers.get(e.pointerId);
  if(p?.modifier&&!p.dragged&&Math.hypot(e.clientX-p.ox,e.clientY-p.oy)<4)zoom(.70);
  pointers.delete(e.pointerId)
 };
 pan.onlostpointercapture=pan.onpointercancel=e=>pointers.delete(e.pointerId);
 pan.onwheel=e=>{e.preventDefault();if(!comparing)zoom(Math.exp(clamp(e.deltaY,-110,110)*(e.ctrlKey?.009:.0016)),e)};
 pan.ondblclick=e=>{if(!e.ctrlKey&&!e.metaKey)zoom(walk?.plan?.width?.52:.76,e)};pan.oncontextmenu=e=>e.preventDefault();
 window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());if(!keys.size)last=0});
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 $('walkExit').onclick=()=>close();
 $('walkReset').onclick=()=>{resetPose();if(comparing)setSplit(50)};
 $('stepBack').onclick=()=>adjacent(-1);$('stepNext').onclick=()=>adjacent(1);
 $('walkLight').onclick=toggleLight;
 $('walkPlus').onclick=()=>zoom(.81);$('walkMinus').onclick=()=>zoom(1.21);
 $('visit').onclick=()=>to(0,'push');
 $('walkHelp').onclick=()=>guide($('tourGuide').hidden);
 return {close,to,down,refresh,get open(){return mode},stops}
}
