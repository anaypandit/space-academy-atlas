// Lightweight overview for browsers that cannot create a WebGL context.
// The SVG and the existing site buttons share one Albers equal-area projection.
const radians=Math.PI/180,n=.602902769,c=1.349182694;
function albers([lon,lat]){
 const theta=n*(lon+96)*radians;
 const r=1000*Math.sqrt(c-2*n*Math.sin(lat*radians))/n;
 return [r*Math.sin(theta),r*Math.cos(theta)]
}
function outlines(svg,land,borders,sites){
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 const point=coord=>{
  const [x,y]=albers(coord);
  left=Math.min(left,x);top=Math.min(top,y);
  right=Math.max(right,x);bottom=Math.max(bottom,y);
  return x.toFixed(2)+','+y.toFixed(2)
 };
 // Preserve a usable projection for the pins if either local file is unavailable.
 sites.forEach(s=>point(s.coord));
 const path=(lines,closed)=>{
  if(!lines.length)return;
  const p=document.createElementNS(svg.namespaceURI,'path');
  p.setAttribute('d',lines.map(line=>'M'+line.map(point).join(' ')+(closed?'Z':'')).join(''));
  p.setAttribute('class',closed?'flatLand':'flatBorders');
  svg.append(p)
 };
 path(land?.features.flatMap(f=>f.geometry.coordinates.flat())||[],true);
 path(borders?.features.map(f=>f.geometry.coordinates)||[],false);
 const width=right-left,height=bottom-top;
 svg.setAttribute('viewBox',[left,top,width,height].join(' '));
 svg.setAttribute('preserveAspectRatio','none');
 return {left,top,width,height}
}
function help(){
 const rows=document.querySelectorAll('#about .how');
 function row(index,title,description){
  const item=rows[index];
  if(!item)return;
  item.querySelector('strong').textContent=title;
  item.querySelector('p').textContent=description
 }
 row(0,'Find a site','Choose a pin or search by city, state, campus or room. Nearby locations may share a pin. Use the list to find every site and the bookmark to save it.');
 row(1,'Map and photos','This browser cannot display the 3D map. You can still explore the proposals, open their source documents and view aerial images.');
 row(3,'Inspect a drawing','Choose an image or room to see the original drawing. Click, double-tap or pinch to zoom. Drag to pan.');
 if(rows[2])rows[2].hidden=true;
 if(rows[4])rows[4].hidden=true;
 const [map,tour]=document.querySelectorAll('#keys dl');
 if(map)for(const dt of map.querySelectorAll('dt')){
  if(['Search','Hide or show panel'].includes(dt.textContent))continue;
  dt.hidden=true;dt.nextElementSibling.hidden=true
 }
 if(tour)tour.hidden=tour.previousElementSibling.hidden=true
}
export async function flatMap({host,sites,views}){
 const link=document.createElement('link');
 link.rel='stylesheet';link.href=new URL('./flat.css?v=1',import.meta.url);
 const styled=new Promise(done=>{link.onload=link.onerror=done});
 document.head.append(link);
 document.body.classList.add('flat');
 host.classList.remove('maplibregl-map');
 // A failed MapLibre constructor can leave a partial canvas and control tree.
 for(const child of [...host.children])if(!child.classList.contains('spot'))child.remove();
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.classList.add('flatMap');svg.setAttribute('aria-hidden','true');
 const note=document.createElement('p');note.className='flatNotice';
 note.textContent='Select a site to view images. 3D requires WebGL.';
 const photo=document.createElement('button');
 photo.type='button';photo.className='flatPhoto';photo.dataset.photo='0';photo.hidden=true;
 photo.innerHTML='<span class="flatCaption"><span class="flatCredit"><span></span><small></small></span><span class="flatZoom"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>Enlarge</span></span>';
 const caption=photo.querySelector('.flatCaption');
 host.prepend(svg,note,photo);
 help();
 const json=name=>fetch(new URL(name,import.meta.url)).then(r=>r.json()).catch(()=>null);
 const [land,borders]=await Promise.all([json('us.json'),json('borders.json'),styled]);
 const frame=outlines(svg,land,borders,sites);
 if(!land&&!borders)note.textContent='Map unavailable. Use the list to browse sites and images.';
 let scale=1,x=0,y=0,previous='',current=null,preview,master;
 function picture(site){
  preview?.remove();master?.remove();
  preview=master=null;
  if(!site)return;
  const p=views(site)[0];
  caption.querySelector('.flatCredit span').textContent=p.title;
  caption.querySelector('small').textContent=p.credit;
  photo.setAttribute('aria-label','Enlarge '+p.title+' for '+site.city);
  const image=preview=new Image();
  image.alt=p.title;image.decoding='async';
  image.onload=()=>{if(preview===image)fit(p)};
  image.onerror=()=>{if(preview===image)fit(p,true)};
  image.src=p.src;photo.prepend(image)
 }
 function fit(p,failed=false){
  const image=master?.naturalWidth?master:preview;
  const ratio=image.naturalWidth/image.naturalHeight||p.width/p.height||1;
  const css=getComputedStyle(photo);
  const w=photo.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
  const h=photo.clientHeight-caption.offsetHeight-parseFloat(css.paddingTop);
  const width=Math.max(1,Math.min(w,h*ratio));
  photo.style.setProperty('--photo-width',width+'px');
  if(!p.full||master)return;
  const density=Math.min(2,devicePixelRatio||1);
  if(!failed&&preview.naturalWidth>=width*density)return;
  const full=master=new Image();
  full.alt=p.title;full.decoding='async';
  full.onload=()=>{if(master===full){preview.replaceWith(full);fit(p)}};
  full.src=p.full
 }
 function update(site,space){
  const {left,top,bottom,right}=space;
  const w=Math.max(1,host.clientWidth-left-right),h=Math.max(1,host.clientHeight-top-bottom);
  const key=[w,h,left,top,site?.id].join('/');
  if(key===previous)return;
  previous=key;
  svg.style.display=site?'none':'';
  note.hidden=!!site;photo.hidden=!site;
  const short=h<320,edge=Math.min(34,w*.05,h*.08);
  const upper=short?14:42,lower=short?29:54;
  scale=Math.max(.01,Math.min((w-edge*2)/frame.width,(h-upper-lower)/frame.height));
  x=left+(w-frame.width*scale)/2;y=top+(h-frame.height*scale+upper-lower)/2;
  const box=(el,a,b,width,height)=>Object.assign(el.style,{left:a+'px',top:b+'px',width:width+'px',height:height+'px'});
  box(svg,x,y,frame.width*scale,frame.height*scale);
  box(note,left,top+h-lower,w,lower);
  box(photo,left,top,w,h);
  if(site!==current){current=site;picture(site)}
  else if(site&&preview?.complete)fit(views(site)[0])
 }
 function project(coord){
  const [u,v]=albers(coord);
  return {x:x+(u-frame.left)*scale,y:y+(v-frame.top)*scale}
 }
 return {update,project}
}
