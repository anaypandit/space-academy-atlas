// Texas Space Commission, water axis. Local metres estimated jointly from
// the arrival, water garden and overhead studies. Each opening is part of
// the mesh, including the canal, clerestories and planted courtyards.
const {cos,sin,PI:pi,hypot,abs}=Math;
const tau=pi*2,stone=0xe0dbd3,silver=0xc0cbd2,alloy=0xc9d8e6,
 shade=0x9a9086,glass=0x465a6b,bronze=0x8f7156,steel=0x465058;
const mix=(a,b,t)=>a+(b-a)*t;
const both=[-1,1];
const at=(p,z)=>[p[0],p[1],z];
const between=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t));
const divide=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n));
const sorted=xs=>[...new Set(xs)].sort((a,b)=>a-b);

// Subdivide a continuous sheet at all edges of each light well. Returns,
// flashings and the underside follow the same section as the roof.
function canopy(api,left,right,back,front,height,holes=[],options={}){
 const {quad,withFinish}=api;
 const {thick=.84,step=5.1,warp=(x,y)=>x,roof=alloy,trim=stone}=options;
 const xs=sorted([...divide(left,right,Math.ceil((right-left)/step)),...(left<0&&right>0?[0]:[]),...holes.flatMap(h=>h.slice(0,2))]);
 const ys=sorted([back,front,...holes.flatMap(h=>h.slice(2))]);
 const v=(x,y,dz=0)=>[warp(x,y),y,height(x,y)+dz];
 const empty=(i,j)=>i<0||j<0||i>=xs.length-1||j>=ys.length-1||
   holes.some(([l,r,b,f])=>xs[i]>=l&&xs[i+1]<=r&&ys[j]>=b&&ys[j+1]<=f);
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
  if(empty(i,j))continue;
  const x=xs[i],X=xs[i+1],y=ys[j],Y=ys[j+1];
  const pts=[[x,y],[X,y],[X,Y],[x,Y]];
  withFinish(0,()=>quad(...pts.map(p=>v(...p)),roof));
  withFinish(15,()=>quad(...pts.map(p=>v(...p,-thick)),shade));
  for(const [k,u,w] of [[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]]){
   if(!empty(i+u,j+w))continue;
   const p=pts[k],q=pts[(k+1)%4];
   const offset=Math.min(u?X-x:Y-y,.37);
   const lip=([a,b])=>v(a-u*offset,b-w*offset,.064);
   withFinish(15,()=>quad(v(...p,.062),v(...q,.062),v(...q,-thick),v(...p,-thick),trim));
   quad(v(...p,.065),v(...q,.065),lip(q),lip(p),trim)
  }
  if(!empty(i-1,j)&&X-x>.25){
   quad(v(x,y,.048),v(x,Y,.048),v(x+.13,Y,.048),v(x+.13,y,.048),0x8594a4)
  }
  for(let t=back+4.35;t<Y-.095;t+=4.35)if(t>y+.1)
   quad(v(x,t,.039),v(X,t,.039),v(X,t+.084,.039),v(x,t+.084,.039),0x9eafbc)
 }
}

