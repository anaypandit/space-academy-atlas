// Full-size sources are requested only for the image being inspected.
// The gallery strip and the site navigator continue to use small previews.
const $=id=>document.getElementById(id);
const limit=(n,min,max)=>Math.min(max,Math.max(min,n));
export function imageViewer({site,images,match,stopRotation}){
 const modal=$('lightbox'),stage=$('photoSurface'),main=$('full'),preview=$('photoPreview');
 const status=$('resolution'),strip=$('strip'),pointers=new Map();
 let current=null,catalog=null,index=0,scale=1,x=0,y=0,fit=1,width=1,height=1;
 let serial=0,drag=null,moved=false,loading=false,startTap=0,lastTouch=null,lastClick=null,pending=null;
 // Reversing a pinch can leave a fractional remainder at 1×. Normalize
 // it once so swipe, pan, the Fit label and every zoom control agree.
 const fitThreshold=1.001;
 function render(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!current||!w||!h)return;
  // Keep small source material at native size until the user zooms in.
  fit=Math.min(w/width,h/height,1);
  const rw=width*fit*scale,rh=height*fit*scale;
  const a=Math.max(0,(rw-w)/2),b=Math.max(0,(rh-h)/2);
  x=limit(x,-a,a);y=limit(y,-b,b);
  for(const img of [main,preview]){
   img.style.width=rw+'px';img.style.height=rh+'px';
   img.style.transform='translate3d('+Math.round((w-rw)/2+x)+'px,'+Math.round((h-rh)/2+y)+'px,0)'
  }
  stage.classList.toggle('enlarged',scale>1);
  $('photoSmaller').disabled=scale===1;
  $('photoLarger').disabled=scale>=maximum()-.001;
  $('photoFit').textContent=scale===1?'Fit':Math.round(scale*100)+'%';
 }
 function reset(){x=y=0;scale=1;render()}
 function maximum(){return limit(2.6/fit,4,20)}
 function zoom(next,pt={x:0,y:0}){
  const v=next<=fitThreshold?1:Math.min(next,maximum()),factor=v/scale;
  x=pt.x-(pt.x-x)*factor;y=pt.y-(pt.y-y)*factor;
  scale=v;render()
 }
 function clearDrag(){
  for(const id of pointers.keys())if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
  pointers.clear();drag=null;lastTouch=null;lastClick=null;stage.classList.remove('dragging')
 }
 function thumbnail(item,j){
  const b=document.createElement('button'),image=document.createElement('img');
  b.type='button';b.setAttribute('aria-label',item.title);b.dataset.photo=j;
  image.alt='';image.loading='lazy';image.decoding='async';image.src=item.src;
  b.append(image);return b
 }
 function revealThumbnail(){
  if(modal.open&&current&&strip.clientWidth)
   strip.children[index]?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
 }
 function open(i){
  const active=site();if(!active||!Number.isSafeInteger(i))return;
  const list=images(active);
  if(!list.length)return;
  clearDrag();stopRotation();
  index=((i%list.length)+list.length)%list.length;
  current=list[index];
  const id=++serial,item=current,master=item.full||item.src;
  const matching=match(active,index);
  $('fromPhoto').hidden=!matching;
  $('fromPhoto').dataset.index=matching?.index??'';
  $('fromPhoto').dataset.site=matching?.target.id??'';
  $('viewerPlace').textContent=active.city+', '+active.code;
  $('photoCount').textContent=(index+1)+' / '+list.length;
  $('photoTitle').textContent=item.title;
  $('credit').textContent=item.credit;$('credit').href=item.url;
  $('photoOriginal').href=master;
  $('photoOriginal').title='Open full image in a new tab';
  if(catalog!==active){
   strip.replaceChildren(...list.map(thumbnail));catalog=active;
   for(const key of ['next','prev','strip'])$(key).hidden=list.length===1
  }
  if(!modal.open){modal.showModal();modal.querySelector('.close').focus({preventScroll:true})}
  for(const [j,b] of Array.from(strip.children).entries()){
   b.classList.toggle('active',j===index);
   b.setAttribute('aria-current',String(j===index))
  }
  revealThumbnail();
  width=item.width||1;height=item.height||1;loading=true;
  main.hidden=true;main.alt=item.title;preview.hidden=!item.full;
  if(item.full)preview.src=item.src;
  status.textContent='Loading full image…';stage.setAttribute('aria-busy','true');
  reset();
  // Ignore obsolete completions when the user skips quickly through a gallery.
  if(pending){pending.onload=pending.onerror=null;pending.removeAttribute('src')}
  const preload=pending=new Image();
  preload.decoding='async';preload.fetchPriority='high';
  function reveal(src,fallback){
   if(id!==serial||!modal.open)return;
   main.onload=()=>{
    if(id!==serial||!modal.open)return;
    width=main.naturalWidth;height=main.naturalHeight;
    if(!width||!height)return;
    main.hidden=false;preview.hidden=true;loading=false;
    status.textContent=(fallback?'Preview · ':'')+width+' × '+height;
    stage.setAttribute('aria-busy','false');render()
   };
   main.onerror=()=>{
    if(id!==serial)return;
    if(src!==item.src){reveal(item.src,true);return}
    status.textContent='Image unavailable · Use source link';
    stage.setAttribute('aria-busy','false');loading=false;preview.hidden=true
   };
   main.src=src
  }
  preload.onload=()=>reveal(master,false);
  preload.onerror=()=>reveal(item.src,true);
  preload.src=master
 }
 modal.addEventListener('close',()=>{
  if(modal.open)return;
  serial++;clearDrag();current=null;
  if(pending){pending.onload=pending.onerror=null;pending.removeAttribute('src');pending=null}
  main.onload=main.onerror=null;
  main.removeAttribute('src');preview.removeAttribute('src')
 });
 new ResizeObserver(()=>render()).observe(stage);
 // In short landscape views the strip is hidden. Bring the active image
 // back into view when the strip reappears or gets narrower.
 new ResizeObserver(revealThumbnail).observe(strip);
 function step(dir){open(index+dir)}
 $('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
 $('photoFit').onclick=reset;
 $('photoLarger').onclick=()=>zoom(scale*1.45);
 $('photoSmaller').onclick=()=>zoom(scale/1.45);
 function local(e){
  const rect=stage.getBoundingClientRect();
  return {x:e.clientX-rect.x-rect.width/2,y:e.clientY-rect.y-rect.height/2}
 }
 stage.onwheel=e=>{
  e.preventDefault();
  const unit=e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1;
  zoom(scale*Math.exp(limit(-e.deltaY*unit*(e.ctrlKey?.009:.002),-.52,.52)),local(e))
 };
 const gap=(a,b)=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
 function pinch(){
  const [a,b]=pointers.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:gap(a,b)}
 }
 stage.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  e.preventDefault();stage.setPointerCapture(e.pointerId);
  const p=local(e);pointers.set(e.pointerId,p);
  if(pointers.size===1){
   startTap=e.timeStamp;drag=p;moved=false;
   if(scale>1)stage.classList.add('dragging')
  }else{drag=null;moved=true;lastTouch=null}
 };
 stage.onpointermove=e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const p=local(e),multitouch=pointers.size===2,before=multitouch?pinch():null;
  pointers.set(e.pointerId,p);
  if(multitouch){
   const after=pinch();
   x+=after.x-before.x;y+=after.y-before.y;
   zoom(scale*after.d/before.d,after)
  }else{
   if(drag&&gap(drag,p)>5)moved=true;
   if(scale>1){x+=p.x-old.x;y+=p.y-old.y;render()}
  }
 };
 function finish(e){
  if(!pointers.delete(e.pointerId)||pointers.size)return;
  stage.classList.remove('dragging');
  if(!drag||e.type!=='pointerup')return;
  const p=local(e),dx=p.x-drag.x,dy=p.y-drag.y;
  drag=null;
  if(e.pointerType==='touch'&&scale===1&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.34){
    step(dx<0?1:-1);return
  }
  if(moved||Math.hypot(dx,dy)>5||e.timeStamp-startTap>460||loading&&!current.width)return;
  if(e.pointerType==='touch'){
   if(!lastTouch||e.timeStamp-lastTouch.time>330||gap(lastTouch,p)>24){
     lastTouch={...p,time:e.timeStamp};return
   }
   lastTouch=null
  }else{
   if(lastClick&&e.timeStamp-lastClick.time<330&&gap(lastClick,p)<8){lastClick=null;return}
   lastClick={...p,time:e.timeStamp}
  }
  zoom(scale>1?1:Math.min(3,Math.max(2,1/fit)),p)
 }
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=finish;
 window.addEventListener('blur',clearDrag);
 function keydown(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const key=e.key;
  if(key==='ArrowRight'||key==='ArrowLeft'){
   if(e.shiftKey&&scale>1){x+=key==='ArrowRight'?-80:80;render()}
   else step(key==='ArrowRight'?1:-1)
  }else if((key==='ArrowUp'||key==='ArrowDown')&&scale>1){
   y+=key==='ArrowUp'?80:-80;render()
  }else if(key==='+'||key==='=')zoom(scale*1.45);
  else if(key==='-')zoom(scale/1.45);
  else if(key==='0')reset();
  else if(key==='Home')open(0);
  else if(key==='End')open(images(site()).length-1);
  else if(key==='Escape'&&scale>1)reset();
  else return;
  e.preventDefault()
 }
 return {open,keydown}
}
