import {buildObject,modelLayer as createLayer} from './materials.js';
import * as T from './three.js';
// Coordinates in metres. Local X points east, Y points south, Z is height.
const pi=Math.PI,tau=2*pi,deg=pi/180,cos=Math.cos,sin=Math.sin;
const stone=0xded8c9, white=0xf6f8f8, glass=0x547c91, rail=0xb5c5c8,
 lawn=0x738956, pavement=0xada894, pond=0x4b8796, dark=0x384957,
 gold=0xd2a377, sage=0x7f9464, road=0x65696a, rust=0xb65d39;
const colors=new Map();
function rgb(c){if(!colors.has(c)) colors.set(c,new T.Color(c));return colors.get(c)}
function make(site){
 const positions=[],colors=[],surfaces=[],trees=[];
 let seed=site.id.split('').reduce((x,c)=>x*13+c.charCodeAt(0),83)>>>0;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function tri(a,b,c,col,light=1,shadow=true){
  const tint=rgb(col),R=col>>16&255,G=col>>8&255,B=col&255;
  const z=Math.max(a[2],b[2],c[2]);
  const dz=z-Math.min(a[2],b[2],c[2]);
  let material=0;
  if(z<.8){
   if(G>R*1.04&&B<G*.88)material=2;
   else if(B>R*1.19&&B>=G*.94)material=5;
   else if(R<132&&G<132&&B<135)material=4;
   else if(R>B*1.34)material=6;
   else material=3;
  }else if(col===glass||B>R*1.09&&R<142&&B>75&&dz>1.05||dz>2.4&&B>R*1.025&&B<168||col===0x405667)material=1;
  else if(G>R*1.05&&B<G*.91)material=2;
  else if(R>B*1.24&&R<190&&dz>1.05)material=8;
  else if(R>B*1.24||B>R*1.13||dz>.9&&B>200)material=7;
  else if(R<99)material=4;
  if(col===0x93d4fc)material=10;
  if(col===0xffc060||col===0xf7d185)material=11;
  const k=light<1?.77+.23*light:Math.min(light,1.2);
  positions.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
  surfaces.push(material,material,material);
  for(let i=0;i<3;i++)colors.push(tint.r*k,tint.g*k,tint.b*k)
 }

 function quad(a,b,c,d,col,k=1,shadow=true){tri(a,b,c,col,k,shadow);tri(c,d,a,col,k,shadow)}
 function axis(x,y,u,v,a,z){return [x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z]}
 function rect(x,y,w,d,a,z){return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>axis(x,y,u*w/2,v*d/2,a,z))}
 function connect(lo,hi,col,sh=true){
  for(let i=0;i<lo.length;i++){
   let j=(i+1)%lo.length,a=lo[i],b=lo[j],dx=b[0]-a[0],dy=b[1]-a[1];
   let k=.65+.30*(dx-dy)/(Math.hypot(dx,dy)*1.415||1);
   quad(a,b,hi[j],hi[i],col,k,sh)
  }
 }
 function slab(x,y,w,d,z,h,col,a=0,top=col){
  const r=rect(x,y,w,d,a,z+h);if(h>0)connect(rect(x,y,w,d,a,z),r,col,z+h>1);
  quad(...r,top,1,z+h>1);
 }
 const flat=(x,y,w,d,col,a=0,z=.1)=>slab(x,y,w,d,z,0,col,a);
 function link(x,y,X,Y,w=6,col=pavement,z=.22){
  flat((x+X)/2,(y+Y)/2,Math.hypot(X-x,Y-y),w,col,Math.atan2(Y-y,X-x),z);
 }
 function oval(x,y,rx,ry,z,a=0,n=36){return Array.from({length:n},(_,i)=>axis(x,y,rx*cos(i*tau/n),ry*sin(i*tau/n),a,z))}
 function disk(x,y,rx,ry,z,h,col,a=0,roof=col,n=36){
  const r=oval(x,y,rx,ry,z+h,a,n);
  if(h>0)connect(oval(x,y,rx,ry,z,a,n),r,col,z+h>1);
  for(let i=0;i<n;i++)tri([x,y,z+h],r[i],r[(i+1)%n],roof,1,z+h>1)
 }
 function arc(x,y,r,w,z,h,col,a=0,b=tau,roof=col){
  const n=Math.ceil((b-a)*Math.max(5,Math.sqrt(r)*1.5));
  let last;
  for(let i=0;i<=n;i++){
   let t=a+(b-a)*i/n;
   const p=(u,v)=>[x+u*cos(t),y+u*sin(t),v];
   let row=[p(r-w/2,z),p(r+w/2,z),p(r+w/2,z+h),p(r-w/2,z+h)];
   if(i){
    quad(last[2],row[2],row[3],last[3],roof,1,h>0);
    if(h){
     const k=(cos(t)+sin(t))*.20;
     quad(last[1],row[1],row[2],last[2],col,.66-k);
     quad(last[0],row[0],row[3],last[3],col,.66+k);
    }
   }
   if(h&&(i===0||i===n))quad(...row,col,.55);
   last=row
  }
 }
 function block(x,y,w,d,f=4,a=0,c=white,roof=rail){
  if(w<=0||d<=0)return;
  const h=f*4.2+1.85;
  const local=(u,v)=>axis(x,y,u,v,a);
  const p=(u,v,dx,dy,z,H,color,top=color)=>{let [X,Y]=local(u,v);slab(X,Y,dx,dy,z,H,color,a,top)};
  // Recessed glazing, projecting slab edges, an inset service penthouse and a raised parapet.
  slab(x,y,w+.75,d+.75,.05,.56,0x968d7e,a);
  slab(x,y,w,d,.61,h-.61,glass,a);
  for(let j=1;j<=f;j++){
   slab(x,y,w+1.25,d+1.25,4.2*j-.03,.71,c,a);
  }
  slab(x,y,w+1.65,d+1.65,h,.84,c,a,0xa8b4bc);
  let shade=roof===rail?[0xaab1ac,0xc7c4b8,0xb9bdbe,0xbec6ca][Math.abs(Math.floor(x*13+y*7))%4]:roof;
  flat(x,y,Math.max(.4,w-1),Math.max(.4,d-1),shade,a,h+.91);
  if(d>9&&w>18){
   for(let j of [-1,1]){
    p(j*(w/2+.35),0,.62,d+1,h+.6,.81,c);
    p(0,j*(d/2+.35),w+1,.62,h+.6,.81,c);
    const bays=Math.max(2,Math.round(w/8.5));
    for(let k=0;k<=bays;k++){
     let u=(k/bays-.5)*(w-.7);
     p(u,j*(d*.5+.35),.62,.94,.32,h-.25,k%3===0?0xcbb496:c);
    }
   }
   const side=w>48?1.65:1.1;
   p(-.19*w,-.13*d,.22*w,.29*d,h+.97,side,0x969b9c,0xc9ced0);
   for(let j=-1;j<=1;j++)p(-.19*w+j*w*.061,-.13*d,.039*w,.17*d,h+1+side,.15,0x4d595e);
   if(w>40&&d>15){
    const ix=Math.abs(Math.floor(x+3*y))%3;
    if(ix===1||ix===2)for(let j=0;j<3;j++)p(.19*w,(j-1)*.135*d,.31*w,.115*d,h+1,.29,0x8894a2,0x334f66);
    else p(.20*w,-.16*d,.16*w,.26*d,h+1,1.05,rail,0x8aa0a9)
   }
  }
 }
 function crescent(x,y,r,w,f=4,a=0,b=tau,c=white){
  let h=4.4*f+1;
  arc(x,y,r,w,.1,h,glass,a,b);
  for(let j=1;j<f;j++)arc(x,y,r,w+1.4,j*4.4,.78,c,a,b);
  arc(x,y,r,w+3,h,1.36,c,a,b);
  arc(x,y,r,w-1,h+1.42,0,0xcdd3d3,a,b);
  if(w>10){
   for(let j of [-1,1])arc(x,y,r+(w/2-1.5)*j,.7,h+1.49,0,0x9ca8ac,a,b);
   let n=Math.ceil(r*(b-a)/8.8);
   for(let i=0;i<n;i++){
    const t=a+(i+.5)/n*(b-a);
    for(let k of [-1,1])slab(x+cos(t)*(r+k*w/2),y+sin(t)*(r+k*w/2),1.5,.64,.15,h,c,t);
   }
  }
 }

 function dome(x,y,w,d,h,col=white,a=0,base=0,n=32,steps=10){
  let lower=oval(x,y,w,d,base,a,n);
  for(let j=1;j<=steps;j++){
   let t=j/steps*pi/2, upper=oval(x,y,w*cos(t),d*cos(t),base+h*sin(t),a,n);
   for(let i=0;i<n;i++){
    let l=(i+1)%n,k=(i+.5)/n*tau+a;
    let light=.68+.32*sin(t)-.31*(cos(k)+sin(k))*cos(t);
    quad(lower[i],lower[l],upper[l],upper[i],col,light)
   }
   lower=upper
  }
 }
 function tree(x,y,s=1){
  const t=rnd(),r=(3.2+2.7*rnd())*s;
  const species=(site.id==='fl'||site.id==='la')&&t<.30?3:
    ['flagstaff','wa','springs','sugargrove','kaysville'].includes(site.id)&&t<.65?2:
    t>.64?1:0;
  trees.push([x,y,r,species===3?1.33:species===2?1.55:.93+.2*t,t*tau,.76+.3*t,species]);
 }

 function avenue(x,y,X,Y,n=20,margin=10){
  const t=Math.atan2(Y-y,X-x);
  link(x,y,X,Y,margin*1.5);
  for(let i=0;i<=n;i++)for(let k of [-1,1])
   tree(x+(X-x)*i/n+sin(t)*margin*k,y+(Y-y)*i/n-cos(t)*margin*k)
 }
 function court(x,y,w,d,f=4,a=0,c=white,closed=true){
  flat(x,y,w,d,lawn,a,.31);
  for(let j of [-1,1]){
   let p=axis(x,y,(w-18)/2*j,0,a);
   block(p[0],p[1],d,18,f,a+pi/2,c,sage);
   let q=axis(x,y,0,(d-18)/2*j,a);
   if(closed||j<0)block(q[0],q[1],w-36,18,f,a,c,sage)
  }
  tree(x,y)
 }
 function lawnRing(x,y,r,n=48){
  for(let i=0;i<n;i++)tree(x+cos(tau*i/n)*r,y+sin(tau*i/n)*r);
 }
 function field(x,y,a=0,s=1){
  flat(x,y,66*s,112*s,0x43834c,a,.34);
  for(let i=-2;i<=2;i++){let p=axis(x,y,0,i*20*s,a);flat(p[0],p[1],60*s,9.9*s,0x519457,a,.36)}

  for(let j=-5;j<=5;j++){
   let p=axis(x,y,0,j*10*s,a);flat(p[0],p[1],60*s,.6*s,0xe4e3d1,a,.37);
  }
  for(let j of [-1,1]){
   let p=axis(x,y,30*s*j,0,a);flat(p[0],p[1],.8*s,101*s,white,a,.38)
  }
 }
 function stadium(x,y,a=0,s=1){
  disk(x,y,86*s,115*s,.31,0,stone,a,stone,80);
  const rim=(u,v,h)=>oval(x,y,u*s,v*s,h*s+.32,a,80);
  const bowl=(r,rr,c,segment=0)=>{for(let i=0;i<80;i++){let k=(i+1)%80;quad(r[i],r[k],rr[k],rr[i],segment&&i%segment===0?0xb8b8aa:c)}};
  for(let j=0;j<20;j++){
   const r=rim(49+j*1.4,72+j*1.65,.5+j*.94);
   const rr=rim(50.4+j*1.4,73.65+j*1.65,1.43+j*.94);
   bowl(r,rr,j===8||j===14?0xd2c9b7:j%2===0?0x5b6774:0x819497,5)
  }
  const lo=rim(79,107,0),hi=rim(80,108,20);
  connect(lo,hi,glass);
  bowl(rim(82,110,20),rim(66,95,23),white);
  for(let i=0;i<80;i++){
   const p=hi[i],u=a+tau*i/80;
   slab(p[0],p[1],2.3,1.25,.28,22*s,stone,u)
  }
  disk(x,y,48*s,71*s,.33,0,0x965643,a);
  field(x,y,a,s)
 }

 function spire(x,y,h=90,r=10,c=white,bend=0){
  let last;
  for(let [f,k] of [[0,1.45],[.22,.78],[.6,.52],[.91,.81],[.97,1],[1,.04]]){
   let p=oval(x+bend*f*f,y,r*k,r*k,h*f,0,16);if(last)connect(last,p,f===.91?glass:c);last=p
  }
 }
 function wing(x,y,w,d,h,a=0,c=white,peak=false){
  const p=(u,v,z)=>axis(x,y,u,v,a,z);
  slab(x,y,w*.85,d*.84,.5,h*.63,glass,a);
  for(let i of [-1,1]){
   let points=[p(0,-d*.52,h*(peak?1.42:.78)),p(i*w*.53,-d*.41,h*(peak?.55:1.34)),p(i*w*.56,d*.55,h*(peak?.64:1.68)),p(0,d*.46,h*(peak?1.74:.72))];
   let lower=points.map(([x,y,z])=>[x,y,z-2.2]);connect(lower,points,c);
   quad(...points,c,i===1?.84:1);
   let bottom=lower.map(([x,y])=>[x,y,.8]);connect(bottom,lower,glass);
   for(let j=0;j<11;j++){
    let l=j/11,X=points[3][0]*(1-l)+points[2][0]*l,Y=points[3][1]*(1-l)+points[2][1]*l;
    slab(X,Y,1.1,1.2,.6,points[3][2]*(1-l)+points[2][2]*l-1,rail,a)
   }
  }
 }
 function plant(x,y,X,Y,n=50,spread=15,size=1.26){
  for(let i=0;i<n;i++){
   let f=rnd();tree(x+f*(X-x)+(rnd()-.5)*spread,y+f*(Y-y)+(rnd()-.5)*spread,size*(.67+rnd()*.64))
  }
 }
 function entrance(){
  for(let i=0;i<8;i++){
   const y=350+10*i;
   for(let k of [-1,1]){
    slab(49*k,y,17,9,.4,21,stone);
    slab(36*k,y,10,9,.4,17,stone);
    for(let j=0;j<8;j++){
     const start=j*pi/16,end=(j+1)*pi/16;
     function p(t,h){return [k*33*cos(t),h,17+15*sin(t)]}
     quad(p(start,y-5),p(end,y-5),p(end,y+4),p(start,y+4),white,.72+.28*sin(start));
     quad(p(start,y+4),p(end,y+4),p(end,y+4).map((v,u)=>u===2?v-2:v),p(start,y+4).map((v,u)=>u===2?v-2:v),rail);
    }
   }
  }
 }
 // Sized parking bays with separate bodywork, windshields, and roof planes.
 function parking(x,y,w,d,a=0){
  flat(x,y,w,d,0x515456,a,.25);
  const paint=[0xadb3b4,0x414c57,0xc9cdcb,0xe1e3dc,0x837669,0xa44236,0xc7d0d3,0x363d45];
  const v=(u,b,z=.32)=>axis(x,y,u,b,a,z);
  for(let i=-d/2+9;i<d/2;i+=16){
   flat(...v(0,i).slice(0,2),w-6,.14,0xd8cfb6,a,.34);
   for(let j=-w/2+6;j<w/2-2;j+=4){
    const q=v(j,i-3);
    flat(...v(j-2,i-3).slice(0,2),.12,5,0xf3e7cc,a,.34);
    if(rnd()<.33)continue;
    const val=rnd(),body=paint[Math.floor(val*8)],height=val<.4?1.69:1.47;
    const bodyCorner=(u,b,z)=>v(j+u,i-3+b,z);
    const line=[[-2.2,.83],[-1.82,1.11],[-.85,height],[.86,height],[1.61,.94],[2.2,.87]];
    for(let k=0;k<5;k++){
     const [l,z]=line[k],[b,H]=line[k+1];
     quad(bodyCorner(-.94,l,z),bodyCorner(.94,l,z),bodyCorner(.94,b,H),bodyCorner(-.94,b,H),k%2?0x25313a:body)
    }
    for(let k of [-1,1]){
     quad(bodyCorner(-.94,k*2.2,.38),bodyCorner(.94,k*2.2,.38),bodyCorner(.94,k*2.2,.87),bodyCorner(-.94,k*2.2,.87),body);
     quad(bodyCorner(k*.94,-2.2,.38),bodyCorner(k*.94,2.2,.38),bodyCorner(k*.94,2.2,.96),bodyCorner(k*.94,-2.2,.96),body);
     quad(bodyCorner(k*.94,-1.82,1.11),bodyCorner(k*.94,1.61,.94),bodyCorner(k*.94,.86,height),bodyCorner(k*.94,-.85,height),0x30373a)
    }
   }
  }
 }
 function gate(x,y,a=0){
  const at=(u,v,z)=>axis(x,y,u,v,a,z);
  for(let k of [-1,1]){
   let p=at(k*33,0);
   slab(...p.slice(0,2),11,14,.28,13,0x99654a,a);
   slab(...p.slice(0,2),13,16,12.6,1.3,stone,a);
   for(let b of [-1,1]){
    let q=at(k*29,6*b);slab(q[0],q[1],1.1,1.1,.3,13.5,stone,a)
   }
   for(let j=0;j<6;j++){
    let q=at(k*(32+2*j),10);slab(q[0],q[1],.38,.42,.3,11-j*1.5,rail,a);
   }
   for(let i=0;i<24;i++){
    let r=i/24,s=(i+1)/24;
    const p=(t,b,z)=>at(k*47*t,b,12+z+9*t**2);
    quad(p(r,7,0),p(s,7,0),p(s,7,1.5),p(r,7,1.5),stone);
    quad(p(r,-7,1.5),p(s,-7,1.5),p(s,7,1.5),p(r,7,1.5),rail);
    quad(p(r,-7,0),p(s,-7,0),p(s,7,0),p(r,7,0),0xad7349);
    quad(p(r,-7,0),p(s,-7,0),p(s,-7,1.5),p(r,-7,1.5),stone)
   }
  }
 }
 function launchHall(x,y,a=0){
  disk(x,y,66,45,.3,16,glass,a,rail,60);
  for(let i=1;i<=3;i++)disk(x,y,67,46,4*i,.56,0xcec1a9,a,0xcec1a9,60);
  dome(x,y,72,50,19,white,a,16,60,13);
  disk(x,y,72,50,14.7,1.35,0xb08c63,a,rail,60);
  disk(x,y,24,17,33.6,1.4,rail,a,0x617f8e,50);
  for(let i=0;i<72;i++){
   let t=i*tau/72,p=axis(x,y,66*cos(t),45*sin(t),a);
   slab(p[0],p[1],1,1,.4,14.48,stone,t+a)
  }
  let p=axis(x,y,0,49,a);
  slab(p[0],p[1],47,22,6.2,.81,stone,a,0x8097a4);
  for(let i of [-1,1])for(let j=0;j<4;j++){
   let q=axis(x,y,i*(22-3*j),57,a);
   slab(q[0],q[1],.64,.64,.3,6,0xad7756,a)
  }
 }
 function pedestrian(x,y,z,s=1,light=0){
  const blue=light?0xb3bdbe:0x333f51;
  for(let k of [-1,1]){
   quad([x+k*.18,y,z],[x+k*.14,y+.09,z],[x+k*.025,y+.08,z+.79*s],[x+k*.153,y-.063,z+.79*s],0x252832)
  }
  const row=(w,depth,h)=>rect(x,y,w*s,depth*s,0,z+h*s);
  connect(row(.32,.24,.72),row(.46,.22,1.43),blue);
  connect(row(.46,.22,1.43),row(.17,.15,1.54),blue);
  connect(row(.2,.20,1.54),row(.2,.195,1.75),0x976955);
  quad(...row(.21,.201,1.765),0x37281e)
 }

 const id=site.id;
 if(id==='tx'){
  // The academy extends between the water gardens and six radial walks on sheet 1.
  const mica=0xdce2e5, limestone=0xe3ded2, bronze=0xb16f4c, lake=0x365a61,
   tinted=0x405667, path=0xb7aba0, edge=0xc4ced1, silver=0xc3cdd2;
  const wetlands=[];
  // Sinuous campus channels, with planted banks and pedestrian bridges.
  function channel(points,w){
   const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)));
   let prev;
   for(let j=0;j<=134;j++){
    const t=j/134,p=curve.getPoint(t),v=curve.getTangent(t),r=w*(1+.19*sin(t*37)+.28*sin(t*19)+.068*cos(t*149)+.034*sin(t*353));
    wetlands.push([p.x,p.y,r]);
    const row=[-1.18,-1,1,1.18].map(q=>[p.x+q*v.y*r,p.y-q*v.x*r,.187]);
    if(prev)for(let k=0;k<3;k++)quad(prev[k],prev[k+1],row[k+1],row[k],k===1?lake:0x66774f,1,false);
    prev=row
   }
  }
  for(let [x,y,rx,ry,a] of [[-25,3,495,475,0],[-230,-198,257,383,-.70],[6,-592,295,616,-.04],[363,-543,211,550,.59],[236,213,194,301,-.84]]){
   disk(x,y,rx,ry,.084,0,0x617744,a,0x617744,72)
  }
  channel([[-455,-334],[-520,15],[-498,322],[-386,445],[-168,450],[-64,482],[0,486],[114,450],[298,465],[461,355],[471,78],[454,-32],[550,-219],[728,-476]],23);
  channel([[-456,-341],[-363,-501],[-254,-722],[-228,-1007],[24,-1212],[289,-1028],[299,-890],[511,-1054],[690,-934],[727,-465]],38);
  channel([[-238,-865],[-147,-547],[-109,-326],[-74,-163],[-39,-75],[29,-20],[110,-65],[265,-89],[470,-225]],13);
  channel([[111,114],[220,260],[375,302],[449,317]],12);
  channel([[-160,127],[-294,68],[-396,39],[-485,14]],10);
  for(let [x,y,rx,ry,t] of [[-257,-682,132,232,.2],[-34,-44,110,80,-.19],[-409,-472,73,140,.2],[458,-198,53,175,.38],[-92,-1112,158,72,.17],[375,-849,83,132,.54],[-220,454,91,45,-.24],[236,451,111,44,.1]]){
   wetlands.push([x,y,rx,ry,t]);
   disk(x,y,rx,ry,.197,0,lake,t)
  }
  for(let [x,y,rx,ry,a] of [[-239,-211,142,326,-.82],[0,-554,303,646,-.05],[380,-537,185,642,.63],[243,190,144,292,-.86],[-269,218,162,291,.90]]){
   let prev;
   for(let i=0;i<=100;i++){
    let t=tau*i/100,[u,v]=axis(x,y,rx*cos(t),ry*sin(t),a);
    if(prev&&Math.hypot(u,v)>108)link(...prev,u,v,7.2,0xc0b1a3,.236);
    prev=[u,v]
   }
  }
  arc(0,0,109,14,.293,0,limestone);
  arc(0,0,250,12,.24,0,path,.46,4.42);
  arc(0,0,250,12,.24,0,path,5.25,6.52);
  const avoid=[];
  function protect(x,y,w,d,a=0){avoid.push([x,y,w*.5+5,d*.5+5,cos(a),sin(a)])}
  // Keep an index of water and building envelopes. Each grove only tests nearby features.
  const wetGrid=new Map();
  for(const shape of wetlands){
   const [x,y,r,d]=shape,w=Math.max(r,d||0);
   for(let i=Math.floor((x-w)/48);i<=Math.floor((x+w)/48);i++)
    for(let j=Math.floor((y-w)/48);j<=Math.floor((y+w)/48);j++){
     let key=i+16384*j;
     if(!wetGrid.has(key))wetGrid.set(key,[]);
     wetGrid.get(key).push(shape);
    }
  }
  function canopy(x,y,s){
   const near=wetGrid.get(Math.floor(x/48)+16384*Math.floor(y/48))||[];
   if(y>203&&y<315&&Math.abs(x)<54)return;
   if(y>395&&y<514&&Math.hypot(x,y-470)<48)return;
   if(y>367&&y<493&&Math.abs(Math.abs(x)-(y<420?135-(y-367)*.7:100-(y-420)*.86))<13)return;
   if(Math.abs(x)<18||near.some(([u,v,r,d,t])=>d?(((x-u)*cos(t)+(y-v)*sin(t))/r)**2+(((y-v)*cos(t)-(x-u)*sin(t))/d)**2<.99:Math.hypot(x-u,y-v)<r)||avoid.some(([u,v,w,d,c,b])=>Math.abs((x-u)*c+(y-v)*b)<w&&Math.abs((y-v)*c-(x-u)*b)<d))return;
   tree(x,y,s)
  }
  // Glazed pavilions with recessed floor bands, warm interiors, vertical fins and metal roof seams.
  function pavilion(x,y,w,d,f=3,a=0,h=f*4.3+2,cap=true){
   protect(x,y,w,d,a);
   const local=(u,v,z)=>axis(x,y,u,v,a,z);
   slab(x,y,w,d,.04,h-.04,tinted,a);
   for(let j=1;j<=f;j++)slab(x,y,w+.9,d+.9,j*4.3-.5,.65,0xb7ada1,a);
   for(let side of [-1,1])for(let rot of [0,1]){
    let L=rot?d:w,D=rot?w:d;
    const p=(u,v,z)=>rot?local(v*side,u,z):local(u,v*side,z);
    let n=Math.max(3,Math.floor(L/4.2));
    for(let j=0;j<n;j++){
     let u=j*L/n-L/2,v=u+L/n,offset=D/2+.085;
     let c=[0x667982,0x55676d,0x6f7f82,0xa99473,0x475765,0x60747d][Math.floor(rnd()*6)];
     quad(p(u+.2,offset,.4),p(v-.2,offset,.4),p(v-.2,offset,h-.1),p(u+.2,offset,h-.1),c,.9-.16*side);
     quad(p(u-.21,offset+.15,.28),p(u+.21,offset+.15,.28),p(u+.21,offset+.15,h),p(u-.21,offset+.15,h),edge,.84-.15*side);
    }
   }
   // Flush aluminum roof edges, bronze shadow gaps, glass door bays and shallow porticos.
   if(cap&&w>37&&d>21){
    const b=(u,v,dx,dy,z,H,c,top=c)=>{let q=local(u,v);slab(q[0],q[1],dx,dy,z,H,c,a,top)};
    for(let side of [-1,1]){
     let y0=d/2*side;
     b(0,y0+side*1.8,12,4.3,4.19,.52,0x847567,edge);
     b(0,y0+side*3.9,11.9,.14,4.25,.15,0xf7d185);
     b(0,y0+side*2.3,13,5,.12,.29,limestone);
     for(let j of [-1,1]){
      b(j*5.4,y0+side*3.4,.41,.41,.33,3.9,0x837e76);
      b(j*1.08,y0+side*.24,2.1,.39,.38,3.65,0x263e49);
      b(j*.24,y0+side*.49,.094,.12,1.2,1.43,bronze)
     }
     for(let u=6;u<w/2;u+=7)for(let k of [-1,1]){
      b(k*u,y0+side*.35,.24,1.06,.23,h-.23,0x918273)
     }
    }
   }
   if(cap){
    slab(x,y,w+2,d+2,h,1.15,limestone,a,mica);
    for(let k of [-1,1]){
     let [u,v]=local(k*(w/2+.86),0);
     slab(u,v,.31,d+2,h+1.14,.24,edge,a);
     [u,v]=local(0,k*(d/2+.86));
     slab(u,v,w+1.44,.31,h+1.14,.24,edge,a)
    }
    if(w>40&&d>22){
     const m=Math.min(17,w*.33),n=Math.min(6,d*.16),u=-w*.19,v=-d*.22;
     let [X,Y]=local(u,v);
     slab(X,Y,m,n,h+1.145,.55,0xaebbc0,a,0x72909a);
     for(let i=-2;i<=2;i++){
      const [X,Y]=local(u+i*m*.19,v);
      flat(X,Y,.22,n,edge,a,h+1.73)
     }
    }
    for(let u=-w/2+4;u<w/2;u+=5){let p=local(u,0);flat(p[0],p[1],.21,d+1,0xa6b3b9,a,h+1.205)}
    for(let v=-d/2+7;v<d/2;v+=8){let p=local(0,v);flat(p[0],p[1],w+1,.14,0xaebbbf,a,h+1.21)}
   }
  }
  // Long upturned academic roofs, an open light well, and a vaulted bridge over the canal.
  function saddle(y,w,d,h,rise,f,bridge=false){
   const hole=bridge?14:9,depth=d*.29;
   const height=x=>h+rise*(x*2/w)**2;
   const v=(x,q,z=0)=>[x,y+q,height(x)+z];
   for(let s of [-1,1]){
    let span=w/2-hole-4;
    pavilion(s*(hole+span/2),y,span,d-5,f,0,h,false);
    for(let i=0;i<16;i++){
     const a=s*(hole+((w/2)-hole)*i/16),b=s*(hole+((w/2)-hole)*(i+1)/16);
     quad(v(a,-d/2),v(a,d/2),v(b,d/2),v(b,-d/2),mica,1-.12*i/16);
     for(let k of [-1,1]){
      quad(v(a,k*d/2),v(b,k*d/2),v(b,k*d/2,-1.35),v(a,k*d/2,-1.35),limestone,.74);
      quad(v(a,k*(d/2-3),-1),v(b,k*(d/2-3),-1),[b,y+k*(d/2-3),h-1],[a,y+k*(d/2-3),h-1],tinted,.76);
     }
     // Horizontal seams subdivide each sheet into individual metal cassettes.
     for(let q=-d/2+6;q<d/2;q+=6)
      quad(v(a,q,.078),v(b,q,.078),v(b,q+.115,.078),v(a,q+.115,.078),0xb6bdc0);
     if(bridge){
      for(let k of [-1,1]){
       const y0=y+k*(d/2-.88),u=Math.abs(a),v=Math.abs(b);
       const sill=x=>7.6+3.2*Math.sin((x-hole)/(w*.5-hole)*pi);
       const soffit=x=>sill(x)+.73+3.75*(1-Math.sin((x-hole)/(w*.5-hole)*pi));
       for(let z of [0,4.1]){
        quad([a,y0,sill(u)+z],[b,y0,sill(v)+z],[b,y0,soffit(v)+z],[a,y0,soffit(u)+z],limestone);
        quad([a,y0+k*.09,sill(u)+z],[b,y0+k*.09,sill(v)+z],[b,y0+k*.09,sill(v)+z+.14],[a,y0+k*.09,sill(u)+z+.14],0xf7d185)
       }
      }
     }
     quad(v(a,-d/2,.07),v(a,d/2,.07),v(a+.2,d/2,.07),v(a+.2,-d/2,.07),0x9eacb6);
    }
    let side=s*(w/2-4);
    quad(v(side,-d/2+3,-1),v(side,d/2-3,-1),[side,y+d/2-3,h],[side,y-d/2+3,h],tinted);
    quad(v(s*w/2,-d/2),v(s*w/2,d/2),v(s*w/2,d/2,-1.3),v(s*w/2,-d/2,-1.3),rail);
    for(let k of [-1,1]){
     slab(s*(w/2-3),y+k*(d/2-4),.88,.88,.12,height(w/2-3)-.12,edge);
     if(s<0)continue;
     const z1=y+k*depth,z2=y+k*d/2;
     slab(0,(z1+z2)/2,2*hole,Math.abs(z2-z1),height(hole)-1.28,1.28,limestone,0,mica);
     if(bridge){
      for(let i=0;i<24;i++){
       let x=-hole+2*hole*i/24,X=x+2*hole/24;
       const z=u=>5+7*Math.sqrt(Math.max(0,1-(u/hole)**2));
       quad([x,z2,z(x)],[X,z2,z(X)],[X,z2,h-1],[x,z2,h-1],i%3===0?0x8c7e6a:tinted);
       for(let y0 of [z1,z2]){
        const front=y0+(y0===z1?-k:k)*.13;
        quad([x,front,z(x)],[X,front,z(X)],[X,front,z(X)+.9],[x,front,z(x)+.9],limestone);
        quad([x,front,z(x)-.17],[X,front,z(X)-.17],[X,front,z(X)],[x,front,z(x)],0xffc060)
       }
       quad([x,z1,z(x)],[X,z1,z(X)],[X,z2,z(X)],[x,z2,z(x)],0x94775a);
      }
     }
    }
   }
  }
  saddle(160,122,80,17,2.8,3,true);
  saddle(-173,154,98,25,11,5);
  saddle(-301,177,76,20,9,4);
  saddle(-402,183,70,18,7,4);
  for(let side of [-1,1]){
   pavilion(side*116,-285,43,57,3);
   pavilion(side*122,-392,44,53,4);
   for(let j=0;j<4;j++){
    let y=-550-j*128;
    pavilion(side*(95+j*19),y,58,43,j===0?3:2,side*.15);
    link(0,y,side*(95+j*19),y,7,limestone,.25)
   }
  }
  for(let y of [-470,-100,12,275,435]){
   let d=20;
   flat(0,y,d,8,limestone,0,.42)
  }
  // Central garden with shallow reflecting pool and raised bronze bowl.
  flat(0,-50,26,944,limestone,0,.32);flat(0,-50,15,944,0x53848e,0,.37);
  disk(0,-40,28,22,.38,0,0x687d48);
  disk(0,-40,6,6,.27,6.4,bronze);
  connect(oval(0,-40,5,5,6),oval(0,-40,16,16,16),bronze);
  disk(0,-40,16,16,16,1.1,limestone,0,0x99c1c3);
  for(let k of [-1,1]){
   pavilion(k*119,203,72,53,3,k*.47);
   if(k===1)pavilion(143,322,94,68,3,.33);
   else{
    pavilion(-160,293,92,16,3,-.24);pavilion(-150,347,92,16,3,-.24);
    pavilion(-107,310,16,31,3,-.24)
   }
  }
  // Nine nested portal frames. The arch reveals the waterway through its full depth.
  protect(0,363,120,94);
  for(let i=0;i<9;i++){
   let y=403-i*10,rx=45-1.06*i,ry=20-i*.15;
   function section(t,Y,outer){
    let s=t<.5?-1:1,u=Math.abs(t-.5)*2;
    if(outer)return [s*Math.min(57,u*85.5),Y,u<2/3?26:78*(1-u)];
    const t0=Math.max(0,(u-.52)/.48)*pi/2;
    return [s*(u<.52?(rx-14)*u/.52:rx-14+14*sin(t0)),Y,ry*cos(t0)**.79]
   }
   for(let j=0;j<48;j++){
    const a=j/48,b=(j+1)/48;
    for(let u of [-1.6,1.6]){
     quad(section(a,y+u,true),section(b,y+u,true),section(b,y+u,false),section(a,y+u,false),0xe0e2e2,u<0?.74:.92)
    }
    for(let outer of [true,false]){
     quad(section(a,y-1.6,outer),section(b,y-1.6,outer),section(b,y+1.6,outer),section(a,y+1.6,outer),outer?0xb7b1aa:0xb99168,outer?1:.86);
     if(!outer){
      const lip=(t,q)=>{const [x,v,z]=section(t,y+1.64,false);return [x*(1+q/rx),v,z*(1+q/ry)]};
      quad(lip(a,0),lip(b,0),lip(b,.23),lip(a,.23),0xffc060);
      quad(lip(a,.23),lip(b,.23),lip(b,.44),lip(a,.44),0xa48063)
     }
    }
   }
  }
  // Raised bronze lettering on the west face of the entrance portal.
  const letters={
   A:['062056','1444'],C:['50000656'],D:['06004051554606'],E:['50000656','0343'],
   I:['0050','2026','0656'],M:['0600235056'],N:['06005650'],P:['0600505303'],S:['500003535606'],
   T:['0050','2026'],U:['00055650'],Y:['002350','2326']
  };
  const words=['UNITED','STATES','SPACE','ACADEMY'];
  words.forEach((word,row)=>{
   for(let i=0;i<word.length;i++)for(let path of letters[word[i]]){
    for(let j=0;j<path.length-2;j+=2){
     const pos=k=>[-55.48+1.25*i+.175*Number(path[k]),14.26-1.86*row-.196*Number(path[k+1])];
     let [x,z]=pos(j),[X,Z]=pos(j+2);
     const q=Math.atan2(Z-z,X-x),p=(u,v,t)=>[u+t*sin(q)*.079,404.78,v-t*cos(q)*.079];
     quad(p(x,z,1),p(X,Z,1),p(X,Z,-1),p(x,z,-1),0xa66737)
    }
   }
  });
  for(let y=325;y<=405;y+=10)for(let side of [-1,1])flat(17*side,y,9,1.4,0xa99582,0,.431);
  flat(0,366,46,148,path,0,.30);flat(0,647,38,333,0x75787a,0,.3);
  flat(0,665,11,304,0x628894,0,.38);
  disk(0,470,42,42,.327,0,limestone);arc(0,470,32,10,.37,0,0x696f74);
  disk(0,470,25,25,.41,0,0x648895);disk(0,470,6,6,.38,1.2,0x63574c);
  // A bronze space suit, modeled as successive oval cross sections above the pool.
  const patina=0x825239,cuff=0xa36b43;
  const cast=(segments,c)=>{
   let prev;
   for(let [x,y,z,w,d] of segments){
    const row=oval(x,y+470,w,d,z,0,18);
    if(prev)connect(prev,row,c);
    prev=row
   }
  };
  disk(0,470,4.4,4.4,1.56,.48,patina);
  for(let k of [-1,1]){
   const off=k>0?.42:-.21;
   cast([[k*.94,off+.41,2.02,.68,1.2],[k*.94,off+.42,2.39,.71,1.17],[k*.94,off,2.64,.59,.74],[k*.96,off,2.84,.68,.78],[k*.92,off,3.47,.58,.69],[k*.83,off,4.08,.65,.71],[k*.81,off,4.27,.74,.73],[k*.76,0,5.87,.81,.85]],cuff);
   cast([[k*2.12,.63,5.6,.1,.22],[k*2.12,.61,5.79,.37,.39],[k*2.13,.45,6.52,.37,.41],[k*2.1,.38,6.61,.49,.45],[k*2.15,.12,7.31,.51,.53],[k*2,0,7.62,.55,.53],[k*1.71,.09,8.63,.69,.65],[k*1.53,.14,8.95,.28,.38]],bronze);
   disk(k*.91,470+off, .72,.75,2.82,.26,patina,0,patina,14)
  }
  cast([[0,0,5.23,1.16,.64],[0,0,5.59,1.46,.87],[0,0,6,1.48,.87],[0,0,6.21,1.36,.91],[0,0,7.68,1.64,1.04],[0,0,8.32,1.87,1.04],[0,0,8.84,1.57,.92],[0,0,9,1.04,.91]],bronze);
  slab(0,469,2.52,1.26,6.4,2.94,cuff);
  slab(0,470.95,1.49,.46,7.5,.9,patina);
  disk(0,470,1.25,1.21,8.89,.29,cuff);
  cast([[0,0,9.1,1,1],[0,0,9.6,1.29,1.23],[0,0,10.23,1.32,1.33],[0,0,10.91,1,1],[0,0,11.2,.48,.49],[0,0,11.3,0,0]],bronze);
  cast([[0,1,9.35,.54,.26],[0,1,9.97,1.14,.69],[0,1,10.53,1,.5],[0,1,10.71,.52,.16]],0x553320);
  for(let k of [-1,1])for(let j=0;j<20;j++)tree(k*24,520+14*j,1.4);
  // Second cast on the plinth. The Mars rover is a companion to the astronaut on sheet 5.
  disk(-5.7,471,4.6,2.55,.42,1.61,patina,0,cuff,26);
  slab(-5.5,471,5.3,2.64,3.38,1.38,cuff);
  slab(-5.5,471,5.6,2.8,4.74,.23,patina);
  for(let x of [-8.1,-5.6,-3.1])for(let side of [-1,1]){
   const y=471+side*1.47;
   const tire=(yy,r)=>Array.from({length:16},(_,i)=>[x+r*cos(tau*i/16),yy,2.75+r*sin(tau*i/16)]);
   connect(tire(y-.32,.75),tire(y+.32,.75),patina);
   for(let k of [-1,1]){
    const rim=tire(y+k*.32,.75),hub=tire(y+k*.38,.34);
    for(let i=0;i<16;i++){
     const l=(i+1)%16;
     quad(rim[i],rim[l],hub[l],hub[i],i%2?0x684532:patina);
     tri(hub[i],hub[l],[x,y+k*.4,2.75],bronze)
    }
   }
   slab(x,y,.25,.29,3.37,.72,cuff)
  }
  disk(-4.5,471,.18,.18,4.98,2.57,patina,0,cuff,10);
  slab(-4.5,471,1.54,.86,7.45,.62,bronze);
  for(let k of [-1,1])slab(-4.5+k*.4,471.46,.32,.12,7.59,.32,0x473328);
  for(let i=0;i<32;i++){
   const t=tau*i/32;
   disk(25.4*cos(t),470+25.4*sin(t),.52,.52,.28,.39,limestone,0,limestone,8);
   dome(25.4*cos(t),470+25.4*sin(t),.52,.52,.57,0xe9dfbf,0,.67,8,3)
  }
  // Plaza steps and terraced gardens on both sides of the central watercourse.
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    const r=8+3.54*j;
    arc(39*k,234,r,2.74,.35+j*.31,.36,0xaa967a,-pi*.93,pi*.71,0xc5b29a);
    arc(39*k,234,r,1.12,.65+j*.31,.41,0x70843f,-pi*.88,pi*.64)
   }
   for(let y=213;y<=440;y+=16){
    const x=k*13.33;
    slab(x,y,.41,.41,.19,1.29,0x54504a);
    slab(x,y,.41,.41,1.46,.19,0xf7d185);
    slab(x,y,.53,.53,1.65,.14,0x706962);
    slab(k*7.78,y,.5,15.92,.24,.31,limestone)
   }
   for(let i=0;i<48;i++){
    const y=281+i*2.85,x=k*(22+4*cos(i*.22));
    dome(x,y,1.86,2.42,1.18,[0x556a34,0x7b8345,0x9a884c][i%3],0,.24,6,3);
    for(let m=0;m<5;m++){
     const t=(i*17+m)*2.4,dx=x+k*(2.15+.61*cos(t)),dy=y+1.38*sin(t);
     const top=[dx-.43*cos(t),dy+.31*sin(t),1.25+.44*sin(t)];
     tri([dx-.21,dy,.27],[dx+.21,dy,.27],top,m%2?0x8d9560:0x78894a);
     tri([dx,dy-.28,.27],[dx,dy+.28,.27],top,0xa0915e);
    }
    if(i%4===0)tree(x+3.7*k,y,.58)
   }
  }
  disk(0,281,48,32,.31,0,0xbaa990,0,0xbaa990,64);
  for(let r of [9,14,28,36,44])for(let a of [0,pi])
   if(r>16)arc(0,281,r,.41,.42,0,0x867768,a-.6,a+.6);
  // The forecourt paths are low bridges spanning the inlet, lined with native grasses.
  for(let k of [-1,1]){
   link(135*k,371,k>0?132:-136,k>0?354:349,6.4,0xb29f8a,.398);
   const path=new T.CatmullRomCurve3([
    [25,485],[53,477],[83,453],[99,420],[108,391],[135,371]
   ].map(([x,y])=>new T.Vector3(x*k,y,0)));
   let prev;
   for(let j=0;j<=44;j++){
    const t=j/44,c=path.getPoint(t),d=path.getTangent(t),h=.42+1.27*sin(pi*t);
    const pt=(offset,z=0)=>[c.x+offset*d.y,c.y-offset*d.x,h+z];
    const row=[pt(-3.2),pt(3.2),pt(-3.2,-.41),pt(3.2,-.41),pt(-3.2,1.14),pt(3.2,1.14)];
    if(prev){
     quad(prev[0],prev[1],row[1],row[0],j%2?0xbba18b:0xaf9780);
     for(let l=0;l<2;l++){
      quad(prev[l],row[l],row[l+2],prev[l+2],0x795f4b);
      const down=q=>[q[0],q[1],q[2]-.13];
      quad(prev[l+4],row[l+4],down(row[l+4]),down(prev[l+4]),0xbeb9ae);
     }
    }
    if(j%2===0)for(let i of [-1,1]){
     const [x,y]=pt(3.2*i);
     slab(x,y,.16,.16,h-.04,1.19,0x838685);
     if(j%6===0)slab(x,y,.64,.64,.02,h-.26,0x8a816f)
    }
    prev=row
   }
   for(let j=0;j<42;j++){
    const x=k*(28+j*.82),y=415+sin(j*.21)*4+j*.54;
    const height=.75+Math.sin(8.18*j)*.33;
    dome(x,y,1.18,1.35,height,[0xc2a057,0x9f8149,0x5d763a,0x9b9a5b][j%4],0,.24,5,2);
    if(j%3===0)dome(x+2.41*k,y-2.85,2.45,2.2,1.89,0x4f6837,0,.22,6,2)
   }
  }
  // Circular research buildings. Radial ribs, roof apertures and internal courtyards.
  function roundLab(x,y,r,inner,h){
   protect(x,y,r*2,r*2);
   let N=Math.max(22,Math.round(tau*r/4.5));
   connect(oval(x,y,r,r,.1,0,N),oval(x,y,r,r,h,0,N),tinted);
   for(let z=4.5;z<h;z+=4.5)arc(x,y,r,.98,z,.54,edge);
   for(let j=0;j<N;j++){
    let t=j*tau/N,v=(u,z)=>[x+(r+.23)*cos(t+u),y+(r+.23)*sin(t+u),z];
    quad(v(0,.4),v(.49/r,.4),v(.49/r,h),v(0,h),limestone)
   }
   const contour=oval(x,y,r+1,r+1,h+1.3,0,N);
   connect(oval(x,y,r+1,r+1,h-.1,0,N),contour,limestone);
   const rings=inner.map(([u,v,sz])=>{
    const top=oval(x+u,y+v,sz,sz,h+1.3,0,26);
    connect(oval(x+u,y+v,sz,sz,.25,0,26),top,0x70645b);
    disk(x+u,y+v,sz,sz,.44,0,sage,0,sage,26);
    arc(x+u,y+v,sz+.45,.91,h+1.3,.45,0xe8c195);
    if(sz>10)tree(x+u,y+v,.73);
    return top
   });
   const mapRing=ring=>ring.map(p=>new T.Vector2(p[0],p[1]));
   const faces=T.ShapeUtils.triangulateShape(mapRing(contour),rings.map(mapRing));
   const verts=contour.concat(...rings);
   for(let [i,j,k] of faces)tri(verts[i],verts[j],verts[k],mica)
  }
  roundLab(-132,83,59,[[-21,-19,10],[12,-13,14],[27,15,8],[-12,19,10]],14);
  roundLab(-225,190,44,[[0,0,18]],17);roundLab(-340,122,39,[[1,0,14]],13);
  roundLab(-343,284,47,[[0,0,16]],16);roundLab(-213,261,24,[],10);
  for(let [x,y,r] of [[-420,197,25],[-406,80,18],[-296,212,19],[-255,330,19],[-413,315,14],[-419,267,16],[-274,106,21],[-305,366,20],[-441,127,15]])roundLab(x,y,r,[],9);
  for(let [a,b] of [[-2.94,-2.77],[-2.66,-2.49],[-2.39,-2.23],[.06,.19],[.33,.47],[.61,.77]]){
   let len=a<0?466:421;
   link(110*cos(a),110*sin(a),len*cos(a),len*sin(a),9,limestone,.29);
   for(let r of [178,302,384]){
    let x=cos(b)*r,y=sin(b)*r;

    if((a===.61&&r===178)||(a===.61&&r>302))continue;
    pavilion(x,y,r===178?74:54,r===178?29:24,r===178?4:2,b);
    if(r>240&&a<0)pavilion(cos(b-.103)*r,sin(b-.103)*r,45,18,2,b-.103)
   }
  }
  // Vaulted glass training hall facing the lake.
  let hx=146,hy=-112,ha=.78;
  protect(hx,hy,100,154,ha);

  function roof(t,v,q=0){return axis(hx,hy,(47+q)*cos(t),v,ha,1+(42+q)*sin(t))}
  for(let j=0;j<28;j++){
   let t=pi*j/28,u=t+pi/28;
   quad(roof(t,-73),roof(u,-73),roof(u,73),roof(t,73),j%4===0?0x93a7af:0xaababf,.63+sin(t)*.43);
   for(let i=-72;i<=72;i+=8)quad(roof(t,i,.6),roof(u,i,.6),roof(u,i+.87,.6),roof(t,i+.87,.6),white,.94);
   for(let k of [-73,73])tri(roof(t,k),roof(u,k),axis(hx,hy,0,k,ha,.13),tinted,.78)
  }
  for(let k of [-73.1,73.1])for(let i=-45;i<=45;i+=5){
   let z=1+42*Math.sqrt(1-(i/47)**2);
   let p=axis(hx,hy,i,k,ha);
   slab(p[0],p[1],.46,.65,.24,z,edge,ha)
  }
  // Copper lamellae wrap a glazed stadium. The open center frames the field.
  const sx=369,sy=-589,sa=.67;
  protect(sx,sy,224,302,sa);
  stadium(sx,sy,sa,1.16);
  let profile=[[79,115,0],[93,128,14],[99,135,34],[92,125,46],[82,115,51],[51,78,51],[46,72,45]];
  function bowlPoint(j,t,q=0){let [r,d,h]=profile[j];return axis(sx,sy,(r+q)*cos(t),(d+q)*sin(t),sa,h+q*.48)}
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<144;i++){
   let t=i*tau/144,u=(i+1)*tau/144;
   quad(bowlPoint(j,t),bowlPoint(j,u),bowlPoint(j+1,u),bowlPoint(j+1,t),j>=4?0xd7d1c4:0x6d7778,(.78-.16*cos(t)-.13*sin(t))+.10*(j>=3));
   if(j<4)quad(bowlPoint(j,t,1),bowlPoint(j,t+.013,1),bowlPoint(j+1,t+.013,1),bowlPoint(j+1,t,1),bronze,.8-.23*sin(t))
  }
  disk(260,-320,68,68,.29,0,0xbf7353);roundLab(367,-274,34,[],14);
  for(let i=-1;i<=1;i++){
   let [x,y]=axis(260,-320,i*32,0,.64);
   flat(x,y,28,49,limestone,.64,.35);flat(x,y,27,48,0xc3714d,.64,.37);
   flat(x,y,29,.72,limestone,.64,.39)
  }
  protect(553,-787,225,109,-.88);protect(260,-320,131,128);
  parking(553,-787,223,106,-.88);
  pavilion(148,660,150,178,4);pavilion(-107,582,61,54,3);pavilion(-103,723,75,53,3);
  // Metal blades between the glass barrel vaults and pedestrian forecourt.
  for(let i=-5;i<=5;i++)for(let j=0;j<14;j++){
   const u=(i+5)*pi/10,v=j*10.3-72;
   quad(roof(u,v,.29),roof(u+.007,v,.29),roof(u+.007,v+10.3,.29),roof(u,v+10.3,.29),silver)
  }
  flat(148,660,15,174,0x93a5ac,0,20.02);
  // Secondary circulation between the north campus and the wetland loop.
  for(let k of [-1,1]){
   link(k*17,-470,k*17,-982,8,limestone,.285);
   link(k*15,-982,k*112,-1064,8,limestone,.285);
   for(let i=0;i<27;i++)tree(k*29,-474-18*i,.98);
   link(k*15,580,k*94,580,7,limestone,.32);
   link(k*15,720,k*86,720,7,limestone,.32)
  }
  link(52,-79,587,-798,9,limestone,.267);
  link(425,-698,539,-765,11,limestone,.272);
  link(0,311,322,242,6,path,.26);link(0,311,-240,221,6,path,.26);
  for(let i=0;i<6;i++){
   let t=i*tau/6;
   link(0,0,106*cos(t),106*sin(t),4,limestone,.233)
  }
  // Tree masses broken into bays so the narrow drainage channels read from above.
  for(let [x,y,X,Y,n,d] of [[-445,-352,-486,338,165,62],[-418,369,390,391,227,77],[426,283,442,-150,112,56],[-221,-368,-209,-965,151,86],[170,-220,500,-936,165,165],[-153,-1020,172,-1046,125,97],[-380,-349,350,322,203,177],[-431,-169,372,144,165,188],[-348,280,463,-291,226,175],[103,255,-150,422,148,60],[16,-191,17,-971,144,71],[360,-894,612,-922,88,69]]){
   for(let j=0;j<n;j++){
    let t=rnd();
    canopy(x+(X-x)*t+(rnd()-.5)*d,y+(Y-y)*t+(rnd()-.5)*d,1.34+rnd()*.91)
   }
  }
  for(let i=0;i<180;i++){
   const a=tau*i/180;
   canopy(114*cos(a),114*sin(a),.93+.26*rnd());
   canopy(244*cos(a),244*sin(a),.97+.38*rnd())
  }
  for(let i=0;i<2950;i++){
   const x=rnd()*915-448,y=rnd()*867-443;
   if(x*x+y*y<107**2||Math.abs(x)<18)continue;
   canopy(x,y,1.08+rnd()*.72)
  }
  for(let i=0;i<1550;i++){
   let x=-185+rnd()*410,y=-450-rnd()*604;
   if(Math.abs(x)>38)canopy(x,y,1.18+rnd()*.86);
   canopy(414+rnd()*160,-300-rnd()*558,1.3+rnd()*.85)
  }
  for(let i=0;i<235;i++){
   let a=rnd()*tau,r=36+rnd()*59;
   canopy(cos(a)*r,sin(a)*r,1+rnd()*.63)
  }
  // Narrow bands of groundcover and trees at the banks of the bayou.
  for(let i=0;i<wetlands.length;i++){
   const [x,y,r,minor]=wetlands[i];
   if(minor||!i||!wetlands[i+1]||wetlands[i+1].length>3)continue;
   const a=Math.atan2(wetlands[i+1][1]-y,wetlands[i+1][0]-x);
   for(let k of [-1,1]){
    for(let j=0;j<5;j++){
     const dist=k*(1.04*r+2+rnd()*15),dx=(rnd()-.5)*19;
     canopy(x+cos(a)*dx-sin(a)*dist,y+sin(a)*dx+cos(a)*dist,j<3?.38+rnd()*.62:1.14+rnd()*.94)
    }
   }
  }
  for(let k of [-1,1]){
   for(let i=0;i<54;i++)pedestrian(k*(9+rnd()*3),218+rnd()*192,.38,.9+rnd()*.18,rnd()>.64);
   for(let i=0;i<19;i++){
    const t=rnd()*tau;
    pedestrian(33*cos(t),470+33*sin(t),.4,1,rnd()>.7)
   }
  }
 }else if(id==='fl'){
  // The central reflecting pool on the Kennedy site plan runs due east.
  const ivory=0xf0e8db,shell=0xd6d0c5,water=0x548da0,trim=0xb4aba1,blue=0x415663;
  const palm=(x,y,s=1)=>{
   const h=(8+3*rnd())*s;
   disk(x,y,.27,.27,0,h,0x7e684b,0,0x7e684b,5);
   let off=rnd()*tau;
   for(let i=0;i<8;i++){
    const a=i*tau/8+off;
    let p=(u,v,z)=>axis(x,y,u*s,v*s,a,h+z*s),c=i%2?0x45622e:0x617e3d;
    let tip=p(4.1,0,-.42-rnd());
    quad(p(0,0,0),p(2.5,-.75,.58),p(2.5,0,1.3),p(2.5,.75,.58),c);
    quad(tip,p(2.5,-.75,.58),p(2.5,0,1.3),p(2.5,.75,.58),c,.86)
   }
  };
  // Continuous rounded glazing, staggered sun shelves, sedum roofs and skylights.
  function terrace(x,y,w,d,f=4,seed=0){
   const h=5.4+(f-1)*4.05,front=Math.abs(y)===120&&w>80;
   const face=y>0?-1:1;
   const rr=(e,z)=>{
    const pts=[],r=Math.min(4,Math.min(w,d)*.21)+e;
    const count=front?4:2;
    for(let j=0;j<4;j++)for(let k=0;k<=count;k++){
     let a=(j+k/count)*pi/2;
     pts.push([x+(j===0||j===3?1:-1)*(w/2+e-r)+r*cos(a),y+(j<2?1:-1)*(d/2+e-r)+r*sin(a),z])
    }return pts
   };
   function shelf(e,z,dz,c,top){
    const t=rr(e,z+dz);connect(rr(e,z),t,c);
    for(let i=0;i<t.length;i++)tri([x,y,z+dz],t[i],t[(i+1)%t.length],top)
   }
   connect(rr(-1,.05),rr(-1,5.4),front?0x405667:0x736e65);
   if(front){
    // Shade the continuous pool-side glass with bronze horizontal fins.
    const Y=v=>y+face*(d/2+v);
    for(let j=0;j<f-1;j++){
     let z=5.62+j*4.05;
     for(let n=0;n<5;n++){
      let h0=z+.42+n*.69;
      slab(x,Y(.62),w-7.8,1.33,h0,.13,0xb99e87,0,ivory)
     }
     for(let k of [-1,1]){
      let X=x+k*w/2;
      for(let n=0;n<4;n++)slab(X+.49*k,y,1.11,d-7.75,z+.67+n*.87,.12,trim,0,ivory)
     }
    }
    slab(x,Y(1.95),w-6,.44,4.93,.13,0xf7d185);
    for(let side of [-1,1]){
     const X=x+side*21;
     slab(X,Y(2),13.6,6.22,4.23,.46,ivory,0,0x859a9d);
     slab(X,Y(5.11),13.4,.14,4.27,.11,0xf7d185);
     slab(X,Y(2.7),14,7.42,.19,.23,shell);
     for(let j of [-1,1]){
      slab(X+j*5.91,Y(4.3),.36,.36,.31,4.05,trim);
      slab(X+j*1.35,Y(-.75),2.51,.52,.44,3.67,blue);
      slab(X+j*.43,Y(-.4),.081,.11,1.28,1.35,0xe1cb99)
     }
    }
    for(let j=-4;j<=4;j++)slab(x+j*9.48,Y(1.39),.84,1.46,.32,4.74,ivory);
   }
   connect(rr(0,5.4),rr(0,h),blue);
   for(let j=0;j<f;j++){
    let z=5.4+j*4.05;
    shelf(j===0?2.5:.91,z-.42,.58,ivory,shell);
    if(j>0&&j<f-1)connect(rr(.33,z+1.65),rr(.33,z+1.88),trim)
   }
   for(let side of [-1,1])for(let r of [0,1]){
    let L=r?d:w,D=r?w:d;
    const p=(u,v,z)=>r?[x+side*(D/2+v),y+u,z]:[x+u,y+side*(D/2+v),z];
    let n=Math.max(2,Math.ceil((L-8)/4.7));
    for(let i=0;i<=n;i++){
     let s=-L/2+4+(L-8)*i/n;
     quad(p(s-.16,.1,5.4),p(s+.16,.1,5.4),p(s+.16,.1,h),p(s-.16,.1,h),trim,.83);
     if(i<n){
      let X=s+(L-8)/n;
      quad(p(s+.2,.025,5.52),p(X-.2,.025,5.52),p(X-.2,.025,h-.4),p(s+.2,.025,h-.4),[0x495b62,0x59757b,0x556969,0x756e62][Math.floor(4*rnd())],.85-side*.11)
     }
     if(i%2===0&&!(front&&!r&&side===face)){
      // Each recessed pier meets the projecting canopy at the floor above.
      quad(p(s-.34,.59,.1),p(s+.34,.59,.1),p(s+.34,.59,5.14),p(s-.34,.59,5.14),ivory);
      for(let k of [-.34,.34])quad(p(s+k,.59,.1),p(s+k,-1,.1),p(s+k,-1,5.14),p(s+k,.59,5.14),shell)
     }
    }
   }
   const outer=rr(.73,h+.91),inner=rr(-1.1,h+.91);
   connect(rr(.73,h+.1),outer,ivory);connect(rr(-1.1,h+.25),inner,0x998e7e);
   for(let i=0;i<outer.length;i++){
    let j=(i+1)%outer.length;quad(outer[i],outer[j],inner[j],inner[i],ivory);
    tri([x,y,h+.38],inner[i],inner[j],[0x73874c,0x697a47,0x87965e,0x55673b][seed%4])
   }
   const long=w>d,sl=Math.max(w,d),sw=Math.min(w,d);
   if(front){
    // Raised parapet planters flank the long skylight. The narrow strips are active terraces.
    for(let k of [-1,1]){
     slab(x,y+k*7.8,w-10,3.3,h+.60,.56,0xc6c2b0,0,0x516a37);
     slab(x,y+k*5.13,w-9,1.72,h+.61,.45,0xada28f);
     for(let i=0;i<15;i++){
      const X=x-38+i*5.43;
      dome(X,y+k*(7.67+.41*sin(i*12.5)),2.41,1.61,.88+Math.abs(sin(i*.73)),[0x697743,0x83934e,0x415b30,0xa48840][i%4],0,h+1.14,6,2)
     }
    }
    for(let k of [-1,1]){
     slab(x+30*k,y,14,5.4,h+.65,.59,trim,0,0x5b717b);
     for(let j=0;j<4;j++)flat(x+30*k-6+j*4,y,.23,5.4,ivory,0,h+1.33)
    }
   }
   for(let i=0;i<(front?0:Math.round(sl/7.5));i++){
    let u=(rnd()-.5)*(sl-11),v=(rnd()-.5)*(sw-9);
    if(seed%3!==0&&Math.abs(u)<sl*.22&&Math.abs(v)<4.5)continue;
    const cx=x+(long?u:v),cy=y+(long?v:u),r=1.54+rnd();
    const rim=oval(cx,cy,r,1.96,h+.46,0,6);
    for(let j=0;j<6;j++)tri(rim[j],rim[(j+1)%6],[cx+.42,cy,h+2.46],[0x556634,0x455d37,0x81934a][i%3])
   }
   if(front||seed%3!==0){
    let a=long?0:pi/2;
    slab(x,y,sl*.32,4.8,h+.38,1.25,trim,a,0x668b95);
    for(let u=-sl*.14;u<sl*.16;u+=4){
     let q=axis(x,y,u,0,a);flat(q[0],q[1],.2,4.8,ivory,a,h+1.68)
    }
   }
  }
  flat(-5,-357,1050,1465,0x76874f,0,.08);
  for(let k of [-1,1]){
   plant(534*k,-1078,534*k,359,216,57,1.62);
   plant(-528,k>0?379:-1100,527,k>0?379:-1100,195,58,1.55);
   link(k*506,-1064,k*506,344,17,road,.21);
   link(k*492,-1064,k*492,344,6,stone,.225);
   for(let i=0;i<64;i++)tree(k*483,-1058+i*22,1.29)
  }
  for(let y of [-1065,-596,336]){
   link(-505,y,505,y,14,road,.22);link(-505,y+12,505,y+12,5,stone,.24)
  }
  // The arrival canopy is open down the axis beneath an elevated auditorium.
  flat(0,0,766,94,0xd6c6b5,0,.27);
  flat(0,0,652,51,0xe3ddd3,0,.33);
  flat(0,0,645,46,water,0,.38);
  for(let s of [-1,1]){
   flat(0,s*22.44,644,1.08,0x427788,0,.398);
   flat(0,s*19.66,644,.42,0x72a2af,0,.411);
   for(let i=-15;i<=15;i++)flat(i*20,s*35,.14,19,trim,0,.35);
  }
  flat(96,0,22,83,ivory,0,.43);
  // Coping stones, a shallow stair on the arrival end, and deck lighting on the crossing.
  for(let k of [-1,1]){
   slab(0,k*23.46,647,.91,.25,.31,ivory);
   for(let j=0;j<4;j++)slab(k*(323.4-j*.84),0,.86,46,.23,.33-j*.047,shell);
   for(let i=0;i<32;i++){
    const x=-310+i*20;
    slab(x,k*23.48,1.5,.36,.56,.033,0xf7d185);
    if(i%2===1){
     slab(x,k*40,.25,.25,.29,4.08,0x515957);
     slab(x,k*40,.31,.31,4.36,.56,0xf7d185);
     slab(x,k*40,.41,.41,4.91,.11,0x70766f)
    }
   }
  }
  slab(96,0,22.6,49,.39,.44,ivory);
  for(let x of [84.8,107.2]){
   slab(x,0,.34,47,.82,.27,shell);
   slab(x,0,.13,47,1.99,.11,trim);
   for(let j=0;j<=20;j++)slab(x,-23.5+2.35*j,.125,.125,1.06,.95,trim)
  }
  for(let k of [-1,1])for(let j=0;j<3;j++)slab(96,k*(24.9+.81*j),22.6,.83,.31,.51-.19*j,shell);
  flat(393,0,140,64,0x92a064,0,.22);
  link(318,0,500,0,11,ivory,.31);
  for(let k of [-1,1]){
   for(let i=0;i<8;i++){
    let x=-282+i*81;
    if(i===4||i===5)continue;
    flat(x,k*65,72,42,0x849857,0,.21);
    link(x-38,k*36,x-38,k*119,7,shell,.26);
    for(let y of [49,80])for(let n=0;n<5;n++)tree(x+11*n-22,k*(y+(rnd()-.5)*6),.86+rnd()*.42);
    for(let l of [-1,1])slab(x+l*23,k*42,21,2.7,.15,.9,0x73884c)
   }
   for(let i=0;i<19;i++){
    let x=-315+i*35;
    palm(x,k*31,1.06);
    if(i%2===0){
     disk(x+7,k*29,.15,.15,.1,8,0x675f55,0,ivory,6);
     quad([x+7,k*29,7.7],[x+7,k*29,4.3],[x+9,k*29+.38,4.2],[x+9,k*29+.38,7.6],0x274970)
    }
   }
   for(let y of [94,182,264,346,433,522]){
    if(k===1&&y>272)continue;
    link(-413,k*y,375,k*y,9,0xc3bcaa,.25);
    for(let j=0;j<30;j++)tree(-305+21*j,k*y,.82)
   }
   for(let i=0;i<6;i++){
    let x=-264+i*108;
    link(x-54,k*92,x-54,k*(k>0?310:574),8,shell,.27);
    for(let j=0;j<(k>0?2:5);j++){
     let y=k*[138,222,305,391,478][j];
     const n=i*6+j+(k===1?0:7);
     if(j===0&&i===3&&k===1){for(let n=0;n<17;n++)tree(x-24+rnd()*48,123+rnd()*28,.93);continue}
     flat(x,y,98,68,0xbaaf98,0,.188);
     if(j===0){
      terrace(x,y-k*18,92,23,4,n);
      terrace(x+(i%2?26:-26),y+k*13,39,26,3,n+1);
      if(i%2===0)terrace(x+29,y+k*16,29,25,4,n+2)
     }else{
      const d=i%2===0?1:-1;
      terrace(x+d*30,y,24,62,3+n%2,n);
      terrace(x-d*15,y-k*18,53,23,3,n+1);
      if(n%3!==1)terrace(x-d*15,y+k*19,53,21,3,n+2);
      else for(let l=0;l<4;l++)tree(x-d*12+11*(l-2),y+k*15)
     }
    }
   }
   terrace(-371,k*154,35,161,4,1);
   terrace(355,k*158,40,142,4,6);
   parking(-441,k*167,70,195);
   for(let y of [89,185,274])link(392,k*y,488,k*y,7,shell,.27)
  }
  // Faceted white chapel and glazed pointed arch opposite the parade court.
  flat(62,-66,137,59,0xd4c3af,0,.32);flat(62,71,112,66,0xdbcdbe,0,.32);
  flat(58,129,87,61,0x92a066,0,.32);
  slab(69,72,61,42,.21,3,ivory);
  for(let i=0;i<9;i++)slab(37-i*1.46,72,1.5,28,.25,2.94-.32*i,shell);
  for(let k of [-1,1]){
   const pt=(x,t,o=0)=>[x,72+k*((18+o)*t),3.21+(22.8+o)*Math.sqrt(1-t)];
   for(let j=0;j<24;j++){
    let t=j/24,u=(j+1)/24;
    quad(pt(39,t),pt(39,u),pt(99,u),pt(99,t),ivory,.97-.2*t);
    for(let x of [39,99]){
     const out=x===39?-1:1;
     quad(pt(x,t),pt(x,u),[x,72+k*18*u,3.21],[x,72+k*18*t,3.21],j%5===1?0xe0a262:0xa77851);
     const q=x+out*.29;
     quad(pt(q,t),pt(q,u),pt(q,u,.48),pt(q,t,.48),0xf7d185);
     quad(pt(q,t,.48),pt(q,u,.48),pt(q,u,1.74),pt(q,t,1.74),ivory);
     if(j%2===0){let a=pt(x,t);slab(x,a[1],.42,.16,3.2,a[2]-3.2,0x96775a)}
    }
    // A folded shell rises to a ridge along the roof and tapers back down to the garden.
    let lip=(t,z)=>[38.3,72+k*22.35*t,z];
    const crest=t=>28.6-.48*cos(t*pi);
    quad(pt(38.3,t,1.72),pt(38.3,u,1.72),lip(u,crest(u)),lip(t,crest(t)),ivory);
    quad(lip(u,crest(u)),lip(t,crest(t)),[99,72+19.72*k*t,27.84],[99,72+19.72*k*u,27.84],shell);
    quad(pt(99,t,1.72),pt(99,u,1.72),[99,72+19.72*k*u,27.84],[99,72+19.72*k*t,27.84],ivory)
   }
   quad([38.3,72+22.35*k,29.08],[38.3,72+19.72*k,3.2],[99,72+19.72*k,3.2],[99,72+19.72*k,27.84],ivory,.84);
   for(let j=0;j<5;j++){
    const z=5.7+j*3.6,w=18*(1-((z-3.21)/22.8)**2);
    slab(38.74,72+k*w/2,.17,w,.03+z,.13,0x866546)
   }
   for(let j=0;j<10;j++){
    let y=72+k*20.28;
    slab(40+j*6,y,.41,1,.31,2.92,trim)
   }
  }
  disk(-385,0,69,62,.27,0,shell,0,shell,60);
  for(let k of [-1,1]){
   disk(-381,k*41,21,12,.2,17,shell,0,ivory,28);
   for(let i=-1;i<=1;i++)disk(-409+25*i,23*k,2,2,.1,16.7,ivory)
  }
  // Short flights on either side serve the glazed auditorium lift lobbies.
  for(let k of [-1,1]){
   for(let j=0;j<16;j++){
    const x=-412+j*.46,z=.26+j*.162;
    slab(x,k*37,.47,6,.21,z,0xb9ac9c,0,ivory);
    for(let a of [-1,1]){
     const y=k*37+2.84*a;
     if(j%3===0)slab(x,y,.13,.13,z+.12,1.21,trim);
     quad([x-.235,y,z+1.19],[x+.235,y,z+1.35],[x+.235,y,z+1.48],[x-.235,y,z+1.32],0x64594b)
    }
   }
   slab(-401.3,k*37,7.4,6,.23,2.68,shell);
   slab(-401,k*37,4.5,6.3,2.87,3.62,0x405667);
   slab(-402,k*37,7.8,7.2,6.38,.45,ivory);
   slab(-405.91,k*37,.14,7.2,6.43,.14,0xf7d185);
   flat(-431,k*37,39,6,shell,0,.33);
   for(let i=0;i<17;i++){
    const t=i*pi/17,u=(i+1)*pi/17;
    const portal=(t,z)=>[-381+21.17*cos(t),k*(41-12.16*sin(t)),z];
    quad(portal(t,.33),portal(u,.33),portal(u,5.21),portal(t,5.21),0x405667);
    quad(portal(t,5.21),portal(u,5.21),portal(u,5.37),portal(t,5.37),0xf7d185)
   }
  }
  for(let j=0;j<9;j++)flat(-512+j*1.53,0,.88,16,shell,0,.34);
  link(-499,0,-441,0,17,shell,.32);
  disk(-385,0,57,54,16.7,1.9,shell,0,blue,72);
  disk(-385,0,57,54,16.69,0,ivory,0,ivory,72);
  for(let i=0;i<7;i++){
   const r=14+6.4*i;
   arc(-385,0,r,.32,16.62,0,0x786959);
   for(let j=0;j<12;j++){
    let a=j*tau/12+.16*i;
    disk(-385+r*cos(a),r*sin(a),.27,.27,16.55,0,0xf7d185,0,0xf7d185,6)
   }
  }
  disk(-368,0,17,26,18.61,.58,0x696d66,0,0xb6b9ac,48);
  for(let i=-4;i<=4;i++){
   const y=i*6.7;
   slab(-419,y,5.3,4.3,18.59,7.4,blue)
  }
  arc(-385,0,50,4,18.6,21,0x6e7979,.84,tau-.84);
  for(let i=0;i<5;i++)arc(-385,0,48.5,9,19+i*3.85,.8,ivory,.84,tau-.84);
  for(let i=0;i<9;i++)arc(-385,0,19+i*3,3,18.7+i*1.2,1.2,0x475665,1.65,4.64);
  disk(-385,0,58,55,39.5,3,ivory,0,0xc8cbbe,72);
  dome(-385,0,55,52,4.4,0xe4e3d9,0,42.5,60,4);
  for(let i=0;i<56;i++){
   let t=.86+(tau-1.72)*i/55;
   slab(-385+52*cos(t),52*sin(t),.54,1.9,18.62,20.88,0xb9aa95,t-pi/2);
  }
  arc(-385,0,30,1.57,45.81,.47,0xc1b6a7);
  disk(-385,0,14,14,46.5,.47,rail,0,0x879ca4,42);
  // Training facilities, fields, athletics and faculty housing.
  for(let i=0;i<5;i++){
   let x=-315+i*143;
   terrace(x,-550,96,29,2,i);
   if(i<4)terrace(-331+i*102,-667,77,53,2,i);
   terrace(x,-1011,93,35,2,i)
  }
  for(let x of [-348,-226,-104,18]){
   field(x,-827,0,1.27);link(x-57,-946,x-57,-695,7,shell,.31);
   for(let j=0;j<10;j++)tree(x-65,-945+22*j)
  }
  stadium(218,-867,pi/2,1.09);
  for(let k of [-1,1]){
   for(let j=0;j<4;j++){
    let r=88+j*1.45;
    for(let l=0;l<24;l++){
     const point=(i,v,z)=>[218+111*sin(i*.058-.696),-867+k*v*cos(i*.058-.696),z];
     quad(point(l,r,19+j),point(l,r+1.5,20+j),point(l+1,r+1.5,20+j),point(l+1,r,19+j),0xb78e61);
    }
   }
   for(let j=-2;j<=2;j++)slab(218+33*j,-867+k*88,.6,.6,.2,39,rail)
  }
  parking(408,-776,100,319);
  terrace(188,-680,156,42,2,2);
  for(let j=0;j<5;j++)terrace(429,211-j*146,52,89,2,j);
  for(let i=0;i<6;i++)terrace(-423+i*137,296,98,30,2,i);
  for(let i=0;i<3;i++)terrace(-365,-316-i*87,46,58,3,i);
  // The stadium perimeter supports stadium lighting, with light banks turned toward the field.
  for(let k of [-1,1])for(let i=-2;i<=2;i++){
   let x=218+33*i;
   slab(x,-867+k*88,8,1.4,38.5,2.6,blue);
   for(let l=-2;l<=2;l++)slab(x+l*1.47,-867+k*87.1,1.19,.6,39,1.6,ivory)
  }
  for(let i=0;i<24;i++){
   const x=-311+27*i;
   for(let k of [-1,1]){
    if(i===13||i===14||i===15||i===16)continue;
    slab(x,k*38.2,3.3,1.1,.3,.54,0x927658);
    slab(x,k*38.72,3.3,.21,.81,.63,0xab8761)
   }
  }
  for(let y of [-966,-731,-623]){
   let start=y===-731?65:326;
   link(-452,y,start,y,7,stone,.285);
   for(let i=-432;i<start;i+=17)tree(i,y+6,1.14)
  }
  for(let k of [-1,1]){
   plant(507*k,-1050,506*k,345,335,22,1.61);
   plant(-488,k>0?355:-1080,488,k>0?355:-1080,239,36,1.42);
   for(let t=0;t<39;t++)tree(-312+t*17,255*k,.82);
   for(let t=0;t<36;t++)tree(-308+t*18,93*k,.83)
  }
  plant(-441,-968,-448,-694,85,29,1.2);
  plant(-451,-567,-451,-314,81,34,1.29);
  for(let j=0;j<4;j++)for(let q=0;q<26;q++)tree(114+j*62+rnd()*24,-735+rnd()*19,.92)


  // Facing the pool, recessed lighting runs beneath the promenade edge.
  for(let k of [-1,1]){
   for(let x of [-278,-196,-115,-34,208,289]){
    const y=k*45;
    for(let j of [-1,1]){
     const X=x+j*17;
     slab(X,y,18.8,3.4,.25,.41,0xaaa48f,0,0x597943);
     for(let m=0;m<10;m++){
      let a=(m+3*x)*2.4,u=X-8+1.72*m,v=y+.61*cos(a);
      dome(u,v,1.34,1.21,.76+.29*sin(a),[0x859a64,0x637644,0xa9955d,0x9d8247][m%4],0,.59,5,2)
     }
    }
   }
  }
  // Small stepped gardens and steel handrails to the sides of the chapel stair.
  for(let k of [-1,1]){
   const y=72+13.42*k;
   for(let j=0;j<5;j++){
    const x=37-j*2.92,z=3.18-.64*j;
    slab(x,y,.17,.17,z-.13,1.17,0x957b53);
    if(j!==4)quad([x,y,z+1],[x-2.92,y,z+.36],[x-2.92,y,z+.23],[x,y,z+.87],0xa5734b);
    slab(x,y+k*3.3,2.95,5.77,.32,z-.18,0xc3bba9,0,0x69814a);
    for(let m of [-1,1])dome(x+.61*m,y+k*(3.4+m),1.38,1.45,.84,m===1?0x88924a:0x607239,0,z+.14,6,3)
   }
  }
  // The parade formation to the north and pairs on the promenade.
  for(let i=0;i<14;i++)for(let j=0;j<12;j++){
   pedestrian(34+i*2,-59-j*1.63,.34,.99+.045*rnd());
  }
  for(let k of [-1,1])for(let j=0;j<120;j++){
   let x=-305+609*rnd(),y=k*(25+rnd()*14);
   const deck=x>=84.7&&x<=107.3&&Math.abs(y)<26?.83:.4;
   pedestrian(x,y,deck,.92+rnd()*.14,rnd()>.65);
   if(rnd()>.38)pedestrian(x+.66,y+k*.94,deck,.9+rnd()*.2,rnd()>.62)
  }

  // Park gardens along the pool leave the parade court and the chapel open.
  for(let k of [-1,1])for(let i of [0,1,2,3,6,7]){
   const x=-282+i*81;
   for(let j=0;j<27;j++){
    const u=x-24+rnd()*48,v=k*((j%2?51:70)+10*rnd());
    tree(u,v,j%3===0?.56+rnd()*.48:1.09+rnd()*.51)
   }
   for(let side of [-1,1])link(x+side*28,49*k,x+side*28,84*k,2.8,shell,.26);
   link(x-29,66*k,x+29,66*k,2.8,shell,.27);
   for(let q of [-1,1]){
    for(let j=0;j<11;j++){
     let u=x+q*22.1+(j%2?1:-1),v=k*(47.5+j*1.58);
     dome(u,v,1.47,1.75,1.23,[0x748249,0x618146,0x6e7036,0xb69866][j%4],0,.31,5,2)
    }
    slab(x+q*15,69*k,8,.8,.28,.57,0x92694c);
    slab(x+q*15,69.39*k,8,.11,.84,.61,0x97694f)
   }
  }

 }else if(id==='pittsburgh'){

  // A prism along a free 3D vector, for steelwork, ribs and rails.
  function azBeam(p,q,r,c,steps=4){
   const [x,y,z]=q.map((v,i)=>v-p[i]),d=Math.hypot(x,y,z),u=Math.atan2(y,x);
   if(d<.001)return;
   const pts=k=>Array.from({length:steps},(_,i)=>{
    let t=tau*(i+.5)/steps,a=r*cos(t),b=r*sin(t);
    return [k[0]-a*sin(u)-b*cos(u)*z/d,k[1]+a*cos(u)-b*sin(u)*z/d,k[2]+b*Math.hypot(x,y)/d];
   });
   connect(pts(p),pts(q),c);
  }
  function azWalk(points,w,col,z){
   for(let i=1;i<points.length;i++){
    link(...points[i-1],...points[i],w,col,z);
    if(i<points.length-1)disk(...points[i],w/2,w/2,z+.012,0,col,0,col,12)
   }
  }

  const alloy=0xecf0f4,metal=0xd0d8e0,slate=0x25415a,blue=0x6389a5;
  // Curved glazing with a white folded roof and an open, continuously changing oculus.
  function ribbon(x,y,rad,width,h,main=false){
   let n=main?192:88;
   function point(t,k,z=0,up=false){
    const wav=main?(12*cos(3*t-.36)+5*sin(4*t+.31)):1.6*sin(3*t);
    const r=rad+wav*.35+k*(width/2+wav*.67);
    const y0=main?7.5*cos(3*t+.15)+5.3*sin(5*t-.6):1.1*sin(t*3);
    return [x+r*cos(t),y+r*sin(t),z+(up?h+y0*(.65-.4*k)+3.5*(1-k*k):0)];
   }
   for(let i=0;i<n;i++){
    const t=tau*i/n,b=tau*(i+1)/n;
    for(let side of [-1,1]){
     const k=side*.79,base=main?5.3:3.5;
     const low=a=>point(a,k*.96,base),hi=a=>point(a,k,-2.1,true);
     const l=low(t),m=low(b),p=hi(t),q=hi(b);
     quad(l,m,q,p, i%7===0?0x698da2:blue,.75+.17*cos(6*t)+.08*cos(19*t));
     const foot=a=>point(a,k*.78,.3);
     quad(foot(t),foot(b),m,l,slate,.68);
     quad(l,m,point(b,side,base),point(t,side,base),alloy);
     quad(point(t,side,base),point(b,side,base),point(b,k*.78,.35),point(t,k*.78,.35),alloy,.88);
     const bands=main?5:3;
     for(let j=1;j<bands;j++){
      let between=(a,b)=>a.map((v,k)=>v+(b[k]-v)*j/bands);
      azBeam(between(l,p),between(m,q),.38,0xc3d1d9);
     }
     azBeam(l,p,.45,metal);
     if(main&&i%5===0)azBeam(foot(t),p,.78,alloy);
     quad(point(t,side,-1.8,true),point(b,side,-1.8,true),point(b,side,0,true),point(t,side,0,true),metal,.83);
     quad(p,q,point(b,side,-1.8,true),point(t,side,-1.8,true),alloy,.66);
    }
    for(let j=0;j<12;j++){
     const u=j/6-1,v=(j+1)/6-1;
     const panel=main&&Math.cos(4*t-1)>.907&&j>=5&&j<=6;
     quad(point(t,u,0,true),point(b,u,0,true),point(b,v,0,true),point(t,v,0,true),panel?0x445669:alloy,
      .972+.041*cos(t+1)*u-(i%8===0?.03:0));
    }

    if(main){
     // Four raised oculi bring light onto the lecture halls below the main ribbon.
     const flap=(t,u)=>{
      const v=cos(4*t-1);
      const lift=7.85*Math.max(0,(v-.666)/.334)**1.32*(1-u*u);
      const P=point(t,.08+.43*u,.3,true);
      return [P[0],P[1],P[2]+lift];
     };
     if(cos(4*t-1)>.62||cos(4*b-1)>.62){
      for(let j=0;j<12;j++){
       const u=j/6-1,v=(j+1)/6-1;
       let panel=cos(t*4-1)>.79&&Math.abs(u+.083)<.34;
       quad(flap(t,u),flap(b,u),flap(b,v),flap(t,v),panel?0x506781:0xf0f1ef);
       if(panel){
        azBeam(flap(t,u),flap(t,v),.12,0xc2d0da);
        if(j%2===0)azBeam(flap(t,u),flap(b,u),.13,0xc2d0da);
       }
      }
     }
     // The public promenade follows the raised roof and rises over each lobby.
     for(let u of [-.63,-.48]){
      azBeam(point(t,u,.27,true),point(b,u,.27,true),.22,0x8f9faf);
      azBeam(point(t,u,1.34,true),point(b,u,1.34,true),.072,0x677788);
      azBeam(point(t,u,.25,true),point(t,u,1.34,true),.087,0x657281);
     }
     quad(point(t,-.63,.17,true),point(t,-.48,.17,true),point(b,-.48,.17,true),point(b,-.63,.17,true),0xc6bfb4);
     if(i%2===1)pedestrian(...point(t,-.55,.26,true),.96,i%3);
     if(i%13===0)pedestrian(...point(t,-.51,.26,true),1.02,0);
     if(i%12===0){
      for(let j=0;j<4;j++){
       let u=t+j*(b-t)/4;
       azBeam(point(u,.79,-2.02,true),point(u,.975,-1.76,true),.22,0xffc060)
      }
     }
    }
   }
  }
  disk(0,0,238,238,.08,0,0x667f48);
  arc(0,0,211,32,.18,0,0xc8c7be);
  arc(0,0,221,5,.235,0,stone);
  ribbon(0,0,184,59,32,true);
  // The event plaza occupies the northwest lobe, with a creek and wooded terraces opposite.
  const plaza=[[-104,55],[-145,-10],[-119,-98],[-52,-138],[46,-128],[26,-52],[-12,-1]];
  for(let i=0;i<plaza.length;i++)tri([-66,-53,.29],[...plaza[i],.29],[...plaza[(i+1)%plaza.length],.29],stone,1,false);
  for(let [x,y,a] of [[-99,3,-.69],[-73,-19,-.69],[-55,-92,-1.05],[-30,-104,-1.05]]){
   for(let i=-2;i<=2;i++){
    const [X,Y]=axis(x,y,0,3.1*i,a);slab(X,Y,31,2,.34,1.3,0x425364,a,0x394755)
   }
  }
  const creek=[[-130,245],[-86,186],[-6,117],[14,57],[14,20],[49,-61],[67,-112],[121,-155]];
  azWalk(creek,14,0x8f9d67,.27);azWalk(creek,8,0x386978,.32);
  for(let i=0;i<352;i++){
   let x=rnd()*283-141,y=rnd()*280-140;
   if(Math.hypot(x,y)<141&&y>-.99*x+23&&Math.hypot(x-112,y)>32&&Math.abs(x-.37*(-y)-26)>10)tree(x,y,.82+rnd()*.73);
  }
  // Ribbed twin chapel spires, their flared bases opening onto the parade ground.
  disk(-12,-28,34,47,.2,.6,0xc5bda8);
  for(let k of [-1,1]){
   let x=-12+k*9,ht= k>0?95:79;
   for(let i=-23;i<=23;i++){
    const u=i/23, h=9+ht*Math.pow(1-Math.abs(u),3.5);
    azBeam([x+k*(17+12*Math.abs(u)), -28+42*u,.9],[x,-28+40*u,h],1.5,alloy);
    azBeam([x,-28+40*u,.8],[x,-28+40*u,h],.82,0xcccfd1);
    if(!i)azBeam([x,-28,h-1],[x,-28,h+10],.56,alloy);
   }
  }
  // Elevated shuttle from the parallel north-south spires to the residences.
  for(let k of [-1,1])azBeam([-12,-28+k*1.7,37],[310,140+k*1.7,36],1.36,metal);
  for(let f of [.23,.42,.82,.91]){
   let x=-12+322*f,y=-28+168*f;
   if(f!==.42&&f!==.91){slab(x,y,2,2,.5,36,alloy);continue}
   for(let r of [-1,1]){
    disk(x,y+r*5,5.6,3,28,5,0x354857,.48,alloy,16);slab(x,y+r*4,.8,.8,33,4,metal)
   }
  }
  disk(108,-4,29,23,.35,6,blue,-.3,metal);dome(108,-4,31,24,11,white,-.3,6);
  dome(143,-221,30,30,31,white,0,5);
  for(let j=0;j<18;j++){
   let a=j*pi/18,b=a+pi/18;
   const point=t=>[143+30.32*cos(t),-221,5+31.3*sin(t)];
   azBeam(point(a),point(b),1.37,0x576772);
  }
  disk(143,-221,33,33,.4,6,alloy);
  for(let [x,y,r] of [[277,-103,57],[-221,-201,57]]){
   disk(x,y,r+25,r+25,.17,0,pavement);
   disk(x,y,r-10,r-10,.26,0,lawn);
   ribbon(x,y,r,32,23);lawnRing(x,y,r-26,14)
  }
  // Athletics and the golf course on the left of the airport-facing site plan.
  stadium(-345,-344,.96,1.04);
  field(-411,-201,.83,.69);field(-371,-165,.83,.54);
  for(let i=0;i<7;i++){
   let x=-501+47*sin(2*i),y=-232+i*94;
   disk(x,y,31,84,.16,0,0x79944e,.58*cos(i));
   disk(x,y-19,18,25,.20,0,0x8ea955,.3);
   disk(x+16,y-25,8,5,.24,0,0xd6c99c);
   azBeam([x,y-20,.4],[x,y-20,5],.19,white)
  }
  // Solar canopy around the western parking loop.
  parking(-283,14,101,56,-.76);
  for(let i=0;i<8;i++){
   let a=i*pi/4+.043,b=a+.70;
   arc(-283,14,61,18,.4,9,blue,a,b,white);arc(-283,14,61,21,9.5,1,white,a,b);
   for(let j=0;j<5;j++)arc(-283,14,61,14,10.62,0,0x455866,a+j*.138,a+j*.138+.123);
  }
  // Faceted, glazed environmental test dome over a warm simulated regolith floor.
  const dx=-176,dy=249,rr=78;
  disk(dx,dy,rr+8,rr+8,.3,3,stone,0,0xb36a47,72);
  const geo=(i,j)=>{
   const a=(i+.5*(j%2))*tau/46,b=j*pi/28;
   return [dx+rr*cos(a)*cos(b),dy+rr*sin(a)*cos(b),3+54*sin(b)]
  };
  for(let j=0;j<14;j++)for(let i=0;i<46;i++){
   const a=geo(i,j),b=geo(i+1,j),l=geo(i+j%2,j+1),p=geo(i+j%2-1,j+1);
   const tint=cos(i*tau/46-2)>.35&&j>4?0xce9b88:0x9ec2da;
   tri(a,b,l,tint,.72+rnd()*.36);tri(a,l,p,tint,.71+rnd()*.37);
   azBeam(a,l,.42,white);azBeam(a,p,.42,white);azBeam(a,b,.38,metal);
  }
  // Green-roof student precinct.
  disk(341,170,123,102,.12,0,0x799249);
  for(let j=-2;j<=2;j++){
   let x=363-6*j*j,y=173+33*j;
   block(x,y,89-6*j*j,20,4,-.05,white,0x7e9651);
   link(290,y,x,y,5,stone,.28)
  }
  crescent(345,168,104,24,3,2.44,3.89,alloy);
  dome(280,178,22,22,16,white,0,3);
  for(let i=0;i<6;i++)block(462+(i%3)*22,202+34*Math.floor(i/3),24,12,2,1.36,stone,sage);
  parking(260,29,103,76,-.54);parking(-247,112,80,61,-.56);parking(-256,-94,73,48,.28);
  azWalk([[259,38],[220,100],[228,199],[290,277],[339,388]],12,road,.31);
  azWalk([[-402,380],[-317,337],[-240,329],[-66,330],[103,305],[290,277],[396,285],[571,247]],13,road,.33);
  azWalk([[364,-112],[364,-213],[369,-344],[358,-416]],11,road,.30);
  for(let [x,y,X,Y,n,b] of [[-410,64,-384,330,95,61],[-338,200,-287,299,71,54],[-67,245,162,213,128,68],[-79,298,245,267,130,52],[-59,-264,91,-258,85,46],[189,-268,289,-247,85,53],[-437,-81,-417,238,139,37],[389,-88,439,39,125,96],[-506,374,-136,358,109,42]])plant(x,y,X,Y,Math.floor(n*.76),b,1.35);

  // Covered connections, angled paths and curving access roads between the rings.
  for(let a of [.59,2.18,3.26,3.89,5.28,5.91]){
   let p=r=>[r*cos(a),r*sin(a)],z=10;
   link(...p(194),...p(248),13,stone,.29);
   link(...p(194),...p(248),13,white,z);
   for(let d of [-1,1])for(let r=212;r<=242;r+=9)slab(r*cos(a)-5*d*sin(a),r*sin(a)+5*d*cos(a),.86,.86,.3,z,rail)
  }
  for(let [x,y,X,Y] of [[-84,85,12,45],[-33,141,10,57],[111,51,21,52],[139,4,32,-50],[-89,-76,-136,-176],[-102,-13,-217,-34],[-58,7,-43,131]])link(x,y,X,Y,5,0xc8c5b2,.34);
  azWalk([[-502,-188],[-417,-129],[-312,-104],[-235,-101],[-208,-79],[-226,29],[-299,130],[-300,291],[-322,338]],10,road,.27);
  azWalk([[-340,-162],[-307,-230],[-253,-286],[-153,-291],[-84,-248],[-62,-221]],9,road,.29);
  azWalk([[266,47],[354,21],[377,-12],[376,-71],[362,-118]],8,road,.32);
  for(let [x,y,X,Y,n,b] of [
    [-150,-301,157,-341,160,92],[-214,-367,-114,-312,80,48],[118,-298,267,-252,114,52],
    [204,-216,282,-191,75,42],[-345,-119,-383,-49,72,28],[-448,-51,-458,343,168,60],
    [-305,173,-353,315,95,56],[384,-171,484,-3,130,57],[415,3,534,85,99,79],
    [-177,362,258,401,167,78],[-224,-408,-129,-407,49,36],[-38,-221,97,-224,38,15],
    [334,67,517,98,68,58],[189,250,203,194,41,21],[400,311,535,292,59,29]
  ])plant(x,y,X,Y,n,b,1.58);
  for(let i=1;i<6;i++){
   let x=-498+41*sin(2*i),y=-232+i*94;
   for(let q of [-1,1])plant(x+48*q,y-29,x+48*q,y+45,28,21,1.35);
  }

  function people(x,y,X,Y,n,z=.38,spread=3){
   const a=Math.atan2(Y-y,X-x);
   for(let i=0;i<n;i++){
    const f=(i+.18+.64*rnd())/n,r=(rnd()-.5)*spread;
    const u=x+f*(X-x)-r*sin(a),v=y+f*(Y-y)+r*cos(a);
    pedestrian(u,v,z,.9+rnd()*.21,i%3);
    if(rnd()<.34)pedestrian(u+.89*sin(a),v-.94*cos(a),z,.92+rnd()*.15,(i+1)%3)
   }
  }
  function seat(x,y,a){
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   for(let k of [-1,1]){
    const [X,Y]=p(k*.88,0);slab(X,Y,.14,.55,.31,.53,0x474039,a)
   }
   for(let t of [-1,0,1]){
    const [X,Y]=p(0,.22*t);slab(X,Y,2.32,.19,.81,.086,0xbf8656,a)
   }
   const [X,Y]=p(0,-.28);slab(X,Y,2.3,.10,.90,.39,0xbe8154,a);
  }
  function bollard(x,y,h=1.24){
   slab(x,y,.2,.2,.25,h,0x534b43);slab(x,y,.205,.205,h+.24,.14,0xf7d185);slab(x,y,.23,.23,h+.38,.07,0x4a4a46)
  }
  function drift(x,y,w,d,n,arid=false){
   for(let i=0;i<n;i++){
    const a=rnd()*tau,v=Math.sqrt(rnd()),X=x+w*v*cos(a),Y=y+d*v*sin(a),s=.42+1.8*rnd();
    const c=arid?[0x8a924d,0x91965d,0xa08d68,0x85664e]:[0x475835,0x607943,0x6c8048,0x858b5c];
    dome(X,Y,s,s*.78,s*(.38+rnd()*.52),c[i%4],a,.15,6,2);
    if(i%8===0)tree(X,Y,.28+rnd()*.45)
   }
  }
  // A translucent-looking shelter with fins, shade slats and narrow tube supports.
  function shelter(x,y,w,d,a=0){
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   for(let j of [-1,1])for(let k of [-1,1]){
    const A=p(j*(w/2-1),k*(d/2-.5),.31),B=p(j*(w/2-.32),k*(d/2-.5),4.45);
    azBeam(A,B,.18,0x796447);
   }
   for(let k of [-1,1]){
    const [X,Y]=p(0,k*(d/2-.5));slab(X,Y,w,.27,4.19,.29,0x6a5849,a)
   }
   const n=Math.floor(w/.78);
   for(let i=0;i<n;i++){
    const [X,Y]=p((i-(n-1)/2)*w/n,0);slab(X,Y,.41,d,4.48,.19,0xb9936d,a)
   }
  }

  // A stepped public forecourt and folded white entry canopies.
  for(let a of [1.23,2.82,-1.98,-.42]){
   const p=(u,v,z)=>axis(0,0,202+v,u,a,z);
   for(let j=0;j<7;j++){
    let A=p(0,31-j*2);slab(A[0],A[1],2.4,52-1.45*j,.24,.16*(j+1),0xded5c7,a);
   }
   for(let k of [-1,1]){
    const upper=(u,v)=>p(k*(1+23*u),3+27*v,4+13*Math.pow(1-u,2)+4*v+5*sin(pi*u));
    for(let j=0;j<18;j++){
     let u=j/18,v=(j+1)/18;
     quad(upper(u,0),upper(v,0),upper(v,1),upper(u,1),0xf2f2ee);
     azBeam(upper(u,1),upper(v,1),.38,0xe8e6de);
     if(j>15)azBeam(upper(v,1),p(k*(22+2*v),29,.35),.38,0xc2b9ac)
    }
    for(let j=0;j<4;j++){
     let q=p(k*(7+j*3),35);bollard(q[0],q[1]);
    }
   }
   let A=p(-16,34),B=p(16,34);people(A[0],A[1],B[0],B[1],8,.34,3);
  }
  // Forest breaks, informal planting and the central lawn's event path.
  for(let a of [.18,.73,1.26,1.93,2.55,3.31,3.99,4.67,5.47]){
   const x=139*cos(a),y=139*sin(a);
   if(x+1.35*y<0)continue;
   drift(x,y,14,9,13);seat(x*.93,y*.93,a+pi/2);
  }
  people(-100,-47,-141,-23,10);people(-65,-109,-43,-128,7);
  people(-112,36,-82,19,14);people(292,177,293,232,7);
  for(let i=0;i<9;i++){
   let a=.38+i*.083;
   if(i%2===0)seat(-110+6*i,-63,-.54);
   bollard(-91+6*i,-60+3*i,1.58);
  }
  // An illuminated collar, supports and segmented perimeter glass at the proving grounds.
  arc(dx,dy,80,1.2,3.5,.58,0x93d4fc);
  for(let j=0;j<48;j++){
   const t=tau*j/48;slab(dx+81*cos(t),dy+81*sin(t),3,.52,1,3.8,0xb7c3cd,t)
  }
  for(let [x,y,w,d] of [[-313,-169,27,24],[136,-299,68,30],[-396,205,44,85],[144,352,155,22],[448,258,58,13],[21,256,90,20]])drift(x,y,w,d,34);

  // Terraced arrival amphitheatre within the main ring, oriented to the chapel.
  for(let j=0;j<7;j++){
   let r=57+j*3;
   arc(-11,-25,r,2.8,.35,(j+1)*.35,0xc6b9a8,2.92,3.51,0xe3d9cb);
   if(j%2===1)arc(-11,-25,r-1.3,.22,.45+j*.35,.08,0xffc060,2.92,3.51)
  }
  for(let j=0;j<35;j++){
   let a=2.93+rnd()*.55,k=Math.floor(rnd()*7),r=57+k*3;
   pedestrian(-11+r*cos(a),-25+r*sin(a),.70+k*.35,.9+rnd()*.17,j%3)
  }
  for(let [x,y,w,d] of [[-304,158,16,21],[-190,349,65,21],[244,-261,51,49],[400,52,42,32],[172,271,19,41],[-99,-343,62,35]])drift(x,y,w,d,36);

 }else if(id==='springs'){
  // AECOM phase III. The lawn, streets and pedestrian paths use separate radii.
  const grass=0x82994f, walk=0xd9cdb1, curb=0xb3afa1, asphalt=0x676a68, copper=0xc48654;
  const pt=(a,r)=>[r*cos(a),r*sin(a)];
  const hub=-.355;
  const ray=(a,s,e,w,c,z)=>link(...pt(a,s),...pt(a,e),w,c,z);
  disk(0,0,418,418,.08,0,0x849854,0,grass,112);
  for(const r of [105,201,298,396]){
   arc(0,0,r,r===105?12:19,.21,0,walk);
   if(r!==105){
    arc(0,0,r,11,.26,0,asphalt);
    for(let k=0;k<92;k++)arc(0,0,r,.56,.31,0,curb,k*tau/92,(k+.47)*tau/92)
   }
  }
  for(let i=0;i<10;i++){
   const a=hub+i*pi/5,t=a+pi/10;
   ray(a,104,400,17,walk,.235);
   if(i%2===0||i===3||i===9){
    ray(a,195,401,10,asphalt,.275);
    ray(a,208,386,.6,curb,.32)
   }
   ray(a,17,106,4.1,walk,.245);
   for(let r of [121,187,216,282,314,381,411]){
    const count=Math.floor((r*pi/5-21)/15);
    for(let j=0;j<count;j++){
     const b=a+.315+(.315-12/r)*(2*(j+.5)/count-1);
     if(r>300&&sin(b)<-.88)continue;
     if(rnd()<.87)tree(...pt(b,r),.82+rnd()*.4)
    }
   }
   // Buildings face the quad, with breaks at each radial walk.
   const face=i<4?0xd6ac7d:0xe5dfd0;
   if(![5,8].includes(i)){
    let start=a+.083,end=a+.542;
    crescent(0,0,139,23,3+(i%2),start,end,face);
    arc(0,0,139,18,4.4*(3+i%2)+2.53,0,i%3===0?0x83944d:0x9eabb0,start+.013,end-.013);
    for(let b=start+.023;b<end;b+=.045){
     let p=pt(b,126.94);slab(...p,.68,1.6,.28,3.85*(3+i%2)+2,rail,b+pi/2)
    }
    link(...pt(t,147),...pt(t,199),5,walk,.23);
    for(let j of [-1,1]){
     let b=t+j*.143;
     block(...pt(b,168),30,17,2+(i+j+1)%2,b+pi/2,face,0x909a68)
    }
   }else{
    disk(...pt(t,150),37,37,.2,0,walk);
    disk(...pt(t,150),19,19,.245,0,grass);
    lawnRing(...pt(t,150),24,11);
    for(let j of [-1,1])block(...pt(t+j*.18,169),28,16,3,t+pi/2,face)
   }
   for(let r of [249,347]){
    if(r===347&&(i===7||i===8)) continue;

    ray(t,r-45,r+45,4,walk,.19);
    for(let j of [-1,1]){
     let b=t+j*.145, w=r===347?67:45;
     let [x,y]=pt(b,r), rot=b+pi/2;
     let residential=i===1||i===2||i===6;
     if((r===347&&((i===0&&j===1)||(i===3&&j===-1)||(i===5&&j===-1)||(i===4&&j===1)))||(r===249&&i===5&&j===1)){
      parking(x,y,w+8,56,rot);
      link(...pt(b,r-40),...pt(b,r+40),7,asphalt,.29);continue
     }
     let stories=residential?4:2+(i+j+2)%2;
     let skin=residential?copper:0xe9dfcc,roof=residential||i%2===0?0x82964e:0xaeb9bc;
     let dir=(i+j+(r===347?1:0))%2===0?1:-1;
     flat(x,y,w+6,57,0x91a563,rot,.12);
     const place=(u,v)=>axis(x,y,u,v,rot).slice(0,2);
     block(...place(0,dir*16),w,19,stories,rot,skin,roof);
     block(...place(j*(w/2-10),-dir*10),30,20,stories,rot+pi/2,skin,roof);
     if(w===67&&(residential||i===0))block(...place(-j*23,-dir*10),30,18,stories-1,rot+pi/2,skin,roof);
     link(...place(-j*4,dir*9),...place(-j*4,-dir*46),4,walk,.23);
     tree(...place(j*7,-dir*9),1.13);
     tree(...place(-j*13,-dir*21),.95);
    }
   }
  }
  disk(0,0,17,17,.26,0,0x9aaf68);
  arc(0,0,17,4,.29,0,walk);arc(0,0,79,2.7,.26,0,walk);
  for(let i=0;i<10;i++){
   let t=hub+(i+.5)*pi/5;
   for(let j=0;j<11;j++){
    const a=t+(rnd()-.5)*.34,r=40+rnd()*52;
    tree(...pt(a,r),1.05+.65*rnd())
   }
   disk(...pt(t,72),4,4,.14,0,walk)
  }
  for(let j=-1;j<=1;j++){
   const [x,y]=pt(hub+pi+j*.061,94);
   slab(x,y,.6,.6,.2,23,white);
   quad([x,y,23],[x+7,y+.8,22],[x+7,y+.8,18],[x,y,19],j===0?0xb34838:0x406482)
  }
  // Stone steps, walk lights, entry porches and the lawn's planted edge.
  for(let i=0;i<10;i++){
   const a=hub+i*pi/5,t=a+pi/10;
   for(let k of [-1,1]){
    let p=pt(a+k*.052,93);
    slab(...p,.23,.23,.2,4.1,0x4c5559);
    slab(...p,.95,.63,4.3,.21,0xf7d185,t);
    let bench=pt(t+k*.098,85);
    for(let j of [-1,1]){
     let b=axis(...bench,0,1.3*j,t);
     slab(b[0],b[1],.82,.31,.19,.47,dark,t)
    }
    slab(...bench,.95,3.8,.66,.17,0xa68157,t);
    const b=t+k*.123;
    for(let j=0;j<9;j++){
     const phi=b+rnd()*.096;
     tree(...pt(phi,27+10*rnd()),.31+rnd()*.3)
    }
   }
   for(let r of [104,201,298]){
    if(r>110)for(let k of [-1,1])for(let u=-3;u<=3;u++){
     let [x,y]=axis(...pt(a,r),u*1.25,k*13,a);
     flat(x,y,.54,4.5,0xe6dfca,a,.359)
    }
    for(let j=0;j<6;j++)pedestrian(...pt(a+rnd()*.014,r-12-rnd()*55),.27,.92+rnd()*.13,j%2)
   }
   if(i===5||i===8)continue;
   const H=4.4*(3+i%2)+2.53;
   let c=pt(t,123);
   slab(...c,11,6.8,4.04,.62,0xe7ddce,t+pi/2);
   for(let k of [-1,1]){
    let col=axis(...c,-2.45,k*4.47,t);
    slab(col[0],col[1],.39,.38,.17,3.94,0xb7bab3,t)
   }
   for(let k=0;k<3;k++)slab(...pt(t,117+k*1.1),11-k,1.2,.11,.15+k*.13,walk,t+pi/2);
   ray(t,105,119,7,walk,.23);
   for(let j of [-1,1]){
    const w=t+j*.119;
    slab(...pt(w,142),12,4,H,.43,0x88949c,w+pi/2);
    for(let k of [-1,0,1])slab(...pt(w+k*.026,142),3.41,3.48,H+.43,.12,0x344f65,w+pi/2);
    slab(...pt(w,131),8.7,3.4,H,.69,0xc0c5c2,w+pi/2);
    for(let k=0;k<7;k++)flat(...pt(w+(k-3)*.008,131),.35,2.6,0x7c888d,w+pi/2,H+.724)
   }
  }
  for(let i=0;i<4;i++){
   let a=hub+i*pi*.5+.32;
   arc(0,0,15,1.8,.18,.42,0xc9beab,a,a+.885)
  }
  for(let i=0;i<46;i++)pedestrian(...pt(i*.678,7+8*rnd()),.28,1,i%2);
  for(let i=0;i<250;i++){
   const a=rnd()*tau;
   if(sin(a)<-.69||sin(a)>.87||Math.abs(sin(a+.355))<.09)continue;
   const r=413+rnd()*13;
   disk(...pt(a,r),6+rnd()*9,3+rnd()*5,.088,0,0x7b8850,a+pi/2,0x7b8850,10);
   tree(...pt(a,r+5),.34+.58*rnd())
  }
  for(let [x,y,u,v] of [[-56,-714,268,-618],[-130,-413,-56,-704],[270,-601,229,-492]]){
   link(x,y,u,v,4,walk,.26);
   for(let j=0;j<42;j++){
    const t=rnd(),a=x+(u-x)*t+(rnd()-.5)*26,b=y+(v-y)*t+(rnd()-.5)*23;
    disk(a,b,8,6,.14+.008*rnd(),0,0x799052,.33,0x799052,9);tree(a,b,.77)
   }
  }
  // Northern sports district and the Sand Creek tree corridor.
  const a=.292;
  flat(66,-505,312,351,grass,a,.131);
  for(let j=0;j<2;j++)for(let k of [-1,1]){
   const [x,y]=axis(66,-528,72*k,j*109-54,a);
   flat(x,y,132,88,0xbcbb93,a,.29);
   field(x,y,a+pi/2,1.12)
  }
  for(let k of [-1,1]){
   const [x,y]=axis(66,-528,151*k,0,a);
   flat(x,y,8,251,walk,a,.25);
   for(let j=0;j<13;j++){
    let p=axis(66,-528,161*k,20*j-119,a);tree(p[0],p[1])
   }
  }
  block(126,-340,84,27,2,.45,stone,0x7b9158);
  for(let j of [-1,1]){
   flat(60+j*13,-343,21,35,0x426f62,.05,.29);
   flat(60+j*13,-343,20,.8,white,.05,.34)
  }
  let [fx,fy]=pt(hub+7.55*pi/5,339);
  block(fx,fy,99,54,2,.15,stone,0xe9edef);
  for(let j=-3;j<=3;j++){
   let [x,y]=axis(fx,fy,j*12,0,.15);flat(x,y,2,50,rail,.15,11.25)
  }
  for(let [x,y,X,Y,w] of [[282,-279,374,-343,16],[374,-343,722,-876,16],[-368,150,-564,223,13],[25,395,55,550,11]]){
   link(x,y,X,Y,w+8,walk,.27);link(x,y,X,Y,w,asphalt,.3);link(x,y,X,Y,.65,curb,.34)
  }
  const [rx,ry]=pt(hub+pi,396);
  disk(rx,ry,29,29,.35,0,walk);disk(rx,ry,25,25,.37,0,asphalt);
  disk(rx,ry,14,14,.39,0,grass);lawnRing(rx,ry,9,5);
  for(let [x,y,X,Y] of [[-445,78,-414,-173],[-414,-173,-270,-377],[-270,-377,-137,-624],[-137,-624,47,-840]]){
   link(x,y,X,Y,11,0x506d63,.12);
   plant(x,y,X,Y,76,47,1.32)
  }
 }else if(id==='mesa'){

  // A prism along a free 3D vector, for steelwork, ribs and rails.
  function azBeam(p,q,r,c,steps=4){
   const [x,y,z]=q.map((v,i)=>v-p[i]),d=Math.hypot(x,y,z),u=Math.atan2(y,x);
   if(d<.001)return;
   const pts=k=>Array.from({length:steps},(_,i)=>{
    let t=tau*(i+.5)/steps,a=r*cos(t),b=r*sin(t);
    return [k[0]-a*sin(u)-b*cos(u)*z/d,k[1]+a*cos(u)-b*sin(u)*z/d,k[2]+b*Math.hypot(x,y)/d];
   });
   connect(pts(p),pts(q),c);
  }
  function azWalk(points,w,col,z){
   for(let i=1;i<points.length;i++){
    link(...points[i-1],...points[i],w,col,z);
    if(i<points.length-1)disk(...points[i],w/2,w/2,z+.012,0,col,0,col,12)
   }
  }

  const pearl=0xf7f4f0,hull=0xd8ddeb,shadeBlue=0x64889d,bronze=0xb17658,soil=0xbea27f,walk=0xe6d5bc;
  // The site is laid out from the wide campus rendering, looking toward the airport.

  const paved=[[-528,375],[-528,-331],[-435,-382],[-161,-382],[70,-326],[281,-147],[490,6],[513,360],[413,384],[-528,375]];
  for(let i=1;i<paved.length;i++)tri([0,0,.125],[...paved[i-1],.125],[...paved[i],.125],soil,1,false);
  azWalk(paved,17,road,.215);
  for(let p of [
   [[-518,-55],[-399,9],[-227,2],[-130,9],[29,88],[168,125],[285,105],[500,133]],
   [[-512,246],[-369,232],[-169,209],[-53,211],[93,236],[248,229],[480,241]],
   [[-378,370],[-341,271],[-317,182],[-322,83],[-301,-36],[-280,-177],[-271,-367]],
   [[-213,380],[-231,255],[-190,175],[-198,83],[-228,1],[-263,-92],[-260,-185]],
   [[-171,-380],[-67,-285],[-113,-155],[-117,-71],[-129,9],[-122,88],[-90,186],[-88,213]],
   [[-80,-277],[57,-271],[169,-176],[185,-49],[167,125],[176,217],[210,378]],
   [[-385,-348],[-393,-208],[-327,-104],[-231,3],[-159,83],[-60,119],[112,114],[275,98],[429,21]]
  ]){
   azWalk(p,18,walk,.249);
   azWalk(p,10,0x9b8874,.275);
  }
  // Tapered, asymmetric white shells wrap the glass on all four sides.
  function foil(x,y,w,d,h,a,sweep=.33,sign=1,atrium=false){
   const n=36;
   function at(j,v,mode){
    let t=j/n,u=t*2-1,q=sin(pi*t);
    let width=.45+.52*q+sweep*u,center=sign*sweep*(1-q)*d*.54;
    let roof=h*(.65+.37*q+.13*u+.095*sign*v);
    let k=mode===0?.89:mode===1?.93:1;
    return axis(x,y,w*.5*u*k,center+d*.49*v*width*k,a,mode===0?.4:roof-(mode===1?3.1:0)-1.4*v*v);
   }
   for(let j=0;j<n;j++){
    for(let side of [-1,1]){
     let l=at(j,side,0),m=at(j+1,side,0),p=at(j,side,1),q=at(j+1,side,1);
     quad(l,m,q,p,shadeBlue,.72+.22*cos(6*pi*j/n)+.05*cos(j*4));
     azBeam(l,p,.49,j%4===0?pearl:0x344f60);
     for(let k of [.33,.67]){
      const mix=(A,B)=>A.map((v,i)=>v*(1-k)+B[i]*k);
      azBeam(mix(l,p),mix(m,q),.56,0xcfbfa3)
     }
     let o=at(j,side,2),r=at(j+1,side,2);
     quad(p,q,r,o,hull,.75+.16*side);
     azBeam(o,r,.45,pearl);
     // Continuous recessed bronze soffit and conducting line along projecting eaves.
     const led=(a,b)=>a.map((v,i)=>v*.72+b[i]*.28);
     if(side===1&&w>90)azBeam(led(p,o),led(q,r),.115,0xf7d185);
     if(j%6===2&&w>90)azBeam(p,at(j,side*.81,2),.21,0xbbab94);
    }
    for(let k=0;k<8;k++){
     let u=-1+k*.25,v=u+.25,bay=atrium&&k>=3&&k<5&&j>4&&j<26;
     quad(at(j,u,2),at(j+1,u,2),at(j+1,v,2),at(j,v,2),bay?0x83a0af:pearl,.925+.064*sin(j*pi/n)+.047*u);
     if(bay)azBeam(at(j,u,2),at(j,v,2),.31,metalColor)
    }
   }
   for(let j of [0,n])for(let k=0;k<8;k++){
    let u=-1+k*.25,v=u+.25;
    quad(at(j,u,0),at(j,v,0),at(j,v,1),at(j,u,1),shadeBlue,.8);
    quad(at(j,u,1),at(j,v,1),at(j,v,2),at(j,u,2),hull,.84);
   }
  }
  const metalColor=0xdee4e6;
  for(let params of [
   [-184,-277,114,44,15,.47,.24,1],[-191,-211,116,43,17,.45,.24,1],[-198,-145,115,43,17,.44,.23,1],
   [25,-237,133,44,16,.07,.24,1],[29,-178,131,44,18,.11,.23,1],[36,-123,130,44,18,.11,.26,1],
   [-74,-103,96,37,21,1.09,.31,-1,true],[-184,-59,104,56,24,-.19,.32,1,true],
   [-76,56,96,54,26,-.47,.35,-1,true],[-256,88,86,49,22,-.32,.38,-1],
   [-250,161,104,48,19,.33,.35,1],[-437,283,123,54,22,-.06,.36,-1],[-333,293,129,58,20,-1.22,.15,1],
   [-443,344,111,43,21,.14,.38,-1],[-231,323,124,60,22,-.31,.35,1,true],[-78,335,105,47,16,.22,.26,-1],
   [59,137,154,53,23,.035,.22,1,true],[70,199,145,48,19,.04,.23,-1],
   [272,0,97,50,18,.22,.29,1],[379,56,103,51,18,.54,.23,1],
  ])foil(...params);
  // The central venue has a cushion roof with a rounded rectangle skylight.
  {
   const x=54,y=-23,n=88;
   const sp=(w,p=.608)=>Math.sign(w)*Math.pow(Math.abs(w),p);
   const skin=(j,k,z)=>{let t=j/n*tau;return [x+95*sp(cos(t))*k,y+62*sp(sin(t))*k,z]};
   for(let j=0;j<n;j++){
    let a=skin(j,.93,.6),b=skin(j+1,.93,.6),p=skin(j,1,21),q=skin(j+1,1,21);
    quad(a,b,q,p,0x7f7566,.81+.13*cos(2*j));
    azBeam(a,p,j%3===0?1.6:.57,j%3===0?0xe4d7ba:0x5b5449);
    for(let k=0;k<8;k++){
     let r=1-.09*k,s=r-.09,h=r=>22+10*(1-r*r);
     quad(skin(j,r,h(r)),skin(j+1,r,h(r)),skin(j+1,s,h(s)),skin(j,s,h(s)),0xfff3db,.95+.042*cos(j*.7)+.035*cos(k*pi));
     if(j%3===0)azBeam(skin(j,r,h(r)),skin(j,s,h(s)),.26,rail);
    }
    quad(p,q,skin(j+1,1,22),skin(j,1,22),white);
    quad(skin(j,.28,31.2),skin(j+1,.28,31.2),skin(j+1,.27,26),skin(j,.27,26),bronze);
   }
   slab(x,y,56,36,.8,25.2,0x3e5666,0,0x577485);
  }
  // Copper composite pods with recessed glazed seams.
  function pod(x,y,w,d,h,a,m=0xb5795d){
   let n=44,f=(s,j,k=1)=>axis(x,y,k*w*cos(s)*cos(j*tau/n),k*d*cos(s)*sin(j*tau/n),a,1+k*h*sin(s));
   for(let i=0;i<13;i++)for(let j=0;j<n;j++){
    let u=i*pi/26,v=(i+1)*pi/26;
    let valley=Math.abs(cos((j+.5)*tau/n))<.235;
    const tone=valley?0x6696ab:m;
    const bright=.72+.27*sin(u)-.18*cos(u)*sin(j*tau/n+a)-.16*cos(u)*cos(j*tau/n+a);
    quad(f(u,j),f(u,j+1),f(v,j+1),f(v,j),tone,bright);
    if(valley||i%2===0)azBeam(f(u,j),f(u,j+1),valley?.63:.18,valley?0xbecbd0:0xd4ae91)
   }
   disk(x,y,w,d,.1,1,m,a);
   for(let k of [-1,1]){
    let p=(u,t)=>axis(x,y,u*w,t*d,a);
    const [u,v]=p(0,k*.99);
    const [e,f]=p(0,k*1.13);
    slab(u,v,.45*w,4,.46,6.85,shadeBlue,a);
    for(let j=-4;j<=4;j++){let P=axis(u,v,j*w*.054,2.08,a);slab(P[0],P[1],.21,.27,.45,6.7,bronze,a)}
    slab(e,f,.51*w,8,6.7,.65,bronze,a,hull);
    for(let j of [-1,1]){let P=axis(e,f,j*w*.215,2.45*k,a);slab(P[0],P[1],.28,.28,.27,6.8,bronze,a)}
    flat(e,f,.51*w,13,walk,a,.31);
   }
  }
  pod(-430,3,56,38,37,.43);
  pod(-122,264,45,33,28,-.8,0xd3ac90);
  pod(67,312,78,54,41,.47,0xd3a28a);
  pod(367,177,67,46,34,.7,0xd8b598);
  // The splayed base pinches into an observation shaft below its raised crown.
  const X=-229,Y=6;
  disk(X,Y,42,38,.327,0,walk);
  const levels=[[0,26],[5,21],[13,14],[30,9.5],[58,7.5],[83,8.7],[93,11.2],[99,14],[106,14.4],[109,13],[110,9]];
  const wall=(t,z,r)=>[X+11*Math.sin(z/92*pi*.52)+r*cos(t),Y+r*sin(t),z];
  for(let i=1;i<levels.length;i++){
   let [h,r]=levels[i-1],[H,R]=levels[i];
   for(let j=0;j<48;j++){
    const a=j*tau/48,b=a+tau/48;
    let glazed=Math.cos(3*a)>0||i===8;
    quad(wall(a,h,r),wall(b,h,r),wall(b,H,R),wall(a,H,R),glazed?0x57748a:pearl,.88-.15*cos(a)-.1*sin(a));
    if(j%8===0||i===8)azBeam(wall(a,h,r),wall(a,H,R),.57,white);
    if(glazed)for(let z=h+4;z<H;z+=4)azBeam(wall(a,z,r+(R-r)*(z-h)/(H-h)),wall(b,z,r+(R-r)*(z-h)/(H-h)),.31,stone);
   }
  }
  disk(X+10.2,Y,9.2,9.2,109.4,.8,metalColor);
  for(let j=0;j<3;j++)azBeam(wall(j*tau/3,109,12),wall(j*tau/3,117,14),.74,white);

  // Inspection deck, recessed façade lights, and inclined structural blades.
  for(let j=0;j<3;j++){
   const a=j*tau/3+.42;
   for(let k of [-1,1]){
    let t=a+.22*k;
    for(let i=1;i<levels.length-1;i++){
     const [h,r]=levels[i-1],[z,R]=levels[i];
     azBeam(wall(t,h,r+.14),wall(t,z,R+.14),.36,0xd6c2a8);
     if(j===0&&i<7)azBeam(wall(t+.04,h,r+.13),wall(t+.04,z,R+.13),.11,0x93d4fc);
    }
   }
  }
  for(let j=0;j<48;j++){
   let t=j*tau/48,b=(j+1)*tau/48;
   azBeam(wall(t,105.6,14.48),wall(b,105.6,14.48),.22,0xf7d185);
   azBeam(wall(t,99,14.19),wall(b,99,14.19),.24,pearl);
  }
  arc(X,Y,29,5.6,.35,0,0xae927b);
  arc(X,Y,31.9,.52,.37,.3,0xe3c9a5);
  for(let t=0;t<tau;t+=pi/13){
   bollard(X+33*cos(t),Y+33*sin(t),.99);
   if(sin(4*t)>.44)seat(X+36*cos(t),Y+36*sin(t),t-pi/2);
  }
  // The two staggered residence rows point at the tower.
  for(let i=0;i<9;i++){
   let x=-482+i*16.3;
   block(x,-168+i*13,65,15,3,-.85,pearl,0xe3e3dc);
   block(x,80+i*13,64,14,3,-.83,pearl,0xe3e3dc)
  }
  for(let j=0;j<2;j++)for(let k=0;k<2;k++)block(286+138*j,274+62*k,117,42,2,.04,pearl,0xe0e2e0);
  for(let q of [[-456,-293,102,74],[-333,-304,67,85],[221,50,80,57],[225,164,64,80]])parking(...q);
  // Low desert canopies concentrated along the pedestrian spines.
  for(let [x,y,X,Y,n,b] of [
    [-490,-54,-318,-38,60,19],[-472,46,-327,31,67,24],[-309,-262,-309,156,104,35],
    [-280,43,-138,39,46,20],[-173,60,-157,192,68,34],[-152,197,151,235,82,25],
    [-80,104,-60,199,35,28],[-318,235,-56,214,64,24],[173,-109,182,340,119,23],
    [261,118,282,244,69,28],[389,105,478,117,44,24],[-107,-314,-98,-128,56,24],
    [-523,-275,-521,228,111,17],[-36,373,470,371,91,19],[99,-265,246,-137,86,23],[202,-97,275,-56,33,35],[324,0,416,56,35,12],[144,241,361,245,47,9],[469,31,479,267,57,19]
  ])plant(x,y,X,Y,n,b,1.13);

  // Canopy islands, paths, and recessed terraces between the pavilions.
  for(let [x,y,X,Y] of [
    [-274,-350,-250,-43],[-509,-238,-300,-238],[-349,-307,-349,-145],[-483,-49,-351,52],
    [-334,204,-487,252],[-300,-197,-112,-267],[-276,-142,-124,-173],
    [-109,-307,31,-292],[-26,-282,148,-261],[127,-192,121,-105],[156,-87,319,46],
    [-113,-31,-40,22],[-42,65,115,85],[181,50,400,92],[265,224,504,239],
    [331,119,222,218],[-331,270,-211,256],[-168,235,-64,222],[-38,260,110,250]
  ]){
   const a=Math.atan2(Y-y,X-x);
   link(x,y,X,Y,10,walk,.245);
   for(let j=0;j<2;j++)plant(x+sin(a)*13*(j?1:-1),y-cos(a)*13*(j?1:-1),X+sin(a)*13*(j?1:-1),Y-cos(a)*13*(j?1:-1),Math.round(Math.hypot(X-x,Y-y)/9),14,1.18)
  }
  for(let [x,y,w,d] of [[-443,182,44,33],[-341,-148,31,42],[-174,132,35,46],[20,83,40,23],[250,-44,44,14],[261,175,23,39],[-31,288,23,35],[356,306,12,42]]){
   disk(x,y,w,d,.177,0,0x9d9962);
   for(let j=0;j<29;j++){
    let a=rnd()*tau,s=Math.sqrt(rnd());
    tree(x+w*s*cos(a),y+d*s*sin(a),.65+rnd()*.77)
   }
  }

  function people(x,y,X,Y,n,z=.38,spread=3){
   const a=Math.atan2(Y-y,X-x);
   for(let i=0;i<n;i++){
    const f=(i+.18+.64*rnd())/n,r=(rnd()-.5)*spread;
    const u=x+f*(X-x)-r*sin(a),v=y+f*(Y-y)+r*cos(a);
    pedestrian(u,v,z,.9+rnd()*.21,i%3);
    if(rnd()<.34)pedestrian(u+.89*sin(a),v-.94*cos(a),z,.92+rnd()*.15,(i+1)%3)
   }
  }
  function seat(x,y,a){
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   for(let k of [-1,1]){
    const [X,Y]=p(k*.88,0);slab(X,Y,.14,.55,.31,.53,0x474039,a)
   }
   for(let t of [-1,0,1]){
    const [X,Y]=p(0,.22*t);slab(X,Y,2.32,.19,.81,.086,0xbf8656,a)
   }
   const [X,Y]=p(0,-.28);slab(X,Y,2.3,.10,.90,.39,0xbe8154,a);
  }
  function bollard(x,y,h=1.24){
   slab(x,y,.2,.2,.25,h,0x534b43);slab(x,y,.205,.205,h+.24,.14,0xf7d185);slab(x,y,.23,.23,h+.38,.07,0x4a4a46)
  }
  function drift(x,y,w,d,n,arid=false){
   for(let i=0;i<n;i++){
    const a=rnd()*tau,v=Math.sqrt(rnd()),X=x+w*v*cos(a),Y=y+d*v*sin(a),s=.42+1.8*rnd();
    const c=arid?[0x8a924d,0x91965d,0xa08d68,0x85664e]:[0x475835,0x607943,0x6c8048,0x858b5c];
    dome(X,Y,s,s*.78,s*(.38+rnd()*.52),c[i%4],a,.15,6,2);
    if(i%8===0)tree(X,Y,.28+rnd()*.45)
   }
  }
  // A translucent-looking shelter with fins, shade slats and narrow tube supports.
  function shelter(x,y,w,d,a=0){
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   for(let j of [-1,1])for(let k of [-1,1]){
    const A=p(j*(w/2-1),k*(d/2-.5),.31),B=p(j*(w/2-.32),k*(d/2-.5),4.45);
    azBeam(A,B,.18,0x796447);
   }
   for(let k of [-1,1]){
    const [X,Y]=p(0,k*(d/2-.5));slab(X,Y,w,.27,4.19,.29,0x6a5849,a)
   }
   const n=Math.floor(w/.78);
   for(let i=0;i<n;i++){
    const [X,Y]=p((i-(n-1)/2)*w/n,0);slab(X,Y,.41,d,4.48,.19,0xb9936d,a)
   }
  }

  // Tower plaza. Three tensile shade structures lift the inner corners toward the crown.
  for(let a of [-2.68,-.13,.99]){
   const t=(v,s,z)=>axis(X,Y,39+s*16,v,a,z);
   const cloth=(u,v)=>t(u*(9+v*5),v,5.3+3.8*u*u+5*(1-v)+1.5*u*(v-.5));
   for(let i=0;i<16;i++)for(let j=0;j<6;j++){
    let u=i/8-1,v=j/6;
    quad(cloth(u,v),cloth(u+.125,v),cloth(u+.125,v+1/6),cloth(u,v+1/6),0xe9dcc3);
   }
   for(let k of [-1,1])for(let j of [0,1])azBeam(cloth(k,j),t(k*(11+5*j),j,.35),.19,bronze);
   for(let k of [-1,1]){
    const [x,y]=t(6*k,.5);seat(x,y,a+.6);
   }
  }
  // Modular drop-off stops and waiting areas with shallow cantilevers.
  for(let [x,y,a] of [[-59,-19,1.48],[37,62,0],[-136,19,1.16],[-290,13,1.54],[145,271,.18]]){
   flat(x,y,23,10,walk,a,.34);shelter(x,y,17,6.8,a);
   for(let k of [-1,1]){
    let [X,Y]=axis(x,y,4*k,0,a);seat(X,Y,a);
    let [m,n]=axis(x,y,10*k,2,a);
    bollard(m,n,2.88)
   }
  }
  for(let [x,y,u,v,n] of [[-290,5,-258,4,15],[-194,5,-147,9,15],[-172,83,-113,110,17],[7,98,122,104,14],[161,-65,163,98,19],[-339,198,-349,233,9],[-73,216,83,233,18],[188,135,250,119,11],[-510,-46,-413,-15,13],[-137,164,-145,192,6]]){
   people(x,y,u,v,n,.32,4.8)
  }
  for(let j=0;j<95;j++){
   let t=rnd()*tau,r=27+4*rnd();
   pedestrian(X+r*cos(t),Y+r*sin(t),.36,.86+.31*rnd(),j%5===1)
  }
  // Scattered agaves, sand beds and native low shrubs along walkways.
  const agave=(x,y,r)=>{
   for(let i=0;i<13;i++){
    const a=i*2.4,s=r*(.31+.75*rnd()),h=r*(1.4-i*.07),p=(u,v,z)=>axis(x,y,u,v,a,z);
    const left=p(s*.4,-s*.24,.36+h*.72),right=p(s*.4,s*.24,.36+h*.72);
    tri(p(0,0,.35),left,right,0x6b824d);
    tri(left,right,p(s,0,h+.4),i%2?0x7c8c69:0x668076);
   }
  };
  for(let [x,y,w,d] of [[-172,106,19,36],[-147,153,23,30],[-329,53,22,17],[-355,167,23,28],[-361,-162,23,23],[-439,196,43,27],[204,-64,57,25],[252,161,26,28],[299,202,17,25],[152,284,16,45],[-79,128,29,35],[42,80,69,12],[118,-134,22,37],[245,-63,25,20],[467,51,13,45],[-299,-231,19,57],[-238,-330,24,23]]){
   drift(x,y,w,d,24,true);
   for(let j=0;j<8;j++)agave(x+(rnd()-.5)*w*2,y+(rnd()-.5)*d*2,.96+rnd()*.87);
  }
  // The airport-facing edge transitions from landscaped walks to open desert.
  for(let j=0;j<250;j++){
   const t=rnd(),x=63+t*427+rnd()*35,y=-327+t*336-rnd()**2*48;
   if(j%3===0)tree(x,y,.34+.62*rnd());
   else dome(x,y,1.9,1.25,.64,0x9a865d,rnd()*pi,.18,6,2);
  }

  // Grouped cacti, pavers and double rows of bollards inside the arrival corridor.
  for(let i=0;i<23;i++){
   const a=-.18+i*.014;
   const x=-197+i*2.57,y=2+(i/12)*5;
   if(i%2===0){bollard(x,y-6.1,.91);bollard(x,y+6.1,.91)}
   flat(x,y,.15,9.45,0xc9a783,a,.317)
  }
  for(let k of [-1,1]){
   for(let i=0;i<13;i++){
    let x=-247+i*3.6,y=30*k+6;
    if(Math.abs(i-5)>3)agave(x,y,.93+rnd()*.85)
   }
   for(let i=0;i<16;i++){
    let x=-29+i*10,y=k*78-23;
    bollard(x,y,1.7)
   }
  }
  // Arched roof over the public drop-off, steel ribs and halo lighting.
  for(let j=0;j<30;j++){
   const at=(u,v,z)=>[-34-11*v,-20+u*27,5.5+3.5*v+2*cos(u*pi*.5)+z];
   let u=j/15-1,v=u+1/15;
   quad(at(u,0,0),at(v,0,0),at(v,1,0),at(u,1,0),0xecede7);
   azBeam(at(u,1,.11),at(v,1,.11),.14,0xffc060);
   if(j%5===0)azBeam(at(u,1,-.08),at(u,0,-.08),.19,0xac9270)
  }
  for(let k of [-1,1])azBeam([-37,-20+k*19,.31],[-43,-20+k*24,8.86],.46,bronze)

 }else if(id==='reno'){
  // The Aquila proposal places a fan of campus streets between two runways.
  const sand=0xbfa47e, tarmac=0x414348, sandLight=0xd5ba95, silver=0xe6e6df;
  const A=[-1410,900], B=[-120,-1290], C=[1390,900];
  tri([...A,.06],[...B,.06],[...C,.06],sand,1,false);
  const paved=(x,y,X,Y,w)=>{
   link(x,y,X,Y,w+7,sandLight,.16);link(x,y,X,Y,w,road,.22);
   link(x,y,X,Y,1.1,stone,.25)
  };
  function strip(a,b,w){
   let t=Math.atan2(b[1]-a[1],b[0]-a[0]),len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const at=(u,v)=>axis(...a,u,v,t).slice(0,2);
   flat(...at(len/2,0),len+40,w+37,0x98938a,t,.22);
   flat(...at(len/2,0),len,w,tarmac,t,.27);
   for(let k of [-1,1])flat(...at(len/2,w*.45*k),len-5,1.35,white,t,.33);
   for(let u=92;u<len-84;u+=56)flat(...at(u,0),26,1.7,stone,t,.32);
   for(let u of [29,len-29])for(let k=-5;k<=5;k++){
    if(k!==0)flat(...at(u,k*w*.072),37,w*.041,white,t,.34)
   }
   for(let x of [115,len-115])for(let k of [-1,1])flat(...at(x,k*w*.26),34,5,white,t,.34)
  }
  strip(A,C,85);strip(B,[1310,780],65);paved(...A,...B,16);
  // Diamond solar arrays, divided by graded access lanes.
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
   let x=260*i+(j%2)*128,y=428+j*148+50*(i/4)**2;
   if(x<-650-j*200||x>730+j*145)continue;
   for(let m=-6;m<=6;m++){
    const span=119*(1-Math.abs(m)/7), k=m*10;
    let row=axis(x,y,0,k,-.025*i);
    slab(row[0],row[1],2*span,8.9,.16,.75,0x555656,-.025*i,m%2?0x243b51:0x324863);
    for(let u=-span+9;u<span-5;u+=18){
     let p=axis(row[0],row[1],u,0,-.025*i);flat(p[0],p[1],.45,8.7,0x708697,-.025*i,.966)
    }
   }
  }
  // Curving tree-lined boulevards opening out from the ceremonial hall.
  const cx=-504,cy=-794;
  const polar=(r,a)=>[cx+r*cos(a),cy+r*sin(a)];
  for(let [r,end] of [[675,1.19],[840,1.33],[1015,1.38],[1155,1.17]]){
   let start=r===675?.095:r===840?.29:r===1015?.405:.495;
   arc(cx,cy,r,26,.135,0,sandLight,start,end);
   arc(cx,cy,r,17,.19,0,road,start,end);
   arc(cx,cy,r,1.4,.21,0,stone,start,end);
   for(let a=start+.02;a<end;a+=21/r){
    for(let k of [-1,1])tree(...polar(r+19*k,a),.7+rnd()*.6)
   }
  }
  function wingBuilding(x,y,r,a,b,width,n){
   const p=(u,v,z)=>[x+v*cos(u),y+v*sin(u),z], H=n*5.4+1.3;
   arc(x,y,r,width,.25,H,0x426377,a,b);
   const steps=36, outer=r+width*.5,inner=r-width*.5;
   for(let j=0;j<=steps;j++){
    let f=j/steps,t=a+(b-a)*f,amp=1.65+.73*cos(f*tau*1.35);
    let z=H+1+.8*cos(tau*f);
    if(j){
     let g=(j-1)/steps,s=a+(b-a)*g,h=H+1+.8*cos(tau*g);
     quad(p(s,inner-2,h),p(t,inner-2,z),p(t,outer+2,z),p(s,outer+2,h),silver,.93);
     for(let k of [-1,1]){
      let q=k===1?outer:inner;
      for(let fl=1;fl<=n;fl++){
       const fa=u=>fl===n?H+1+.8*cos(tau*u):fl*5.4+1.05*sin(tau*u+fl*1.12);
       let v=q+k*amp;
       quad(p(s,v,fa(g)-1.42),p(t,v,fa(f)-1.42),p(t,v,fa(f)),p(s,v,fa(g)),silver,.95+.12*cos(t));
       quad(p(s,v,fa(g)),p(t,v,fa(f)),p(t,q,fa(f)),p(s,q,fa(g)),white);
       quad(p(s,v,fa(g)-1.42),p(t,v,fa(f)-1.42),p(t,q,fa(f)-1.42),p(s,q,fa(g)-1.42),rail)
      }
     }
    }
    if(j%2===0)for(let q of [outer,inner])slab(...p(t,q,0).slice(0,2),1.2,.73,.23,H,0xc5d4d6,t)
   }
   for(let s of [a,b])disk(...p(s,r,0).slice(0,2),width/2,width/2,.3,H,glass,0,white,22)
  }
  for(let [r,start,end,n] of [[757,.28,1.13,3],[927,.39,1.097,3],[1086,.50,1.195,3]]){
   const step=(end-start)/n;
   for(let j=0;j<n;j++){
    let a=start+j*step+.055,b=start+(j+1)*step-.055,t=(a+b)*.5;
    const p=polar(r,t);
    disk(...p,71,60,.12,0,0xb5a480,t);
    wingBuilding(cx,cy,r,a,b,34,j%2+3);
    for(let k of [-1,1]){
     const q=polar(r-37,t+k*.056);
     block(...q,41,20,2,t+k*.26,silver,0xb8c3be);
     link(...polar(r-78,t),...polar(r-12,t),11,stone,.27)
    }
   }
  }
  // Rounded vault over the stadium, with two open ends.
  stadium(-65,-502,-.7,1.14);
  for(const k of [-1,1]){
   const p=(angle,r)=>axis(-65,-502,k*(52+43*r)*cos(angle),(79+48*r)*sin(angle),-.7,23+14*cos(angle)-11*r);
   for(let j=0;j<30;j++){
    let a=-1.36+2.72*j/30,b=a+2.72/30;
    quad(p(a,0),p(b,0),p(b,1),p(a,1),white,.84+.16*cos(a))
   }
  }
  field(-161,-332,.49,.89);field(-97,-303,.49,.82);
  for(let i=0;i<3;i++)block(-140+i*44,-827+i*20,99,31,3,pi*.68,stone,rail);
  // Tapered entry canopy, glass facade and curved roof ridges.
  const hall=(u,v,z)=>axis(-282,102,u,v,-.53,z);
  const shell=(u,v)=>{
   const width=39+16*cos(u*pi/2);
   let z=21-11*u+8*cos(v*pi*.75)+12*u*u+4*sin(2.8*u-v)+6*Math.max(0,u*v);
   return hall(123*u-26*v*v,width*v,z)
  };
  for(let i=0;i<40;i++)for(let j=0;j<18;j++){
   let a=i/20-1,b=a+.05,c=j/9-1,d=c+1/9;
   let pts=[shell(a,c),shell(b,c),shell(b,d),shell(a,d)];
   quad(...pts,j===4||j===13?0x648994:silver,.89+.14*cos(c*2+a*1.8));
   if(j!==0){
    const edgeLift=p=>[p[0],p[1],p[2]+.146];
    quad(pts[0],pts[1],edgeLift(pts[1]),edgeLift(pts[0]),0x9f9789)
   }
   if(i%3===0){
    const lift=([x,y,z])=>[x,y,z+.11];
    quad(pts[0],pts[3],lift(pts[3]),lift(pts[0]),0x8d969f,.83)
   }
   for(let [edge,show] of [[0,j===0],[1,i===39],[2,j===17],[3,i===0]]){
    if(!show)continue;
    let p=pts[edge],q=pts[(edge+1)%4];
    let lo=[p[0],p[1],p[2]-2.3],L=[q[0],q[1],q[2]-2.3];
    quad(p,q,L,lo,white,.79);
    function inset(o){return [-282+(o[0]+282)*.8,102+(o[1]-102)*.77,o[2]]}
    let s=inset(lo),t=inset(L);
    quad(lo,L,t,s,0xbb9769,.66);
    quad(s,t,[t[0],t[1],.3],[s[0],s[1],.3],0x46687a,.88);
    slab(s[0],s[1],.51,.56,.3,s[2]-.3,rail,-.53);
    for(let h=4.8;h<Math.min(s[2],t[2])-.9;h+=4.8){
     const edge=(v,r,z)=>[-282+r*(v[0]+282),102+r*(v[1]-102),z];
     quad(edge(s,1,h),edge(t,1,h),edge(t,1.013,h),edge(s,1.013,h),0xc7b492);
     quad(edge(s,1.013,h),edge(t,1.013,h),edge(t,1.013,h-.54),edge(s,1.013,h-.54),0xcbb894)
    }
   }
  }
  flat(-278,93,326,163,stone,-.53,.28);
  for(const k of [-1,1]){
   for(let j=-5;j<=5;j++){
    const p=hall(j*26,k*69,0);
    const [x,y]=p;
    disk(x,y,7,7,.26,.68,0x9b9281,0,0x87905f,17);
    tree(x,y,.91);
    for(let m=0;m<7;m++)tree(x+4*cos(tau*m/7),y+4*sin(tau*m/7),.29)
   }
   for(let j=0;j<56;j++){
    let [x,y]=hall((rnd()-.5)*252,k*(50+11*rnd()),0);
    pedestrian(x,y,.31,1,j%2)
   }
   const [ax,ay]=hall(-105,k*23,0),[bx,by,bz]=shell(-.982,k*.61);
   let prev=oval(ax,ay,2.17,2.17,.26,0,12);
   for(let j=1;j<=10;j++){
    const t=j/10,r=1.8+5.21*t*t*t;
    const ring=oval(ax+(bx-ax)*t*t,ay+(by-ay)*t*t,r,r*.82,.26+(bz-1.84)*t,-.53,12);
    connect(prev,ring,0xcab494);prev=ring
   }
  }
  for(let j of [-1,0,1]){
   const [x,y]=hall(-152,j*12,0);
   slab(x,y,.48,.48,.27,21,rail);
   quad([x,y,21],[x+6,y-1,20],[x+6,y-1,16],[x,y,17],j===0?0xa0443a:0x475579)
  }
  for(let j=-5;j<=5;j++){
   const [x,y]=axis(-100,138,j*15,0,-.41);
   flat(x,y,7.4,78,0x718246,-.41,.296)
  }
  flat(-100,138,173,79,0x758047,-.41,.29);
  paved(-1231,743,-706,339,21);paved(-706,339,-408,212,21);paved(-408,212,1001,331,18);
  avenue(-476,248,-344,142,12,11);
  for(let k=0;k<5;k++){
   const x=-355+k*112,y=264+k*7;
   disk(x,y,10,10,.2,1,stone);spire(x,y,37,2.8,white)
  }
  for(let [x,y,rx,ry] of [[-455,-438,54,86],[-356,-524,68,84],[-540,-211,80,42],[-371,-284,99,66],[-236,-475,36,58],[-454,-97,71,56]]){
   // Reedy, uneven edges for the wetlands on the west side of the site.
   const rim=(a,s,z)=>{
    let f=s*(1+.17*cos(3*a+rx)+.08*sin(7*a-ry)+.038*cos(16*a));
    return axis(x,y,rx*f*cos(a),ry*f*sin(a),.4,z)
   };
   for(let j=0;j<84;j++){
    let a=tau*j/84,b=tau*(j+1)/84;
    tri([x,y,.121],rim(a,1,.121),rim(b,1,.121),0x456976,1,false);
    quad(rim(a,1,.121),rim(b,1,.121),rim(b,1.11,.149),rim(a,1.11,.149),0x76804d,.92,false);
    quad(rim(a,1.11,.149),rim(b,1.11,.149),rim(b,1.36,.085),rim(a,1.36,.085),0x8e8852,.99,false);
    const [u,v]=rim(a,.98+rnd()*.09,0);
    tree(u,v,.23+rnd()*.37)
   }
   for(let j=0;j<68;j++){
    const a=rnd()*tau,b=1.09+rnd()*.47,p=axis(x,y,b*rx*cos(a),b*ry*sin(a),.4);
    tree(p[0],p[1],1.26)
   }
  }
  for(let i=0;i<4;i++){
   block(579+i*50,-30+i*75,78,39,2,.94,stone,0xa3afaf)
  }
  for(let y=0;y<7;y++)for(let x=0;x<8;x++){
   let u=-836-y*19+x*44,v=56+y*39-x*7;
   if((u+1410)*1.69+v<930)continue;
   slab(u,v,27,19,.3,6.4,stone,-.15,rnd()>.45?rust:0x967757);tree(u+15,v+9,.9)
  }
  for(let j=0;j<4;j++)paved(-864-j*35,38+j*78,-547-j*35,-12+j*78,10);
  paved(-589,-32,-690,315,10);paved(-845,38,-978,279,11);
  for(let [x,y,X,Y] of [[-372,-642,-556,-399],[-556,-399,-653,-151],[-653,-151,-573,12],[-573,12,-305,-29],[-305,-29,-226,-249],[-226,-249,-278,-605],[-278,-605,-372,-642]]){
   link(x,y,X,Y,8,0xc6b38f,.167);
   plant(x,y,X,Y,29,31,.94)
  }
  paved(-152,-909,123,-792,13);
  paved(-152,-909,-221,-764,13);paved(-221,-764,-115,-629,13);
  paved(-172,-416,-217,-349,10);paved(-217,-349,-59,-237,10);
  for(let [r,a,b,c] of [[675,840,.28,1.13],[840,1015,.39,1.097],[1015,1155,.50,1.195]]){
   for(let i=1;i<=2;i++){
    let t=b+(c-b)*i/3;
    paved(...polar(r,t),...polar(a,t),8)
   }
  }
  for(let i=0;i<3;i++){
   const x=573+i*64,y=71+i*76;
   flat(x,y,57,36,0xac6848,.91,.24);
   for(let k of [-1,1]){
    let p=axis(x,y,k*13,0,.91);flat(p[0],p[1],22,30,0x935d4d,.91,.29);
    flat(p[0],p[1],19,.85,white,.91,.32)
   }
  }
  flat(951,528,158,131,0xa89781,.93,.183);
  const tower=[927,539];
  disk(...tower,9,9,.18,49,0x878881);
  disk(...tower,17,17,49,6,0xc3bca8);
  disk(...tower,16,16,55,8,0x314e5e);
  disk(...tower,19,19,63,2,white);
  slab(...tower,.75,.75,65,11,white);
  for(let j of [-1,1])block(933+j*40,531+j*53,92,38,2,-.61,0xd7c5aa,0x888580);
  paved(803,319,933,498,14);
  for(let i=0;i<3;i++){
   const x=873+96*i,y=-11+140*i;
   flat(x,y,167,132,0x92877d,.967,.19);
   block(x+19,y-14,121,73,2,.967,0xe6dfce,0xc6c9be)
  }
 }else if(id==='thirdcreek'){
  // Third Creek East. The site's offset reflects the distance from the
  // published reference point to the center of the academy in Appendix B.
  const X=325, Y=-135, grass=0x68793e, walkway=0xd9c8aa, asphalt=0x5c5e61;
  const at=(x,y)=>[X+x,Y+y];
  const path=(x,y,u,v,w=13)=>{
   link(...at(x,y),...at(u,v),w+6,walkway,.179);
   link(...at(x,y),...at(u,v),w,asphalt,.235);
   link(...at(x,y),...at(u,v),.75,stone,.244)
  };
  const row=(x,y,u,v,n=15,sz=1)=>{
   for(let j=0;j<=n;j++)tree(...at(x+(u-x)*j/n,y+(v-y)*j/n),sz*(.87+rnd()*.31))
  };
  const face=0xeee3d2, roof=0x526f91;
  flat(...at(-37,-3),1080,1220,grass,0,.074);
  flat(...at(113,755),775,323,0x7d8351,0,.07);
  for(let x of [-582,510])path(x,-634,x,x===510?949:654,18);
  path(-578,-628,510,-628,16);path(-578,-374,510,-374,10);
  path(-578,-186,512,-186,15);path(-578,167,-354,167,10);
  path(-217,565,510,565,13);path(-219,906,514,906,14);
  path(-18,-625,-18,-151,20);path(18,-625,18,-151,20);
  for(const x of [-217,512])path(x,565,x,914,13);
  for(const [x,y,u,v] of [[-351,167,-255,262],[-255,262,-221,398],[-221,398,-221,569],[-582,375,-415,375],[-415,375,-255,262]])path(x,y,u,v,14);
  for(const [x,y,u,v,n] of [[-564,-605,-564,623,72],[485,-601,485,871,90],[2,-604,2,-179,30],[-359,-340,-359,131,23],[-576,-197,493,-197,59],[-210,549,490,549,39],[-178,185,344,185,31],[373,-182,373,547,47],[457,-147,457,540,46]])row(x,y,u,v,n,1.17);
  // Paired triangular studio wings and folded glass entrance.
  function crystal(x,y,pts,top){
   const rim=pts.map(([a,b,c])=>[X+x+a,Y+y+b,c]),
    lower=rim.map(([x,y,z])=>[x,y,z-1.5]),floor=rim.map(([x,y])=>[x,y,.33]);
   connect(floor,lower,0x375577);connect(lower,rim,face);
   for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length],c=[X+x+top[0],Y+y+top[1],top[2]];
    tri(a,b,c,[0x385a81,0x527098,0x6d87a1,0x49617f,0x7195b0,0x3d597c][i%6]);
    const seam=(u,t,d)=>a.map((val,k)=>((1-u)*val+u*b[k])*(1-t)+t*c[k]+(k===2?d:0));
    // Standing-seam metal cladding converging on each faceted roof crest.
    const strips=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/2.46);
    for(let r=0;r<strips;r++){
     const u=r/strips;
     quad(seam(u,0,.027),seam(u,.98,.027),seam(u,.98,.165),seam(u,0,.165),0xa4b0bc);
     if(r%7===1&&r+2<=strips){
      const v=(r+1.38)/strips;
      quad(seam(u,.28,.051),seam(v,.28,.051),seam(v,.56,.051),seam(u,.56,.051),0x2f5069)
     }
    }
    for(let t of [.31,.66])quad(seam(0,t,0),seam(1,t,0),seam(1,t,.12),seam(0,t,.12),0x92a7bf);
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4.3);
    for(let j=0;j<n;j++){
     let f=j/n,h=a[2]*(1-f)+b[2]*f,ax=a[0]*(1-f)+b[0]*f,ay=a[1]*(1-f)+b[1]*f;
     slab(ax,ay,.64,.65,.26,h-1.7,0xc8bb9d);
    }
    let dx=.1*((a[0]+b[0])*.5-X-x),dy=.1*((a[1]+b[1])*.5-Y-y);
    for(let z=5;z<Math.min(a[2],b[2])-2;z+=5)quad([a[0],a[1],z],[b[0],b[1],z],[b[0]+dx*.05,b[1]+dy*.05,z+.64],[a[0]+dx*.05,a[1]+dy*.05,z+.64],0xa48f73)
   }
  }
  disk(...at(0,0),153,144,.135,0,0xc4b89d);
  disk(...at(0,0),139,130,.158,0,walkway);
  for(let k of [-1,1]){
   crystal(k*64,2,[[-24*k,-35,20],[17*k,-49,25],[58*k,-4,16],[19*k,48,22],[-24*k,22,20]],[3*k,-6,36],17);
   for(let j of [-1,1]){
    const x=k*94,y=j*96;
    disk(...at(x,y),21,21,.248,0,asphalt);disk(...at(x,y),11,11,.261,0,grass);
    tree(...at(x,y),1.35);path(x,y,k*28,j*167,10)
   }
   for(let j of [-1,1]){
    block(...at(184*k,j*31),122,24,3,0,face,roof);
    link(...at(118*k,j*8),...at(271*k,j*8),9,walkway,.274);
    parking(...at(167*k,111*j),100,77)
   }
   let t=k===1?0:pi;
   crescent(...at(0,0),312,30,3,t-.511,t+.511,face);
   arc(...at(0,0),312,26,15.73,0,0x778da1,t-.506,t+.506);
   arc(...at(0,0),343,11,.223,0,road,t-.54,t+.54);
   for(let b=t-.512;b<=t+.52;b+=.037)tree(...at(cos(b)*359,sin(b)*359),1.22);
   for(let j of [-1,1]){
    block(...at(k*242,j*121),29,88,3,0,face,roof);
    block(...at(k*158,j*158),100,17,2,0,face,roof)
   }
   path(267*k,-184,267*k,187,11);
   path(18*k,219,51*k,103,8);path(18*k,193,248*k,193,7);
   const side=(x,y,u,v,d,f)=>{
    let a=Math.atan2(v-y,k*(u-x)),len=Math.hypot(u-x,v-y);
    block(...at(k*(x+u)/2,(y+v)/2),len,d,f,a,face,roof);

   };
   side(40,96,66,178,26,3);side(75,209,175,522,29,3);
   row(k*54,211,k*150,512,20,1.14);row(k*97,208,k*198,519,20);
   link(...at(46*k,212),...at(142*k,514),8,walkway,.28);
   link(...at(0,395),...at(k*145,514),7,walkway,.31);
   row(12*k,396,141*k,500,14,.97)
  }
  crystal(0,0,[[-40,-32,26],[40,-32,26],[40,26,22],[0,53,16],[-40,26,22]],[0,-16,34],16);
  link(...at(0,50),...at(0,226),31,walkway,.29);
  for(let k of [-1,1])row(k*21,82,k*21,218,9);
  flat(...at(0,500),153,90,walkway,0,.199);
  crystal(0,497,[[-87,-4,13],[0,-51,21],[87,-4,13],[76,23,18],[40,16,14],[0,24,16],[-40,16,14],[-76,23,18]],[0,-7,31],12);
  for(let k of [-1,1]){
   row(k*92,454,k*100,533,6);
   slab(...at(k*62,527),.75,.75,.25,31,white);
   quad([...at(k*62,527),30],[...at(k*62+8,528),29],[...at(k*62+8,528),24],[...at(k*62,527),25],k>0?0xb45f47:0x35587c)
  }
  // Stairs, sheltered entries, hedges and the triangular Great Lawn.
  for(let k of [-1,1]){
   for(let y of [78,112,146,181,210]){
    const q=at(k*15,y);
    slab(...q,.28,.28,.28,5.2,dark);
    slab(...q,.78,.78,5.48,.31,0xf7d185)
   }
   for(let i=0;i<7;i++){
    const a=.715+2.5*i, x=k*(42+5*sin(a)),y=56+i*5;
    disk(...at(x,y),4,3,.21,.55,0xd7cfc1,0,0x748250,12);
    tree(...at(x,y),.59)
   }
   for(let i=0;i<4;i++){
    const y=246+43*i,x=45+(y-207)*.288;
    link(...at(k*(x-14),y),...at(k*(x+21),y-11),4,walkway,.313);
    slab(...at(k*(x+16),y-9),9,4.4,4.74,.58,0xc8ba9d,1.57-.31*k);
    for(let j of [-1,1])slab(...at(k*(x+14+j*1.06),y-8+j*3),.59,.59,.2,4.56,rail)
   }
   for(let i=0;i<9;i++){
    const a=(i-4)*.108+(k===1?0:pi),dir=a+pi/2;
    const [x,y]=at(312*cos(a),312*sin(a));
    slab(x,y,16,6,15.72,.88,0x9ca0a5,dir);
    for(let m=0;m<6;m++){
     const [u,v]=axis(x,y,m*2.5-6.25,0,dir);
     flat(u,v,2.22,5.5,0x31475d,dir,16.66)
    }
   }
   for(let i=0;i<50;i++){
    const t=rnd(),dx=k*(45+94*t),dy=212+288*t;
    pedestrian(...at(dx+rnd()*4-2,dy),.28,1,i%3===0)
   }
   for(let j=0;j<5;j++)slab(...at(k*12,58-j),22,1.04,.16,.14+j*.15,0xe0d7c9);
   for(let j=0;j<12;j++){
    const a=tau*j/12;
    tree(...at(94*k+7*cos(a),96+7*sin(a)),.345)
   }
  }
  for(let y=235;y<399;y+=16){
   const w=70+.625*(y-230);
   quad([...at(-w*.5,y),.131],[...at(w*.5,y),.131],[...at(w*.5+2.5,y+8),.131],[...at(-w*.5-2.5,y+8),.131],0x748843,1,false)
  }
  for(let i=0;i<82;i++){
   const x=(rnd()-.5)*23,y=59+rnd()*149;
   pedestrian(...at(x,y),.31,.95+rnd()*.14,i%2)
  }
  for(let j=0;j<4;j++){
   slab(...at(0,526+j),30+j*2,1.1,.19,.62-j*.13,face)
  }
  for(let j=0;j<73;j++)pedestrian(...at(rnd()*132-66,532+rnd()*11),.21,1,j%2);
  for(let [x,y,u,v] of [[-555,594,-234,594],[-575,417,-575,592],[359,-604,448,-419],[388,609,460,876],[431,-152,403,496]]){
   plant(...at(x,y),...at(u,v),124,51,.91)
  }
  for(let x of [-97,97])for(let v of [-1,1]){
   const y=v*96;
   for(let m=-2;m<=2;m++){
    flat(...at(x+Math.sign(x)*22,y+m*2.3),4.3,1.25,0xede8de,0,.33)
   }
  }
  // Office and residential perimeter blocks.
  for(const [x,y,w,d] of [[-459,-496,139,168],[-463,-275,164,128],[-467,-86,168,128],[-466,61,169,110],[112,-486,126,163],[-111,-486,126,163],[295,-537,218,75],[264,-439,142,64]])court(...at(x,y),w,d,3,0,face,true);
  for(let k of [-1,1]){
   parking(...at(137*k,-275),164,114);
   block(...at(254*k,-277),135,57,3,pi/2,face,rail)
  }
  block(...at(-262,-495),128,68,2,pi/2,0xb99778,0x929697);
  block(...at(312,-274),124,27,2,pi/2,face,rail);
  parking(...at(-345,-497),72,135);
  path(-393,-621,-393,-376,8);path(-393,-372,-393,163,11);
  path(-378,348,-378,606,9);
  for(let i=0;i<3;i++){
   let u=-282-i*27;
   link(...at(u,341),...at(u,585),6,walkway,.173);
  }
  for(let y=-148;y<=534;y+=113){
   link(...at(373,y),...at(483,y+104),4,walkway,.211);
   link(...at(373,y+104),...at(483,y),4,walkway,.212)
  }
  for(let j=0;j<=3;j++)for(let k of [-1,1]){
   block(...at(-488+k*43,242+j*94),75,31,2,0,face,0x9c9b83);
   row(-547,266+j*94,-393,266+j*94,8)
  }
  for(let i=0;i<8;i++){
   const y=233+i*37, edge=111+i*11.7;
   parking(...at(-(edge+206)*.5,y),206-edge,34)
  }
  for(let x of [-358,-312,-275])row(x,298,x,525,15);
  for(let x of [395,435])row(x,595,x,880,27);
  for(let i=0;i<17;i++){
   const x=219+i*8.3,y=254;
   if(i%2===0)parking(...at(x,y+109),14,241)
  }
  for(let i=0;i<4;i++)parking(...at(126+i*25,241+i*38),23,44+i*65);
  block(...at(285,211),127,23,2,0,face,0xb4b09e);
  block(...at(362,365),310,23,2,pi/2,face,0xb4b09e);
  block(...at(294,522),110,23,2,0,face,0xb4b09e);
  for(let i=0;i<3;i++){
   const u=-111+171*i;
   block(...at(u,763),123,203,2,0,face,0xd9d8d0);
   block(...at(u,601),123,30,2,0,face,0xbab5a4);
   parking(...at(u,639),133,30);
   path(u+79,571,u+79,901,9)
  }
 }else if(id==='vegas'){
  const sky=0x486590, terra=0xae8860, wash=0xd8bf9e, brick=0xad7650,
   asphalt=0x4b4a48, stucco=0xf3ede2, glazing=0x365a75;
  // Private spaceport concept. Runway east of the academy and long palm court.
  const drive=(x,y,X,Y,w=13)=>{
   link(x,y,X,Y,w+6,wash,.18);link(x,y,X,Y,w,asphalt,.25);
   link(x,y,X,Y,1,0xc99c6d,.29)
  };
  function palms(x,y,X,Y,n){
   for(let i=0;i<=n;i++){
    const px=x+i*(X-x)/n,py=y+i*(Y-y)/n;
    let h=8+2.2*rnd();
    slab(px,py,.71,.68,.14,h,0x875c39);
    for(let j=0;j<9;j++){
     const a=(i*7+j)*tau/9,l=3.1+rnd()*2.18;
     let p=(r,d,z)=>axis(px,py,r,d,a,h+z);
     quad(p(0,-.12,.2),p(l*.56,-.88,1.17),p(l,0,-1.4+rnd()),p(l*.56,.94,1.17),j%2?0x49622f:0x597137);
     tri(p(0,-.12,.2),p(l*.56,-.88,1.17),p(l*.56,.94,1.17),0x657c40)
    }
   }
  }
  flat(15,-6,429,515,terra,0,.078);
  flat(-323,-112,340,394,0xb49164,0,.079);
  flat(17,2,265,440,wash,0,.105);
  for(let x of [-143,139,228])drive(x,-258,x,x===-143?86:231,12);
  for(let y of [-257,-141,241])drive(-142,y,226,y,12);
  drive(228,241,228,799,23);drive(228,241,355,241,12);
  drive(298,236,298,-266,8);drive(298,-266,430,-266,9);drive(228,-178,298,-178,10);
  for(let j=0;j<3;j++)link(298,-83+j*96,375,-83+j*96,10,stone,.29);
  drive(-147,-260,-442,-260);drive(-509,-159,-507,177,12);
  drive(-507,177,-446,249,12);drive(-442,-260,-509,-159);drive(-446,249,-143,241);
  drive(-264,-255,-264,230,9);
  for(let y of [-242,-142,77,213])link(-258,y,136,y,6,wash,.22);
  for(let x of [-247,-182,-76,109])link(x,-125,x,61,6,wash,.22);
  plant(-250,-243,-242,61,36,13,.64);
  plant(120,-230,123,170,38,11,.58);
  plant(-482,4,-481,160,18,20,.73);
  flat(8,-22,183,183,0xe5d0af,0,.18);flat(8,-22,136,130,0xc68c62,0,.204);
  for(let j=-4;j<=4;j++){
   flat(8,-22+j*15.6,136,.65,0xdfb68d,0,.239);
   flat(8+j*15.7,-22,.66,130,0xdfb68d,0,.243)
  }
  for(const k of [-1,1]){
   palms(8+k*77,-97,8+k*77,53,12);
   palms(k*49,66,k*49,113,4);
   palms(k*69,201,k*69,232,3);
   link(8+k*90,-108,8+k*90,110,6,stone,.247)
  }
  palms(-57,-106,74,-106,11);palms(-55,58,69,58,10);
  for(let i=0;i<4;i++){
   const y=-87+i*86;
   const x=182;
   flat(x,y,65,76,0xb49a74,0,.22);
   for(let k of [-1,1]){
    block(x+23*k,y,61,14,3,pi/2,stucco,0x98a2ad);
    block(x,y+k*24,31,13,3,0,stucco,0x98a2ad)
   }
   tree(x,y,.8);palms(x-26,y+39,x+26,y+39,4)
  }
  for(let i=0;i<3;i++){
   block(-108,-90+i*66,56,21,3,pi/2,stucco,sky);
   block(-159,-95+i*73,62,19,2,pi/2,rail,sky)
  }
  block(-209,-21,171,48,3,pi/2,stucco,0x4a6694);
  block(16,-182,95,39,3,0,stucco,sky);block(111,-183,66,41,3,0,stone,rail);
  for(let x of [-394,-268])block(x,-332,102,83,2,0,stucco,sky);
  flat(-81,-199,94,74,0x657d35,0,.2);
  // Folded V roofs with glazed fronts on both campus entrances.
  function butterfly(x,y,w,d,h,a){
   const p=(u,v,z)=>axis(x,y,u*w,v*d,a,z*h);
   for(let k of [-1,1]){
    const roof=[p(0,.54,.56),p(k*.54,.495,1.18),p(k*.47,-.49,.79),p(0,-.48,.65)];
    let soffit=roof.map(([x,y,z])=>[x,y,z-2.12]);
    connect(soffit,roof,stucco);
    // A continuous folded surface. Use the same interpolation for each support.
    function folded(u,v,z=0){
     return roof[0].map((p,i)=>(p*(1-u)+roof[1][i]*u)*(1-v)+(roof[3][i]*(1-u)+roof[2][i]*u)*v+(i===2?z:0))
    }
    for(let i=0;i<30;i++){
     let u=i/30,m=(i+1)/30;
     for(let j=0;j<14;j++){
      let v=j/14,l=(j+1)/14;
      let shade=x>0?(i===3||i===4?0x7393a6:0xd7dadd):0x496794;
      quad(folded(u,v),folded(m,v),folded(m,l),folded(u,l),shade,.96+.06*cos(i));
      quad(folded(u,v,-2.12),folded(m,v,-2.12),folded(m,l,-2.12),folded(u,l,-2.12),0xb5834e);
      quad(folded(u,v),folded(u,l),folded(u,l,.11),folded(u,v,.11),0x96a6b6)
     }
     let pos=v=>folded(v,.162,-2.12),r=pos(u*.76),s=pos(m*.76);
     quad(r,s,[s[0],s[1],.15],[r[0],r[1],.15],glazing);
     slab(r[0],r[1],.38,.52,.18,r[2]-.17,0xc0b39f,a);
     let rafter=v=>folded(v,.008,-2.16);
     quad(rafter(u),rafter(m),folded(m,.033,-2.16),folded(u,.033,-2.16),0xf7d185)
    }
    const toe=p(k*.35,.345,0),crown=folded(.94,.026,-2.12);
    connect(oval(toe[0],toe[1],1.1,1.1,.21,0,10),oval(crown[0],crown[1],.58,.58,crown[2],0,10),0xd7b681)
    for(let edge of [t=>folded(.76,.162+t*.741,-2.12),t=>folded(.76*t,.903,-2.12)]){
     for(let i=0;i<18;i++){
      const r=edge(i/18),s=edge((i+1)/18);
      quad(r,s,[s[0],s[1],.15],[r[0],r[1],.15],glazing);
      slab(r[0],r[1],.44,.52,.12,r[2]-.09,0xc3c3ae,a)
     }
    }
    for(let i=0;i<12;i++){
     let r=folded(i*.76/12,.162,-2.12),s=folded((i+1)*.76/12,.162,-2.12);
     for(let z=5;z<Math.min(r[2],s[2])-1;z+=5)
      quad([r[0],r[1],z],[s[0],s[1],z],[s[0],s[1]+.26,z+.31],[r[0],r[1]+.26,z+.31],0xbca183)
    }
   }
   slab(x,y,w*.81,d*.79,.11,.43,0xc5ab87,a)
  }
  butterfly(8,145,133,77,36,.02);
  butterfly(-179,144,146,86,31,-.16);
  for(let k of [-1,1]){
   slab(8+k*53,209,5,37,.15,2.1,0x637133);
   block(8+k*30,227,48,13,1,0,stucco,sky)
  }
  parking(-45,319,96,96);parking(63,319,96,96);
  for(let x of [-108,11,125])palms(x,274,x,369,8);
  drive(5,248,5,389,12);drive(5,384,232,384,10);
  // Sandstone paving joints, shaded waiting area and desert planting islands.
  for(let k of [-1,1]){
   for(let i=0;i<11;i++){
    const [x,y]=[8+k*(19+i*5.1),192+sin(i*.42)*2];
    disk(x,y,2.2,2.2,.18,.63,0xb79368,0,0x857947,12);
    tree(x,y,.25+.27*rnd())
   }
   for(let j=0;j<7;j++)slab(8+k*31,198+j*3.4,.43,.43,.16,4.23,0x997556);
   slab(8+k*31,209,9,24,4.38,.69,stucco,0,sky);
   for(let j=0;j<7;j++)flat(8+k*31,199+j*3.15,8.8,2.9,0x3e5676,0,5.14);
   for(let j=0;j<12;j++){
    const y=-94+j*13.26;
    flat(8+k*84,y,7,.21,0xb09267,0,.277);
    if(j%3!==0)pedestrian(8+k*88,y,.236,.98,j%2)
   }
   for(let j=0;j<11;j++)slab(8+k*19,177+4.1*j,.56,.54,.22,.94,0x95836d)
  }
  for(let j=0;j<72;j++){
   const x=8+(rnd()-.5)*69,y=(rnd()-.5)*14;
   pedestrian(x,j%2?183+y:77+y,.24,.92+rnd()*.14,j%3===1)
  }
  flat(8,198,30,68,0xdecbb4,0,.206);
  for(let j=0;j<12;j++)flat(8,174+j*4.25,29,.22,0x9c8f7b,0,.242);
  for(let [x,y,u,v] of [[-507,-155,-510,157],[-406,-383,-209,-387],[-449,267,-147,258],[265,-273,254,238],[-135,398,169,401]]){
   for(let j=0;j<88;j++){
    let f=rnd(),U=x+(u-x)*f+(rnd()-.5)*30,V=y+(v-y)*f+(rnd()-.5)*30;
    disk(U,V,3+rnd()*6,4+rnd()*5,.079+rnd()*.031,0,0xad8a61,.48,0xad8a61,9);
    if(j%2===0)tree(U,V,.36)
   }
  }
  // Athletics west of the quadrangle.
  disk(-374,-105,77,109,.32,0,0x325a9e);
  for(let i=0;i<8;i++){
   const r=oval(-374,-105,60+2*i,89+i*2,.35,0,54);
   for(let j=0;j<54;j++)link(r[j][0],r[j][1],r[(j+1)%54][0],r[(j+1)%54][1],.29,rail,.367)
  }
  disk(-374,-105,58,87,.335,0,0x577837);field(-374,-105,0,1.09);
  for(let x of [-465,-285]){
   const sign=x<-374?-1:1;
   for(let j=0;j<9;j++){
    slab(x+sign*(j*1.4-5.5),-105,1.59,111,.24,1.4+j*.76,rail,0,j%2===1?0x638ab4:0x54729a)
   }
   for(let j=0;j<6;j++)slab(x+sign*5,-156+j*20,.58,.62,.27,13.3,rail);
   slab(x,-105,15,113,13.41,.86,rail,0,sky);
   for(let y of [-178,-31]){
    slab(x,y,.8,.8,.22,24.1,rail);
    slab(x,y,1.4,7,24.21,2.3,0xd5dbdd)
   }
  }
  disk(-377,97,80,75,.236,0,0x587937);
  const home=[-421,137];
  for(let j=0;j<32;j++){
   const a=-pi/2+j*pi/64,b=a+pi/64;
   tri([...home,.253],[home[0]+55*cos(a),home[1]+55*sin(a),.253],[home[0]+55*cos(b),home[1]+55*sin(b),.253],0xb88456,1,false)
  }
  flat(-406,122,25,25,0x607c3c,0,.27);
  for(let k of [-1,1])for(let j of [-1,1])flat(-406+k*14,122+j*14,2,2,white,0,.31);
  flat(-371,201,137,47,0x617d40,0,.22);
  // Airfield, tower and hangars. The proposed runway is 5,000 feet long.
  flat(492,0,76,1550,0x8a7b69,0,.12);flat(492,0,34,1524,0x393a3d,0,.23);
  for(let k of [-1,1]){
   flat(492+k*15,0,.65,1512,stone,0,.28);
   for(let j=0;j<10;j++)flat(492+(j-4.5)*2.5,k*735,1.55,36,white,0,.29)
  }
  for(let y=-680;y<701;y+=36)flat(492,y,1.3,19,0xd7d0c3,0,.31);
  for(let [x,y,w,d] of [[399,47,131,664],[634,391,207,693],[610,-523,209,426]])flat(x,y,w,d,0x77746f,0,.116);
  for(let y of [-661,-347,85,245,470,681])link(509,y,657,y,14,road,.207);
  for(let y of [-191,174,348])link(472,y,409,y,16,road,.202);
  function hangar(x,y,w,d,h,a=0){
   slab(x,y,w,d,.15,h,0xcfc9b7,a);
   for(let k of [-1,1]){
    const p=(u,v,z)=>axis(x,y,u,v,a,z);
    quad(p(-w/2-1,k*(d/2+2),h),p(w/2+1,k*(d/2+2),h),p(w/2+1,0,h+3.1),p(-w/2-1,0,h+3.1),sky,1+k*.19);
    tri(p(k*w/2,-d/2,h),p(k*w/2,d/2,h),p(k*w/2,0,h+3.1),rail);
    let q=p(0,k*d/2,0);slab(q[0],q[1],w*.81,1,.17,h-1.5,0x535a62,a)
   }
  }
  for(let j=0;j<8;j++){
   let y=126+j*73;
   hangar(689,y,72,43,12,pi/2);
   const x=635;
   disk(x,y,15,1.7,2,2.5,white);
   for(let k of [-1,1]){
    quad([x-4,y,3.5],[x+1,y,3.5],[x+7,y+14*k,3.7],[x+4,y+14*k,3.7],0xdfdeda);
    slab(x+10,y+k*3,3,7,3.8,.7,rail,-k*.38);
    slab(x+4,y+3*k,.7,.8,.18,3.4,dark)
   }
   tri([x+9,y,4],[x+14,y,4],[x+14,y,9],sky);
   slab(x-8,y,.6,.7,.18,2.3,dark)
  }
  for(let j=0;j<3;j++)hangar(573,451+j*74,72,33,12,pi/2);
  for(let y of [283,351])hangar(392,y,62,45,15);
  hangar(631,-414,103,110,30,pi/2);
  flat(352,-84,82,92,wash,0,.19);
  disk(349,-85,26,26,.25,5,glazing);disk(349,-85,31,31,5,1.4,sky);
  disk(349,-85,8,8,6,46,rail);
  connect(oval(349,-85,8,8,52),oval(349,-85,15,15,55),white);
  connect(oval(349,-85,15,15,55),oval(349,-85,17,17,62),glazing);
  disk(349,-85,18,18,62,1.8,white,0,sky);
  slab(349,-85,.75,.75,63.8,11,rail);
  flat(354,107,117,65,0xbbb4a3,0,.21);
  for(let a=0;a<tau;a+=pi/16)slab(384+37.1*cos(a),108+25.1*sin(a),.7,.7,.17,18.3,rail,a);
  for(let i=0;i<8;i++)slab(192,-227+i*11,.3,.3,.24,8,white);
  block(606,-675,98,62,2,0,stucco,sky);
  for(let j=0;j<4;j++){
   disk(384,108,37,25,j*4.7+.18,4.5,glazing);
   disk(384,108,39,27,j*4.7+4.6,.9,stucco,0,j===3?sky:stucco)
  }
  parking(354,-201,81,95);
  for(let [x,y,u,v] of [[-455,-213,-492,199],[-381,280,-228,353],[266,-274,277,231],[-39,-305,168,-339],[-79,409,140,451]]){
   plant(x,y,u,v,59,69,.44)
  }
 }else if(id==='oh'){
  const x0=-155, y0=-14;
  const P=(x,y)=>[x0+x,y0+y], at=(x,y,z)=>[x0+x,y0+y,z];
  const ash=0xcebfac, tile=0xe1d6c7, planting=0x718553, hedge=0x455f33, cinder=0x9c7358, frame=0xb49a76;
  const promenade=(x,y,X,Y,w,c=tile,z=.27)=>link(...P(x,y),...P(X,Y),w,c,z);
  const treesAlong=(x,y,X,Y,n,s=1)=>{
   for(let j=0;j<=n;j++)tree(...P(x+j*(X-x)/n,y+j*(Y-y)/n),s*(.79+.42*rnd()))
  };
  flat(...P(-19,139),397,498,planting,0,.092);
  flat(...P(-99,-199),297,320,0x758859,0,.079);
  for(let k of [-1,1]){
   promenade(0,0,k*152,123,11);
   promenade(0,0,k*144,-92,10);
   promenade(156*k,-75,k*156,365,12,0x696c68,.23);
   promenade(0,209,k*139,110,7);
   treesAlong(k*72,42,k*131,96,9);
   treesAlong(k*76,-42,k*119,-68,6);
   treesAlong(k*144,100,k*144,342,24,1.14)
  }
  promenade(0,0,0,243,26,0xb3ae9e,.37);
  promenade(0,0,0,254,20,0x89847b,.38);
  for(let x=-9;x<=9;x+=3)promenade(x,20,x,157,.12,ash,.41);
  for(let i=0;i<53;i++)flat(...P(0,25+i*2.5),20,.12,ash,0,.42);
  for(let x of [-45,45]){
   for(let y=43;y<=108;y+=11){
    const bedWidth=(y>66&&y<99)?36:53;
    slab(...P(x,y),bedWidth,3,.13,1.28,hedge);
    for(let s of [-1,1]){
     let [u,v]=P(x+(bedWidth/2-3)*s,y);
     disk(u,v,2.8,2.12,.26,.99,0x58683c,0,0x526b42,12);
     connect(oval(u,v,2.8,2.12,1.25,0,12),oval(u,v,1.2,1.13,1.98,0,12),0x527144);
     disk(u,v,1.2,1.13,1.98,0,0x607c40,0,0x607c40,12)
    }
    for(let i=0;i<7;i++)tree(...P(x+((i+.5)/7-.5)*bedWidth,y),.16+rnd()*.093)
   }
   for(let j=0;j<12;j++){
    let loc=P(Math.sign(x)*12,31+j*8.4);
    slab(...loc,.55,.54,.18,1.1,0x61543f);slab(...loc,.58,.57,1.28,.39,0xf7d185)
   }
  }
  disk(...P(0,0),98,40,.33,0,tile);
  disk(...P(0,0),87,30,.349,0,0xc3bcac);
  // Bronze-lined paving and landscape lights frame the ceremonial walk.
  for(let k of [-1,1]){
   for(let y of [42,68,95,124,149]){
    const dx=k*12.7;
    slab(...P(dx,y),.48,24,.28,.29,0xb7aa93);
    slab(...P(dx,y),.21,23,.57,.078,0xf7d185)
   }
   for(let j=0;j<8;j++){
    const p=P(k*(17+j*8),32-.34*j);
    disk(...p,2.86,2.86,.29,.28,0xaca596,0,0x6f763c,16);
    for(let n=0;n<3;n++)tree(p[0]+1.4*cos(n*tau/3),p[1]+1.4*sin(n*tau/3),.223)
   }
   for(let j=0;j<7;j++){
    const t=(j-3)*.38;
    let [x,y]=P(k*83*cos(t),26*sin(t));
    disk(x,y,.72,.72,.36,.31,0x857259,0,0xf7d185,10)
   }
   for(let n=0;n<4;n++)tree(...P(k*(85+n*3),10+4*n),.84+rnd()*.37)
  }
  for(let n=0;n<94;n++)pedestrian(...P((rnd()-.5)*17,12+rnd()*180),.416,.91+rnd()*.16,+(n%4===0));
  for(let n=0;n<50;n++){
   let a=(n%2?1:-1)*(.76+rnd()*1.47);
   pedestrian(...P(79*cos(a),25*sin(a)),.36,.94+rnd()*.1,n%3===0)
  }
  // Two lofted, flared blade sections spring from the sides of the portal.
  const profile=[[.28,23,67,13],[1.6,22,71,14],[3,22,76,15],[5.6,21,78,15.6],
    [6.3,21,77,15.7],[8,20,72,15.5],[11,18,64,15],[15,14,54,14],[18,11,48,13],
    [22,8,42,12],[26,7.2,37,11],[31,7.1,33,10.2],[37,6.9,29,9.7],
    [46,6.8,24.7,8.6],[55,6.7,21,7.5],[64,6.4,17.6,6.1],[70,6.1,14.6,5.2],
    [75,6,12,4.2],[78,5.9,9.6,3.1],[79.5,5.9,7.2,1.7],[80,5.9,6.13,.34]];
  for(let k of [-1,1]){
   let prev;
   for(let m=0;m<profile.length;m++){
    let [z,inside,outside,d]=profile[m];
    const ring=Array.from({length:56},(_,i)=>{
     const t=i*tau/56,u=.5+.5*cos(t);
     return at(k*(inside+u*(outside-inside)),d*sin(t)*(1.18-.38*u),z)
    });
    if(prev)for(let i=0;i<56;i++){
     let j=(i+1)%56;
     let shine=(i===12||i===43||i===21||i===34)?0xf2be7c:i===20||i===35?0x9babb6:m===4?0xf7d185:0xf0eeea;
     const tape=(q,t)=>q.map((v,l)=>v+t[l]);
     if(i===13||i===42||i===20||i===35){
      const off=[k*.07,i<28?.079:-.079,.06];
      const toward=(a,b)=>a.map((v,l)=>v+(b[l]-v)*.18+off[l]);
      quad(tape(prev[i],off),tape(ring[i],off),toward(ring[i],ring[j]),toward(prev[i],prev[j]),0xf7d185)
     }
     if(m%2===0&&m>4&&m<17){
      const off=[k*.067*cos(i*tau/56),.082*sin(i*tau/56),.033];
      const a=tape(ring[i],off),b=tape(ring[j],off);
      quad(a,b,[b[0],b[1],b[2]-.125],[a[0],a[1],a[2]-.125],0xc1c2c2)
     }
     quad(prev[i],prev[j],ring[j],ring[i],shine,.9+.12*cos(i*tau/56))
    }
    prev=ring
   }
   for(let i=0;i<56;i++)tri(at(k*6,0,80),prev[i],prev[(i+1)%56],white)
  }
  for(let i=0;i<44;i++){
   const section=t=>{
    const x=24*sin(t),lo=1+16*cos(t),hi=lo+5.3+6*(sin(t)**2),r=4.3+5*sin(t)**2;
    return [at(x,-r,lo),at(x,r,lo),at(x,r,hi),at(x,-r,hi)]
   };
   const a=section(-pi/2+i*pi/44),b=section(-pi/2+(i+1)*pi/44);
   for(let j=0;j<4;j++)quad(a[j],b[j],b[(j+1)%4],a[(j+1)%4],j===0?0xf7c579:white,j===0?.68:.97)
  }
  disk(...P(0,0),3.4,3.4,22.1,.85,0xaacfea);
  disk(...P(0,0),.95,.95,22.91,145,0x93d4fc,0,white,14);
  // The early aerial sketch shows a long reflecting pool in front of a vaulted hall.
  const H=(u,v,z)=>at(-95+u,-263+v,z);
  flat(...P(-95,-260),258,167,ash,0,.172);
  const soffit=(u,v)=>{
   const x=Math.abs(u),y=Math.abs(v);
   let z=10+25*(1-x*x)**.73*(1-.52*y*y)+18*Math.max(0,1-x/.23)*(v>0?v*v:.22);
   return H(113*u,70*v+14*Math.max(0,1-x/.31)*(v>0?v:0),z)
  };
  for(let i=0;i<60;i++)for(let j=0;j<34;j++){
   let u=i/30-1,v=j/17-1;
   let a=soffit(u,v),b=soffit((i+1)/30-1,v),c=soffit((i+1)/30-1,(j+1)/17-1),d=soffit(u,(j+1)/17-1);
   let col=i===29||i===30?0x7a9eb3:j%8===0?0xd1d8dd:0xf1f2ef;
   quad(a,b,c,d,col,1-.17*Math.max(0,u)-.12*Math.abs(v));
   const lift=(q,z)=>[q[0],q[1],q[2]+z];
   if(i%2===0)quad(a,d,lift(d,.134),lift(a,.134),0xb2b8b8);
   if(j%5===1)quad(a,b,lift(b,.104),lift(a,.104),0xc6c9c8);
   if(i===29||i===31){
    quad(a,d,lift(d,1.04),lift(a,1.04),white);
    let s=i===29?-1:1;
    quad(lift(a,1.04),lift(d,1.04),[d[0]+s*.89,d[1],d[2]+1.02],[a[0]+s*.89,a[1],a[2]+1.02],0xe8e4d4)
   }
   function wall(p,q){
    const edge=([x,y,z])=>[x,y,z-1.45],ground=([x,y])=>[x,y,.17];
    quad(p,q,edge(q),edge(p),white);
    quad(edge(p),edge(q),ground(q),ground(p),0x628297);
    slab(p[0],p[1],.62,.74,.18,p[2]-1.46,frame);
    for(let z=5;z<Math.min(p[2],q[2])-1;z+=5){
     let dy=p[1]>y0-263?.18:-.18;
     quad([p[0],p[1]+dy,z],[q[0],q[1]+dy,z],[q[0],q[1]+dy,z+.31],[p[0],p[1]+dy,z+.31],frame)
    }
   }
   if(j===33)wall(d,c);
   if(j===0)wall(a,b);
   if(i===0)wall(a,d);
   if(i===59)wall(b,c)
  }
  for(let k of [-1,1]){
   for(let i=0;i<15;i++){
    const brace=t=>H(k*t*34,84-14*t,43*(1-t)+.18);
    let a=brace(i/15),b=brace((i+1)/15);
    quad(a,b,[b[0]+k*1.1,b[1],b[2]+1.47],[a[0]+k*1.1,a[1],a[2]+1.47],white)
   }
   slab(...P(-95+35*k,-193),4,7,.12,3,stone);
   for(let n=0;n<5;n++){
    let pt=P(-95+k*(40+n*13),-175);
    disk(...pt,1.9,1.9,.24,1.8,0x9c9781);
    const [px,py]=pt;
    for(let side of [-1,1]){
     slab(px+side*.43,py,.61,.78,2.04,2.08,0x82714f);
     slab(px+side*.88,py,.51,.44,4.27,1.77,0xa88c56,side*.13)
    }
    connect(oval(px,py,.76,.52,4.04,0,12),oval(px,py,1.13,.72,6.06,0,12),0xa48a5d);
    disk(px,py,.48,.52,6.06,.94,0x9f7c4d,0,0xceaf6d,12)
   }
  }
  flat(...P(-95,-130),192,77,ash,0,.205);
  flat(...P(-95,-132),178,65,0x476d82,0,.246);
  for(let k of [-1,1]){
   slab(...P(-95,-132+33*k),180,.95,.19,.28,0xa5a194);
   slab(...P(-95+89.5*k,-132),1,67,.19,.28,0xa5a194);
   for(let j=0;j<20;j++)slab(...P(-181+9*j,-132+34*k),1,.41,.22,.18,0xf7d185);
   for(let j=0;j<11;j++){
    const [x,y]=P(-95+k*(31+7*j),-183);
    slab(x,y,.49,.42,.22,3.94,0x4f5556);
    slab(x,y,1.28,.6,4.16,.29,0xf7d185)
   }
  }
  for(let j=0;j<97;j++){
   const x=-197+210*rnd(),y=j%2?-172:-89;
   pedestrian(...P(x,y+rnd()*4-2),.28,.94+.1*rnd(),j%2)
  }
  for(let k of [-1,1]){
   promenade(-222,-132+43*k,66,-132+43*k,10);
   if(k===1)treesAlong(-207,-132+51*k,-25,-132+51*k,14,1.17);
   if(k===1)treesAlong(-237,-338,-233,-91,20,1.3)
  }
  promenade(-11,-92,0,-29,17);promenade(-221,-99,-160,-34,10);
  promenade(-214,-98,-205,357,10,road);
  promenade(-205,357,-151,369,11,road);
  promenade(153,-74,66,-88,11,road);
  promenade(61,-88,57,-269,10,road);
  promenade(57,-269,26,-270,10,road);
  promenade(0,228,0,309,10,tile);
  promenade(0,340,0,419,10,road);
  for(let n=0;n<9;n++){
   let y=123+n*10;
   for(let k of [-1,1])tree(...P(k*19,y),.88)
  }
  for(let x of [-193,-173]){
   for(let y of [70,159,246,329]){
    flat(...P(x,y),16,64,0x789160,0,.14);
    treesAlong(x,y-32,x,y+32,6,.9)
   }
  }
  for(let y of [-29,105,211,369])promenade(-201,y,-155,y,8,ash);
  for(let k of [-1,1])promenade(0,269,k*67,269,7,ash);
  // Low buildings frame the landmark. The residential courts step back from it.
  for(let k of [-1,1]){
   const b=k*.22;
   block(...P(117*k,-3),89,24,3,pi/2+b,0xdddad1,0xc0c4bf);
   block(...P(116*k,-48),44,24,3,b,stone,0xadafa5);
   treesAlong(96*k,-27,97*k,26,6,1.04);
   court(...P(k*88,157),91,69,3,k*.15,0xb68265,false);
   promenade(18*k,156,107*k,205,6);
   parking(...P(k*102,320),76,96);
   block(...P(k*106,240),67,40,3,k*.16,cinder);
   block(...P(k*51,242),38,23,2,k*.16,ash);
   promenade(k*151,266,k*12,277,7);
   treesAlong(k*135,197,k*46,200,8,1.04);
   promenade(k*151,369,0,374,10,road)
  }
  flat(...P(0,328),118,81,sage,0,.185);
  for(let k of [-1,1])promenade(k*51,286,-k*51,367,5);
  disk(...P(0,325),17,17,.293,0,ash);
  disk(...P(0,325),12,12,.314,0,pond);
  for(let k of [-1,1]){
   for(let n=0;n<24;n+=4){
    const [x,y]=P(k*137,125+n*8.5);
    slab(x,y,.25,.24,.18,5.52,0x454951);
    slab(x,y,1.16,.44,5.7,.19,0xf7d185)
   }
   for(let y of [149,222,335])promenade(k*157,y,k*127,y,4,ash,.275);
   for(let y of [-43,-21,17])promenade(k*157,y,k*122,y,5,ash,.229)
  }
  for(let [x,y,u,v] of [[-238,-91,-237,-337],[-219,-342,33,-343],[65,-328,70,-128],[93,-108,174,-101],[-226,254,-221,376],[184,107,178,380]]){
   for(let i=0;i<79;i++){
    const t=rnd(),p=P(x+t*(u-x)+18*rnd()-9,y+t*(v-y)+19*rnd()-10);
    disk(...p,6+rnd()*10,4+rnd()*7,.099+rnd()*.025,0,0x6b8041,t,0x75864f,9);
    tree(...p,.45+rnd()*.97)
   }
  }
  for(let [x,y,u,v] of [[-223,-60,-221,260],[-220,-359,57,-350],[52,-329,45,-153],[-216,383,-29,390],[120,397,180,343]]){
   plant(...P(x,y),...P(u,v),92,32,1.51)
  }

 }else if(id==='flagstaff'){

  // A prism along a free 3D vector, for steelwork, ribs and rails.
  function azBeam(p,q,r,c,steps=4){
   const [x,y,z]=q.map((v,i)=>v-p[i]),d=Math.hypot(x,y,z),u=Math.atan2(y,x);
   if(d<.001)return;
   const pts=k=>Array.from({length:steps},(_,i)=>{
    let t=tau*(i+.5)/steps,a=r*cos(t),b=r*sin(t);
    return [k[0]-a*sin(u)-b*cos(u)*z/d,k[1]+a*cos(u)-b*sin(u)*z/d,k[2]+b*Math.hypot(x,y)/d];
   });
   connect(pts(p),pts(q),c);
  }
  function azWalk(points,w,col,z){
   for(let i=1;i<points.length;i++){
    link(...points[i-1],...points[i],w,col,z);
    if(i<points.length-1)disk(...points[i],w/2,w/2,z+.012,0,col,0,col,12)
   }
  }

  // Lettering in the vertical plane of the entry masonry.
  function azLetters(text,x,y,z,width,height,color){
   const glyph={A:'062046 1333',B:'06003041122303133344553606',C:'410011053646',D:'06003041453606',E:'40000646 0313',F:'400006 0333',G:'410010010536463323',H:'0006 4046 0343',I:'0040 2026 0646',L:'000646',M:'0600234046',N:'06004640',O:'100105163645413010',P:'06003041423303',R:'06003041423303 2346',S:'40100102133344453606',T:'0040 2026',U:'000516364540',V:'002640',W:'0006234640',Y:'002340 2326',Z:'00400646'};
   const w=width/text.length;
   for(let i=0;i<text.length;i++)for(let line of (glyph[text[i]]||'').split(' ')){
    let last;
    for(let j=0;j<line.length;j+=2){
     let p=[x-width/2+w*(i+.135+.18*Number(line[j])),y,z+height*(1-Number(line[j+1])/6)];
     if(last)azBeam(last,p,height*.084,color);last=p;
    }
   }
  }
  function azFlag(x,y,h,mode=0){
   slab(x,y,.38,.38,0,h,0xbac5c8);dome(x,y,.38,.38,.35,0xc5924c,0,h);
   let top=h-.7, w=h*.43;
   const p=(u,v)=>[x+w*u,y+.65*sin(u*7)+.13*v,top-w*.55*v-.84*u+.35*sin(6*u)];
   for(let j=0;j<17;j++)for(let i=0;i<13;i++){
    let c=mode&&id==='philadelphia'?(Math.hypot(j-8,i-6)<2.5?0xe2ae63:0x14295c):mode?(i<6?(j%3===0?0xd4a859:0xb54132):0x1a3a65):j<7&&i<7?0x133057:i%2?white:0xb3363a;
    quad(p(j/17,i/13),p((j+1)/17,i/13),p((j+1)/17,(i+1)/13),p(j/17,(i+1)/13),c)
   }
  }

  const rock=0x988b77,earth=0xb8a089,copper=0xb76b40,wood=0x925b40,cedar=0x6c4130,steel=0x52575c,blue=0x47677b,beige=0xd7c7ad;

  // Scalloped edges leave the existing forest visible between the drives.
  const yard=[[0,206],[-67,219],[-115,182],[-173,187],[-202,175],[-241,159],[-265,115],[-274,28],[-277,-155],[-265,-220],[-233,-245],[-164,-234],[-84,-245],[25,-243],[125,-239],[197,-238],[234,-237],[274,-216],[275,-124],[287,-33],[264,89],[252,140],[189,175],[118,162],[97,171],[68,205]];
  for(let i=0;i<yard.length;i++)tri([0,0,.084],[...yard[i],.084],[...yard[(i+1)%yard.length],.084],0xa19163,1,false);

  for(let [x,y,w,d] of [[-145,3,195,135],[160,27,180,140],[0,-133,243,99],[0,99,117,75]])flat(x,y,w,d,earth,0,.124);
  // Entry court overlooking a long green at the heart of the academic village.
  flat(0,-7,126,163,beige,0,.19);
  flat(0,0,100,124,lawn,0,.235);
  for(let j=0;j<5;j++)flat(0,-48+j*24,99,10,0x86974f,0,.26);
  for(let k of [-1,1]){
   azWalk([[k*9,256],[k*9,147],[k*15,125],[k*43,110],[k*109,113],[k*200,115],[k*250,100],[k*262,51],[k*267,-206],[k*231,-234],[0,-234]],13,road,.28);
   azWalk([[k*23,252],[k*23,167],[k*33,128],[k*53,92],[k*53,-110]],5.5,beige,.29);
   link(k*50,9,k*239,9,10,stone,.26);
   link(k*57,-80,k*241,-80,9,stone,.28);
   for(let j=0;j<9;j++){
    let y=-61+j*17;
    tree(65*k,y,1.32);
    tree(47*k,y,.62);
    slab(57*k,y,.33,.33,.3,5.9,0x474038);slab(57*k,y,.69,.69,6.2,1.04,0xffcd86);
   }
   for(let j=0;j<16;j++)tree(k*(.4+rnd()*.93),167+j*4.3,.33);
   for(let j=0;j<26;j++)if(j<2||j>14)tree(k*(29+rnd()*12),140+j*4.4,.67+rnd()*.31)
  }
  // Stone piers, a weathered steel gate canopy, and two flag standards.
  for(let k of [-1,1]){
   slab(40*k,165,43,4.5,.3,10.6,cedar);
   for(let j=0;j<9;j++)slab(k*(20.8+j*4.6),167.5,4.5,.51,.36,10,copper);

   for(let i=0;i<15;i++){
    let u=i%2?1.3:2.47;
    slab(18*k,165,4,7.81,.27+i*.75,.71,0x90745b);
    slab(18*k-2.1+u/2,169,u,.38,.27+i*.75,.69,i%3?rock:beige);
    slab(18*k-2.05+u+(4.15-u)*.5,169,4.15-u,.38,.27+i*.75,.69,i%2?0xc19771:0x937558)
   }
   slab(k*.99,165,1.55,7,.3,11.8,wood);
   if(k===1)slab(0,165,45,6,11,1.17,cedar,0,copper);
   slab(k*12,165,20,8,11.9,.38,copper)
  }
  for(let j=0;j<4;j++)slab(0,163+j*1.6,44,.39,10.7,.33,0xe5a75a);

  let badge=oval(32,7,2.42,2.42,0,0,24).map(([x,z])=>[x,168.02,z]);
  for(let j=0;j<24;j++)tri([32,168.02,7],badge[j],badge[(j+1)%24],0x143e77);
  azLetters('NASA',32,168.17,6.43,4,1,white);
  azLetters('FLAGSTAFF AZ',40,168.11,2.29,19,1.1,0xf7d185);
  tri([42,168,5],[45,168,10],[48,168,5],beige);
  tri([43,168.05,5],[45,168.05,8.7],[47,168.05,5],cedar);
  azFlag(57,163,34);azFlag(68,163,28,1);
  // The armillary is a bronze sculpture at the head of the central green.
  disk(0,-73,21,20,.29,.5,stone);disk(0,-73,6.7,6.7,.78,1.4,rock);
  slab(0,-73,.62,.62,2,12,wood);
  for(let b of [0,.7,1.38]){
   const pt=t=>[7.2*cos(t),-73+7.2*sin(t)*sin(b),11+7.2*sin(t)*cos(b)];
   for(let j=0;j<38;j++)azBeam(pt(j*tau/38),pt((j+1)*tau/38),.36,0xd4a065)
  }
  dome(0,-73,3.2,3.2,3.2,0xae854c,0,10.1,16,6);
  for(let i=0;i<8;i++){
   const r=3.15*Math.cos(i*pi/16),R=3.15*Math.cos((i+1)*pi/16);
   connect(oval(0,-73,r,r,10.1-3.2*Math.sin(i*pi/16),0,24),
           oval(0,-73,R,R,10.1-3.2*Math.sin((i+1)*pi/16),0,24),0xa4794c)
  }
  // Framed atrium with a glazed three-storey front, skylights and a deep timber soffit.
  block(0,-139,113,48,4,0,copper,0xb7afa7);
  for(let k of [-1,1]){
   block(k*55,-123,24,39,4,0,cedar,0xaaa299);
   slab(k*34,-109,4,19,0,27,wood);
   slab(k*30,-105,.8,11,0,24,beige);
   slab(k*79,-120,23,33,.35,12,blue,0,rail)
  }
  slab(0,-109,60,12,0,24,blue);
  for(let i=-8;i<=8;i++)slab(i*3.64,-102.75,.36,.67,.3,23.7,steel);
  for(let i=1;i<=6;i++)slab(0,-102.5,60,.61,i*3.91,.4,i%2===0?0xe9bc7c:0x333330);
  slab(0,-114,74,35,24,2.1,wood,0,0xd1c9bb);
  for(let i=-2;i<=2;i++)slab(i*12,-114,7,19,26.2,.47,0x547287);
  slab(0,-98,29,10,5.4,1.1,copper);
  // Left academic block, glass corner lounge, and laboratory wings.
  block(-146,39,135,36,3,0,steel,0xc3bdb2);
  block(-174,-32,90,56,3,0,wood,0xb0b0a9);
  block(-101,-48,35,61,4,0,copper,rail);
  slab(-143,67,131,18,.2,11.8,blue);slab(-143,65,137,26,12,1.8,0x98948d,0,0xcac6bb);
  for(let x=-205;x<-77;x+=4.8)slab(x,76,.5,.95,0,12,wood);
  slab(-142,76,131,1.4,6,.52,beige);
  // East Moon Yard. A shallow folded roof folds down around a panoramic window.
  {
   const x=146,y=45;
   const p=(u,v,h)=>[x+u*(50+.35*h),y+v*(28+.075*h),h];
   for(let j=0;j<30;j++){
    const a=j/15-1,b=a+1/15;
    const h=t=>19+6*(1-t*t);
    for(let k of [-1,1]){
     quad(p(a,k,.6),p(b,k,.6),p(b,k,h(b)),p(a,k,h(a)),k>0?blue:rock,.82+.14*cos(j*5));
     azBeam(p(a,k,.6),p(a,k,h(a)),.41,steel);
     quad(p(a,k*1.17,h(a)),p(b,k*1.17,h(b)),p(b,k*1.17,h(b)+2),p(a,k*1.17,h(a)+2),wood);
     for(let z of [6,13])azBeam(p(a,k,z),p(b,k,z),.42,steel)
    }
    quad(p(a,-1.17,h(a)+2),p(b,-1.17,h(b)+2),p(b,1.17,h(b)+2),p(a,1.17,h(a)+2),0xaaa8a4,.95-.08*a);
    if(j%2===0)azBeam(p(a,-1.17,h(a)+2.1),p(a,1.17,h(a)+2.1),.26,0xbfc3c2)
   }
   for(let k of [-1,1]){
    quad(p(k,-1,.3),p(k,1,.3),p(k,1,21),p(k,-1,21),wood);
    azBeam(p(k,1,.3),p(k,1.14,20),3,copper)
   }
  }
  block(129,-37,91,51,3,0,copper);block(208,-36,59,50,3,0,wood);
  for(let k of [-1,1]){
   court(k*151,-141,98,88,3,k*.07,copper,false);
   block(k*65,-200,105,28,3,0,wood);
   parking(k*224,-151,41,109);
   plant(k*256,155,k*233,218,92,68,1.52);
   plant(k*293,-225,k*281,202,136,63,1.52);
   plant(k*22,-275,k*269,-276,126,79,1.86);
   plant(k*85,155,k*245,151,76,47,1.44);
   plant(k*72,89,k*232,92,41,12,1.3);
   plant(k*99,-86,k*230,-88,29,9,1.18);
  }
  disk(-153,-142,15,15,.25,8,steel);dome(-153,-142,16,16,15,0xf2f0ee,0,8);

  for(let k of [-1,1]){
   for(let j=0;j<3;j++){
    let u=22+j*10;
    link(k*u,-69,k*u,-111,3.2,beige,.36);
   }
   link(k*17,-68,k*50,-45,4,stone,.32);
   link(k*56,-69,k*157,-73,4,stone,.35);
   link(k*55,58,k*84,58,5,beige,.29);
   link(k*46,64,k*29,104,5,beige,.29);
   for(let y of [-91,-46,-24,26,53,72,90]){
    let x=43*k;
    for(let i=0;i<7;i++){
     let a=rnd()*tau;
     tree(x+rnd()*4*cos(a),y+rnd()*5*sin(a),.24+rnd()*.21)
    }
    slab(49*k,y,1.6,4.3,.3,1.03,wood,0,copper);
   }
   plant(k*74,-184,k*183,-189,38,10,1.23);
   plant(k*206,127,k*83,133,31,18,1.04);
   plant(k*238,23,k*243,81,22,14,1.31);
   plant(k*87,-4,k*231,-2,24,10,.72);
   for(let n=0;n<56;n++){
    let x=k*(30+210*rnd()),y=123+rnd()*83;
    if(y>152&&x*k<73)continue;
    let r=.5+1.57*rnd();
    dome(x,y,r*1.28,r,r*.88,n%3?rock:0xad8d71,rnd()*pi,.17,6,2)
   }
  }

  function people(x,y,X,Y,n,z=.38,spread=3){
   const a=Math.atan2(Y-y,X-x);
   for(let i=0;i<n;i++){
    const f=(i+.18+.64*rnd())/n,r=(rnd()-.5)*spread;
    const u=x+f*(X-x)-r*sin(a),v=y+f*(Y-y)+r*cos(a);
    pedestrian(u,v,z,.9+rnd()*.21,i%3);
    if(rnd()<.34)pedestrian(u+.89*sin(a),v-.94*cos(a),z,.92+rnd()*.15,(i+1)%3)
   }
  }
  function seat(x,y,a){
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   for(let k of [-1,1]){
    const [X,Y]=p(k*.88,0);slab(X,Y,.14,.55,.31,.53,0x474039,a)
   }
   for(let t of [-1,0,1]){
    const [X,Y]=p(0,.22*t);slab(X,Y,2.32,.19,.81,.086,0xbf8656,a)
   }
   const [X,Y]=p(0,-.28);slab(X,Y,2.3,.10,.90,.39,0xbe8154,a);
  }
  function bollard(x,y,h=1.24){
   slab(x,y,.2,.2,.25,h,0x534b43);slab(x,y,.205,.205,h+.24,.14,0xf7d185);slab(x,y,.23,.23,h+.38,.07,0x4a4a46)
  }
  function drift(x,y,w,d,n,arid=false){
   for(let i=0;i<n;i++){
    const a=rnd()*tau,v=Math.sqrt(rnd()),X=x+w*v*cos(a),Y=y+d*v*sin(a),s=.42+1.8*rnd();
    const c=arid?[0x8a924d,0x91965d,0xa08d68,0x85664e]:[0x475835,0x607943,0x6c8048,0x858b5c];
    dome(X,Y,s,s*.78,s*(.38+rnd()*.52),c[i%4],a,.15,6,2);
    if(i%8===0)tree(X,Y,.28+rnd()*.45)
   }
  }
  // A translucent-looking shelter with fins, shade slats and narrow tube supports.
  function shelter(x,y,w,d,a=0){
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   for(let j of [-1,1])for(let k of [-1,1]){
    const A=p(j*(w/2-1),k*(d/2-.5),.31),B=p(j*(w/2-.32),k*(d/2-.5),4.45);
    azBeam(A,B,.18,0x796447);
   }
   for(let k of [-1,1]){
    const [X,Y]=p(0,k*(d/2-.5));slab(X,Y,w,.27,4.19,.29,0x6a5849,a)
   }
   const n=Math.floor(w/.78);
   for(let i=0;i<n;i++){
    const [X,Y]=p((i-(n-1)/2)*w/n,0);slab(X,Y,.41,d,4.48,.19,0xb9936d,a)
   }
  }

  // Stone corbels and a three-dimensional entrance portal with directional lights.
  for(let k of [-1,1]){
   for(let j=0;j<22;j++){
    let x=k*(22+1.72*j);
    slab(x,168.014,.105,.16,.28,10.52,0x623826);
    if(j%4===0){
     slab(x,169.68,.72,.69,.3,.32,0x452f26);
     slab(x,169.6,.44,.41,.63,.22,0xffc060)
    }
   }
   slab(10*k,168.1,14.9,.48,11.13,.17,0xf7d185);
   for(let j=0;j<5;j++)flat(k*(5+j*2.1),139,1.16,5,0xe1daca,0,.42);
   for(let j=0;j<21;j++)flat(k*14.95,128+j*6,.17,4.2,0xe6e1dc,0,.355);
   for(let j=0;j<9;j++){
    flat(k*8.99,175+9*j,.14,4,0xe8e4db,0,.36);
    bollard(20*k,180+8*j,1.18);
   }
   for(let j=0;j<9;j++){
    const x=k*(40+j*21),y=111+.02*x;
    flat(x,y,7.8,.17,0xe4deca,0,.39);
   }
   for(let j=0;j<6;j++){
    const x=k*42,y=-38+17*j;
    seat(x,y,k*pi*.5);
   }
   for(let j=0;j<9;j++){
    let x=k*(36+7*j),y=188+4*sin(j*.52);
    drift(x,y,5,8,10,true)
   }
   drift(k*82,167,16,15,36,true);
   drift(k*89,95,14,8,16,true);
   drift(k*28,149,9,12,18,true);
   drift(k*206,167,50,28,42,true);
   drift(k*135,-232,84,16,38);
  }
  // Low fieldstone terraces along the green and street-facing workshop portal.
  for(let j=0;j<4;j++)slab(0,-88-j*1.47,40-2*j,1.52,.2,.26+.24*j,beige);
  for(let k of [-1,1]){
   slab(k*23,-97,8,8,1,3.5,wood);
   for(let j=0;j<4;j++)slab(k*23,-92.91,8,.32,1.63+j*.83,.19,beige);
   shelter(k*112,7,19,5,0);
   people(k*53,74,k*53,-65,24,.38,4);
   people(k*22,223,k*22,155,9,.39,2);
   people(k*165,8,k*69,8,14,.37,3);
   people(k*87,83,k*200,86,13,.37,2);
   people(k*19,92,k*45,77,6,.35,3);
  }
  people(-27,-79,27,-79,15,.94,5);
  people(-22,-12,22,5,7,.32,17);
  // Raised steel lintels and a floor-to-ceiling operations room screen.
  for(let j=0;j<11;j++){
   let u=(j-5)*3.1;
   slab(146+u,74.93,3.02,.24,3.48,7.1,0x213a53);
   for(let i=0;i<6;i++){
    let x=146+u+i*.46-1.1,h=4.24+1.6*sin(j*.57+i*.09)+.8*cos(i*.4);
    slab(x,75.11,.176,.15,h+.44,.28,0x93d4fc)
   }
  }
  for(let k of [-1,1]){
   azBeam([146+k*47,75,.4],[146+k*55,80,19],1.4,wood);
   azBeam([146+k*43,75,.4],[146+k*54,80,19],.42,copper)
  }
  for(let i=0;i<56;i++){
   let a=i*tau/56;
   azBeam([146+7*cos(a),75.34,5.8+3.8*sin(a)],[146+7*cos(a+.113),75.34,5.8+3.8*sin(a+.113)],.115,0x93d4fc)
  }
  // Observatory shell and equatorial shutter.
  for(let i=0;i<20;i++){
   const p=t=>[-153+16.2*cos(t),-142,8+15.1*sin(t)];
   azBeam(p(i*pi/20),p((i+1)*pi/20),1.07,0x5c6268)
  }
  arc(-153,-142,15.2,2.25,6.5,.7,0x89939e);

  // Central planted roundabout with inward-facing arrivals and crosswalks.
  disk(0,111,36,24,.34,0,road);
  disk(0,111,26,16,.35,.26,beige,0,0x89795b);
  disk(0,111,20,10,.62,0,0x716f46);
  for(let i=0;i<42;i++){
   let t=i*tau/42,a=rnd()*1.6+1;
   dome(20*cos(t),111+10*sin(t),a,a*.86,a*.79,i%2?0x9a8b6d:0x586346,t,.59,7,3);
   if(i%5===0)bollard(23*cos(t),111+13*sin(t),.94)
  }
  for(let i=-2;i<=2;i++)tree(i*5.4,111+rnd()*4,.59+rnd()*.36);
  for(let i=-7;i<=7;i++)flat(i*1.8,89,1,3.9,0xe5d9bf,0,.43);
  for(let k of [-1,1]){
   azWalk([[k*7,160],[k*8,139],[k*19,131],[k*28,123]],.24,0xeadca6,.49);
   for(let j=0;j<15;j++){
    const y=56-j*7;
    const x=k*(66+3*cos(j*.8));
    for(let n=0;n<4;n++){
     const r=.4+.88*rnd();
     dome(x+rnd()*7,y+1.25*n,r,1.12*r,.54*r,j%2?0x827b58:0x665c3e,rnd()*pi,.27,6,2)
    }
   }
   for(let y=135;y<247;y+=13)drift(k*(44+rnd()*29),y,12,7,12,true)
  }
  // Sunshades and exposed roof struts under the curved Moon Yard eave.
  for(let i=-8;i<=8;i++){
   const x=146+i*6.79,h=24.98-i*i*.081;
   azBeam([x,74,h-1.1],[x,79,h-.3],.27,0xaa744f);
   azBeam([x,79,h-.32],[x,79,h+.6],.14,0xf7d185)
  }
  for(let x of [-193,-109]){
   shelter(x,82,15,5,0);seat(x,82,0);
  }

 }else if(id==='philadelphia'){

  // A prism along a free 3D vector, for steelwork, ribs and rails.
  function azBeam(p,q,r,c,steps=4){
   const [x,y,z]=q.map((v,i)=>v-p[i]),d=Math.hypot(x,y,z),u=Math.atan2(y,x);
   if(d<.001)return;
   const pts=k=>Array.from({length:steps},(_,i)=>{
    let t=tau*(i+.5)/steps,a=r*cos(t),b=r*sin(t);
    return [k[0]-a*sin(u)-b*cos(u)*z/d,k[1]+a*cos(u)-b*sin(u)*z/d,k[2]+b*Math.hypot(x,y)/d];
   });
   connect(pts(p),pts(q),c);
  }
  function azWalk(points,w,col,z){
   for(let i=1;i<points.length;i++){
    link(...points[i-1],...points[i],w,col,z);
    if(i<points.length-1)disk(...points[i],w/2,w/2,z+.012,0,col,0,col,12)
   }
  }

  // Lettering in the vertical plane of the entry masonry.
  function azLetters(text,x,y,z,width,height,color){
   const glyph={A:'062046 1333',B:'06003041122303133344553606',C:'410011053646',D:'06003041453606',E:'40000646 0313',F:'400006 0333',G:'410010010536463323',H:'0006 4046 0343',I:'0040 2026 0646',L:'000646',M:'0600234046',N:'06004640',O:'100105163645413010',P:'06003041423303',R:'06003041423303 2346',S:'40100102133344453606',T:'0040 2026',U:'000516364540',V:'002640',W:'0006234640',Y:'002340 2326',Z:'00400646'};
   const w=width/text.length;
   for(let i=0;i<text.length;i++)for(let line of (glyph[text[i]]||'').split(' ')){
    let last;
    for(let j=0;j<line.length;j+=2){
     let p=[x-width/2+w*(i+.135+.18*Number(line[j])),y,z+height*(1-Number(line[j+1])/6)];
     if(last)azBeam(last,p,height*.084,color);last=p;
    }
   }
  }
  function azFlag(x,y,h,mode=0){
   slab(x,y,.38,.38,0,h,0xbac5c8);dome(x,y,.38,.38,.35,0xc5924c,0,h);
   let top=h-.7, w=h*.43;
   const p=(u,v)=>[x+w*u,y+.65*sin(u*7)+.13*v,top-w*.55*v-.84*u+.35*sin(6*u)];
   for(let j=0;j<17;j++)for(let i=0;i<13;i++){
    let c=mode&&id==='philadelphia'?(Math.hypot(j-8,i-6)<2.5?0xe2ae63:0x14295c):mode?(i<6?(j%3===0?0xd4a859:0xb54132):0x1a3a65):j<7&&i<7?0x133057:i%2?white:0xb3363a;
    quad(p(j/17,i/13),p((j+1)/17,i/13),p((j+1)/17,(i+1)/13),p(j/17,(i+1)/13),c)
   }
  }

  const charcoal=0x393841,cladding=0x66605d,cap=0xb6b2a9,bronze=0xc08c4f,trim=0xf7ce7f,glaze=0x465669;
  const y0=-53;
  // Deeply recessed central lobby and two splayed inscription panels.
  flat(0,3,381,350,0x83895e,0,.08);
  flat(0,12,178,308,stone,0,.142);
  function portal(x,y,w,h,d){
   const bands=[-1,-.56,-.34,0,.34,.56,1];
   const step=i=>[1,1,.21,.02,.21,1,1][i];
   const height=i=>h*[.96,.96,.91,1,.91,.96,.96][i];
   const pt=(i,t,zoff=0)=>[x+w*.5*bands[i]*(1.05-.085*t),y+d*step(i)+t*2,height(i)*t+zoff];
   for(let i=0;i<6;i++){
    const blend=(u,t)=>pt(i,t).map((v,k)=>v+(pt(i+1,t)[k]-v)*u);
    let panel=i===0||i===5;
    quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),panel?charcoal:glaze,panel?.94:.84);
    let n=panel?7:10;
    if(!panel){
     for(let j=0;j<=n;j++)azBeam(blend(j/n,.01),blend(j/n,1),.23,bronze);
     for(let j=1;j<=21;j++)azBeam(pt(i,j/22),pt(i+1,j/22),.16,j%5===0?trim:0x9d784c);
    }else{
     for(let j=1;j<=5;j++)azBeam(pt(i,j/6),pt(i+1,j/6),.09,cladding);
     for(let k=0;k<=n;k++)azBeam(blend(k/n,.04),blend(k/n,.99),.07,cladding);
     for(let k of [.10,.25]){
      quad(blend(.04,k-.029),blend(.96,k-.029),blend(.96,k+.029),blend(.04,k+.029),0xa48463);
      azBeam(blend(.01,k),blend(.98,k),.35,trim);
     }
    }
    let roof=(q,e,z)=>{let p=pt(q,1);return [x+(p[0]-x)*1.1,e?y-48:p[1]+5,p[2]+z]};
    quad(roof(i,0,0),roof(i+1,0,0),roof(i+1,1,0),roof(i,1,0),0x5e6875,.81+.06*(i%3));
    quad(roof(i,0,-1),roof(i+1,0,-1),roof(i+1,0,0),roof(i,0,0),bronze);
    azBeam(roof(i,0,-1.04),roof(i+1,0,-1.04),.18,trim);
    for(let j=1;j<=12;j++)azBeam(roof(i,0,.18).map((v,k)=>v+(roof(i,1,.18)[k]-v)*j/13),roof(i+1,0,.18).map((v,k)=>v+(roof(i+1,1,.18)[k]-v)*j/13),.12,cap);
    const rear=(i,t)=>[pt(i,t)[0],y-47,height(i)*t];
    quad(rear(i,0),rear(i+1,0),rear(i+1,1),rear(i,1),glaze);
    if(i===0||i===5){
     const k=i===0?0:6;
     quad(pt(k,0),pt(k,1),rear(k,1),rear(k,0),cladding);
     for(let j=1;j<7;j++)azBeam(pt(k,j/7),rear(k,j/7),.73,bronze)
    }
   }
   for(let i=0;i<7;i++)azBeam(pt(i,0),pt(i,1),i===3?.6:1.4,i===3?bronze:cap,6);
   for(let k of [-1,1]){
    let X=k*43.5;
    for(let [j,str] of (k===1?['HONOR','INTEGRITY','EXCELLENCE']:['GUARDIANS','OF','TOMORROW']).entries())
     azLetters(str,X,y+d+2.14,33-4*j,str.length*1.47,1.76,0xf7d185);
   }
  }
  portal(0,y0,112,48,20);
  // A low pair of gallery wings turns into residential courtyards.
  for(let k of [-1,1]){
   block(k*110,-70,102,41,4,0,charcoal,0x6b747d);
   slab(k*110,-50,103,6,19,2.1,bronze,0,charcoal);
   for(let j=0;j<=21;j++)slab(k*(61+4.55*j),-48,.54,1.21,.6,19,bronze);
   for(let j=0;j<4;j++)slab(k*110,-48,101,.52,2+4.3*j,.36,trim);
   court(k*126,36,81,134,4,k*-.05,0x706563,false);
   block(k*151,124,69,26,3,0,0x786658,0x596575);
   block(k*81,-135,135,26,3,0,0x75685a,0x67635f);
   link(178*k,-141,178*k,134,11,road,.18);
   parking(78*k,128,47,46);
   azWalk([[179*k,-141],[182*k,-157],[157*k,-167],[0,-167]],11,road,.21);
   azWalk([[178*k,134],[161*k,159],[110*k,165],[42*k,165]],12,road,.21);
  }
  // Long pools, fountain basins, lawn terraces and paired promenades.
  flat(0,53,120,183,0xc4b8a6,0,.246);
  for(let k of [-1,1]){
   for(let j=0;j<3;j++){
    let x=24*k,y=19+j*40;
    slab(x,y,34,37,.24,.51,0x827871);
    flat(x,y,32,35,0x437584,0,.795);
    for(let i=0;i<4;i++)flat(x,y+(i-1.5)*8,31,.21,0xa5caca,0,.83);
   }
   for(let j=0;j<8;j++){
    let y=-8+j*15;
    slab(k*59,y,9,12,.25,.35,0x728140);
    tree(k*59,y,1.28);
    tree(k*72,y-3,1.18);
    slab(k*47,y,.31,.31,.31,4,0x4a4946);
    slab(k*47,y,.8,.8,4.31,1.35,0xffdb89);
   }
   for(let y of [6,47,87,109]){
    let x=k*33;
    for(let j=0;j<7;j++){
     let a=tau*j/7;
     let reg;
     for(let i=0;i<=8;i++){
      let u=i/8,p=[x+2.4*u*cos(a),y+2.4*u*sin(a),1+u*(1-u)*16];
      if(reg)azBeam(reg,p,.13,j%3===1?0x93d4fc:0xaed5da);reg=p;
     }
    }
   }
   for(let i=0;i<2;i++)azFlag(k*(12+i*6),-11,23,i);
  }

  for(let j=0;j<8;j++){
   slab(0,-17-j*1.6,83-3*j,1.7,.3,.18+j*.26,cap);
   slab(0,-16.1-j*1.6,82-3*j,.16,.43+j*.26,.057,0xf7d185)
  }
  for(let x of [-36,-20,20,36]){
   for(let i=0;i<4;i++)slab(x,-17-i*3.2,.095,.095,.37+i*.52,1.11,bronze);
   azBeam([x,-16,1.43],[x,-28,3.4],.125,bronze)
  }
  // Tapered obelisk with an inset bronze plinth.
  let base=rect(0,91,20,11,0,.38),upper=rect(0,91,14,8,0,13);
  connect(base,upper,charcoal);quad(...upper,bronze);
  for(let [j,str] of ['UNITED STATES','SPACE','ACADEMY'].entries())azLetters(str,0,96.64,10-2.6*j,str.length*.96,1.43,0xf7d185);
  for(let k of [-1,1]){
   tri([-4,91+k*2.4,13],[4,91+k*2.4,13],[0,91,33],charcoal);
   tri([4*k,88.6,13],[4*k,93.4,13],[0,91,33],bronze);
  }
  slab(0,143,94,4,.36,5.3,0x59504b,0,cap);
  azLetters('UNITED STATES SPACE ACADEMY',0,145.22,2.17,81,2.83,0xf7d185);
  azLetters('HONOR   INTEGRITY   EXCELLENCE',0,145.17,.86,41,.78,0xdac7a4);
  for(let k of [-1,1])slab(k*49,143,5,5,.3,6.1,cap);
  for(let k of [-1,1]){
   plant(k*189,-134,k*189,138,95,14,1.42);
   plant(k*10,-182,k*186,-177,72,13,1.18);
   plant(k*50,151,k*6,154,24,5,.29);
  }

  function people(x,y,X,Y,n,z=.38,spread=3){
   const a=Math.atan2(Y-y,X-x);
   for(let i=0;i<n;i++){
    const f=(i+.18+.64*rnd())/n,r=(rnd()-.5)*spread;
    const u=x+f*(X-x)-r*sin(a),v=y+f*(Y-y)+r*cos(a);
    pedestrian(u,v,z,.9+rnd()*.21,i%3);
    if(rnd()<.34)pedestrian(u+.89*sin(a),v-.94*cos(a),z,.92+rnd()*.15,(i+1)%3)
   }
  }
  function seat(x,y,a){
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   for(let k of [-1,1]){
    const [X,Y]=p(k*.88,0);slab(X,Y,.14,.55,.31,.53,0x474039,a)
   }
   for(let t of [-1,0,1]){
    const [X,Y]=p(0,.22*t);slab(X,Y,2.32,.19,.81,.086,0xbf8656,a)
   }
   const [X,Y]=p(0,-.28);slab(X,Y,2.3,.10,.90,.39,0xbe8154,a);
  }
  function bollard(x,y,h=1.24){
   slab(x,y,.2,.2,.25,h,0x534b43);slab(x,y,.205,.205,h+.24,.14,0xf7d185);slab(x,y,.23,.23,h+.38,.07,0x4a4a46)
  }
  function drift(x,y,w,d,n,arid=false){
   for(let i=0;i<n;i++){
    const a=rnd()*tau,v=Math.sqrt(rnd()),X=x+w*v*cos(a),Y=y+d*v*sin(a),s=.42+1.8*rnd();
    const c=arid?[0x8a924d,0x91965d,0xa08d68,0x85664e]:[0x475835,0x607943,0x6c8048,0x858b5c];
    dome(X,Y,s,s*.78,s*(.38+rnd()*.52),c[i%4],a,.15,6,2);
    if(i%8===0)tree(X,Y,.28+rnd()*.45)
   }
  }
  // A translucent-looking shelter with fins, shade slats and narrow tube supports.
  function shelter(x,y,w,d,a=0){
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   for(let j of [-1,1])for(let k of [-1,1]){
    const A=p(j*(w/2-1),k*(d/2-.5),.31),B=p(j*(w/2-.32),k*(d/2-.5),4.45);
    azBeam(A,B,.18,0x796447);
   }
   for(let k of [-1,1]){
    const [X,Y]=p(0,k*(d/2-.5));slab(X,Y,w,.27,4.19,.29,0x6a5849,a)
   }
   const n=Math.floor(w/.78);
   for(let i=0;i<n;i++){
    const [X,Y]=p((i-(n-1)/2)*w/n,0);slab(X,Y,.41,d,4.48,.19,0xb9936d,a)
   }
  }

  // Bright brass registration marks, brass lintels, and inset entrance bays.
  for(let k of [-1,1]){
   for(let j=0;j<3;j++){
    let x=k*(4.5+j*8.24);
    slab(x,-43,7.63,3.25,.4,7.9,0x2b3844);
    for(let n=-2;n<=2;n++)slab(x+1.77*n,-41.18,.16,.27,0,8.3,bronze);
    for(let h of [3.45,6.95,8.2])slab(x,-41.16,7.34,.23,h,.24,0xd5ab6b);
    for(let j of [-1,1])slab(x+j*.26,-40.97,.086,.13,1.19,1.44,0xf7d185);
   }
   for(let i=0;i<9;i++){
    let x=k*(29+i*3.48);
    slab(x,-30.1,.4,.4,1.01,6.47,bronze);
   }
   slab(43*k,-30.14,32,1.05,7.37,.92,bronze);
   for(let c=0;c<5;c++){
    let x=k*(38+c*3.23);
    disk(x,-25,.93,.93,.25,.39,0x474342,0,trim,12);
    disk(x,-25,.44,.44,.65,.06,0xf7d185,0,0xf7d185,8);
   }
   slab(40*k,-101.67,11,.5,4,31,glaze);
   for(let i=0;i<7;i++)slab(40*k,-102.01,11.4,.26,7+4*i,.34,bronze);
   azBeam([k*56.3,-31.7,1.1],[k*53.8,-30.3,45.5],.34,0xf7d185);
   azBeam([k*33,-31.8,1.6],[k*30.5,-30.45,45.6],.22,0xf7d185);
  }
  slab(0,-37.75,53,10,8.39,.89,bronze,0,0x596166);
  slab(0,-32.6,52,.31,8.7,.21,0xf7d185);
  for(let j=-4;j<=4;j++)slab(6*j,-35.04,.27,.27,.3,8.33,bronze);
  for(let k of [-1,1]){
   for(let i=0;i<5;i++){
    let x=k*(7.27+i*.98);
    azBeam([x,-47.93,9],[x*1.2,-48.65,43],.18,0xf7d185);
   }
   // A line of glowing bollards flanks each pool. Recessed weirs catch the fountain jets.
   for(let j=0;j<18;j++){
    let y=3+j*6.64;
    bollard(42*k,y,1.11);
    if(y<79)bollard(6.09*k,y,.84);
   }
   for(let j=0;j<3;j++){
    let x=k*24,y=19+40*j;
    for(let t of [-1,1]){
     slab(x+t*16.21,y,.15,34,.77,.12,0x987446);
     slab(x,y+t*17.72,32,.19,.73,.19,0x987446)
    }
    for(let i=0;i<4;i++)slab(k*39.82,y-14.8+9.6*i,.3,.96,.78,.13,0xffc060);
   }
   // Dark stone sculpture and gold abstract orbital armature above the inscription.
   azBeam([k*4,93.5,13],[0,91.12,33],.118,0xc6a968);
   azBeam([k*10,96.56,.46],[k*7,95.05,13],.27,0xd4ae6e);
   for(let y of [6,47,87,109]){
    let x=k*33;
    for(let q of [2.7,3.3,3.89])arc(x,y,q,.065,.86,0,0x8dbbc6);
    disk(x,y,.37,.37,.81,.43,0xc7b29d,0,0x93d4fc,10)
   }
   // A hedge separates the walk from the academic courtyards.
   for(let j=0;j<27;j++){
    let y=-7+j*4.61;
    if(j%4!==0){
     slab(52*k,y,3,4.48,.24,.33,0xbfb194);
     for(let t of [-1,0,1])dome(52*k,y+t*1.29,1.45,1.18,.89,0x61723e,0,.43,9,3)
    }else seat(53*k,y,k*pi/2);
   }
   for(let i=0;i<3;i++){
    shelter(k*(105+i*21),100,14,5.1,-k*.05);
    drift(k*(104+i*21),91,9,4,12)
   }
   people(46*k,111,46*k,-4,23,.34,4.25);
   people(5*k,73,4*k,-5,12,.34,3.47);
   people(16*k,-6,57*k,-6,9,.36,2.36);
   people(40*k,135,11*k,135,8,.34,4.27);
   people(25*k,-29,5*k,-29,6,2.36,2);
   for(let i=0;i<44;i++){
    let x=k*(.5+i*1.13),y=149+1.27*cos(i*6);
    dome(x,y,.75,1,.76,i%4?0x688041:0x8a7447,0,.16,6,2);
   }
   for(let i=0;i<5;i++){
    drift(k*164,-151+79*i,22,9,21);
   }
   plant(k*201,-84,k*193,150,84,24,1.44);
   plant(k*53,164,k*166,163,42,17,1.12);
  }
  for(let a of [-.68,.57]){
   let p=t=>[2.35*cos(t)*cos(a)-.93*sin(t)*sin(a),94.2,17.4+2.35*cos(t)*sin(a)+.93*sin(t)*cos(a)];
   for(let i=0;i<33;i++)azBeam(p(i*tau/33),p((i+1)*tau/33),.092,0xf7d185)
  }

 }else{
  // For sites with no architectural imagery the existing site determines this
  // massing study. Coordinates and alignments are local to each location.
  const shade=0x9fa8a4, paver=0xcabda9, cladding=0xd8cbb9, charcoal=0x535960;
  function place(x,y,w,d,h,a=0,c=0xb1684f,tile=0xad5436){
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   slab(x,y,w,d,.1,h,c,a);
   const stories=Math.max(1,Math.round(h/3.6));
   const eave=h+.55,peak=eave+d*.29;
   slab(x,y,w+1,d+1,h,.54,stone,a);
   let L=w/2+.65,D=d/2+.75;
   for(let k of [-1,1]){
    quad(p(-L,k*D,eave),p(L,k*D,eave),p(L-D*.74,0,peak),p(-L+D*.74,0,peak),tile,k===1?.86:1);
    tri(p(k*L,-D,eave),p(k*L,D,eave),p(k*(L-D*.74),0,peak),tile,.76);
    for(let f=0;f<stories;f++){
     const n=Math.max(4,Math.round(w/3.7));
     for(let j=0;j<n;j++){
      let dx=(j+.5-n*.5)*w/n;
      let v=(d/2+.02)*k,z=1.2+f*h/stories;
      quad(p(dx-.81,v,z),p(dx+.81,v,z),p(dx+.81,v,z+1.93),p(dx-.81,v,z+1.93),white);
      v+=k*.09;
      quad(p(dx-.64,v,z+.15),p(dx+.64,v,z+.15),p(dx+.64,v,z+1.79),p(dx-.64,v,z+1.79),0x334654);
     }
    }
    const [X,Y]=p(0,k*(D+1));slab(X,Y,w*.25,2.65,h*.66,.6,stone,a);
    for(let j=-2;j<=2;j++){
     const [u,v]=p(j*w*.056,k*(D+2.1));slab(u,v,.4,.4,.12,h*.66,stone,a)
    }
    const [u,v]=p(k*w*.27,1.4);slab(u,v,2,2,h,peak-h+1.13,c,a)
   }
  }
  function square(x,y,w,d){
   flat(x,y,w+9,d+9,paver,0,.18);
   flat(x,y,w,d,0x778e52,0,.22);
   for(let k of [-1,1]){
    link(x-k*w/2,y-d/2,x+k*w/2,y+d/2,3,paver,.245);
    for(let i=0;i<9;i++)tree(x+k*(w/2-5),y-d/2+9+i*(d-18)/8,1.03)
   }
   disk(x,y,14,14,.26,0,stone);disk(x,y,9,9,.29,0,pond);
   spire(x,y,18,1.6,0xbc885c)
  }
  function line(x,y,X,Y,w=8){
   link(x,y,X,Y,w+3,0xa79f92,.26);link(x,y,X,Y,w,road,.28);
   let n=Math.hypot(X-x,Y-y)/13;
   for(let i=0;i<n-1;i++)link(x+(X-x)*i/n,y+(Y-y)*i/n,x+(X-x)*(i+.49)/n,y+(Y-y)*(i+.49)/n,.27,stone,.33)
  }
  function lab(x,y,w,d,rot=0){
   block(x,y,w,d,3,rot,white,shade);
   const v=(u,z)=>axis(x,y,u,0,rot,z);
   for(let t=-w*.45;t<w*.45;t+=9){
    const p=v(t,0);slab(p[0],p[1],5,d*.8,15.3,1.5,rail,rot,0x829eaa)
   }
   for(let k of [-1,1]){
    let q=axis(x,y,0,k*(d*.5+5),rot);slab(q[0],q[1],w*.42,11,5,.58,white,rot)
   }
  }
  if(id==='ca'){
   // Presidio Main Post. Long parade ground and the parallel brick barracks.
   flat(-19,-16,76,301,0x70804e,.01,.11);
   for(let i=0;i<5;i++){
    place(-102,-155+i*67,50,25,10,pi/2,0xb07154);
    place(-123,-155+i*67,34,15,9,pi/2,0x9e6043);
    for(let k of [-1,1])link(-82,-153+i*67+k*19,-59,-153+i*67+k*19,3.1,paver)
   }
   for(let i=0;i<3;i++)place(69,-108+i*90,67,17,8.5,pi/2,0xcfb99a);
   for(let j of [-1,1])avenue(-19+j*45,-163,-19+j*45,122,22,5);
   place(119,-141,72,23,10,0,0xb96c52);place(139,64,71,24,9,pi/2,0xcbbda5);
   for(let j=0;j<6;j++)place(192,-118+j*48,32,15,6,pi/2,0xceb48d);
   for(let y of [-169,143])link(-87,y,173,y,6);
   for(let j=0;j<38;j++)tree(-138-rnd()*41,-167+331*rnd(),1.59)
  }else if(id==='monroe'){
   for(let j=0;j<4;j++)place(10+j*43,-64,32,14,8,.19,0xc59a7d,0x565857);
   place(14,30,59,22,9,.16,0xd1b69d,0x6a6158);
   place(93,28,72,18,9,-1.32,0xb27456,0x5d5954);
   place(141,-20,52,19,12,.15,stone,0x7c7970);
   avenue(-63,50,72,-101,15,5);link(-22,6,144,24,4,paver);
   plant(-99,54,33,82,41,17,1.37);plant(-23,-42,139,-7,34,9,1.17)
  }else if(id==='sugargrove'){
   place(0,-10,65,26,9,-.54,stone,0x83817b);place(-42,36,67,23,10,1.41,stone,0x8c8980);
   place(81,1,73,19,9,1.03,0xdad5c4,0x929494);
   for(let k=0;k<4;k++)place(37+k*47,98,35,19,7,.23,0xbc8968,0x807369);
   avenue(-22,76,179,68,19,6);block(43,-89,64,22,3,.8,stone);
   plant(-91,-99,-95,91,61,36,1.82)
  }else if(id==='wa'){
   // The horizontal green terraces of the former Weyerhaeuser campus.
   for(let j=0;j<5;j++){
    const w=327-j*19,d=71-j*6,z=j*4.22;
    slab(0,-3*j,w,d,z+.1,4.09,glass);
    slab(0,-3*j,w+4,d+3,z+4.07,.5,0x938e79,0,0x48653b);
    for(let k=0;k<45;k++){
     let x=(rnd()-.5)*w;
     dome(x,d*.5-3*j,2.6,1.2,.92,0x586a39,0,z+4.56,6,3)
    }
    for(let k=-1;k<2;k+=2)for(let i=-w/2;i<w/2;i+=6)slab(i,d*.5*k-3*j,.45,.66,z+.25,3.84,0x948674)
   }
   for(let j=0;j<3;j++){
    parking(-101-j*51,124,39,155);parking(93+j*52,-111,38,134);
    plant(-122-j*52,50,-122-j*52,212,17,9,1.45);
    plant(69+j*52,-42,69+j*52,-178,17,9,1.35)
   }
   plant(92,64,92,212,52,57,1.88);plant(-61,-68,-61,-196,72,72,1.97);
   link(-167,0,-273,0,8);link(164,0,234,0,9)
  }else if(id==='ut'){
   block(41,19,111,36,3,0,cladding);
   block(153,19,66,65,4,0,white);
   block(-72,-5,45,29,2,0,stone);
   avenue(-111,-39,194,-39,25,6);parking(-32,98,214,48);
   court(63,-116,94,85,3,0,stone,false);link(69,-79,69,-8,7);
   disk(151,-80,23,23,.22,0,paver);dome(151,-80,16,16,17,white);
  }else if(id==='la'){
   block(-120,-68,107,32,3,0,stone);block(-97,13,71,43,4);
   place(18,-6,82,25,14,pi/2,0xd1b78e,0xb7af91);square(-32,12,48,125);
   for(let k=0;k<2;k++)court(103,24-k*107,78,82,4-k,0,stone,k===0);
   avenue(-167,79,180,79,25);lab(-72,128,94,45);plant(-147,-122,131,-122,44,26,1.56)
  }else if(id==='innovation'){
   block(0,0,84,60,4,0,0xbc8c68);
   block(114,-14,71,51,4,0,0xb88161);block(63,12,46,18,2);parking(49,-76,162,45);
   avenue(-48,54,139,54,19,6);square(22,94,88,47);
   plant(-94,-81,-96,113,95,38,1.44)
  }else if(['langley','moffett','wallops','falcon','auburn','kaysville'].includes(id)){
   if(id==='kaysville'){
    for(let i=-2;i<=2;i++){
     block(i*44,-53,68,21,2,pi/2,0xb6b89b,0x9daca4);
     for(let k=0;k<6;k++)link(i*44-14+k*5,10,i*44-14+k*5,124,3,0x658047)
    }
    avenue(-124,-7,133,-7,23,6);place(-137,-52,64,28,8,1.57,stone,0x847366)
   }else if(id==='falcon'){
    for(let i=0;i<3;i++)block(-63,99-98*i,111,42,i+2,0,0xc8906c);
    avenue(0,-142,0,141,28,6);lab(63,56,66,50);
    parking(74,-55,107,121);line(-158,-56,0,-56)
   }else if(id==='auburn'){
    for(let j=-1;j<2;j++){
     lab(32,93*j,144,61);
     block(-72,93*j,41,48,2,0,0xb37559)
    }
    line(-120,-156,-120,156);parking(144,0,54,233);
    plant(-148,-136,-148,130,26,17)
   }else if(id==='moffett'){
    for(let j=-1;j<=1;j++){
     const x=j*92;lab(x,-49,74,97);
     for(let k=0;k<4;k++)dome(x, -84+k*22,34,10,5,rail,0,16,20,4);
    }
    avenue(-146,21,143,21,20,8);block(0,77,143,46,3,0,stone);parking(116,79,64,62)
   }else if(id==='wallops'){
    lab(-38,-52,109,62);block(99,-42,82,42,3,.3);
    disk(82,64,32,32,.17,6,glass);dome(82,64,32,32,29,white,0,6);
    avenue(-141,11,135,11,23,5);parking(-55,63,129,63)
   }else{
    lab(2,-3,99,64,.3);lab(111,-80,98,34,.3);
    for(let k of [-1,1])block(k*93,75,88,39,3,.3,cladding);
    dome(-102,-65,37,37,29,rail);
    line(-161,-34,143,62);plant(6,-94,147,-45,29,10)
   }
  }else if(site.code==='NV'){
   const index=['northlv','mesquite','laughlin','nellis'].indexOf(id);
   const r=[154,144,184,158][index];
   disk(0,0,r+67,r+40,.11,0,0xb69b72);
   for(let k of [-1,1]){
    let a=(k>0?0:pi);
    crescent(0,0,r,29,3+index%2,a-.78,a+.78);
    arc(0,0,r-37,11,.22,0,stone,a-.82,a+.82);
    for(let i=0;i<3;i++)block(k*(76+i*91),-r-48,73,48,2,k*.18)
   }
   wing(0,12,137,68,24);avenue(0,49,0,241,17,11);
   if(index<2)field(-278,73);else lab(-283,0,84,112);
   if(index===2||index===1)launchHall(263,77,.48);else parking(286,58,77,141);
   for(let k of [-1,1]){plant(42*k,188,231*k,154,39,37);line(51*k,242,317*k,214)}
   if(index===0||index===3)spire(0,-86,62,6,white,11);
   if(index===1)disk(0,-86,48,21,.25,0,pond)
  }else{
   const ip=['al','tn','grissom','leap','purdue','indy','bridgeport','sterling','heritage','schriever','powers','eagle','md'].indexOf(id);
   const c=[0xc49a75,0xc2a279,stone,0xac785a,0xb17960,rail,0xc18965,stone,0xc09c64,white,0xca966e,stone,cladding][ip];
   const dry=['sterling','heritage','schriever','powers','eagle'].includes(id);
   const r=ip%3, green=dry?0xb4a37c:0x728151;
   const width=208+r*13;
   // Staggered edges with tree belts and a perimeter drive.
   disk(0,-2,width+21,193,.08,0,green);
   for(let k of [-1,1]){
    const x=k*width;
    line(x,-124,x,118);line(x,118,x*.72,175);line(x*.72,175,k*5,175);
    line(x,-124,x*.72,-186);line(x*.72,-186,0,-186);
    plant(x+14*k,-141,x+14*k,139,77,24,dry?.91:1.33);
    plant(x*.63,-199,14*k,-199,49,26,dry?.9:1.39);
    avenue(k*49,-88,k*49,144,18,6);
    link(k*44,-9,x,-9,7,paver);
    if(['bridgeport','heritage','indy','powers'].includes(id)){
     const a=k>0?0:pi;
     crescent(0,0,134,37,3+ip%2,a-.85,a+.85,c);
     arc(0,0,171,7,.2,0,paver,a-.85,a+.85);
     for(let j=-1;j<=1;j++){let t=a+j*.63;link(78*cos(t),78*sin(t),118*cos(t),118*sin(t),4)}
     plant(k*96,-71,k*96,65,24,13)
    }else if(['tn','leap','eagle','sterling'].includes(id)){
     for(let j of [-1,1])court(k*(123+r*7),-6+j*63,96+r*8,86,3+((ip+j+1)%2),0,c,j===1);
     plant(k*183,-84,k*183,87,22,9)
    }else{
     for(let j of [-1,1])block(k*137,-11+68*j,86,j<0?44:38,ip%3+2,k*.25*j,c);
     block(k*87,-9,88,23,4,pi/2,c);
     link(k*102,-118,k*102,104,5);plant(172*k,-15,172*k,36,11,17)
    }
    link(k*123,131,k*49,131,5);parking(k*112,142,107,39)
   }
   square(0,-4,76,154);
   if(id==='al'||id==='grissom'||id==='md')launchHall(0,-123);
   else if(id==='tn'||id==='bridgeport'||id==='schriever'||id==='purdue')wing(0,-126,139,65,23,0,c,true);
   else lab(0,-126,116,48);
   if(['al','eagle','purdue','powers'].includes(id))dome(264,24,44,52,29,white);
   else if(['grissom','indy','bridgeport','sterling'].includes(id))field(273,12);
   else if(['tn','leap','heritage'].includes(id))block(-276,-17,154,51,2,pi/2,c);
   if(['tn','bridgeport','md'].includes(id))disk(-235,186,52,36,.15,0,0x375d68);
   if(['al','schriever','grissom','powers'].includes(id))spire(0,98,43,4,white);
   avenue(0,83,0,218,12,11);gate(0,160)
  }
 }


 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('pigment',new T.Float32BufferAttribute(colors,3));
 geometry.setAttribute('surface',new T.Float32BufferAttribute(surfaces,1));
 return buildObject(site,geometry,trees)
}
export const modelLayer=()=>createLayer(make);
export {make};