function bridge(api){
 const {quad,slab,flat,withFinish,disk,arc,protect,marks}=api;
 protect(0,152.5,101,86);
 const rear=111.7,front=193,half=50.2,well=12.15;
 const spread=(x,y)=>x*(1-.052*(front-y)/(front-rear));
 const cap=(x,y)=>22.16+(1.94*(x/half)**2-1.94)*(front-y)/(front-rear);
 canopy(api,-half,half,rear,front,cap,[[-well,well,137.5,175.5]],{
  warp:spread,thick:.69,step:4.98,roof:0xc3d1e4,trim:0xeee4d1});
 // Two structural branches rise from each foot. The outboard branches
 // turn back up under the cantilevers. The middle arch has no pier in water.
 const foot=24;
 const underside=x=>x<foot?2.72+10.23*(1-(x/foot)**2):2.72+3.94*(1-((half-x)/(half-foot))**2);
 const upper=x=>x<foot?15.32+4.27*(1-(x/foot)**2):15.32+4.27*(1-((half-x)/(half-foot))**2);
 const side=x=>9.03+3.92*(1-((half-x)/(half-foot))**2);
 const ends=[[rear,137.5],[175.5,front]];
 for(const s of both){
  const point=(x,y,z)=>[s*spread(x,y),y,z];
  // A section extruded along the water. Leave the north and south
  // galleries open to one another across the rectangular sky court.
  function beam(a,b,c,d,lo,hi){
   const edge=(x,y,f)=>point(x,y,f(x,y));
   const v=(x,y)=>edge(x,y,lo),w=(x,y)=>edge(x,y,hi);
   withFinish(15,()=>{
    quad(v(a,c),v(b,c),w(b,c),w(a,c),0xc8c6c2);
    quad(v(a,d),v(b,d),w(b,d),w(a,d),0xd5d4d1);
    quad(v(a,c),v(b,c),v(b,d),v(a,d),0xa29d92);
    quad(w(a,c),w(b,c),w(b,d),w(a,d),0xc1b9ac);
    for(const x of [a,b])if(x===half||x===well&&c===rear&&d===front||x===foot)
     quad(v(x,c),v(x,d),w(x,d),w(x,c),0xdad5cb)
   })
  }
  const spans=sorted([...divide(0,foot,15),well,...divide(foot,half,14)]);
  for(let i=1;i<spans.length;i++){
   const a=spans[i-1],b=spans[i];
   for(const [c,d] of (b<=well?ends:[[rear,front]])){
    const v=(x,y,h)=>point(x,y,h(x,y));
    beam(a,b,c,d,upper,(x,y)=>Math.max(upper(x)+.08,cap(x,y)-.681));
    beam(a,b,c,d,b<=foot?underside:side,()=>15.32);
    if(b>foot)beam(a,b,c,d,underside,()=>9.03);
    for(const y of [c+.74,d-.74]){
     // A genuine glazed through-view at the middle of the upper floor.
     withFinish(17,()=>quad(point(a,y,15.32),point(b,y,15.32),v(b,y,upper),v(a,y,upper),0x8c9da8));
     if(b>foot)withFinish(17,()=>quad(point(a,y,9.03),point(b,y,9.03),v(b,y,side),v(a,y,side),0x718794))
    }
   }
  }
  // Return walls around the roof opening, with the smaller pair of
  // stacked arches visible through the skylight in the water garden study.
  for(const y of [137.5,175.5]){
   const dir=y<150?-1:1;
   for(let j=0;j<12;j++){
    const a=well*j/12,b=well*(j+1)/12;
    const arch=x=>8.74+4.05*(1-(x/well)**2);
    const hood=x=>14.98+4.08*(1-(x/well)**2);
    const p=(x,z,t=0)=>point(x,y+(t-.035)*dir,z);
    withFinish(15,()=>{
     quad(p(a,hood(a)),p(b,hood(b)),p(b,cap(b,y)-.63),p(a,cap(a,y)-.63),stone);
     quad(p(a,arch(a)),p(b,arch(b)),p(b,15.32),p(a,15.32),stone);
     for(const f of [arch,hood])quad(p(a,f(a)),p(b,f(b)),p(b,f(b),1.14),p(a,f(a),1.14),shade)
    });
    withFinish(17,()=>quad(p(a,8.74,.74),p(b,8.74,.74),p(b,arch(b),.74),p(a,arch(a),.74),0x8c9da8))
   }
   if(s===1)slab(0,y+.52*dir,well*1.94,1.04,8.23,.51,stone)
  }
  const jamb=(y,z,lo,hi,x)=>{
   const u=s*spread(x,y);
   if(hi>lo+.05)slab(u,y,.115,.145,z+lo,hi-lo,steel)
  };
  for(const y of [rear+.74,front-.74,137.5-.74,175.5+.74]){
   const inside=y>130&&y<180;
   for(let x=1.46;x<(inside?well:half);x+=2.92){
    jamb(y,0,15.32,inside?19.08-4.1*(x/well)**2:upper(x),x);
    if(inside||x>foot)jamb(y,0,inside?8.74:9.03,inside?12.8-4.06*(x/well)**2:side(x),x)
   }
  }
  // Recessed occupied rooms sit above the arch backs and below the
  // continuous silver skin, away from the sight line through the middle.
  for(const [x,y,w,d] of [[34.8,151,19.2,68],[17.4,151,8.8,68]]){
   withFinish(14,()=>slab(s*x,y,w,d,15.29,4.25,glass));
   if(x>foot)withFinish(14,()=>slab(s*x,y,w-3,d,9.01,4.42,glass))
  }
  for(const [x,base,top] of [[half-.75,9.03,13.1],[half-.75,15.32,19.63],[well,10.26,20.36]]){
   const y=x===well?137.5:rear+1,Y=x===well?175.5:front-1;
   withFinish(17,()=>quad(point(x,y,base),point(x,Y,base),point(x,Y,top),point(x,y,top),0x8296a8));
   for(let q=y;q<Y;q+=3.28)slab(s*spread(x,q),q,.16,.114,base,top-base,steel)
  }
  for(let y=rear+2;y<front-2;y+=7.64){
   const x=s*(spread(half,y)-2);
   slab(x,y,.36,.44,9,10.68,stone);
   for(let z of [9.4,15.65]){
    slab(x-1.7*s,y,.85,2.46,z,.12,bronze);
    slab(x-1.7*s,y,.13,2.46,z-.34,.35,steel)
   }
  }
  // Indirect light on the gallery floor and the inner arch reveals.
  for(const [a,b] of ends){
   withFinish(20,()=>flat(s*6.05,(a+b)/2,12.1,b-a-.32,0xf3d7b8,0,15.364));
   for(const y of [a+1.42,b-1.42]){
    for(let n=1;n<6;n++)slab(s*n*2,y,.096,.126,15.34,3.18,0x59493f)
   }
  }
  for(const y of [rear+3.1,front-3.1]){
   for(const x of [14.8,21.5,29.3,37.1,44.9]){
    slab(s*x,y,.38,.38,15.28,4.34,bronze);
    if(x>29)slab(s*x,y,.38,.38,9,4.22,bronze)
   }
   for(let z of [9.78,16.1])for(let x of [32.5,40,44.5])
    slab(s*x,y-.37,2.24,1.12,z,.113,0xae9776)
  }
  // Each planted mound is concentric with its structural support.
  for(const y of [rear+1.3,front+2]){
   const x=s*spread(foot,y);
   disk(x,y,13.6,13.6,.191,.18,0x6a783b);
   for(let j=0;j<8;j++){
    const r=13.6-j*1.51,h=.37+j*.306;
    disk(x,y,r,r,h,.309,0x5b693a,0,j%2?0x59713d:0x647434,42);
    arc(x,y,r-.074,.157,h+.303,.041,0xc6b89c)
   }
   marks.push([x,y,15.8,13.5,.48,0])
  }
  withFinish(15,()=>quad(point(foot,rear,.21),point(foot,front,.21),point(foot,front,2.8),point(foot,rear,2.8),shade));
  slab(s*23.35,151.7,1.91,82,.22,3.12,shade)
 }
}

