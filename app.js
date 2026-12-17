import {imageViewer} from './gallery.js?v=9';
import {walkthrough,readLocation} from './visit.js?v=11';
import {attachGestures,compassControls} from './gestures.js?v=12';
import {modelLayer} from './models.js?v=9';
import {descriptions} from './description.js?v=9';
import {matchPhoto,views as stopsBySite} from './viewpoints.js?v=9';
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
const icons={
 door:'<path d="M4 21V5l10-3v20L4 19V5h15v16h-5M10.5 13v-1"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 up:'<path d="m6 15 6-6 6 6"/>',
 share:'<path d="M8 10v-1h-3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-3v1M12 14V2M7.8 6.2 12 2l4.2 4.2"/>',
 help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.3 9a2.8 2.8 0 1 1 4.2 2.25c-1.13.7-1.5 1.1-1.5 2.2M12 17v.1"/>',
 plane:'<path d="M10 8.7 3 13v2l7-1.7.6 5.3-2.3 1.5V22l3.7-.8 3.7.8v-1.9l-2.3-1.5.6-5.3 7 1.7v-2l-7-4.3V5c0-3.8-4-3.8-4 0z"/>',
 campus:'<path d="M2 9 12 3l10 6H2ZM4 20h16M2 22h20M6 12v5m4-5v5m4-5v5m4-5v5"/>',
 earth:'<circle cx="12" cy="12" r="9.3"/><ellipse cx="12" cy="12" rx="4" ry="9.3"/><path d="M3 12h18"/>',
 keys:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8"/>',
 undo:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2.1 8"/>',
 redo:'<path d="M21 4v6h-6m6 0a9 9 0 1 0-2.1 8"/>',
 type:'<path d="M3 6V4h18v2M12 4v16M8 20h8"/>',
 external:'<path d="M14 3h7v7M21 3 11 13M10 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-4"/>',
 compare:'<path d="M12 2v20M8 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3M16 5h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3"/>',
 divide:'<path d="m7 8-4 4 4 4m10-8 4 4-4 4M3 12h18"/>',
 move:'<path d="m9 5 3-3 3 3m4 4 3 3-3 3M5 9l-3 3 3 3m4 4 3 3 3-3"/>',
 walk:'<circle cx="13.5" cy="4" r="2"/><path d="m7 21 4-7 .8-6 2.3 4 4 2M6 14l1-4 4.8-2m-.8 6 4.2 2.7L16.8 21"/>',
 sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 dusk:'<path d="M2 17h20M5 21h14M6 17a6 6 0 1 1 12 0M12 2v4m-9 3 2 2m16-2-2 2"/>',
 focus:'<path d="M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5"/><circle cx="12" cy="12" r="4"/>',
 wide:'<path d="M9 4H4v5m16 0V4h-5M4 15v5h5m6 0h5v-5M4 4l5 5m6 0 5-5M4 20l5-5m6 0 5 5"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>',
 layers:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.3"/>',
 photo:'<rect x="3" y="4" width="18" height="16" rx="2.6"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-4 3 3 4-5 5 5"/>',
 panel:'<rect x="2.5" y="4" width="19" height="16" rx="2.3"/><path d="M9 4v16"/>',
 sort:'<path d="M4 6h16M4 12h12M4 18h7"/>',
 bookmark:'<path d="M5 20.5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v15.5L12 16z"/>',
 target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2z"/>',
 plus:'<path d="M4.5 12h15M12 4.5v15"/>',minus:'<path d="M4.5 12h15"/>',x:'<path d="M5 5l14 14M5 19 19 5"/>',
 check:'<path d="m4 12 5 5L20 6"/>',cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
 satellite:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 rotate:'<path d="M16 6.5c3.6.8 6 2.7 6 5s-2.7 4.4-7 5M8 6.5c-3.6.8-6 2.7-6 5s2.9 4.4 8 5l-3-3m3 3-3 3"/><path d="m12 4-3 7h6z"/>',
 pin:'<path d="M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>'
};
const icon=name=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
all('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const sites=await (await fetch('data.json?v=9')).json(),byId=Object.fromEntries(sites.map(s=>[s.id,s]));
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const mobile=()=>matchMedia('(max-width:740px) and (orientation:portrait),(max-width:560px)').matches;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const body=document.body;
const primary=s=>s.kind==='main'||s.kind==='candidate';
const priority=[...sites].sort((a,b)=>Number(primary(b))-Number(primary(a)));
let lastResult=null,priorScroll=0,fromList=false,closeView=false,active=null,filtered=sites,tab='all',order='featured',saved=new Set(),base='sat',labels=true,rotating=false,ready=false;
let manuallyMoved=false,golden=true,findTimer,tipTimer,toastTimer,shown;
try{
 saved=new Set(JSON.parse(localStorage.getItem('atlas-favorites')||'[]').filter(id=>Object.hasOwn(byId,id)));
 golden=localStorage.getItem('atlas-light')!=='day'
}catch{}
const kind=s=>({main:'State proposal',option:'Alternative site',support:'Supporting site',candidate:'State candidate'})[s.kind];
const classFor=s=>primary(s)?'':'alt';
const header=s=>s.city+', '+s.code;
const thumb=s=>'thumb/'+s.id+'.webp?v=9';
const houston=s=>s.id==='tx'||s.id==='ellington';
const isFolded=()=>body.classList.contains('fold');
const expanded=()=>body.classList.contains('full');
const tip=(el,label)=>{el.dataset.tip=label;el.setAttribute('aria-label',label)};
for(const el of all('[data-tip]'))if(!el.ariaLabel)el.setAttribute('aria-label',el.dataset.tip);
function toast(message){
 const el=$('toast');el.textContent=message;el.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2400)
}
function hideTooltip(){clearTimeout(tipTimer);$('tooltip').hidden=true;shown=null}
function describe(el,delay=260){
 if(shown===el)return;
 hideTooltip();
 if(!el||el.disabled||matchMedia('(hover:hover) and (min-width:650px)').matches&&el.matches('.tools>.tool,.walkRail>.tool,#layers'))return;
 shown=el;
 tipTimer=setTimeout(()=>{
  if(!el.isConnected||!el.offsetWidth)return;
  const t=$('tooltip'),dialog=el.closest('dialog');
  (dialog||body).append(t);
  t.textContent=el.dataset.tip;t.hidden=false;
  const r=el.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight;
  let x=r.x+(r.width-w)*.5,y=r.top-h-8,from='center bottom';
  if(el.closest('.tools,.walkRail')&&!el.closest('.rose')){
   x=r.left-w-10;y=r.y+(r.height-h)*.5;from='right center'
  }else if(y<10){y=r.bottom+8;from='center top'}
  t.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+'px';t.style.top=Math.max(7,Math.min(innerHeight-h-8,y))+'px';
  t.style.setProperty('--from',from)
 },delay)
}
document.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')describe(e.target.closest('[data-tip]'))});
document.addEventListener('pointerout',e=>{if(shown&&!shown.contains(e.relatedTarget))hideTooltip()});
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))describe(e.target.closest('[data-tip]'),110)});
document.addEventListener('focusout',hideTooltip);
document.addEventListener('pointerdown',e=>{
 hideTooltip();
 if(e.pointerType==='touch'&&!e.target.closest('#compass'))describe(e.target.closest('[data-tip]'),520)
},true);
document.addEventListener('pointerup',hideTooltip);
document.addEventListener('scroll',hideTooltip,true);
window.addEventListener('blur',hideTooltip);
const views=s=>[...s.gallery,{src:'terrain/'+s.id+'.jpg?v=9',credit:'USGS National Map',title:'Aerial view of the site',url:'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer'}];
const satellite='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const world=[[-180,-85], [180,-85],[180,85],[-180,85],[-180,-85]];
const zoomVal=(...items)=>['interpolate',['linear'],['zoom'],...items];
const localSrc=file=>({type:'geojson',maxzoom:22,data:new URL(file,location.href).href});
const style={version:8,glyphs:new URL('0-255.pbf',location.href).href.replace('0-255.pbf','{range}.pbf')+'?font={fontstack}',sources:{
 satellite:{type:'raster',tiles:[satellite],tileSize:256,maxzoom:19},
 streets:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19},
 states:localSrc('states.json'),outlines:localSrc('borders.json'),us:localSrc('us.json'),
 wash:{type:'geojson',maxzoom:22,data:{type:'Polygon',coordinates:[world]}}
},layers:[
 {id:'base',type:'background',paint:{'background-color':'#14263b'}},
 {id:'fallback',type:'fill',source:'us',paint:{'fill-color':'#34485a'}},
 {id:'sat',type:'raster',source:'satellite',paint:{'raster-saturation':zoomVal(5,-.18,11,-.04,15,0),'raster-brightness-max':zoomVal(5,.86,11,.94,15,1),'raster-fade-duration':240}},
 {id:'streets',type:'raster',source:'streets',layout:{visibility:'none'},paint:{'raster-saturation':-.47}},
 {id:'tone',type:'fill',source:'wash',paint:{'fill-color':'#071c38','fill-opacity':zoomVal(4,.29,8,.13,14,0)}},
 {id:'states',type:'line',source:'outlines',maxzoom:10,paint:{'line-width':zoomVal(3,.8,6,1.3,9,.8),'line-opacity':zoomVal(5,.47,9,.14),'line-color':'#eaf4ff'}},
 {id:'country',type:'line',source:'us',maxzoom:9,paint:{'line-width':1.15,'line-color':'#dde9ff','line-opacity':.5}},
 {id:'names',type:'symbol',source:'states',maxzoom:8,layout:{
  'text-field':['step',['zoom'],['get','abbr'],4.9,['get','name']],
  'text-font':['Open Sans Semibold'],'text-size':zoomVal(2,10,4,12,7,15),
  'text-letter-spacing':.16,'text-padding':9,'text-max-width':14
 },paint:{'text-color':'#e2ecf8','text-halo-color':'#122133','text-halo-width':1.1,'text-opacity':zoomVal(2,.51,4,.68,7,.81)}}
]};
// Use map padding so dragging and projection remain aligned with the visible map.
function margins(){
 const side=$('sidebar'),css=getComputedStyle(side);
 const none={left:0,right:0,top:0,bottom:0};
 if(isFolded())return none;
 if(mobile()){
  const height=parseFloat(css.getPropertyValue('--sheet'));
  return {...none,bottom:Math.round(Math.min(innerHeight*.65,height)+(parseFloat(css.bottom)||0)+(active&&!body.classList.contains('flat')?58:18))}
 }
 return {...none,left:Math.round(side.offsetWidth+2*parseFloat(css.left))}
}
let space=margins();
function free(){
 return {w:Math.max(130,$('maparea').clientWidth-space.left-space.right),
   h:Math.max(120,$('maparea').clientHeight-space.top-space.bottom)}
}
function homeCamera(){
 const {w,h}=free();
 const dx=59.5/360,dy=.093;
 return {center:[-96.6,38.7],padding:space,zoom:Math.max(1.45,Math.log2(Math.min(Math.max(164,w-(mobile()?13:58))/(512*dx),Math.max(150,h-(mobile()?76:105))/(512*dy)))),pitch:0,bearing:0}
}
let map=null,flat=null;
try{
 map=new maplibregl.Map({container:'map',style,...homeCamera(),attributionControl:false,renderWorldCopies:false,minZoom:1.45,maxZoom:19.1,maxPitch:71.5,pixelRatio:Math.min(devicePixelRatio||1,mobile()?1.35:1.7),
 boxZoom:false,keyboard:false,dragPan:{deceleration:2200,maxSpeed:1100,linearity:.29},bearingSnap:5,
 pitchWithRotate:true,clickTolerance:4,canvasContextAttributes:{antialias:true},fadeDuration:120});
 if(!map.getCanvas().getContext('webgl2'))throw Error('WebGL unavailable');
}catch{
 // Imagery, site information, saved locations and deep links still work on
 // machines with hardware acceleration disabled or unavailable.
 map?.remove();map=null;
 const host=$('map');
 host.replaceChildren();host.className='';
 body.classList.add('flat');
 const {flatMap}=await import('./flat.js?v=9');
 flat=await flatMap({host,sites,views})
}
map?.addControl(new maplibregl.ScaleControl({unit:'imperial',maxWidth:90}),'bottom-left');
// Retain native two-finger gestures and cursor-centered wheel and trackpad zoom.
map?.scrollZoom.setWheelZoomRate(1/500);
map?.scrollZoom.setZoomRate(1/142);
const campus=map&&modelLayer();
const cameraKeys=map&&compassControls(map,()=>{manuallyMoved=true;stopRotation();menu(false);clearTimeout(findTimer)});
function showLight(){
 for(const el of [$('walkLight'),$('light')]){
  el.innerHTML=icon(golden?'dusk':'sun');
  el.setAttribute('aria-pressed',golden);
  tip(el,golden?'Switch to daylight':'Golden hour')
 }
}
function light(){
 if(!active)return;
 campus.lighting(golden,active.id==='tempe'?207:preset(active,true)[1]);showLight();
 body.classList.toggle('golden',golden);position()
}
$('light').onclick=()=>{
 golden=!golden;
 try{localStorage.setItem('atlas-light',golden?'golden':'day')}catch{}
 light()
};
for(let event of ['mousedown','touchstart','wheel']){
 map?.on(event,()=>{stopRotation();manuallyMoved=true;clearTimeout(findTimer)})
}
const releaseGesture=!map?()=>{}:attachGestures(map,()=>{manuallyMoved=true;stopRotation();menu(false);clearTimeout(findTimer)},(x,y)=>campus.pick(x,y));
map?.on('error',e=>{if(!['satellite','streets'].includes(e.sourceId))console.warn(e.error)});
function position(){
 if(body.classList.contains('walking'))return;
 flat?.update(active,space);
 if(flat&&active){for(const s of sites)s.marker.hidden=true;return}
 const w=$('map').clientWidth,h=$('map').clientHeight-space.bottom,z=map?.getZoom()??3;
 const occupied=[],texts=[];
 const compact=w-space.left<630;
 for(const s of preview?[preview,...priority.filter(s=>s!==preview)]:priority){
  const mark=s.marker;
  if(!mark)continue;
  const p=(map||flat).project(s.coord),x=p.x,y=p.y,chosen=s===active,main=primary(s);
  let visible=(filtered.includes(s)||chosen)&&x>=space.left-10&&x<w+20&&y>=-20&&y<h+8&&(!chosen||z<10.7);
  if(visible&&!chosen&&occupied.some(([u,v])=>Math.hypot(x-u,y-v)<(main?(compact?13:16):z<5?29:21)))visible=false;
  if(mark.hidden===visible)mark.hidden=!visible;
  if(!visible)continue;
  occupied.push([x,y]);mark.style.transform='translate3d('+(x-17).toFixed(1)+'px,'+(y-17).toFixed(1)+'px,0)';
  mark.classList.toggle('tipWest',x>w-168);
  mark.classList.toggle('tipEast',x<space.left+156);
  mark.classList.toggle('tipBelow',y<95);
  if(labels&&(z>=5.1||main&&(!compact||w-space.left>470||['tx','mesa','fl','oh','springs','ca','wa','pittsburgh'].includes(s.id))||filtered.length<=3))texts.push({mark,x,y,s});
  else if(!s.label.hidden)s.label.hidden=true
 }
 const done=[];
 for(const {x,y,s} of texts){
  const l=s.label,width=s.width||s.letters*(compact?6.7:7.65)+8;let placed=false;
  for(const [a,b] of [[x,y+24],[x,y-24],[x+22+width/2,y],[x-22-width/2,y]]){
   if(a-width/2<space.left+4||a+width/2>w-5||b<11||b>h-24||(a+width/2>w-73&&b>h-306)||(b<77&&a+width/2>w-132))continue;
   if(occupied.some(([u,v])=>Math.abs(u-a)<width/2+13&&Math.abs(v-b)<21)||done.some(([u,v,W])=>Math.abs(u-a)<(width+W)/2+3&&Math.abs(v-b)<19))continue;
   done.push([a,b,width]);placed=true;
   const top=Math.round(b-y+17),left=Math.round(a-x+17);
   if(top!==s.labelTop){s.labelTop=top;l.style.top=top+'px'}
   if(left!==s.labelLeft){s.labelLeft=left;l.style.left=left+'px'}
   break
  }
  if(l.hidden===placed)l.hidden=!placed
 }
 if(!map)return;
 if(active&&golden){
   const az=(preset(active,true)[1]+15-map.getBearing())*Math.PI/180;
   $('shade').style.setProperty('--az',(50+Math.sin(az)*73).toFixed(1)+'%');
   $('shade').style.setProperty('--glare',(Math.pow(Math.max(0,Math.cos(az)),4)*Math.min(1,Math.max(0,(map.getPitch()-31)/31))).toFixed(3))
 }
 $('shade').style.setProperty('--air',Math.max(0,Math.min(1,(map.getPitch()-51)/20))*Math.max(0,Math.min(1,(z-9)/3)));
}
for(const s of sites){
 const m=document.createElement('button');m.className='spot '+classFor(s);m.ariaLabel=header(s)+' · '+s.place;
 const label=s.id==='ellington'?'Ellington':s.city;
 m.innerHTML='<span class="point"></span><span class="text">'+safe(label)+'</span><span class="hint"><img alt="" loading="lazy" src="'+thumb(s)+'"><span>'+safe(header(s))+'<small>'+safe(s.place)+'</small></span></span>';
 m.onclick=e=>select(s,false,true,e.metaKey||e.ctrlKey||undefined);m.onmouseenter=()=>highlight(s,true);m.onmouseleave=()=>highlight(s,false);
 $('map').append(m);s.marker=m;s.label=m.querySelector('.text');s.letters=s.label.textContent.length
}
let preview=null;
function highlight(s,on){
 s.marker.classList.toggle('lit',on);$('entry-'+s.id)?.classList.toggle('lit',on)
}
let moved=true;
map?.on('move',()=>{moved=true});map?.on('resize',()=>{moved=true});
map?.on('render',()=>{if(moved){moved=false;position()}});
function syncSaved(){
 const count=$('savedCount');count.textContent=saved.size;count.hidden=!saved.size;
 if(!active)return;
 const is=saved.has(active.id);
 $('saveActive').setAttribute('aria-pressed',is);
 tip($('saveActive'),is?'Remove from saved':'Save site')
}
function saveButton(s){
 const is=saved.has(s.id);
 return '<button class="icon" data-save="'+s.id+'" aria-pressed="'+is+'" aria-label="'+(is?'Unsave ':'Save ')+safe(header(s)+' · '+s.place)+'" data-tip="'+(is?'Remove from saved':'Save site')+'">'+icon('bookmark')+'</button>'
}
function save(s){
 hideTooltip();
 if(saved.has(s.id))saved.delete(s.id);else saved.add(s.id);
 try{localStorage.setItem('atlas-favorites',JSON.stringify([...saved]))}catch{toast('Saved for this visit')}
 syncSaved();
 if(tab==='saved')renderList();
 else{
  const entry=$('entry-'+s.id)?.querySelector('[data-save]');
  if(entry){
   const focus=entry===document.activeElement;
   entry.outerHTML=saveButton(s);
   if(focus)$('entry-'+s.id)?.querySelector('[data-save]')?.focus({preventScroll:true})
  }
 }
}
const words={
 fl:'Cape Canaveral NASA Brevard UCF Orlando',tx:'Clear Lake NASA JSC Texas Space Commission',
 ellington:'airfield airport flight hangars EFD Houston Spaceport Texas Space Commission',
 pittsburgh:'airport Allegheny',ut:'Davis County',oh:'Wright Patterson air force base',
 mesa:'Tempe Phoenix Gateway Horizon Bay',reno:'Fernley',grissom:'Peru Indiana',
 md:'NASA',flagstaff:'Moon Yard NAU',springs:'UCCS'
};
const hasInterior=s=>stopsBySite[s.id]?.some(view=>view.interior);
const normalize=text=>text.toLowerCase().replace(/[.,·–—-]+/g,' ').trim();
const stateCodes=new Map(sites.flatMap(s=>[[normalize(s.state),s.code],[normalize(s.code),s.code]]));
const searchIndex=new Map(sites.map(s=>[s,normalize([s.city,s.code,s.state,s.place,kind(s),words[s.id]||''].join(' '))]));
const roomIndex=new Map(sites.map(s=>[s,stopsBySite[s.id].filter(v=>v.interior).map(v=>({view:v,title:normalize(v.title)}))]));
const matchedRooms=new Map();
function matchesSite(s,query,state){
 if(state)return s.code===state;
 const location=searchIndex.get(s);
 const unmatched=query.filter(word=>!location.includes(word));
 if(!unmatched.length){
  const title=query.join(' ');
  if(title.length>=3){
   const exact=roomIndex.get(s).filter(r=>r.title.includes(title));
   if(exact.length)matchedRooms.set(s,exact.map(r=>r.view))
  }
  return true
 }
 // A city and room may be searched together. Require all remaining words
 // to occur in one room, not separate stops at opposite ends of the tour.
 const hits=roomIndex.get(s).filter(r=>unmatched.every(word=>r.title.includes(word)));
 if(!hits.length)return false;
 matchedRooms.set(s,hits.map(r=>r.view));
 return true
}
const plural=(n,item)=>n+' '+item+(n===1?'':'s');
function renderList(){
 preview=null;
 const phrase=normalize($('query').value);
 const query=phrase.split(/\s+/),state=stateCodes.get(phrase);
 matchedRooms.clear();
 filtered=sites.filter(s=>(tab==='all'||(tab==='saved'?saved.has(s.id):tab==='interiors'?hasInterior(s):s.rendered))&&matchesSite(s,query,state));
 if(order!=='featured')filtered.sort((a,b)=>a[order].localeCompare(b[order])||a.city.localeCompare(b.city)||a.place.localeCompare(b.place));
 const rows=filtered;
 $('count').textContent=plural(rows.length,'site')+' · '+plural(new Set(rows.map(s=>s.code)).size,'state');
 const emptySaved=tab==='saved'&&!saved.size;
 $('list').innerHTML=rows.map(s=>{
  const hit=matchedRooms.get(s)?.[0];
  const src=hit?s.gallery[hit.photo].src:thumb(s);
  return '<div class="entry" id="entry-'+s.id+'"><button class="row" data-open="'+s.id+'"><span class="thumb"><img src="'+safe(src)+'" loading="lazy" alt=""></span><span class="rowtext"><strong>'+safe(header(s))+'</strong><span class="sub">'+safe(hit?hit.title:s.place)+'</span></span></button>'+saveButton(s)+'</div>'
 }).join('')||'<div class="empty">'+icon(emptySaved?'bookmark':'search')+'<strong>'+(emptySaved?'No saved sites yet':'No matching sites')+'</strong><p>'+(emptySaved?'Use the bookmark beside a site to save it here.':'Try another city or state.')+'</p><button id="clearSearch">Show all sites</button></div>';
 if($('clearSearch'))$('clearSearch').onclick=()=>{tab='all';$('query').value='';filter()};
 for(const b of all('.row')){
  const s=byId[b.dataset.open];
  const hover=on=>{
   if(active)return;
   preview=on?s:null;highlight(s,on);position()
  };
  b.onmouseenter=()=>hover(true);b.onmouseleave=()=>hover(false);
  b.onfocus=()=>{if(b.matches(':focus-visible'))hover(true)};b.onblur=()=>hover(false)
 }
 for(const b of all('[data-tab]'))b.setAttribute('aria-pressed',b.dataset.tab===tab);
 for(const b of all('[data-sort]'))b.setAttribute('aria-pressed',b.dataset.sort===order);
 for(const s of sites)s.marker.classList.remove('lit');
 syncSaved();position()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-open]'),k=e.target.closest('[data-save]'),img=e.target.closest('[data-photo]'),room=e.target.closest('[data-room]');
 if(b&&!(active?.id===b.dataset.open&&b.closest('#houston'))){
  const fromResults=b.classList.contains('row');
  select(byId[b.dataset.open],false,true,e.metaKey||e.ctrlKey||undefined);
  if(fromResults&&mobile()&&(tab==='interiors'||matchedRooms.has(active)))expandSheet(true)
 }
 if(k)save(byId[k.dataset.save]);
 if(img)album.open(+img.dataset.photo);
 if(room)openStop(+room.dataset.room);
 if(!e.target.closest('.layerContainer'))menu(false);
 if(!e.target.closest('.sortArea'))sortMenu(false)
});
function filter(){
 renderList();$('list').scrollTop=0;focusMatches()
}
for(const b of all('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;filter()};
function focusMatches(){
 clearTimeout(findTimer);
 findTimer=setTimeout(()=>{
  if(!map||active||!filtered.length||!ready)return;
  manuallyMoved=false;
  if($('query').value.trim()===''&&tab!=='saved'){map.easeTo({...homeCamera(),duration:reduced?0:410});return}
  const bounds=new maplibregl.LngLatBounds();
  filtered.forEach(s=>bounds.extend(s.coord));
  const {w,h}=free(),inset=Math.min(76,w*.12,h*.15);
  const camera=map.cameraForBounds(bounds,{padding:inset,maxZoom:8.8});
  if(camera)map.easeTo({...camera,padding:space,pitch:0,bearing:0,duration:reduced?0:610})
 },235)
}
$('query').oninput=filter;
$('query').onfocus=()=>{if(mobile())expandSheet(true)};
document.addEventListener('focusin',e=>{
 if(!e.target.closest('.sortArea'))sortMenu(false);
 if(!e.target.closest('.layerContainer'))menu(false)
});
function sortMenu(open){$('sortMenu').hidden=!open;$('sort').setAttribute('aria-expanded',open)}
$('sort').onclick=()=>sortMenu($('sortMenu').hidden);
for(const b of all('[data-sort]'))b.onclick=()=>{
 order=b.dataset.sort;$('sort').querySelector('span').textContent=b.textContent;
 sortMenu(false);renderList();$('list').scrollTop=0;$('sort').focus({preventScroll:true})
};
// Each shot gives horizontal span in metres, compass bearing, pitch, and
// east and south offsets in metres from the proposal reference point.
const shots={
 tx:[[2360,25.4,48,42,-40],[525,25.4,67,-82,189]],
 fl:[[1630,90,60,0,-315],[346,90,69,-96,0]],
 mesa:[[1190,39,56,0,0],[408,21,67,-163,-8]],
 pittsburgh:[[1050,4,50,-33,-28],[555,-14,60,-20,14]],
 springs:[[1130,-64,55,0,-95],[490,-64,64,18,-8]],
 reno:[[3120,29,52,0,-55],[490,-14,62,-250,18]],
 oh:[[1200,-25,47,-210,15],[168,-23,50,-142.7,60.56]],
 flagstaff:[[660,-7,58,0,0],[305,2,68,0,47]],
 philadelphia:[[578,6,57,0,0],[226,0,70,0,20]],
 thirdcreek:[[1370,-7,54,325,-45],[564,-5,61,325,-19]],
 ellington:[[1050,114,61,18,-28],[420,112,67,-44,-15]],
 ca:[[664,16,49,24,34],[202,-51,65,-93,-31]],
 ut:[[841,12,54,58,41],[198,38,63,62,29]],
 wa:[[674,-17,51,0,5],[336,-28,64,-17,11]],
 monroe:[[715,-7,49,59,0],[164,22,65,36,24]],
 sugargrove:[[1045,20,47,142,-34],[214,9,63,25,12]],
 la:[[610,-33,50,0,0],[224,-3,63,0,4]],
 langley:[[495,5,56,0,0],[224,-9,62,1,-7]],
 kaysville:[[455,-31,47,-8,10],[209,-7,63,-22,-42]],
 innovation:[[381,-49,49,35,-15],[192,-6,61,20,-3]],
 auburn:[[556,-27,53,-22,29],[265,62,61,-29,16]],
 falcon:[[627,-26,50,46,86],[225,127,61,47,46]],
 moffett:[[665,9,52,-48,5],[228,-17,63,-44,-29]],
 wallops:[[613,15,51,59,42],[210,5,64,25,-4]],
 bridgeport:[[1440,-42,49,41,55],[404,-38,62,-18,-35]],
 sterling:[[2050,-7,47,206,31],[463,-11,62,0,-8]],
 heritage:[[1880,-5,46,-258,-34],[375,-26,62,0,0]],
 eagle:[[829,-33,49,-69,-25],[319,-29,60,0,0]],
 grissom:[[548,-43,52,-7,14],[259,-37,66,-27.699,-52.094]],
 purdue:[[507,-6,52,0,8],[259,3,66,12.267,-57.711]],
 leap:[[510,-17,52,0,-58],[259,-9,66,0,-59]],
 indy:[[502,-47,52,19,-11],[259,-39,66,-29.5,-51.095]],
 al:[[644,-42,52,-23,-58],[259,-37,66,-27.699,-52.094]],
 tn:[[607,-1,52,0,-11],[259,7,66,16.263,-56.714]],
 tempe:[[279,30,52,46,10],[143,39,63,-6,5]]
};
function preset(s,close){
 if(shots[s.id])return shots[s.id][close?1:0];
 const desert=s.code==='NV', angle=s.angle*Math.PI/180;
 const offset=desert?18:-59;
 return close?[desert?296:259,s.angle-9,66,-offset*Math.sin(angle),offset*Math.cos(angle)]
             :[desert?877:713,s.angle-17,52,0,0];
}
function fitSite(s,fast=false,local=false){
 manuallyMoved=false;
 const [size,bearing,pitch,east,south]=preset(s,closeView);
 const {w,h}=free();
 const factor=Math.min(w*(closeView?.93:.845),Math.max(120,h-103)*(closeView?(s.id==='tx'?1.13:1.37):1.13))/size;
 const z=Math.log2(factor*40075017*Math.cos(s.coord[1]*Math.PI/180)/512);
 const p=maplibregl.MercatorCoordinate.fromLngLat(s.coord),unit=p.meterInMercatorCoordinateUnits();
 const focus=new maplibregl.MercatorCoordinate(p.x+east*unit,p.y+south*unit).toLngLat();
 const camera={padding:space,center:focus,zoom:Math.max(11.8,Math.min(map.getMaxZoom(),z)),bearing,pitch};
 if(fast||reduced)map.jumpTo(camera);
 else if(local&&map.getZoom()>10&&map.getCenter().distanceTo(focus)<5500)map.easeTo({...camera,duration:675,easing:t=>t*t*(3-2*t)});
 else map.flyTo({...camera,duration:map.getZoom()<10?1430:1220,curve:1.34})
}
function framing(close){
 closeView=close;
 $('frame').setAttribute('aria-pressed',close);
 $('frame').innerHTML=icon(close?'wide':'focus');
 tip($('frame'),close?'Full site':'Close-up')
}
$('frame').onclick=()=>{
 if(!active)return;
 stopRotation();framing(!closeView);fitSite(active,false,true)
};
let showProposal=true;
const tour=flat?{open:false,stops:()=>stopsBySite[active?.id]||[]}:walkthrough({campus,map,site:()=>active,showLight,icon,toast,
 reset:()=>{
  if(!active)return;
  resizePanel();toggle(showProposal);
  if(!manuallyMoved)fitSite(active,true)
 },
 toggleLight:()=>{golden=!golden;try{localStorage.setItem('atlas-light',golden?'golden':'day')}catch{}light()},
 stop:()=>{
  ensureModel();
  hideTooltip();releaseGesture();stopRotation();menu(false);clearTimeout(findTimer);
  const flying=map.isMoving();map.stop();
  showProposal=campus.enabled;
  if(!showProposal)toggle(true);
  if(!manuallyMoved&&(flying||map.getZoom()<11))fitSite(active,true)
 }});
function link(url,title){
 return '<a target="_blank" rel="noopener" href="'+safe(url)+'">'+title+icon('external')+'</a>'
}
async function copy(value,message,source){
 try{await navigator.clipboard.writeText(value);toast(message)}
 catch{
  const temp=document.createElement('textarea');
  temp.style.cssText='position:fixed;top:0;left:-5000px';temp.value=value;
  body.append(temp);temp.select();
  try{if(document.execCommand('copy'))toast(message);else prompt('Copy this text',value)}
  catch{prompt('Copy this text',value)}
  finally{temp.remove();source?.focus({preventScroll:true})}
 }
}
function makePanel(s){
 const photos=views(s),title=safe(header(s)),stops=tour.stops();
 const matches=matchedRooms.get(s);
 const rooms=stops.map((view,i)=>({...view,i,match:matches?.includes(view)})).filter(v=>v.interior);
 if(matches)rooms.sort((a,b)=>Number(b.match)-Number(a.match));
 const first=!!matches||tab==='interiors'&&rooms.length>0;
 const main=s.rendered?'Proposal':'Illustration';
 $('visit').hidden=!map||!stops.length;
 const overview=stops.findIndex(v=>v.overview);
 $('sitePlan').hidden=!map||overview<0;
 $('sitePlan').onclick=()=>{if(overview>=0)openStop(overview)};
 $('interiorTour').hidden=!map||!rooms.length;
 $('interiorTour').onclick=()=>{if(rooms.length)openStop(rooms[0].i)};
 $('visit').innerHTML=icon('walk')+(s.rendered?'3D tour':'3D model');
 $('after').querySelector('span').textContent=main;
 $('placeTitle').textContent=header(s);$('placeSub').textContent=s.place;
 $('houston').hidden=!houston(s);
 for(const button of all('#houston button'))button.setAttribute('aria-pressed',button.dataset.open===s.id);
 $('viewGallery').querySelector('span').textContent=s.gallery.length?'Gallery':'Site photo';
 $('viewGallery').setAttribute('aria-label',s.gallery.length?'Open gallery, '+plural(photos.length,'image'):'Site photo');
 const same=sites.filter(t=>t!==s&&t.code===s.code&&!houston(s));
 const basis=s.rendered?'The 3D model follows the published artwork. Building dimensions and locations are estimates.'+(rooms.length?' The interiors reproduce visible features. Areas beyond the drawings are estimated.':''):'The state identified this location. The 3D illustration is an imagined layout. No detailed architectural rendering was available.';
 const roomButton=v=>'<button class="roomRow" data-room="'+v.i+'"><img loading="lazy" src="'+safe(s.gallery[v.photo].src)+'" alt=""><span>'+safe(v.title)+'</span>'+icon('right')+'</button>';
 const interiors=rooms.length?'<section class="detailsSection rooms"><h3>Interiors<small>'+plural(rooms.length,'view')+'</small></h3>'+rooms.slice(0,3).map(roomButton).join('')+
  (rooms.length>3?'<details class="moreRooms"><summary>Show '+(rooms.length-3)+' more'+icon('down')+'</summary>'+rooms.slice(3).map(roomButton).join('')+'</details>':'')+'</section>':'';
 const links=link(s.url,s.rendered?'Proposal materials':'Proposal source')+(s.reference&&s.url!==s.reference?link(s.reference,'Site source'):'');
 $('detailsBody').innerHTML=(first?interiors:'')+'<button class="hero" data-photo="0" aria-label="Open gallery for '+title+'"><img alt="'+safe(photos[0].title)+'" src="'+safe(photos[0].src)+'"><span>'+icon('photo')+(s.gallery.length?plural(photos.length,'image'):'Aerial view')+'</span></button>'+
 (photos.length>2?'<div class="previews">'+photos.slice(1,5).map((p,i)=>'<button class="stripThumb" data-photo="'+(i+1)+'" aria-label="'+safe(p.title)+'"><img src="'+safe(p.src)+'" alt="">'+(i===3&&photos.length>5?'<span>+'+(photos.length-4)+'</span>':'')+'</button>').join('')+'</div>':'')+
 (first?'':interiors)+
 '<div class="type">'+kind(s)+(flat?'':s.rendered?' · 3D estimate':' · Illustrative layout')+'</div><p class="summary">'+safe(descriptions[s.id])+'</p>'+
 '<details><summary>'+icon('info')+'Model and location notes'+icon('down')+'</summary><p class="note">'+basis+'</p><button class="coords" id="copy" data-tip="Copy coordinates">'+s.coord[1].toFixed(5)+'° N, '+Math.abs(s.coord[0]).toFixed(5)+'° W '+icon('copy')+'</button><p class="note">'+safe(s.note)+'</p></details><div class="sources">'+links+'</div>'+
 (same.length?'<section class="detailsSection"><h3>Also in '+safe(s.state)+'</h3>'+same.map(o=>'<button class="related" data-open="'+o.id+'">'+icon('pin')+'<span>'+safe(o.city)+'<small>'+safe(o.place)+'</small></span>'+icon('right')+'</button>').join('')+'</section>':'');
 const more=$('detailsBody').querySelector('.moreRooms');
 if(more)more.ontoggle=()=>{more.querySelector('summary').firstChild.nodeValue=more.open?'Show fewer':'Show '+(rooms.length-3)+' more'};
 $('detailsBody').scrollTo({top:0,behavior:'instant'});
 $('copy').onclick=()=>copy(s.coord.slice().reverse().join(', '),'Coordinates copied',$('copy'));
 syncSaved()
}
$('back').onclick=()=>home();
$('copyLink').onclick=()=>copy(location.href,'Site link copied',$('copyLink'));
$('saveActive').onclick=()=>save(active);
function panel(site){
 preview=null;
 const show=!!site;
 body.classList.toggle('examining',show);body.classList.toggle('houstonSite',!!site&&houston(site));
 body.classList.remove('full','fold');
 $('catalog').hidden=$('brand').hidden=show;
 for(const id of ['detail','back','saveActive','copyLink'])$(id).hidden=!show;
 $('comparison').hidden=$('center').hidden=!show||!map;
 $('overview').hidden=show;
 for(const s of sites){highlight(s,false);s.marker.classList.toggle('selected',s===site)}
 if(site)makePanel(site);
 else $('detailsBody').replaceChildren();
 resizePanel()
}
let selection=0;
function ensureModel(){
 if(!active||!map||campus.site===active)return;
 campus.set(active);light()
}
function select(s,fast=false,historyUpdate=true,close=s?.id==='tx'){
 if(!s)return;
 if(!active){
  priorScroll=$('list').scrollTop;lastResult=s.id;fromList=expanded()||document.activeElement===$('query')
 }
 if(historyUpdate&&location.hash!=='#'+s.id)history.pushState({close},'','#'+s.id);
 if(!ready)return;
 if(tour.open)tour.close(false,false);
 releaseGesture();stopRotation();active=s;framing(close);
 clearTimeout(findTimer);$('query').blur();hideTooltip();sortMenu(false);menu(false);
 panel(s);map?.stop();
 if(historyUpdate)$('placeTitle').focus({preventScroll:true});
 if(!map)return;
 const step=++selection;
 if(campus.site&&campus.site!==s)campus.set(null);
 showLight();body.classList.toggle('golden',golden);
 toggle(s.rendered);setAerial(s);manuallyMoved=false;
 // Paint the selected site first. Build the large meshes only if this
 // location is still active and the published/illustrative view is visible.
 const enter=()=>{
  if(step!==selection||active!==s||tour.open)return;
  if(campus.enabled)ensureModel();
  if(!manuallyMoved&&!rotating)fitSite(s,fast,true);
  position()
 };
 if(fast||!s.rendered)enter();
 else requestAnimationFrame(()=>setTimeout(enter,0))
}
function setAerial(s){
 if(map.getLayer('air')){map.removeLayer('air');map.removeSource('air')}
 if(!s)return;
 const c=maplibregl.MercatorCoordinate.fromLngLat(s.coord),d=c.meterInMercatorCoordinateUnits()*s.extent/2;
 const coords=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>new maplibregl.MercatorCoordinate(c.x+x*d,c.y+y*d).toLngLat().toArray());
 map.addSource('air',{type:'image',url:'terrain/'+s.id+'.jpg?v=9',coordinates:coords});
 map.addLayer({id:'air',type:'raster',source:'air',minzoom:10},'sat')
}
function home(clear=false,update=true){
 selection++;
 if(tour.open)tour.close(false,false);
 clearTimeout(findTimer);active=null;releaseGesture();framing(false);stopRotation();
 body.classList.remove('golden','original');
 if(clear){tab='all';$('query').value='';renderList();$('list').scrollTop=0}
 panel(null);
 if(!clear&&lastResult){
  if(fromList&&mobile())expandSheet(true);
  $('list').scrollTop=priorScroll;
  const row=$('entry-'+lastResult)?.querySelector('.row');
  if(!mobile()||expanded()){
   (row||$('query')).focus({preventScroll:true});
   if(row&&document.activeElement.matches(':focus-visible'))row.scrollIntoView({block:'nearest',behavior:'instant'})
  }
 }
 lastResult=null;fromList=false;
 if(ready&&map){campus.set(null);setAerial(null)}
 manuallyMoved=false;map?.stop();map?.flyTo({...homeCamera(),duration:reduced?0:1190});
 if(update&&location.hash)history.pushState(null,'',location.pathname+location.search);
 position()
}
function toggle(on){
 campus.enabled=on;map.triggerRepaint();
 document.body.classList.toggle('original',!on);
 $('light').disabled=!on;
 for(let id of ['before','after']){
   let selected=(id==='after')===on;$(id).classList.toggle('active',selected);$(id).setAttribute('aria-pressed',selected)
 }
}
$('before').onclick=()=>toggle(false);$('after').onclick=()=>{ensureModel();toggle(true)};
$('center').onclick=()=>{stopRotation();framing(false);fitSite(active,false,true)};
$('overview').onclick=() =>home(true);$('brand').onclick=()=>home(true);
let raf=0;
function stopRotation(){if(!rotating)return;rotating=false;cancelAnimationFrame(raf);$('rotate').setAttribute('aria-pressed',false);tip($('rotate'),'Orbit site');$('rotate').innerHTML=icon('rotate')}
$('rotate').onclick=()=>{
 if(rotating)return stopRotation();
 manuallyMoved=true;map.stop();rotating=true;$('rotate').setAttribute('aria-pressed',true);tip($('rotate'),'Stop orbit');$('rotate').innerHTML=icon('pause');
 let previous=performance.now(),bearing=map.getBearing();
 const start=previous,initialPitch=map.getPitch(),orbitCenter=map.getCenter();
 function orbit(t){
  if(!rotating||!active)return;
  bearing+=Math.min(64,Math.max(0,t-previous))*.007;previous=t;
  const f=Math.max(0,Math.min(1,(t-start)/610));
  map.jumpTo({center:orbitCenter,bearing,pitch:initialPitch+Math.max(0,45-initialPitch)*f*f*(3-2*f)});
  raf=requestAnimationFrame(orbit)
 }
 raf=requestAnimationFrame(orbit)
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRotation()});
function menu(open){$('layerMenu').hidden=!open;$('layers').setAttribute('aria-expanded',open)}
$('layers').onclick=()=>menu($('layerMenu').hidden);
function updateMenu(){
 all('[data-base]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.base===base));
 $('labels').setAttribute('aria-pressed',labels)
}
all('[data-base]').forEach(b=>b.onclick=()=>{
 if(!ready||!map)return;
 base=b.dataset.base;
 for(let id of ['sat','streets'])map.setLayoutProperty(id,'visibility',id===base?'visible':'none');
 map.setLayoutProperty('tone','visibility',base==='sat'?'visible':'none');

 $('attribution').innerHTML=base==='sat'?'<a target="_blank" rel="noopener" href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9">Esri · World Imagery</a> · USGS':'© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>';
 updateMenu();menu(false);$('layers').focus({preventScroll:true})
});
$('labels').onclick=()=>{
 if(!ready||!map)return;labels=!labels;
 map.setLayoutProperty('names','visibility',labels?'visible':'none');updateMenu();position()
};
const album=imageViewer({site:()=>active,images:views,match:(site,index)=>map&&matchPhoto(site,index,byId),stopRotation});
function openStop(index,push='push'){
 if(map)return tour.to(index,push);
 // Keep shared tour links useful by opening the drawing for that camera.
 const stop=tour.stops()[index];
 if(location.hash!=='#'+active.id)history.replaceState(null,'','#'+active.id);
 album.open(stop?.photo??0)
}
$('fromPhoto').onclick=()=>{
 const button=$('fromPhoto'),destination=byId[button.dataset.site];
 if(!destination||button.hidden)return;
 const target=+button.dataset.index;
 $('lightbox').close();
 if(active!==destination)select(destination,true,true,false);
 tour.to(target,'push')
};
$('info').onclick=()=>{stopRotation();$('about').showModal()};
$('shortcuts').onclick=()=>{stopRotation();menu(false);$('keys').showModal()};
all('dialog').forEach(d=>{d.addEventListener('close',hideTooltip);d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}});
function search(){
 if(active)home();
 body.classList.remove('fold');resizePanel();
 if(mobile())expandSheet(true);
 $('query').focus({preventScroll:true})
}
$('skip').onclick=search;
function expandSheet(on){
 body.classList.toggle('full',on);
 for(const id of ['handle','moreSheet']){
  $(id).setAttribute('aria-expanded',String(on));
  $(id).setAttribute('aria-label',on?'Collapse panel':'Expand panel')
 }
 if(!on&&mobile())$('query').blur();
 $('map').inert=on||tour.open;
 for(const el of all('.tools,.maptop,#comparison'))el.inert=on;
 $('shade').onclick=on?()=>expandSheet(false):null
}
function resizePanel(animated=false){
 if(mobile())body.classList.remove('fold');
 if(!mobile()&&expanded())expandSheet(false);
 else if(!expanded())expandSheet(false);
 $('brand').setAttribute('aria-label',mobile()?'Browse all sites':'Space Academy Atlas home');
 $('expand').hidden=!isFolded();
 if(tour.open)return;
 space=margins();
 if(!map){position();return}
 map.resize();
 if(animated&&!reduced)map.easeTo({padding:space,duration:300});
 else map.setPadding(space);
 position()
}
$('collapse').onclick=()=>{stopRotation();body.classList.add('fold');resizePanel(true);$('expand').focus({preventScroll:true})};
$('expand').onclick=()=>{body.classList.remove('fold');resizePanel(true);$('collapse').focus({preventScroll:true})};
$('handle').onclick=$('moreSheet').onclick=()=>expandSheet(!expanded());
let handleY;
$('handle').ontouchstart=e=>{handleY=e.touches[0].clientY};
$('handle').ontouchend=e=>{
 const dy=e.changedTouches[0].clientY-handleY;
 if(Math.abs(dy)>13){if(e.cancelable)e.preventDefault();expandSheet(dy<0)}
};
$('brand').onclick=()=>{if(mobile())expandSheet(!expanded());else home(true)};
window.addEventListener('keydown',e=>{
 if($('lightbox').open)return album.keydown(e);
 if($('about').open||$('keys').open)return;
 if(tour.open){tour.down(e);return}
 const typing=document.activeElement===$('query'),key=e.key.toLowerCase();
 const handle=(fn)=>{e.preventDefault();fn()};
 if(e.ctrlKey&&e.code==='Slash')return handle(()=>$('shortcuts').click());
 if(map&&e.ctrlKey&&e.shiftKey&&!typing){
  if(key==='n')return handle(()=>cameraKeys.reset('bearing'));
  if(key==='u')return handle(()=>cameraKeys.reset('pitch'));
  if(key==='r')return handle(()=>cameraKeys.reset());
  if(e.code==='Digit1')return handle(()=>document.querySelector('[data-base="'+(base==='sat'?'streets':'sat')+'"]').click());
 }
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.repeat&&['escape',',','?','v','c'].includes(key))return;
 const popover=!$('layerMenu').hidden?['layerMenu','layers',menu]:!$('sortMenu').hidden?['sortMenu','sort',sortMenu]:null;
 if(popover){
  const [id,trigger,show]=popover;
  if(key==='escape')return handle(()=>{show(false);$(trigger).focus({preventScroll:true})});
  if(['arrowdown','arrowup','home','end'].includes(key))return handle(()=>{
   const buttons=all('#'+id+' button'),at=buttons.indexOf(document.activeElement);
   const next=key==='end'?buttons.length-1:key==='home'?0:key==='arrowup'?(at<=0?buttons.length-1:at-1):(at+1)%buttons.length;
   buttons[next].focus({preventScroll:true})
  });
  if(key!=='tab'&&key!==' '&&key!=='enter')return
 }
 if(!typing){
  if(map&&key==='p'&&active&&!e.repeat)return handle(()=>$('sitePlan').click());
  if(map&&key==='v'&&active&&!e.repeat)return handle(()=>tour.to(0,'push'));
  if(e.key==='?')return handle(()=>$('shortcuts').click());
  if(e.key===','&&!mobile())return handle(()=>$(document.body.classList.contains('fold')?'expand':'collapse').click());
  if(map&&!expanded()&&(key==='+'||key==='='||key==='-'))return handle(()=>cameraKeys.zoom(key==='-'?-1:1));
  if(map&&!expanded()&&key.startsWith('arrow')){
   const dx=(key==='arrowright')-(key==='arrowleft'),dy=(key==='arrowdown')-(key==='arrowup');
   e.preventDefault();stopRotation();manuallyMoved=true;
   if(e.shiftKey){if(dx)cameraKeys.turn(-dx*15);else cameraKeys.stepPitch(-dy*10)}
   else map.panBy([dx*96,dy*96],{duration:230});
   return
  }
 }
 if(map&&active&&!expanded()&&e.key.toLowerCase()==='c'&&!e.repeat){$('frame').click();return}
 if(e.key==='Escape'){if(!$('layerMenu').hidden)menu(false);else if(!$('sortMenu').hidden)sortMenu(false);else if(document.activeElement===$('query')){$('query').value='';$('query').blur();filter()}else if(document.body.classList.contains('full'))expandSheet(false);else if(active)home()}
 if(e.key==='/'&&!typing)return handle(search);
 if(e.key==='Enter'&&document.activeElement===$('query')&&filtered.length){
  e.preventDefault();
  select(filtered[0]);
  if(mobile()&&(tab==='interiors'||matchedRooms.has(active)))expandSheet(true)
 }
});
function route(first=false){
 if(!ready)return;
 hideTooltip();
 for(const d of all('dialog[open]'))d.close();
 const {id,index}=readLocation(),s=Object.hasOwn(byId,id)?byId[id]:null;
 if(!s){
  if(id)history.replaceState(null,'',location.pathname+location.search);
  if(!first||active)home(false,false);return
 }
 if(s!==active)select(s,first||index>=0,false,index>=0?!!history.state?.close:history.state?.close||undefined);
 if(index>=0)openStop(index,'replace');
 else if(tour.open)tour.close(false)
}
window.addEventListener('popstate',()=>route());
let resizeTimer;
window.addEventListener('resize',()=>{
 hideTooltip();clearTimeout(resizeTimer);
 resizeTimer=setTimeout(()=>{
  resizePanel();
  if(!map||tour.open||manuallyMoved||map.isMoving())return;
  if(active&&map.getZoom()>10&&!rotating)fitSite(active,true);else if(!active&&map.getZoom()<5)map.jumpTo(homeCamera())
 },110)
});
updateMenu();renderList();resizePanel();
function start(){
 if(map)map.addLayer(campus);
 ready=true;route(true);position()
}
if(map)map.once('style.load',start);
else start();

