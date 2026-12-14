import {imageViewer} from './gallery.js?v=5';
import {walkthrough,readLocation} from './visit.js?v=5';
import {attachGestures,compassControls} from './gestures.js?v=6';
import {modelLayer} from './models.js?v=5';
import {descriptions} from './description.js?v=5';
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
const icons={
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
const sites=await (await fetch('data.json?v=5')).json(),byId=Object.fromEntries(sites.map(s=>[s.id,s]));
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const mobile=()=>matchMedia('(max-width:740px)').matches;
const tablet=()=>matchMedia('(min-width:741px) and (max-aspect-ratio:1/1)').matches;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const priority=[...sites].sort((a,b)=>(a.kind==='main'?0:a.kind==='private'?1:2)-(b.kind==='main'?0:b.kind==='private'?1:2));
let closeView=false,active=null,filtered=sites,tab='all',alphabetical=false,saved=new Set(),base='sat',labels=true,rotating=false,ready=false;
try{saved=new Set(JSON.parse(localStorage.getItem('atlas-favorites')||'[]'))}catch{}
const kind=s=>({main:'State proposal',option:'Alternative site',support:'Supporting campus',land:'Supplemental land',private:'Private proposal'})[s.kind];
const classFor=s=>s.kind==='main'?'':s.kind==='private'?'gold':'alt';
const header=s=>s.city+', '+s.code;
const thumb=s=>'thumb/'+s.id+'.webp';
const views=s=>[...s.gallery,{src:'terrain/'+s.id+'.jpg',credit:'USGS National Map',title:'Aerial view of the site',url:'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer'}];
const satellite='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const world=[[-180,-85], [180,-85],[180,85],[-180,85],[-180,-85]];
const zoomVal=(...items)=>['interpolate',['linear'],['zoom'],...items];
const localSrc=file=>({type:'geojson',data:new URL(file,location.href).href});
const style={version:8,glyphs:new URL('0-255.pbf',location.href).href.replace('0-255.pbf','{range}.pbf')+'?font={fontstack}',sources:{
 satellite:{type:'raster',tiles:[satellite],tileSize:256,maxzoom:19},
 streets:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19},
 states:localSrc('states.json'),outlines:localSrc('borders.json'),us:localSrc('us.json'),
 wash:{type:'geojson',data:{type:'Polygon',coordinates:[world]}}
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
function homeCamera(){
 const w=Math.max(140,$('maparea').clientWidth),h=Math.max(220,$('maparea').clientHeight);
 const dx=59.5/360,dy=.093;
 return {center:[-96.6,38.7],zoom:Math.max(1.5,Math.log2(Math.min((w-(mobile()?16:60))/(512*dx),(h-(mobile()?110:160))/(512*dy)))),pitch:0,bearing:0}
}
const map=new maplibregl.Map({container:'map',style,...homeCamera(),attributionControl:false,renderWorldCopies:false,minZoom:1.45,maxZoom:19.1,maxPitch:71.5,pixelRatio:Math.min(devicePixelRatio||1,mobile()?1.35:1.7),
 boxZoom:false,keyboard:false,dragPan:{deceleration:2200,maxSpeed:1100,linearity:.29},bearingSnap:5,
 pitchWithRotate:true,clickTolerance:4,canvasContextAttributes:{antialias:true},fadeDuration:120});
map.addControl(new maplibregl.ScaleControl({unit:'imperial',maxWidth:90}),'bottom-left');
// Retain native two-finger gestures and cursor-centered wheel and trackpad zoom.
map.scrollZoom.setWheelZoomRate(1/500);
map.scrollZoom.setZoomRate(1/142);
const campus=modelLayer();
const cameraKeys=compassControls(map,()=>{manuallyMoved=true;stopRotation();menu(false);clearTimeout(findTimer)});
let manuallyMoved=false,golden=true;
try{golden=localStorage.getItem('atlas-light')!=='day'}catch{}
function showLight(){
 $('walkLight').innerHTML=icon(golden?'dusk':'sun')+'<span>'+(golden?'Golden hour':'Daylight')+'</span>';
 $('walkLight').setAttribute('aria-pressed',golden);
 $('walkLight').title=golden?'Switch to daylight (G)':'Switch to golden hour (G)'
}
function light(){
 if(!active)return;
 campus.lighting(golden,preset(active,true)[1]);
 showLight();$('light').setAttribute('aria-pressed',golden);
 $('light').title=golden?'Switch to daylight':'Switch to golden hour';
 $('light').innerHTML=icon(golden?'dusk':'sun')+'<span>'+(golden?'Golden hour':'Daylight')+'</span>';
 document.body.classList.toggle('golden',golden);position()
}
$('light').onclick=()=>{
 golden=!golden;
 try{localStorage.setItem('atlas-light',golden?'golden':'day')}catch{}
 light()
};
for(let event of ['mousedown','touchstart','wheel']){
 map.on(event,()=>{stopRotation();manuallyMoved=true;clearTimeout(findTimer)})
}
const releaseGesture=attachGestures(map,()=>{manuallyMoved=true;stopRotation();menu(false);clearTimeout(findTimer)},(x,y)=>campus.pick(x,y));
const modifier=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘':'Ctrl';
$('guide').innerHTML='<kbd>'+modifier+'</kbd> + drag to rotate and tilt <i></i> <kbd>'+modifier+'</kbd> + click to zoom';

map.on('error',e=>{if(e.sourceId!=='satellite')console.warn(e.error)});
function position(){
 const w=map.getContainer().clientWidth,h=map.getContainer().clientHeight,z=map.getZoom();
 const occupied=[],texts=[];
 let compact=w<630;
 for(let s of priority){
  let mark=s.marker;
  if(!mark)continue;
  let p=map.project(s.coord),x=p.x,y=p.y;
  const chosen=s===active, primary=s.kind==='main'||s.kind==='private';
  let visible=(filtered.includes(s)||chosen)&&x>=-20&&x<w+20&&y>=-20&&y<h+20&&(!chosen||z<10.7);
  if(visible&&!chosen&&occupied.some(([u,v])=>Math.hypot(x-u,y-v)<(primary?(compact?10:12):z<5?29:21)))visible=false;
  if(mark.hidden===visible)mark.hidden=!visible;
  if(!visible)continue;
  occupied.push([x,y]);mark.style.transform='translate3d('+(x-15).toFixed(1)+'px,'+(y-15).toFixed(1)+'px,0)';

  if(labels&&(z>=5.1||primary&&(!compact||w>470||['tx','mesa','fl','oh','springs','ca','wa','pittsburgh'].includes(s.id))||filtered.length===1))texts.push({mark,x,y,s});else if(!s.label.hidden)s.label.hidden=true;
 }
 const done=[];
 for(let {mark,x,y,s} of texts){
  const l=s.label,width=s.letters*(compact?6.35:7.35)+8;let placed=false;
  for(let [a,b] of [[x,y+24],[x,y-24],[x+22+width/2,y],[x-22-width/2,y]]){
   if(a-width/2<5||a+width/2>w-5||b<11||b>h-26||(a+width/2>w-75&&b>h-310)||(b<77&&a+width/2>w-190))continue;
   if(occupied.some(([u,v])=>Math.abs(u-a)<width/2+13&&Math.abs(v-b)<21)||done.some(([u,v,W])=>Math.abs(u-a)<(width+W)/2+3&&Math.abs(v-b)<19))continue;
   done.push([a,b,width]);placed=true;
   const top=Math.round(b-y+15),left=Math.round(a-x+15);
   if(top!==s.labelTop){s.labelTop=top;l.style.top=top+'px'}
   if(left!==s.labelLeft){s.labelLeft=left;l.style.left=left+'px'}
   break
  }
  if(l.hidden===placed)l.hidden=!placed;
 }
 if(active&&golden){
   const az=(preset(active,true)[1]+15-map.getBearing())*Math.PI/180;
   $('shade').style.setProperty('--az',(50+Math.sin(az)*73).toFixed(1)+'%');
   $('shade').style.setProperty('--glare',(Math.pow(Math.max(0,Math.cos(az)),4)*Math.min(1,Math.max(0,(map.getPitch()-31)/31))).toFixed(3))
 }
 $('compass').firstElementChild.style.transform='rotate('+(-map.getBearing())+'deg)';
 $('shade').style.setProperty('--air',Math.max(0,Math.min(1,(map.getPitch()-51)/20))*Math.max(0,Math.min(1,(z-9)/3)));
 const tilt=map.getPitch()>8?'2D':'3D';
 if($('tilt').textContent!==tilt)$('tilt').textContent=tilt;
}
for(const s of sites){
 let m=document.createElement('button');m.className='spot '+classFor(s);m.ariaLabel=header(s)+' · '+s.place;
 m.innerHTML='<span class="point"></span><span class="text">'+(s.id==='vegas'?'Las Vegas':s.city)+'</span><span class="hint"><img alt="" loading="lazy" src="'+thumb(s)+'"><span>'+header(s)+'<small>'+s.place+'</small></span></span>';
 m.onclick=e=>select(s,false,true,e.metaKey||e.ctrlKey);m.onmouseenter=()=>highlight(s,true);m.onmouseleave=()=>highlight(s,false);
 $('map').append(m);s.marker=m;s.label=m.querySelector('.text');s.letters=s.label.textContent.length
}
function highlight(s,on){
 s.marker.classList.toggle('lit',on);$('entry-'+s.id)?.classList.toggle('lit',on)
}
let moved=true;
map.on('move',()=>{moved=true});map.on('resize',()=>{moved=true});
map.on('render',()=>{if(moved){moved=false;position()}});
function saveButton(s){
 const is=saved.has(s.id);
 return '<button class="icon '+(is?'saved':'')+'" data-save="'+s.id+'" aria-pressed="'+is+'" aria-label="'+(is?'Unsave ':'Save ')+s.city+'" title="'+(is?'Remove from saved':'Save location')+'">'+icon('bookmark')+'</button>'
}
function cacheSave(el){
 const s=byId[el.dataset.save];
 if(saved.has(s.id))saved.delete(s.id);else saved.add(s.id);
 try{localStorage.setItem('atlas-favorites',JSON.stringify([...saved]))}catch{}
 el.outerHTML=saveButton(s);renderList()
}
function renderList(){
 const query=$('query').value.trim().toLowerCase();
 filtered=sites.filter(s=>(tab==='all'||(tab==='saved'?saved.has(s.id):s.rendered))&&query.split(/[, ]+/).every(word=>[s.city,s.code,s.state,s.place,kind(s),s.id==='fl'?'cape canaveral nasa brevard ucf orlando':'',s.id==='tx'?'clear lake nasa jsc':'',s.id==='pittsburgh'?'airport':'',s.id==='ut'?'davis county':'',s.id==='oh'?'wright patterson air force base':'',s.id==='mesa'?'tempe phoenix gateway':''].join(' ').toLowerCase().includes(word)));
 const rows=alphabetical?[...filtered].sort((a,b)=>a.state.localeCompare(b.state)||a.city.localeCompare(b.city)):filtered;
 $('count').textContent=rows.length+' site'+(rows.length===1?'':'s')+' · '+new Set(rows.map(s=>s.code)).size+' state'+(new Set(rows.map(s=>s.code)).size===1?'':'s');
 $('list').innerHTML=rows.map(s=>{
  const number=s.gallery.length;
  return '<div class="entry" id="entry-'+s.id+'"><button class="row" data-open="'+s.id+'"><span class="thumb"><img src="'+thumb(s)+'" loading="lazy" alt=""></span><span class="rowtext"><strong>'+header(s)+'</strong><span class="sub">'+s.place+'</span><span class="images">'+(number?icon('photo')+number+' image'+(number===1?'':'s'):icon('cube')+'Illustrative model')+'</span></span></button>'+saveButton(s)+'</div>'
 }).join('')||'<div class="empty"><strong>'+(tab==='saved'&&!saved.size?'No saved sites yet':'No matching sites')+'</strong><p>'+(tab==='saved'&&!saved.size?'Use the bookmark beside a site to keep it here.':'Try a different city or state, or clear the search.')+'</p></div>';
 all('.row').forEach(b=>{let s=byId[b.dataset.open];b.onmouseenter=()=>highlight(s,true);b.onmouseleave=()=>highlight(s,false)});
 all('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-pressed',b.dataset.tab===tab)});
 for(let s of sites)s.marker.classList.remove('lit');position()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-open]'),k=e.target.closest('[data-save]'),img=e.target.closest('[data-photo]');
 if(b)select(byId[b.dataset.open],false,true,e.metaKey||e.ctrlKey);if(k)cacheSave(k);if(img)album.open(+img.dataset.photo);
 if(!e.target.closest('.layerContainer'))menu(false)
});
all('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;renderList();$('list').scrollTop=0;focusMatches()});
let findTimer;
function focusMatches(){
 clearTimeout(findTimer);
 findTimer=setTimeout(()=>{
  if(active||!filtered.length)return;
  if($('query').value.trim()===''&&tab!=='saved'){map.easeTo({...homeCamera(),duration:450});return}
  const bounds=new maplibregl.LngLatBounds();
  filtered.forEach(s=>bounds.extend(s.coord));
  map.fitBounds(bounds,{padding:Math.min(80,$('maparea').clientWidth*.16),duration:650,maxZoom:8.8,linear:true})
 },300)
}
$('query').oninput=()=>{renderList();$('list').scrollTop=0;focusMatches()};
$('query').onfocus=()=>{if(mobile())expandSheet(true)};
$('sort').onclick=()=>{alphabetical=!alphabetical;$('sort').lastElementChild.textContent=alphabetical?'State A–Z':'Featured';renderList();$('list').scrollTop=0};
// Each shot gives horizontal span in metres, compass bearing, pitch, and
// east and south offsets in metres from the proposal reference point.
const shots={
 tx:[[1450,24.6,56,16,-69],[440,24.6,68,-96,210]],
 fl:[[1630,90,60,0,-315],[346,90,69,-96,0]],
 mesa:[[1190,39,56,0,0],[408,21,67,-163,-8]],
 pittsburgh:[[1050,4,50,-33,-28],[555,-14,60,-20,14]],
 springs:[[1130,-64,55,0,-95],[490,-64,64,18,-8]],
 reno:[[3120,29,52,0,-55],[490,-14,62,-250,18]],
 oh:[[730,-25,54,-113,80],[168,-23,50,-142.7,60.56]],
 flagstaff:[[660,-7,58,0,0],[305,2,68,0,47]],
 philadelphia:[[445,6,58,0,0],[226,0,70,0,20]],
 thirdcreek:[[1370,-7,54,325,-45],[564,-5,61,325,-19]],
 vegas:[[1490,2,54,65,30],[375,-6,65,-9,94]],
 ca:[[525,4,49,15,-15],[202,-51,65,-93,-31]],
 ut:[[490,7,53,49,2],[198,38,63,62,29]],
 wa:[[674,-17,51,0,5],[336,-28,64,-17,11]],
 monroe:[[370,-7,49,59,0],[164,22,65,36,24]],
 sugargrove:[[475,17,55,33,0],[187,9,63,12,15]],
 la:[[540,-33,50,0,0],[224,-3,63,0,4]],
 langley:[[495,5,56,0,0],[230,34,62,17,1]],
 kaysville:[[455,-31,47,-8,10],[209,-7,63,-22,-42]],
 innovation:[[381,-49,49,35,-15],[192,-6,61,20,-3]],
 auburn:[[514,-31,52,0,0],[218,14,60,-4,34]],
 falcon:[[503,-29,50,0,0],[225,12,61,0,19]],
 moffett:[[521,9,52,0,0],[214,48,63,33,-26]],
 wallops:[[453,-40,52,0,0],[210,-13,64,76,40]]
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
 const w=$('maparea').clientWidth,h=$('maparea').clientHeight;
 const factor=Math.min(w*(closeView?.93:.845),Math.max(120,h-103)*(closeView?(s.id==='tx'?1.13:1.37):1.13))/size;
 const z=Math.log2(factor*40075017*Math.cos(s.coord[1]*Math.PI/180)/512);
 const p=maplibregl.MercatorCoordinate.fromLngLat(s.coord),unit=p.meterInMercatorCoordinateUnits();
 const focus=new maplibregl.MercatorCoordinate(p.x+east*unit,p.y+south*unit).toLngLat();
 const camera={center:focus,zoom:Math.max(11.8,Math.min(map.getMaxZoom(),z)),bearing,pitch};
 if(fast||reduced)map.jumpTo(camera);
 else if(local&&map.getZoom()>10&&map.getCenter().distanceTo(focus)<5500)map.easeTo({...camera,duration:780,easing:t=>t*t*(3-2*t)});
 else map.flyTo({...camera,duration:map.getZoom()<10?1710:1410,curve:1.34})
}
function framing(close){
 closeView=close;
 $('frame').hidden=!active;$('shotTools').hidden=!active;
 $('frame').setAttribute('aria-pressed',close);
 $('frame').innerHTML=icon(close?'wide':'focus')+(close?'Campus view':'Close-up');
 $('frame').title=close?'Show the full site (C)':'Inspect the architecture (C)'
}
$('frame').onclick=()=>{
 if(!active)return;
 stopRotation();framing(!closeView);fitSite(active,false,true);
}
let showProposal=true;
const tour=walkthrough({campus,map,site:()=>active,showLight,
 reset:()=>{
  if(!active)return;
  toggle(showProposal);
  if(!manuallyMoved)fitSite(active,true)
 },
 toggleLight:()=>$('light').click(),
 stop:()=>{
  releaseGesture();stopRotation();menu(false);clearTimeout(findTimer);map.stop();
  showProposal=campus.enabled;
  if(!showProposal)toggle(true);
  if(!manuallyMoved&&map.getZoom()<11)fitSite(active,true)
 }});
function makePanel(s){
 const photos=views(s);
 $('visit').hidden=!tour.stops().length;
 const links= (s.url===s.reference?'':'<a target="_blank" rel="noopener" href="'+safe(s.reference)+'">Site source</a>');
 const same=sites.filter(t=>t!==s&&t.code===s.code);
 const details=s.rendered?'This model follows the published renderings. Dimensions and building locations are estimated.':'The proposal identifies the site without a detailed architectural rendering. The model shows one possible layout.';
 $('detail').innerHTML='<div class="detailHead"><button id="back">'+icon('left')+'All sites</button>'+saveButton(s)+'</div><div class="scroll"><button class="hero" data-photo="0" aria-label="Open gallery"><img alt="'+safe(photos[0].title)+'" src="'+photos[0].src+'"><span>'+icon('photo')+(s.gallery.length?photos.length+' views':'Aerial view')+'</span></button>'+
 (photos.length>1?'<div class="previews">'+photos.slice(1,5).map((p,i)=>'<button data-photo="'+(i+1)+'" aria-label="'+safe(p.title)+'"><img src="'+p.src+'" alt="">'+(i===3&&photos.length>5?'<span>+'+(photos.length-4)+'</span>':'')+'</button>').join('')+'</div>':'')+
 '<div class="type"><u class="'+classFor(s)+'"></u>'+kind(s)+'</div><h2>'+s.city+', '+s.code+'</h2><div class="location">'+icon('pin')+(s.kind==='private'?'Near State Highway 160':s.place)+'</div><p class="summary">'+descriptions[s.id]+'</p><div class="modelNote">'+icon('cube')+(s.rendered?'3D estimate based on renderings':'Illustrative layout')+'</div><details><summary>Model and location notes'+icon('down')+'</summary><p class="note">'+details+'</p><button class="coords" id="copy" title="Copy coordinates">'+s.coord[1].toFixed(5)+'° N, '+Math.abs(s.coord[0]).toFixed(5)+'° W '+icon('copy')+'</button><p class="note">'+s.note+'</p></details><div class="sources"><a target="_blank" rel="noopener" href="'+safe(s.url)+'">'+(s.rendered?'Proposal materials':'View source')+'</a>'+links+'</div>'+
 (same.length?'<h3>Also in '+s.state+'</h3>'+same.map(o=>'<button class="related" data-open="'+o.id+'">'+o.city+' · '+o.place+icon('right')+'</button>').join(''):'')+'</div>';
 const scroll=$('detail').querySelector('.scroll');
 scroll.addEventListener('scroll',()=>{scroll.classList.toggle('scrolled',scroll.scrollTop>scroll.querySelector('.hero').offsetHeight-50)},{passive:true});
 $('back').onclick=()=>home();
 $('copy').onclick=async()=>{
   const button=$('copy'),t=button.innerHTML;
   try{await navigator.clipboard.writeText(s.coord.slice().reverse().join(', '));button.textContent='Coordinates copied';setTimeout(()=>button.innerHTML=t,1700)}
   catch{const range=document.createRange();range.selectNodeContents(button);window.getSelection().removeAllRanges();window.getSelection().addRange(range)}
 };
}
function select(s,fast=false,historyUpdate=true,close=false){
 if(!s)return;
 if(historyUpdate&&location.hash!=='#'+s.id)history.pushState({close},'','#'+s.id);
 // A selection during style startup is already in the URL. The load
 // handler will consume that location exactly once.
 if(!ready)return;
 if(tour.open)tour.close(false,false);
 releaseGesture();stopRotation();active=s;framing(close);document.body.classList.remove('full','fold');document.body.classList.add('examining');
 clearTimeout(findTimer);$('query').blur();$('catalog').hidden=true;$('detail').hidden=false;$('comparison').hidden=false;$('center').hidden=false;$('legend').hidden=true;
 $('handle').setAttribute('aria-expanded',false);makePanel(s);resizePanel();map.stop();
 campus.set(s);light();toggle(true);setAerial(s);fitSite(s,fast);
 for(let a of sites)highlight(a,false);position()
}
function setAerial(s){
 if(map.getLayer('air')){map.removeLayer('air');map.removeSource('air')}
 if(!s)return;
 const c=maplibregl.MercatorCoordinate.fromLngLat(s.coord),d=c.meterInMercatorCoordinateUnits()*s.extent/2;
 const coords=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>new maplibregl.MercatorCoordinate(c.x+x*d,c.y+y*d).toLngLat().toArray());
 map.addSource('air',{type:'image',url:'terrain/'+s.id+'.jpg',coordinates:coords});
 map.addLayer({id:'air',type:'raster',source:'air',minzoom:10},'sat')
}
function home(clear=false,update=true){
 if(tour.open)tour.close(false,false);
 clearTimeout(findTimer);active=null;releaseGesture();framing(false);stopRotation();document.body.classList.remove('full','fold','examining','golden','original');
 $('catalog').hidden=false;$('detail').hidden=true;$('detail').innerHTML='';$('legend').hidden=false;$('comparison').hidden=true;$('center').hidden=true;
 if(clear){tab='all';$('query').value='';renderList()}
 resizePanel();if(ready){campus.set(null);setAerial(null)}
 manuallyMoved=false;map.stop();map.flyTo({...homeCamera(),duration:reduced?0:1320});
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
$('before').onclick=()=>toggle(false);$('after').onclick=()=>toggle(true);
$('center').onclick=()=>{stopRotation();framing(false);fitSite(active,false,true)};
$('overview').onclick=() =>home(true);$('brand').onclick=()=>home(true);
let raf=0;
function stopRotation(){if(!rotating)return;rotating=false;cancelAnimationFrame(raf);$('rotate').setAttribute('aria-pressed',false)}
$('rotate').onclick=()=>{
 if(rotating)return stopRotation();
 manuallyMoved=true;map.stop();rotating=true;$('rotate').setAttribute('aria-pressed',true);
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
 all('[data-base]').forEach(b=>b.querySelector('svg').style.visibility=b.dataset.base===base?'visible':'hidden');
 $('labels').querySelector('svg').style.visibility=labels?'visible':'hidden'
}
all('[data-base]').forEach(b=>b.onclick=()=>{
 if(!ready)return;
 base=b.dataset.base;
 for(let id of ['sat','streets'])map.setLayoutProperty(id,'visibility',id===base?'visible':'none');
 map.setLayoutProperty('tone','visibility',base==='sat'?'visible':'none');
 $('layers').querySelector('span').textContent=base==='sat'?'Satellite':'Street map';
 $('attribution').innerHTML=base==='sat'?'<a target="_blank" rel="noopener" href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9">Esri · World Imagery</a> · USGS':'© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>';
 updateMenu();menu(false)
});
$('labels').onclick=()=>{
 if(!ready)return;labels=!labels;
 map.setLayoutProperty('names','visibility',labels?'visible':'none');updateMenu();position()
};
const album=imageViewer({site:()=>active,images:views,stops:tour.stops,stopRotation});
$('info').onclick=()=>{stopRotation();$('about').showModal()};
$('shortcuts').onclick=()=>{stopRotation();menu(false);$('keys').showModal()};
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}});
function expandSheet(on){
 document.body.classList.toggle('full',on);
 $('handle').setAttribute('aria-expanded',String(on))
}
function resizePanel(){
 if(mobile()||tablet())document.body.classList.remove('fold');
 expandSheet(mobile()&&document.body.classList.contains('full'));
 $('expand').hidden=!(mobile()||tablet())&&!document.body.classList.contains('fold');
 $('expand').innerHTML=mobile()||tablet()?'<img src="orbit.svg" alt="">Space Academy':icon('panel');
 map.resize()
}
$('collapse').onclick=()=>{document.body.classList.add('fold');resizePanel()};
$('expand').onclick=()=>{if(tablet())home(true);else if(mobile()){if(active)home();else expandSheet(!document.body.classList.contains('full'))}else{document.body.classList.remove('fold');resizePanel()}};
$('handle').onclick=()=>expandSheet(!document.body.classList.contains('full'));
let handleY;
$('handle').ontouchstart=e=>{handleY=e.touches[0].clientY};
$('handle').ontouchend=e=>{
 const dy=e.changedTouches[0].clientY-handleY;
 if(Math.abs(dy)>14){if(e.cancelable)e.preventDefault();expandSheet(dy<0)}
};
window.addEventListener('keydown',e=>{
 if($('lightbox').open)return album.keydown(e);
 if($('about').open||$('keys').open)return;
 if(tour.open){tour.down(e);return}
 const typing=document.activeElement===$('query'),key=e.key.toLowerCase();
 const handle=(fn)=>{e.preventDefault();fn()};
 if(e.ctrlKey&&e.code==='Slash')return handle(()=>$('shortcuts').click());
 if(e.ctrlKey&&e.shiftKey&&!typing){
  if(key==='n')return handle(()=>cameraKeys.reset('bearing'));
  if(key==='u')return handle(()=>cameraKeys.reset('pitch'));
  if(key==='r')return handle(()=>cameraKeys.reset());
  if(e.code==='Digit1')return handle(()=>document.querySelector('[data-base="'+(base==='sat'?'streets':'sat')+'"]').click());
 }
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.repeat&&['escape',',','?','v','c'].includes(key))return;
 if(!typing){
  if(key==='v'&&active&&!e.repeat)return handle(()=>tour.to(0,'push'));
  if(e.key==='?')return handle(()=>$('shortcuts').click());
  if(e.key===','&&!mobile()&&!tablet())return handle(()=>$(document.body.classList.contains('fold')?'expand':'collapse').click());
  if(key==='+'||key==='='||key==='-')return handle(()=>cameraKeys.zoom(key==='-'?-1:1));
  if(key.startsWith('arrow')){
   const dx=(key==='arrowright')-(key==='arrowleft'),dy=(key==='arrowdown')-(key==='arrowup');
   e.preventDefault();stopRotation();manuallyMoved=true;
   if(e.shiftKey){if(dx)cameraKeys.turn(-dx*15);else cameraKeys.stepPitch(-dy*10)}
   else map.panBy([dx*96,dy*96],{duration:230});
   return
  }
 }
 if(active&&e.key.toLowerCase()==='c'&&!e.repeat){$('frame').click();return}
 if(e.key==='Escape'){if(!$('layerMenu').hidden)menu(false);else if(document.activeElement===$('query')){$('query').value='';$('query').blur();renderList()}else if(document.body.classList.contains('full'))expandSheet(false);else if(active)home()}
 if(e.key==='/'&&document.activeElement!==$('query')){e.preventDefault();if(active)home();document.body.classList.remove('fold');resizePanel();$('query').focus()}
 if(e.key==='Enter'&&document.activeElement===$('query')&&filtered.length)select(filtered[0])
});
function route(first=false){
 if(!ready)return;
 for(const d of all('dialog[open]'))d.close();
 const {id,index}=readLocation(),s=Object.hasOwn(byId,id)?byId[id]:null;
 if(!s){if(!first||active)home(false,false);return}
 if(s!==active)select(s,first||index>=0,false,!!history.state?.close);
 if(index>=0)tour.to(index,'replace');
 else if(tour.open)tour.close(false)
}
window.addEventListener('popstate',()=>route());
let resizeTimer;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{resizePanel();if(tour.open||manuallyMoved||map.isMoving())return;if(active&&map.getZoom()>10&&!rotating)fitSite(active,true);else if(!active&&map.getZoom()<5)map.jumpTo(homeCamera())},120)});
updateMenu();renderList();resizePanel();
map.once('style.load',()=>{
 map.addLayer(campus);ready=true;
 route(true);position()
});