// The flanking roofs are skew quadrilaterals in plan. The court is cut all
// the way through both floors of the western building and opens to the lake.
function forecourt(api){
 const {T,slab,withFinish,link,tri,quad,tree,protect,shrub,marks}=api;
 const upper=[[-104.8,181.6],[-48.84,205.15],[-82.61,261.56],[-140.25,239.36]];
 const lower=[[-179.4,319.55],[-93.78,276.47],[-59.23,348.36],[-145.15,393.36]];
 const east=[[94.85,285.63],[183.15,317.41],[143.36,386.78],[60.84,351.24]];
 function roof(corners,floors,h,court=false){
  const [a,b,c,d]=corners;
  const v=(x,y,z)=>at(between(between(a,b,x),between(d,c,x),y),z);
  const center=v(.5,.5,0),w=hypot(a[0]-b[0],a[1]-b[1]),dep=hypot(a[0]-d[0],a[1]-d[1]);
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  protect(center[0],center[1],w,dep,angle);
  const boundary=(offset,z)=>{
   const u=offset/w,t=offset/dep;
   const xy=[[u,t],[1-u,t],[1-u,1-t],[u,1-t]];
   if(court)xy.push([u,.70+t],[.745+u,.70+t],[.745+u,.29-t],[u,.29-t]);
   return xy.map(q=>v(...q,z))
  };
  const close=(p,col)=>{
   const faces=T.ShapeUtils.triangulateShape(p.map(([x,y])=>new T.Vector2(x,y)),[]);
   for(const [i,j,k] of faces)tri(p[i],p[j],p[k],col)
  };
  const band=(off,base,top,col,finish,topcoat,underside)=>{
   const p=boundary(off,base),q=boundary(off,top);
   withFinish(finish,()=>api.connect(p,q,col));
   if(topcoat!=null)withFinish(0,()=>close(q,topcoat));
   if(underside)withFinish(15,()=>close(p,underside))
  };
  band(1.46,.145,.61,shade,15,stone);
  band(2,.61,h-.66,glass,14);
  for(let i=1;i<floors;i++){
   const z=.58+i*(h-1.34)/floors;
   band(1.24,z-.31,z+.19,0x918372,15,0xc8bfaf);
   band(1.97,z+.41,z+.52,0xc6b496,7)
  }
  band(.43,h-1.09,h-.64,0x747577,7);
  band(0,h-.71,h-.09,0xd9d5cc,15,null,0xb09d86);
  band(.18,h-.11,h,0xe4e3d9,7,alloy);
  const outline=boundary(1.05,.22);
  for(let i=0;i<outline.length;i++){
   const p=outline[i],q=outline[(i+1)%outline.length];
   const a=Math.atan2(q[1]-p[1],q[0]-p[0]),length=hypot(q[0]-p[0],q[1]-p[1]);
   const n=Math.round(length/(floors===3?6.29:7.3));
   for(let j=0;j<n;j++){
    const r=between(p,q,j/n);
    slab(r[0],r[1],j===0?1.28:floors===3?.78:.5,1.22,.21,h-.88,stone,a);
    for(const t of [.333,.667]){
     const [x,y]=between(p,q,(j+t)/n);
     slab(x,y,.124,.51,.54,h-1.34,steel,a)
    }
   }
   link(...p.slice(0,2),...q.slice(0,2),.22,0xf1eee0,h+.054);
   if(i===1||i===3)link(...p.slice(0,2),...q.slice(0,2),2.55,0xd1bfa9,.42)
  }
  const rows=Math.round(dep/5.6),cols=Math.round(w/6);
  for(let i=1;i<cols;i++){
   const u=i/cols;
   for(const [a,b] of court&&u<.745?[[0,.29],[.7,1]]:[[0,1]]){
    quad(v(u,a,h+.04),v(u,b,h+.04),v(u+.16/w,b,h+.04),v(u+.16/w,a,h+.04),0x8d9da9)
   }
  }
  for(let j=1;j<rows;j++){
   let t=j/rows,u=court&&t>.29&&t<.7?.745:0;
   quad(v(u,t,h+.036),v(1,t,h+.036),v(1,t+.111/dep,h+.036),v(u,t+.111/dep,h+.036),0x95a5b1)
  }
  if(court){
   const p=v(.37,.49,.29);
   withFinish(2,()=>quad(v(-.02,.29,.28),v(.75,.29,.28),v(.75,.70,.28),v(-.02,.70,.28),0x546531));
   for(let j=0;j<18;j++){
    const [x,y]=v(.02+(j%9)*.076,.372+.225*(j%2),.27);
    tree(x,y,.8+.21*sin(j));
    shrub(x-.89,y+.78,.29,5.2,1.43,j%3)
   }
   marks.push([p[0],p[1],23,11,.4,angle])
  }
 }
 roof(upper,3,16.28);
 roof(upper.map(([x,y],i)=>[-x+(i===3?2:0),y+1.05]),3,16.28);
 roof(lower,2,11.2,true);
 roof(east,2,11.2);
}

// Thin terraces step back from the end walls. The radiused corners and
// round columns stay visible beneath the high tips of the roof.
function terraces(api,x,y,w,d,base,levels,step,r=2.7){
 const {slab,quad,tri,connect,withFinish}=api;
 const ring=(off,z)=>Array.from({length:20},(_,j)=>{
  const q=Math.floor(j/5),t=pi/2*(q+(j%5)/4);
  return [x+(w/2-r)*(q===0||q===3?1:-1)+(r+off)*cos(t),
   y+(d/2-r)*(q<2?1:-1)+(r+off)*sin(t),z]
 });
 for(let j=0;j<levels;j++){
  const z=base+j*step;
  const soffit=ring(.28,z-.53),deck=ring(.28,z),edge=ring(0,z+.21);
  withFinish(15,()=>{
   connect(soffit,deck,stone);
   connect(deck,edge,0xada595);
   for(let i=0;i<deck.length;i++){
    const k=(i+1)%deck.length;
    tri(soffit[i],soffit[k],[x,y,z-.53],shade);
    tri(edge[i],edge[k],[x,y,z+.21],stone)
   }
  });
  if(j<levels-1){
   withFinish(14,()=>connect(ring(-1.6,z+.2),ring(-1.6,z+step-.53),glass));
   for(const s of both){
    for(let i=0;i<7;i++)slab(x+(w*.5-4.2)*(i/3-1),y+s*(d*.5-1.12),.19,.22,z+.19,step-.71,steel);
    for(let i=0;i<11;i++)slab(x+s*(w*.5-1.12),y+(d*.5-4.2)*(i/5-1),.22,.19,z+.19,step-.71,steel)
   }
  }
 }
}

function faculty(api){
 const {slab,protect,quad,withFinish,pipe}=api;
 // Twin porticoes under one swept shell, crossed only by two slender
 // ties at the ends of the long, open slot above the channel.
 const y0=-242,y1=-127.4;
 const z=(x,y)=>22.86+11.73*(x/68.35)**2;
 canopy(api,-68.35,68.35,y0,y1,z,[[-9.3,9.3,y0+4.2,y1-6.87]],{
   step:4.72,thick:.88,warp:(x,y)=>x*(1-.011*(y1-y)/(y1-y0))});
 protect(0,-184,138,116);
 for(const s of both){
  terraces(api,s*40.21,-188,27.3,95.5,.47,4,4.08);
  terraces(api,s*41.83,-185.7,40.1,104.7,12.73,4,3.32);
  // The upper glazed reading floor finishes against the curved soffit.
  for(let j=0;j<12;j++){
   const x=22.96+j*3.11,X=x+3.11;
   for(const y of [-134.95,-236.7]){
    withFinish(14,()=>quad([s*x,y,22.68],[s*X,y,22.68],[s*X,y,z(X,y)-.81],[s*x,y,z(x,y)-.81],glass));
    slab(s*x,y,.135,.33,22.59,z(x,y)-23.37,silver)
   }
  }
  for(const x of [23.1,60.22]){
   withFinish(14,()=>quad([s*x,-236.7,22.64],[s*x,-134.95,22.64],[s*x,-134.95,z(x)-.81],[s*x,-236.7,z(x)-.81],glass))
  }
  for(const x of [13.75,27.1,40.48,54.18,67.54]){
   for(const y of [-128.15,-241.1])pipe([x*s,y,.26],[x*s,y,z(x,y)-.7],x>65?.54:.317,0xc8ced0,8)
  }
  for(const y of [-216,-173,-145]){
   for(const x of [24.5,58.3])slab(s*x,y,1.2,1.15,.19,z(x)-.93,stone)
  }
  // Deep end blades, with a pair of reveals at their feet.
  for(const x of [65.72,66.68]){
   slab(x*s,-184.7,.91,110.65,.28,z(x)-1.05,0xb9aa98)
  }
  for(const t of [-237,-135]){
   slab(s*63.2,t,5.85,.74,6.45,22.49,shade);
   slab(s*63.2,t,5.85,.74,28.94,1.32,stone)
  }
 }
 // The farther pavilions are offset to either side of the water. The
 // continuous high edges and different skylights are visible from the air.
 const wings=[
  [-116,-10,-350,-272,18.6,6.2,[[-56.1,-20.65,-336.4,-308.15]]],
  [-126.4,-9.4,-405,-355,20.6,7.3,[[-115,-97.4,-397,-380.85],[-43.8,-24.1,-384.81,-367.5]]],
  [-76,-40,-473,-419,17.6,4.65,[[-59.3,-45.4,-469,-453.15]]],
  [10,71.38,-357,-275,18.24,6.14,[[16.5,57.25,-299.7,-281.24],[43,61.35,-348.5,-328.7]]],
  [72.85,105.75,-319.9,-270.7,19.6,5.3,[]],
  [9.22,97.52,-471,-419,18.4,5.26,[[61.38,80.33,-461,-443.4]]]
 ];
 for(const [a,b,y,Y,h,r,holes] of wings){
  const x=(a+b)/2,w=b-a,m=(y+Y)/2,d=Y-y;
  protect(x,m,w,d);
  const profile=u=>h+r*((2*u-a-b)/w)**2;
  canopy(api,a,b,y,Y,profile,holes,{thick:.84});
  // Separate classroom bars around the courts, leaving the openings
  // vacant in plan and recessing the perimeter behind each silver edge.
  const cuts=sorted([y,Y,...holes.flatMap(row=>row.slice(2))]);
  for(let i=1;i<cuts.length;i++){
   const v=cuts[i-1],V=cuts[i],depth=V-v;
   const open=holes.filter(([, ,j,k])=>v>=j&&V<=k);
   const stops=sorted([a,b,...open.flatMap(pair=>pair.slice(0,2))]);
   for(let j=1;j<stops.length;j+=2){
    const x0=stops[j-1],x1=stops[j],span=x1-x0;
    const l=x0===a?2.19:.19,q=x1===b?2.19:.19,t=v===y?2.45:.19,u=V===Y?2.45:.19;
    if(depth<t+u+.7||span<l+q+.7)continue;
    const p=(x0+x1+l-q)/2,s=(v+V+t-u)/2;
    withFinish(14,()=>slab(p,s,span-l-q,depth-t-u,.28,h-1.46,glass));
    for(let f=1;f<=4;f++)slab(p,s,span-l-q+.28,depth-t-u+.28,f*(h-1.23)/4,.43,stone)
   }
  }
  for(const u of [a+.72,b-.72]){
   for(const t of [y+1,Y-1])slab(u,t,.7,.61,.2,profile(u)-.91,stone);
   slab(u,m,.52,d-3.17,1.8,profile(u)-2.62,0xb6aa9b)
  }
  for(let u=a+7;u<b-3;u+=10.44)for(const t of [y+1.43,Y-1.43])
   slab(u,t,.34,.41,.23,profile(u)-.93,silver)
 }
}

function entrance(api){
 const {withFinish,quad,slab,flat,link,protect,signage,tree,shrub}=api;
 const half=57.84,height=23.85,first=436.58,spacing=9.64;
 protect(0,392,116,90);
 // The two ends of each opening roll back into the jamb. Recess the
 // canopy between the ten ribs to leave the thin edges proud in raking light.
 const fn=x=>Math.sign(x)*abs(x)**.81;
 for(let i=0;i<10;i++){
  const y=first-i*spacing,depth=1.72;
  const rx=[45,40.4,35.7,33.5,32.15,30.85,29.8,28.95,28.1,27.2][i];
  const rz=17.85-.48*i,core=.402*rx;
  function section(s,t,u,lift=0){
   const a=pi*(t-.5),dx=t<.5?core+(.59*rx-core)*(1-2*t)**2:core;
   const x=dx+(rx-dx+lift)*Math.max(0,cos(a))**.81;
   return [s*x,u,.18+(rz+lift)*(1+fn(sin(a)))*.5]
  }
  const box=(s,t,u)=>[s*(t<=.675?half:mix(half,core,(t-.675)/.325)),u,
    .18+(height-.18)*Math.min(1,t/.675)];
  for(const s of both){
   const ts=sorted([...divide(0,1,36),.675]);
   const rows=ts.map(t=>({
    outside:u=>box(s,t,u),
    inside:(u,d=0)=>section(s,t,u,d)
   }));
   rows.push({outside:u=>[0,u,height],inside:(u,d=0)=>[0,u,rz+.18+d]});
   for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j],r=y-depth;
    withFinish(15,()=>{
     for(const t of [y,r])quad(a.outside(t),b.outside(t),b.inside(t),a.inside(t),0xd7d7d1);
     quad(a.outside(y),b.outside(y),b.outside(r),a.outside(r),0xe9e4db);
     quad(a.inside(y),b.inside(y),b.inside(r+.38),a.inside(r+.38),0xbba27f)
    });
    quad(a.inside(y+.016),b.inside(y+.016),b.inside(y+.016,.16),a.inside(y+.016,.16),0xb18a61);
    quad(a.inside(r+.38),b.inside(r+.38),b.inside(r),a.inside(r),0xffc060);
    if(i<9){
     const v=y-spacing;
     withFinish(19,()=>quad(a.inside(r,.84),b.inside(r,.84),b.inside(v,.84),a.inside(v,.84),0xc6ae8d))
    }
   }
   if(i<9){
    const v=y-(spacing+depth)/2;
    withFinish(15,()=>{
     slab(s*51.94,v,5.15,spacing-depth,.16,20.05,0xa9a394);
     if(s===1)slab(0,v,108.95,spacing-depth,19.44,1.21,0xc9c2b6,0,0xb8bec2)
    })
   }
  }
 }
 for(const s of both){
  for(let i=0;i<10;i++)flat(16.34*s,first-i*spacing,6.22,1.39,0xa99582,0,.431);
  // The forked walkways run through the wooded peninsulas at the inlet.
  for(let j=0;j<148;j++){
   const x=34+abs(sin(2.407*j))*93,y=395+75*abs(sin(17.23*j));
   if((x<61.8&&y<455)||(x<72&&y>449)||x>145-(y-400)*.48)continue;
   const walk=y<420?135-(y-367)*.7:100-(y-420)*.86;
   if(abs(x-walk)<5.6)continue;
   tree(x*s,y,.81+.53*cos(j*.32)**2);
   shrub(x*s+.75,y+1.65,.23,3.36,2.1,j%4)
  }
  link(s*9.1,422,s*12.7,447,5.41,0xc6bcae,.343)
 }
 for(let [i,word] of ['UNITED','STATES','SPACE','ACADEMY'].entries())
  signage(word,-51.4+(word.length-6)*.59,first+.077,10.33-1.78*i,1.25*word.length,1.57,0,0xb98554);
 flat(0,374,41,138,0xc9b496,0,.30)
}

function memorial(api){
 const {withFinish,tri,connect,disk,oval,tree,shrub}=api;
 const y=-.82,r=9.23,z=19.25;
 const ring=(s,h)=>Array.from({length:48},(_,i)=>{
  const t=i*tau/48,u=s*(1+.09*sin(7*t)+.086*cos(t*3));
  return [u*17.71*cos(t),y+u*15.7*sin(t),h]
 });
 const shore=ring(1,.471);
 connect(ring(1.14,.185),shore,0x9e987b);
 for(let j=0;j<48;j++){
  const [x,Y]=shore[j];
  tri([0,y,.68],shore[j],shore[(j+1)%48],0x5e7039);
  shrub(x,Y,.4,3.24,1.83+.5*sin(j),j%4);
  if(j%3===0)tree(.84*x,Y*.84,.58+.19*cos(j*2.4))
 }
 withFinish(13,()=>{
  disk(0,y,.57,.57,.38,z-r-.19,silver,0,silver,18);
  const line=(t,R)=>oval(0,y,R*sin(t),R*sin(t),z-R*cos(t),0,48);
  for(let j=0;j<14;j++)for(const R of [r,r-.24])
   connect(line(j*pi/28,R),line((j+1)*pi/28,R),0xc2c7c9);
  connect(line(pi/2,r),line(pi/2,r-.24),0xe5e5e5)
 });
 withFinish(5,()=>disk(0,y,r-.251,r-.251,z-.37,0,0x93aab2,0,0x93aab2,48))
}

export function houstonCore(api){
 bridge(api);
 faculty(api);
 forecourt(api);
 entrance(api);
 memorial(api)
}
