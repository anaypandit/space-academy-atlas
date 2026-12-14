import {westHouston} from './houston-west.js?v=7';
import {johnsonCenter} from './houston-jsc.js?v=7';
import {plan,landscape,neighborhoods,sports,groves} from './houston-plan.js?v=7';
import {houstonAxis} from './houston-axis.js?v=7';
import {houstonSouth} from './houston-south.js?v=7';
import {tempe} from './tempe.js?v=7';
import {setupRoom} from './room-renderer.js?v=7';
import {airfield} from './airfield.js?v=7';
import {buildObject,modelLayer as createLayer} from './materials.js?v=7';
import * as T from './three.js';
// Coordinates in metres. Local X points east, Y points south, Z is height.
const pi=Math.PI,tau=2*pi,deg=pi/180,cos=Math.cos,sin=Math.sin;
const stone=0xded8c9, white=0xf6f8f8, glass=0x547c91, rail=0xb5c5c8,
 lawn=0x738956, pavement=0xada894, pond=0x4b8796, dark=0x384957,
 gold=0xd2a377, sage=0x7f9464, road=0x65696a, rust=0xb65d39;
const colors=new Map();
function rgb(c){if(!colors.has(c)) colors.set(c,new T.Color(c));return colors.get(c)}
const coincident=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<1e-8;
function make(site,room=null){
 const positions=[],colors=[],surfaces=[],trees=[],gardens=[],signs=[],marks=[],panes=[];
 let finish=-1;
 function withFinish(value,draw){const previous=finish;finish=value;try{return draw()}finally{finish=previous}}
 let seed=site.id.split('').reduce((x,c)=>x*13+c.charCodeAt(0),83)>>>0;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function tri(a,b,c,col,light=1,shadow=true){
  if(coincident(a,b)||coincident(a,c)||coincident(b,c))return;
  const tint=rgb(col),R=col>>16&255,G=col>>8&255,B=col&255;
  const z=Math.max(a[2],b[2],c[2]);
  const dz=z-Math.min(a[2],b[2],c[2]);
  let material=0;
  if(z<.8){
   if(G>R*1.04&&B<G*.88)material=2;
   else if(dz<.0001&&B>R*1.19&&B>=G*.94)material=5;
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
  if(finish!==-1)material=finish;
  const k=light<1?.77+.23*light:Math.min(light,1.2);
  if(material===17){
   for(let point of [a,b,c])panes.push(...point,tint.r,tint.g,tint.b,17);
   return
  }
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

 function shrub(x,y,z,width,height,type=0){
  gardens.push([x,y,z,width,height,type,Math.abs(Math.sin(x*73.4+y*57.2))])
 }
 function lampPool(x,y,r=2.8,brightness=.65){
   marks.push([x,y,r,r,brightness,0,1])
 }
 function signage(text,x,y,z,width,height,a=0,hex=0xffffff){
  signs.push({text,x,y,z,width,height,a,hex})
 }
 // Continuous loft across car body sections, with recessed tires, wheel hubs,
 // door glass, pillars, running lights and license recess.
 function motorcar(x,y,z=.30,a=0,paint=0x717d89,van=false){
  if(z<1.25){
   marks.push([x,y,1.61,3.46,.93,a],[x,y,1.29,2.76,.9,a]);
   for(const side of [-1,1])for(const end of [-1,1]){
    const [tx,ty]=axis(x,y,.88*side,1.51*end,a,0);
    marks.push([tx,ty,.42,.62,.78,a])
   }
  }
  const p=(u,v,h)=>axis(x,y,u,v,a,h+z);
  const body=van?[
   [-2.43,.86,.28,1.94],[-2.26,.97,.21,2.26],[-1.92,1.03,.17,2.38],[1.67,1.04,.17,2.38],[2.0,1.02,.2,2.34],[2.23,.97,.20,2.12],[2.49,.86,.27,1.41]
  ]:[[-2.31,.74,.33,.79],[-2.17,.88,.21,1.01],[-1.77,.94,.19,1.07],[-1.51,.95,.18,1.16],[-1.03,.94,.19,1.43],[-.65,.94,.16,1.50],[.25,.94,.16,1.48],[.49,.93,.16,1.42],[1.24,.92,.18,.99],[1.63,.93,.2,.94],[2.05,.865,.22,.87],[2.31,.734,.29,.71]];
  const row=([v,r,lo,h],k)=>{
   const s=van?.93:.813,waist=Math.min(h*.90,van?.79:.965);
   return [p(k*r*.81,v,lo),p(k*r*.97,v,lo+.14),p(k*r,v,waist-.07),p(k*r*.95,v,waist),p(k*r*s,v,h-.062),p(k*r*(s-.12),v,h-.009),p(0,v,h+.025)]
  };
  for(let k of [-1,1]){
   for(let i=1;i<body.length;i++){
    let r=row(body[i-1],k),q=row(body[i],k);
    for(let j=0;j<6;j++){
     const window=(van?i>=2&&i<=5:i>=4&&i<=8)&&j===3||j>=4&&(van?i===1||i===6:i===4||i===8);
     withFinish(window?13:j===0?9:7,()=>quad(r[j],q[j],q[j+1],r[j+1],window?0x1b2934:j===0?0x242729:paint))
    }
    if((van&&i===3)||(!van&&i===6)){
     let v=van?-.12:-.24,xx=k*(van?1.003:.897);
     withFinish(9,()=>quad(p(xx,v-.065,van?.72:.931),p(xx,v+.065,van?.72:.931),p(k*(van?.985:.78),v+.06,van?2.318:1.467),p(k*(van?.985:.78),v-.06,van?2.318:1.467),0x1a1b20))
    }
   }
   if(van){
    // The shuttle has a broad tinted windscreen and wraparound black seal.
    const panel=(v,h,r)=>p(r,k*v,h);
    const wind=k<0?[[2.46,.826,.82],[2.46,1.92,.83],[2.31,2.22,.86]]:[[2.526,.83,.82],[2.526,1.415,.82],[2.269,2.14,.88],[2.167,2.224,.871]];
    for(let j=1;j<wind.length;j++){
     const [v,h,w]=wind[j-1],[V,H,W]=wind[j];
     withFinish(13,()=>quad(panel(v,h,-w),panel(v,h,w),panel(V,H,W),panel(V,H,-W),0x1b2c3a));
     for(const q of [-1,1])withFinish(9,()=>quad(panel(v+.004,h,w*q),panel(v+.004,h,(w+.042)*q),panel(V+.004,H,(W+.042)*q),panel(V+.004,H,W*q),0x181d21))
    }
   }
   const edge=body[k<0?0:body.length-1];
   let l=row(edge,1),r=row(edge,-1);
   for(let j=0;j<6;j++)withFinish(7,()=>quad(l[j],r[j],r[j+1],l[j+1],paint));
   const trim=(u,v,w,d,b,h,c)=>{let [X,Y]=p(u,v,0);slab(X,Y,w,d,z+b,h,c,a)};
   withFinish(9,()=>trim(0,edge[0]+k*.01,1.04,.04,.32,.19,0x171a1c));
   withFinish(15,()=>trim(0,edge[0]+k*.045,.38,.02,.35,.15,0xb8b3a5));
   for(let side of [-1,1]){
    withFinish(k===1?10:9,()=>trim(side*.625,edge[0]+k*.021,.29,.07,van?.76:.56,.086,k===1?0xe7f4ff:0xbf2421));
    if(van){
     withFinish(9,()=>trim(side*.675,edge[0]+k*.041,.204,.063,.44,.354,0x252529));
     withFinish(k===1?10:9,()=>trim(side*.675,edge[0]+k*.082,.142,.04,.49,.264,k===1?0xdeeaff:0xc43227));
    }
    const circle=(xx,r)=>Array.from({length:16},(_,i)=>p(k*xx,side*(van?1.56:1.5)+r*cos(tau*i/16),.345+r*sin(tau*i/16)));
    const cap=(x,r,col,material)=>{
     const points=circle(x,r);
     withFinish(material,()=>{for(let j=0;j<16;j++)tri(p(k*x,side*(van?1.56:1.5),.345),points[j],points[(j+1)%16],col)})
    };
    const radius=van?1.058:.962;
    withFinish(9,()=>connect(circle(radius-.245,.345),circle(radius,.345),0x16171a));
    cap(radius,.345,0x18191a,9);cap(radius+.003,.24,0xadb2b9,7);cap(radius+.006,.177,0x3e4146,9);cap(radius+.009,.065,0xc1c4c6,7);
    for(let i=0;i<7;i++){
     const t=i*tau/7;
     const q=(r,a)=>p(k*(radius+.008),side*(van?1.56:1.5)+r*cos(a),.345+r*sin(a));
     withFinish(7,()=>quad(q(.04,t-.31),q(.23,t-.066),q(.23,t+.077),q(.04,t+.31),0x9b9fa4))
    }
   }
   withFinish(7,()=>trim(k*1,.87,.21,.175,van?1.4:1.03,.1,paint))
  }
 }
 const id=site.id;
 let addCampusLights=null;
 const panels=new Map();
 if(room){
  // All the sections of a curved display share one image and one draw call.
  const screenPanel=(src,points,uv)=>{
   if(!panels.has(src))panels.set(src,{position:[],uv:[]});
   const run=panels.get(src);
   for(const i of [0,1,2,0,2,3]){
    run.position.push(...points[i]);run.uv.push(uv[i][0],1-uv[i][1])
   }
  };
  const azBeam=atelier(0,0).beam;
  room.build({T,tri,quad,axis,rect,connect,slab,flat,link,oval,disk,arc,dome,tree,
    shrub,lampPool,signage,motorcar,atelier,withFinish,rnd,marks,azBeam,screenPanel});
 }else if(id==='tempe'){
  tempe({T,tri,quad,axis,rect,connect,slab,flat,link,oval,disk,arc,dome,tree,shrub,lampPool,signage,motorcar,atelier,withFinish,rnd,marks},{positions,panes,trees,gardens,signs});
 }else if(id==='ellington'){
  airfield({T,tri,quad,axis,rect,connect,slab,flat,link,oval,disk,arc,dome,tree,shrub,
    lampPool,signage,motorcar,atelier,withFinish,rnd,marks},
    {positions,panes,trees,gardens,signs});
 }else if(id==='tx'){
  // The architectural views guide the form. Dimensions and detailed layouts are estimates.
  const mica=0xdce2e5, limestone=0xe3ded2, bronze=0xb16f4c, lake=0x365a61,
   tinted=0x405667, path=0xb7aba0, edge=0xc4ced1, silver=0xc3cdd2;
  // Small-diameter round sections for the exhibits and rails.
  function pipe(a,b,r,c,n=7){
   const d=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
   const q=d.clone().cross(Math.abs(d.z)>.99?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize();
   const h=q.clone().cross(d);
   const ring=p=>Array.from({length:n},(_,i)=>new T.Vector3(...p).addScaledVector(q,r*cos(i*tau/n)).addScaledVector(h,r*sin(i*tau/n)).toArray());
   const m=ring(a),v=ring(b);connect(m,v,c);
   for(let i=0;i<n;i++){tri(a,m[i],m[(i+1)%n],c);tri(b,v[i],v[(i+1)%n],c)}
  }
  function prairie(x,y,z,s,seed){
   const straw=[0xa78e52,0x758041,0x66743c,0x8b9048,0x887341,0xbda367];
   shrub(x,y,z,s*1.36,.95*s,seed%7===1?2:seed%4===0?1:0);
   for(let j=0;j<6;j++){
    const a=(j+seed)*2.4,l=.56+.39*sin(j+seed),h=(.91-.55*l)*s*(.81+.33*cos(j*7.4+seed));
    const pt=(u,v,q)=>axis(x,y,u*s,v*s,a,z+q*h);
    const c=straw[(j+seed)%6];
    tri(pt(l*.28,-.11,0),pt(l*.28,.11,0),pt(l*.65,0,1),c);
    if(j%4===1)tri(pt(l*.51,-.04,.65),pt(l*.51,.04,.65),pt(l*.7,0,1.32),seed%3===0?0xd3b588:0xcfcd9b)
   }
  }
  const avoid=[];
  function protect(x,y,w,d,a=0){avoid.push([x,y,w*.5+5,d*.5+5,cos(a),sin(a)])}
  const api={T,tri,quad,axis,rect,connect,slab,flat,link,oval,disk,arc,dome,tree,shrub,
    lampPool,signage,motorcar,atelier,withFinish,rnd,marks,pipe,parking,protect,pavilion,roundLab};
  const land=landscape(api);
  function canopy(x,y,s){
   if(y>200&&y<315&&Math.abs(x)<54)return;
   if(y>390&&y<539&&Math.abs(x)<52)return;
   if(y>367&&y<493&&Math.abs(Math.abs(x)-(y<420?135-(y-367)*.7:100-(y-420)*.86))<13)return;
   if(Math.abs(x)<19||!land.clear(x,y,1.8*s))return;
   for(const [u,v,w,d,c,b] of avoid){
    if(Math.abs((x-u)*c+(y-v)*b)<w&&Math.abs((y-v)*c-(x-u)*b)<d)return
   }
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
     withFinish(14,()=>quad(p(u+.2,offset,.4),p(v-.2,offset,.4),p(v-.2,offset,h-.1),p(u+.2,offset,h-.1),c,.9-.16*side));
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
   const hole=bridge?14:9,depth=d*(bridge?.29:.48);
   const height=x=>h+rise*(x*2/w)**2;
   const v=(x,q,z=0)=>[x,y+q,height(x)+z];
   for(let s of [-1,1]){
    let span=w/2-hole-4;
    pavilion(s*(hole+span/2),y,span,d-5,f,0,h,false);
    for(let i=0;i<16;i++){
     const a=s*(hole+((w/2)-hole)*i/16),b=s*(hole+((w/2)-hole)*(i+1)/16);
     quad(v(a,-d/2),v(a,d/2),v(b,d/2),v(b,-d/2),mica,1-.12*i/16);
     quad(v(a,-d/2,-1.34),v(a,d/2,-1.34),v(b,d/2,-1.34),v(b,-d/2,-1.34),0xb5aa9b);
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
  }
  disk(0,-40,28,22,.38,0,0x687d48);
  // Polished hemispherical memorial on a planted island.
  withFinish(13,()=>{
   disk(0,-40,1.05,1.05,.33,11.9,silver);
   const line=t=>oval(0,-40,10.3*sin(t),10.3*sin(t),21.8-10.3*cos(t),0,58);
   for(let i=0;i<16;i++)connect(line(i*pi/32),line((i+1)*pi/32),0xcdcfce);
   disk(0,-40,10.3,10.3,21.77,.21,silver,0,silver,58);
  });
  disk(0,-40,9.9,9.9,22,0,0x6097af,0,0x6097af,58);
  for(let j=0;j<20;j++)tree(18*cos(j*2.4),-40+14*sin(j*2.4),.49+.35*rnd());
  for(let i=0;i<6;i++){
   const t=i*2.4,x=cos(t)*48,y=-46+43*sin(t);
   if(Math.abs(x)<14)continue;
   disk(x,y,9.4,5.9,.26,.17,0x6d7845,t);
   for(let j=0;j<4;j++)tree(x+5*cos(j*2.4),y+3*sin(j*2.4),.5+rnd()*.42);
  }
  for(let k of [-1,1]){
   pavilion(k*119,203,72,53,3,k*.47);
   if(k===1)pavilion(143,322,94,68,3,.33);
   else{
    pavilion(-160,293,92,16,3,-.24);pavilion(-150,347,92,16,3,-.24);
    pavilion(-107,310,16,31,3,-.24)
   }
  }
  const gardenSeed=seed;
  // A low grass drill field and the irregular limestone bank of the central lake.
  protect(51,55,65,43,-.17);
  flat(51,55,62,39,0x71884c,-.17,.309);

  for(let i=0;i<6;i++){
   const a=.12+.94*i,x=-33+99*cos(a),y=-39+67*sin(a);
   if(Math.abs(x)<14)continue;
   const ring=(s,z)=>Array.from({length:28},(_,k)=>{
    const t=k*tau/28,u=s*(1+.12*cos(t*3)+.12*sin(t*5));
    return axis(x,y,u*12.8*cos(t),u*9.21*sin(t),a,z)
   });
   const shore=ring(1,.421);
   connect(ring(1.13,.19),shore,0xb4a780);
   for(let j=0;j<28;j++){
    const [X,Y]=shore[j];
    tri([x,y,.546],shore[j],shore[(j+1)%28],0x6d7b45);
    shrub(X,Y,.41,2.75,1.7+.76*sin(j),j%4)
   }
   for(let j=0;j<5;j++)tree(x+5*cos(j*2.4),y+4*sin(j*2.4),.56+.23*cos(2.4*j))
  }
  for(let k of [-1,1]){
   for(let j=0;j<35;j++){
    const t=tau*j/35;
    shrub(k*39+21*cos(t),234+21*sin(t),1.89,3.46,1.06+.61*cos(3.1*j),j%4)
   }
   for(let j=0;j<63;j++){
    const x=11.58+1.17*cos(j*1.84),y=5+1.76*j;
    shrub(k*x,y,.39,2.48,.62+.47*Math.abs(sin(j)),j%4)
   }

   for(let i=0;i<3;i++){
    const y=160+k*(23.23-.21*i);
    slab(0,y,28.8,.2,12.4+.27*i,.11,limestone)
   }
  }
  // The bridge spans the water without a pier at the center. Glazed
  // walls on either side of its roof opening enclose the upper walkway.
  for(let k of [-1,1]){
   let y=160+k*23.2;
   const z=u=>5+7*Math.sqrt(Math.max(0,1-(u/14)**2));
   for(let i=0;i<28;i++){
    const x=i-14;
    withFinish(14,()=>quad([x,y,z(x)],[x+1,y,z(x+1)],[x+1,y,16.21],[x,y,16.21],0x516977));
    if(i%2===0)slab(x,y,.145,.26,z(x),16.31-z(x),silver)
   }
   slab(0,y,28.7,.63,16.92,.38,limestone);
   slab(14.22*k,160,.41,46.4,17.11,.22,limestone);
   slab(0,160+k*31.69,28.7,16.47,12.34,.32,0x8c857d)
  }
  seed=gardenSeed;
  // Nine nested portal frames. The arch reveals the waterway through its full depth.
  protect(0,363,120,94);
  for(let i=0;i<9;i++){
   let y=403-i*10,rx=45-1.06*i,ry=23-i*.35;
   function section(t,Y,outer){
    let s=t<.5?-1:1,u=Math.abs(t-.5)*2;
    if(outer)return [s*Math.min(57,u*85.5),Y,u<2/3?28.5:85.5*(1-u)];
    const t0=Math.max(0,(u-.52)/.48)*pi;
    return [s*(u<.52?(rx-14)*u/.52:rx-14+14*sin(t0)),Y,ry*(1+cos(t0))*.5]
   }
   for(let j=0;j<72;j++){
    const a=j/72,b=(j+1)/72;
    for(let u of [-1.6,1.6]){
     withFinish(15,()=>quad(section(a,y+u,true),section(b,y+u,true),section(b,y+u,false),section(a,y+u,false),0xe5dbcd,u<0?.74:.92))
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
  // Engraved lettering occupies the southwest pier of the first portal.
  ['UNITED','STATES','SPACE','ACADEMY'].forEach((word,i)=>{
   signage(word,-51.4+(word.length-6)*.59,404.72,14.9-1.93*i,1.19*word.length,1.67,0,0x996236)
  });
  for(let y=325;y<=405;y+=10)for(let side of [-1,1])flat(17*side,y,9,1.4,0xa99582,0,.431);
  flat(0,366,46,148,path,0,.30);
  for(let j=0;j<8;j++){
   const y=401.36-j*10;
   for(let k of [-1,1]){
    slab(49.6*k,y-3.4,3.2,6.9,.14,25.6,0xab9583);
    slab(40.15*k,y-3.4,12.4,6.9,24.18,1.61,0x897964);
   }
   slab(0,y-3.4,68.1,6.9,24.21,1.58,0xc7a782);
   flat(0,y-3.4,68.1,6.9,0xb89874,0,24.2)
  }
  flat(0,649,25,341,0xc88e6c,0,.341);
  flat(0,654,16,331,0x706f6b,0,.361);
  flat(0,656,3.88,321,0x697337,0,.377);
  withFinish(5,()=>{
   flat(0,656,2.16,317.84,0x628894,0,.394);
   for(let y of [497.08,814.92])disk(0,y,1.08,1.08,.394,0,0x628894,0,0x628894,30)
  });
  for(let k of [-1,1]){
   const y=656+158.92*k;
   arc(0,y,1.185,.237,.35,.23,limestone,k>0?0:pi,k>0?pi:tau);
   arc(0,y,1.99,.18,.35,.21,limestone,k>0?0:pi,k>0?pi:tau)
  }
  disk(0,470,28,28,.18,.165,0xb6a491,0,0xc58f72,72);
  disk(0,470,20.9,20.9,.369,0,0x696f74,0,0x696f74,64);
  disk(0,470,13,13,.39,0,0x648895,0,0x648895,56);
  arc(0,470,13.26,.83,.37,.22,limestone);
  arc(0,470,20.91,.42,.36,.13,limestone,pi-.24,tau+.24);
  arc(0,470,20.91,.42,.36,.13,limestone,.24,1.16);
  arc(0,470,20.91,.42,.36,.13,limestone,1.98,pi-.24);
  withFinish(15,()=>disk(0,470,5.3,5.3,.38,1.2,0x66554a));
  for(let k of [-1,1]){
   slab(k*8,652,.3,325,.3,.18,limestone);
   slab(k*1.185,656,.237,317.84,.32,.26,limestone);
   slab(k*1.99,656,.18,317.84,.31,.25,limestone);
   for(let j=0;j<36;j++){
    let y=496+j*1.86;
    flat(10.5*k,y,4.6,.028,0x835f4b,0,.366);
    prairie(k*(1.56+.12*cos(j)),y,.38,.86+.18*sin(j),j);
    prairie(k*(1.58+.12*sin(j)),y+.92,.38,.76+.17*cos(j),j+3);
    if(j<29){
     let x=k*(13.41+.4*cos(j));
     dome(x,y,1.52,1.65,1.04,0x637239,0,.24,7,3);
     prairie(x-k*.6,y,.52,1.27,j);
     if(j%3===1)tree(k*16.2,y,.74+.44*cos(j))
    }
   }
   for(let j=0;j<35;j++){
    const t=j*2.4,x=k*(25+3.1*sin(t)),y=426+j*1.95;
    prairie(x,y,.36,1.64+.52*cos(t),j);
    if(j%4===0&&y>466)tree(x+7*k,y,.89)
   }

   tree(k*19.8,494.74,1.96);
   for(let j=0;j<30;j++){
    const x=k*(15.3+rnd()*7.92),y=491+15*rnd();
    prairie(x,y,.23,1.11+rnd()*.52,j)
   }
   disk(k*30,438,19.48,23.5,.11,.18,0x6f8045,.12*k,0x6f8045,28);
   for(let i=0;i<38;i++){
    const t=.071+i*.091;
    const x=k*(30+19.3*cos(t)),y=437+23.1*sin(t);
    shrub(x,y,.294,2.54,1.09+.32*sin(3.1*i),i%4)
   }
   link(k*16,408,k*16,444,8,0xbd9074,.36);
   pavilion(k*79,381,41,20,2,0,10.8);
   for(let i=0;i<4;i++)motorcar(k*5.3,553+34*i+12*k,.38,k<0?pi:0,[0x7e898d,0x38414a,0xe1e4df,0x6c4236][i])
  }
  for(let j=0;j<9;j++)shrub(1.59*cos(pi*j/8),497.08-1.59*sin(pi*j/8),.389,.71,.49+.21*sin(1.1*j),j%3);

  // A bronze space suit, modeled as successive oval cross sections above the pool.
  const patina=0x906043,cuff=0xb4794c;
  const cast=(segments,c)=>{
   let prev;
   for(let [x,y,z,w,d] of segments){
    const row=oval(x,y+470,w,d,z,0,18);
    if(prev)connect(prev,row,c);
    prev=row
   }
  };
  withFinish(12,()=>{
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
  cast([[0,1,9.35,.54,.26],[0,1,9.97,1.14,.69],[0,1,10.53,1,.5],[0,1,10.71,.52,.16]],0x74482b);
  withFinish(13,()=>cast([[0,1.18,9.41,.47,.18],[0,1.25,9.61,.92,.39],[0,1.3,9.98,1.05,.49],[0,1.3,10.4,1,.4],[0,1.22,10.64,.54,.17],[0,1.1,10.67,.22,.06]],0x976335));
  for(let k of [-1,1]){
   const off=k>0?.42:-.21;
   for(let l=0;l<4;l++){
    const x=k*(.82-l*.018),w=.738+.044*sin(l);
    disk(x,470+off,w,w,3.86+l*.19,.105,0x754021,0,cuff,12);
    disk(k*2.09,470.35,.57,.51,6.92+l*.21,.11,patina,0,cuff,12);
    slab(k*(.14+l*.14),471.19,.091,.15,7.69,.33,0xd8a369)
   }
   disk(k*.94,470+off+.41,.69,1.22,2.04,.11,patina,0,patina,16);
   slab(k*1.04,470.83,.54,.35,6.44,.61,patina);
   slab(k*1.06,471.045,.32,.12,6.58,.34,0xd6a65d);
   for(let i=0;i<10;i++){
    const pt=t=>[k*(1.07+.97*sin(pi*t*.67)),471.09-1.35*t,6.7-.61*sin(t*pi)];
    pipe(pt(i/10),pt((i+1)/10),.094,0x613e28)
   }
  }
  for(let i=-2;i<=2;i++)slab(i*.45,471.03,.26,.18,5.75,.27,patina);
  slab(0,471.14,.93,.14,7.04,.27,0xd7b476);
  slab(.3,471.12,.45,.088,8.59,.15,0xd7b476);
  for(let k of [-1,1])for(let j=0;j<20;j++)tree(k*24,520+14*j,1.4);
  // The rover and astronaut share a bronze plinth in the arrival rendering.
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
  for(let k of [-1,1]){
   for(let x of [-8.1,-5.6,-3.1])pipe([x,471+k*1.55,2.75],[-5.45,471+k*1.32,4.07],.105,0xc59565);
   slab(-5.8+k*1.09,472.41,1.61,.12,3.62,.81,0x926138);
   for(let j=-1;j<=1;j++)slab(-5.8+k*1.09+j*.4,472.49,.047,.062,3.62,.81,0x704521)
  }
  });
  for(let i=0;i<18;i++){
   const t=tau*(i+.52)/18,x=13.2*cos(t),y=470+13.2*sin(t);
   const rim=t=>oval(x,y,.416*cos(t),.416*cos(t),1.034+.416*sin(t),0,12);
   disk(x,y,.244,.244,.55,.14,0x938673,0,limestone,12);
   for(let j=0;j<8;j++)connect(rim(pi*(j/8-.5)),rim(pi*((j+1)/8-.5)),0xe6d8bc)
  }
  // Plaza steps and terraced gardens on both sides of the central watercourse.
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    const r=8+3.54*j;
    arc(39*k,234,r,2.74,.35+j*.31,.36,0xaa967a,-pi*.93,pi*.71,0xc5b29a);
    arc(39*k,234,r,1.12,.65+j*.31,.41,0x70843f,-pi*.88,pi*.64)
   }
   for(let y=213;y<=440;y+=16){
    if(y>245&&y<313)continue;
    const x=k*13.33;
    slab(x,y,.41,.41,.19,1.29,0x54504a);
    slab(x,y,.41,.41,1.46,.19,0xf7d185);
    slab(x,y,.53,.53,1.65,.14,0x706962);
    slab(k*7.78,y,.5,15.92,.24,.31,limestone)
   }
   for(let i=11;i<48;i++){
    const y=281+i*2.85,x=k*(22+4*cos(i*.22));
    dome(x,y,1.86,2.42,1.18,[0x556a34,0x7b8345,0x9a884c][i%3],0,.24,6,3);
    for(let m=0;m<5;m++){
     const t=(i*17+m)*2.4,dx=x+k*(2.15+.61*cos(t)),dy=y+1.38*sin(t);
     const top=[dx-.43*cos(t),dy+.31*sin(t),1.25+.44*sin(t)];
     tri([dx-.21,dy,.27],[dx+.21,dy,.27],top,m%2?0x8d9560:0x78894a);
     tri([dx,dy-.28,.27],[dx,dy+.28,.27],top,0xa0915e);
    }
    if(i%4===0&&y<365)tree(x+3.7*k,y,k<0&&i===4?.31:.53)
   }
  }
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
  neighborhoods(api,land);
  // Vaulted glass training hall facing the lake.
  const hx=132,hy=-107,ha=.78;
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
  const sx=381,sy=-601,sa=.72;
  protect(sx,sy,224,302,sa);
  stadium(sx,sy,sa,1.04);
  let profile=[[85,115,0],[85,115,11],[90,120,11.5],[94,125,16],[97.4,129,22],[99,132,29],[99.4,133,33],[98.7,132,37.5],[97,129,41.6],[94,126,45],[90,121,48],[84,115,50],[78,109,51],[51,78,51],[46,72,45]];
  function bowlPoint(j,t,q=0){let [r,d,h]=profile[j];return axis(sx,sy,(r+q)*cos(t),(d+q)*sin(t),sa,h+q*.48)}
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<144;i++){
   let t=i*tau/144,u=(i+1)*tau/144;
   withFinish(j<12?14:0,()=>quad(bowlPoint(j,t),bowlPoint(j,u),bowlPoint(j+1,u),bowlPoint(j+1,t),j>=12?0xd7d1c4:0x5f707e,(.78-.16*cos(t)-.13*sin(t))+.10*(j>=3)));
   if(j<12&&t<pi){
    const p=(q,z)=>bowlPoint(j,q,.145).map((v,k)=>v*(1-z)+bowlPoint(j+1,q,.145)[k]*z);
    for(let z=.09;z<.91;z+=.97)quad(p(t,z),p(u,z),p(u,z+.021),p(t,z+.021),0x494542);
    quad(p(t+.027,.0),p(t+.028,.0),p(t+.028,1),p(t+.027,1),0x5b554e)
   }
   if(j>=2&&j<12)withFinish(12,()=>{
    quad(bowlPoint(j,t,1.37),bowlPoint(j,t+.011,1.37),bowlPoint(j+1,t+.011,1.37),bowlPoint(j+1,t,1.37),0xcb845c);
    for(let a of [t,t+.011])quad(bowlPoint(j,a),bowlPoint(j,a,1.37),bowlPoint(j+1,a,1.37),bowlPoint(j+1,a),0x81442f);
    if(j===2||j===11){
     let k=j===2?2:12;
     quad(bowlPoint(k,t),bowlPoint(k,t+.011),bowlPoint(k,t+.011,1.37),bowlPoint(k,t,1.37),0x945f3f)
    }
   })
  }
  sports(api,land);
  // Metal blades between the glass barrel vaults and pedestrian forecourt.
  for(let i=-5;i<=5;i++)for(let j=0;j<14;j++){
   const u=(i+5)*pi/10,v=j*10.3-72;
   quad(roof(u,v,.29),roof(u+.007,v,.29),roof(u+.007,v+10.3,.29),roof(u,v+10.3,.29),silver)
  }
  // Parking gateway to the stadium and a pair of paths behind the entry court.
  link(52,-79,515,-731,8,limestone,.266);
  link(425,-698,539,-765,11,limestone,.272);
  link(0,311,276,233,6,path,.26);link(0,311,-223,241,6,path,.26);
  // The lunar analog yard opens straight onto three workshop bays.
  protect(-43,285,46,48);
  slab(-45,286,32,37,.28,.125,0xc9baa9);
  slab(-51.4,286,.29,34,.4,5.87,0xb99770);
  slab(-47,286,11.5,35,6.17,.56,0x86796c,0,silver);
  for(let k of [-1,1])slab(-47,286+k*17,9.1,.22,.38,5.9,0xb39f83);
  for(let i=0;i<4;i++){
   const y=269+i*11.3;
   slab(-43,y,.56,.54,.4,5.85,0x776f65);
   slab(-42.84,y,.44,.59,.4,5.85,0xa09583);
   if(i===3)break;
   // Horizontal, folded overhead doors, perforated ceiling and lighting.
   slab(-41.75,y+5.65,3.15,10.79,5.93,.13,0x6b5c50);
   flat(-41.75,y+5.65,3.1,10.79,0x896c53,0,5.92);
   for(let j=0;j<9;j++)flat(-43.2+.33*j,y+5.65,.036,10.74,0x443d37,0,5.908);
   flat(-47.4,y+5.65,7.84,11.29,0xae8157,0,6.16);
   for(let j=0;j<3;j++){
    slab(-46.7,y+1.9+j*3.6,4.83,.097,6,.097,0xf7d185);
    flat(-46.7,y+1.9+j*3.6,4.86,.1,0xf7d185,0,5.995);
   }
   signage('0'+(i+1),-42.58,y,5.21,.34,.34,-pi/2,0xfaf2da);
   for(let q=0;q<3;q++){
    const u=y+1.98+3.65*q;
    slab(-50.8,u,.82,3.5,.41,.93,0x534e46);
    for(let j=0;j<4;j++){
     const z=1.36+j*.64;
     slab(-50.9,u,.73,3.42,z,.083,0x443930,0,0xc9a483);
     for(let n=0;n<4;n++)slab(-50.85,u-1.14+.74*n,.49,.29+.25*rnd(),z+.085,.22+rnd()*.29,[0x525156,0xd1b298,0x896748,0x302f31][(j+n)%4])
    }
    for(let k of [-1,1])slab(-50.58,u+1.69*k,.11,.11,1.34,2.2,0x403c3b);
    slab(-51.14,u,.14,2.72,3.85,1.61,0x453b36);
    slab(-51.04,u,.08,2.5,3.95,1.4,0x6a7986);
    for(let k=-2;k<=2;k++)slab(-50.38,u,.078,3.08,.96+.13*k,.034,0x939094)
   }
   for(let n=0;n<3;n++){
    const x=-47.2+rnd()*2.9,u=y+1.65+n*3.54;
    slab(x,u,.98,1.56,1.23,.113,0x9a8577);
    for(let k of [-1,1])slab(x,u+.69*k,.73,.13,.41,.84,0x4f4842);
    slab(x-.18,u,.13,.68,1.38,.49,0x423f39);
    slab(x-.102,u,.034,.61,1.43,.39,0x93d4fc);

   }
  }
  for(let j=0;j<12;j++)flat(-47,270+j*2.88,11.28,.082,0x8c959a,0,6.75);
  for(let j=0;j<17;j++)tree(-60-rnd()*7,267+j*2.25,.91+rnd()*.48);
  pavilion(-27.4,262.03,24,12,2,0,10.4);
  // Dust, impact bowls, scatter and tire marks wrap around the demonstration rovers.
  withFinish(6,()=>disk(-30.5,284.71,11.3,12.41,.39,.047,0x968779,0,0x968779,58));
  for(let j=0;j<380;j++){
   const t=j*2.4,r=10.7*Math.sqrt(rnd()),x=-30.5+r*cos(t),y=284.71+1.08*r*sin(t);
   const s=.026+rnd()**3*.15;
   const ring=oval(x,y,s,s*.72,.435,t,5),top=[x+.29*s,y+.13*s,.445+.71*s];
   for(let l=0;l<5;l++)tri(ring[l],ring[(l+1)%5],top,[0x75665f,0x867972,0xa18b7e,0x675e58][(l+j)%4])
  }
  for(let [x,y,r] of [[-30.5,292.72,.94],[-36.8,288,.67],[-29.6,281.3,1.46],[-25.5,279.41,2.08],[-33,276.3,.9],[-25,289,1.06]]){
   const rim=oval(x,y,r*.8,r*.72,.51,0,18).map(([x,y,z])=>[x,y,z+rnd()*r*.16]);
   connect(oval(x,y,r*1.22,r,.436,0,18),rim,0x8c7c72);
   connect(oval(x,y,r*.54,r*.49,.44,0,18),rim,0x6f6159)
  }
  for(let d of [-.41,.41])for(let j=0;j<48;j++){
   const t=j*4.9/48,r=4.8+d;
   const pt=(i,w)=>[-32+r*cos(i),286+r*sin(i),.449+w];
   const a=pt(t,0),p=pt(t+4.9/48,0);
   link(a[0],a[1],p[0],p[1],.138,0xb19c8a,.448)
  }
  function rover(x,y,a,s,base=.445,style=0){
   const pt=(u,v,h=0)=>axis(x,y,u*s,v*s,a,base+h*s);
   const box=(u,v,w,d,z,h,c)=>{let [X,Y,Z]=pt(u,v,z);slab(X,Y,w*s,d*s,Z,h*s,c,a)};
   const tube=(u,v,r,c,n=8)=>pipe(pt(...u),pt(...v),r*s,c,n);
   withFinish(7,()=>{
    box(0,0,.94,.89,.29,.23,0xb17836);
    box(0,0,1.17,1.13,.48,.61,style?0xcda454:0xbab9b2);
    box(0,0,1.19,1.15,1.08,.072,0xc58a3b);
    for(let k of [-1,1]){
     box(.55*k,0,.071,1.16,.53,.56,style?0xb38442:0xa9afb4);
     if(!style){
      for(let j=-3;j<=3;j++){
       const v=j*.144;
       box(k*.589,v,.017,.008,.541,.495,0x81888c);
       for(let h of [.579,1.019])tube([k*.59,v+.06,h],[k*.61,v+.06,h],.014,0x675e4f,6)
      }
      for(let u of [.65,.91])box(k*.597,.012,.015,.702,u,.018,0x737d82);
      box(k*.594,-.29,.022,.314,.79,.19,0x697780);
      for(let j=0;j<5;j++)box(k*.608,-.41+j*.063,.012,.028,.812,.14,0x383d41)
     }
     for(let j of [-1,1]){
      box(.46*k,.53*j,.21,.11,1.15,.09,0xb97a39);
      const u=k*.396,v=.442*j;
      tube([.1*k,.39*j,.371],[u,v,.24],.038,0x8d8880);
      tube([.07*k,.42*j,.438],[u,v,.28],.012,0x343536);
      tube([u,v-.088,.238],[u,v+.088,.238],.234,0x575348,16);
      tube([u,v-.097,.238],[u,v+.097,.238],.211,0xcca068,16);
      tube([u,v-.104,.238],[u,v+.104,.238],.185,0x3b3938,16);
      tube([u,v-.112,.238],[u,v+.112,.238],.077,0xb9b6ac);
      for(let i=0;i<10;i++){
       const l=i*tau/10;
       tube([u+.232*cos(l),v-.089,.238+.232*sin(l)],[u+.232*cos(l+.07),v+.089,.238+.232*sin(l+.07)],.012,0x726e65,4);
       tube([u,v+j*.111,.238],[u+.196*cos(l),v+j*.108,.238+.196*sin(l)],.009,0xa5a19a,4)
      }
     }
    }
    if(style===2){
     // Rounded crew vehicle shell under the raised bay doors.
     const shell=(t,u=0)=>{
      const q=t*tau/18;
      return pt(1.031*Math.sign(cos(q))*Math.pow(Math.abs(cos(q)),.48),u,1.24+.723*Math.sign(sin(q))*Math.pow(Math.abs(sin(q)),.61))
     };
     for(let j=0;j<18;j++){
      quad(shell(j,-.62),shell(j+1,-.62),shell(j+1,.59),shell(j,.59),0xebe4d9);
      tri(shell(j,.59),shell(j+1,.59),pt(0,.59,1.21),0xd6d2c6);
      tri(shell(j,-.62),shell(j+1,-.62),pt(0,-.62,1.21),0xd6d2c6);
      for(let v of [-.59,.575])tube(
       [1.039*Math.sign(cos(j*tau/18))*Math.abs(cos(j*tau/18))**.48,v,1.24+.73*Math.sign(sin(j*tau/18))*Math.abs(sin(j*tau/18))**.61],
       [1.039*Math.sign(cos((j+1)*tau/18))*Math.abs(cos((j+1)*tau/18))**.48,v,1.24+.73*Math.sign(sin((j+1)*tau/18))*Math.abs(sin((j+1)*tau/18))**.61],.021,0x898785,4)
     }
     for(let k of [-1,1]){
      box(k*.396,.622,.74,.059,1.17,.51,0x635f59);
      box(k*.396,.66,.622,.031,1.23,.39,0x273844);
      box(k*.396,.622,.61,.059,.775,.281,0x414344);
      box(k*.997,0,.094,.98,1.174,.41,0x343f4d);
      box(k*.71,0,.117,1.041,1.839,.16,0x9d9b8b)
     }
     box(0,.21,.73,.33,1.93,.15,0xd3c8b5);
     for(let k of [-1,1]){
      tube([k*.768,.634,.91],[k*.798,.638,1.62],.039,0x948976);
      box(k*.762,.637,1.71*.099,.137,1.745,.074,0xbcb9ad);
      box(k*.375,.626,.61,.06,1.732,.091,0xaea99f);
      tube([k*.61,.693,1.81],[k*.61,.708,1.81],.041,0x73674e,8);
      box(k*.64,.638,.144,.107,.644,.109,0xa96f44)
     }
     box(0,.713,.097,.091,.66,.96,0xaaa599);
     box(0,.72,1.56,.08,1.089,.076,0xbfbcb1);
     box(0,.722,.57,.09,.63,.129,0x685952);
     for(let i=-2;i<=2;i++)box(i*.087,.783,.043,.041,.661,.049,0xd2cabc);
     return
    }
    const cell=(u,v,t=0)=>pt(u,.675-.108*v+t,.496+.605*v);
    quad(cell(-.57,0),cell(.57,0),cell(.57,1),cell(-.57,1),0x202944);
    for(let j=0;j<16;j++){
     const x=-.568+j*.075;
     quad(cell(x,0,.009),cell(x+.004,0,.009),cell(x+.004,1,.009),cell(x,1,.009),0x8795a6);
    }
    for(let j=0;j<10;j++){
     const z=j*.11;
     quad(cell(-.57,z,.013),cell(.57,z,.013),cell(.57,z+.009,.013),cell(-.57,z+.009,.013),0xb8b3a4);
    }
    if(style===1){
     tube([0,0,1.09],[0,0,1.87],.052,0x97845c);
     box(0,0,.43,.31,1.8,.16,0x403c32);
     for(let k of [-1,1])tube([0,0,1.42],[.61*k,.18,1.13],.016,0x6c5543);
     return
    }
    for(let k of [-1,1]){
     tube([0,.032*k,1.28],[.39*k,.29,1.16],.013,0x474644);
     tube([.014,.043*k,1.77],[.018,.043*k,1.22],.012,0x767678);
     tube([.18*k,.23,1.15],[.21*k,.23,1.28],.023,0x9e7948);
     box(.334*k,-.11,.226,.14,1.156,.139,0xb1905a);
     for(let i=0;i<4;i++)box(.338*k,-.17+i*.035,.237,.012,1.174,.113,0x796342)
    }
    tube([0,0,1.07],[0,0,1.94],.041,0xe0dac8);
    box(0,0,.28,.21,1.7,.16,0xbbb7ad);
    box(0,0,.41,.23,1.87,.19,0xcfccc4);
    box(.29,-.21,.24,.28,1.15,.27,0x9b998f);
    for(let k of [-1,1]){
     tube([k*.124,0,1.966],[k*.124,.153,1.966],.065,0x2c3037,14);
     tube([k*.124,.153,1.966],[k*.124,.17,1.966],.049,0x848685,14);
     tube([k*.124,.17,1.966],[k*.124,.182,1.966],.036,0x293840,12);
     tube([k*.112,.09,1.79],[k*.112,.141,1.79],.037,0x3f4246,8);
     box(.185*k,0,.051,.18,2.051,.029,0x6e6657);
    }
    for(let i=0;i<7;i++){
     const p=t=>[.277*sin(pi*t),-.04-.078*sin(t*pi),1.71+.251*t];
     tube(p(i/7),p((i+1)/7),.009,0x3b3736,4)
    }
   })
  }
  rover(-33.51,293.04,-1.17,.96);
  rover(-31.6,282,-.75,.97,.445,1);
  rover(-44.13,286.18,-1.43,1.65,.41,2);

  for(let j=0;j<27;j++)prairie(-32.85-j*.35,296.14-j*.14,.31,.48+rnd()*.35,j+2);
  for(let j=0;j<44;j++){
   const t=.47+j*.067,x=-30.5+11.57*cos(t),y=284.71+12.39*sin(t);
   if(y<294||x>-31.1)continue;
   shrub(x,y,.33,1.29,.81+.27*sin(3.8*j),j%4);
   shrub(x+.43,y+.51,.33,1.06,.58+.26*cos(2.8*j),j%3)
  }
  for(let j=0;j<36;j++){
   const x=-31.44+.43*sin(j*2.4),y=293.08+.4*cos(j*2.4);
   const r=.024+.063*Math.abs(sin(2*j));
   dome(x,y,r,.84*r,.87*r,j%2===1?0x6d5b4d:0x85776a,j*1.61,.441,6,2)
  }
  for(let j=0;j<15;j++)prairie(-37+j*1.41,270,.34,.85+rnd()*.65,j+7);
  // Freestanding cabinets, drawers and color-coded tool fronts in the open bay.
  for(let i=0;i<6;i++){
   const y=270.91+i*5.31,x=-44.51-.48*sin(1.63*i);
   if(Math.abs(y-286)<2.21)continue;
   slab(x,y,.67,1.35,.43,.92,0x555252);
   slab(x,y,.79,1.48,1.34,.078,0x9f7249);
   for(let j=0;j<5;j++){
    slab(x+.344,y,.074,1.21,.48+j*.167,.146,[0x544945,0x7f412b,0x354453][i%3]);
    slab(x+.401,y,.063,.74,.578+j*.167,.023,0xa9a397)
   }
   for(let j=0;j<4;j++)disk(x,y-.47+j*.31,.103,.099,1.41,.12+j*.041,[0xb7b698,0x82766a,0x41596f,0xb58552][j],0,0xaaa59c,9)
  }
  for(let i=0;i<12;i++){
   const u=270.41+i*2.71;
   slab(-43,u,.21,.154,5.58,.27,0x998976);
   slab(-42.84,u,.18,.17,5.58,.053,0x514e4d);
   for(let j=0;j<3;j++)slab(-43.1,u-.66+.5*j,.25,.096,5.9,.083,0xd6af6f)
  }

  // Courts, native plantings and a meandering shoreline on the path to the arena.
  protect(295,-421,106,81,.245);
  const trail=(u,v,z)=>axis(282,-394,u,v,.245,z);
  const route=v=>.76+2.35*sin((v+4)*.099);
  let lastEdge;
  flat(305,-421,85,84,0x6e7844,.245,.316);
  for(let j=0;j<22;j++){
   const [x,y]=trail(-33+j*3.31,-58-7*cos(j*2.4));
   tree(x,y,.49+.37*rnd())
  }
  for(let k of [-1,1]){
   const [x,y]=trail(k*17,2.42);
   tree(x,y,1.26)
  }
  for(let i=0;i<=106;i++){
   const v=11-.82*i,u=route(v),bank=u+4.39+.79*sin(v*.29),w=6.41+1.25*cos(.25*v);
   const row=[[u-2.7,.367],[u-.97,.367],[u+1.83,.367],[u+2.87,.367],[bank,.347],[bank+w,.347],[bank+w+2,.344]].map(([x,z])=>trail(x,v,z));
   if(lastEdge)for(let k=0;k<6;k++)withFinish(k===4?5:-1,()=>quad(lastEdge[k],lastEdge[k+1],row[k+1],row[k],[0xbb8c73,0xac7057,0xd1b993,0x65713e,0x4d7176,0x637542][k]));
   lastEdge=row;
   if(i%2===0){
    for(let x of [u-3.33,bank-.36,bank+w+.33]){
     const p=trail(x+sin(i)*.17,v,.24);prairie(...p,.69+rnd()*.56,i/2);
     if(i%6===0){
      const [X,Y]=trail(x+.49,v);
      const s=.36+rnd()*.55;dome(X,Y,s,.67*s,.64*s,0x98816d,.24,.18,7,3);
     }
    }
   }
   if(i%17===0&&i>27){
    const [x,y]=trail(u+2.79,v);
    slab(x,y,.13,.13,.21,3.96,0x4a4640);
    slab(x,y,.74,.26,4.06,.16,0x564d48,.24);
    flat(x,y,.66,.21,0xf7d185,.24,4.044)
   }
  }
  const [courtX,courtY]=trail(-15.6,-24);
  const ca=.67;
  disk(courtX,courtY,13.46,13.46,.19,.16,0x9c553a,0,0xc17451,56);
  for(let n=0;n<6;n++){
   const r=13.85+.87*n;
   arc(courtX,courtY,r,.89,.22,.39+n*.33,0xab563c,-pi-.29,-.68,0xcb7c5c);
   arc(courtX,courtY,r,.91,.58+n*.33,.06,0xefad80,-pi-.29,-.68);
  }
  const cp=(u,v,z)=>axis(courtX,courtY,u,v,ca,z);
  const line=(u,v,a,b,z=.372,col=limestone)=>{let [x,y]=cp(u,v);slab(x,y,a,b,z,.013,col,ca)};
  for(let k of [-1,1]){
   for(let x of [4.09,5.48])line(k*x,0,.086,23.8);
   line(0,k*11.86,11.05,.094);
   line(0,k*6.4,8.17,.094);
   pipe(cp(k*6.42,0,.33),cp(k*6.42,0,1.43),.067,0x35352c);
   if(k===1)for(let j=0;j<13;j++)line(0,0,12.78,.012,.39+j*.079,j===12?white:0x5a4336)
  }
  line(0,0,.075,12.84);
  for(let j=-50;j<=50;j++){
   let p=cp(j*.126,0);
   slab(p[0],p[1],.014,.019,.39,.99,0x583c31,ca)
  }
  line(0,0,12.89,.067,1.374,white);

  // A small copper pavilion over a lunar lander exhibit.
  const [px,py]=trail(-21,-49);
  disk(px,py,9.31,9.31,.22,1.47,0xad6847,0,0xba8466);
  disk(px,py,4.1,4.1,1.69,.56,0x977853);
  withFinish(12,()=>{
   let rim=oval(px,py,10.96,10.96,7.19,0,30);
   const top=oval(px,py,1.9,1.9,8.96,0,30);
   connect(rim,top,bronze);
   connect(oval(px,py,10.96,10.96,7.03,0,30),rim,0x774428);
   disk(px,py,1.9,1.9,8.95,.06,bronze);
   for(let i=0;i<30;i+=2)pipe(rim[i],top[i],.051,0xd49e79,4);
   for(let j=0;j<6;j++){
    let t=j*tau/6-.39;
    disk(px+8.74*cos(t),py+8.74*sin(t),.15,.15,1.65,6.04,0x784428,0,0x865335,8)
   }
  });
  disk(px,py,1.24,1.24,3.01,1.64,0xcba053,0,0x453e39,8);
  dome(px,py,1.16,1.16,1.23,0x928576,0,4.65,8,3);
  for(let i=0;i<4;i++){
   const t=i*pi/2+.29,x=px+2.37*cos(t),y=py+2.37*sin(t);
   pipe([px+.96*cos(t),py+.96*sin(t),4.4],[x,y,2.31],.068,0x706455);
   disk(x,y,.34,.34,2.25,.09,0xc8a352,0,0x917752,8)
  }
  for(let [u,v,s] of [[-11,-7,1.03],[18,-12,1.1],[-29,-48,.69],[-13,-53,.63],[17,-45,.71],[21,-35,.83],[-35,-33,1.39],[-28,-20,1.26],[29,-24,1.24],[24,-49,1.18]]){
   const [x,y]=trail(u,v);tree(x,y,s)
  }

  for(let k=0;k<28;k++){
   let x=-4.3-rnd()*4.75,v=-5-.29*k;
   prairie(...trail(x,v,.26),.68+.39*rnd(),k)
  }
  for(let j=0;j<120;j++){
   const v=7-j*.48,x=route(v)+4.86+.79*sin(v*.29);
   const [X,Y]=trail(x+.38*sin(j*2.4),v),r=.15+.46*Math.abs(cos(j*1.4));
   dome(X,Y,r,.65*r,.64*r,[0x746858,0x958577,0x685e55][j%3],2.4*j,.298,6,2);
   if(j%2===0)shrub(X-.63,Y,.321,1.35,.84+.25*cos(j),j%3)
  }

    for(let j=0;j<72;j++){
   const v=10-j*.99,x=route(v)+12.76+.79*sin(v*.29)+1.25*cos(.25*v);
   for(let k of [-1,1])shrub(...trail(x+k*(.93+.77*cos(j*2.4)),v,.327),2.44+.33*sin(j),.83+.52*Math.abs(sin(j*1.91)),j%4)
  }
  for(let j=0;j<37;j++){
   const v=3-j*.55,x=route(v)+11.27+.79*sin(v*.29)+1.25*cos(.25*v)+.43*sin(j*2.4);
   shrub(...trail(x,v,.316),1.28,.93+.45*cos(j),j%4)
  }
  const [baseX,baseY]=trail(15.02,-46.69);
  slab(baseX,baseY,6.94,3.58,.314,1.29,0x9b8574,.245,0xb3a394);
  slab(baseX,baseY,7.28,3.96,1.6,.23,0xcab79e,.245);
  withFinish(12,()=>{
   for(let l=-1;l<=1;l++){
    const x=baseX+l*1.98,y=baseY+l*.46;
    const p=(u,v,h)=>axis(x,y,u,v,.245,h+1.83);
    const band=(w,d,h)=>oval(x,y,w,d,1.83+h,.245,9);
    for(let side of [-1,1]){
     const s=side,dx=l===0&&side===1?.81:0;
     pipe(p(s*.4,.11,0),p(s*.26,0,.86),.181,0x77513e,8);
     pipe(p(s*.26,0,.86),p(s*.21,0,1.47),.207,0x835633,8);
     pipe(p(s*.4,.04,2.23),p(s*.65,.17,1.86+dx),.127,0x775133,7);
     pipe(p(s*.65,.17,1.86+dx),p(s*.66,.32,1.47+dx*1.99),.128,0x8d5e3c,7)
    }
    connect(band(.39,.26,1.25),band(.51,.29,2.31),0x875438);
    connect(band(.51,.29,2.31),band(.169,.19,2.48),0x996345);
    disk(x,y,.199,.217,4.27,.34,0x795036,.245,0x986a4a,9);
    dome(x,y,.222,.218,.16,0x805637,.245,4.59,9,3)
   }
  });
  for(let j=0;j<48;j++){
   let v=-3.5-j*.161;
   shrub(...trail(-7.74+1.29*cos(2.4*j),v,.334),2.07,.78+.53*Math.abs(cos(j)),j%4)
  }
  houstonAxis(api,land,rover,{trees,gardens});
  houstonSouth(api,{trees,gardens},plan);
  groves(api,land,canopy);
  westHouston(api,plan);
  johnsonCenter(api,plan);
 }else if(id==='fl'){
  // The central reflecting pool on the Kennedy site plan runs due east.
  const ivory=0xf0e8db,shell=0xd6d0c5,water=0x548da0,trim=0xb4aba1,blue=0x415663;
  // Small autonomous delivery carts, aerial drones and lab demonstrations.
  function strut(a,b,r,c,n=6){
   const d=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
   const q=d.clone().cross(Math.abs(d.z)>.99?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize();
   const h=q.clone().cross(d);
   const ring=p=>Array.from({length:n},(_,i)=>new T.Vector3(...p).addScaledVector(q,r*cos(i*tau/n)).addScaledVector(h,r*sin(i*tau/n)).toArray());
   const u=ring(a),v=ring(b);connect(u,v,c);
   for(let i=0;i<n;i++){tri(a,u[i],u[(i+1)%n],c);tri(b,v[i],v[(i+1)%n],c)}
  }
  function drone(x,y,z,a,s=1,cargo=false){
   const pt=(u,v,h)=>axis(x,y,u*s,v*s,a,z+h*s);
   const ink=0x252e38;
   slab(x,y,.27*s,.36*s,z-.09*s,.15*s,ink,a,0xcdd2d3);
   for(let i=0;i<4;i++){
    const t=a+pi*.25+i*tau/4,X=x+.42*s*cos(t),Y=y+.42*s*sin(t);
    strut([x,y,z],[X,Y,z+.035*s],.026*s,ink);
    disk(X,Y,.047*s,.047*s,z+.014*s,.12*s,0x5c6171,0,ink,8);
    slab(X,Y,.42*s,.037*s,z+.14*s,.013*s,ink,t*1.37);
    withFinish(i%2===1?10:11,()=>disk(X,Y,.04*s,.04*s,z-.03*s,.05*s,i%2===1?0x93d4fc:0xffc060,0,white,6))
   }
   for(let k of [-1,1]){
    strut(pt(k*.104,0,0),pt(k*.174,0,-.24),.016*s,ink);
    strut(pt(k*.174,-.13,-.24),pt(k*.174,.13,-.24),.018*s,ink)
   }
   if(cargo){
    slab(x,y,.34*s,.29*s,z-.47*s,.33*s,0xe3d7c0,a);
    const [X,Y,Z]=pt(0,.146,-.31);signage('USSA',X,Y,Z,.25*s,.087*s,a,0x274277)
   }else{
    disk(x,y,.066*s,.066*s,z-.184*s,.13*s,0x474a50,0,ink,8)
   }
  }
  function cart(x,y,z,a=0,box=true){
   withFinish(9,()=>{
   const pt=(u,v,h)=>axis(x,y,u,v,a,z+h);
   const ink=0x292d33;
   slab(x,y,.64,.47,z+.115,.15,ink,a);
   slab(x,y,.68,.49,z+.265,box?.49:.21,0xd4d3c7,a);
   slab(x,y,.72,.51,z+(box?.755:.475),.047,0x535660,a);
   const [X,Y,Z]=pt(0,.251,box?.53:.37);
   signage('USSA',X,Y,Z,.32,.136,a,0x274277);
   for(let k of [-1,1]){
    for(let j of [-1,1]){
     strut(pt(k*.2,.21*j,.131),pt(k*.2,.353*j,.131),.13,ink,13);
     strut(pt(k*.2,.35*j,.131),pt(k*.2,.367*j,.131),.064,0xa3a5a4,10)
    }
   }
   if(!box){
    strut(pt(.14,-.077,.5),pt(.14,-.077,.89),.012,ink);
    slab(x,y,.124,.145,z+.51,.124,ink,a)
   }
   })
  }
  function robotDog(x,y,z){
   withFinish(9,()=>{
   const ink=0x323239;
   slab(x,y,.27,.68,z+.42,.194,ivory,0,0xc2bbb2);
   slab(x-.142,y,.04,.32,z+.465,.118,ink);
   for(let k of [-1,1])for(let j of [-1,1]){
    const X=x+k*.159,Y=y+j*.249;
    strut([X,Y,.51+z],[X+k*.049,Y+.107,.289+z],.041,0x9d9b94);
    strut([X+k*.049,Y+.107,.29+z],[X+k*.079,Y-.065,z+.042],.027,ink);
    strut([X-.048,Y,z+.51],[X+.048,Y,z+.51],.081,ink,10);
    disk(X+k*.079,Y-.065,.045,.045,z,.062,ink,0,ink,7)
   }
   slab(x,y+.34,.24,.14,z+.491,.153,ink);
   disk(x,y,.043,.043,z+.61,.19,ink,0,0x93d4fc,8);
   for(let j of [-1,1]){
    for(let i=-3;i<=3;i++)slab(x+j*.15,y+i*.046,.018,.022,z+.522,.067,0x5c5f60);
    slab(x+j*.088,y+.416,.037,.034,z+.527,.034,0x688b96)
   }
   })
  }
  const wings=[-268,-158,-85,119,211,272];
  const nearWing=x=>wings.some(u=>Math.abs(u-x)<17);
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
   const h=5.4+(f-1)*4.05,front=Math.abs(y)===130&&w>68;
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
   withFinish(14,()=>connect(rr(-1,.05),rr(-1,5.4),front?0x405667:0x847767));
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
     const X=x+side*w*.23;
     slab(X,Y(2),13.6,6.22,4.23,.46,ivory,0,0x859a9d);
     slab(X,Y(5.11),13.4,.14,4.27,.11,0xf7d185);
     slab(X,Y(2.7),14,7.42,.19,.23,shell);
     for(let j of [-1,1]){
      slab(X+j*5.91,Y(4.3),.36,.36,.31,4.05,trim);
      slab(X+j*1.35,Y(-.75),2.51,.52,.44,3.67,blue);
      slab(X+j*.43,Y(-.4),.081,.11,1.28,1.35,0xe1cb99)
     }
    }
    for(let j=-4;j<=4;j++)slab(x+j*(w-10)/8,Y(1.39),.84,1.46,.32,4.74,ivory);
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
      withFinish(14,()=>quad(p(s+.2,.025,5.52),p(X-.2,.025,5.52),p(X-.2,.025,h-.4),p(s+.2,.025,h-.4),[0x495b62,0x59757b,0x556969,0x756e62][Math.floor(4*rnd())],.85-side*.11))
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
      const X=x-w/2+5+i*(w-10)/14;
      dome(X,y+k*(7.67+.41*sin(i*12.5)),2.41,1.61,.88+Math.abs(sin(i*.73)),[0x697743,0x83934e,0x415b30,0xa48840][i%4],0,h+1.14,6,2)
     }
    }
    for(let k of [-1,1]){
     slab(x+(w/2-12)*k,y,14,5.4,h+.65,.59,trim,0,0x5b717b);
     for(let j=0;j<4;j++)flat(x+(w/2-12)*k-6+j*4,y,.23,5.4,ivory,0,h+1.33)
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
  // The 2031 plan is turned 60.65 degrees from east. Local metres keep
  // the pool and the launch axis horizontal. The regional plate uses its
  // own scale bar and the threshold of the existing landing strip.
  const theta=60.65*deg,ct=cos(theta),st=sin(theta);
  const planAt=([u,v])=>axis(0,0,(u-1151)*1.9,(v-574)*1.9,theta,0).slice(0,2);
  const capeAt=([u,v])=>axis(0,0,(u-468.5)*4.654,(v-883.4)*4.654,theta,0).slice(0,2);
  const points=(list,z)=>list.map(([x,y])=>[x,y,z]);
  function patch(list,z,color){
   // Ear clipping handles the long concave shorelines and the perimeter.
   const p=points(list,z);
   for(const [i,j,k] of T.ShapeUtils.triangulateShape(p.map(([x,y])=>new T.Vector2(x,y)),[]))tri(p[i],p[j],p[k],color)
  }
  function curve(list,n=5,loop=false){
   const path=new T.CatmullRomCurve3(points(list,0).map(p=>new T.Vector3(...p)),loop,'centripetal');
   const out=path.getPoints((list.length-(loop?0:1))*n).map(p=>[p.x,p.y]);
   return loop?out.slice(0,-1):out
  }
  function ribbon(list,w,col,z=.24,off=0){
   // Joined edges leave no gaps where a paved path turns.
   let previous;
   for(let i=0;i<list.length;i++){
    const [x,y]=list[i],a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)];
    const h=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const row=[off-w*.5,off+w*.5].map(d=>[x-sin(h)*d,y+cos(h)*d,z]);
    if(previous)quad(previous[0],previous[1],row[1],row[0],col);
    previous=row
   }
  }
  function lane(list,w=13){
   ribbon(list,w+2.1,0xc9c4b5,.209);
   ribbon(list,w,0x636461,.226);
   for(let k of [-1,1])ribbon(list,.16,0xe4decc,.248,(w*.5-.68)*k);
   if(w>9)ribbon(list,.17,0xe5c376,.251)
  }
  function avenueTrees(x,y,X,Y,n,margin=5,size=.96){
   const a=Math.atan2(Y-y,X-x);
   for(let i=0;i<n;i++){
    const f=(i+.5)/n,q=(X-x)*f+x,r=(Y-y)*f+y;
    for(const side of [-1,1])tree(q-side*sin(a)*margin,r+side*cos(a)*margin,size*(.84+.3*rnd()))
   }
  }
  function promenade(x,y,X,Y,w=6,n=0,z=.263){
   link(x,y,X,Y,w,0xd3c7b2,z);
   if(n)avenueTrees(x,y,X,Y,n,w*.5+3.64,.87)
  }
  function lamp(x,y,z=4.2){
   slab(x,y,.17,.17,.21,z-.21,0x444a48);
   slab(x,y,.25,.25,z,.52,0xf7d185);
   slab(x,y,.33,.33,z+.51,.08,0x5d6060)
  }
  // Secondary wings retain recessed glass, continuous solar shades, the
  // raised roof edge and a strip of planting around the skylights.
  const greens=[0x73854e,0x84925a,0x637645,0x87975b,0x586c3b];
  function pavilion(x,y,w,d,f=3,a=0,variant=0){
   const h=5.18+4.03*(f-1),long=w>=d,A=long?a:a+pi/2,L=long?w:d,D=long?d:w;
   const edge=(e,z)=>rect(x,y,w+2*e,d+2*e,a,z);
   const shelf=(e,z,height,mat,top)=>{
    const lip=edge(e,z+height);
    connect(edge(e,z),lip,mat);quad(...lip,top)
   };
   const roof=greens[Math.floor(5*rnd())];
   const sides=variant===1?0xa39680:variant===2?0x526674:0x445563;
   withFinish(14,()=>connect(edge(-.44,.15),edge(-.44,5.1),0x706e61));
   withFinish(1,()=>connect(edge(0,5.1),edge(0,h),sides));
   shelf(1.87,4.79,.49,ivory,shell);
   for(let j=1;j<f;j++){
    const z=4.79+j*4.03;
    connect(edge(.22,z-2.05),edge(.22,z-1.85),0xb59d80);
    shelf(.95,z,.56,ivory,shell)
   }
   connect(edge(.88,h+.06),edge(.88,h+.91),ivory);
   quad(...edge(.88,h+.91),ivory);
   quad(...edge(-.47,h+.98),roof);
   for(const k of [-1,1]){
    const p=(u,v,z)=>axis(x,y,u,k*(D/2+v),A,z);
    const count=Math.max(2,Math.round(L/7.4));
    for(let j=0;j<count;j++){
     const u=((j+.5)/count-.5)*L;
     quad(p(u-.16,.075,5.1),p(u+.16,.075,5.1),p(u+.16,.075,h),p(u-.16,.075,h),trim);
     if(j%2===0)quad(p(u-.35,.42,.2),p(u+.35,.42,.2),p(u+.35,.42,4.83),p(u-.35,.42,4.83),ivory)
    }
    for(let j=0;j<Math.round(L/8);j++){
     const [u,v]=p((j+.5)*L/Math.round(L/8)-L/2,-2.37,h+1);
     shrub(u,v,h+.95,4.77+rnd()*2.3,1.12+rnd()*.67,3)
    }
   }
   if(D>=13){
    slab(x,y,L*.42,Math.min(D*.27,5.44),h+.97,.64,trim,A,variant===2?0x3b4e63:0x7e9494);
    const k=Math.floor(L*.205/4.31);
    for(let i=-k;i<=k;i++){
     const [u,v]=axis(x,y,i*4.31,0,A,0);
     flat(u,v,.22,Math.min(D*.27,5.44),ivory,A,h+1.68)
    }
   }
  }
  // The five-bay court type repeats across the residential terraces and
  // the faculty edge. Each has a different short return to the garden.
  function homes(x,y,k,layout=0,f=3){
   const wing=(u,v,w,d,levels=f)=>pavilion(x+u,y+k*v,w,d,levels,0,1);
   flat(x,y,74,94,0xbcb29d,0,.172);
   flat(x,y-k*7,48,42,0x899960,0,.187);
   wing(0,28.5,63,21,f+1);
   const side=layout%2?1:-1;
   if(layout===3){
    wing(0,-32,62,13);
    for(let b of [-1,1])wing(b*24,2,13,22)
   }else{
    wing(side*24,-17,13,39);
    wing(-side*17,-32,29,14);
    wing(-side*26,-17,11,12,Math.max(2,f-1))
   }
   for(let j=0;j<5;j++)tree(x-14+7*j,y+k*(j%2?-13:4),.55+.22*rnd());
   promenade(x-7,y-14*k,x-7,y+13*k,3.1);
   promenade(x-15,y,x+15,y,3);
   for(let b of [-1,1])for(let j=0;j<6;j++)shrub(x+b*15,y+k*(-14+5*j),.24,2.34,1.12,j%4)
  }
  flat(-135,-401,987,1466,0x76874f,0,.082);
  for(let y of [-1132,-979,-734,-556,-318,-211,212,329])promenade(-629,y,358,y,y===-556?8:6.4,0,.235);
  for(let x of [-629,355])promenade(x,-1133,x,330,8);
  for(let y of [-1103,-324,324])avenueTrees(-610,y,346,y,67,5.2,1.04);
  for(let x of [-611,343])avenueTrees(x,-1114,x,310,96,5.42,.92);
  for(let x of [-413,-304,-118,151,250]){
   promenade(x,-977,x,-738,5);
   promenade(x,-730,x,-558,5);
   promenade(x,-551,x,-317,5);
   for(let k of [-1,1])promenade(x,212*k,x,317*k,5)
  }
  // The arrival canopy is open down the axis beneath an elevated auditorium.
  flat(0,0,766,94,0xd6c6b5,0,.27);
  flat(16.5,0,619,51,0xe3ddd3,0,.33);
  flat(17.5,0,610,46,water,0,.38);
  for(let s of [-1,1]){
   flat(17.5,s*22.44,609,1.08,0x427788,0,.398);
   flat(17.5,s*19.66,609,.42,0x72a2af,0,.411);
   for(let i=-15;i<=15;i++)flat(i*20,s*35,.14,19,trim,0,.35);
  }
  flat(17,0,22,83,ivory,0,.43);
  // Coping stones, a shallow stair on the arrival end, and deck lighting on the crossing.
  for(let k of [-1,1]){
   slab(17.5,k*23.46,612,.91,.25,.31,ivory);
   for(let j=0;j<4;j++)slab(k*(323.4-j*.84)+(k<0?35:0),0,.86,46,.23,.33-j*.047,shell);
   for(let i=0;i<32;i++){
    const x=-274+i*18.85;
    slab(x,k*23.48,1.5,.36,.56,.033,0xf7d185);
    if(i%2===1){
     slab(x,k*40,.25,.25,.29,4.08,0x515957);
     slab(x,k*40,.31,.31,4.36,.56,0xf7d185);
     slab(x,k*40,.41,.41,4.91,.11,0x70766f)
    }
   }
  }
  slab(17,0,22.6,49,.39,.44,ivory);
  for(let x of [5.8,28.2]){
   slab(x,0,.34,47,.82,.27,shell);
   slab(x,0,.13,47,1.99,.11,trim);
   for(let j=0;j<=20;j++)slab(x,-23.5+2.35*j,.125,.125,1.06,.95,trim)
  }
  for(let k of [-1,1])for(let j=0;j<3;j++)slab(17,k*(24.9+.81*j),22.6,.83,.31,.51-.19*j,shell);
  flat(352,0,55,54,0x8a9959,0,.19);
  link(323,0,636,0,11,ivory,.31);
  // Faceted white chapel and glazed pointed arch opposite the parade court.
  flat(17,-74,152,78,0xd4c3af,0,.32);flat(16,71,112,66,0xdbcdbe,0,.32);
  flat(16,112,29,12,0x92a066,0,.32);
  slab(16,72,61,42,.21,3,ivory);
  for(let i=0;i<9;i++)slab(-16-i*1.46,72,1.5,28,.25,2.94-.32*i,shell);
  for(let k of [-1,1]){
   const pt=(x,t,o=0)=>[x,72+k*((18+o)*t),3.21+(22.8+o)*Math.sqrt(1-t)];
   for(let j=0;j<24;j++){
    let t=j/24,u=(j+1)/24;
    quad(pt(-14,t),pt(-14,u),pt(46,u),pt(46,t),ivory,.97-.2*t);
    for(let x of [-14,46]){
     const out=x===-14?-1:1;
     withFinish(14,()=>quad(pt(x,t),pt(x,u),[x,72+k*18*u,3.21],[x,72+k*18*t,3.21],j%5===1?0xcf9d67:0x947050));
     const q=x+out*.29;
     quad(pt(q,t),pt(q,u),pt(q,u,.48),pt(q,t,.48),0xf7d185);
     quad(pt(q,t,.48),pt(q,u,.48),pt(q,u,1.74),pt(q,t,1.74),ivory);
     if(j%2===0){let a=pt(x,t);slab(x+out*.14,a[1],.46,.186,3.2,a[2]-3.2,0x997454)}
    }
    // A folded shell rises to a ridge along the roof and tapers back down to the garden.
    let lip=(t,z)=>[-14.7,72+k*22.35*t,z];
    const crest=t=>28.6-.48*cos(t*pi);
    quad(pt(-14.7,t,1.72),pt(-14.7,u,1.72),lip(u,crest(u)),lip(t,crest(t)),ivory);
    quad(lip(u,crest(u)),lip(t,crest(t)),[46,72+19.72*k*t,27.84],[46,72+19.72*k*u,27.84],shell);
    quad(pt(46,t,1.72),pt(46,u,1.72),[46,72+19.72*k*u,27.84],[46,72+19.72*k*t,27.84],ivory)
   }
   quad([-14.7,72+22.35*k,29.08],[-14.7,72+19.72*k,3.2],[46,72+19.72*k,3.2],[46,72+19.72*k,27.84],ivory,.84);
   for(let j=0;j<5;j++){
    const z=5.7+j*3.6,w=18*(1-((z-3.21)/22.8)**2);
    slab(-14.26,72+k*w/2,.17,w,.03+z,.13,0x866546)
   }
   for(let j=0;j<10;j++){
    let y=72+k*20.28;
    slab(-13+j*6,y,.41,1,.31,2.92,trim)
   }
  }
  // Bronze-framed doors and clerestories behind the folded chapel shell.
  for(let k of [-1,1]){
   for(let j=0;j<3;j++){
    const y=72+k*(1.58+j*3.17);
    withFinish(14,()=>slab(-14.52,y,.08,2.91,3.26,4.01,0x5e5344));
    for(let m of [-1,1]){
     slab(-14.71,y+m*1.5,.27,.127,3.22,4.2,0x96734c);
     slab(-14.77,y+m*.18,.094,.073,4.08,1.42,0xcca765)
    }
    slab(-14.73,y,.29,3.05,7.29,.21,0xa38762)
   }
   for(let j=0;j<18;j++){
    const y=72+k*(.45+j*.98),Z=3.22+22.8*Math.sqrt(1-(.45+j*.98)/18);
    slab(-13.88,y,.24,.081,3.21,Z-3.21,0xbda789)
   }
   for(let j=0;j<8;j++){
    const x=-16-j*1.46,z=3.2-.32*j;
    slab(x,72+12.2*k,.94,.17,z,.069,0xf7d185);
    shrub(x,72+k*(16.75+.82*sin(j)),z+.11,2.51,1.07+j%3*.21,j%4)
   }
   for(let j=0;j<5;j++)lamp(-31-j*5.55,72+14.32*k,2.2)
  }
  promenade(-73,72,-28,72,14.2,0,.316);
  promenade(-73,35,-73,103,6.3,0,.316);
  disk(-385,0,69,62,.305,0,shell,0,shell,60);
  for(let k of [-1,1]){
   disk(-381,k*41,21,12,.2,17,shell,0,ivory,28);
   for(let i=-1;i<=0;i++)disk(-409+25*i,23*k,2,2,.1,16.7,ivory)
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
  // Limestone piers frame the long view to the launch coast.
  for(let k of [-1,1]){
   const x=-357.8,y=k*21.57,r=3.35;
   disk(x,y,r,r,.31,16.4,ivory,0,ivory,50);
   disk(x,y,r+.13,r+.13,.32,.47,trim,0,shell,50);
   for(let h of [3.55,6.54,9.53,12.52,15.51])disk(x,y,r+.019,r+.019,h,.034,0x827c70,0,ivory,50);
   const a=pi/2+k*.67;
   const label=(s,u,z,w,h,c)=>{
    const [X,Y]=axis(x,y,u,r+.069,a);signage(s,X,Y,z,w,h,a,c)
   };
   label(k<0?'USSA':'NASA',0,13.42,2.46,.81,0x1a2d4c);
   if(k>0)['EXPLORE','DISCOVER','INNOVATE','TOGETHER'].forEach((word,i)=>label(word,0,11.82-i*.71,2.13,.51,0x302f2e));
   else ['UNITED STATES','SPACE ACADEMY'].forEach((word,i)=>label(word,0,11.82-i*.71,2.42,.38,0x302f2e));
   for(let i=0;i<3;i++){
    const [X,Y]=axis(x,y,(i-1)*1.62,r+.11,a);
    withFinish(9,()=>slab(X,Y,1.57,.11,.62,2.52,0x1f3045,a));
    const [U,V]=axis(X,Y,0,.07,a);
    signage(['ORBIT','LAUNCH','FLIGHT'][i],U,V,2.28,1.17,.31,a,0x93d4fc);
    for(let j=0;j<6;j++){
     const [u,v]=axis(U,V,-.24+.14*cos(3*j),0,a);
     slab(u,v,.84+.28*cos(j*3),.021,1.82-.131*j,.034,0x70889f,a)
    }
   }

   for(let x of [-284,-224,-164,-106,-51]){
    const y=k*29.4;
    disk(x,y,.095,.095,.32,7.64,0x757064,0,0xe6dcc3,9);
    slab(x,y+k*.98,.084,2,7.72,.094,0x585854);
    withFinish(9,()=>slab(x,y+k*1.06,.054,1.63,4.2,3.29,0x213967));
    signage('USSA',x-.04,y+k*1.06,5.94,1.29,.54,pi/2)
   }
  }
  for(let i=-8;i<=8;i++)flat(-357,i*3.64,114,.018,0x9f8d7a,0,.314);
  for(let i=-13;i<=13;i++)flat(-357+i*4.39,0,.023,62,0x9f8d7a,0,.316);
  for(let [x,y,z] of [[-322,-31,13],[-304,-19.7,10.7],[-291,29,14],[-269,38,12],[-234,-61,18],[-198,80,21]])drone(x,y,z,.77,1.76);
  cart(-380.52,-1.64,.333,1.18,false);
  robotDog(-380.41,2.97,.333);
  cart(-365.48,5.13,.333,1.37);

  withFinish(9,()=>disk(-385,0,57,54,16.7,1.9,shell,0,0x333c46,72));
  disk(-385,0,57,54,16.69,0,ivory,0,ivory,72);
  for(let i=0;i<8;i++){
   const r=9.8+6.04*i;
   arc(-385,0,r,.38,16.62,0,0x4f443b);
   for(let k=1;k<9;k++)arc(-385,0,r-k*.65,.022,16.66,0,0xb4a99a);
   for(let j=0;j<12;j++){
    let a=j*tau/12;
    disk(-385+r*cos(a),r*sin(a),.27,.27,16.55,0,0xf7d185,0,0xf7d185,6)
   }
  }
  withFinish(9,()=>disk(-368,0,10.3,14.1,18.61,.58,0x455557,0,0x638187,48));
  withFinish(9,()=>{
  // The launch viewing window is framed in charcoal acoustic panels.
  arc(-385,0,50,4,18.6,21,0x353940,.689,tau-.689);
  for(let i=0;i<5;i++)arc(-385,0,52.35,.91,19+i*3.85,.76,ivory,.689,tau-.689);
  disk(-385,0,57.63,54.77,39.48,0,0x313033,0,0x313033,70);

  });
  disk(-385,0,58,55,39.5,3,ivory,0,0xc8cbbe,72);
  dome(-385,0,55,52,4.4,0xe4e3d9,0,42.5,60,4);
  for(let i=0;i<56;i++){
   let t=.86+(tau-1.72)*i/55;
   slab(-385+52*cos(t),52*sin(t),.54,1.9,18.62,20.88,0xb9aa95,t-pi/2);
  }
  arc(-385,0,30,1.57,45.81,.47,0xc1b6a7);
  disk(-385,0,14,14,46.5,.47,rail,0,0x879ca4,42);
  // Facing the pool, recessed lighting runs beneath the promenade edge.
  for(let k of [-1,1]){
   for(let x of [-272,-191,-110,146,227,294]){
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
    const x=-16-j*2.92,z=3.18-.64*j;
    slab(x,y,.17,.17,z-.13,1.17,0x957b53);
    if(j!==4)quad([x,y,z+1],[x-2.92,y,z+.36],[x-2.92,y,z+.23],[x,y,z+.87],0xa5734b);
    slab(x,y+k*3.3,2.95,5.77,.32,z-.18,0xc3bba9,0,0x69814a);
    for(let m of [-1,1])dome(x+.61*m,y+k*(3.4+m),1.38,1.45,.84,m===1?0x88924a:0x607239,0,z+.14,6,3)
   }
  }
  // Twin dormitory facades, flags, delivery drones and a pedestrian lane.
  flat(-210,-222,24,78,0xd2c8b7,0,.31);
  for(let j=0;j<29;j++)flat(-210,-184-j*2.73,24,.031,0xb4a496,0,.324);
  for(let k of [-1,1]){
   const X=u=>-210+k*u;
   for(let z of [0,3.31,6.34,9.57])flat(X(z),-222,.035,78,0xb3a794,0,.328);
   // A projecting, two-storey limestone portal and recessed doorways.
   slab(X(14.7),-193.18,6.04,4.74,.29,10.16,0xeee4d6);
   for(let i=1;i<4;i++)slab(X(14.7),-190.8,6.03,.037,.29+i*2.55,.039,trim);
   for(let a of [-1,1])slab(X(14.7+a*1.17),-190.8,.033,.027,.3,10.14,trim);
   ['CADET','DORMITORY'].forEach((title,j)=>signage(title,X(14.56),-190.76,6.46-j*.61,title.length*.3,.53,0,0x373637));
   for(let i=0;i<16;i++){
    const y=-196-i*3.49;
    slab(X(12.85),y,.26,.16,.32,4.68,0x96724d);
    slab(X(12.8),y-1.74,.27,3.46,3.63,.098,0xb19779);
    slab(X(12.8),y-1.74,.27,3.46,4.56,.098,0xb19779);
    slab(X(11.86),y-1.74,.25,3.47,4.89,.074,0xf7d185);
    slab(X(12.04),y,.22,.21,5.42,3.61,0xb2a68b);
    if(i%4===0){
     for(let m of [-1,1]){
      slab(X(12.75),y+m*.74,.33,1.43,.36,3.28,0x304451);
      slab(X(12.53),y+m*.16,.14,.045,1.34,1.09,0xa18969)
     }
    }
   }
   for(let j=0;j<7;j++){
    const y=-192-j*10.08,x=X(6.18);
    slab(x,y,2.65,5.7,.31,.39,ivory,0,0x6e7543);
    tree(j===0?X(9.32):X(7.01),y-1.46,j===0?.87:.73+rnd()*.21);
    for(let l=0;l<7;l++)shrub(x+.57*k*(l%2?1:-1),y-2.22+.73*l,.65,1.44,.47+rnd()*.45,l%4);
    slab(X(9.21),y,2.65,5.7,.31,.39,ivory,0,0x6e7543);
    for(let l=0;l<6;l++)shrub(X(9.21)+.54*k*(l%2?1:-1),y-2.22+.78*l,.65,1.83,.89+rnd()*.74,l%4);
    slab(X(6.18),y-4.97,1.59,.87,.31,.49,0x947756);
    if(j===0)continue;
    const bx=X(5.21);
    slab(bx,y+1.37,.114,.114,.31,5.89,0x46494c);
    slab(X(4.69),y+1.37,1.18,.12,5.99,.089,0x444649);
    withFinish(9,()=>slab(X(4.57),y+1.37,.971,.063,3.77,2.08,0x1b315b));
    signage('USSA',X(4.57),y+1.427,4.27,.77,.29);
    const sx=X(4.57),sy=y+1.428;
    const point=t=>[sx+.394*cos(t),sy,5.02+.43*sin(t)];
    for(let m=0;m<3;m++)strut(point(tau*m/3-pi/6),point(tau*(m+1)/3-pi/6),.023,ivory,4);

   }
   for(let i=0;i<72;i++){
    let x=-295+i*7.94;
    if(Math.abs(x-17)<82)continue;
    for(let j=0;j<3;j++)shrub(x+1.64*j,k*(43.9+sin(i+j)),.39,2.09,.69+.56*rnd(),(i+j)%4)
   }
  }

  cart(-206.21,-191.46,.34,-.24);
  drone(-209.29,-197.21,7.05,-.13,1.38,true);
  drone(-209.15,-222.61,7.29,.12,1.34,true);
  for(let k of [-1,1]){
   for(let j=0;j<3;j++){
    const y=-202-j*20;
    const x=-210+11.21*k;
    slab(x,y,1.09,12,.32,.44,ivory,0,0x617042);
    for(let i=0;i<12;i++)shrub(x,y-5.56+i,.69,1.25,.68+rnd()*.54,i%4)
   }
   for(let i=0;i<15;i++){
    const y=-197-i*3.49,x=-210+12.97*k;
    for(let j of [-1,1]){
     const yy=y+j*.81;
     slab(x,yy,.08,.11,.315,4.48,0x44392b);
     withFinish(14,()=>slab(x-.133*k,yy,.07,1.47,.33,4.16,0x766a58))
    }
   }
   for(let j=0;j<11;j++)shrub(-210+k*(10.8+1.44*cos(j*2.4)),-190+j*.21,.34,1.57,.95+rnd()*.93,j%4)
  }
  // Park gardens along the pool leave the parade court and the chapel open.
  for(let k of [-1,1])for(let i of [0,1,2,5,6,7]){
   const x=[-272,-191,-110,0,0,146,227,294][i];
   for(let j=0;j<16;j++){
    const u=x-24+rnd()*48,v=k*((j%2?51:70)+10*rnd());
    if(nearWing(u)&&Math.abs(v)>53)continue;
    tree(u,v,j%3===0?.49+rnd()*.24:.63+rnd()*.37)
   }
   for(let side of [-1,1])link(x+side*28,49*k,x+side*28,84*k,2.8,shell,.26);
   link(x-29,66*k,x+29,66*k,2.8,shell,.27);
   for(let q of [-1,1]){
    for(let j=0;j<11;j++){
     let u=x+q*22.1+(j%2?1:-1),v=k*(47.5+j*1.58);
     if(nearWing(u)&&Math.abs(v)>53)continue;
     dome(u,v,1.47,1.75,1.23,[0x748249,0x618146,0x6e7036,0xb69866][j%4],0,.31,5,2)
    }
    slab(x+q*15,69*k,8,.8,.28,.57,0x92694c);
    slab(x+q*15,69.39*k,8,.11,.84,.61,0x97694f)
   }
  }
  // The blue and red blocks are the laboratories and campus-life courts.
  // The longer green-roof wings continue toward the launch site.
  for(const k of [-1,1]){
   for(const x of [-272,-191,-110,146,227,294]){
    flat(x,k*66,69,41,0x899c62,0,.17);
    promenade(x-36,k*34,x-36,k*115,6,0,.249);
    for(let j=0;j<13;j++){
     const X=x-32+j*5.3;
     shrub(X,k*(88+1.8*sin(X)),.22,3.42,.82+.56*rnd(),j%4);
     if(j%3===1)tree(X,k*(85+4*rnd()),.87+.32*rnd())
    }
   }
   for(let i=0;i<31;i++){
    const x=-291+i*20.28;
    if(Math.abs(x-17)<85)continue;
    tree(x,k*(46+1.8*rnd()),.61+.29*rnd());
    if(i%2===0){
     slab(x,k*38,3.44,1,.3,.46,0x8b7055);
     slab(x,k*38.45,3.44,.13,.76,.59,0x997c5c);
     disk(x-3,k*29,.112,.112,.24,6.7,0x675f55,0,ivory,5);
     quad([x-3,k*29,6.72],[x-3,k*29,4.09],[x-1.55,k*29+.27,4.04],[x-1.55,k*29+.27,6.67],0x274970)
    }
   }
   promenade(-421,k*103,341,k*103,8);
   avenueTrees(-421,k*103,-85,k*103,16,7.1,.82);
   avenueTrees(119,k*103,341,k*103,11,7.1,.82);
   for(let x of [-302,-119,151,249,330])promenade(x,k*93,x,k*213,5.3);
   for(let i=0;i<4;i++){
    const x=[-245,-54,84,207][i],w=[76,95,95,83][i];
    if(k<0&&(i===1||i===2))continue;
    terrace(x,130*k,w,22,4,i);
    if(k<0&&i===0)terrace(-254,-177,54,21,3,1);
    else terrace(x,k*184,w,26,3,i+1);
    for(let n=0;n<26;n++)shrub(x-w*.454+w*.908*n/25,k*(130+7.52+1.16*cos(n*3.82)),18.49,3.42,1.23+.42*sin(n*2.41),n%3===1?0:3);
    const end=k<0&&i===0?-273:x+(i%2?-1:1)*(w*.5-11);
    terrace(end,k*156,20,27,4,2);
    for(let j=0;j<4;j++)tree(x-12+j*8,k*156,.52)
   }
   for(let x of [-159,290]){
    terrace(x,k*159,36,78,4,3);
    for(let j=0;j<3;j++)for(let n=0;n<5;n++){
     const z=5.84+j*4.05+n*.723;
     for(let a of [-1,1])slab(x+18.48*a,k*159,.93,70,z,.12,0xb99b7e,0,ivory)
    }
   }
   // Paired residential buildings on either side of the cadet walk.
   if(k<0){
    for(let t of [-1,1]){
     terrace(-210+t*24,-223,23,62,3,1);
     pavilion(-210+t*52,-293,61,22,4,0,1);
     pavilion(-210+t*65,-247,14,44,3,0,1);
     flat(-210+t*46,-259,77,96,0xbfb59f,0,.195);
     for(let j=-1;j<2;j++)tree(-210+t*46,-255+j*8,.68)
    }
    promenade(-210,-119,-210,-315,17)
   }
   for(let n=k<0?2:0;n<7;n++){
    const x=[-253,-166,-70,17,104,199,290][n];
    homes(x,k*265,k,n%5,n>4?2:3)
   }
   // Paired support wings enclose narrow service courts behind the rotunda.
   flat(-359,k*187,103,247,0xbcb4a0,0,.179);
   terrace(-383,140*k,30,115,3,2);
   terrace(-331,140*k,22,115,3,1);
   pavilion(-353,91*k,25,19,2);
   pavilion(-359,295*k,79,22,3);
   pavilion(-358,256*k,76,17,3);
   for(let t of [-1,1])pavilion(-358+31*t,235*k,14,21,3);
   for(let j=0;j<9;j++)tree(-356,k*(111+j*10),.61);
   promenade(-448,k*69,-312,k*69,6);
   promenade(-410,k*73,-410,k*317,7);
   promenade(-311,k*59,-311,k*324,7,16);
   for(let j=0;j<15;j++)tree(-420,k*(70+j*16),.94);
   for(let j=0;j<19;j++)if(k>0||Math.abs(-90+j*34)>15)tree(-300+j*34,k*(205+2.8*rnd()),.94)
  }
  // The near row in the aerial is a line of generous courtyard gardens.
  // Leave the chapel and the plaza clear as the reference shows.
  for(const k of [-1,1]){
   for(let x of [-272,-191,-110,146,227,294]){
    for(let i=0;i<8;i++)tree(x-28+8*i,k*(52+3*rnd()),.67+.46*rnd());
    for(let i=0;i<5;i++)tree(x-31,k*(56+9*i),.64+.23*rnd())
   }
   for(let x of [-297,-207,-127,-37,63,163,258,318])lamp(x,k*98)
  }
  // Two-storey glazed assembly hall with an open colonnade on the
  // north parade court, and the longer louvred blocks on either side.
  {
   const x=17;
   for(let side of [-1,1]){
    const X=x+101*side;
    terrace(X,-158,32,78,4,2);
    for(let j=0;j<3;j++)for(let l=0;l<5;l++){
     let z=5.98+j*4.05+.701*l;
     slab(X-16.38*side,-158,1.19,70,z,.114,0x9d8066,0,ivory);
     slab(X,-118.55,24.2,1.09,z,.114,0x9d8066,0,ivory)
    }
    pavilion(x+48*side,-143,27,34,2,0,1);
    promenade(x+73*side,-201,x+73*side,-102,7.5,7)
   }
   flat(x,-100,141,65,0xc6bcaa,0,.312);
   withFinish(14,()=>slab(x,-139,72,36,.24,12.16,0x5b6a70));
   slab(x,-138,73.1,36.9,11.82,.61,ivory,0,0x819055);
   slab(x,-124,80,40,11.43,.49,0xa98661,0,ivory);
   slab(x,-124,80.5,40.5,11.89,.2,ivory);
   for(let j=-12;j<=12;j++){
    const X=x+j*2.83;
    slab(X,-120.78,.135,.43,.28,11.14,0xb29069);
    if(j%2===0)slab(X,-120.46,2.72,.33,.32,4.66,0x73593c);
    withFinish(18,()=>quad([X+.19,-120.97,.43],[X+2.63,-120.97,.43],[X+2.63,-120.97,11.3],[X+.19,-120.97,11.3],j%3===2?0x967249:0x5f5748));
    for(let n=0;n<3;n++)flat(X,-108.1-n*4,.28,1.21,0xf7d185,0,11.4)
   }
   for(let z of [4.71,5.47,9.87,10.93])slab(x,-120.5,72,.39,z,.15,0x886d50);
   for(let j=0;j<11;j++){
    const X=x-28+j*5.6;
    slab(X,-110,1.23,1.33,.28,11.16,ivory);
    slab(X,-110,1.42,1.53,.28,.45,trim);
    slab(X,-110,1.37,1.53,10.82,.65,trim);
    if(j%2===0)lampPool(X,-109.2,5,.54)
   }
   flat(x,-102,76,8,0xd9cbb5,0,.351);
   for(let j=0;j<23;j++)flat(x-51.7+j*4.7,-73,.042,66,0xaea18c,0,.354);
   for(let j=0;j<13;j++)flat(x,-45-j*4.7,107,.043,0xaa9b88,0,.355);
   for(const k of [-1,1]){
    for(let n=0;n<4;n++){
     const X=x+k*(10.4+n*3.51),Y=-53-n*13;
     slab(X,Y,8.7,3.83,.29,.54,ivory,0,0x738453);
     for(let j=0;j<16;j++)shrub(X-3.96+j*.52,Y+.72*cos(j*4.3),.82,1.08,.64+.41*rnd(),j%4);
     tree(X+3*k,Y,.61+(.26*rnd()));
     tree(X+3*k,Y-6,.67);
     if(n<2){
      const u=X-k*1.42;
      strut([u,Y,.68],[u,Y,9.32],.067,0xb0a895,5);
      disk(u,Y,.144,.144,9.26,.22,0xbd935c,0,0xe4c581,8);
      const flag=(i,j)=>[u+2.26*i,Y+.14*sin(i*7+j),9.17-1.34*j-.51*i+.08*sin(i*7)];
      withFinish(9,()=>{for(let i=0;i<9;i++)quad(flag(i/9,0),flag((i+1)/9,0),flag((i+1)/9,1),flag(i/9,1),0x1a3e86)});
      signage('NASA',u+1.17,Y+.16,8.32,1.43,.48);
      quad([u+.33,Y+.186,7.86],[u+.34,Y+.186,7.92],[u+1.96,Y+.186,8.66],[u+1.95,Y+.186,8.59],0xce4044)
     }
    }
   }
   robotDog(21.55,-48.29,.35);
   cart(12.72,-51.4,.35,2.12,false);
   drone(23.48,-53.8,11.82,-.34,1.62);
   drone(5.42,-86.7,15.44,.31,1.66);
   drone(2.36,-99.4,18.65,.37,1.63)
  }
  // Housing terraces, crossed garden lanes, training lawn and mission labs.
  const campusBays=[-355,-252,-165,-68,18,106,200,291];
  for(let j=0;j<campusBays.length;j++){
   const x=campusBays[j];
   homes(x,-1045,-1,(j+4)%5,j===0||j>5?2:3);
   if(j!==1)homes(x,-385,1,j%5,2+j%2);
   else {
    pavilion(-252,-379,63,26,3,0,1);
    for(let s of [-1,1])pavilion(-252+s*21,-404,18,25,2);
    withFinish(14,()=>slab(-210,-307,31,5.4,5.9,5.6,0x5f7279));
    slab(-210,-307,32,6.1,5.5,.48,ivory);
    slab(-210,-307,32,6.1,11.49,.48,ivory)
   }
   const w=j===0?78:66;
   if(j<7){
    terrace(x,-465,w,29,j===0?3:4,j+1);
    for(let k of [-1,1])pavilion(x+k*(w*.5-10),-440,19,20,3);
    // The long solar screens step around the sides of the lawn.
    for(let n=0;n<3;n++)for(let i=0;i<5;i++){
     let z=6.04+4.05*n+i*.685;
     if(j===0&&n===2)continue;
     quad([x-w*.5+3.8,-480.4,z],[x+w*.5-3.8,-480.4,z],[x+w*.5-3.8,-480.4,z+.19],[x-w*.5+3.8,-480.4,z+.19],0xbba68e)
    }
   }
  }
  for(const y of [-1106,-988,-969,-741,-417,-337])avenueTrees(-404,y,340,y,48,5.5,.85);
  for(let x of [-305,-210,-118,-26,62,151,247]){
   promenade(x,-1106,x,-979,5.2);
   promenade(x,-485,x,-317,5.1);
   if(x!==-210)avenueTrees(x,-404,x,-335,7,5,.65)
  }
  flat(-35,-523,735,58,0x89994e,0,.215);
  promenade(-412,-494,344,-494,12);
  promenade(-412,-561,344,-561,10);
  for(let i=0;i<43;i++){
   const x=-392+16.8*i;
   if(x>313)continue;
   tree(x,-486,.81+.17*rnd());tree(x,-568,.79+.19*rnd());
   if(i%3===1)for(let k of [-1,1]){
    slab(x,-527+39.3*k,6.2,1.36,.18,.47,0xb79b73);
    for(let j=-1;j<=1;j++)shrub(x+1.96*j,-527+40.4*k,.26,2.54,1.42,j+1)
   }
  }
  for(let n=0;n<228;n++){
   const x=-265+rnd()*19,y=-544+rnd()*18;
   if(Math.abs(y+535)<2)continue;
   for(let j=0;j<5;j++){
    const u=x+.31*cos(j*2.38),v=y+.31*sin(j*2.38),h=.25+rnd()*.17;
    tri([u-.018,v,.21],[u+.018,v,.21],[u+.07,v-.029,h],j%2?0x637d38:0x9a9e49);
    if(j===1)tri([u+.07,v-.04,h],[u+.11,v-.04,h+.024],[u+.028,v-.04,h+.033],0xefd45c)
   }
  }
  for(const [x,y,z,s] of [[-251,-531.2,7.71,2.17],[-229,-541.7,11.05,1.98],[-212,-531,19.08,1.68],[-173,-514,27,1.86],[-129,-524,32,2.29],[-191,-514,15,2.05],[-217,-517,17.91,1.83]])drone(x,y,z,rnd()*tau,s);
  // Symmetric groups about the training forecourt, with three taller
  // workshop sheds at the west end facing the practice pitches.
  for(const x of [-62,-15,73,120]){
   terrace(x,-615,31,67,3,4);
   for(let j=0;j<2;j++)for(let l=0;l<5;l++){
    const z=5.9+4.05*j+l*.69;
    slab(x,-580.78,23,1.1,z,.15,0xb5a994)
   }
  }
  for(const x of [-37,97])pavilion(x,-698,79,22,2,0,2);
  for(const x of [-385,-327]){
   terrace(x,-676,23,67,4,2);
   for(let j=0;j<3;j++)for(let l=0;l<4;l++){
    const z=6.1+j*4.06+l*.87;
    slab(x-11.91,-676,1.33,60,z,.13,0xb9ac96,0,ivory);
    slab(x,-710,16,1.64,z,.135,0xa69782,0,ivory)
   }
  }
  pavilion(-357,-594,80,26,3,0,2);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   const x=i?-161:-250,y=j?-594:-688,side=j?1:-1;
   flat(x,y,76,65,0xb9b09e,0,.17);
   pavilion(x,y+side*13,60,15,3,0,2);
   for(let k of [-1,1])pavilion(x+22*k,y-10*side,16,28,2,0,2);
   flat(x,y-side*11,25,24,0x788c4b,0,.22);
   for(let t of [-1,1])tree(x+t*8,y-side*12,.67)
  }
  for(let [x,y,w,d] of [[197,-684,28,77],[242,-684,27,77],[289,-684,27,77],[201,-591,69,29],[295,-591,69,29]]){
   pavilion(x,y,w,d,2,0,2);
   const long=w>d,angle=long?0:pi/2;
   for(let k of [-1,1]){
    let [X,Y]=axis(x,y,0,k*7.94,angle);
    flat(X,Y,Math.max(w,d)-8,6.3,0x4e6678,angle,10.33);
    for(let n=-5;n<=5;n++){
     let [u,v]=axis(X,Y,n*5.87,0,angle);
     flat(u,v,.29,6.24,0xb8bfc1,angle,10.4)
    }
   }
  }
  for(let x of [-405,-302,-114,31,151,341])avenueTrees(x,-727,x,-574,9,5.6,.76);
  promenade(-306,-640,-116,-640);
  promenade(-104,-666,151,-666);
  promenade(151,-628,342,-628);
  for(let y of [-718,-571])avenueTrees(-405,y,351,y,49,4.8,.77);
  // Regulation markings distinguish the practice pitches from the
  // display field inside the stadium and the oval running track.
  function football(x,y,edge=false,scale=1){
   const s=scale,Z=.31,green=0x508144;
   const tile=(u,v,w,d,z,c)=>flat(x+u*s,y+v*s,w*s,d*s,c,0,z);
   tile(0,0,63,117,Z,green);
   if(edge){
    for(let k of [-1,1]){
     tile(k*32,0,2.8,120,.315,0xc77d47);
     tile(0,k*59.6,64.8,3.3,.315,0xcb8654)
    }
   }
   for(let i=-6;i<6;i++)tile(0,(i+.5)*9.144,48.8,9.144,.325,i%2?0x609246:0x548342);
   for(let j=-12;j<=12;j++)tile(0,j*4.572,48.8,j%2===0?.19:.11,.342,ivory);
   for(let k of [-1,1]){
    tile(k*24.38,0,.22,109.72,.351,white);
    for(let j=-10;j<11;j++)tile(k*9.2,j*4.572,.72,.3,.359,white);
    const X=x,Y=y+k*54.86*s;
    strut([X,Y+k*1.2,.28],[X,Y+k*1.2,2.91],.107,white,5);
    strut([X,Y+k*1.2,2.91],[X,Y,3.36],.099,white,5);
    strut([X-2.83,Y,3.36],[X+2.83,Y,3.36],.075,white,6);
    for(let t of [-1,1])strut([X+2.83*t,Y,3.36],[X+2.83*t,Y,12.51],.058,white,5)
   }
  }
  function soccer(x,y,length,width,a=0){
   const f=(u,v,w,d,z,c)=>{let p=axis(x,y,u,v,a);flat(p[0],p[1],w,d,c,a,z)};
   f(0,0,width+6,length+6,.276,0x527e42);
   for(let j=0;j<10;j++)f(0,length*((j+.5)/10-.5),width,length*.1,.293,j%2?0x65894b:0x6a914d);
   for(let k of [-1,1]){
    f(k*width*.5,0,.15,length,.314,ivory);
    f(0,k*length*.5,width,.15,.315,ivory);
    f(0,k*(length*.5-13),width*.58,.16,.316,ivory);
    for(let t of [-1,1]){
     f(t*width*.29,k*(length*.5-6.5),.15,13,.317,ivory);
     const p=(u,v,z)=>axis(x,y,u,k*length*.5+v,a,z);
     const h=t*3.66;
     strut(p(h,0,.3),p(h,0,2.74),.066,white,4);
     strut(p(h,0,2.74),p(h,1.82*k,.3),.048,white,4);
     if(t===1){
      strut(p(-h,0,2.74),p(h,0,2.74),.064,white,4);
      for(let i=-3;i<=3;i++)strut(p(i,0,2.7),p(i,k*1.82,.3),.018,0xccceca,3)
     }
    }
   }
   f(0,0,width,.16,.313,ivory);
   arc(x,y,8.5,.18,.314,0,ivory)
  }
  for(let x of [-566,-475])football(x,-855,true,1.17);
  for(let x of [-567,-474])soccer(x,-1054,114,65);
  for(let x of [-568,-477]){
   soccer(x,-665,106,68);
   soccer(x,-554,98,68)
  }
  football(-533,-439,true);
  for(let y of [-607,-501])promenade(-613,y,-420,y,3.3);
  promenade(-524,-976,-524,-739,6.2);
  for(let x of [-610,-424]){
   for(let y of [-1082,-1012,-929,-847,-776,-672,-538,-461,-394]){
    slab(x,y,.4,.4,.19,15.44,rail);
    slab(x,y,3.12,.55,15.2,1.41,0x536176);
    for(let j=-1;j<=1;j++)flat(x+j,y,.72,.59,0xffeac2,0,16.68)
   }
  }
  {
   const x=-41,y=-853;
   function ovalTrack(r,z){
    const L=[];
    for(const k of [-1,1])for(let i=0;i<=26;i++){
     const a=(i/26+(k<0?1:0))*pi;
     L.push([x+r*cos(a),y+k*43+r*sin(a),z])
    }
    return L
   }
   function band(a,b,z,c){
    const p=ovalTrack(a,z),q=ovalTrack(b,z);
    p.forEach((u,i)=>{const j=(i+1)%p.length;quad(u,p[j],q[j],q[i],c)})
   }
   band(.1,52,.236,0x76934c);
   band(36.5,46.3,.284,0xb76d4a);
   for(let j=0;j<=8;j++)band(36.5+1.22*j,36.61+1.22*j,.296,0xefdcc4);
   for(let j=0;j<8;j++)flat(x+37.15+1.22*j,y+35.4-j*1.31,1.22,.19,ivory,0,.32);
   football(x,y);
   for(let s of [-1,1]){
    for(let j=0;j<7;j++){
     const X=x+s*(49+1.22*j);
     slab(X,y,1.24,79,.22,.87+.56*j,shell,0,j%2?0x8a9699:0xd6d0c0);
     for(let l of [-29,0,29])flat(X,y+l,1.24,1.68,0x455465,0,1.15+.56*j)
    }
    for(let j=-3;j<=3;j++)slab(x+s*57.7,y+11.4*j,.19,.19,5.15,.97,rail);
    slab(x+s*57.7,y,.14,79,5.97,.15,rail)
   }
  }
  // Two ball diamonds turn inwards. Their cages, dugouts and backstops
  // sit outside the foul lines instead of taking up the outfield.
  function diamond(x,y,a){
   const p=(X,Y,z=.32)=>axis(x,y,X,Y,a,z);
   const tile=(X,Y,w,d,z,col)=>{const [u,v]=p(X,Y);flat(u,v,w,d,col,a,z)};
   for(let j=0;j<24;j++){
    const arcP=(i,r,z)=>p(.926*r*cos(i*pi/48),.926*r*sin(i*pi/48),z);
    tri(p(0,0,.28),arcP(j,100,.28),arcP(j+1,100,.28),0x63814a);
    tri(p(0,0,.302),arcP(j,48,.302),arcP(j+1,48,.302),0xc5916c);
    quad(arcP(j,94,.3),arcP(j,100,.3),arcP(j+1,100,.3),arcP(j+1,94,.3),0xb18c6c);
    quad(arcP(j,100,.29),arcP(j+1,100,.29),arcP(j+1,100,2.95),arcP(j,100,2.95),0x405963);
    strut(arcP(j,100,3),arcP(j+1,100,3),.099,0xf3c464,4)
   }
   tile(13.72,13.72,23.6,23.6,.31,0x63884d);
   tile(46,0,93,.22,.33,ivory);
   tile(0,46,.22,93,.33,ivory);
   const [cx,cy]=p(13.1,13.1);
   disk(cx,cy,3,3,.33,.21,0xa17949,0,0xc5996d,14);
   tile(13.1,13.1,1,.49,.57,ivory);
   for(let i of [0,27.43])for(let j of [0,27.43])tile(i,j,.86,.86,.35,white);
   for(let side of [0,1]){
    const at=(u,v,z)=>side?p(v,u,z):p(u,v,z);
    const slabAt=(u,v,w,d,z,h,col)=>{const [X,Y]=at(u,v);slab(X,Y,w,d,z,h,col,a+side*pi/2)};
    slabAt(26,-6,19,5,.22,.24,shell);
    slabAt(26,-8,19,.22,.36,2.46,blue);
    slabAt(26,-6,20,5.77,2.68,.21,ivory);
    for(let k of [-1,1])slabAt(26+8.45*k,-4,.17,.17,.3,2.39,trim);
    for(let n=0;n<4;n++)slabAt(11,-14-n*1.1,33,1.13,.17,.82+.47*n,n%2?rail:stone);
    for(let j=0;j<6;j++)strut(at(-8+j*4,-9,.33),at(-8+j*4,-9,7.6),.086,rail,4);
    for(let z=1;z<=7;z+=1.5)strut(at(-8,-9,z),at(12,-9,z),.04,rail,3);
    strut(at(92,0,.28),at(92,0,13),.092,0xeec46d,5)
   }
  }
  diamond(-157,-941,pi/2);
  diamond(-249,-775,-pi/2);
  // The hard courts are laid out in banks with one net per court.
  for(let j=0;j<4;j++)for(let t=0;t<2;t++){
   const x=-375+40*t,y=-882+37*j;
   flat(x,y,37.9,29.3,0x62805b,0,.284);
   for(let n of [-1,1]){
    const Y=y+6.8*n;
    flat(x,Y,23.8,10.96,0x4e7364,0,.298);
    for(let q of [-1,1]){
     flat(x+q*11.89,Y,.109,10.96,ivory,0,.31);
     flat(x+q*6.4,Y,.104,8.23,ivory,0,.31);
     flat(x,Y+q*5.46,23.83,.115,ivory,0,.31);
     flat(x,Y+q*4.12,23.83,.103,ivory,0,.31);
     slab(x,Y+q*5.99,.097,.104,.35,1.03,0x24443b)
    }
    flat(x,Y,12.88,.1,ivory,0,.31);
    slab(x,Y,.058,12,.46,.78,0x3f4543,0,white);
    flat(x,Y,.109,12,ivory,0,1.26)
   }
  }
  for(let i=0;i<3;i++){
   const x=-387+i*28;
   flat(x,-936,27,52,0xc49a7e,0,.296);
   flat(x,-936,23.8,14.4,0x9f7065,0,.31);
   for(let k of [-1,1]){
    flat(x+11.9*k,-936,.15,14.4,ivory,0,.32);
    flat(x,-936+7.2*k,23.8,.15,ivory,0,.32);
    slab(x+12.79*k,-936,.1,.1,.32,3.63,rail);
    slab(x+11.58*k,-936,.1,2.15,3.25,1.22,white)
   }
   arc(x,-936,2,.16,.32,0,ivory)
  }
  for(let y of [-968,-744])avenueTrees(-609,y,332,y,52,5.2,.92);
  for(let x of [-414,-302,-112,42,334])avenueTrees(x,-962,x,-750,14,5.35,.87);
  for(let j=0;j<20;j++){
   const t=j*tau/20;
   const X=188+135*cos(t),Y=-851+104*sin(t);
   lamp(X,Y,6.4);
   if(Math.abs(sin(t))>.23&&Math.abs(cos(t))>.2)tree(X-4.6,Y+5,.88)
  }
  for(let k of [-1,1]){
   promenade(188,-851+93*k,188,-851+k*124,19);
   promenade(188+121*k,-851,188+k*158,-851,14);
   for(let j=-2;j<=2;j++){
    let x=188+j*7;
    slab(x,-851+k*114,.24,.24,.31,8.94,rail);
    quad([x,-851+k*114,9.1],[x+3.52,-850.4+k*114,8.89],[x+3.52,-850.4+k*114,7],[x,-851+k*114,7.2],0x27446b)
   }
  }
  // The planted drainage edge in front of the training pitch.
  {
   const shore=curve([[-614,-345],[-591,-353],[-572,-355],[-545,-358],[-494,-351],[-427,-351]],7);
   ribbon(shore,14.4,0x657443,.257);
   ribbon(shore,9.8,0x415f61,.38);
   ribbon(shore,3.17,0xddd4be,.299,-10);
   for(let i=0;i<220;i++){
    const x=-590+39*rnd(),y=-361.42+.79*rnd()-.13*(x+571),z=.31;
    const h=.48+.58*rnd();
    for(let n=0;n<4;n++){
     const a=rnd()*tau,u=cos(a)*.18,v=sin(a)*.18;
     tri([x-.038,y,z],[x+.038,y,z],[x+u,y+v,z+h+.13*n],[0x526133,0x9c9348,0x728341][n%3])
    }
   }
   for(let n=0;n<59;n++)shrub(-581+42*rnd(),-361.86+rnd(),.31,.78,.38+.34*rnd(),n%3);
   for(let y=-375;y>-503;y-=12)for(let x of [-607,-418])tree(x,y,1+rnd()*.46);
   for(let x of [-604,-590,-581,-576,-572,-491,-481,-469,-460,-438])tree(x,-395,1.01);
   for(let x of [-579,-566,-553,-534,-519,-501])tree(x,-503,1.23);
  }
  stadium(188,-851,pi/2,1.09);
  for(let k of [-1,1]){
   for(let j=0;j<4;j++){
    let r=88+j*1.45;
    for(let l=0;l<24;l++){
     const point=(i,v,z)=>[188+111*sin(i*.058-.696),-851+k*v*cos(i*.058-.696),z];
     quad(point(l,r,19+j),point(l,r+1.5,20+j),point(l+1,r+1.5,20+j),point(l+1,r,19+j),0xb78e61);
    }
   }
   for(let j=-2;j<=2;j++)slab(188+33*j,-851+k*88,.6,.6,.2,39,rail)
  }
  // The stadium perimeter supports stadium lighting, with light banks turned toward the field.
  for(let k of [-1,1])for(let i=-2;i<=2;i++){
   let x=188+33*i;
   slab(x,-851+k*88,8,1.4,38.5,2.6,blue);
   for(let l=-2;l<=2;l++)slab(x+l*1.47,-851+k*87.1,1.19,.6,39,1.6,ivory)
  }
  {
   // Stadium end zone, viewed west toward the main video board.
   // u is the transverse field offset, d is the distance from midfield.
   const X=188,Y=-851,turf=.43;
   const p=(u,d,z)=>[X-d,Y-u,z],ink=0x172233, navy=0x162339, aluminium=0xa8acac, gilt=0xe7ae56;
   const box=(u,d,w,l,z,h,c,m=9)=>withFinish(m,()=>slab(X-d,Y-u,l,w,z,h,c));
   const panel=(points,c,m=9)=>withFinish(m,()=>quad(...points.map(r=>p(...r)),c));
   const stroke=(a,b,r,c,m=9,n=4)=>withFinish(m,()=>strut(p(...a),p(...b),r,c,n));
   const word=(t,u,d,z,w,h,a=-pi/2,c=0xf0eee2)=>signage(t,...p(u,d,z),w,h,a,c);
   // Mown bands, sidelines, hash marks and painted end zones.
   withFinish(2,()=>disk(X,Y,77.18,52.21,turf-.025,0,0x387047,0,0x387047,72));
   box(0,0,63,120,turf-.019,0,0x365b3a,2);
   for(let i=-10;i<10;i++){
    const d=(i+.5)*4.86;
    box(0,d,49.08,4.86,turf,0,i%2?0x46753d:0x528041,2);
    box(0,i*4.86,49.08,.118,turf+.011,0,0xe9e6cf,9);
    for(let k of [-1,1])for(let n=1;n<5;n++)for(let j of [3.1,23.98])box(k*j,i*4.86+n*.972,.74,.096,turf+.014,0,0xe8e6cd,9)
   }
   const marks=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011'];
   const digit=(u,d,n)=>{
    const bits=marks[n];
    for(let i=0;i<7;i++)if(bits[i]==='1'){
     const U=i===0?-.83:i===6?.83:i===3?0:i<3?-.41:.41;
     const D=i%3===1?.41:i%3===2?-.41:0;
     box(u+U,d+D,i%3?.83:.21,i%3?.205:1.03,turf+.027,0,0xf0eddb,9)
    }
   };
   for(let k of [-1,1]){
    box(k*24.76,0,.44,117.12,turf+.031,0,0xf6f3de);
    box(0,k*53.51,49.1,9.82,turf,0,0x16263e,2);
    box(0,k*48.61,49.41,.31,turf+.037,0,0xfcf8e5);
    box(0,k*58.52,49.6,.33,turf+.024,0,0xf6f2e0);
    for(let b of [49.01,58.09])box(0,k*b,49.07,.091,turf+.023,0,0xcd9e55);
    for(let j=-4;j<=4;j++){
     digit(k*16.64,j*9.72+k*.73,5-Math.abs(j));digit(k*16.64,j*9.72-k*.73,0)
    }
    // Broad collegiate USSA lettering in the turf.
    const paint=(u,d,b,l)=>box(k*u,k*(53.5+d),b,l,turf+.019,0,0xede8d6);
    for(let t of [-5.01,5.01]){
     for(let j of [-1,0,1])paint(t,j*2.76,7.27,1.25);
     for(let j of [-1,1])paint(t-j*3.19,j*1.41,1.64,2.79)
    }
    for(let j of [-1,1]){
     paint(-15.03+j*3.05,.05,1.68,6.73);paint(-15.03+j*3.07,2.83,2.71,1.15);
     paint(15.03+j*3.07,-2.85,2.29,1.14);
     panel([[k*(15.03+j*3.94),k*50.15,.449],[k*(15.03+j*2.41),k*50.15,.449],
      [k*(15.03+j*.16),k*56.81,.449],[k*(15.03+j*1.81),k*56.81,.449]],0xede8d6)
    }
    paint(15.03,2.78,3.64,1.11);paint(15.03,-.5,3.99,1.21);
    paint(-15.03,-2.78,6.55,1.19);
    stroke([0,k*60.35,.47],[0,k*60.35,2.14],.132,gilt);
    stroke([0,k*60.35,2.14],[0,k*58.71,3.53],.125,gilt);
    stroke([-3.09,k*58.71,3.53],[3.09,k*58.71,3.53],.081,gilt);
    for(let j of [-1,1]){
     stroke([3.04*j,k*58.71,3.53],[3.04*j,k*58.71,12.46],.07,gilt);
     box(j*24.39,k*48.45,.137,.137,.457,.44,0xed701f)
    }
   }
   function starsAndStripes(u,d,z,W,H,side=false,wave=0,slope=0){
    const pt=(a,t,offset=0)=>{
     let v=wave*(.73*sin(6*a+1.87*t+.91*d)+.29*sin(12*a-1.18*t))*a-offset;
     const h=z-H*t-wave*a*(.35+.48*sin(9*a+1.71*t+d))+.11*wave*sin(5*a+1.9*t);
     return side?[u+v+W*a*slope,d-W*a,h]:[u+W*a,d+v,h]
    };
    const tile=(l,r,t,b,c,o)=>panel([pt(l,t,o),pt(r,t,o),pt(r,b,o),pt(l,b,o)],c,9);
    const n=wave>0?(W>10?12:8):1;
    for(let k=0;k<n;k++)for(let j=0;j<13;j++)tile(k/n,(k+1)/n,j/13,(j+1)/13,j%2?0xfaf2dc:0xbb303b,0);
    for(let k=0;k<n;k++)tile(.404*k/n,.404*(k+1)/n,0,7/13,0x243959,.064);
    for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
     const a=.032+i*.068+.034*(j%2),b=.039+.058*j;
     panel([pt(a-.011,b,.11),pt(a,b-.022,.11),pt(a+.011,b,.11),pt(a,b+.022,.11)],0xf8efdb)
    }
   }
   // Bronze and navy electronic score display.
   const D=73.28;
   for(let k of [-1,1]){
    box(k*7.13,D+1.42,.86,.85,.37,19.78,ink,7);
    box(k*6.72,D+1.42,.21,.51,1.46,8.52,aluminium,7);
    stroke([0,D+1.48,1.2],[k*7.13,D+1.48,8.86],.2,0x6d7379,7);
    box(k*21.03,D,1.61,2.06,9.02,15.32,0x192034);
    box(k*25.21,D,.19,.19,.34,21.37,0xaaafb5,7);
    starsAndStripes(k*25.21,D-.4,21.17,4.87,2.74,false,.51)
   }
   box(0,D,42.07,1.43,9.02,15.32,ink,7);
   box(0,D-.83,37.43,.18,9.28,14.85,0x102842,18);
   box(0,D-.97,37,.118,20.47,3.48,0x29496a,18);
   word('UNITED  STATES  SPACE  ACADEMY',0,D-1.12,22.15,31.74,1.46,-pi/2,0xe4ebf5);
   for(let k of [-1,1]){
    box(k*14.31,D-1.14,7.26,.07,10.84,8.71,0x223b58,18);
    word(k<0?'HOME':'GUEST',k*14.28,D-1.26,18.03,5.57,1.14);
    word('00',k*14.28,D-1.26,13.81,4.39,4.53,-pi/2,0xffdd91);
    box(k*10.04,D-1.15,.11,.09,10.68,8.99,gilt,18);
   }
   word('15:00',0,D-1.21,15.81,15.59,5.08,-pi/2,0xffe4ac);
   word('QTR  1',0,D-1.21,11.98,5.6,1.11);
   for(let t of [-1,1])for(let j=0;j<10;j++)box((2.86+j*.65)*t,D-1.18,.25,.08,10.01,.68,aluminium,18);
   // Glazed hospitality decks, apron lettering, open trusses, LED light banks and seating.
   for(let side of [1,-1]){
    const a=side===1?0:pi;
    box(side*61.7,0,9.5,77,11.71,.87,0x4b525b,7);
    box(side*61.8,0,8.34,76.85,12.58,3.12,0x405767,14);
    box(side*61.7,0,9.91,77.43,15.66,3.74,0x202a3a,7);
    box(side*61.72,0,10.09,77.5,19.39,.31,0xc4bdae,7);
    box(side*56.63,0,.15,77.46,15.8,.078,0xd8a451,18);
    box(side*56.7,0,.15,77.46,11.7,.094,0xc9944d,18);
    box(side*56.68,0,.08,76.84,12.89,.094,0xe9e2d8,7);
    word('U N I T E D     S T A T E S     S P A C E     A C A D E M Y',side*56.57,11.3,17.53,35.1,.94,a);
    for(let k of [-1,1]){
     word('USSA',side*56.57,k*33.71,17.49,5.09,1.31,a);
     box(side*56.28,k*30.11,.19,1.18,17.32,.16,gilt,18);
    }
    for(let j=-9;j<=9;j++){
     const t=j*4.13;
     box(side*57.61,t,.19,.19,12.59,3.02,0x606569,7);
     box(side*57.56,t+1.11,.14,1.49,15.12,.082,0xffdb95,18);
     box(side*57.61,t,.21,.07,11.93,1.14,aluminium,7);

    }
    for(let j=0;j<11;j++){
     const u=57.18+j*1.094,z=19.6+j*.773;
     box(side*u,0,1.12,77,z,.796,j%2?0x5f606a:0x7a7780);

    }
    for(let t of [-31,-15.5,0,15.5,31]){
     stroke([side*56.75,t,19.7],[side*68.4,t,28.3],.41,0xa39484);
     stroke([side*56.72,t,20.44],[side*68.4,t,29],.055,aluminium,7);
    }
    box(side*69.21,0,1.46,78.8,24.06,4.98,0x37465a,7);
    box(side*68.79,0,.22,77.9,29.62,.071,0x343843,7);
    for(let j=-18;j<=18;j++)box(side*68.79,2.14*j,.088,.092,28.77,.93,0x47484c,7);
    for(let t of [-25.4,0,25.4]){
     if(side===1)starsAndStripes(69.32,t+9.6,39.7,19.2,9.98,true,.8+.2*sin(t*.65));
     else{
      box(-69.46,t,.22,19.22,29.65,9.92,0x162d4e);
      word('USSA',-69.28,t,34.61,14.1,3.74,pi)
     }
     for(let k of [-1,1])box(side*69.77,t+k*9.61,.18,.22,27.99,11.93,0x777b83,7)
    }
    for(let t of [-38.2,-12.67,12.67,38.2]){
     const U=side*(Math.abs(t)>22?58.31:69.89);
     box(U,t,.47,.59,1,38.71,0x555969,7);
     box(U,t,.72,6.56,36.45,3.64,0x30323d,7);
     for(let j=-2;j<=2;j++)for(let h=0;h<3;h++){
      const light=(q,r,l=0)=>[U-side*(.402+l),t+1.211*j+q,37.18+h*1.073+r];
      for(let k of [-1,1])panel([light(-.52,k*.228),light(.52,k*.228),light(.31,k*.487),light(-.31,k*.487)],0xffdea9,18);
      panel([light(-.52,-.228),light(.52,-.228),light(.52,.228),light(-.52,.228)],0xfffbea,18);
      panel([light(-.281,-.31,.009),light(.281,-.31,.009),light(.281,.31,.009),light(-.281,.31,.009)],0xffffff,18)
     }
     stroke([U,t-3.16,36.38],[U,t,34.42],.096,ink,7);
     stroke([U,t+3.16,36.38],[U,t,34.42],.096,ink,7)
    }

    // Canted corner galleries carry the truss and continue the press level.
    for(let end of [-1,1]){
     const loc=(t,r,h)=>[side*(56.66-.663*t+r),end*(38.65+t),h];
     const ribbon=(r,z,R,Z,c,m)=>panel([loc(0,r,z),loc(26,r,z),loc(26,R,Z),loc(0,R,Z)],c,m);
     ribbon(.2,11.74,.2,12.43,0xb3a98e,7);
     ribbon(.31,12.41,.31,15.55,0x475d72,14);
     ribbon(.22,15.43,.22,15.57,gilt,18);
     ribbon(.02,15.51,.02,19.42,0x23303e,7);
     ribbon(.01,19.41,.01,19.75,0xc4bdae,7);
     ribbon(12.49,21,12.49,28.18,0x4b5564,7);
     ribbon(0,11.78,9,11.78,0x666368,9);
     for(let k of [0,26])panel([loc(k,.04,11.78),loc(k,12.5,11.78),loc(k,12.5,28.1),loc(k,.04,19.7)],0x424453,7);
     for(let t=0;t<=26;t+=3.25){
      stroke(loc(t,.14,12.21),loc(t,.14,15.48),.111,ink,7);
      stroke(loc(t,6.17,25.17),loc(t,11.8,25.4),.095,aluminium,7);
      if(t&&t<26)stroke(loc(t,.16,15.06),loc(t+1.92,.16,15.06),.065,0xffdb96,18)
     }
     const [x,y,z]=p(...loc(13,-.088,17.43));
     signage('USSA',x,y,z,7.21,1.56,a-Math.atan(.663)*side*end,0xf1e9d5);
     for(let j=0;j<11;j++){
      const z=19.75+j*.746,r=j*1.1;
      ribbon(r,z,r+1.11,z+.755,j%2?0x4e586a:0x78747a,9);

     }
     for(let j=0;j<6;j++){
      const t=j*26/6,l=26/6;
      const u=loc(t,11.81,28.21),v=loc(t+l,11.81,28.21),top=loc(t+l/2,11.81,29.17);
      stroke(u,v,.1,0xb4ad98,7);stroke(u,top,.082,ink,7);stroke(v,top,.082,ink,7)
     }
     for(let j=0;j<4;j++){
      const t=j*26/3;
      stroke(loc(t,1.11,2.28),loc(t,1.11,11.74),.329,0x6b6f78,7)
     }
     if(side===1&&end===1){
      for(let t of [3.5,24]){
       stroke(loc(t,12.5,27.33),loc(t,12.5,38.33),.138,0x4b515e,7);
       for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
        const q=t+i*.825,h=35.59+j*.935;
        panel([loc(q-.29,12.06,h),loc(q+.29,12.06,h),loc(q+.29,12.06,h+.653),loc(q-.29,12.06,h+.653)],0xfff9df,18)
       }
      }
      starsAndStripes(53.35,61.52,38.57,14.8,8.87,true,.68,.663)
     }
    }
   }
   for(let i=0;i<68;i++){
    const t=i*tau/68,a=(i+1)*tau/68,m=(t+a)/2;
    const rim=(r,u,z)=>[51.87*r*cos(u),77*r*sin(u),z];
    panel([rim(1,t,.39),rim(1,a,.39),rim(1,a,2.81),rim(1,t,2.81)],i%4===0?0x303949:0x1c3049);
    panel([rim(1,t,2.8),rim(1,a,2.8),rim(1.019,a,2.87),rim(1.019,t,2.87)],0x92979c);
    if(i%3===0){
     const [u,d]=rim(.992,m,1.51);
     word('USSA',u,d,1.6,3.21,.68,Math.atan2(-51.87*sin(m),77*cos(m)))
    }
   }

   for(let t of [-3.51,13.79]){
    box(27.51,t,.08,.08,.445,5.1,aluminium,7);
    starsAndStripes(27.51,t,5.39,2.66,1.41,false,.48)
   }
  }
  // The golf grounds wrap two sides of the main plan. The tees, doglegs,
  // sand and shorelines are traced in the plan's native pixel coordinates.
  {
   const edge=[[40,640],[392,-13],[728,125],[471,568],[1136,950],[1252,887],[1064,1215]];
   patch(edge.map(planAt),.069,0x5f7747);
   const trail=(path,w=3.7,c=0xb3ab86)=>ribbon(curve(path.map(planAt)),w,c,.242);
   const grove=(path,spread=31,spacing=9,size=1.12)=>{
    const list=path.map(planAt);
    for(let j=1;j<list.length;j++){
     const a=list[j-1],b=list[j],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
     plant(...a,...b,Math.floor(d/spacing),spread,size)
    }
   };
   function lake(path){
    const bank=curve(path.map(planAt),6,true);
    patch(bank,.38,0x386570);
    ribbon([...bank,bank[0]],2.3,0x758454,.402);
    for(let i=0;i<bank.length;i++){
     const [x,y]=bank[i];
     shrub(x,y,.396,3.22,1.13,i%2);
     if(i%4===0)tree(x+1.06,y,.69+.24*rnd())
    }
   }
   // Tidal ponds retain a planted, irregular lip all the way around.
   lake([[499,365],[507,347],[523,347],[544,367],[554,393],[539,420],[526,445],[513,442],[521,410],[512,388]]);
   lake([[346,574],[369,578],[387,602],[399,632],[385,674],[355,679],[344,643],[322,622],[333,596]]);
   lake([[890,1087],[903,1057],[899,1013],[913,1007],[935,1024],[941,1055],[931,1081],[904,1109],[882,1103]]);
   lake([[1091,967],[1110,961],[1142,973],[1159,999],[1148,1034],[1115,1044],[1106,1001]]);
   const holes=[
    [[[591,64],[506,42],[462,49],[424,77],[392,114]],[[382,93],[423,128]]],
    [[[387,157],[431,154],[482,142],[536,126],[575,125]],[[571,97],[548,147],[574,154]]],
    [[[491,175],[548,187],[617,179],[647,153],[663,128]],[[687,146]]],
    [[[353,169],[421,176],[485,191],[543,223],[588,253]],[[581,221],[559,263]]],
    [[[571,329],[533,301],[472,253],[403,224],[355,211]],[[322,215],[380,198]]],
    [[[358,412],[309,356],[300,308],[318,259]],[[277,245],[339,223]]],
    [[[421,531],[409,465],[381,400],[366,363],[356,328]],[[334,348],[385,323]]],
    [[[408,299],[445,325],[473,384],[474,432],[454,489]],[[434,466],[483,485]]],
    [[[370,493],[314,437],[271,404],[235,378]],[[251,351],[225,404]]],
    [[[366,771],[311,700],[270,621],[224,549],[179,475]],[[193,455],[156,490]]],
    [[[280,688],[233,648],[178,608],[129,569]],[[150,555],[131,609]]],
    [[[350,676],[392,716],[460,798],[523,853],[574,887]],[[609,887],[552,900]]],
    [[[406,579],[485,627],[551,684],[629,724],[678,748]],[[659,708],[638,758]]],
    [[[460,813],[550,843],[679,828],[760,825],[810,821]],[[808,786],[821,853]]],
    [[[612,900],[700,908],[800,903],[853,878],[884,854]],[[921,884]]],
    [[[991,1124],[977,1054],[964,1008],[945,958]],[[919,968],[977,958],[935,995]]],
    [[[973,871],[1028,934],[1059,977],[1067,1064],[1044,1124]],[[1019,1095],[1080,1122]]],
    [[[631,954],[702,964],[773,993],[841,1028]],[[828,986],[800,1034]]]
   ];
   holes.forEach(([path,bunkers],n)=>{
    const l=curve(path.map(planAt),7),half=23+(n%4)*2;
    const [x,y]=l.at(-1),A=Math.atan2(y-l.at(-3)[1],x-l.at(-3)[0]);
    const [u,v]=l[0],B=Math.atan2(l[2][1]-v,l[2][0]-u);
    const rough=0x7e8e55,grass=[0x779451,0x839956,0x768e4e][n%3];
    let last;
    l.forEach(([x,y],i)=>{
     const p=l[Math.max(0,i-1)],q=l[Math.min(l.length-1,i+1)];
     const a=Math.atan2(q[1]-p[1],q[0]-p[0]),t=i/(l.length-1);
     const w=half*(.48+.6*Math.sqrt(t)+.26*sin(t*7+n)+.14*sin(t*12));
     const row=[-w-6,-w,w,w+6].map((k,j)=>axis(x,y,0,k,a,.144+n*.0008));
     if(i>0)for(let j=0;j<3;j++)quad(last[j],row[j],row[j+1],last[j+1],j===1?grass:rough,j===1&&i%4<2?1.02:.96);
     last=row
    });
    flat(u,v,13.6,9.1,0x8ca464,B,.19);
    for(let k of [-1,1]){
     const [s,t]=axis(u,v,4.22,2.64*k,B);
     slab(s,t,.41,.41,.19,.47,k===1?ivory:0x9d4830)
    }
    disk(x,y,44,35,.176,0,rough,A,rough,26);
    disk(x,y,36,28,.187,0,0x95aa63,A,0x95aa63,28);
    disk(x,y,30,23,.193,0,0x99b46b,A,0x99b46b,26);
    const [cx,cy]=axis(x,y,-3+5*rnd(),-3+rnd()*7,A);
    slab(cx,cy,.074,.074,.19,2.49,white);
    tri([cx,cy,2.09],[cx,cy,2.68],[cx+.92,cy+.28,2.36],0xe45b38);
    for(let [a,b] of bunkers){
     const [U,V]=planAt([a,b]),h=rnd()*pi;
     let ring=[];
     for(let j=0;j<21;j++){
      const t=tau*j/21,d=1+.19*sin(3*t+U)+.075*cos(5*t+V);
      ring.push(axis(U,V,d*19*cos(t),d*11*sin(t),h,.203).slice(0,2))
     }
     patch(ring,.205,0xe9d5b1);
     ribbon([...ring,ring[0]],.83,0xb5a07d,.214)
    }
   });
   // Paths on the course remain distinct from the cadet and freight roads.
   trail([[424,13],[503,25],[551,50],[603,104],[640,113],[681,94],[704,139],[665,221],[613,285],[548,264],[494,224],[443,199],[399,157],[369,141],[344,180],[342,233],[351,274],[392,343],[424,394],[421,444],[443,517],[421,557]]);
   trail([[295,234],[284,287],[271,367],[249,392],[217,415],[180,420],[162,461],[141,511],[94,579],[84,635],[159,680],[238,696],[277,738],[361,785],[413,810],[475,868],[579,919],[657,944],[708,928],[791,945],[863,954],[922,928],[974,890]]);
   trail([[468,567],[520,633],[591,686],[676,704],[730,778],[795,797],[856,801],[911,837],[917,872],[905,920],[888,967],[858,998],[853,1042],[847,1080],[900,1110],[1004,1144],[1057,1176],[1111,1087],[1084,1014],[1071,940],[1090,924]]);
   trail([[244,415],[304,460],[347,490],[371,536],[421,577],[455,621],[510,664],[562,729],[603,791],[645,832],[681,841],[745,837],[788,810]]);
   for(const row of [
    [[401,27],[441,8],[534,27],[643,84],[704,120]],
    [[377,143],[442,112],[490,88],[537,92],[624,106]],
    [[353,175],[433,164],[504,162],[548,156]],
    [[343,197],[405,197],[470,210],[533,247],[617,280]],
    [[293,255],[285,316],[321,380],[366,451],[404,521]],
    [[340,254],[366,287],[407,354],[421,431],[437,469]],
    [[422,270],[477,302],[542,323],[594,333]],
    [[201,411],[242,425],[286,454],[361,504],[427,570]],
    [[139,486],[206,578],[231,632],[306,713],[363,772]],
    [[205,445],[251,500],[313,551],[349,575]],
    [[398,592],[510,677],[623,738],[681,777],[771,806]],
    [[400,682],[464,722],[502,788],[512,816],[638,812],[716,798]],
    [[582,870],[650,864],[742,855],[827,844]],
    [[577,930],[663,933],[742,948],[858,967],[909,948]],
    [[956,870],[997,945],[1014,1006],[1010,1071],[1057,1177]],
    [[1072,931],[1097,985],[1093,1056],[1065,1128]]
   ])grove(row,24,7.8,1.18);
   grove([[463,571],[1133,955]],28,5.7,1.04);
   grove([[466,547],[706,125]],32,6.7,1.04);
   grove([[25,637],[371,-28]],41,5.7,1.34);
   grove([[34,656],[1053,1223]],41,6.3,1.25);
   const drive=curve([[160,398],[245,445],[330,521],[463,713],[586,839],[690,916],[828,954],[930,928],[980,870],[1013,818]].map(planAt),8);
   lane(drive,15.7);
   ribbon(drive,3.44,0xc7b89c,.246,12.58);
   for(let i=5;i<drive.length-1;i+=2){
    const [x,y]=drive[i],[u,v]=drive[i+1];
    const [X,Y]=axis(x,y,0,-11,Math.atan2(v-y,u-x));
    tree(X,Y,1.16)
   }
   const beach=[[40,640],[160,398],[398,-17]].map(planAt),freight=[[40,640],[1061,1212],[1594,279]].map(planAt);
   lane(beach,15);
   lane(freight.slice(0,2),11.7);
   lane(freight.slice(1),11.7);
   const gate=planAt([1013,818]);
   lane([gate,[-456,0]],16.2);
   for(let t of [-1,1]){
    const line=curve([[-649,7*t],[-585,13*t],[-521,11*t],[-449,11*t]],6);
    ribbon(line,7.8,0x75746e,.262);
    for(let j=0;j<8;j++){
     const x=-620+22*j;
     tree(x,21*t,.94);lamp(x,18*t,4.8)
    }
    slab(-591,8*t,16,2.4,.33,.33,0xbdb5a3);
    slab(-591,8*t,8.1,2.37,.66,2.84,0x4e6474);
    slab(-591,8*t,11.2,4.64,3.44,.41,shell);
    for(let j=0;j<9;j++)flat(-463+j*1.41,9*t,.69,6.1,ivory,0,.3)
   }
   slab(-579,0,4.3,17.4,.39,.28,0x988872);
   for(let j=0;j<6;j++)shrub(-579,-7.5+j*3,.63,2.75,1.11,j%3);
   // Planted boulevard to the visitor gate and the perimeter freight turn.
   lane([planAt([406,-62]),planAt([836,166]),planAt([1212,375])],13.8);
   lane([planAt([1192,851]),planAt([1259,889])],10.8);
   lane([planAt([1192,851]),planAt([1212,813]),planAt([1281,846])],10.8)
  }
  // Paired arrival lots and the tapered lot on the stadium side. Painted
  // bays and shade islands are laid out along the long dimension.
  function carpark(left,right,top,bottom,taper=false){
   const limit=y=>taper?Math.min(right,left+12+(y-top)*.536):right;
   patch([[left,top],[limit(top),top],[right,Math.min(bottom,top+(right-left-12)/.536)],[right,bottom],[left,bottom]],.234,0x6a6b65);
   for(let y=top+14;y<bottom-4;y+=18.5){
    const w=limit(y-6)-left-15;
    if(w<14)continue;
    const n=Math.floor(w/3.32);
    for(let i=0;i<n;i++){
     const x=left+9+i*3.32;
     if(i%6===0){
      flat(x,y,3.27,10.2,0xb2b3a0,0,.271);
      flat(x,y,2.67,9.6,0x768851,0,.289);
      tree(x,y,.64+.27*rnd());
      for(let j of [-1,1])shrub(x,y+j*3.2,.28,2.41,1,3);
      continue
     }
     flat(x-1.66,y,.1,10.8,ivory,0,.275);
     for(let side of [-1,1]){
      const Y=y+side*2.68;
      if(rnd()<.54)continue;
      const paint=[0x334456,0xe8e8e3,0x454549,0xb7bbb8,0x847973,0x983f37][Math.floor(6*rnd())];
      const P=(u,v,z)=>[x+u,Y+v*side,z],q=1.46+rnd()*.32;
      const e=rect(x,Y,1.89,4.46,0,.97);
      withFinish(9,()=>{
       connect(rect(x,Y,1.88,4.46,0,.37),e,paint);
       quad(...e,paint);
       quad(...rect(x,Y,1.69,1.95,0,q),paint);
       for(let k of [-1,1]){
        quad(P(-.86,.97*k,q),P(.86,.97*k,q),P(.94,1.82*k,.99),P(-.94,1.82*k,.99),0x293544);
        quad(P(.85*k,.97,q),P(.85*k,-.97,q),P(.94*k,-1.82,.99),P(.94*k,1.82,.99),0x48535a)
       }
      })
     }
    }
    flat(left+8.1+w/2,y,w,.13,0xd2ceb7,0,.272)
   }
   for(let y=top+12;y<bottom;y+=42)lamp(left+4.21,y,6.77)
  }
  for(let k of [-1,1]){
   carpark(-588,-469,k>0?36:-276,k>0?276:-36);
   lane([[-597,11*k],[-597,286*k],[-460,286*k],[-460,12*k]],8.48);
   for(let n=0;n<2;n++){
    const y=(81+145*n)*k;
    lane([[-467,y],[-431,y]],7.1);
    promenade(-432,y,-402,y,4.5)
   }
   ribbon(curve([[-607,308*k],[-533,299*k],[-481,299*k],[-450,250*k],[-446,144*k],[-431,71*k],[-415,48*k]]),5.6,0xccbda6,.251);
   plant(-446,70*k,-448,274*k,42,14,1.27);
   for(let j=0;j<18;j++){
    const y=(78+j*11.6)*k;
    if(j%3===0)lamp(-437,y);
    tree(-437,y,.83)
   }
  }
  // Extend the hall and garden paths to the east side of campus.
  {
   const south=[[354,320],[354,-818],[400,-810],[531,-572],[564,-398],[797,-113],[1071,374],[898,454],[-621,444],[-627,331]];
   patch(south,.071,0x79894f);
   carpark(402,532,-776,-331,true);
   lane([[387,-813],[387,-308],[387,-113]],14.1);
   lane([[394,-319],[541,-319],[541,-561]],8.6);
   lane([[391,-793],[530,-559]],7.2);
   for(let y of [-723,-626,-556,-454,-359])promenade(338,y,404,y,6.8);
   for(let y of [-744,-682,-619,-548,-483,-412,-352])lamp(379,y,5.4);
   // The public hall has an L-shaped plan with a shaded inner forecourt.
   flat(481,-204,155,209,0xb5ac94,0,.168);
   flat(503,-232,61,87,0x8b9b5a,0,.186);
   terrace(442,-209,50,182,3,1);
   terrace(507,-141,74,53,3,2);
   for(let y of [-260,-204,-150]){
    slab(415,y,14,21,5.21,.51,ivory);
    for(let k of [-1,1]){
     slab(409,y+k*8.2,.53,.66,.26,5.17,trim);
     slab(416,y+k*1.5,1.03,2.81,.31,4.29,0x354d55)
    }
    promenade(355,y,416,y,11)
   }
   slab(415,-204,.91,28,6.45,3.41,0x22385a);
   signage('VISITOR CENTER',414.41,-204,8.17,22,1.71,pi/2,ivory);
   for(let n=0;n<17;n++){
    const y=-295+10*n;
    if(Math.abs(y+204)<15)continue;
    tree(407,y,.84);
    tree(400,y,1.05);
    lamp(404,y,4);
    for(let m=0;m<3;m++)shrub(407,y-2+m*1.71,.23,2.11,.67+.61*rnd(),m)
   }
   for(let k of [-1,1]){
    slab(504+k*22,-227,5,77,.15,.66,stone,0,0x677c44);
    for(let j=0;j<17;j++){
     shrub(504+k*22,-262+j*4.31,.75,4.56,1.35+(j%3)*.33,j%4);
     if(j%3===1)tree(504+k*22,-262+j*4.31,.76)
    }
   }
   promenade(504,-166,504,-304,11,10);
   promenade(471,-220,548,-220,7.3);
   // Eight interlinked park trails cross between the visitor entrance,
   // pool walk, hotel, drum garden and the freight road.
   const walks=[
    [[1147,256],[1192,246],[1251,284],[1299,317],[1304,355],[1325,400],[1392,436],[1447,400]],
    [[1145,248],[1175,188]],
    [[1201,371],[1257,353],[1294,353],[1305,309],[1365,226],[1465,242],[1562,202]],
    [[1300,353],[1275,405],[1259,433],[1241,454],[1195,531],[1171,569]],
    [[1320,186],[1249,283],[1203,371],[1467,515]],
    [[1368,228],[1377,256],[1363,288],[1338,341],[1296,438]],
    [[1595,273],[1507,276],[1377,275],[1337,281],[1301,308]],
    [[1507,277],[1483,310],[1448,373],[1417,446],[1392,498]],
    [[1379,373],[1415,390],[1437,382],[1456,332]],
    [[1184,913],[1212,905],[1244,872],[1259,833],[1286,792],[1283,740],[1330,657],[1364,599],[1382,536],[1416,508]],
    [[1206,805],[1277,779],[1320,713],[1360,676],[1383,624],[1383,559],[1435,499]]
   ];
   for(const [index,list] of walks.entries()){
    const l=curve(list.map(planAt),6);
    ribbon(l,index===4||index===6?7.82:4.28,0xd3c3a4,.253);
    for(let j=1;j<l.length-1;j+=3){
     const [x,y]=l[j],[a,b]=l[j+1];
     const [X,Y]=axis(x,y,0,j%2?7:-7,Math.atan2(b-y,a-x));
     if(Math.abs(Y)<32&&X<330)continue;
     if(index%3===0)lamp(X,Y,3.77);
     tree(X,Y,.87+.38*rnd())
    }
   }
   for(let x=-590;x<=324;x+=94)promenade(x,327,x,433,3.4);
   promenade(-612,433,352,433,4.2);
   for(let [x,y,X,Y,n,w] of [
    [-627,345,350,342,142,20],[-610,409,374,424,161,22],
    [357,319,373,-91,68,22],[378,-83,605,-67,39,37],
    [382,45,490,143,56,60],[401,311,600,345,78,57],
    [636,395,889,422,53,37],[639,56,775,-27,73,94],
    [555,-291,721,-164,61,68],[547,-406,853,137,99,41],
    [584,303,668,206,28,30],[716,382,834,350,34,20]
   ])plant(x,y,X,Y,n,w,1.12);
   // Hotel, swimming terrace and circular garden, on the diagonal
   // followed by the approach apron rather than the campus grid.
   const [hx,hy]=planAt([1441,300]);
   const hp=(u,v,z)=>axis(hx,hy,u,v,theta,z);
   const hotelBox=(u,v,w,d,z,h,m,top=m)=>{
    const [x,y]=hp(u,v,z);slab(x,y,w,d,z,h,m,theta,top)
   };
   hotelBox(0,0,203,64,.16,.15,0xc5b59c);
   hotelBox(0,0,185,41,.31,5.66,0x4c616d);
   for(let i=0;i<5;i++){
    const z=5.48+i*3.85;
    hotelBox(0,0,188,44,z,3.81,0x435868);
    hotelBox(0,0,193,48,z,.52,0xead8c0);
    for(let k of [-1,1]){
     for(let j=0;j<12;j++)hotelBox(-87+j*15.79,k*23.41,8.7,.28,z+.53,1.14,j%2===1?0xb19f83:0xbba98c);
     for(let j=0;j<=24;j++){
      const a=-93+j*7.75;
      quad(hp(a-.22,k*22.1,z+.49),hp(a+.22,k*22.1,z+.49),hp(a+.22,k*22.1,z+3.81),hp(a-.22,k*22.1,z+3.81),0xdad2be)
     }
    }
   }
   hotelBox(0,0,193,48,24.68,1.12,ivory,0x74894a);
   hotelBox(0,0,116,14,25.89,.86,shell,0x718794);
   for(let i=-6;i<=6;i++)hotelBox(8.51*i,0,.38,14,26.75,.17,trim);
   for(let k of [-1,1])for(let j=0;j<49;j++){
    const [u,v]=hp(-92+3.81*j,18*k);
    shrub(u,v,25.86,5.16,1.46+.41*rnd(),j%3)
   }
   hotelBox(-43,30,49,22,4.51,.59,shell,ivory);
   for(let i=-2;i<=2;i++)hotelBox(-43+i*10,38,.74,.75,.28,4.29,ivory);
   hotelBox(44,46,99,41,.17,.16,0xc6b69f,ivory);
   const [px,py]=hp(44,46);
   withFinish(5,()=>flat(px,py,83,25,0x44a6ab,theta,.38));
   for(let i=-6;i<=6;i++){
    hotelBox(44+i*6.88,63,1.26,3.23,.39,.42,ivory);
    if(i%2===0){
     const [u,v]=hp(46+i*6.88,64);
     slab(u,v,.11,.11,.37,2.73,trim);
     dome(u,v,2.38,2.38,.59,i%4?0xddb477:ivory,0,2.98,9,2)
    }
   }
   const [gx,gy]=planAt([1382,378]);
   disk(gx,gy,54,54,.214,0,0xd8caae);
   disk(gx,gy,38,38,.283,0,0x8ca456);
   for(let n=0;n<8;n++){
    const a=theta+n*pi/4;
    arc(gx,gy,44,4,.31,.56,ivory,a+.067,a+.667,0x587443);
    for(let j=0;j<8;j++){
     const t=a+.077+j*.084;
     shrub(gx+44*cos(t),gy+44*sin(t),.82,4.79,1.27+.42*rnd(),j%3)
    }
    tree(gx+57*cos(a),gy+57*sin(a),1.2);
    lamp(gx+51*cos(a),gy+51*sin(a));
    const [X,Y]=axis(gx,gy,40,0,a);
    slab(X,Y,1.24,6.66,.34,.52,0xa67b51,a)
   }
   const [xx,yy]=hp(-46,33);
   promenade(gx+28,gy,xx,yy,5.2,7,.251);
   promenade(356,0,641,0,11,16,.314);
   promenade(641,0,...planAt([1376,277]),11,6,.314)
  }
  // The second Space Florida plan shows the whole Launch and Landing
  // Facility. Footprints below use its 1,950 x 1,294 source coordinates.
  // Distances within individual buildings and aircraft are in metres.
  {
   const S=4.654,at=(u,v)=>capeAt([u,v]);
   const tile=(l,t,r,b,col,z=.16)=>{
    const [x,y]=at((l+r)*.5,(t+b)*.5);
    flat(x,y,(r-l)*S,(b-t)*S,col,theta,z)
   };
   const ground=(p,col,z=.093)=>patch(p.map(capeAt),z,col);
   const strip=(p,w,col,z=.187,n=0)=>{
    let line=p.map(capeAt);
    if(n)line=curve(line,n);
    ribbon(line,w,col,z);
    return line
   };
   const access=(list,w=10,smooth=0)=>{
    let line=strip(list,w+3.6,0xc1b696,.202,smooth);
    ribbon(line,w,0x76766c,.225);
    if(w>10)ribbon(line,.18,0xeee0c5,.253)
   };
   const marsh=0x415660,taxi=0xa39f97,apron=0xb9b3a5,plaza=0xd6c7ac,fieldGreen=0x818a4b;
   // Arterials and freight connections. The two plates have different
   // crops and small drafting offsets at the junction by the hotel.
   const junct=planAt([1594,279]),drive=planAt([882,185]),gate=at(659,752);
   lane([junct,gate,at(1214,748),at(1215,672),at(1313,672),at(1368,682),at(1446,684),at(1513,678),at(1578,678)],11.7);
   const front=[drive,at(479,722.5),at(596,720.5),at(660,720.5)];
   lane(front,15);
   for(let j=1;j<front.length;j++){
    const p=front[j-1],q=front[j];
    avenueTrees(...p,...q,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/18.6),13,1.12)
   }
   lane([planAt([398,-17]),at(169,614),at(337,323),at(367,264)],15);
   access([[204,322],[343,324],[859,328],[1228,331],[1411,334],[1488,332],[1527,324]],20.3);
   access([[297,296],[729,299],[1284,303],[1436,306],[1478,303]],6.8);
   access([[317,327],[303,321],[298,311],[310,299],[339,296],[367,296]],6.8,3);
   access([[459,298],[509,298],[528,309],[531,332],[531,428]],8.9,3);
   access([[797,298],[831,299],[838,308],[839,360]],8,3);
   access([[1372,303],[1371,328],[1376,356],[1403,413],[1405,460],[1433,462],[1448,473],[1453,515]],8.8,3);
   access([[1448,336],[1451,311],[1456,292]],8.4,3);
   access([[562,458],[921,458],[1104,458]],10.8);
   // Stormwater ditches bend around both turnouts. The south canal
   // widens into a long catchment between the runway and event apron.
   const drain=(p,w,n=3)=>{
    const line=strip(p,w+7.2,0x626938,.14,n);
    withFinish(5,()=>ribbon(line,w,marsh,.38))
   };
   ground([[317,667],[317,599],[327,587],[424,587],[442,557],[504,557],[523,585],[898,585],[902,547],[995,548],[1000,585],[1300,586],[1334,548],[1336,459],[1407,457],[1411,518],[1452,555],[1454,583],[1571,585],[1584,597],[1584,661],[1571,680],[1365,681],[1321,670],[1218,669],[1180,676],[1000,676],[853,656],[562,656],[550,668],[403,678],[327,678]],fieldGreen,.094);
   drain([[480,662],[344,668],[327,665],[323,655],[323,601],[327,594],[340,592],[425,592],[434,588],[448,564],[460,561],[478,561]],25);
   drain([[504,568],[519,590],[541,593],[877,593],[1287,594]],17.3);
   drain([[1359,594],[1424,594]],16,0);
   drain([[1459,594],[1556,593],[1571,596],[1577,609],[1577,658],[1568,669],[1523,669],[1470,677],[1403,676]],24);
   drain([[1581,628],[1680,626]],7.8,0);
   withFinish(5,()=>ground([[566,649],[581,644],[1319,644],[1313,649],[1223,650],[1207,654],[1199,664],[909,664],[849,651],[579,652],[566,655]],marsh,.38));
   access([[328,674],[318,669],[316,617],[318,594],[329,587],[424,587],[436,577],[444,559],[459,556],[477,557]],5.1,3);
   access([[514,673],[439,677],[332,678],[318,669]],5.1,3);
   access([[573,659],[840,656],[864,661],[915,669],[1206,669]],5.1);
   tile(341,626,361,646,0xcdc3a7,.158);
   for(let [u,v] of [[367,630],[372,630],[373,637],[366,640],[455,560],[586,633],[1261,636]]){
    const [x,y]=at(u,v);
    slab(x,y,6.4,5.7,.18,2.8,shell,theta,ivory)
   }
   // Western and eastern apron groups, exhibition ramp and outer spur.
   for(const list of [
    [[226,548],[241,522],[919,522],[931,548]],
    [[1007,548],[1021,522],[1344,522],[1344,549]],
    [[674,680],[1189,680],[1214,660],[1214,718],[674,718]]
   ])ground(list,apron,.188);
   function taxiway(path,w=44,n=4){
    const l=strip(path,w+4.6,0x928f87,.191,n);
    ribbon(l,w,taxi,.21);
    ribbon(l,.36,0xebca62,.257);
    for(let k of [-1,1])ribbon(l,.23,0xe7c772,.246,k*(w*.5-1.91))
   }
   taxiway([[490,544],[490,622],[490,645],[496,656],[512,659],[544,659],[559,667],[574,680],[593,682],[733,682]]);
   taxiway([[1340,529],[1340,659]],44,0);
   taxiway([[1340,552],[1304,611]],43,0);
   taxiway([[1142,682],[1184,682],[1201,675],[1219,660],[1241,659],[1437,659],[1451,655],[1455,647],[1450,638],[1438,628]]);
   taxiway([[1420,620],[1455,580],[1483,548]],17,0);
   access([[1451,583],[1531,501],[1651,401]],10.6);
   drain([[1457,584],[1589,451],[1645,401]],12,0);
   access([[1456,583],[1415,541],[1410,484],[1406,458]],10.6,2);
   tile(1395,518,1428,553,apron,.181);
   // A 15,000 ft landing strip with two 1,000 ft overruns. Each set of
   // edge lights, rubber deposits and threshold markings is symmetric.
   tile(394.5,610,1504.7,629.4,0xb4afa4,.27);
   tile(459.2,607,1439.7,632.4,0xc3bdb2,.289);
   tile(459.2,609.84,1439.7,629.5,0x92908a,.307);
   for(let y of [610.05,629.3])tile(459.2,y-.14,1439.7,y+.14,ivory,.326);
   for(let i=0;i<96;i++)tile(465.4+10.08*i,619.58,471.5+10.08*i,619.78,white,.332);
   for(let k of [-1,1]){
    const base=k<0?459.2:1439.7;
    for(let j=0;j<16;j++){
     const v=611.6+j*.99+(j>=8?.81:0);
     tile(base-k*1.3,v,base-k*10.86,v+.55,white,.33)
    }
    for(let m=0;m<4;m++){
     const q=base+(11+16*m)*k;
     strip([[q+5.4*k,613],[q-4*k,619.7],[q+5.4*k,626.4]],1.27,0xebc964,.31)
    }
    for(let side of [-1,1]){
     for(let m=1;m<7;m++){
      const X=base-k*32.77*m;
      for(let j=0;j<(m===2?1:Math.max(1,4-Math.ceil(m*.5)));j++){
       const y=619.69+side*(3.71+.75*j);
       tile(X,y,X-6.5*k,y+side*(m===2?1.8:.41),white,.335)
      }
     }
     for(let j=0;j<15;j++){
      const v=619.69+side*(.7+2.36*rnd()),u=base-k*(29+52*rnd());
      tile(u,v,u-k*(38+81*rnd()),v+.022+.11*rnd(),j%2?0x706f67:0x65635c,.314+j*.00042)
     }
     for(let i=0;i<41;i++){
      const [x,y]=at(base-k*11.98*i,619.7+side*10.27);
      slab(x,y,.61,.61,.32,.51,0xf7d185,theta)
     }
    }
   }
   for(let u=337;u<393;u+=6.44)for(let v of [618.6,619.7,620.8])tile(u,v,u+.64,v+.24,ivory,.331);
   // Hangar blocks and smaller industrial wings are drawn individually
   // from their outlines. Blue panels follow the glazed roof strips.
   const factoryLots=[
    [[259,455],[326,339],[459,339],[484,389],[590,455]],
    [[241,522],[266,476],[615,476],[652,498],[652,522]],
    [[1018,522],[1045,475],[1340,475],[1340,522]],
    [[1060,453],[1117,345],[1371,345],[1403,413],[1403,453]],
    [[884,716],[1176,716],[1176,746],[884,746]],
    [[800,466],[882,466],[882,515],[800,515]]
   ];
   for(let a of factoryLots)ground(a,0x747f45,.104);
   for(const coords of [
    [249,507,652,522],[283,423,383,451],[310,395,382,421],[326,345,382,384],
    [395,345,457,384],[397,395,486,451],[493,426,552,452],[258,478,487,507],
    [493,478,619,508],[1049,477,1337,522],[1168,354,1266,451],[1287,354,1335,382],
    [1286,397,1334,435],[1347,412,1399,451],[884,716,1175,735]
   ])tile(...coords,0xb5aa98,.157);
   for(const [x,y,x1,y1] of [[330,354,384,358],[394,354,458,358],[302,416,383,427],[395,416,481,422],[1165,366,1267,371],[1165,399,1267,404]])tile(x,y,x1,y1,plaza,.174);
   for(const track of [
    [[266,458],[598,458]],[[1055,458],[1406,458]],[[259,474],[613,474]],[[1045,474],[1406,474]],
    [[385,326],[385,458],[389,469],[399,474]],[[451,325],[473,380],[480,390],[603,459],[696,517],[912,517],[925,521],[929,542],[943,547],[996,547],[1007,540],[1058,458],[1127,328]],
    [[396,327],[396,380],[401,388],[479,389]],[[396,459],[396,398],[401,389]],[[489,397],[489,523]],
    [[1161,331],[1161,459],[1165,471],[1176,474]],[[1280,331],[1280,457],[1277,470],[1265,474]],
    [[1340,332],[1340,524]],[[1280,382],[1284,390],[1332,390],[1340,381]],[[1280,398],[1286,390],[1332,390],[1340,398]],
    [[1407,430],[1404,457],[1398,473],[1340,473]],[[976,604],[976,584],[995,546]],[[448,553],[472,557],[484,570]]
   ])access(track,10.5,track.length>2?3:0);
   drain([[272,468],[593,468]],37,0);
   drain([[1058,468],[1401,468]],37,0);
   drain([[1063,449],[1138,449]],27,0);
   drain([[1153,383],[1153,453]],31,0);
   drain([[1167,348],[1265,348]],21,0);
   drain([[1287,349],[1334,349]],21,0);
   drain([[933,509],[956,509],[988,503]],44,2);
   withFinish(5,()=>{
    tile(851,720,882,744,marsh,.38);
    tile(1180,720,1209,743,marsh,.38);
    ground([[1345,371],[1376,371],[1397,410],[1345,410]],marsh,.38)
   });
   function hangar(l,t,r,b,side=1){
    const [x,y]=at((l+r)/2,(t+b)/2),W=(r-l)*S,D=(b-t)*S,A=side===1?theta:theta+pi;
    const P=(u,v,h)=>axis(x,y,u,v,A,h);
    const n=Math.max(1,Math.round(W/87.5));
    const hi=17.4+2.3*rnd(),z=hi-3.44;
    slab(x,y,W,D,.17,hi,0xb2afa1,A,0xe0d8c8);
    for(let j=0;j<n;j++){
     const u=W*((j+.5)/n-.5),w=W/n*.482;
     const face=(a,b,z)=>P(u+a,D/2+b,z);
     withFinish(9,()=>{
      quad(face(-w,.089,.23),face(w,.089,.23),face(w,.089,z),face(-w,.089,z),0x69757e);
      quad(face(-w,.11,z),face(w,.11,z),face(w,.11,z+1.93),face(-w,.11,z+1.93),0x415769)
     });
     for(let k of [-1,1])quad(face(k*w,.12,.23),face(k*(w-.68),.12,.23),face(k*(w-.68),.12,hi),face(k*w,.12,hi),ivory);
     // Parallel barrel vaults with glazed clerestories and raised fascias,
     // visible behind the academic mall in the oblique launch view.
     const arch=(t,y,h=0)=>P(u+t*W/n*.5,y,hi+.19+(1-t*t)*W/n*.144+h);
     for(let k=0;k<10;k++){
      let a=k/5-1,b=a+.2;
      quad(arch(a,-D*.526),arch(b,-D*.526),arch(b,D*.526),arch(a,D*.526),k%3===0?0xe5ded0:0xcdc7b8);
      for(let m of [-1,1]){
       const Y=m*D*.5;
       const base=t=>P(u+t*W/n*.5,Y,hi-.1);
       withFinish(14,()=>quad(arch(a,Y),arch(b,Y),base(b),base(a),0x5a747b));
       quad(arch(a,Y*1.052),arch(b,Y*1.052),arch(b,Y*1.052,-1.13),arch(a,Y*1.052,-1.13),ivory)
      }
     }
     for(let m=-3;m<=3;m++){
      let p=(d,z)=>face(m*w*.25+d,.14,z);
      quad(p(-.16,.19),p(.16,.19),p(.16,z+1.96),p(-.16,z+1.96),0xc3bdaf)
     }
     const [cx,cy]=P(u,D/2+21,0);
     flat(cx,cy,.33,41.9,0xeac577,A,.299)
    }
   }
   for(const [l,r] of [[250,264],[266,290],[296,354],[363,421],[424,482],[496,555],[558,648],[1050,1109],[1115,1173],[1181,1241],[1246,1337]])hangar(l,508,r,522);
   for(const [l,r] of [[887,946],[947,1010],[1019,1092],[1093,1175]])hangar(l,719,r,733,-1);
   function workshop(l,t,w,h){
    const [x,y]=at(l+w*.5,t+h*.5),H=8.79+4.98*rnd(),W=w*S,D=h*S;
    slab(x,y,W,D,.19,H,0xb8ada0,theta,0xe0d9ca);
    const n=Math.max(1,Math.round(w/9.6));
    for(let j=0;j<n;j++){
     const [u,v]=at(l+w*(j+.5)/n,t+h*.5);
     flat(u,v,W/n-2.6,D-3.5,j%2?0x3a5268:0x475f75,theta,H+.33);
     flat(u,v,W/n-2.72,.55,0x8d9ca0,theta,H+.4)
    }
    for(let side of [-1,1]){
     const p=(u,z)=>axis(x,y,u,side*(D/2+.04),theta,z);
     withFinish(9,()=>quad(p(1-W*.5,3.3),p(W*.5-1,3.3),p(W*.5-1,H-1),p(1-W*.5,H-1),0x586976));
     quad(p(-5.9,.21),p(5.9,.21),p(5.9,3.32),p(-5.9,3.32),0x5e6360)
    }
   }
   // Separate north-west, north-east and event-side manufacturing yards.
   for(const w of [
    [338,346,42,10],[328,361,18,20],[347,370,13,11],[361,370,9,11],[371,364,9,17],
    [403,346,43,10],[405,365,19,16],[425,370,10,11],[436,361,18,20],
    [308,396,9,13],[318,396,19,20],[338,396,19,14],[359,396,21,20],
    [288,430,9,20],[298,424,17,26],[326,424,10,26],[337,430,19,20],[358,424,22,10],
    [404,396,20,20],[425,396,20,14],[446,396,9,20],[457,396,9,14],[467,396,14,20],
    [404,424,20,10],[428,429,16,21],[445,436,8,14],[454,429,18,21],[473,424,9,20],
    [497,424,10,20],[508,431,10,19],[519,431,29,19],
    [259,495,9,12],[269,480,17,9],[269,490,10,17],[296,480,20,27],[317,480,19,10],[346,480,10,27],[362,480,11,27],[380,480,20,10],[401,480,10,16],[412,480,9,23],
    [427,480,19,23],[447,480,19,10],[473,483,9,16],[497,483,9,17],[509,480,20,10],[530,480,21,23],[557,480,10,22],[577,480,19,10],[598,480,18,20],[617,486,9,14],
    [1060,480,20,10],[1050,493,10,14],[1088,480,19,22],[1114,480,21,27],[1136,480,20,10],[1163,480,11,27],[1180,480,11,27],[1198,480,20,10],[1219,480,20,22],[1245,480,10,23],[1257,480,20,10],[1278,480,10,20],[1293,480,20,10],[1314,480,20,23],
    [1171,355,20,10],[1203,355,60,10],[1171,373,8,17],[1180,376,20,14],[1202,373,27,17],[1231,376,9,14],[1244,375,9,15],[1255,372,8,18],
    [1171,394,17,10],[1171,405,9,13],[1194,394,23,10],[1198,405,20,13],[1221,397,19,21],[1243,394,9,15],[1254,394,9,23],
    [1171,426,9,22],[1181,431,9,20],[1191,425,48,26],[1244,426,19,10],
    [1287,357,46,12],[1287,370,9,10],[1310,370,23,10],[1290,397,32,10],[1323,398,9,19],[1287,416,20,19],[1311,430,10,21],[1322,420,10,31],
    [1348,357,22,11],[1348,414,47,10],[1348,428,9,18],[1358,432,9,19],[1370,428,24,23],[1395,429,5,10],
    [898,735,14,9],[919,735,25,9],[963,735,16,9],[985,735,14,9],[1028,735,15,9],[1051,735,10,9],[1097,735,12,9],[1116,735,25,5],[1116,741,6,3],[1136,741,5,3],[1148,735,24,5],[1148,741,5,3],[1167,741,5,3]
   ])workshop(...w);
   // Two planted courts and their small connecting wings in the open
   // central parcel, together with the existing operations buildings.
   for(let k of [-1,1])for(let j of [-1,1]){
    const [X,Y]=at(841+k*31,490+j*17.5);
    pavilion(X,Y,89,23,2,theta,1);
    for(let t of [-1,1]){
     const [x,y]=at(841+k*31+t*8,490+j*11.4);
     pavilion(x,y,15,29,2,theta,1)
    }
   }
   for(let [u,v,w,d] of [[840,471,16,5],[806,491,5,10],[876,491,5,10],[973,570,6,6],[967,573,6,9],[1430,527,7,7],[1446,523,12,7],[1459,500,11,15],[1472,483,16,10],[1478,519,12,7],[1417,514,5,6],[1116,390,11,22],[1104,413,16,24],[1129,421,18,13],[1120,363,28,4],[962,525,8,7]]){
    const [x,y]=at(u,v);
    pavilion(x,y,w*S,d*S,w>15?3:2,theta,2)
   }
   {
    const [x,y]=at(680,485);
    disk(x,y,81,81,.1,2.2,0xaba48d,theta,0xd3ccb4,10)
   }
   tile(1093,381,1141,444,0xb6ae98,.151);
   tile(933,518,989,529,0xcec6b5,.152);
   for(const [a,b,c,d,n] of [
    [340,335,467,336,49],[334,386,376,386,22],[290,454,572,454,102],
    [689,463,1055,463,121],[698,514,903,514,74],[1141,346,1362,346,75],
    [1063,455,1398,455,115],[1269,349,1269,449,37],[1165,355,1165,450,34],
    [329,681,530,678,125],[587,666,855,666,101],[898,750,1206,752,104],
    [705,755,865,755,56],[1212,754,1232,685,45],[555,695,594,705,23]
   ])plant(...at(a,b),...at(c,d),n,14,1.28);
   // Four diagonal promenades from the visitor avenue to the ramp.
   for(let i=0;i<4;i++){
    const a=at(596+11.8*i,720),b=at(618+11.8*i,689);
    promenade(...a,...b,19,0,.27);
    disk(...b,10,10,.27,0,plaza,theta,plaza,12);
    for(let j=0;j<10;j++){
     const [x,y]=at(597.6+j*2.1+11.8*i,715.5-2.9*j);
     if(j%3===0)lamp(x,y,6.53);
     tree(x-1,y,.93)
    }
   }
   tile(658,716,848,752,plaza,.244);
   tile(660,723,839,748,0xc3b59d,.255);
   lane([gate,at(659,720.5),at(673,720.5)],15.5);
   tile(657,712,676,723,plaza,.241);
   ground([[573,686],[673,686],[673,716],[576,716]],0x74864a,.076);
   ground([[361,726],[478,723],[575,721],[658,721],[658,752],[643,766],[497,768]],0x75864f,.064);
   for(let i=0;i<4;i++){
    const [x,y]=at(663+3.7*i,737);
    slab(x,y,1.74,1.74,.25,11.6,trim,theta);
    slab(x,y,6.4,5.8,11.83,.59,shell,theta)
   }
   for(let j=0;j<14;j++){
    const u=664+7.05*j;
    strip([[u,749],[u+1,751]],4,0x979985,.282);
    lamp(...at(u,748),5.78)
   }
   for(let i=0;i<29;i++){
    const [x,y]=at(664+i*6.31,750);
    tree(x,y,1.36);
    if(i%2===0)lamp(x-4,y,6.1)
   }
   const copper=[0xb57257,0xc18465,0x985b48,0xc8846a,0xe0a781,0xb67557,0x995e51,0xc09582,0xd59681];
   // Five adjoining rounded halls. Diamond-shaped panes alternate with
   // pale metal panels at the crest and warmer copper panels at the eaves.
   function capeHall(i){
    const [x,y]=at(694.24+31.79*i,734.25),P=(u,v,h)=>axis(x,y,u,v,theta,h);
    const N=14;
    const mesh=(u,v)=>{
     const a=u*2/N-1,b=v*2/N-1;
     const z=18.7+42*Math.pow(Math.max(0,(1-a*a)*(1-b*b)),.58);
     return P(75.14*a*(1-.22*b**4),78*b*(1-.224*a**4),z)
    };
    const swatch=(u,v)=>{
     const r=Math.hypot(u-N*.5,v-N*.5);
     if(r<2.2&&(Math.round(u)+Math.round(v)+i)%2===0)return 0x46667c;
     return r<3.8&&rnd()>.39?0xe5d4c3:copper[Math.floor(copper.length*rnd())]
    };
    for(let j=0;j<=N;j++)for(let k=0;k<=N;k++){
     const l=Math.max(j-.5,0),r=Math.min(j+.5,N),t=Math.max(k-.5,0),b=Math.min(k+.5,N);
     quad(mesh(l,k),mesh(j,t),mesh(r,k),mesh(j,b),swatch(j,k));
     if(j<N&&k<N)quad(mesh(r,k),mesh(j+1,b),mesh(r,k+1),mesh(j,b),swatch(j+.5,k+.5))
    }
    for(let side=0;side<4;side++)for(let j=0;j<N;j++){
     const sideP=(u,z,rad=1)=>{
      const q=side===0?mesh(u,0):side===1?mesh(u,N):side===2?mesh(0,u):mesh(N,u);
      return [x+(q[0]-x)*rad,y+(q[1]-y)*rad,z]
     };
     const face=(h,H,r,R,col)=>quad(sideP(j,h,r),sideP(j+1,h,r),sideP(j+1,H,R),sideP(j,H,R),col);
     withFinish(14,()=>face(.26,10.5,.956,.977,0x3f535d));
     face(10.5,11.3,.98,.992,0xead8bf);
     face(11.3,18.7,.992,1,copper[(i+side+j)%copper.length]);
     quad(sideP(j,.26,.958),sideP(j+.068,.26,.958),sideP(j+.068,10.64,.981),sideP(j,10.64,.981),0xd4bb9c)
    }
    for(let k of [-1,1]){
     const box=(u,v,w,d,z,h,m)=>{
      const [X,Y]=P(u,k*v,z);
      slab(X,Y,w,d,z,h,m,theta)
     };
     box(0,79,41,13,8.09,.63,ivory);
     box(0,84,41,.54,7.98,.24,0xf7d185);
     for(let j=-2;j<=2;j++){
      box(8*j,82,.69,.77,.34,7.76,0xb3ad9c);
      box(5.33*j,75,4.97,.54,.29,5.13,0x354353)
     }
     const [X,Y]=P(0,k*78,14.36);
     signage('CAPE WEEK',X,Y,14.36,39,4.67,theta+(k<0?pi:0),ivory)
    }
   }
   for(let i=0;i<5;i++)capeHall(i);
   // Apron paint, centreline and parking leads drawn under the
   // aircraft so their landing gear meets the surface at every stand.
   for(let [l,r,y] of [[236,913,540],[1016,1330,540],[682,1207,684]])for(let j=l;j<r;j+=9)tile(j,y,j+6,y+.09,0xefda87,.277);
   const planes=[
    [563,677,43,37],[692,689,130,63],[722,688,45,27],[730,688,45,29],
    [745,689,135,44],[763,689,44,27],[785,689,42,29],[796,689,45,26],
    [810,689,132,32],[824,688,42,36],[852,690,131,51],[868,690,44,27],
    [693,702,45,31],[721,701,45,28],[730,701,41,27],[744,704,134,55],
    [765,710,90,57],[785,701,45,31],[795,701,45,24],[810,710,90,58],
    [836,699,132,36],[847,706,45,29],[868,704,45,27],
    [486,534,45,25],[1066,528,45,23],[1089,528,45,22],[1108,529,138,26],
    [1115,529,135,27],[1169,529,132,30],[1213,530,137,47],[1237,529,136,40],
    [1265,528,135,23],[1285,528,44,24],[1313,528,47,22],[1320,528,131,23],
    [275,528,47,24],[294,528,47,24],[309,528,132,25],[320,528,45,25],
    [345,528,133,26],[394,528,45,27],[411,528,135,24],[420,528,133,29],
    [546,528,45,22],[583,528,45,22],[625,528,45,24],[662,528,45,23],
    [718,619.7,0,57]
   ];
   // Marsh strips between runways, aprons and the woodland fringe. Cut
   // around the paved turnouts to keep foreground turf out of the ditches.
   ground([[238,548],[480,548],[478,555],[440,555],[429,576],[423,584],[324,584],[314,596],[313,660],[302,655],[301,621],[259,616],[224,595]],0x677645,.075);
   ground([[496,548],[959,548],[955,563],[915,588],[528,586],[512,558]],0x626f43,.074);
   ground([[995,549],[1334,549],[1300,585],[996,585]],0x637349,.072);
   ground([[566,656],[850,656],[898,667],[1199,667],[1188,679],[576,679]],0x617144,.079);
   ground([[571,686],[674,686],[674,713],[568,716]],0x71844a,.077);
   ground([[845,750],[1193,750],[1221,761],[1190,779],[1114,770],[1013,784],[916,771],[864,775],[797,771],[665,765],[654,753]],0x66754a,.071);
   ground([[1411,488],[1456,486],[1482,467],[1501,496],[1482,541],[1458,581],[1451,557],[1429,519],[1411,517]],0x727b48,.082);
   ground([[419,679],[484,679],[544,672],[561,687],[572,687],[582,718],[385,722],[361,717],[310,688]],0x697843,.081);
   for(let [u,v,U,V,n,w,size] of [
    [348,566,421,562,31,60,1.11],[588,559,869,564,107,56,1.16],
    [1069,570,1286,563,88,60,1.13],[1276,579,1305,569,14,31,.84],
    [681,666,854,665,59,28,1.08],[882,671,1167,673,83,24,.94],
    [435,707,560,698,59,84,1.18],[623,705,660,695,14,25,.86],
    [677,763,859,762,174,72,1.44],[867,762,1188,763,205,62,1.42],
    [668,774,1037,784,154,106,1.41],[677,782,1071,833,168,166,1.5]
   ])plant(...at(u,v),...at(U,V),n,w,size);
   for(let [u,v,U,V,n] of [[514,658,536,659,19],[569,657,586,655,19],[599,675,678,675,35],[1103,748,1169,749,35]]){
    for(let j=0;j<n;j++){
     const t=(j+.5)/n,[x,y]=at(u+(U-u)*t,v+(V-v)*t);
     shrub(x,y,.32,4.59+rnd()*3,1.16+rnd()*1.63,j%4)
    }
   }
   // Parked civil transports. The source uses small aircraft silhouettes,
   // so the proportions and two-tone liveries are representative.
   function transport(u,v,heading,length){
    const [x,y]=at(u,v),a=theta+heading*deg,s=length/40;
    const p=(U,V,Z)=>axis(x,y,U*s,V*s,a,.33+Z*s);
    const navy=[0x154875,0x263552,0x96463d,0x4b6974][Math.floor(rnd()*4)];
    const ring=(U,W,H,Z)=>Array.from({length:8},(_,i)=>p(U,W*cos(i*pi*.25),Z+H*sin(i*pi*.25)));
    const rows=[[-20,.06,.08,4.72],[-17,.96,1.07,4.17],[-11,1.98,2.01,3.73],[13,1.98,2.01,3.73],[16.4,1.75,1.78,3.64],[18.11,1.23,1.16,3.22],[19.27,.74,.64,3.09],[20,0,0,3.1]];
    function wheel(u,v,r){
     const axle=t=>Array.from({length:10},(_,i)=>p(u+r*cos(i*tau/10),v+t,r*(1+sin(i*tau/10))));
     const inner=axle(-r*.413),outer=axle(r*.413);
     connect(inner,outer,0x262b2e);
     for(let k of [-1,1]){
      const rim=k<0?inner:outer;
      const hub=p(u,v+k*r*.415,r);
      for(let i=0;i<10;i++)tri(rim[i],rim[(i+1)%10],hub,0x3f484e)
     }
    }
    let prior;
    for(const [U,W,H,Z] of rows){
     const r=ring(U,W,H,Z);
     if(prior)for(let i=0;i<8;i++){
      const j=(i+1)%8;
      quad(prior[i],r[i],r[j],prior[j],U===18.11&&(i===0||i===3)?0x35506b:i>=4?0xb7c2c7:0xf1efea)
     }
     prior=r
    }
    for(let k of [-1,1]){
     const P=(u,v,z)=>p(u,v*k,z);
     quad(P(-11,2,4.18),P(13,2,4.18),P(13,2,3.72),P(-11,2,3.72),navy);
     if(length>40)for(let j=0;j<21;j++)quad(P(-9+j,1.986,4.09),P(-8.29+j,1.986,4.09),P(-8.29+j,1.986,4.65),P(-9+j,1.986,4.65),0x3a4f67);
     let last;
     for(const [V,F,B,H] of [[1.23,4,-5.25,2.36],[7.46,.23,-6.48,2.63],[17,-6.62,-9.16,3.47],[17.81,-7.09,-9.21,4.84]]){
      const row=[P(F,V,H),P(F-.44,V,H+.31),P(B,V,H),P(F-.45,V,H-.28)];
      if(last)connect(last,row,V>17?navy:0xdfdfda);
      last=row
     }
     quad(P(-13.3,.21,4.47),P(-17.51,6.92,5.09),P(-19.61,6.92,5.1),P(-18.95,.21,4.54),white);
     quad(P(-11.7,.15,5.66),P(-17.87,.06,12.6),P(-19.6,.049,12.6),P(-19.61,.12,4.63),navy);
     quad(P(-17.87,.06,12.6),P(-18.24,.05,13.11),P(-19.7,.05,13.11),P(-19.6,.049,12.6),0xd4ac53);
     if(length>=40){
      quad(P(15.9,1.76,4.25),P(17.8,1.34,3.96),P(17.5,.93,4.49),P(15.9,1.26,4.98),0x33455b);
      quad(P(17.9,1.32,3.94),P(18.15,.14,4.47),P(17.42,.09,4.93),P(17.53,.94,4.51),0x34445a);
      for(let u of [-10,12]){
       quad(P(u-1.02,2.015,2.87),P(u-1.02,2.015,4.98),P(u-.03,2.015,4.98),P(u-.03,2.015,2.87),0xa4a9ab);
       quad(P(u-.94,2.03,2.94),P(u-.94,2.03,4.88),P(u-.12,2.03,4.88),P(u-.12,2.03,2.94),ivory)
      }
     }
     const turbine=U=>Array.from({length:7},(_,j)=>P(U,5.48+1.03*cos(j*tau/7),1.72+1.03*sin(j*tau/7)));
     const inlet=turbine(3.6),rear=turbine(-.32);
     connect(rear,inlet,0xdee2e3);
     for(let j=0;j<7;j++)tri(inlet[j],inlet[(j+1)%7],P(3.59,5.48,1.72),0x233041);
     const [X,Y]=P(-2.73,2.44,0);
     if(length>=50){wheel(-3.33,2.44*k,.553);wheel(-2.13,2.44*k,.553)}
     else slab(X,Y,1.77*s,.74*s,.32,.93*s,0x2f3435,a);
     slab(X,Y,.29*s,.29*s,.39,2.2*s,rail,a)
    }
    const [U,V]=p(14,0,0);
    if(length>=50)wheel(14,0,.43);
    else slab(U,V,1.22*s,.71*s,.34,.82*s,0x313338,a);
    slab(U,V,.31*s,.36*s,.45,2.24*s,rail,a);
    marks.push([x,y,20.6*s,3.72*s,.89,a],[x,y,4.36*s,16.8*s,.58,a])
   }
   withFinish(9,()=>{for(let q of planes)transport(...q)})
  }
  // The practice-field image shows a separate five-aircraft formation.
  // Include the short, pale trailing streaks in this view of the field.
  for(let [x,y,z] of [[-397.14,-479.69,76.33],[-386.05,-469.42,78.4],[-370.88,-450.97,78.32],[-418.78,-466.25,61.67],[-400.06,-465.18,58.56]]){
   const p=(u,v,h)=>axis(x,y,u,v,-1.979,z+h);
   let previous;
   withFinish(9,()=>{
    for(let [u,r,h] of [[-5.9,.28,0],[-4.1,.5,-.03],[.82,.79,0],[2.99,.59,.08],[4.65,.37,.01],[6.09,0,0]]){
     const row=Array.from({length:9},(_,n)=>p(u,r*cos(n*tau/9),h+r*sin(n*tau/9)));
     if(previous)connect(previous,row,u<-.4?0x4d5b6a:0x788c9e);
     previous=row
    }
    for(let k of [-1,1]){
     const q=(u,v,h)=>p(u,k*v,h);
     quad(q(1.36,.22,-.24),q(-.94,5.59,.06),q(-2.45,5.59,.06),q(-1.72,.24,-.3),0x51647e);
     quad(q(-3.11,.24,0),q(-4.55,2.42,.34),q(-5.31,2.42,.34),q(-5.27,.21,.11),0x597084);
     quad(q(-2.13,.13,.16),q(-4.35,.097,2.14),q(-5.2,.088,2.14),q(-5.27,.11,.16),0x7a8a97);
     quad(q(1.23,.42,.46),q(1.94,.02,1.17),q(2.78,.03,1.05),q(3.36,.32,.39),0x1f384c);
     quad(q(3.35,.52,.2),q(3.21,.53,.31),q(-4.35,.5,.27),q(-4.35,.51,.14),0x24437a)
    }
   });
   let last;
   for(let j=0;j<=19;j++){
    const u=j/19,r=.29*sin(pi*u);
    const row=[p(-6-58*u,.093*sin(j),r),p(-6-58*u,.093*sin(j),-r)];
    if(last)withFinish(18,()=>quad(...last,row[1],row[0],0x9eadbc));
    last=row
   }
  }
  // A small fixed-wing demonstrator, foam-lined field cases and a quadrotor
  // prepared on the grass appear in the parade-ground illustration.
  {
   const p=(u,v,h)=>axis(-216.07,-508.05,u,v,-2.46,24.87+h);
   for(let k of [-1,1]){
    quad(p(.31,0,.19),p(.07,1.89*k,.27),p(-.27,1.89*k,.26),p(-.35,0,.18),0xd6d8d7);
    quad(p(-.77,0,.095),p(-1.04,.59*k,.19),p(-1.26,.57*k,.21),p(-1.27,0,.09),0xb9c1c6)
   }
   strut(p(-1.25,0,0),p(1.04,0,0),.088,0x667582);
   tri(p(-1.27,0,0),p(-1.24,0,.45),p(-.66,0,.06),ivory);
   drone(-171.9,-506.48,21.32,.82,1.51);
   drone(-188.49,-522.43,23.58,1.64,1.38);
   drone(-250.92,-541.28,.93,.19,1.81);
   for(let j=0;j<4;j++){
    const X=-252.87+j*.34,Y=-539.38-j*.86,A=j*.16;
    const piece=(u,v,w,d,z,h,c)=>{
     const [x,y]=axis(X,Y,u,v,A);
     slab(x,y,w,d,z,h,c,A)
    };
    piece(0,0,.47,.71,.24,.29,j===1?0x373b43:0xb3af9b);
    piece(0,0,.49,.73,.53,.075,j===1?0x4e514e:0xd6d7ce);
    for(let k of [-1,1])piece(-.24,.184*k,.04,.062,.411,.17,0x414744);
    piece(-.26,0,.03,.13,.37,.035,0x2e3337);
    if(j===3){
     piece(.23,0,.073,.74,.59,.42,ivory);
     piece(.19,0,.025,.68,.62,.35,0x343941);
     piece(.01,0,.42,.67,.61,.021,0x434752)
    }
   }
   for(let [x,y] of [[-256,-539],[-249,-541],[-252,-530]]){
    for(let j=0;j<108;j++){
     const u=x+4.1*cos(j*13)*sin(j*.86),v=y+2.71*sin(j*37.1)*cos(j*.58),z=.267+.11*sin(3.4*j)**2;
     tri([u-.02,v,.216],[u+.02,v,.216],[u+.04,v+.06,z],0x6b8737);
     if(j%2===0)tri([u,v+.06,z],[u+.037,v+.037,z+.056],[u-.04,v+.096,z+.041],j%4===0?0xf4dea1:0xf3b755)
    }
   }
  }
  // Civil display aircraft from the stadium illustration. A four-plane
  // flight on each side and seven centre aircraft carry three smoke colours.
  {
   const staticCount=positions.length/3;
   const formation=[
    [-44.82,-837.54],[-30.64,-849.91],[-12.13,-864.21],[6.21,-878.31],
    [21.84,-894.17],[39.97,-906.42],[56.84,-918.47],[22.12,-918.66],
    [43.71,-930.94],[28.49,-943.71],[-18.54,-921.38],
    [13.92,-963.81],[1.68,-975.82],[-13.05,-987.11],[-26.79,-999.39]
   ];
   for(let i=0;i<formation.length;i++){
    const [x,y]=formation[i],z=118,heading=-.09;
    const centre=i>3&&i<11,airframe=centre?0x314359:ivory;
    const smoke=i<4?0x267da4:i>10?0xcd3450:0xf1ece1,s=centre&&i!==10?1.12:.86;
    const p=(u,v,h)=>axis(x,y,u*s,v*s,heading,z+h*s);
    let last;
    withFinish(9,()=>{
     for(const [u,r] of [[-5.1,.33],[-2.9,.55],[1.2,.68],[4.37,.46],[5.54,0]]){
      const row=Array.from({length:6},(_,j)=>p(u,r*cos(j*pi/3),r*sin(j*pi/3)));
      if(last)connect(last,row,airframe);
      last=row
     }
     for(let k of [-1,1]){
      const q=(a,b,h)=>p(a,k*b,h);
      quad(q(2.14,.14,-.12),q(-.64,4.9,.17),q(-1.72,4.9,.17),q(-1.58,.15,-.13),airframe);
      quad(q(-.64,4.9,.17),q(-1,5.33,.2),q(-1.78,5.33,.2),q(-1.72,4.9,.17),smoke);
      quad(q(-2.88,.19,.21),q(-4.32,2.28,.35),q(-5.26,2.28,.35),q(-4.98,.19,.21),airframe);
      quad(q(-2.52,.12,.22),q(-4.37,.06,2.12),q(-5.18,.05,2.12),q(-4.94,.11,.22),smoke);
      quad(q(.14,.39,.46),q(1.28,.03,1.08),q(2.67,.04,.87),q(3.41,.31,.44),0x384455);
      tri(q(.31,.31,-.21),q(-4.9,.28,-.27),q(-1.8,.57,-.37),ivory)
     }
    });
    last=null;
    for(let j=0;j<=36;j++){
     const t=j/36,run=(565+32*cos(i*4.1))*t;
     const radius=(.29+2.28*Math.sqrt(t))*(.78+.59*rnd())*Math.min(1,(1-t)*4.1);
     const row=Array.from({length:5},(_,n)=>{
      let t0=n*tau/5+j*.57;
      return axis(x,y,-5.34*s-run,radius*cos(t0)+t*2.22*sin(i-j*1.41),heading,z+radius*sin(t0)-8*t*t+.35*sin(.71*j+i))
     });
     if(last)withFinish(18,()=>connect(last,row,smoke));
     last=row
    }
   }
   // Smoke trails are specific to the stadium event. Exclude this final
   // range in the overhead surveys and in the static shadow-map pass.
   const mesh=new T.BufferGeometry();
   mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   mesh.setAttribute('pigment',new T.Float32BufferAttribute(colors,3));
   mesh.setAttribute('surface',new T.Float32BufferAttribute(surfaces,1));
   const campus=buildObject(site,mesh,trees,{gardens,signs,marks,panes});
   const {u}=campus.userData,complete=mesh.attributes.position.count;
   campus.children[0].onBeforeRender=()=>{
    const eye=u.eye.value;
    const show=u.touring.value&&!u.baking.value&&eye.z<72&&Math.hypot(eye.x-188,eye.y+851)<135;
    mesh.setDrawRange(0,show?complete:staticCount)
   };
   return campus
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
   // Raise the leading edge above the south footpath. The folded
   // glass bridge carries the continuous ring across the lawn.
   const vault=t=>main?7.21*Math.sqrt(Math.max(0,1-((t-1.23)/.316)**2)):0;
   function point(t,k,z=0,up=false){
    const wav=main?(12*cos(3*t-.36)+5*sin(4*t+.31)):1.6*sin(3*t);
    const r=rad+wav*.35+k*(width/2+wav*.67);
    const y0=main?7.5*cos(3*t+.15)+5.3*sin(5*t-.6):1.1*sin(t*3);
    const crown=(h+y0*(.65-.4*k)+3.5*(1-k*k))*(main?.99-.48*Math.max(0,cos(t-3.88))**4-.58*Math.max(0,cos(t+.26))**6:1);
    const taper=main?Math.exp(-Math.pow((t-1.23)/.407,4)):0;
    const arch=16.1+2.7*Math.sin(6.91*Math.abs(t-1.23))+2.03*(1-k*k);
    const top=crown*(1-taper)+arch*taper;
    return [x+r*cos(t),y+r*sin(t),z+(up?top:vault(t)*Math.max(0,1-z/8.62))];
   }
   for(let i=0;i<n;i++){
    const t=tau*i/n,b=tau*(i+1)/n;
    for(let side of [-1,1]){
     const k=side*.79,base=main?5.3:3.5;
     const low=a=>point(a,k*.96,base),hi=a=>point(a,k,-2.1,true);
     const l=low(t),m=low(b),p=hi(t),q=hi(b);
     const passage=main&&Math.abs(t-1.23)<.26;
     withFinish(passage?17:14,()=>quad(l,m,q,p, i%7===0?0x698da2:blue,.75+.17*cos(6*t)+.08*cos(19*t)));
     const foot=a=>point(a,k*.78,.3);
     quad(foot(t),foot(b),m,l,slate,.68);
     quad(l,m,point(b,side,base),point(t,side,base),alloy);
     quad(point(t,side,base),point(b,side,base),point(b,k*.78,.35),point(t,k*.78,.35),alloy,.88);
     const bands=passage?1:main?5:3;
     if(main){
      const rim=a=>point(a,side*.997,-1.72,true);
      azBeam(rim(t),rim(b),.184,0xffc060);
     }
     for(let j=1;j<bands;j++){
      let between=(a,b)=>a.map((v,k)=>v+(b[k]-v)*j/bands);
      azBeam(between(l,p),between(m,q),.38,0xc3d1d9);
     }
     azBeam(l,p,passage?.164:.45,metal);
     if(main&&!passage&&i%5===0)azBeam(foot(t),p,.78,alloy);
     quad(point(t,side,-1.8,true),point(b,side,-1.8,true),point(b,side,0,true),point(t,side,0,true),metal,.83);
     quad(p,q,point(b,side,-1.8,true),point(t,side,-1.8,true),alloy,.66);
    }
    if(main&&(vault(t)||vault(b)))quad(point(t,-.616,.35),point(t,.616,.35),point(b,.616,.35),point(b,-.616,.35),0x998878);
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
  const creek=[[-130,245],[-86,186],[-6,117],[14,56],[9,35],[7,19],[10,3],[19,-20],[42,-76],[67,-112],[121,-155]];
  azWalk(creek,14,0x8f9d67,.27);azWalk(creek,8,0x386978,.32);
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
  // Keep the courtyard gardens stable while constructing outlying districts.
  seed=2436569480;
  const dx=-169,dy=248,rr=78;
  // Covered connections, angled paths and curving access roads between the rings.
  for(let a of [.59,2.18,3.26,3.89,5.28,5.91]){
   let p=r=>[r*cos(a),r*sin(a)],z=10;
   link(...p(194),...p(248),13,stone,.29);
   link(...p(194),...p(248),13,white,z);
   for(let d of [-1,1])for(let r=212;r<=242;r+=9)slab(r*cos(a)-5*d*sin(a),r*sin(a)+5*d*cos(a),.86,.86,.3,z,rail)
  }
  for(let [x,y,X,Y] of [[-84,85,12,45],[-33,141,10,57],[111,51,21,52],[139,4,32,-50],[-89,-76,-136,-176],[-102,-13,-217,-34],[-58,7,-43,131]])link(x,y,X,Y,5,0xc8c5b2,.34);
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
  for(let a of [2.82,-1.98,-.42]){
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

  }
  // Forest breaks, informal planting and the central lawn's event path.
  for(let a of [.18,.73,1.26,1.93,2.55,3.31,3.99,4.67,5.47]){
   const x=139*cos(a),y=139*sin(a);
   if(x+1.35*y<0)continue;
   drift(x,y,14,9,13);seat(x*.93,y*.93,a+pi/2);
  }

  // Terraced arrival amphitheatre within the main ring, oriented to the chapel.
  for(let j=0;j<7;j++){
   let r=57+j*3;
   arc(-11,-25,r,2.8,.35,(j+1)*.35,0xc6b9a8,2.08,2.67,0xe3d9cb);
   if(j%2===1)arc(-11,-25,r-1.3,.22,.45+j*.35,.08,0xffc060,2.08,2.67)
  }

  seed=4017684228;
  function pocketGarden(x,y,w,d,n,dry=false){
   for(let i=0;i<n;i++){
    const x0=x+w*(rnd()-.5),y0=y+d*(rnd()-.5),s=.68+rnd()*.59;
    const variant=rnd();
    const hue=variant<.34?0x748347:variant<.58?0x8c9948:variant<.83?0x5e803f:0xceaa64;
    for(let j=0;j<14;j++){
     const t=j*2.39996+i,r=(.26+.07*rnd())*s,b=.08+.08*rnd();
     const p=(u,v,z)=>axis(x0,y0,u*s,v*s,t,z);
     let H=(.42+.57*rnd())*s;
     let a=p(r,0,H+.34),l=p(.26,-b,.32+.28*H),g=p(.26,b,.32+.28*H);
     tri(p(0,0,.28),l,g,hue,.71);tri(l,g,a,hue,.97);
     if(!dry&&variant>.62&&j%3===0){
      const A=i%3===0?0xd69aba:i%2?0xd7bf56:0xe5dec4;
      tri(a,p(r,.11,.46+H),p(r+.09,-.04,.49+H),A)
     }
    }
   }
  }

  // A single datum along the suspended transit line aligns the chapel, walk and lounge.
  const travel=Math.atan2(168,322)-pi/2;
  const pc=(u,v,z)=>axis(-12,-28,u,v,travel,z);
  const sc=(u,v,w,d,z,h,c,roof=c,a=0)=>slab(...pc(u,v).slice(0,2),w,d,z,h,c,travel+a,roof);
  const xc=(u,v)=>pc(u,v).slice(0,2);
  const arch=(u,v,z,U,V,Z,w,c,n=6)=>azBeam(pc(u,v,z),pc(U,V,Z),w,c,n);
  const bronze=0x9c7253,steel=0x646b73,cream=0xf7f6eb;
  for(let i=trees.length-1;i>=0;i--)if(Math.hypot(trees[i][0],trees[i][1])<149)trees.splice(i,1);
  // Paired arrays of gradually rising blade piers around a glazed chapel.
  disk(-12,-28,83,38,.33,0,0xcac7b7,travel,0xcac7b7,76);
  for(let j=0;j<5;j++)disk(-12,-28,68-j*1.3,32-j*.9,.35+j*.2,.2,0xb4afa6,travel,0xe2dfd3,60);
  for(let k of [-1,1]){
   const H=k===1?80:93;
   for(let j=0;j<34;j++){
    const t=j/33,w=1.25-.39*t;
    const X=k*(9.2+69*t),Y=3.2+9.7*sin(t*2.54);
    const ht=H*Math.pow(1-t,3.10)+3.1+2.6*t;
    const Q=(u,v,z)=>pc(X+u,Y+v,z);
    const ring=(f)=>{
     let width=w*(1-.76*f);
     const offset=k*1.78*(1-f)*(1-f);
     return [[-width,-2],[0,-3.4],[width,-2],[.61*width,2.74],[0,3.56],[-.61*width,2.74]].map(([u,v])=>Q(offset+u*.58,v*(1-.92*f),1.28+f*ht))
    };
    let last=ring(0);
    for(let f of [.25,.61,.83,.96,1]){
     let row=ring(f);
     withFinish(7,()=>connect(last,row,0xe9e8e0));
     if(j<7)withFinish(18,()=>azBeam(last[0],row[0],.124*(1.4-f),0xffd391));
     for(let j of [3,4])azBeam(last[j],row[j],.054*(1-.63*f),0xb8b8b5);
     last=row;
    }
    let tip=Q(0,0,ht+1.45);
    for(let l=0;l<6;l++)tri(last[l],last[(l+1)%6],tip,0xe8ebed);
    if(j%3===0)sc(X+k*1.84,Y+3.7,.69,.42,1.35,.23,0x64676c,0xffc060);
    if(j<20){
     // The feet of the fins stretch back into the curved shell.
     const back=Y-11+3*t;
     arch(X+1.78*k,back,1.45,X+.85*k,Y-2,ht*.24,.31,0xdbdbd8);
     arch(X+1.78*k,back,.98,X+1.78*k,Y+1.45,1.53,.53,metal)
    }
   }
  }
  {
   const p=(t,z,r=1)=>pc(8+36*r*cos(t),-1+12*r*sin(t),z);
   const hh=t=>10.3+6.4*cos(t-.3)+3.24*sin(2*t+.11);
   for(let i=0;i<72;i++){
    let t=i*tau/72,a=t+tau/72,h=hh(t)+4,H=hh(a)+4;
    withFinish(14,()=>quad(p(t,1.34),p(a,1.34),p(a,H),p(t,h),0x576979));
    azBeam(p(t,1.33,1.01),p(t,h,1.01),.166,0xa69881);
    azBeam(p(t,4.61,1.01),p(a,4.61,1.01),.13,0xf7d185);
    azBeam(p(t,h),p(a,H),.79,cream);
    for(let j=0;j<8;j++){
     let roof=(t,v)=>p(t,hh(t)*(1-v)+v*8.05+4+2.1*sin(v*pi),1.04*(1-v));
     quad(roof(t,j/8),roof(a,j/8),roof(a,(j+1)/8),roof(t,(j+1)/8),0xe1ded7)
    }
   }
   for(let i=-8;i<=8;i++){
    let x=i*1.12;
    sc(x,11.1,1.1,.51,1.34,3.29,0x385268);
    sc(x+.55,11.32,.082,.24,1.35,3.27,0xd4c9b6);
    sc(x+.14,11.42,.046,.09,2.1,.91,0xe0bb82)
   }
   sc(0,12.08,18.7,2.85,4.59,.42,cream);
   signage('CHAPEL',...pc(-.81,12.42,5.8),5.38,1.03,travel,0xfce7bc);
  }
  // A streamlined box-girder, suspended rolling stock and wrap-around glass.
  // Rise over the lecture hall skylight, then descend to the residence stop.
  const cable=v=>20+18.2*Math.min(1,v/222)+17*Math.exp(-Math.pow((v-205)/62,2));
  {
   const section=v=>[[-2.5,1.28],[-2.5,.57],[-1.99,-.18],[1.99,-.18],[2.5,.57],[2.5,1.28]].map(([u,w])=>pc(u,v,cable(v)+w));
   for(let i=0;i<41;i++){
    const v=4+i*7.8,V=v+7.8;
    let a=section(v),b=section(V);
    for(let j=0;j<6;j++)quad(a[j],a[(j+1)%6],b[(j+1)%6],b[j],j===2?0xb8ad9d:0xe3dfd2);
    for(let k of [-1,1])arch(k*2.47,v,cable(v)+.52,k*2.47,V,cable(V)+.52,.109,0x686858);
   }
   for(let v of [65,156,258,312]){
    let h=cable(v),u=v===65?12.9:8;
    sc(u,v,2.15,2.81,.31,h+1.4,0xc3bfb5);
    sc((u-1.6)*.5,v,u+3.57,2.96,h+1.26,1.98,0xe0ddd1);
    sc(u,v,3.3,4.1,.32,.98,0xb1a99a);
    sc(u,v,2.54,3.54,1.26,.45,cream);
   }
   for(let [v,k] of [[84,1],[52,-1],[136,-1],[227,-1],[262,1],[319,-1]]){
    let z=cable(v)-4.43,x=k*2.68;
    const rim=(w,r,n=28)=>Array.from({length:n},(_,j)=>{
     const t=tau*j/n;
     const C=a=>Math.sign(a)*Math.abs(a)**.74;
     return pc(x+r*2.1*C(cos(t)),v+r*2.43*C(sin(t)),z+w)
    });
    const hull=[[-2.84,.42],[-2.69,.7],[-2.34,.89],[-1.71,1],[-1.59,1.01],[.27,1],[1.13,.96],[1.51,.89],[1.77,.78],[1.88,.38]];
    for(let j=1;j<hull.length;j++){
     let a=rim(...hull[j-1]),b=rim(...hull[j]);
     withFinish(j>=5&&j<8?13:7,()=>connect(a,b,j>=5&&j<8?0x9f9e91:j===4?0x282f36:j===8?0x4e5051:0xd6d3c7));
     if(j>=5&&j<8)for(let i=0;i<a.length;i+=4)azBeam(a[i],b[i],.068,0x1e232a);
    }
    for(let [h,r] of [hull[0],hull.at(-1)]){
     let q=rim(h,r);
     for(let i=0;i<q.length;i++)tri(pc(x,v,z+h),q[i],q[(i+1)%q.length],0x7d8587)
    }
    for(let j of [-1,1]){
     arch(x,v+j*.57,z+1.79,k*1.49,v+j*.57,z+4.87,.32,0x343940);
     arch(x+j*.79,v+2.31,z-2.06,x+j*1.21,v+2.24,z-2.06,.11,0xf7d185)
    }
    sc(x*.77,v,1.86,3.81,z+3.86,.66,0x33363d);
    sc(x,v,2.54,2.73,z+1.72,.35,0xa9b1b1);
    withFinish(13,()=>{
     for(let [H,R] of [[-1.62,1.014],[1.13,.963],[1.48,.91],[-2.42,.889]]){
      let a=rim(H,R,24);
      for(let j=0;j<a.length;j++)azBeam(a[j],a[(j+1)%a.length],.039,0xbcbdb7)
     }
    });
    withFinish(9,()=>{
     for(let i of [-1,1]){
      for(let u of [-1,1])arch(x+u*.832,v+i*2.13,z-1.56,x+u*.78,v+i*1.99,z+1.18,.026,0x3d3732);
      arch(x-1.34,v+2.02*i,z-1.16,x+1.34,v+2.02*i,z-1.16,.051,0x494d4f);
      arch(x-1.19,v+2.21*i,z-1.71,x+1.19,v+2.21*i,z-1.71,.064,0x434241);
     }
    });
    for(let i=0;i<5;i++)sc(x,v+.39*i-.8,1.9,.19,z-2.88,.076,0x6e6e69);
    sc(x,v+2.34,.76,.109,z-1.93,.33,0x3e3d38)
   }
  }
  // The avenue and a procession of hand-folded fabric flags.
  sc(0,99,40,128,.378,0,0x788b47);
  for(let k of [-1,1]){
   for(let j=0;j<8;j++)sc(k*(5.5+j*2.1),99,1.8,126,.396,0,j%2?0x738749:0x85934e);
  }
  withFinish(3,()=>{
   sc(0,99,7.55,129,.417,0,0xd9cfba);
   for(let j=0;j<66;j++)sc(0,34.75+1.92*j,7.5,.019,.424,0,0x857f75);
   for(let k of [-1,1])sc(3.79*k,98,.18,130,.428,0,0xc3b395);
  });
  function pcFlag(k,j){
   let x=k===1?[3.97,6.58,10.14,14.64][j]:-4.77,v=112.4-13.22*j;
   const h=8.35-.27*j,w=k===1?2.3:2.62;
   arch(x,v,.4,x,v,h,.102,0xd9d6ce,8);
   marks.push([...xc(x,v),.69,.67,.83]);
   sc(x,v,.41,.41,.39,.34,0xada38e);
   dome(...xc(x,v),.19,.19,.25,0xd7a758,0,h-.052,8,3);
   const point=(u,t)=>pc(x+u*w,v+.31*sin(u*6.1+j)+.12*t,h-.19-.23*u+.108*sin(8.1*u)-t*1.64);
   const red=0xb52d3c,green=0x1d8453,navy=0x10284e;
   const uk=(u,t)=>{
    let d=Math.min(Math.abs(t-u),Math.abs(t+u-1));
    let z=Math.abs(u-.5),w=Math.abs(t-.5);
    return z<.061||w<.091?red:z<.095||w<.155?white:d<.07?red:d<.121?white:navy
   }
   const flag=(u,t,b)=>{
    if(k===-1){
     if(!j)return u<.43&&t<.533?navy:b%2===0?red:white;
     if(j===1)return uk(u,t);
     if(j===2)return Math.hypot((u-.5)*1.6,t-.5)<.26?red:white;
     if(j===3)return u<.23||u>.77||Math.hypot((u-.5)*1.86,t-.52)<.21?red:white;
     return t<.33?0x11161a:t<.66?red:0xeabc53;
    }
    if(!j)return u<.5&&t<.5?uk(2*u,2*t):0x0d2557;
    if(j===1)return u<.333?green:u<.666?white:red;
    if(j===2)return t<.334?red:t<.668?white:0x244997;
    if(j===3)return u<.24?red:t<.34?green:t<.66?white:0x1b2025;
    return u<.34?0x124a9a:u<.66?white:red
   }
   let n=j===1&&k<0||j===0&&k>0?30:16,m=n===30?22:13;
   withFinish(9,()=>{
    for(let a=0;a<n;a++)for(let b=0;b<m;b++){
     quad(point(a/n,b/m),point((a+1)/n,b/m),point((a+1)/n,(b+1)/m),point(a/n,(b+1)/m),flag((a+.5)/n,(b+.5)/m,b),.92+.12*cos(6*a/n));
    }
    if(!j)for(let [u,v] of k===1?[[.28,.77],[.76,.25],[.61,.52],[.84,.56],[.74,.85],[.8,.65]]:Array.from({length:25},(_,i)=>[.044+i%5*.085,.055+Math.floor(i/5)*.104])){
     const s=k>0?.151:.059;
     const star=(X,Y)=>{
      let [x,y,z]=point(X,Y);
      return [x+.012,y+.009,z];
     }
     for(let i=0;i<5;i++){
      const t=i*tau/5;
      tri(star(u+.71*s*cos(t),v+s*sin(t)),star(u+s*.29*cos(t+.74),v+s*.35*sin(t+.74)),star(u+s*.29*cos(t-.74),v+s*.35*sin(t-.74)),white)
     }
    }
   });
  }
  for(let k of [-1,1]){
   for(let j=0;j<4;j++)pcFlag(k,j);
   for(let [u,v,h] of [[10.7,124,1.82],[16.6,103,1.07],[17.38,84,.82],[23.4,70,.91],[32,51,.92],[55,35,.81],[61,31,.93]]){
    if(k>0&&v>65&&v<125)u+=v===70?11.63:5.85;
    if(v>36||k<0)tree(...xc(k*u,v),h);
   }
   for(let j=0;j<100;j++){
    let u=k*(15.17+8.5*rnd()),v=47+105*rnd(),h=.28+.43*rnd();
    shrub(...xc(u,v),.4,h*1.49,h*.61,j%8?0:2);
   }
   for(let [u,v] of [[11.68,125],[19,102],[22,84],[22.47,70],[27.9,49],[56,32]]){
    for(let j=0;j<21;j++){
     let x=k*(u+1.47*sin(j)),y=v+1.99*cos(j),h=.37+rnd()*.47;
     shrub(...xc(x,y),.34,h*1.3,h*.75,j%3===0?2:3)
    }
   }
   for(let j=0;j<4;j++){
    let u=k*(18+j*.9),v=39+j*18;
    seat(...xc(u,v),travel+pi/2*k);bollard(...xc(u*.85,v+3),.8)
   }
  }

  for(let i=0;i<110;i++){
   let a=1.52+rnd()*1.43,r=78+rnd()*65,x=r*cos(a),y=r*sin(a);
   if(Math.abs(x-12)>8&&Math.abs(y-48)>11)tree(x,y,.72+rnd()*.79)
  }

  // Elevated lounge and its exterior terrace, above the southwest approach.
  {
   const [x,y]=xc(-51,147),a=travel+.372,z=15.46;
   const p=(u,v,h=0)=>axis(x,y,u,v,a,z+h),xy=(u,v)=>p(u,v).slice(0,2);
   const box=(u,v,w,d,low,h,c,b=0,top=c)=>slab(...xy(u,v),w,d,z+low,h,c,a+b,top);
   withFinish(15,()=>box(0,2,43,39,-1.23,1.23,0xc6bda8,0,0xa59e94));
   withFinish(14,()=>box(0,5,36,30,-15.3,13.98,0x45667a));
   for(let j=-4;j<=4;j++){
    box(j*4.44,-10.33,.59,.82,-15.18,14.26,0xb5b3ad);
    box(j*4.44,3.19,.19,.22,0,5.56,0x212426)
   }
   for(let k of [-1,1]){
    box(k*18.22,3,1.32,29,-15.1,14.1,0xd1cdc1);
    box(k*16.3,4,.42,21,0,5.34,0x524f49);
    withFinish(9,()=>box(k*6.73,-8.77,.045,.048,0,k===1?9.22:5.35,0x332f2b));
    box(k*4.64,-5.38,4.88,4.47,.013,.032,0x5f5750);
   }
   const rim=(t,w,h=0)=>p(22*t,-6.05+11.67*t+.16*sin(t*2.28)+w*(27.3-8.69*t),5.39+.32*t+h);
   for(let j=-21;j<21;j++){
    let t=j/21,b=(j+1)/21;
    withFinish(7,()=>{
     quad(rim(t,0),rim(b,0),rim(b,1),rim(t,1),0x92785e,.97+.04*sin(t*7));
     quad(rim(t,0),rim(t,0,1.08),rim(b,0,1.08),rim(b,0),0xf1ece1);
     quad(rim(t,0,1.08),rim(t,1,1.08),rim(b,1,1.08),rim(b,0,1.08),0xcdcbc7)
    });
    azBeam(rim(t,.038,-.012),rim(b,.038,-.012),.043,0xf7d185);
    if(j%3===1)azBeam(rim(t,.18,-.04),rim(b,.18,-.04),.05,0xffc060)
   }
   for(let j=0;j<9;j++)box(0,-8.27+j*1.27,32,.011,.015,.007,0x977d65);
   for(let x=-19;x<21;x+=1.8)box(x,-17.46,.043,.043,0,1.13,0x757275);
   box(0,-17.46,43,.07,1.11,.066,0x8a8580);
   box(0,-8.81,37,.12,0,.084,0x373734);
   for(let k of [-1,1]){
    let u=3.48*k,v=-5.53;
    for(let x of [-.39,.39])for(let y of [-.38,.38])azBeam(p(u+x,v+y,.39),p(u+1.16*x,v+1.12*y,0),.047,0x382e2a);
    box(u,v,1.15,1.07,.32,.21,0x4c3830);
    box(u,v-.12,1.07,.87,.54,.2,0xbf9f7f);
    box(u,v+.5,1.11,.22,.54,.72,0x745039);
    box(u,v+.37,1.06,.12,.61,.58,0xb69d82);
    for(let j of [-1,1])box(u+j*.54,v,.14,.84,.51,.39,0x917058);
    const table=xy(k*2.86,v-.41);
    for(let [r,h,H] of [[.34,0,.05],[.081,.05,.54],[.51,.59,.063]])disk(...table,r,r,z+h,H,0x39332e);
    for(let [r,h,H,c] of [[.091,.659,.17,0xf3eee4],[.081,.829,.019,0x763818],[.11,.659,.027,0xdbd7cd]])disk(...table,r,r,z+h,H,c);

    for(let j of [-1,1]){
     const X=u+j*.495;
     const bar=(y,z,Y,Z,r,c)=>azBeam(p(X,v+y,z),p(X,v+Y,Z),r,c);
     withFinish(9,()=>{
      bar(-.41,.48,.46,.48,.064,0x402e24);
      bar(-.39,.86,.42,.86,.04,0xc79260);
      bar(.43,.58,.51,1.19,.051,0x795335);
      bar(.42,1.21,.48,1.21,.026,0xc18f65);
     })
    }
    box(u,v+.56,1.08,.042,1.168,.066,0xc99563);
    box(u,v+.56,1.06,.044,.616,.063,0x55372c);
   }

  }

  // A glazed gallery on an arched plinth, with an articulated observatory shutter.
  {
   const a=travel+pi;
   const p=(u,v,z)=>pc(57-u,96-v,z),xy=(u,v)=>p(u,v).slice(0,2);
   const box=(u,v,w,d,z,h,c,b=0,t=c)=>slab(...xy(u,v),w,d,z,h,c,a+b,t);
   const l=(u,v,z,U,V,Z,r,c)=>azBeam(p(u,v,z),p(U,V,Z),r,c);
   const sh=t=>Math.sign(t)*Math.abs(t)**.64;
   const ovalPt=(t,h,r=1)=>p(32.2*sh(cos(t))*r,15.8*sh(sin(t))*r,h);
   // Two clear archways pass below the reading room.
   function foundation(t){
    let u=32.2*sh(cos(t)),v=15.8*sh(sin(t));
    let z=.42+5.36*Math.pow(Math.max(0,1-(u/25)**2),.68);
    let b=Math.sign(u)*Math.min(1,Math.abs(u)/18);
    return [p(u,v,6.79),p(u*.974,v*.964,6.3),p(u*.943,v*.858,5.92),p(u*.814,v*.67,z),p(u*.758,v*.13,z)]
   }
   for(let j=0;j<84;j++){
    let t=tau*j/84,T=t+tau/84,A=foundation(t),B=foundation(T);
    for(let i=0;i<4;i++)quad(A[i],B[i],B[i+1],A[i+1],i>1?0xc1b4a3:0xede4d8);
    for(let [h,H,r,R,c] of [[6.73,7.16,1,1,0xe1ded6],[7.16,7.4,1,.965,0xa88d65],[7.4,12.26,.957,.953,0x698092],[12.26,12.64,.953,1,0xa2886c],[12.64,13.01,1,1.011,cream],[13.01,13.64,1.011,.975,0xd3cfc4]]){
     withFinish(c===0x698092?14:7,()=>quad(ovalPt(t,h,r),ovalPt(t,H,R),ovalPt(T,H,R),ovalPt(T,h,r),c));
    }
    tri(p(0,0,14.48),ovalPt(t,13.64,.975),ovalPt(T,13.64,.975),0xe5e1db);
    azBeam(ovalPt(t,7.36,.957),ovalPt(t,12.58,.957),.125,0x45484c);
    azBeam(ovalPt(t,7.19,1),ovalPt(t,8.31,1),.066,0xbcbab2);
    for(let [h,r,H,C] of [[8.25,1,.061,0x8c857a],[8.2,.958,.059,0x292d34],[10.96,.958,.094,steel],[12.31,.97,.086,0xf7d185],[6.97,1.003,.059,0xf7d185]])azBeam(ovalPt(t,h,r),ovalPt(T,h,r),H,C);
   }
   const [X,Y]=xy(8.8,0);
   disk(X,Y,7.05,7.05,13.55,.88,0xb6ae9e);
   dome(X,Y,7.35,7.35,6.61,0xedece5,a,14.35,40,14);
   for(let j of [-1,1])for(let n=0;n<28;n++){
    const shutter=t=>p(8.8+2.56*j,6.96*cos(t),14.37+6.29*sin(t));
    azBeam(shutter(n*pi/28),shutter((n+1)*pi/28),j<0?.18:.11,0x8c9395);
   }
   withFinish(15,()=>{
    for(let k of [-1,1]){
     for(let j=0;j<6;j++){
      const X=k*(10.87+j*2.64);
      box(X,6,2.64,3.1,.36,.56,0xd0c2ae);
      for(let i=0;i<7;i++)shrub(...xy(X+.83*sin(i),6.7+1.13*cos(i)),.83,1.76,.89,i%2?2:3)
     }
    }
   });
   for(let k of [-1,1])for(let j=0;j<46;j++){
    let u=k*(5.72+26*rnd()),v=-4.82-11.3*rnd(),h=1.26+3.11*rnd();
    shrub(...xy(u,v),.33,h*1.74,h*.72,j%3?3:2);
    if(j%9===0&&Math.abs(u)>18)tree(...xy(u,v-13),.85+rnd()*.42)
   }
   // Garden walk and raised seating terraces beneath the research lounge.
   withFinish(2,()=>box(-.35,43,64,44,.389,0,0x71824a));
   const walk=(points,w,h)=>azWalk(points.map(([u,v])=>xy(u,v)),w,0xd3c9b9,h);
   walk([[-18,-2],[-6,9],[4,19],[7,28],[8,39],[14,46],[30,54]],6.45,.417);
   walk([[-30,31],[3,25],[19,28],[33,37]],5.4,.456);
   walk([[18,58],[22,47],[21,40],[27,32]],4.75,.478);
   for(let j=0;j<4;j++){
    box(-9.8,41-j*2.69,28-1.72*j,2.77,.4,.54+j*.4,0xc7b9a6,0,0xd2c7b5);
    box(-9.8,42.4-j*2.69,28-1.72*j,.12,.84+j*.4,.043,0xf7d185);
   }
   for(let [u,v,s] of [[-18,39,1.27],[-25,33,1.08],[-32,41,1.19],[-33,13,.91],[-36,5,1.39],[33,19,.91],[38,39,1.26]]){
    tree(...xy(u,v),s);
    disk(...xy(u,v),2.6,2.6,.52,.75,0xaf9a81,0,0x576831,22);
    for(let j=0;j<18;j++)shrub(...xy(u+1.54*cos(j),v+1.54*sin(j)),1.24,1.81,1.02,j%2?2:3);
   }
   for(let [u,v,w,d] of [[19,34,8,8],[21,15,13,7],[18,9,17,8],[-14,13,13,7],[-24,17,14,6],[-24,23,11,6],[23,56,15,9],[16,56,8,6],[8,58,10,5],[5,55,9,6],[-11,23,21,4],[17,21,13,5],[-19,52,21,9],[-3,52,19,5],[-12,58,29,7],[30,44,7,8]]){
    const [x,y]=xy(u,v);
    for(let i=0;i<55;i++){
     let t=tau*rnd(),r=Math.sqrt(rnd()),X=u+r*w*.5*cos(t),Y=v+r*d*.5*sin(t),s=.6+rnd()*1.33;
     shrub(...xy(X,Y),.43,s*1.45,s*.75,i%3?0:2);
     if(i%9===0)dome(...xy(X,Y),s,s*.8,s*.31,0x6d753e,t,.42,6,3)
    }
    pocketGarden(x,y,Math.min(w,d),Math.min(w,d),9);
   }
   // Lower path and roof above the arcaded balcony.

   withFinish(3,()=>box(9,68,25,10,.31,3.07,0xbeb7ab));
   for(let i=0;i<8;i++)box(9.8,62.5-i*.62,3.24,.7,.34,2.77-.33*i,0xa39683,0,0xd3c9b9);
   const e=(t,v,z)=>p(11+17*t,62.04+5.7*t+1.18*sin(2.7*t)+v,8.45+z);
   for(let j=-24;j<24;j++){
    let t=j/24,T=(j+1)/24;
    quad(e(t,0,0),e(T,0,0),e(T,19,0),e(t,19,0),0xa48767);
    quad(e(t,0,0),e(T,0,0),e(T,0,.49),e(t,0,.49),cream);
    quad(e(t,0,.49),e(T,0,.49),e(T,19,.49),e(t,19,.49),0xd5d1c7);
    azBeam(e(t,.71,-.03),e(T,.71,-.03),.045,0xf7d185);
   }
   for(let k of [-1,1])box(10+11.18*k,70,.71,9,3.4,5.05,bronze);
  }

  // The western commons opens onto a stepped terrace beneath a continuous folded eave.
  {
   const a=-1.107;
   const p=(u,v,h=0)=>axis(-122,-70,u,v,a,h),xy=(u,v)=>p(u,v).slice(0,2);
   const box=(u,v,w,d,z,h,c,b=0,t=c)=>slab(...xy(u,v),w,d,z,h,c,a+b,t);
   const stonework=0xc9b8a2,linen=0xf0eee0,timber=0x996343,iron=0x4b4441;
   withFinish(3,()=>{
    box(0,20,65,48,.329,0,0xbfb3a2);
    for(let j=0;j<13;j++){
     const v=34-j*.74-4.52*Math.floor(j/4);
     box(-.24*j,(v-8)*.5,62-j*.8,v+8,.36,.22*(j+1),0xb19c85,0,0xdbcbb6);
     box(-.24*j,v,62-j*.8,.18,.52+.22*j,.061,0xf1e7d9);
     if(j%4===3)for(let i=-9;i<10;i++)box(i*2.64,v-2.48,.016,4.9,.59+.22*j,.012,0xa99c8d)
    }
   });
   const pad=3.22;
   // A low opposing stair overlooks the café terrace.
   for(let i=0;i<7;i++){
    box(0,46.76+.31*i,21.4,16.82-.62*i,.28,(i+1)*.22,0xc4bba8,0,0xd4cabc);
   }
   for(let k of [-1,1]){
    box(k*11.53,47.41,1.77,16.2,.32,1.88,0xb5a68d);
    for(let j=0;j<16;j++)shrub(...xy(k*11.53,40+j*.88),2.2,1.71,.88,j%3?3:2);
   }
   // Curtain wall and curved reading-room corner at the right of the flight.
   const shape=(t,z,r=1)=>p(21+9.7*r*cos(t),5+12.8*r*sin(t),z);
   for(let j=0;j<54;j++){
    let t=j*tau/54,T=t+tau/54;
    withFinish(14,()=>quad(shape(t,1.66),shape(T,1.66),shape(T,17),shape(t,17),0x566e7b));
    azBeam(shape(t,1.66,1.01),shape(t,17,1.01),.095,0x32383c);
    for(let z of [3.3,6.77,7.05,10.56,11.16,14.25])azBeam(shape(t,z,1.01),shape(T,z,1.01),.104,iron);
    tri(p(21,5,16.9),shape(t,16.9),shape(T,16.9),linen);
   }
   withFinish(14,()=>box(-5.2,-4,37,9,1.11,6.76,0x486171));
   box(-5.2,-2.85,41,13.76,7.75,.53,linen);
   for(let j=-12;j<=5;j++){
    box(j*1.89,1.12,.091,1.41,3.22,4.82,0x292f35);
    box(j*1.89,1.14,1.86,.69,6.42,.097,0xffc060)
   }
   signage('COMMONS',...p(-9,1.99,6.92),6.95,.76,a,0xfff3c8);
   // The return edge of the copper soffit rises through a half twist.
   const bez=(A,B,C,D,t)=>{
    const q=1-t;
    return A.map((x,i)=>q*q*q*x+3*q*q*t*B[i]+3*q*t*t*C[i]+t*t*t*D[i])
   };
   const outer=[[26,16,22.36],[8,22,15.68],[-28,16,14.52],[-19,13,13]];
   const inner=[[13,9,13.77],[8,10,13.5],[-24,13,13.8],[-14,8,12.21]];
   const ret=[outer[3],[-15,10,7.89],[14,3,9],[12,7,3.29]];
   const rin=[inner[3],[-9,10,10.7],[11,14,7.56],[11.77,11,3.28]];
   for(let k=0;k<2;k++){
    const q=(t,f,h)=>{
     const r=bez(...(k?ret:outer),t),R=bez(...(k?rin:inner),t);
     let [x,y,z]=r.map((v,i)=>v+(R[i]-v)*f);
     return p(x,y,z+.8*sin(f*pi)*cos(t*pi)+h)
    };
    for(let j=0;j<46;j++){
     let t=j/46,T=(j+1)/46;
     for(let i=0;i<9;i++){
      let f=i/9,F=(i+1)/9;
      withFinish(12,()=>quad(q(t,f,0),q(T,f,0),q(T,F,0),q(t,F,0),0xc79c75,j%2?.99:.95));
      quad(q(t,f,.3),q(T,f,.3),q(T,F,.3),q(t,F,.3),0xdedbcd);
     }
     for(let u of [0,1]){
      quad(q(t,u,0),q(T,u,0),q(T,u,.3),q(t,u,.3),linen);
      azBeam(q(t,u,.032),q(T,u,.032),.042,0xf7d185);
     }
     if(j%3===0)azBeam(q(t,0,-.012),q(t,1,-.012),.021,0x705541);
    }
   }
   withFinish(12,()=>{for(let j=-2;j<=2;j++)azBeam(p(-14+j*.32,6,3.19),p(-18+j*.32,11.8,12.56),.29,timber)});
   function cafe(u,v,z,parasol){
    marks.push([...xy(u,v),1.7,1.87,.53]);
    const P=(x,y,h)=>p(u+x,v+y,z+h);
    disk(...xy(u,v),.69,.69,z+.78,.083,0x8d5d3a,0,0xbe916a,18);
    disk(...xy(u,v),.081,.081,z,.78,iron,0,iron,7);
    disk(...xy(u,v),.34,.34,z,.054,iron,0,iron,11);
    if(parasol){
     azBeam(P(0,0,.74),P(0,0,3.46),.055,0x4b3933,7);
     const canopy=(t,r,h)=>P(r*cos(t),r*sin(t),h);
     for(let j=0;j<8;j++){
      let t=tau*j/8,T=t+pi*.25;
      tri(P(0,0,3.52),canopy(t,2.07,2.48),canopy(T,2.07,2.48),j%2?0xe6d6bc:linen);
      azBeam(P(0,0,3.47),canopy(t,2.08,2.44),.037,iron);
      azBeam(P(0,0,2.65),canopy(t,1.3,2.82),.024,iron);
     }
    }
    if(parasol)withFinish(9,()=>{
     for(let j=0;j<9;j++)azBeam(P(.074*cos(j*tau/9),.074*sin(j*tau/9),3.46),P(0,0,3.62),.024,0x4d4237,4);
     for(let H of [.19,.55,.9,1.24,2.28,2.65])disk(...xy(u,v),.064,.064,z+H,.046,0xb89465,0,0x674d3d,9)
    });
    for(let j=0;j<3;j++){
     let b=2.09*j+.58,X=u+cos(b),Y=v+sin(b),L=b+pi*.5;
     const Q=(x,y,h)=>axis(...xy(X,Y),x,y,a+L,z+h);
     for(let x of [-.22,.22])for(let y of [-.21,.21])azBeam(Q(x,y,0),Q(x,y,y<0?.94:.45),.029,iron);
     box(X,Y,.54,.47,z+.42,.07,timber,L);
     for(let h of [.69,.83,.97])azBeam(Q(-.25,-.21,h),Q(.25,-.21,h),.061,timber);
     disk(...xy(u+.34*cos(b),v+.34*sin(b)),.085,.085,z+.87,.18,0xe1e0d4,0,0x41362f,9);

    }
   }
   for(let [u,v,z,b] of [[2.2,28.8,1.24,1],[-8,21.9,2.12,1],[.15,21.8,2.12,0],[-16,14.33,3,1],[4.71,14.44,3,0],[-9,14.44,3,0]])cafe(u,v,z,b);

   for(let [u,v,z] of [[-14.7,27.62,1.24],[-10.98,33.21,.58],[-7.38,34,.58],[15.2,29.13,1.24],[-21,14,3]]){
    box(u,v,4.46,1.43,z,.44,stonework);
    for(let i=0;i<24;i++)shrub(...xy(u+4.21*rnd()-2.1,v-.51+1.1*rnd()),z+.44,.91,.43+.46*rnd(),i%3?2:0)
   }
   for(let j=0;j<15;j++)tree(...xy(-25-6*rnd(),9+j*2.41),.72+1.17*rnd());
  }

  for(let k of [-1,1])for(let j=0;j<13;j++)lampPool(...xc(k*(12+4.51*j),10+7.96*sin(j*.19)),4.44,.64);



  // Southfield. Three oblique aerials share these landmarks. The proposed
  // lanes and precincts meet the existing airport and highway farther out.
  const navy=0x122849,amber=0xffba43,ice=0xc9d9e3,asphalt=0x636669,ash=0x938c84;
  const meadow=0x78934c,paint=0xf5f0dc;
  const lerp=(a,b,f)=>a+(b-a)*f;
  const blend=(a,b,f)=>a.map((v,j)=>lerp(v,b[j],f));
  const side=[-1,1],solid=(f,c)=>withFinish(f,c);
  // A three-metre grid reserves room for paths, planted fairways and
  // structures before generating irregular groves along their boundaries.
  const space=new Uint8Array(1024*1024);
  const ix=x=>Math.round(x/3)+512;
  function clear(x,y,r){
   const a=ix(x),b=ix(y),d=Math.ceil(r/3);
   if(a+d<1||b+d<1||a-d>1022||b-d>1022)return;
   for(let j=Math.max(-d,1-b);j<=Math.min(d,1022-b);j++){
    const s=Math.round(Math.sqrt(d*d-j*j));
    if(a+s<0||a-s>1023)continue;
    space.fill(1,(b+j)*1024+Math.max(0,a-s),(b+j)*1024+Math.min(1023,a+s)+1);
   }
  }
  function reserve(x,y,w,d,a=0){
   const m=Math.max(w,d),s=Math.min(w,d),n=Math.ceil(m/Math.max(6,s*.49));
   for(let j=0;j<=n;j++){
    const u=(j/n-.5)*(m-s*.36);
    clear(...axis(x,y,w>=d?u:0,w<d?u:0,a).slice(0,2),s*.53+3);
   }
  }
  function frame(x,y,a=0){
   const P=(u,v,h)=>axis(x,y,u,v,a,h);
   const xy=(u,v)=>P(u,v,0).slice(0,2);
   const box=(u,v,w,d,z,h,c,t=c,b=0)=>slab(...xy(u,v),w,d,z,h,c,a+b,t);
   const sheet=(u,v,w,d,c,z,b=0)=>flat(...xy(u,v),w,d,c,a+b,z);
   const beam=(p,q,r,c,n=4)=>azBeam(P(...p),P(...q),r,c,n);
   return {P,xy,box,sheet,beam};
  }
  // Cubic alignments with a continuously varying normal. Adjacent road,
  // kerb, stream-bank and meadow strips share the same sample stations.
  function path(pts,steps=5){
   const samples=[pts[0]];
   for(let i=0;i<pts.length-1;i++){
    const A=pts[i-1]||pts[i],B=pts[i],C=pts[i+1],D=pts[i+2]||C;
    for(let j=1;j<=steps;j++){
     const t=j/steps;
     samples.push(B.map((b,k)=>b+.5*t*(C[k]-A[k]+t*(2*A[k]-5*b+4*C[k]-D[k]+t*(3*(b-C[k])+D[k]-A[k])))));
    }
   }
   let len=0;
   return samples.map(([x,y],i)=>{
    const p=samples[i-1]||samples[i],q=samples[i+1]||samples[i];
    const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
    len+=Math.hypot(x-p[0],y-p[1]);
    return {x,y,a,len,point:(d,h)=>[x-d*sin(a),y+d*cos(a),h]};
   });
  }
  function strip(line,L,R,z,c){
   const val=(v,i)=>typeof v==='function'?v(i/(line.length-1),line[i],i):v;
   let A,B;
   for(let i=0;i<line.length;i++){
    const u=line[i],h=val(z,i),a=u.point(val(L,i),h),b=u.point(val(R,i),h);
    if(i)quad(A,B,b,a,val(c,i));
    A=a;B=b;
   }
  }
  function exclude(line,width){
   for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],n=Math.ceil((b.len-a.len)/Math.max(width*.8,5));
    for(let k=0;k<n;k++)clear(lerp(a.x,b.x,k/n),lerp(a.y,b.y,k/n),width+3);
   }
  }
  function walk(pts,w=4.2,z=.46,c=0xd5c7b3,steps=4){
   const line=path(pts,steps);
   solid(3,()=>strip(line,-w/2,w/2,z,c));exclude(line,w*.47);
   return line;
  }
  function drive(pts,w=9,z=.298,painted=true,c=asphalt,steps=5){
   const line=path(pts,steps),r=w/2;
   solid(4,()=>strip(line,-r,r,z,c));
   solid(9,()=>{
    for(const k of side)strip(line,k*(r-.19),k*(r+.28),z+.02,0xb5b3a8);
    if(painted)strip(line,-.077,.077,z+.03,0xe6c581);
   });
   exclude(line,r+.94);return line;
  }
  function creekBed(pts,w=12){
   const line=path(pts),r=t=>w*(.46+.1*sin(t*18)+.05*sin(t*51));
   solid(2,()=>strip(line,t=>-r(t)-4,t=>r(t)+4,.13,0x638347));
   solid(6,()=>strip(line,t=>-r(t)-1.32,t=>r(t)+1.32,.152,0x9e9174));
   solid(5,()=>strip(line,t=>-r(t),r,.185,0x365b65));
   exclude(line,w*.36);
  }
  function pool(x,y,w,d,a){
   const {P}=frame(x,y,a);
   const edge=(t,r,z)=>{
    const k=r*(1+.155*cos(t*3)+.048*sin(t*6));
    return P(k*w*cos(t),k*d*sin(t),z)
   };
   for(let j=0;j<48;j++){
    const t=tau*j/48,T=tau*(j+1)/48;
    solid(6,()=>quad(edge(t,1,.176),edge(T,1,.176),edge(T,1.14,.204),edge(t,1.14,.204),0xb7aa86));
    solid(5,()=>tri([x,y,.185],edge(t,1.004,.185),edge(T,1.004,.185),0x315965));
   }
   reserve(x,y,w*2,d*2,a);
  }
  // Compact cars used on the distant aprons and street network.
  function auto(x,y,a,z=.27,s=1){
   const c=[0xc4c8c9,0x414a50,0xb9c2c9,0x742e25,0xe5e4dd,0x777e83,0x344856][Math.floor(rnd()*7)];
   const p=(u,v,h)=>axis(x,y,u*s,v*s,a,z+s*h);
   const lower=rect(x,y,4.52*s,1.88*s,a,z+.17*s),mid=rect(x,y,4.52*s,1.88*s,a,z+.85*s),high=rect(x,y,2.32*s,1.62*s,a,z+1.46*s);
   solid(9,()=>{connect(lower,mid,c);connect(mid,high,0x273343);quad(...high,c)});
   if(s>.97)solid(11,()=>quad(p(2.27,-.78,.57),p(2.27,.78,.57),p(2.27,.78,.72),p(2.27,-.78,.72),paint));
  }
  function lot(x,y,w,d,a=0,density=.62){
   const {P,xy,sheet}=frame(x,y,a);
   reserve(x,y,w,d,a);
   solid(4,()=>sheet(0,0,w,d,0x55575d,.264));
   const n=Math.max(1,Math.floor(d/14));
   for(let i=0;i<n;i++){
    const y=(i+.5)*d/n-d*.5;
    sheet(0,y+3.2,w-5,.18,paint,.29);
    for(let j=-w*.5+5;j<w*.5-5;j+=3.74){
     sheet(j,y,.12,6.4,0xd3d3c9,.293);
     if(rnd()<density)auto(...xy(j+1.88,y+.3),a+pi/2,.29,.95);
    }
   }
  }
  clear(0,0,224);
  for(const [x,y,r] of [[277,-103,85],[-221,-201,85],[143,-221,39],[-283,14,79],[dx,dy,90]])clear(x,y,r);

  // Athletics district. The stadium has its own seating sections,
  // score ribbon, upper club level and floodlighting, plus an adjacent
  // practice ground, baseball diamond and two smaller hard courts.
  {
   const X=-335,Y=-348,a=.972,{P,xy,box,sheet,beam}=frame(X,Y,a);
   const edge=(t,r,d,z)=>P(r*cos(t),d*sin(t),z);
   const rim=(t,r,z)=>edge(t,35+r*41,60+r*45,z);
   const bowl=(t,T,A,B,c)=>quad(rim(t,...A),rim(T,...A),rim(T,...B),rim(t,...B),c);
   clear(X,Y,111);
   disk(X,Y,88,117,.208,0,0xb3ae9d,a,0xb3ae9d,76);
   // The griffin is a painted emblem, repeated on the score ribbons.
   // The four display aircraft echo the stadium illustration at dusk.
   function crest(project){
    let layer=0;
    const face=(color,...pts)=>{
     const z=++layer*.0025;
     const q=pts.map(([u,v])=>project(u,v,z));
     for(let i=2;i<q.length;i++)tri(q[0],q[i-1],q[i],color);
    };
    const edge=(c,a,b,r)=>{
     const d=Math.hypot(b[1]-a[1],b[0]-a[0]),u=r*(b[1]-a[1])/d,v=-r*(b[0]-a[0])/d;
     face(c,[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]);
    };
    solid(9,()=>{
     // Hooked beak, brow and swept ear feathers.
     face(amber,[-.69,.35],[-.94,.34],[-1.04,.16],[-.73,.19]);
     face(amber,[-1.04,.16],[-.945,.06],[-.953,.21]);
     face(white,[-.88,.38],[-.71,.56],[-.38,.54],[-.16,.32],[-.14,.11],[-.65,.07]);
     face(white,[-.68,.51],[-.38,.57],[-.23,.78],[-.56,.61]);
     face(navy,[-.86,.4],[-.56,.34],[-.38,.44],[-.62,.41]);
     face(amber,[-.76,.4],[-.64,.33],[-.58,.4]);
     face(navy,[-.69,.225],[-.59,.093],[-.51,.146]);
     face(white,[-.69,.231],[-.626,-.109],[-.399,-.228],[-.31,.163]);
     face(white,[-.58,.14],[-.37,-.14],[-.17,-.029]);
     // Body and long hindquarters.
     face(white,[-.4,.134],[.473,.19],[.57,-.187],[.146,-.358],[-.427,-.29],[-.6,-.127]);
     face(0x455e7e,[-.412,.087],[.397,.11],[.472,-.153],[.091,-.302],[-.186,-.209]);
     for(const k of [-1,1]){
      const h=k*.36;
      face(white,[h-.118,-.17],[h+.143,-.15],[h+.18,-.463],[h-.108,-.484]);
      face(white,[h-.08,-.42],[h+.16,-.387],[h+.102,-.611],[h-.159,-.592]);
      face(amber,[h-.159,-.548],[h+.125,-.569],[h+.128,-.673],[h-.242,-.667]);
      face(navy,[h-.029,-.26],[h+.095,-.224],[h+.101,-.472]);
     }
     face(white,[-.578,-.079],[-.47,-.175],[-.82,-.382],[-.875,-.281]);
     face(amber,[-.875,-.281],[-.82,-.382],[-1.06,-.41],[-.997,-.293]);
     // Tail curled up at the tip.
     const tail=[[.32,.117],[.563,.154],[.697,-.04],[.85,-.115],[.951,.006],[.922,.171]];
     for(let j=1;j<tail.length;j++)edge(white,tail[j-1],tail[j],.032);
     face(amber,[.922,.171],[.866,.29],[.947,.375],[1,.249]);
     for(let i=0;i<5;i++){
      const x=.82-.102*i,y=.68-.143*i;
      face(navy,[-.436,.128],[-.22,.424-i*.058],[x+.068,y+.108],[x-.153,y-.09]);
      face(amber,[-.369,.194],[-.24,.405-i*.062],[x+.017,y+.058],[x-.143,y-.044]);
      face(white,[-.284,.221],[-.127,.379-i*.065],[x-.029,y+.026],[x-.193,y-.034]);
     }
     face(white,[-.44,.11],[-.33,.43],[-.09,.236],[-.001,.119],[-.16,-.016]);
    });
   }
   const n=88;
   for(let i=0;i<n;i++){
    const t=tau*i/n,T=tau*(i+1)/n;
    const ring=(d,h,D,H,c)=>bowl(t,T,[d,h],[D,H],c);
    solid(14,()=>ring(.96,.28,1,22,0x537084));
    ring(.89,.235,0,.24,0x738547);
    ring(-.023,.25,0,2.07,navy);
    solid(9,()=>{
     // Tier treads with separate fascias. The stairs are narrow enough
     // to read as a gap between adjacent seating sections.
     for(let j=0;j<28;j++){
      const lo=.84*j/28,z=2.08+j*.534;
      const c=j===14?0xa9a5a0:j%2?0x314e77:0x425571;
      ring(lo,z,lo,z+.534,c);
      ring(lo,z+.534,lo+.03,z+.534,j===14?0x98999b:0x25334f);
     }
     if(i%4===0){
      const b=t+.021;
      quad(rim(t,0,2.646),rim(b,0,2.646),rim(b,.84,17.603),rim(t,.84,17.603),0xa09c93);
     }
     ring(.834,16.93,.848,17.22,0xddd4bd);
     ring(.848,16.93,.858,21.76,i%11===0?0xe3ab51:0x102648);
     ring(.853,21.77,.933,21.88,0xb6b4aa);
     ring(.933,21.82,.94,24.83,0x33404b);
     ring(.935,24.78,.924,25.12,0xcfc7b9);
    });
    solid(11,()=>{
     ring(.841,16.99,.851,17.19,0xffc060);
     ring(.853,21.53,.853,21.78,0xffc060);
    });
    solid(7,()=>{
     ring(.789,25.31,1.05,24.32,alloy);
     ring(.789,25.31,.79,24.54,metal);
     ring(.79,24.54,.991,22.69,0xbebeb2);
     ring(1.05,24.32,1.048,22.68,0xdbdbd4);
     ring(1.048,22.68,.993,21.98,0x9ea4a6);
    });
    const q=rim(t,1,0);
    slab(q[0],q[1],2.14,1.3,.21,22.44,alloy,t+a);
    if(i%3===0){
     const [x,y]=rim(t,.916,0),b=a+t+pi/2;
     slab(x,y,.35,.63,24.49,3.28,0x424950,b);
     slab(x,y,7.68,.41,26.72,1.27,0x393b42,b);
     solid(10,()=>slab(x,y,7.52,.482,26.86,1.026,ice,b));
     for(const j of [-2,-1,0,1,2])slab(x-j*1.3*sin(a+t),y+j*1.3*cos(a+t),.095,.52,26.74,1.24,0x44484d,b);
    }
   }
   for(const k of side){
    const ang=a+k*pi/2;
    for(const [j,s,w] of [[0,'USSA    14   /   2ND & 11     12:03      Q2     BALL ON 50    /   7    USAF',50],[-1],[1]]){
     const t=(k>0?0:pi)-k*j*.365;
     const u=Math.atan2(70*sin(t),98*cos(t))+a+pi/2;
     const center=rim(t,j?.813:.785,19.36);
     solid(9,()=>slab(center[0],center[1],j?14.6:w+.87,.23,17.2,4.35,navy,u));
     if(!j)signage(s,center[0]-.146*sin(u),center[1]+.146*cos(u),center[2],w,2.64,u,paint);
     if(j){
      const {P}=frame(center[0],center[1],u);
      crest((x,y,z)=>P(2.53*x,.187+z,19.36+2.41*y));
      for(const d of side)for(const v of [3,4.64]){
       quad(P(d*v,.164,17.29),P(d*(v+.91),.164,17.29),P(d*(v+2.4),.164,21.49),P(d*(v+1.49),.164,21.49),v===3?amber:paint);
      }
     }
    }
    for(const s of side){
     const q=rim((k>0?0:pi)+s*.69,.132,0);
     solid(9,()=>slab(q[0],q[1],5.42,4.57,.27,5.72,0x202532,ang,0x9fa8b4));
    }
   }
   solid(2,()=>{
    sheet(0,0,59,116,0x537738,.32);
    for(let j=-5;j<=5;j++)sheet(0,j*9.144,49,4.572,0x698645,.346);
   });
   for(const k of side){
    solid(9,()=>sheet(0,k*50.29,49,8.95,navy,.361));
    sheet(k*24.61,0,.47,110.5,paint,.384);
    sheet(0,k*54.89,49.7,.49,paint,.384);
    for(const j of [-1,1]){
     const q=P(j*2.84,k*54.91,3.45);
     azBeam(q,P(j*2.84,k*54.91,12.45),.105,0xf2c33d);
    }
    beam([-2.84,k*54.91,3.45],[2.84,k*54.91,3.45],.124,0xeabb33);
    beam([0,k*55.88,.31],[0,k*55.88,2.54],.16,0xeaba36);
    beam([0,k*55.88,2.54],[0,k*54.91,3.45],.16,0xeaba36);
   }
   for(let j=-50;j<=50;j++){
    const y=j*.9144;
    if(j%5===0)sheet(0,y,49,.143,paint,.39);
    else for(let k of side)for(const u of [2.74,23.43])sheet(k*u,y,.73,.105,paint,.392);
   }
   for(const k of side)for(let i=-2;i<=2;i++){
    const [x,y]=xy(k*19,i*19);
    lampPool(x,y,22,.223);
   }
   // Yard-line numerals painted on the playing surface.
   const segments=[[0,-1,.95,.174],[.5,-.5,.17,.94],[.5,.5,.17,.94],[0,1,.95,.174],[-.5,.5,.17,.94],[-.5,-.5,.17,.94],[0,0,.95,.174]];
   solid(9,()=>{
    for(const k of side)for(let j=-4;j<=4;j++)for(const d of [-1,1]){
     const pattern=d<0?['012345','12','01643','01623','5612','05623'][5-Math.abs(j)]:'012345';
     for(const s of pattern){
      const [u,v,w,h]=segments[+s];
      sheet(k*(16.34+v),9.144*j-k*(u+.733*d),h,w,paint,.408);
     }
    }
    const glyphs=['10001/10001/10001/10001/01110','01111/10000/01110/00001/11110','01111/10000/01110/00001/11110','01110/10001/11111/10001/10001'];
    for(const k of side)glyphs.forEach((glyph,i)=>glyph.split('/').forEach((row,j)=>{
     for(let m=0;m<row.length;m++)if(row[m]==='1')sheet(k*((i-1.5)*7.39+(m-2)*1.216),k*(50.25+(j-2)*1.13),1.22,1.14,paint,.401);
    }));
   });
   // Paint the midfield crest over a circular navy shield.
   for(const [r,c,h] of [[5.22,white,.421],[5.04,amber,.423],[4.9,navy,.428]])disk(X,Y,r,r,h,0,c,0,c,42);
   crest((u,v,h)=>P(-4.65*v,-4.41*u,.436+h));
   for(const [longitudinal,lateral,dz] of [[0,0,0],[-15,-17,2],[-15,17,2],[-31,0,-1]]){
    const {P:p}=frame(...xy(-190+lateral,-101+longitudinal),a+pi/2);
    const at=(u,v,z)=>p(u,v,128+dz+z+.034*u);
    let last;
    for(const [u,r,c] of [[-7,.26,navy],[-5.9,.73,navy],[-1,.91,ice],[3.4,.82,white],[5.7,.48,white],[7.1,.08,amber]]){
     const q=Array.from({length:8},(_,i)=>at(u,r*cos(i*pi/4),r*sin(i*pi/4)));
     if(last)connect(last,q,c);
     last=q;
    }
    for(const k of side){
     quad(at(1.75,0,0),at(-1.76,k*5.71,.21),at(-3.23,k*5.41,.19),at(-2.6,0,-.12),white);
     quad(at(-3.31,0,.12),at(-5.88,k*2.69,.23),at(-6.96,k*2.69,.19),at(-6.91,0,.03),navy);
     quad(at(1.75,0,-.22),at(-1.77,k*5.71,.152),at(-2.61,k*5.57,.146),at(.1,0,-.34),navy);
    }
    quad(at(-2.9,0,.42),at(-5.31,0,3.78),at(-6.19,0,3.78),at(-6.43,0,.56),navy);
    solid(10,()=>azBeam(at(-7,0,.03),at(-51,0,-.3),.28,0xe5e9ea,3));
    solid(17,()=>azBeam(at(-41,0,-.23),at(-100,0,-.87),.71,white,3));
   }
   // Path joining the stadium to the smaller oval indoor sports complex.
   walk([[-324,-336],[-294,-287],[-246,-218]],28,.25,stone);
   for(let i=0;i<3;i++){
    const {box}=frame(-300+i*11,-268+i*9,-.65);
    box(0,0,11,17,.27,5.1,glass);box(0,0,13,18,5.4,.83,alloy);
   }
   const track=drive([[-317,-67],[-351,-124],[-299,-213],[-273,-277],[-222,-302],[-127,-305],[-72,-250],[-62,-217]],10,.34);
   for(let j=5;j<track.length-2;j++){
    const p=track[j];
    for(let k of side)if(j%3!==0||k<0)auto(...p.point(8.9*k,.351).slice(0,2),p.a+pi/2,.348,.89);
   }
   lot(-182,-276,94,33,-.146,.85);
   lot(-256,-85,49,27,.229,.74);
   lot(-292,-106,69,30,.459,.72);
  }
  {
   const X=-496,Y=-283,a=.51,{P,xy,sheet,box}=frame(X,Y,a);
   clear(X,Y,93);
   const base=P(0,55,.27),edge=(t,r,h)=>P(r*sin(t),55-r*cos(t),h);
   for(let j=-22;j<22;j++){
    const t=j*pi/88,b=(j+1)*pi/88;
    solid(2,()=>tri(base,edge(t,113,.27),edge(b,113,.27),j%2?0x87a351:0x7c9b4a));
    solid(6,()=>{
     quad(edge(t,106,.285),edge(b,106,.285),edge(b,113,.285),edge(t,113,.285),0xc7956c);
     tri(P(0,55,.31),edge(t,44,.31),edge(b,44,.31),0xb7855d);
    });
    quad(edge(t,113,.268),edge(b,113,.268),edge(b,113,3.47),edge(t,113,3.47),0x304f3e);
   }
   sheet(0,36.6,21.49,21.49,0x7c9b4b,.334,pi/4);
   disk(...xy(0,36.5),3.4,3.4,.348,0,0xc69872,0,0xc69872,14);
   for(let k of side){
    const [x,y]=xy(k*39.8,15.1);
    flat(x,y,.255,112,paint,a+k*pi/4,.373);
    const q=xy(k*31,40);
    slab(...q,5.22,18,.31,3.01,slate,a+k*.69,alloy);
    for(let s of [0,1])sheet(k*18.5*s,36.5+(s?0:18.5*k),1.25,1.25,white,.389,pi/4);
    azBeam(edge(k*pi/4,113,.3),edge(k*pi/4,113,16),.24,0xf4ba44);
   }
   field(-411,-210,.955,.672);clear(-411,-210,52);
   const q=frame(-369,-167,.918);
   reserve(-369,-167,47,43,.918);
   q.sheet(0,0,47,43,0x7e965b,.26);
   for(let k of side){
    q.sheet(k*10,0,15.3,34.7,0x48786b,.31);
    q.sheet(k*10,0,11.8,27.1,paint,.345);
    for(let i of side)q.sheet(k*10,6.81*i,11.45,13.23,0x587b75,.366);
    q.box(k*10,0,13.3,.084,.36,1.05,0xafb0a0);
   }
   walk([[-533,-216],[-471,-191],[-399,-156],[-339,-134],[-287,-165]],4.1,.392);
  }

  // Rover proving grounds. The tessellated glazing exposes the physical
  // soil bed, pressure modules and turning trails below the silver lattice.
  {
   clear(dx,dy,91);
   disk(dx,dy,rr+8,rr+8,.143,3.23,0x998f81,0,0xc9bdaf,64);
   solid(6,()=>disk(dx,dy,rr+.17,rr+.17,3.4,0,0xbd764f,0,0xbe7b57,64));
   const m=42,h=12;
   const geo=(i,j)=>{
    const a=(i+.5*(j%2))*tau/m,b=j*pi/(2*h);
    return [dx+rr*cos(a)*cos(b),dy+rr*sin(a)*cos(b),3.4+55*sin(b)];
   };
   for(let j=0;j<h;j++)for(let i=0;i<m;i++){
    const A=geo(i,j),B=geo(i+1,j),C=geo(i+j%2,j+1),D=geo(i+j%2-1,j+1);
    const silver=j>h-4||sin(i*tau/m-.67)<-.52;
    const glassColor=silver?0x9ab4c3:0x6e8193;
    solid(silver&&j>4&&(j>=10||i%4===0)?13:17,()=>{
     tri(A,B,C,glassColor);tri(A,C,D,glassColor)
    });
    solid(7,()=>{
     azBeam(A,C,.41,alloy,3);azBeam(A,D,.41,metal,3);azBeam(A,B,.42,alloy,3);
    });
   }
   arc(dx,dy,80,1.2,3.5,.58,0x93d4fc);
   arc(dx,dy,84,.34,3.39,.69,0xadc5c9);
   for(let j=0;j<48;j++){
    const t=tau*j/48;
    slab(dx+81*cos(t),dy+81*sin(t),3,.54,1,3.8,0xb7c3cd,t);
   }
   solid(6,()=>{
    for(let i=0;i<19;i++){
     const t=i*2.398,r=26+39*rnd(),R=4.1+7.8*rnd();
     dome(dx+r*cos(t),dy+r*sin(t),R,R*.61,.35*R,0xaa6843,t,3.35,8,2);
    }
    for(let i=0;i<158;i++){
     const t=rnd()*tau,r=75*Math.sqrt(rnd()),s=.44+2.35*rnd();
     dome(dx+r*cos(t),dy+r*sin(t),s,s*.82,s*.8,i%2?0x764025:0x944b2c,rnd(),3.41,6,1);
    }
    for(const r of [24,25.4,41,42.4])arc(dx,dy,r,.8,3.444,0,0xe5ae83,0,tau,0xdfa675);
   });
   for(const [x,y,r] of [[-25,-21,8],[31,-18,6],[-19,43,6]]){
    const {P,xy,box}=frame(dx+x,dy+y,.51);
    disk(dx+x,dy+y,r,r,3.4,3.74,metal,0,alloy,14);
    dome(dx+x,dy+y,r,r,r*.47,0xf7f5e7,.51,7.14,14,3);
    arc(dx+x,dy+y,r,.53,5.5,1.18,slate);
    box(r+1,0,3.88,3.01,3.41,2.9,slate,alloy);
    for(let i=0;i<4;i++){
     const a=i*pi/2,s=xy(1.05*r*cos(a),1.05*r*sin(a));
     slab(...s,.45,.45,3.45,3.84,metal);
    }
   }
   for(const [u,v,a] of [[9,5,.61],[-38,8,-.69],[28,33,.42]]){
    const {P,xy,box,beam}=frame(dx+u,dy+v,a);
    box(0,0,6.61,3.11,4.3,1.74,0xbfc5bd,white);
    box(-.26,0,5.9,2.99,6.07,.28,0x374b5c);
    box(1.91,0,.38,.38,5.88,2.64,alloy);
    box(1.91,0,.82,1.91,8.14,.73,slate);
    solid(9,()=>{
     box(.29,0,5.38,2.96,6.349,.21,0x223247);
     for(let i=-2;i<=2;i++)box(.2+i,0,.072,3,6.558,.028,rail);
     for(let k of side){
      box(-.26,1.551*k,6.11,.16,5.49,.38,0xd3a355);
      for(let j=-2;j<=2;j++){
       box(-.17+j*1.07,1.59*k,.98,.18,4.82,.51,0xb3ad9d);
       box(-.17+j*1.07,1.69*k,.32,.035,4.99,.17,slate);
      }
      for(let i of [-1,0,1]){
       const u=i*2.39;
       beam([u-1.03,1.54*k,5.32],[u,2*k,4.35],.096,metal);
       beam([u+1.03,1.54*k,5.32],[u,2*k,4.35],.096,metal);
       const wheel=(b,r,t)=>P(u+r*cos(t),k*b,4.39+r*sin(t));
       for(let j=0;j<16;j++){
        const t=tau*j/16,T=tau*(j+1)/16;
        const tire=(b,r,B,R,c)=>quad(wheel(b,r,t),wheel(b,r,T),wheel(B,R,T),wheel(B,R,t),c);
        tire(1.63,.95,2.26,.95,j%2?0x2c2e32:0x444245);
        tire(2.26,.95,2.33,.86,0x2b2525);
        tire(2.33,.86,2.33,.64,0x37383a);
        tire(2.33,.64,2.28,.55,0xc3c6be);
        tire(2.28,.55,2.28,.2,j%2?0x645f55:0xc3bdaf);
        tire(2.28,.21,2.37,0,0xffda74);
        tire(1.63,.95,1.63,0,0x343232);
       }
      }
      beam([2.31,k*.61,8.52],[2.44,k*.61,8.52],.294,metal,12);
      beam([2.44,k*.61,8.52],[2.47,k*.61,8.52],.221,0x132334,12);
      box(2.48,k*.61,.06,.318,8.36,.319,slate);
     }
     box(3.32,0,.21,2.61,5.19,.53,0x484149);
     for(let k of side)box(3.46,k*1,.11,.39,5.25,.31,0xf4dfb2);
    });
    signage('USSA',...P(.3,1.65,5.697),1.42,.228,a,navy);

   }
   const b=-.96,base=frame(dx+46,dy-65,b);
   base.box(0,0,20,19,.26,8.2,glass);
   base.box(0,0,22,21,8.45,.9,alloy);
   signage('PROVING GROUNDS',...base.P(10.1,0,6.62),14,1.39,b-pi/2,white);
   walk([[-129,183],[-162,156],[-228,151],[-264,171]],5.4,.427);
   // Public observing terrace around the exterior telescope.
   const ox=143,oy=-221;
   disk(ox,oy,42,42,.253,.36,stone);
   for(let j=0;j<36;j++){
    const a=tau*j/36,T=tau*(j+1)/36;
    const edge=(t,r,z)=>[ox+r*cos(t),oy+r*sin(t),z];
    solid(14,()=>quad(edge(a,33.11,.76),edge(T,33.11,.76),edge(T,33.11,4.84),edge(a,33.11,4.84),blue));
    azBeam(edge(a,33.27,.73),edge(a,33.27,5.02),.36,metal);
    if(j%9!==0)azBeam(edge(a,41,1.56),edge(T,41,1.56),.117,rail);
    azBeam(edge(a,41,.57),edge(a,41,1.58),.101,steel);
   }
   for(const r of [35,39])arc(ox,oy,r,.29,.633,0,0x93908a);
   walk([[171,-202],[204,-158],[228,-126]],6,.46);
   walk([[138,-185],[120,-165],[99,-146]],7.5,.461);
  }

  // South gate and woodland lawn. The white arches meet above a recessed
  // curtain wall. The path continues under the ring to the chapel plaza.
  {
   const a=1.23,gate=frame(0,0,a),p=(u,v,z)=>gate.P(v,-u,z);
   const railPoint=(t,s,n)=>p(40*t,208+s+2.8*t*t,8.07+n+8.63*(1-Math.abs(t))**1.21);
   solid(7,()=>{
    for(let j=-26;j<26;j++){
     const t=j/26,T=(j+1)/26;
     quad(railPoint(t,0,0),railPoint(T,0,0),railPoint(T,0,1.24),railPoint(t,0,1.24),alloy);
     quad(railPoint(t,-7,0),railPoint(T,-7,0),railPoint(T,.05,.55),railPoint(t,.05,.55),metal);
     const q=(u,z)=>p(40*u,208+2.8*u*u,z);
     quad(q(t,7.37),q(T,7.37),q(T,8.04),q(t,8.04),alloy);
     azBeam(q(t,7.6),q(T,7.6),.113,0xf7d185);
     solid(17,()=>quad(q(t,8.04),q(T,8.04),railPoint(T,0,0),railPoint(t,0,0),0x658598));
     if(j%3===0)azBeam(q(t,8.04),railPoint(t,0,0),.142,metal);
     azBeam(q(t,7.4),p(40*t,187,7.6),.18,0x927e6e);
    }
   });
   solid(2,()=>disk(...gate.xy(260,0),85,105,.165,0,0x95a354,a,0x95a354,42));
   const promenade=walk([[101,333],[94,309],[87,278],[83,261],[68,226],[60,179],[46,133],[30,93],[9,44]],7.35,.477,0xe1d7c0);
   for(let i=1;i<promenade.length;i++)for(let k of side){
    const q=promenade[i].point(k*4.68,.45);
    if(q[1]<142||q[1]>308||i%2)continue;
    bollard(q[0],q[1],.78);lampPool(q[0],q[1],2.52,.64);
   }
   for(let [x,y,s] of [[67,298,1.51],[114,287,1.65],[133,248,1.47],[25,283,1.5],[59,266,1.4],[137,226,1.53],[-4,271,1.34],[7,297,1.25]])tree(x,y,s);
   walk([[-109,235],[-64,259],[39,244],[84,252],[183,229],[221,194]],3.7,.388);
   walk([[-36,138],[-65,121],[-77,79],[-65,39],[-41,-5]],3.9,.411);
   // Broad ceremonial terraces between the west event plaza and chapel.
   for(let j=0;j<9;j++){
    const r=119+3.51*j;
    arc(0,0,r,3.77,.292,.37+j*.32,0xb6aa99,3.94,4.817,0xe2d8c7);
    if(j%2===0)arc(0,0,r-1.76,.199,.648+j*.32,.034,0xffc060,3.94,4.817);
   }
   for(const [x,y,d] of [[-41,53,24],[-84,68,36],[-26,95,21],[-113,20,17],[34,-103,17]]){
    for(let i=0;i<20;i++){
     const t=rnd()*tau,R=Math.sqrt(rnd())*d,X=x+R*cos(t),Y=y+R*sin(t);
     if(Math.hypot(X,Y)<144&&Math.hypot(X+12,Y+28)>65&&Math.abs(X+.89*Y+40)>5)tree(X,Y,.85+rnd());
    }
   }
   for(const [x,y] of [[-221,-201],[277,-103]]){
    const q=frame(x,y,x<0?.89:2.83);
    disk(x,y,37,37,.306,0,meadow,0,meadow,32);
    arc(x,y,34,2.2,.331,0,stone);
    arc(x,y,74,.51,.384,.117,0xffc060);
    for(let j=0;j<8;j++){
     const t=j*tau/8;
     const [u,v]=q.xy(77*cos(t),77*sin(t));
     if(j%2===0)bollard(u,v,1.26);
    }
   }
  }
  // Exterior of the walkable Innovation Hub. The recessed glass, ring
  // light and lunar exhibit occupy a garden on the tram approach.
  {
   const [x,y]=xc(-49,83),a=travel+.23;
   const {P,xy,box}=frame(x,y,a);
   for(let i=trees.length-1;i>=0;i--)if(Math.hypot(trees[i][0]-x,trees[i][1]-y)<14)trees.splice(i,1);
   disk(x,y,15,15,.351,0,stone,a,stone,40);
   const p=(q,u,h)=>P(6.55*u*cos(q),7.17*u*sin(q),h+.38);
   for(let i=0;i<36;i++){
    const t=i*tau/36,T=(i+1)*tau/36;
    const e=k=>.02+Math.max(0,4.05*sin(k));
    for(let j=0;j<6;j++){
     const shell=(q,j)=>p(q,cos(j*pi/12),e(q)+(6.4-e(q))*sin(j*pi/12));
     solid(7,()=>quad(shell(t,j),shell(T,j),shell(T,j+1),shell(t,j+1),j%2?metal:alloy));
    }
    azBeam(p(t,1,e(t)),p(T,1,e(T)),.072,0xf7d185);
    if(sin(t)>.02)azBeam(p(t,.955,0),p(t,.955,e(t)),.047,slate);
   }
   // The front glazing reveals a ring luminaire, demonstration bench
   // and rover display. The detailed room has a separate walkable view.
   solid(17,()=>{
    for(let i=0;i<18;i++){
     const t=i*pi/18,T=(i+1)*pi/18;
     quad(p(t,.949,.02),p(T,.949,.02),p(T,.949,4.05*sin(T)+.08),p(t,.949,4.05*sin(t)+.08),blue);
    }
   });
   disk(x,y,6.54,7.14,.38,.065,0xa9957c,a,0xab9d8e,36);
   box(0,-1.87,9.18,.231,.418,3.84,navy,slate);
   box(0,-1.31,8.68,1.01,.437,.97,slate,metal);
   signage('USSA   Innovation Hub',...P(.15,-1.72,3.58),5.98,.592,a,white);
   for(let i of [-1,0,1]){
    const u=2.7*i;
    box(u,-1.697,2.52,.154,1.54,1.47,0x242735);
    solid(18,()=>box(u,-1.596,2.39,.07,1.62,1.32,[0x34559d,0x83a9bc,0xc57b5b][i+1]));
    for(let j=-2;j<3;j++)box(u+j*.512,-.81,.475,.08,.52,.758,metal);
    box(u,-.732,2.25,.073,1.104,.036,navy);
   }
   solid(11,()=>arc(...xy(0,2.51),1.66,.087,4.43,.11,0xffc060));
   for(let i of [-1,1])box(1.6*i,2.51,.029,.035,4.5,1.74,rail);
   const arm=[[-3.65,1.28,.48],[-3.65,1.28,1.79],[-4.02,.62,3.01],[-2.91,1,2.74],[-2.45,1.2,2.03]];
   for(let i=1;i<arm.length;i++){
    const [u,v,h]=arm[i];
    azBeam(P(...arm[i-1]),P(u,v,h),i===4?.114:.22,0xf89a43,7);
    azBeam(P(u,v-.26,h),P(u,v+.26,h),.188,slate,8);
    azBeam(P(u,v+.25,h),P(u,v+.275,h),.143,0xe4a94c,8);
   }
   box(-3.55,1.33,1.24,1.45,.42,.74,0x5c6266,metal);
   disk(...xy(2.47,1.54),1.7,1.7,.45,.23,0xa26842,0,0xc48765,24);
   arc(...xy(2.47,1.54),1.69,.063,.505,.084,0xffc060);
   box(2.47,1.54,1.87,1.11,1.01,.37,stone,white);
   box(2.93,1.64,.12,.12,1.34,.87,metal);
   box(2.93,1.64,.41,.32,2.17,.176,slate);
   for(const k of side)for(let i of [-1,0,1]){
    azBeam(P(2.47+i*.69,1.54+.42*k,.91),P(2.47+i*.69,1.54+.71*k,.91),.279,0x2c2d2f,8);
    box(2.47+i*.69,1.54+.697*k,.3,.034,.743,.33,metal);
   }
   for(const [u,v] of [[-5,8],[5.58,9.24],[10.47,-.19]]){
    const [X,Y]=xy(u,v);
    disk(X,Y,1.82,1.82,.358,.19,ash,a,0x74664d,22);
    arc(X,Y,1.83,.085,.48,.063,0xffc060);
    lampPool(X,Y,3.51,.81);
    bollard(X,Y,.91);
    for(let i=0;i<17;i++){
     const t=tau*i/17,r=1+.52*sin(1.855*i);
     shrub(X+r*cos(t),Y+r*sin(t),.517,.98,.537,(i+3)%4);
    }
   }
   const [X,Y]=xy(9.2,7.3);
   disk(X,Y,3.3,3.3,.36,.2,ash,a,0xb3aca1,24);
   for(let i=0;i<10;i++){
    const r=rnd()*2.5;
    dome(X+r*cos(i),Y+r*sin(i),.87,.74,.42+.6*rnd(),0x9c9183,i,.56,6,1);
   }
   walk([[x,y],[x+7,y+8],[60,48],[92,34]],3.3,.397);
  }

  // Green-roof student district. The elevated guideway ends inside
  // a split-level station serving the dormitory gardens.
  {
   const [X,Y]=xc(0,310);
   clear(X,Y,51);
   reserve(365,154,111,195);
   disk(365,160,111,96,.088,0,0x7f9954,0,0x879c5c,62);
   disk(292,158,68,91,.094,0,0x819457,0,0x799556,42);
   for(let i=0;i<34;i++){
    const t=i*tau/34,T=(i+1)*tau/34;
    const section=(s,l,z)=>pc(26*l*cos(s)*(1+.138*sin(s)),310+28*l*sin(s),z);
    for(const [r,h,R,H,c,f] of [[.88,.16,.88,28.2,blue,14],[.88,28.2,1,29.5,metal,7],[1,29.5,1,31,white,7],[1,31,1,40.7,blue,14],[1,40.7,1.023,41.55,metal,7]]){
     if(h===31&&sin(t)<-.92)continue;
     solid(f,()=>quad(section(t,r,h),section(T,r,h),section(T,R,H),section(t,R,H),c));
    }
    solid(2,()=>tri(pc(0,310,43.22),section(t,1.023,41.55),section(T,1.023,41.55),meadow));
    azBeam(section(t,.885,.4),section(t,.885,28.2),.288,metal);
    azBeam(section(t,1.03,40.65),section(T,1.03,40.65),.146,0xffc060);
   }
   sc(0,304,31,43,29.52,1.1,0x76838b,stone);
   for(let i of side)sc(1.2*i,306,.49,32,30.64,.093,0xf2c568);
   // Commons pavilion and terraces at the station foot.
   disk(273,194,27,27,.25,.72,stone);
   disk(273,194,19.6,19.6,.96,5.1,glass);
   dome(273,194,21,21,14.9,metal,0,5.98,32,8);
   for(let j=0;j<8;j++){
    const phi=j*pi/16;
    arc(273,194,21*cos(phi),.42,5.84+14.9*sin(phi),.44,alloy);
   }
   arc(273,194,22.8,1.4,.72,.37,0xb0a89d,.41,3.89);
   // Bent residential bars fan out around a linear garden. Separate
   // fascias, recessed glazing, planted setbacks and stair towers.
   function hall(x,y,a,w,d,f,curve,short=false){
    const {P,xy,box}=frame(x,y,a),n=short?3:8,H=3.48*f+.48;
    reserve(x,y,w,d+curve*2,a);
    const p=(u,v,z)=>P(u*w*.5,curve*(1-u*u)+v,z);
    for(let i=0;i<n;i++){
     const t=2*i/n-1,T=2*(i+1)/n-1;
     const wall=(v,b,z,c)=>quad(p(t,v,b),p(T,v,b),p(T,v,z),p(t,v,z),c);
     for(let k of side){
      const v=k*d*.5;
      solid(14,()=>wall(v,.34,H,0x55748a));
      for(let j=0;j<f;j++){
       const b=.44+j*3.48;
       wall(v+.34*k,b,b+.59,0xdedcd2);
       if(!short)quad(p(t,v,b+.59),p(T,v,b+.59),p(T,v+.34*k,b+.59),p(t,v+.34*k,b+.59),stone);
      }
      if(!short||i%2===0){
       const [X,Y]=p(t,v,.34);
       slab(X,Y,.51,1.27,.24,H,metal,a);
      }
      wall(v+.36*k,H-.53,H+1.22,alloy);
     }
     solid(2,()=>quad(p(t,-d/2,H+.67),p(T,-d/2,H+.67),p(T,d/2,H+.67),p(t,d/2,H+.67),meadow));
     for(let k of side)quad(p(t,k*(d*.5-.65),H+1.22),p(T,k*(d*.5-.65),H+1.22),p(T,k*(d*.5+.36),H+1.22),p(t,k*(d*.5+.36),H+1.22),alloy);
    }
    for(let k of side)box(k*w*.5,0,1.29,d+.92,.19,H+1.04,0xe7e1d6,white);
    if(!short){
     for(let k of side){
      box(k*w*.31,curve*.638,6.02,5.22,H+.7,1.61,alloy,ash);
      box(k*w*.31,curve*.638,4.35,3.86,H+2.32,.12,slate);
     }
     box(-w*.22,curve*.83,d*.38,d+.35,.21,H+.46,0xd5c5ad,white);
     box(-w*.22,d*.5+curve+1.05,11,3.23,3.44,.48,alloy);
     walk([xy(-w*.22,d*.5+curve+.97),xy(-.5*w,d*.5+4),[306,y+7]],2.49,.379);
    }
   }
   for(let j=0;j<6;j++){
    const t=j-2.5;
    hall(361-3.4*t*t,152+t*25.2,-.064+.029*t,69-2.9*Math.abs(t),15.8,4,1.6+.14*t);
   }
   for(let row=0;row<3;row++)for(let j=0;j<4;j++){
    const a=.337+j*.316;
    const x=503-(42+row*18)*cos(a),y=143+(42+row*18)*sin(a);
    hall(x,y,pi/2-a,14.72+4.7*row,9.4,2,.64,true);
   }
   walk([[284,101],[302,87],[315,108],[313,156],[299,203],[313,233],[398,227],[449,210],[484,184]],4.08,.418);
   walk([[276,152],[276,172],[302,194],[322,193]],3.68,.434);
   walk([[278,220],[257,202],[249,160],[252,118],[279,94],[322,84]],3.3,.436);
   for(let i=0;i<22;i++){
    const y=85+6.31*i;
    if(i%3)tree(309+4*sin(i*.4),y,.67);
    if(i%4===0)bollard(301+4*sin(i*.4),y,.85);
    if(i%2)tree(404+7*sin(i),y,.77);
   }
  }

  // Apollo course, starting at the clubhouse on the wooded west side.
  // Each green has a pin, flanking sand and a separate cart trail.
  {
   const holes=[
    [[-618,-286],[-621,-221],[-598,-148],[-635,-48],[-618,25],[-637,109]],
    [[-598,140],[-570,203],[-453,230],[-392,327]],
    [[-363,293],[-335,234],[-327,166]],
    [[-392,117],[-428,58],[-403,-15],[-421,-99]],
    [[-488,-76],[-474,-3],[-504,75],[-484,158]],
    [[-548,111],[-582,32],[-568,-56]],
    [[-717,-52],[-736,51],[-685,146],[-698,260]],
    [[-636,242],[-590,305],[-531,348],[-492,418]],
    [[-522,473],[-588,523],[-685,503],[-754,547]],
    [[-862,564],[-988,477],[-1119,435],[-1182,343]],
    [[-1172,254],[-1031,343],[-915,341],[-848,422]],
    [[-809,375],[-839,278],[-784,158],[-814,31]],
    [[-859,1],[-904,87],[-891,171],[-931,274]],
    [[-1000,244],[-1023,143],[-959,14],[-951,-149]],
    [[-1046,-198],[-1036,-76],[-1092,-8],[-1118,144]],
    [[-1184,111],[-1231,-87],[-1178,-207],[-1207,-356]],
    [[-1154,-439],[-1049,-404],[-886,-480],[-735,-473]],
    [[-780,-361],[-963,-307],[-862,-242],[-784,-182],[-709,-253]]
   ];
   pool(-571,-133,54,31,-.45);
   pool(-716,392,63,41,.72);
   pool(-1073,-298,69,39,.25);
   pool(-850,-93,47,58,-.73);
   creekBed([[-900,-71],[-820,-127],[-743,-110],[-687,-164],[-643,-224],[-636,-264],[-633,-278],[-631,-306],[-589,-383],[-489,-438],[-362,-495],[-220,-429],[-163,-395],[-114,-380],[60,-432],[162,-347],[229,-378],[293,-458],[403,-595],[541,-721]],9);
   function bunker(x,y,r,t,z=.254){
    const p=(a,k,h)=>{
     const u=r*(.97+.29*cos(3*a)+.08*sin(5*a));
     return axis(x,y,k*u*cos(a),k*u*.54*sin(a),t,h);
    };
    solid(6,()=>{
     for(let j=0;j<17;j++){
      const a=tau*j/17,b=tau*(j+1)/17;
      tri([x,y,z],p(a,1,z),p(b,1,z),0xe6d5ac);
      quad(p(a,1,z),p(b,1,z),p(b,1.16,z-.027),p(a,1.16,z-.027),0xb1976a);
     }
    });
   }
   holes.forEach((pts,i)=>{
    const line=path(pts,6),tee=line[0],pin=line.at(-1);
    const width=t=>11+10.7*Math.sqrt(Math.max(0,sin(pi*t)))+3.52*sin(t*13.2+i*2.42);
    solid(2,()=>{
     strip(line,t=>-width(t)-7.3,t=>width(t)+7.3,.111,0x597337);
     strip(line,t=>-width(t)-3.6,t=>width(t)+3.6,.128,0x6c913e);
     strip(line,t=>-width(t),width,.152,(_,p,j)=>(j%2?0x9eb957:0x91a94f));
     disk(tee.x,tee.y,14.28,10.1,.161,0,0xa2af5b,tee.a,0x94ac56,16);
     flat(tee.x,tee.y,12.81,11.6,0x8faa48,tee.a,.188);
     disk(pin.x,pin.y,23,19,.176,0,0x6b8735,pin.a,0x6b8735,19);
     disk(pin.x,pin.y,16,12.7,.2,0,0xb4c46a,pin.a,0xb4c46a,16);
    });
    for(const d of side){
     const [x,y]=pin.point(d*17.7,0);
     bunker(x,y,6.86+rnd()*4.22,pin.a+d*.79);
     const j=Math.floor(line.length*(.42+d*.124));
     if(!i||i%2===0)bunker(...line[j].point(d*21.7,0).slice(0,2),9.4,line[j].a-d*.44);
     const [u,v]=tee.point(3.6*d,.19);
     slab(u,v,.21,.21,.19,.22,navy,tee.a);
    }
    const {P,beam}=frame(pin.x,pin.y,pin.a);
    beam([0,0,.2],[0,0,2.76],.053,paint);
    tri(P(0,0,2.76),P(0,.84,2.46),P(0,0,2.23),0xcf4e3c);
    const sign=i%2?1:-1;
    const trail=line.filter((p,j)=>j%3===0).map(p=>p.point(sign*31,0).slice(0,2));
    const next=holes[(i+1)%holes.length][0];
    if(i!==5&&i!==17)trail.push(next);
    walk(trail,2.85,.203,0xb1a68d,2);
    exclude(line,22.1);clear(pin.x,pin.y,27.2);
   });
   walk([[-568,-56],[-636,-94],[-677,-70],[-717,-52]],3,.279);
   walk([[-709,-253],[-678,-285],[-645,-308],[-618,-286]],3,.316);
   // Open circular clubhouse with a planted roof and glazed rotunda.
   const x=-609,y=-357;
   clear(x,y,57);
   disk(x,y,53,53,.247,0,ash);
   disk(x,y,34,34,.25,.5,stone);
   arc(x,y,21.5,20,.74,12.39,glass);
   for(const z of [1,5.4,9.83])arc(x,y,31.75,.92,z,.71,alloy);
   arc(x,y,21.5,24,13.12,1.68,alloy);
   solid(2,()=>arc(x,y,21.5,19,14.84,0,meadow));
   for(let i=0;i<32;i++){
    const phi=i*tau/32;
    slab(x+31.6*cos(phi),y+31.6*sin(phi),.84,.68,.34,12.84,metal,phi);
    if(i%2===0)tree(x+11.4*cos(phi),y+11.4*sin(phi),.6);
    if(i%3)auto(x+44.2*cos(phi),y+44.2*sin(phi),phi,.25,.93);
   }
   walk([[-609,-324],[-612,-302],[-615,-295],[-614,-288]],3.39);
   drive([[-568,-355],[-522,-372],[-469,-383],[-439,-420],[-466,-467],[-515,-512],[-491,-603],[-378,-642],[-165,-614],[-81,-500],[-119,-357],[-95,-298]],7.1,.346);
   // First tee. The bronze helmet and club on the Apollo plinth
   // commemorate the lunar golf shot while keeping the course empty.
   {
    const p=frame(-618,-286,pi);
    const {xy,P,box,beam}=p;
    const bronze=0x946638,ebony=0x463628,brass=0xdfaf68;
    for(const [u,v,r,d,h] of [[-3.08,-1.08,1.25,.73,.87],[4.66,-2.8,.81,.56,1.68]]){
     const a=xy(u,v);
     const ring=(f,z)=>Array.from({length:11},(_,i)=>{
      const q=tau*i/11,k=f*(1.05+.1*sin(q*3));
      return P(u+r*k*cos(q),v+d*k*sin(q),z);
     });
     let last=ring(1.14,.16);
     for(const [f,z] of [[1,h*.71+.16],[.82,h*.95+.16],[.7,h+.16]]){
      let top=ring(f,z);connect(last,top,0x77706a);
      if(f===.7)for(let i=0;i<top.length;i++)tri([...a,z],top[i],top[(i+1)%top.length],0x9b9285);
      last=top;
     }
    }
    box(-3.08,-.19,1.32,.072,.396,.511,brass);
    box(-3.08,-.143,1.261,.038,.427,.459,ebony);
    signage('APOLLO',...P(-3.08,-.118,.743),.89,.141,pi,brass);
    signage('HOLE 1',...P(-3.08,-.118,.556),.77,.13,pi,brass);
    const [x,y]=xy(-3.08,-1.08);
    for(const [z,r,c] of [[1.03,.62,ebony],[1.14,.51,bronze],[1.23,.46,ebony],[1.315,.54,bronze]])disk(x,y,r,r,z,.091,c,0,c,18);
    const ball=(u,v,h,w,d,H,c)=>{
     const section=t=>Array.from({length:18},(_,i)=>{
      const a=i*tau/18;
      return P(u+cos(t)*w*cos(a),v+cos(t)*d*sin(a),h+H*sin(t));
     });
     let last=section(-pi/2);
     for(let j=1;j<=9;j++){const q=section(pi*j/9-pi/2);connect(last,q,c);last=q}
    };
    solid(7,()=>ball(-3.08,-1.08,1.98,.699,.679,.746,bronze));
    solid(13,()=>ball(-2.89,-.719,2.071,.548,.465,.491,0xd2a364));
    for(const k of side){
     beam([-3.08+.632*k,-1.16,1.93],[-3.08+.728*k,-1.203,1.94],.214,ebony,14);
     beam([-3.08+.727*k,-1.203,1.94],[-3.08+.762*k,-1.217,1.94],.162,brass,14);
    }
    beam([-3.98,-.967,1.12],[-2.114,-1.27,2.551],.031,ebony,8);
    beam([-2.497,-1.208,2.257],[-2.114,-1.27,2.551],.061,ebony,8);
    box(-4.08,-.96,.421,.174,1.053,.201,bronze);
    for(const [s,z,w,h] of [['1',1.45,.236,.411],['Par 4',.91,.51,.174],['438 Yards',.659,.846,.147]])signage(s,...P(4.66,-2.124,z),w,h,pi,brass);
    box(4.66,-2.14,1.04,.022,.531,1.17,0x413e3c);
    for(let i=0;i<58;i++){
     const k=i%2?1:-1,u=k*(3.66+rnd()*3.41),v=1.9-rnd()*6.91,s=.473+rnd()*.87;
     if(k>0&&Math.abs(v+2.8)<3.88&&Math.abs(u-4.66)<1.62)continue;
     shrub(...xy(u,v),.154,s,s*(.41+rnd()*.53),i%5?0:2);
    }
    for(let j=0;j<70;j++){
     const v=-13+rnd()*50,u=13.82+.057*v+2*rnd(),r=.221+.83*rnd();
     dome(...xy(u,v),r,r*.74,r*.7,0x968c79,j,.176,6,2);
    }
    for(const [u,v,r] of [[-8.6,1,2.6],[10.2,-1,2.05],[-10,-8,2.5],[10,-12,1.71],[-13,-17,1.86],[12,-24,2.31]])tree(...xy(u,v),r);
   }
  }

  // Photovoltaic parking canopy. Two independent bays lead north to
  // the athletics precinct and south past the rover enclosure.
  {
   const X=-283,Y=14,a=-.37;
   const {P,xy,sheet,box}=frame(X,Y,a);
   disk(X,Y,68,68,.211,0,0x626468,0,0x626468,56);
   disk(...xy(-12,8),27,27,.231,0,meadow,0,meadow,33);
   for(let j=0;j<13;j++){
    const r=rnd()*19,t=tau*rnd();
    tree(...xy(-12+r*cos(t),8+r*sin(t)),.84+.75*rnd());
   }
   lot(...xy(25,0),73,25,a+pi/2,.82);
   const p=(t,r,z)=>P(r*cos(t),r*sin(t),z);
   for(let j=0;j<8;j++){
    const t=j*pi/4+.066,b=(j+1)*pi/4-.066;
    for(let k=0;k<8;k++){
     const l=lerp(t,b,k/8),L=lerp(t,b,(k+1)/8);
     const quadAt=(v,h,V,H,c)=>quad(p(l,v,h),p(L,v,h),p(L,V,H),p(l,V,H),c);
     solid(7,()=>{
      quadAt(44.4,8.54,67.8,8.54,alloy);
      quadAt(44.4,7.48,44.4,8.55,white);
      quadAt(67.8,7.48,67.8,8.55,metal);
      quadAt(67.8,7.48,44.4,7.48,0xaeb8bd);
      quadAt(44.2,7.19,44.4,7.48,0xffc060);
     });
     solid(2,()=>quadAt(45.4,8.6,66.9,8.6,meadow));
     for(let s=0;s<4;s++){
      const z=46.3+s*5.11;
      solid(9,()=>quadAt(z,8.74,z+4.05,9.34,k%2?0x243f58:0x37536f));
      quadAt(z+4.05,9.34,z+4.24,9.33,metal);
      azBeam(p(l,z,8.74),p(l,z+4.05,9.34),.094,metal);
     }
     const d=lerp(l,L,.5),r=59.42;
     if(rnd()>.27)auto(...p(d,r,.26).slice(0,2),a+d,.222,.923);
     const q=p(L,r,.24);
     flat(q[0],q[1],6,.18,paint,a+L,.247);
    }
    for(const l of [t,b]){
     quad(p(l,44.4,7.48),p(l,67.8,7.48),p(l,67.8,8.54),p(l,44.4,8.54),alloy);
     for(let r of [46.8,64.8]){
      const q=p(l,r,0);
      slab(q[0],q[1],.95,1.14,.21,7.32,alloy,l+a);
     }
    }
   }
   signage('SOLAR PARKING',...P(68,0,8),11,.69,a-pi/2,navy);
   const north=xy(26,-31),south=xy(26,33);
   drive([north,xy(26,-65),[-310,-74],[-322,-83]],10,.32);
   drive([south,xy(26,66),[-222,116],[-240,147],[-270,158],[-281,133],[-290,77]],9.3,.334);
   lot(-257,115,58,27,1.346,.83);
   walk([[-219,0],[-211,-6],[-189,-12]],5.12,.48);
   drive([[-303,-76],[-246,-63],[-230,-45],[-243,-8]],6.71,.341,false);
   // East visitor parking and the carriage loop below the guideway.
   drive([[347,-115],[372,-106],[379,-67],[367,-21],[351,21],[344,23],[322,24],[285,27],[250,50],[240,85],[227,139],[235,198],[259,254],[275,266]],9.71,.332);
   drive([[346,-68],[352,-36],[325,1],[293,15],[253,10],[229,-19]],7.84,.31,false);
   lot(284,-8,55,35,.061,.76);
   lot(326,-12,42,26,-.59,.7);
   walk([[238,-31],[240,-11],[246,9],[254,21],[265,48],[279,95]],5.46,.451);
   drive([[193,159],[211,166],[230,165]],6,.35,false);
   const road=drive([[260,255],[316,255],[407,250],[471,251],[523,230],[578,172],[630,121],[693,94],[774,124],[899,176]],9.45,.359);
   for(let i=2;i<road.length;i+=4){
    const q=road[i],k=i%3?1:-1;
    auto(...q.point(k*2.12,0).slice(0,2),q.a+(k>0?0:pi),.36);
   }
   // Access along the curved north parking lot to the two playing fields.
   drive([[-353,-126],[-394,-126],[-461,-160],[-542,-206],[-581,-243],[-582,-323]],7.12,.333,false);
   walk([[-547,-218],[-514,-201],[-499,-185],[-472,-165]],3.72,.445);
   for(const [x,y,a] of [[-523,-208,.47],[-445,-162,.51],[-457,-214,.93],[-313,-239,2.11]]){
    const {box}=frame(x,y,a);
    box(0,0,15.6,6.81,.34,3.82,stone,metal);
    box(0,0,17.13,7.86,4.16,.49,slate,0xd8d9d5);
    box(0,3.47,12.55,.35,1.03,2.11,glass);
    clear(x,y,9);
   }
   walk([[-426,-269],[-404,-289],[-365,-302],[-290,-260]],6.3,.397);
   walk([[-88,-314],[-70,-295],[-22,-267],[53,-270],[115,-279],[145,-256]],4.23,.457);
   walk([[67,-239],[75,-268],[109,-294],[123,-329],[111,-352],[36,-366],[-8,-392],[-77,-343],[-117,-310]],3.91,.393);
   walk([[-235,149],[-212,138],[-196,136],[-161,143]],5.32,.441);
  }
  // The divided drive skirts the greens, follows the bend below the
  // rover dome, and passes under the main elevated entry avenue.
  {
   const roadway=(points,broad=false)=>{
    const line=path(points,broad?4:6),inner=broad?4.25:2.52,outer=inner+(broad?13.9:10.37),lanes=broad?3:2;
    exclude(line,outer+2);
    solid(2,()=>strip(line,-outer-4,outer+4,.109,broad?0x939b64:0x809350));
    for(let k of side){
     solid(4,()=>strip(line,inner*k,outer*k,.283,broad?0x686965:0x686966));
     solid(9,()=>{
      strip(line,(outer-.69)*k,(outer-.44)*k,.302,paint);
      strip(line,(inner+.33)*k,(inner+.55)*k,.303,0xe2bd76);
      for(let i=1;i<line.length;i++){
       const p=line[i-1],q=line[i],seg=q.len-p.len;
       for(let j=0;j<seg;j+=17.4){
        const f=(j+Math.min(5.21,.73*(seg-j))*.5)/seg;
        for(let l=1;l<lanes;l++){
         const r=k*lerp(inner,outer,l/lanes);
         const a=blend(p.point(r,0),q.point(r,0),f);
         flat(a[0],a[1],Math.min(5.21,.73*(seg-j)),.213,paint,Math.atan2(q.y-p.y,q.x-p.x),.318);
        }
       }
       const r=inner+.95;
       if(seg>6&&rnd()<(broad?.82:.721)){
        const [x,y]=q.point(k*lerp(r,outer-.9,rnd()>.58?.24:.76),0),a=q.a+(k>0?0:pi);
        if(i%13===1){
         const {box}=frame(x,y,a);
         box(0,0,11.75,2.76,.53,3.82,0xa8aaac,white);
         box(7.36,0,2.79,2.39,.44,2.61,slate,ice);
         box(8,0,1.58,2.41,2.15,.838,0x364251);
        }else auto(x,y,a,.321,1.09);
       }
      }
     });
    }
    return line;
   };
   const campus=roadway([[-1576,-767],[-1431,-690],[-1316,-529],[-1321,-126],[-1302,178],[-1258,389],[-1157,542],[-1016,622],[-873,643],[-655,613],[-531,575],[-393,480],[-298,411],[-211,382],[-112,389],[-17,390],[143,345],[282,310],[441,294],[622,280],[746,284],[944,348],[1084,443],[1167,602]]);
   const toWorld=pts=>pts.map(p=>p.map(x=>(x-1024)*1.5625));
   roadway(toWorld([[12,998],[260,1340],[486,1632],[713,1732],[951,1714],[1300,1505],[1474,1440],[1740,1402],[2034,1384]]),true);
   drive(toWorld([[1757,1406],[1734,1346],[1684,1290],[1667,1258],[1698,1123],[1781,1062],[1906,982],[2030,933]]),14.3,.357);
   drive([[-873,632],[-827,726],[-753,855],[-622,932],[-494,1021]],10.4,.323);
   // Branch lanes separate on the outside of the bend. Traffic below
   // the bridge clears the piers, abutments and suspended deck.
   drive([[24,382],[119,340],[175,308],[225,276],[261,252]],7.51,.338,false);
   drive([[136,354],[182,349],[223,350],[256,365],[272,392],[257,421],[217,421],[188,399],[194,373],[241,346],[308,324]],8.79,.34,false);
   drive([[359,439],[350,402],[344,363],[379,335],[446,313],[541,296]],7.21,.344,false);
   const bridge=path([[247,229],[260,254],[277,281],[296,314],[314,348],[334,381],[352,426],[389,490],[418,613],[486,803]],5);
   const height=(t,q)=>.392+6.41*Math.min(1,Math.max(0,(q.y-234)/46),Math.max(0,(387-q.y)/52));
   const pt=(q,d,z=0)=>q.point(d,height(0,q)+z);
   solid(4,()=>strip(bridge,-8.2,8.2,height,0x767772));
   for(let k of side){
    strip(bridge,k*.13,k*.272,(t,q)=>height(t,q)+.027,0xf4c565);
    strip(bridge,k*6.81,k*7.04,(t,q)=>height(t,q)+.024,paint);
    for(let i=1;i<bridge.length;i++){
     const p=bridge[i-1],q=bridge[i];
     if(p.y>387)continue;
     const top=(v,h)=>pt(v,8.19*k,h),bottom=v=>v.point(8.19*k,Math.max(.133,height(0,v)-1.1));
     quad(bottom(p),bottom(q),top(q,.309),top(p,.309),0xd4cfc1);
     azBeam(top(p,.79),top(q,.79),.23,metal);
     azBeam(top(q,0),top(q,.86),.11,slate);
     if(k===1)quad(bottom(p),bottom(q),q.point(-8.19,Math.max(.133,height(0,q)-1.1)),p.point(-8.19,Math.max(.133,height(0,p)-1.1)),0xaba99f);
     if((p.y<289||p.y>337)&&p.y>246&&i%2===0){
      const [x,y]=p.point(k*6.34,0);
      slab(x,y,2.61,1.83,.122,height(0,p)-1.2,0xa7a196,p.a);
     }
     if(i%7===4+(k>0?3:0)){
      const [x,y,z]=pt(q,k*3.63);
      auto(x,y,q.a+(k>0?0:pi),z);
     }
    }
   }
   exclude(bridge,9.05);
   for(let i=3;i<campus.length-1;i+=2){
    const q=campus[i];
    if(Math.abs(q.x-296)<21)continue;
    const [x,y]=q.point(0,0);
    slab(x,y,.19,.19,.17,8.9,0x74787a,q.a);
    slab(x,y,.37,4.9,9.04,.25,metal,q.a);
    for(const k of side){
     const p=q.point(2.26*k,9.06);
     slab(p[0],p[1],.686,1.49,8.88,.23,0xffc060,q.a);
     lampPool(...q.point(5.96*k,0).slice(0,2),9.95,.91);
    }
   }
   pool(378,375,32,23,-.25);
   creekBed([[-1362,-561],[-1376,-309],[-1358,-133],[-1377,71],[-1388,319],[-1282,529],[-1126,641],[-879,716],[-683,691],[-593,678],[-378,573],[-268,516],[-243,433],[-282,348],[-276,236],[-301,178],[-248,154],[-206,158],[-152,183],[-86,189]],11);
  }

  // Pittsburgh International. Fit the two strips, infield and crossing
  // taxiways to the north end of the local aerial. The foreground apron,
  // hangars, pier and waiting aircraft use the proposal's oblique views.
  {
   const bearing=.0327,concrete=0xbbb5a8;
   const airport=frame(0,-950,bearing);
   const {P,xy,sheet}=airport;
   // Civil aircraft, in metres. Longitudinal cross sections meet the
   // swept wings, engine nacelles, cockpit glazing and vertical tail.
   function airliner(x,y,a,L,c,z=.33){
    const A=frame(x,y,a),s=L/42;
    const p=(u,v,h)=>A.P(u*s,v*s,z+h*s);
    const plate=(v,c)=>quad(...v.map(q=>p(...q)),c);
    const fan=(u,v,h,r,n=9)=>Array.from({length:n},(_,i)=>p(u,v+r*cos(tau*i/n),h+r*sin(tau*i/n)));
    marks.push([x,y,L*.47,L*.062,.53,a],[x,y,L*.118,L*.329,.36,a]);
    solid(9,()=>{
     let last;
     for(const [u,h,r] of [[-21,5.24,.15],[-17,4.46,1.21],[-12,3.64,2.15],[14.1,3.64,2.15],[17,3.43,1.88],[19.19,3.14,1.27],[20.61,2.94,.74],[21,2.83,.031]]){
      const q=fan(u,0,h,r,12);
      if(last)connect(last,q,u<-15?c:white);
      last=q;
     }
     for(const k of side){
      const wing=(v,w)=>plate(v.map(([u,d,h])=>[u,d*k,h]),w);
      wing([[5,1.83,3.18],[-5.61,19.83,4.1],[-7.88,19.86,4.17],[-2.36,1.9,2.64]],0xdde3e8);
      wing([[-2.36,1.9,2.64],[-7.88,19.86,4.17],[-7.93,19.84,3.97],[-2.17,1.9,2.17]],0x80949e);
      wing([[-5.61,19.83,4.1],[-6.53,20.4,5.79],[-7.9,20.4,5.79],[-7.88,19.86,4.17]],c);
      wing([[-14,1.16,4.7],[-19.28,7.88,5.68],[-21,7.88,5.61],[-18.9,.5,4.5]],0xced6dd);
      wing([[17.58,1.65,3.59],[19.79,.27,3.94],[18.48,.12,4.61],[16.75,1.56,4.49]],navy);
      wing([[15.54,2.13,3.58],[-13.05,2.19,3.58],[-13.05,2.19,4.14],[15.54,2.13,4.14]],navy);
      wing([[15.54,2.13,3.11],[-12,2.19,3.11],[-12,2.19,3.31],[15.54,2.13,3.31]],c);
      const e=fan(4,6.4*k,1.87,1.27),t=fan(3.98,6.4*k,1.87,.97);
      connect(fan(-.32,6.4*k,1.89,.89),e,c);
      connect(e,t,metal);
      for(let i=0;i<t.length;i++)tri(t[i],t[(i+1)%t.length],p(3.94,6.4*k,1.87),0x282c34);
      azBeam(p(0,6.4*k,2.2),p(0,6.4*k,3.24),.49*s,alloy);
      const [u,v]=p(-1.66,3.33*k,0);
      slab(u,v,1.82*s,.98*s,z,2.67*s,0x323338,a);
     }
     plate([[-12.66,0,5.38],[-19.18,0,12.18],[-21.4,0,12.23],[-19.05,0,4.87]],c);
     plate([[-16.33,.016,9.22],[-19.94,.016,11.3],[-20.85,.016,11.3],[-17.1,.016,8.37]],paint);
     const [u,v]=p(13.63,0,0);
     slab(u,v,1.46*s,.78*s,z,1.9*s,0x2d3543,a);
    });
   }
   const taxi=(pts,w=25.6,t=.133)=>{
    const line=path(pts.map(v=>xy(...v)),4);
    solid(3,()=>strip(line,-w*.5,w*.5,t,concrete));
    solid(9,()=>strip(line,-.263,.263,t+.051,0xe4bc59));
   };
   for(const [s,e,v] of [[-1415,1543,-181],[-1510,1532,-513]]){
    taxi([[s,v],[e,v]],32,.139);
   }
   for(const u of [-1072,-394,-275,626,1083]){
    taxi([[u,0],[u,-523]],30);
   }
   taxi([[-1423,0],[-1423,-132],[-1414,-170],[-1374,-181],[-1068,-181]]);
   for(const [x,y,k] of [[-405,-181,1],[90,-181,1],[585,-181,-1],[605,-181,1],[920,-181,-1],[1349,-181,-1],[1139,-181,1],[1470,-513,-1],[-144,-513,1]]){
    taxi([[x,y],[x+k*60,y+12],[x+k*113,y+52],[x+k*275,y+159],[x+k*361,y+181]]);
   }
   for(const [v,s] of [[0,-1430],[-358,-1141]]){
    const span=1532-s,mid=(s+1532)/2;
    solid(3,()=>sheet(mid,v,span,63,0xb6b2a6,.21));
    solid(4,()=>sheet(mid,v,span,48,0x8a8b87,.226));
    solid(9,()=>{
     for(const k of side){
      sheet(mid,v+23.14*k,span,1.13,white,.231);
      for(let i=0;i<6;i++)sheet(s+28,v+k*(2.22+i*3.42),41,2.15,white,.239);
      for(let i of [156,302,426,579]){
       sheet(s+i,v+k*9.73,29.37,2.01,white,.239);
       if(i!==579)sheet(s+i,v+k*13.37,29.37,2.01,white,.239);
       if(i===302)sheet(s+i,v+k*11.55,29.37,5.7,white,.246);
      }
      for(let i=s+15;i<1530;i+=58){
       const [X,Y]=xy(i,v+k*26);
       solid(10,()=>disk(X,Y,.79,.79,.241,.08,ice,0,white,5));
       lampPool(X,Y,5.4,.72);
      }
     }
     for(let i=s+112;i<1515;i+=53)sheet(i,v,26,.89,white,.253);
    });
   }
   const skins=[navy,0x935143,0x2f5e85,0x1d507c,0x943842];
   for(const [u,v,h,length,s] of [[-747,0,0,61,0],[386,-181,pi,56,3],[-940,-181,0,42,2],[782,-358,0,47,1],[639,-513,pi,65,4],[952,0,pi,57,2],[-275,-95,-pi/2,49,0]]){
    airliner(...xy(u,v),bearing+h,length,skins[s]);
   }
   // Gate concourse and three enclosed passenger bridges on each side.
   solid(3,()=>sheet(-15,-550,716,134,concrete,.194));
   for(const [x,v,w,d] of [[-122,-570,393,31],[-206,-565,32,88],[56,-563,35,98],[205,-567,109,49]]){
    airport.box(x,v,w,d,.2,8.61,glass);
    airport.box(x,v,w+1.5,d+1.5,8.8,2.8,metal,0xe5e2d9);
    for(let j=-.36*w;j<.38*w;j+=31)airport.box(x+j,v,8.14,7.94,11.69,1.62,0xa3a7ab,rail);
   }
   for(let j=0;j<6;j++){
    const u=-304+j*83;
    airport.box(u,-547,5.84,21,3.98,3.61,ice,white);
    airport.box(u,-541,1.22,3.58,.21,4.76,slate);
    airliner(...xy(u+4,-513),bearing-pi/2,40+6*(j%3),skins[j%5]);
   }
   // The smaller service apron beside the campus, with a second strip
   // of parking on the south side of the stream and access from the east.
   const ramp=[[591,-719],[585,-568],[598,-395],[602,-278],[634,-232],[698,-209],[753,-168],[765,-91],[806,7],[995,68],[1183,74]];
   drive(ramp,22,.246,true,concrete);
   drive([[464,-453],[437,-431],[428,-414],[427,-339],[403,-266],[388,-146],[394,-67],[411,-27],[479,14],[533,61],[608,88],[673,109]],9.15,.33);
   drive([[366,-123],[404,-101],[427,-106],[442,-137],[473,-155],[527,-147],[581,-107],[728,-80]],8.36,.343);
   drive([[428,-414],[421,-506],[477,-563],[522,-583],[594,-593]],9.94,.324);
   drive([[271,-294],[297,-366],[316,-459],[377,-530],[439,-552],[503,-539]],7.7,.331,false);
   drive([[862,167],[1003,148],[1106,97],[1140,42],[1149,-74],[1127,-167],[1131,-243],[1202,-371]],11.8,.318);
   drive([[443,-580],[465,-623],[504,-645],[579,-688],[609,-766],[588,-831],[592,-924]],34,.201,true,concrete);
   drive([[593,-843],[655,-811],[694,-686],[705,-573],[751,-456],[779,-295],[769,-177],[730,-158],[706,-208]],29,.202,true,concrete);
   drive([[480,-535],[470,-635],[503,-700],[564,-760],[555,-810]],15,.192,true,concrete);
   const rampPath=path([[522,-556],[531,-414],[557,-318],[559,-270],[593,-210],[679,-158],[730,-144]],5);
   solid(3,()=>{
    strip(rampPath,-99,61,.21,0xb9ad9d);
    flat(712,-339,114,250,0xb9ad9d,.11,.22);
    flat(713,-210,113,105,0xb9ad9d,.17,.222);
    flat(619,-527,174,107,0xb9ad9d,.17,.221);
    flat(621,-686,156,125,0xb9ad9d,.11,.197);
   });
   exclude(rampPath,104);
   const bay=(x,y,w,d,a=0,h=10)=>{
    reserve(x,y,w+37,d+51,a);
    const {P,xy,box,beam}=frame(x,y,a);
    box(0,0,w,d,.22,h,0xa3aaaf,metal);
    box(0,0,w+1.92,d+1.24,h+.17,.68,white,0xe1e0de);
    for(const l of [-1,1]){
     box(w*.5*l,0,1.8,d+1.4,.21,h+.64,alloy);
     box(0,l*d*.5,w*.87,.73,1.03,h*.79,slate);
     for(let j=-1;j<2;j++)box(w*.272*j,l*(d*.5+.43),w*.265,.48,.82,h*.7,0x6e7b84,0xd4cfc5);
     box(l*w*.252,-d*.32,w*.16,d*.19,h+.86,.49,0xabb2b1);
    }
    for(let j=0;j<6;j++)box((j-2.5)*w*.13,1,.27,d*.72,h+.9,.094,0xbcbcc1);
   };
   for(const [x,y,w,d,a,h] of [[471,-503,43,26,-1.51,7],[475,-429,61,33,-1.57,10.3],[482,-334,82,42,-1.33,13.5],[501,-251,61,32,-.86,11],[546,-206,43,33,-.95,7],[625,-145,58,25,.34,8],[669,-456,73,47,.24,12],[680,-339,43,28,.19,7],[690,-234,59,39,.42,11]]){
    solid(3,()=>flat(x,y,w+41,d+58,concrete,a,.216));
    bay(x,y,w,d,a,h);
   }
   for(const [x,y,a,L,style] of [[541,-457,2.71,34,0],[557,-353,3.23,39,1],[565,-269,-2.82,32,3],[627,-206,1.89,29,4],[665,-404,-1.75,42,3],[661,-295,-1.55,28,2],[568,-678,1.88,49,0],[714,-517,-1.81,44,3]]){
    airliner(x,y,a,L,skins[style],.31);
    const bay=frame(x,y,a);
    solid(9,()=>{
     for(const k of side)bay.sheet(0,k*L*.56,L*1.15,.28,paint,.258);
     bay.sheet(0,0,L*1.23,.31,0xf6c454,.262);
     bay.sheet(L*.44,0,.33,5.41,0xf6c454,.263);
    });
    for(const k of [-1,0,1])bay.box(k*3.4+1,-L*.46,2.78,1.37,.279,1.24,k?white:0xe8b55a);
   }
   for(const [x,y,w,d,a] of [[455,-284,55,19,1.25],[524,-161,67,23,.61],[625,-106,77,28,.249],[703,-68,81,31,.28],[466,-462,81,21,1.64],[373,-548,109,46,.14],[399,-480,71,26,-1.24]]){
    lot(x,y,w,d,a,.82);
   }
   for(const [x,y,w,d,a] of [[428,-211,25,14,.12],[460,-175,35,19,.44],[545,-124,32,14,.79],[679,-114,35,14,.18],[724,-100,31,12,.39],[718,-29,40,21,.27],[729,18,51,25,-.55],[819,69,51,26,.51],[910,100,31,35,.12],[764,160,22,15,.282],[369,-602,34,21,.12]]){
    bay(x,y,w,d,a,5.1);
   }
   for(const [x,y] of [[141,-534],[37,-624],[-55,-668],[311,-463],[212,-449],[-284,-538]]){
    lot(x,y,52,32,.131,.55);
    bay(x-4,y-22,34,14,.13,5.4);
   }
   drive([[-363,-641],[-221,-634],[-74,-647],[36,-601],[138,-512],[228,-425],[298,-444],[331,-537]],8.12,.342);
   drive([[-89,-725],[-32,-689],[43,-656],[98,-569],[112,-490],[160,-447],[250,-428]],6.93,.315,false);
   // Stream and narrow detention pond on the road to the airport.
   creekBed([[154,-684],[259,-651],[342,-568],[343,-433],[324,-343],[367,-276],[377,-213],[369,-119],[399,-87],[449,-67],[510,-45],[576,9],[603,27],[697,56],[808,40],[888,-28]],10);
   pool(450,-68,47,16,.48);
   pool(823,-355,66,23,.89);
   // Low roadside service yards across the highway in the foreground.
   drive([[215,415],[182,428],[167,473],[218,524],[301,539],[379,575],[415,610]],7.76,.335);
   drive([[346,415],[395,429],[448,402],[551,377],[702,398],[748,415],[856,426]],8.48,.345);
   for(const [x,y,w,d,a] of [[264,474,88,54,.24],[295,571,109,56,.21],[392,520,61,25,1.15],[241,413,41,24,.21],[498,367,74,31,-.1],[554,541,140,72,.28],[706,441,173,38,.11],[754,487,85,24,-.18]]){
    lot(x,y,w,d,a,.58);
    bay(x+sin(a)*(d*.5+12),y-cos(a)*(d*.5+12),w*.75,17,a,7.7);
   }
   for(let j=0;j<5;j++){
    const x=172+Math.cos(.31)*j*29,y=610+Math.sin(.31)*j*29;
    bay(x,y,17,36,.31,4.5);
   }
  }

  // The second entrance on the drive from the residences. The low
  // tapered canopy continues under the east ring toward the parking court.
  {
   const a=.063,{P,xy,box}=frame(208,2,a);
   reserve(267,32,172,33,.138);
   const edge=(t,f,z)=>P(22+8*cos(pi*t*.5)+f*7.5,32*t,11.95+2.68*sin(t*2.69)-f*.82+z);
   for(let i=-18;i<18;i++){
    const t=i/18,T=t+1/18;
    const q=(u,h)=>P(23,32*u,h);
    solid(14,()=>quad(q(t,.301),q(T,.301),edge(T,-.86,-.81),edge(t,-.86,-.81),glass));
    solid(7,()=>{
     quad(edge(t,1.1,.36),edge(T,1.1,.36),edge(T,-2,.36),edge(t,-2,.36),alloy);
     quad(edge(t,1.1,.36),edge(T,1.1,.36),edge(T,1.1,-.81),edge(t,1.1,-.81),metal);
     quad(edge(t,1.1,-.81),edge(T,1.1,-.81),edge(T,-2,-.81),edge(t,-2,-.81),0xa39382);
    });
    azBeam(edge(t,1.1,-.57),edge(T,1.1,-.57),.105,0xf7d185);
    azBeam(q(t,.29),edge(t,-.84,-.73),.158,slate);
    if(i%6===0)azBeam(q(t,.29),edge(t,.54,-.78),.36,alloy);
   }
   for(let k of side){
    box(23.3,k*31.89,14.7,.59,.21,11.83,0xded7cb);
    box(24.12,k*5.51,3.25,2.16,.31,5.46,0x5a7486);
   }
   signage('UNITED STATES SPACE ACADEMY',...P(25.12,0,7.45),26,1.28,a-pi/2,paint);
   const route=walk([[381,53],[351,43],[325,40],[295,38],[268,38],[251,32],[240,23],[232,8]],6.5,.483,0xb3a796);
   for(let i=1;i<route.length;i++){
    const q=route[i];
    for(const k of side){
     const t=q.point(3.71*k,0);
     if(i%3===0){
      bollard(t[0],t[1],.617);lampPool(t[0],t[1],4.47,.78);
     }
     for(let j=0;j<5;j++){
      const [x,y]=q.point(k*(4.23+2.15*rnd()),0);
      shrub(x+rnd()*1.91,y,.168,.76+1.1*rnd(),.43+.47*rnd(),j%3);
     }
    }
   }
   drive([[363,22],[344,23],[322,24],[285,27],[264,23],[248,12],[246,-7],[257,-19]],9.5,.369,false,0x414751);
   motorcar(280.5,25.01,.385,1.79,0x4c4b53);
   motorcar(252,13.7,.385,2.7,0x8d3235);
   for(let i=0;i<18;i++){
    const t=i/18;
    const [u,v]=xy(27,-31+2.9*i);
    lampPool(u,v,7.86,.61);
   }
  }

  // A wooded riparian belt ties the campus to the course. Keep the centre
  // court, stand of oaks at the entrance, fairways and approaches open.
  {
   clear(85,266,59);
   clear(4,261,14);
   clear(381,149,81);
   solid(2,()=>disk(392,75,89,67,.081,0,0x768e4c,-.11,0x768e4c,35));
   clear(452,156,52);
   clear(295,183,52);
   reserve(-43,-311,229,28);
   reserve(293,-1,115,71,-.353);
   reserve(-267,-95,93,58,.36);
   reserve(260,298,114,73,-.28);
   reserve(275,364,161,75,-.11);
   reserve(341,341,122,67,-.19);
   reserve(523,-679,91,246,.18);
   reserve(620,-646,91,312,-.17);
   reserve(706,-467,169,522,-.199);
   reserve(625,-337,230,417,-.19);
   reserve(461,-269,106,374,.18);
   reserve(593,-664,171,155,.21);
   reserve(356,-554,126,133,.07);
   reserve(-510,-268,153,95,.38);
   // Meadow beneath the curving, planted-roof dormitory wings.
   solid(2,()=>disk(417,173,113,81,.086,0,meadow,.19,meadow,45));
   const grove=(x,y,r)=>{
    const a=rnd()*tau,s=rnd(),t=rnd();
    const conifer=s<.144;
    trees.push([x,y,r,conifer?1.19+.27*t:.78+.23*t,a,.82+.46*rnd(),conifer?2:s>.67?1:0]);
   };
   // Tighten the tree line on both sides of the opening fairway. A broad
   // gap between the canopies preserves the line of sight to the green.
   for(let k of side){
    const edge=path([[-618,-285],[-621,-221],[-598,-148],[-635,-48],[-618,25],[-637,109]],10);
    for(let i=0;i<edge.length;i++){
     const q=edge[i],r=4.13+rnd()*4.2,[x,y]=q.point(k*(32.9+8*rnd()),0);
     if(!space[ix(y)*1024+ix(x)])grove(x,y,r);
    }
   }
   // Large crowns in the interior of a grove give way to lower trees
   // beside roads and streams, with occasional clearings in the forest.
   const diameter=15.5;
   for(let j=0;j<116;j++){
    const y0=-805+j*diameter;
    for(let i=0;i<189;i++){
     const y=y0+(rnd()-.5)*diameter,x=-1500+(i+rnd())*diameter;
     if(y< -784+.0327*x+32*sin(x*.021)||space[ix(y)*1024+ix(x)])continue;
     const R=Math.hypot((x+195)*.74,y),dist=Math.hypot(x,y);
     if(R>950+52*sin(x*.022)+64*cos(y*.019)&&rnd()>(1180-R)/181)continue;
     if(x>920&&y< -220&&rnd()<.65)continue;
     const mix=.88+.17*sin(x/37+y/22)+.22*cos(x/78-y/21)+.19*sin(y/39);
     if(rnd()>mix)continue;
     const r=(7.88+6.57*rnd())*(dist<358?.73:1);
     const occupied=(dx,dy)=>space[ix(y+dy)*1024+ix(x+dx)];
     const small=occupied(r,0)||occupied(-r,0)||occupied(0,r)||occupied(0,-r);
     grove(x,y,r*(small?.65:1));
     if(!small&&rnd()>.69)grove(x+3.8,y-6.4,r*.61);
    }
   }
   // Flanking oaks, warm lighting and ornamental grasses at the south
   // entrance, where a break in the building frames the chapel walk.
   for(let k of side){
    for(let j=0;j<8;j++){
     const x=96.4-j*2.94+k*(24+10.7*rnd()),y=306-j*10.66;
     grove(x,y,7.78+4.35*rnd());
     if(j%2===0)lampPool(x,y,6.25,.49);
     for(let i=0;i<11;i++)shrub(x-3.11+rnd()*7.83,y-3.3+rnd()*6.79,.19,.62+1.69*rnd(),.41+rnd()*.71,i%3);
    }
   }
   for(let i=0;i<76;i++){
    const a=tau*i/76;
    if(Math.abs(a-1.23)<.28)continue;
    const w=218.8,r=215.55;
    lampPool(w*cos(a),w*sin(a),9.48,.74);
    bollard(r*cos(a),r*sin(a),.71);
   }
   // Warm perimeter lights remain readable on the campus at twilight.
   for(const [x,y,r,n] of [[-221,-201,76,25],[277,-103,76,25],[-283,14,65,25],[dx,dy,86,28],[273,194,24,12],[-609,-357,37,16]]){
    for(let j=0;j<n;j++){
     const a=tau*j/n;
     lampPool(x+r*cos(a),y+r*sin(a),8.9,.67);
    }
   }
  }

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
   if(i===5){
    for(let k of [-1,1])block(...pt(t+k*.147,174),32,17,3,t+pi/2,face)
   }else if(i!==8){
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
    if(i===8) continue;

    ray(t,r-45,r+45,4,walk,.19);
    for(let j of [-1,1]){
     let b=t+j*.145, w=r===347?67:45;
     let [x,y]=pt(b,r), rot=b+pi/2;
     let residential=i===1||i===2||i===6;
     if((r===347&&((i===0&&j===1)||(i===3&&j===1)||(i===4&&j===-1)||i===5))||(r===249&&i===5&&j===1)){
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

  for(let i=0;i<250;i++){
   const a=rnd()*tau;
   if(sin(a)<-.69||sin(a)>.87||Math.abs(sin(a+.355))<.09)continue;
   const r=413+rnd()*13;
   disk(...pt(a,r),6+rnd()*9,3+rnd()*5,.088,0,0x7b8850,a+pi/2,0x7b8850,10);
   tree(...pt(a,r+5),.34+.58*rnd())
  }
  // Preserve the original hand-planted quad, entry and residence gardens
  // independently of the later phases outside the first ring.
  seed=1268032339;
  // The central lawn faces the three-storey glass and limestone atrium.
  const q=hub+5.5*pi/5+pi/2,Q=atelier(0,0,q);
  for(let j=trees.length-1;j>=0;j--){
   const [u,v]=axis(0,0,trees[j][0],trees[j][1],-q);
   if(v>-164&&v<72&&Math.abs(u)<(v<-99?45:37))trees.splice(j,1)
  }
  Q.pad(0,-121,87,32,.289,walk);
  Q.pad(0,41,16,61,.31,walk);
  Q.pad(0,25,36,11,.32,walk);
  Q.pad(0,-39,65,95,.144,0x7b8b43);
  for(let j=0;j<18;j++)Q.pad(0,13+j*2.46,16,.046,.337,0xaf9f87);
  for(let j=-3;j<=3;j++)Q.pad(j*2.27,41,.04,61,.339,0xc1af98);
  const stoneSkin=0xc9b59a,bronze=0x8e6d47;
  withFinish(14,()=>Q.box(0,-139,23,25,.11,18,0x627f8d));
  withFinish(15,()=>{
   for(let k of [-1,1])Q.box(k*10.5,-139,2.46,28,.24,19.7,stoneSkin);
   Q.box(0,-139,23.44,27,18.11,1.22,stoneSkin)
  });
  Q.box(0,-127,19.16,8,18.33,1.94,bronze);
  Q.box(0,-136,21,24,20.3,.19,0x808f70);
  for(let j=-5;j<=5;j++)Q.box(j*1.77,-126.44,.115,.43,.17,18.07,0x383738);
  for(let j=0;j<5;j++)Q.box(0,-126.43,19,.39,4.6+j*3.33,.19,0x484039);
  Q.doors(0,-126.38,8,.71,3.95);
  for(let i=0;i<4;i++)Q.box(0,-125+i*.57,18+i*.66,.6,.19,.63-i*.15,stone);
  for(let k of [-1,1]){
   const [x,y]=Q.xy(28*k,-138);
   const W=atelier(x,y,q-k*.064);
   withFinish(14,()=>W.box(0,0,32.5,24,.24,15.7,0x637f94));
   W.box(0,0,34,26,15.94,.79,stoneSkin);
   W.pad(0,0,32,24,16.76,0x829052);
   for(let j=-8;j<=8;j++)W.box(j*2,12,.144,.28,.24,15.79,0x524339);
   for(let j=-2;j<=2;j++)W.box(j*7.72,12,.76,1.76,.24,15.79,stoneSkin);
   for(let z of [4.8,10.3,14.4])W.box(0,12,32.89,.35,z,.58,bronze);
   for(let j=0;j<8;j++){
    let u=k*(6+j*5),v=-106-rnd()*11;
    if(j>0)tree(...Q.xy(u,v),.56+.27*rnd());
    Q.bed(u,v,4.76,2.51,16,.31)
   }
   link(...Q.xy(0,10),...Q.xy(k*45,-42),3.1,walk,.253);
   link(...Q.xy(-k*36,-72),...Q.xy(k*32,-22),2.8,walk,.255);
   for(let j=0;j<6;j++){
    const v=12+j*7.34;
    const u=k*(j<3?13.22:8.44);
    Q.bed(u,v,7.2,6.98,51,.345);
    if(j!==3&&j!==5)Q.bollard(k*(j<3?8.78:4.24),v,.335);
    if(j===0||j===4)tree(...Q.xy(u+k*.56,v+1.8),j===0?.44:1);
    if(j%2===0)Q.box(k*(j<3?9.35:5.12),v+1.34,.67,3.45,.34,.47,stoneSkin)
   }

  }
  Q.box(-10,19.1,8.61,13,.31,.53,stoneSkin);
  Q.box(-10,19.1,7.7,12.11,.84,.31,0xbeb1a3);
  for(let j=0;j<3;j++)Q.banner(-11.8+j*1.65,23-j*4.73,11.96,['US','CO','NASA'][j],3.17,1.15);
  Q.box(3.4,7.8,6,.81,.24,.51,0xd2bda2);

  // Glazed welcome booth with a stone base and a separate cycling path.
  const ga=Math.atan2(-348,-533),G=atelier(539,-397,ga);
  G.pad(0,0,76,124,.18,0x888753);
  G.pad(0,0,16,130,.355,0x545252);
  G.pad(0,0,16,37,.365,0x5d5c58);
  G.box(0,0,3.46,13,.38,.21,stoneSkin);
  withFinish(15,()=>{
   G.box(0,0,2.86,7,.59,1.11,0xcab595);
   G.box(0,0,2.86,7,3.25,1.09,0xcab595)
  });
  withFinish(1,()=>G.box(0,0,2.821,6.937,1.7,1.55,0x536a71));
  for(let i=-4;i<=4;i++){
   if(i%2===0)G.box(i*.32,3.43,.041,.12,1.7,1.56,0x443d37);
   for(let k of [-1,1])G.box(k*1.335,i*.85,.13,.082,1.66,1.76,0x443d37)
  }
  G.box(0,-.4,18,7.9,4.32,.2,0x97724f);
  G.box(0,-.4,18.2,8,4.52,.31,0x444443);
  for(let k of [-1,1]){
   G.box(k*1.65,0,.21,6.5,.58,3.78,0x8c8173);
   G.box(k*8,0,.79,4.6,.28,3.6,stoneSkin);
   G.box(k*8,0,.16,2.2,3.88,.52,dark);
   G.pad(k*13,0,3.1,132,.327,walk);
   G.pad(k*8.91,0,2.85,134,.354,0x544e49);
   G.pad(k*7.48,0,.16,132,.387,stoneSkin);
   G.box(k*1.48,-5,.41,.43,.59,1.13,dark);
   G.box(k*4.11,-5,5.16,.11,1.48,.15,white);
   for(let j=0;j<6;j++)G.box(k*(2.09+j*.81),-5,.33,.13,1.48,.16,0xb13f33);
   for(let j=0;j<13;j++){
    const v=j*9.1-55;
    G.bed(k*10.92,v,1.32,9.07,20,.352);
    G.bed(k*15.83,v,2.36,9.06,25,.333);
    if(Math.abs(v)>8)G.bed(k*6.8,v,1.09,9.08,18,.379);
    if(j%2===0){
     G.box(k*11.61,v,.115,.116,.32,5.23,dark);
     G.box(k*10.94,v,1.51,.36,5.49,.18,dark);
     G.box(k*10.63,v,.62,.32,5.47,.05,0xf7d185)
    }
    for(let n=0;n<3;n++)tree(...G.xy(k*(17+rnd()*16),v+rnd()*8-4),.61+.93*rnd())
   }
   for(let j=0;j<3;j++)G.box(k*(16+4*j),-1,3.92,1.1,.15,3.92-j*.7,stoneSkin);
   G.box(k*14.4,-1,.87,1.2,.2,5.12,0x65523a)
  }
  for(let j=0;j<5;j++)G.bed(0,11+j*8.04,2.66,8.04,40,.374);
  for(let [x,y,c] of [[-4.38,4.7,0x526478],[4.25,-23,0x812c2e],[-4.18,-32,0x474c50]])motorcar(...G.xy(x,y),.36,ga+pi,c);

  // Residential commons with window reveals, cafe tables and overhead lights.
  const angle=hub+1.5*pi/5+.145,da=angle+pi/2,D=atelier(...pt(angle,347),da);
  for(let j=trees.length-1;j>=0;j--){
   let u=trees[j][0]-pt(angle,347)[0],v=trees[j][1]-pt(angle,347)[1];
   const [x,y]=axis(0,0,u,v,-da);
   if(Math.abs(x)<13&&y>0&&y<36)trees.splice(j,1)
  }
  D.pad(0,11.4,29,40,.39,walk);
  D.pad(0,10,21,30,.417,0x8a805d);
  D.pad(4.21,10,3.12,36,.439,0xc6b698);
  D.pad(-2.1,23.3,7.45,7.49,.426,0xb2a977);
  for(let [cx,cy,rot,w,n] of [[0,-5.58,0,30,4],[12.45,10,pi/2,31,4],[-13.5,10,-pi/2,31,3]]){
   const U=atelier(...D.xy(cx,cy),da+rot);
   withFinish(15,()=>U.box(0,0,w,.53,.23,n*4.2+1.26,0x967962));
   for(let j=0;j<8;j++){
    const x=(j-3.5)*w/8;
    if(j%3===0)U.box(x,0,w/8,.61,.31,n*4.2+1.22,0x8c8780);
    for(let i=0;i<n;i++){
     if(!i&&(j===3||j===4))continue;
     let z=1.24+4.2*i;
     U.box(x,.37,2.35,.37,z,2.62,0x352f2d);
     withFinish((i+j)%4===0?11:14,()=>U.box(x,.56,2.19,.041,z+.089,2.42,(i+j)%4===0?0xf8c77d:0x566476));
     U.box(x,.61,.079,.075,z+.09,2.43,0x373334);
     U.box(x,.56,2.47,.23,z-.09,.17,0xa69b89)
    }
   }
   U.doors(0,.5,4,.37,3.3)
  }
  for(let u of [-11.64,1.6,9.5])for(let v of [-1,8.1,17,26]){
   D.bed(u,v,2.1,6.3,31,.45);
   if(v!==26&&u!==1.6)tree(...D.xy(u,v),.87+rnd()*.67);
   if(v!==26)D.fixture(u,v+2,u===9.5?4.9:1,.46)
  }
  for(let v of [1.6,8.8,16]){
   for(let k of [-1,1])D.box(-4+k*5.81,v,.113,.113,.41,4.25,0x4e463d);
   const wire=t=>D.p(-9.8+11.6*t,v,4.65-.93*sin(t*pi));
   for(let j=0;j<18;j++){
    const p=wire(j/18),q=wire((j+1)/18);
    quad(p,q,[q[0],q[1],q[2]-.032],[p[0],p[1],p[2]-.032],0x302c22);
    disk(p[0],p[1],.058,.059,p[2]-.135,.124,0xf7d185,0,white,6)
   }
   for(let u of [-7.3,-2.38]){
    D.pad(u,v,4.69,5.4,.463,0xb6a68a);
    disk(...D.xy(u,v),.14,.14,.473,.67,0x453d32);
    disk(...D.xy(u,v),.92,.92,1.14,.098,0x987751);
    for(let j=0;j<4;j++){
     const a=j*pi/2,chair=atelier(...D.xy(u+1.24*cos(a),v+1.24*sin(a)),da+a-pi/2);
     chair.box(0,0,.47,.43,.47,.47,0x796955);
     chair.box(0,.24,.49,.096,.65,.68,0x514437)
    }
   }
  }

  // Planted walk, cycle racks and outdoor furniture at the residential court.
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    const v=13+j*6.81,u=k*(j<3?8.41:4.23);
    if(j===3||j===5)Q.bollard(u,v+1.26,.33);
    if(j!==3)Q.stone(u+k*(1.4+rnd()*1.55),v+rnd()*.58,.35,.51+.48*rnd())
   }
   for(let j=0;j<3;j++){
    const u=k*(7.4+j*4);
    Q.bush(u,6.9,.74,.24,j);
    Q.bush(u+.68,6.2,.46,.24,j)
   }
   for(let j=0;j<7;j++){
    let t=j*9.11-22;
    G.stone(k*10.91,t+.12,.36,.35+.23*rnd());
    G.stone(k*15.44,t-1,.34,.49+.52*rnd());
    G.box(k*13,t,2.73,.019,.335,.009,0x8a7866)
   }
   G.box(k*1.53,0,.09,7.01,1.51,.19,0x9b927e);
   G.box(k*1.53,0,.09,7.01,3.2,.16,0x494239);
   for(let j=0;j<4;j++)G.box(k*4.3,-3+j*1.79,2.04,.14,4.286,.042,0xf7d185);
   for(let j=0;j<11;j++)G.pad(k*4.01+(j-5)*.493,-9,.245,2.1,.379,0xd1c6aa)
  }
  for(let j=0;j<5;j++)G.box(8.89,25+j*6,.079,4,.353,.023,0xdbc8a3);
  G.box(-.76,3.45,.079,.14,1.7,1.65,0x413d37);
  for(let k of [-1,1]){
   const u=8.89,v=20+k*.49;
   arc(...G.xy(u,v),.266,.058,.372,0,0xe9dabc);
   G.pad(u,v*.5+10,.042,.53,.374,0xe9dabc)
  }
  for(let [u,v,x,y] of [[-.33,.19,0,.46],[-.33,.19,.27,.19],[.27,.19,.17,-.32],[.17,-.32,-.21,-.32],[-.21,-.32,0,.46],[0,.46,.27,.19]])link(...G.xy(8.89+u,20+v),...G.xy(8.89+x,20+y),.048,0xeee5d5,.375);
  G.pad(8.89,17,.19,1.73,.381,0xe7ddc3);
  tri(G.p(8.89,15.51,.382),G.p(8.47,16.64,.382),G.p(9.32,16.64,.382),0xe6dbc2);
  D.pad(6.97,18.4,3.21,6.2,.459,0xb7a78e);
  for(let j=0;j<6;j++){
   const u=6.89,v=16.1+j*.87;
   D.cycle(u,v,.47,[0x567684,0x2b3f47,0x993c31,0x865533,0x4d607c,0x3a3e44][j]);
   for(let k of [-1,1])D.box(u+k*.26,v+.17,.053,.06,.46,.79,0x424344);
   D.box(u,v+.17,.55,.068,1.24,.062,0x424344)
  }
  for(let v of [1.6,8.8,16])for(let u of [-7.3,-2.38]){
   for(let k of [-1,1]){
    disk(...D.xy(u+.19*k,v-.35),.076,.076,1.24,.159,k===1?0xefead8:0x483d36,0,0x63422a,12);
    disk(...D.xy(u+.53*k,v+.19),.15,.15,1.238,.022,0xded7c3,0,0xded7c3,16)
   }
   D.box(u,v,.091,.091,1.24,.19,0xf7d185);
   for(let j=0;j<4;j++){
    const a=j*pi/2,chair=atelier(...D.xy(u+1.24*cos(a),v+1.24*sin(a)),da+a-pi/2);
    chair.box(0,0,.49,.44,.92,.086,0x494647);
    chair.box(0,.19,.42,.051,1.035,.234,0x655e56);
    for(let k of [-1,1])chair.box(k*.238,0,.04,.38,1.12,.045,0x423d37)
   }
  }
  for(let k of [-1,1]){
   for(let j=0;j<3;j++){
    const v=17+j*3.9;
    if(k<0)D.stone(1.41,v,.465,.54+rnd()*.28);
    else D.stone(9.41,v,.465,.46+rnd()*.36)
   }
   if(k<0)for(let j=0;j<6;j++)D.box(4.24,15+j*2.19,3.07,.026,.44,.015,0x948877);
   for(let j=0;j<2;j++){
    D.box(1.51+k*1.07,3+j*8.15,.22,6,.438,.34,0xab9c82);
    D.box(1.51+k*1.07,3+j*8.15,.31,6.21,.778,.081,0xcbb896)
   }
  }
  for(let u of [-9.41,-4.71])for(let v of [-1.36,11.57])D.box(u,v,.26,.26,.44,4.82,0x76512c);
  for(let u of [-9.41,-4.71])D.box(u,5.12,.36,13.72,5.23,.32,0x704927);
  for(let j=0;j<22;j++)D.box(-7.49,-1.42+j*.62,6.75,.19,5.55,.21,0x8d653d);
  D.seat(-2.19,-2.36,.43,3.41);D.seat(8.01,3.65,.44);
  D.bollard(2.58,21.62,.45);D.bollard(8.92,21.6,.45);
  D.bed(-2.6,22.1,6.86,4.18,105,.44);
  for(let j=0;j<11;j++)D.stone(-5.92+j*.68,20.37+rnd()*.19,.466,.24+.19*rnd());
  D.bed(7.49,23.55,3.23,2.59,42,.463);
  for(let j=0;j<8;j++)D.bush(1.52+rnd()*.92,19.13+j*.92,.61,.45,j%3);
  for(let k of [-1,1]){
   for(let i=0;i<7;i++){
    let y=14+i*4.4;
    G.pad(k*13,y,2.91,.033,.343,0x8c7e69);
    G.bush(k*10.87,y-.42,.44,.38,i%3);
    G.bush(k*10.69,y+.32,.49,.38,i%3);
    G.pad(k*6.15,y,.094,4.4,.39,0xc7ae85)
   }
   G.box(k*1.51,.12,.67,7.42,1.56,.12,0xbfa478);
   for(let j=0;j<3;j++){
    const v=12+j*6.41;
    G.pad(k*8.92,v,.078,2.24,.394,0xe5d9bd);
    lampPool(...G.xy(k*9.47,v),4.42,.48)
   }
   G.box(k*4.76,3.494,7.41,.035,4.39,.072,0xf7d185);
   G.box(k*4.76,3.54,7.43,.068,4.73,.088,0x725530);
   for(let j=0;j<6;j++){
    const u=k*(6.6+j*4.58),v=-12-12.1*j;
    Q.bed(u,v,4.2,1.41,14,.279);
    Q.box(u,v+.77,3.84,.44,.27,.46,0xb3a48c);
    Q.box(u,v+.77,3.98,.51,.73,.063,0xe3d5bc)
   }
   for(let j=0;j<5;j++){
    const u=k*(5.33+.66*rnd()),v=32.31+4.11*j;
    Q.bush(u,v,.51,.34,j%3);
    Q.stone(u+.31,v-.33,.348,.52);
    lampPool(...Q.xy(k*4.29,v),2.48,.56)
   }
   if(k>0)for(let j=0;j<8;j++)Q.box(-10,26.61-.18*j,8.8,.171,.28,.042+j*.068,stoneSkin)
  }
  for(let i=0;i<12;i++){
   const x=-10.14+i*1.08;
   for(let u of [2.39,9.55,17.06]){
    const z=4.04-.61*sin((x+10.14)*pi/11.88);
    D.beam([x,u,z],[x+1.08,u,4.04-.61*sin((x+11.22)*pi/11.88)],.021,0x493a30,5);
    disk(...D.xy(x,u),.068,.068,z-.15,.121,0xf7d185,0,0xf7d185,8)
   }
  }
  for(let x of [-10.14,1.74]){
   D.box(x,9.75,.06,15.1,4.05,.071,0x5b5146);
   for(let v of [2.39,17.06])D.box(x,v,.089,.091,.45,3.68,0x493a30)
  }
  for(let j=0;j<4;j++){
   const v=1.09+5.26*j;
   lampPool(...D.xy(-5.1,v),4.62,.64);
   D.box(-4.31,v,.75,3.14,.469,.16,0xa4957f);
   for(let i=0;i<9;i++)D.bush(-4.31,v+(i-4)*.34,.38,.627,i%3)
  }


  // Phase III, 1200 ft scale bar and radial street alignments. The long
  // parcels north of the fields and beyond the boulevard are reserved land.
  const plan=(x,y)=>[(x-518)*1.637,(y-1001)*1.637];
  const run=(points,fn)=>{for(let i=1;i<points.length;i++)fn(...points[i-1],...points[i],i)};
  // A continuous cross section with mitered corners. Use the same alignment
  // for pavement, shoulders, planted verges and the two creek banks.
  function ribbon(points,offset,width,z,c){
   let last;
   for(let i=0;i<points.length;i++){
    const [x,y]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const th=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const p=k=>[x-sin(th)*(offset+k*width*.5),y+cos(th)*(offset+k*width*.5),z];
    const edge=[p(-1),p(1)];
    if(last)quad(...last,edge[1],edge[0],c);
    last=edge
   }
  }
  function lineTrees(points,off,step=13,size=1){
   let dist=step*.5;
   run(points,(x,y,u,v)=>{
    const d=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);
    for(;dist<d;dist+=step){
     let [tx,ty]=axis(x,y,dist,off+(rnd()-.5)*1.25,a);
     tree(tx,ty,size*(.8+.34*rnd()))
    }
    dist-=d
   })
  }
  function avenue3(points,w,base=.21,avenue=false){
   ribbon(points,0,w+6,base-.032,walk);
   ribbon(points,0,w,base,asphalt);
   for(let side of [-1,1])ribbon(points,side*(w/2-.4),.16,base+.025,0xe8debe);
   if(avenue){
    ribbon(points,0,3.5,base+.023,curb);
    ribbon(points,0,2.94,base+.033,0x889452)
   }else ribbon(points,0,.23,base+.025,0xdfcd8f)
  }
  const trail=(pts,w=3.1,z=.146)=>ribbon(pts,0,w,z,0xc7ad87);
  const meadow=(pts,c,z)=>{const p=pts.map(([x,y])=>[x,y,z]);for(let j=2;j<p.length;j++)tri(p[0],p[j-1],p[j],c)};
  // Trace the undeveloped meadow, keeping the dotted future street grid
  // unbuilt. Two walking loops contour the northern and eastern site edges.
  const northRim=[[210,-1042],[247,-1042],[261,-984],[292,-931],[342,-884],[454,-816],[720,-674],[866,-590]];
  const parcel=[[0,-631],[97,-780],[172,-855],[258,-913],[337,-875],[452,-805],[692,-674],[390,-160],[220,-232],[-34,-461]];
  meadow(parcel,0x989654,.05);
  meadow([[389,-149],[720,-657],[851,-582],[434,99],[356,235],[238,312]],0xa7a060,.052);
  meadow([[-460,106],[-422,-158],[-261,-420],[-137,-661],[216,-1038],[257,-1030],[296,-925],[138,-758],[1,-620],[-213,-315]],0x7b8748,.047);
  meadow([[-249,342],[203,338],[347,245],[69,631],[-82,466]],0x92904c,.055);
  const main=[[371,-138],[539,-397],[720,-674],[810,-815],[904,-961]];
  const south=[[-695,229],[-552,229],[-461,226],[-397,237],[-308,263],[-238,292],[-161,343],[-99,409],[-30,492],[68,640]];
  const parkway=[[-392,-1203],[-428,-1050],[-452,-877],[-469,-640],[-485,-384],[-490,-178],[-496,-35],[-488,67],[-462,138],[-418,199],[-367,245]];
  const hwy=[[-65,757],[65,660],[167,552],[252,447],[367,272],[506,50],[704,-297],[877,-594],[1056,-881]];
  avenue3(main,16,.302);
  for(let k of [-1,1]){
   lineTrees([[394,-173],[484,-311]],k*17,10,1.14);
   lineTrees([[589,-473],[708,-654]],k*17,11,1.05);
   lineTrees([[739,-710],[902,-958]],k*17,19,.9)
  }
  avenue3(south,17,.222,true);avenue3(parkway,17,.226,true);avenue3(northRim,15,.226);
  avenue3(hwy,24,.242,true);
  for(let k of [-1,1])run(hwy,(x,y,u,v)=>{
   const d=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);
   for(let l=3;l<d-7;l+=18)link(...axis(x,y,l,k*6.6,a).slice(0,2),...axis(x,y,l+6,k*6.6,a).slice(0,2),.22,white,.272)
  });
  const [rx,ry]=pt(hub+pi,396);
  avenue3([[rx,ry],[-451,170],[-504,204],[-554,227]],13,.306);
  disk(rx,ry,29,29,.35,0,walk);disk(rx,ry,25,25,.37,0,asphalt);
  disk(rx,ry,14,14,.39,0,grass);lawnRing(rx,ry,9,5);
  const sLink=[[17,395],[19,416],[5,435],[-27,461],[-43,475]];
  avenue3(sLink,9,.31);lineTrees(sLink,10,11,.84);
  for(let p of [
   [[281,-914],[224,-896],[180,-875],[164,-851],[166,-789],[148,-735],[92,-704],[46,-639]],
   [[277,-909],[251,-904],[160,-775],[123,-675],[51,-637]],
   [[357,-110],[424,-55],[457,11],[450,74],[373,108]],
   [[368,109],[414,126],[455,135]],
   [[282,274],[300,327],[271,381],[235,413],[169,452],[121,471],[103,524],[42,506],[-50,478]],
   [[-338,-227],[-263,-331],[-216,-402],[-146,-529],[-103,-572],[-41,-621],[30,-640]],
   [[-420,-28],[-400,-101],[-373,-191],[-353,-222]]
  ])trail(p);
  for(let p of [northRim,south,parkway])lineTrees(p,15,22,.81);
  // Academic and residential courtyards open onto each radial connector.
  for(let i=0;i<10;i++)for(let r of [249,347]){
   if(i===8)continue;
   const b=hub+(i+.5)*pi/5,H=atelier(...pt(b,r),b+pi/2),s=r===347?12:8.5;
   disk(...H.xy(0,0),s,s,.211,0,0xe6cca8,0,0xe6cca8,24);
   arc(...H.xy(0,0),s-.7,.27,.229,0,0xba8763);
   H.pad(0,0,s*3.3,3.25,.223,walk);
   for(let k of [-1,1]){
    H.box(k*(s-2),-3.4,.86,3.27,.22,.38,0xada48b,walk);
    H.fixture(k*(s+.75),3.3,3.94,.17);
    for(let j of [-1,1])tree(...H.xy(k*(s-1),j*(s+1)),.78);
    for(let j=0;j<9;j++)H.bush(k*s*.73,(s-.88)*(j<4?-1:1)+rnd()*1.7,.29+.36*rnd(),.214,j%3)
   }
  }
  for(let j=0;j<10;j++){
   const t=hub+(j+.5)*pi/5;
   if(j===5||j===8)continue;
   const [x,y]=pt(t,165);
   disk(x,y,9.2,9.2,.26,0,0xe2bd8e,0,0xe2bd8e,24);
   arc(x,y,8,.54,.268,0,0xc89e71);
   link(...pt(t-.09,165),...pt(t+.09,165),3.2,walk,.285)
  }

  // Four unevenly oriented grass pitches, five tennis courts and the
  // trapezoidal indoor sports building in front of the outer field loop.
  meadow([[-15,-497],[15,-607],[110,-591],[205,-552],[305,-493],[227,-337],[131,-296],[-14,-324]],0x879b52,.115);
  const arcPts=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>pt(a+i*(b-a)/n,r));
  const loop=arcPts(490,-1.66,-.489,44);
  avenue3(loop,8,.244);
  avenue3([pt(-1.61,292),pt(-1.61,490)],7,.268);
  avenue3([[162,-250],[272,-409],[378,-578],[492,-797]],8,.281);
  for(let path of [
   [[-48,-489],[-69,-557],[-37,-621],[22,-642],[125,-622],[214,-584],[299,-531],[317,-501]],
   [[-83,-393],[-128,-438],[-137,-478],[-100,-487],[-40,-487]],
   [[-62,-391],[-59,-435],[-42,-482],[-8,-494]],
   [[8,-299],[9,-315],[36,-315],[77,-312],[89,-315]],
   [[33,-390],[50,-367],[66,-327]],
   [[100,-385],[99,-349],[96,-308],[80,-287]],
   [[-1,-399],[67,-391],[104,-386],[172,-360],[207,-344]],
   [[145,-474],[134,-438],[120,-400]],[[179,-596],[167,-555],[151,-549],[145,-527],[148,-509],[148,-469]],
   [[120,-400],[113,-391],[95,-352]],
   [[-28,-393],[-27,-473],[-18,-500],[-7,-590],[26,-645]]
  ])trail(path,3.5,.185);
  lineTrees([[-88,-457],[-52,-565],[1,-633],[106,-624],[186,-595],[294,-535]],6,13,1.1);
  function pitch(corners,practice){
   const [a,b,c,d]=corners.map(p=>plan(...p));
   const p=(u,v,z=.219)=>[0,1].map(j=>(a[j]*(1-u)+b[j]*u)*(1-v)+(d[j]*(1-u)+c[j]*u)*v).concat(z);
   const plot=(u,v,U,V,z,color)=>quad(p(u,v,z),p(U,v,z),p(U,V,z),p(u,V,z),color);
   plot(-.015,-.016,1.015,1.016,.176,0xb4ac74);
   plot(0,0,1,1,.182,0x537f36);
   for(let i=0;i<7;i++)plot(i/7,0,i/7+.5/7,1,.188,0x629247);
   // The earlier plan also marks two shorter training fields and a
   // curved outfield on the inner pitches. Keep both sets of lines legible.
   const marker=(u,v,U,V,width=.126)=>link(...p(u,v).slice(0,2),...p(U,V).slice(0,2),width,0xd3ce91,.201);
   if(practice==='pair')for(let mid of [.238,.678]){
    for(let k of [-1,1])marker(mid+.156*k,.103,mid+.156*k,.886);
    for(let j=0;j<=14;j++){
     const t=.103+j*.783/14;
     marker(mid-.156,t,mid+.156,t,j%2===0?.127:.091);
     if(j<14)for(let side of [-1,1])for(let l=1;l<=4;l++){
      const y=t+l*.783/70;
      marker(mid+side*.048,y,mid+side*.053,y,.087)
     }
    }
   }
   if(practice==='outfield'){
    marker(.13,.072,.91,.072);
    marker(.91,.072,.91,.844);
    let prev;
    for(let j=0;j<=32;j++){
     const t=pi+j*pi/64;
     const curr=[.91+.78*cos(t),.072-.772*sin(t)];
     if(prev)marker(...prev,...curr);
     prev=curr
    }
    for(let t of [0,1]){
     const u=.613+t*.257,v=.111+t*.253;
     marker(.613,v,.87,v,.15);
     marker(u,.111,u,.364,.15);
     for(let r of [.613,.87]){
      const [x,y]=p(r,v);
      slab(x,y,.38,.38,.188,.045,0xeae6cc,.493)
     }
    }
   }
   const line=(u,v,U,V)=>link(...p(u,v).slice(0,2),...p(U,V).slice(0,2),.185,0xeae8c9,.207);
   line(.5,.051,.5,.949);
   arc(...p(.5,.5).slice(0,2),8.6,.18,.205,0,0xeae8c9);
   for(let k of [-1,1]){
    const end=.5+.46*k;
    line(end,.051,end,.949);line(.04,.5+.449*k,.96,.5+.449*k);
    for(let [dx,dy] of [[.151,.29],[.052,.151]]){
     line(end-k*dx,.5-dy,end-k*dx,.5+dy);
     for(let j of [-1,1])line(end,.5+j*dy,end-k*dx,.5+j*dy)
    }
    const e=p(end,.5),l=p(end,.65),th=Math.atan2(l[1]-e[1],l[0]-e[0]);
    const net=atelier(e[0],e[1],th);
    for(let j of [-1,1]){
     net.box(j*3.57,0,.096,.096,.2,2.44,white);
     net.beam([j*3.57,0,2.61],[j*3.57,-k*1.47,.2],.038,rail,5);
     net.box(j*3.57,-k*.75,.08,1.5,.21,.097,rail)
    }
    net.box(0,0,7.24,.108,2.62,.102,white);
    for(let j=-8;j<=8;j++)net.beam([j*.414,0,2.61],[j*.414,-k*1.47,.21],.014,0xdcd6c7,3);
    for(let x of [.095,.905]){
     const pos=p(x,.5+.519*k),L=atelier(pos[0],pos[1],th-pi/2);
     L.box(0,0,.21,.21,.16,13.9,rail);L.box(0,0,2.63,.33,14.03,.22,dark);
     for(let j=-1;j<=1;j++)L.box(.83*j,.11,.68,.32,14.27,.53,0xe2dfd3)
    }
   }
  }
  pitch([[549,650],[610,662],[602,700],[540,691]]);
  pitch([[633,673],[692,702],[677,732],[619,705]]);
  pitch([[518,711],[597,724],[588,758],[516,752]],'pair');
  pitch([[621,733],[665,758],[644,784],[600,760]],'outfield');
  for(let [x,y,a,n] of [[15,-337,.024,2],[148,-325,.49,3]]){
   const C=atelier(x,y,a),w=n*17;
   C.pad(0,0,w+2,37,.178,0xa4a072);C.pad(0,0,w,35,.194,0x4d8160);
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*17;
    C.pad(u,0,10.97,23.78,.208,0x4e7373);
    C.pad(u,0,.095,12.8,.217,white);
    for(let k of [-1,1]){
     for(let v of [4.115,5.48])C.pad(u+k*v,0,.08,23.86,.219,white);
     C.pad(u,k*11.89,11.02,.08,.222,white);
     C.pad(u,k*6.4,8.22,.08,.221,white);
     C.box(u+k*6.41,0,.09,.09,.2,1.1,dark)
    }
    C.box(u,0,12.8,.042,1.22,.068,white);
    for(let j=1;j<=6;j++)C.box(u,0,12.8,.024,.23+.14*j,.021,dark)
   }
   for(let k of [-1,1]){
    for(let j=0;j<=n*4;j++)C.box(-w/2+w*j/(n*4),k*17.5,.104,.104,.18,3.11,dark);
    for(let j=-4;j<=4;j++)C.box(k*w/2,3.5*j,.104,.104,.18,3.11,dark);
    for(let j=0;j<=7;j++){
     C.box(0,k*17.5,w,.05,.28+.43*j,.04,dark);
     C.box(k*w/2,0,.05,35,.28+.43*j,.04,dark)
    }
   }
  }
  {
   const shell=[[519,824],[568,828],[559,869],[521,865]].map(p=>plan(...p));
   const ring=z=>shell.map(p=>p.concat(z));
   withFinish(14,()=>connect(ring(.2),ring(10.4),0x456d83));
   connect(ring(10.4),ring(11.76),stone);quad(...ring(11.76),0xe4e5db);
   for(let i=0;i<4;i++){
    const [x,y]=shell[i],[u,v]=shell[(i+1)%4],a=Math.atan2(v-y,u-x);
    const d=Math.hypot(u-x,v-y);
    for(let j=0;j<Math.ceil(d/5);j++){
     const p=axis(x,y,j*d/Math.ceil(d/5),0,a);
     slab(p[0],p[1],.55,.8,.2,10.6,stone,a)
    }
    for(let z of [3.8,8.7,11.7])slab((x+u)/2,(y+v)/2,d,.69,z,.33,z===11.7?stone:rail,a);
   }
   const H=atelier(39,-253,.098);
   for(let i=-2;i<=2;i++){
    H.box(i*10.22,1,2.3,42,11.79,.3,rail);
    for(let j=-3;j<=3;j++)H.pad(i*10.22,j*5.77,1.96,5.19,12.1,0xabc3ce)
   }
   H.box(0,31,30,10,.2,6.5,glass,stone);
   H.box(0,36,22,5.8,4.9,.41,stone);
   H.doors(0,36.3,6,.255);
   H.pad(0,41,36,11,.219,walk);
   H.box(0,36.11,18,.24,5.58,.95,dark);
   signage('ATHLETICS',...H.p(0,36.25,5.58),7.4,.68,.098,white)
  }
  for(let [x,y,a] of [[17,-532,.12],[162,-535,.29],[-44,-421,-.08]]){
   const H=atelier(x,y,a);
   H.pad(0,0,22,16,.203,walk);H.box(0,0,14,9,.214,4.1,0xb69165);
   H.box(0,0,15.3,10.5,4.31,.54,rail,0x647988);
   H.box(-2,0,3,2.1,4.86,.66,stone);H.doors(0,4.51,2,.229)
  }
  // The northeast extension has two solar-roofed court complexes, a
  // gabled activities hall, an outer parking crescent and a garden walk.
  for(let j=trees.length-1;j>=0;j--){
   const [x,y]=trees[j],t=Math.atan2(y,x),r=Math.hypot(x,y);
   if(t>-1.64&&t<-.38&&r>302&&r<421&&(t<-.985||r>395))trees.splice(j,1)
  }
  for(let t of [-.821,-.616]){
   const a=t+pi/2,C=atelier(...pt(t,441),a);
   C.pad(0,0,92,72,.141,0x92a05b);
   for(let [u,v,w,d,r] of [[0,-22,77,17,0],[-29,9,43,17,pi/2],[29,8,41,17,pi/2],[16,24,18,12,0]]){
    const B=atelier(...C.xy(u,v),a+r);
    block(...C.xy(u,v),w,d,3,a+r,0xc9c5b8,0x769297);
    for(let i=0;i<3;i++){
     const z=15.982+i*.04;
     B.box(w*.17,2.7*(i-1),w*.46,2.51,z,.134,0x859bae,0x304a61);
     for(let k=-2;k<=2;k++)B.pad(w*(.17+.076*k),2.7*(i-1),.12,2.46,z+.142,0x879da2)
    }
   }
   C.pad(0,8,5,78,.215,walk);C.pad(0,8,45,4,.219,walk);
   disk(...C.xy(0,8),10,10,.225,0,walk);disk(...C.xy(0,8),4,4,.242,0,0xa7ae61);
   tree(...C.xy(0,8),.78);
   for(let k of [-1,1])for(let j=0;j<4;j++){
    tree(...C.xy(k*14,j*9-6),.93);
    C.fixture(k*10,j*9-6,3.53,.18)
   }
   link(...C.xy(-44,-51),...C.xy(-44,44),5,walk,.215)
  }
  {
   const t=-.946,A=atelier(...pt(t,443),t+pi/2);
   A.box(0,0,23,68,.27,7.76,glass);A.box(0,0,24,69,7.91,.72,stone);
   for(let k of [-1,1]){
    quad(A.p(0,-35,11.8),A.p(12.56*k,-35,8.6),A.p(12.56*k,35,8.6),A.p(0,35,11.8),0xa8b7c3);
    tri(A.p(-12.56,35*k,8.6),A.p(12.56,35*k,8.6),A.p(0,35*k,11.8),glass);
    for(let j=-5;j<=5;j++)A.box(11.58*k,j*6,.35,.37,.18,8.2,stone)
   }
   A.doors(0,34,4,.28)
  }
  for(let [t,len] of [[-.91,66],[-.65,85]]){
   const p=pt(t,526),a=t+pi/2;
   parking(...p,len,45,a);ray(t,493,521,6,asphalt,.269);
   lineTrees([pt(t-.077,554),pt(t+.077,554)],0,11,.79)
  }
  for(let d of [405,478])for(let t=-.953;t<-.477;t+=.031)tree(...pt(t,d),.72+.36*rnd());

  for(let p of [[[4,-586],[133,-580],[224,-541],[285,-511]],[[9,-505],[31,-569]],[[180,-542],[158,-499]],[[-5,-472],[-10,-410]],[[131,-448],[121,-412]],[[36,-363],[39,-316]],[[101,-373],[89,-321]],[[236,-409],[185,-440]]])lineTrees(p,0,14,.69);
  for(let [x,y] of [[-48,-460],[148,-458],[158,-569],[108,-368]]){
   for(let i=0;i<6;i++)tree(x+rnd()*7-4,y+rnd()*11-6,.58+.4*rnd())
  }

  // The East Fork follows the west side of the development. A path on each
  // bank joins the reserve, with a shallow arched footbridge across the run.
  {
   const P=atelier(-355,-285,-2.53);
   const curve=v=>.42*sin(v*.32)-.71*sin(v*.107)-.47*sin(v*.047);
   const bank=(k,v)=>curve(v)+k*(1.28+.23*sin(.32*v+k)+.17*sin(v*.815));
   const pathX=(k,v)=>curve(v)*.52+k*(5.87+.174*cos(v*.23))+.47*sin(v*.16)-.26*sin(v*.283);
   const bends=[
    [P.xy(0,-70),[-407,-200],[-409,-168],[-439,-121],[-438,-89],[-457,-37],[-463,14],[-456,51],[-444,95],[-423,137]],
    [P.xy(0,70),[-275,-383],[-254,-426],[-221,-493],[-171,-554],[-140,-624],[-87,-691],[-51,-725],[-35,-752],[21,-800],[88,-895],[159,-943],[196,-1007],[233,-1035]]
   ];
   for(let pts of bends){
    ribbon(pts,0,56,.094,0x718042);ribbon(pts,0,19,.113,0x8e914f);
    ribbon(pts,0,6.5,.125,0x948561);
    withFinish(5,()=>ribbon(pts,0,3.5,.141,0x5c827d));
    for(let k of [-1,1]){
     ribbon(pts,k*6.4,3.2,.151,0xcbaf88);
     lineTrees(pts,12*k,9,1.1);lineTrees(pts,22*k,11,1.23)
    }
    run(pts,(x,y,u,v)=>{
     for(let j=0;j<Math.hypot(u-x,v-y)/3.6;j++){
      const f=rnd(),x0=x+(u-x)*f,y0=y+(v-y)*f;
      const k=j%2?1:-1,rot=Math.atan2(v-y,u-x);
      const [tx,ty]=axis(x0,y0,0,k*(11+rnd()*17),rot);
      tree(tx,ty,.76+.55*rnd());
      const [bx,by]=axis(x0,y0,0,k*(2.3+rnd()*2.1),rot);
      shrub(bx,by,.13,1.7+rnd()*1.2,.37+.94*rnd(),j%3)
     }
    })
   }
   const section=v=>{
    const l=bank(-1,v),r=bank(1,v),a=pathX(-1,v),b=pathX(1,v);
    return [[a-23,.086],[a-2.12,.126],[a-1.83,.188],[a-1.7,.208],[a+1.7,.208],[a+1.83,.188],[a+2.12,.134],
      [l-.65,.272+.102*sin(v*.4)],[l+.13,.074],[l-.12,.121],[r+.12,.121],[r-.13,.081],[r+.77,.295+.091*cos(.72*v)],
      [b-2.02,.133],[b-1.64,.198],[b+1.64,.198],[b+2.08,.132],[b+23,.082]].map(([x,h])=>P.p(x,v,h))
   };
   let prev=section(-70);
   const shades=[0x859051,0x957952,0x99815e,0xd2b793,0xab855e,0x8d714c,0x8e753d,0x977e55,0x887557,0x547b76,0x897354,0x9a825a,0x929446,0x9f855a,0xd3b68a,0x8e7654,0x7b8d42];
   for(let i=1;i<=224;i++){
    const v=-70+i*.625,pts=section(v);
    for(let j=0;j<pts.length-1;j++){
     const color=shades[j],draw=()=>quad(prev[j],prev[j+1],pts[j+1],pts[j],color);
     if(j===9)withFinish(5,draw);else draw()
    }
    prev=pts;
    for(let k of [-1,1]){
     const edge=bank(k,v),out=pathX(k,v)+k*2.27;
     if(Math.abs(v)>2.28){
      if(i%3===0||Math.abs(v-11)<18){
       const r=.15+rnd()*.46;
       P.stone(edge+k*(rnd()-.3),v,.072,r)
      }
      const close=v>-11&&v<29;
      for(let j=0;j<(close?7:2);j++){
       const x=j%3?edge+k*(.56+.84*rnd()):out+k*1.13*rnd();
       if(k*x<k*pathX(k,v)-1.79||k*x>k*pathX(k,v)+1.8)P.bush(x,v+rnd()*.48,.32+.8*rnd(),.171,j===2?2:j%2)
      }
      if(close){
       for(let j=0;j<8;j++){
        const x=edge+k*(.41+rnd()*.78),y=v+.4*rnd(),r=.08+rnd()*.27;
        tri(P.p(x-.012,y,.179),P.p(x+.011,y,.178),P.p(x+.5*r*sin(i+j),y-.17,r+.2),[0xc7954d,0xf3c876,0x9b9247,0x7b8143][j%4])
       }
       for(let j=0;j<5;j++){
        const x=edge+k*(rnd()-.71),y=v+.42*rnd();
        tri(P.p(x-.08,y,.125),P.p(x+.1,y,.125),P.p(x+.02,y+.035,.126),j%3?0x899683:0xcbbba1)
       }
      }
     }
     if(i%8===0){
      const u=pathX(k,v)+k*(3.3+rnd()*4.7);
      if(Math.abs(v)>4.5)tree(...P.xy(u,v),.49+rnd()*.58);
      tree(...P.xy(u+k*(5+rnd()*11),v+rnd()*4),.55+.82*rnd())
     }
    }
   }
   for(let i=0;i<48;i++){
    const v=21.7-rnd()*27,u=curve(v)+(rnd()-.5)*2.69;
    P.stone(u,v,.037,.11+rnd()**3*.33)
   }
   // Weathering steel girders, transverse timber decking and cable handrails.
   const right=pathX(1,0)-1.36,left=pathX(-1,0)+1.36;
   const bridge=(f,v,h)=>[left+(right-left)*f,v,.216+.755*sin(pi*f)+h];
   for(let i=0;i<42;i++){
    const a=i/42,b=(i+.94)/42;
    const [A,B,C,D]=[bridge(a,-1.88,0),bridge(a,1.88,0),bridge(b,1.88,0),bridge(b,-1.88,0)].map(p=>P.p(...p));
    quad(A,B,C,D,[0x94633e,0x936649,0xa8774c,0x936440,0xa47851][i%5]);
    for(let k of [-1,1]){
     const lo=(t,z)=>P.p(...bridge(t,1.872*k,z));
     quad(lo(a,-.21),lo(a,-.004),lo((i+1)/42,-.004),lo((i+1)/42,-.21),0x583d31)
    }
   }
   for(let k of [-1,1]){
    for(let i=0;i<=10;i++){
     const f=i/10,[x,y,h]=bridge(f,1.74*k,0);
     P.box(x,y,.084,.133,h-.165,1.31,0x58382b);
     for(let z of [.18,1.02])P.box(x,y+k*.071,.044,.023,h+z,.053,0xaea393);
     if(!i)continue;
     for(let z=1;z<=7;z++){
      const height=z*.169,r=z===7?.064:z===1?.042:.019;
      P.beam(bridge(f-.1,1.74*k,height),bridge(f,1.74*k,height),r,z===7?0x936745:0x492c27,z===7?6:4)
     }
    }
    for(let f of [.17,.83]){
     const [x,y,h]=bridge(f,k*1.4,-.13);
     P.box(x,y,.48,.51,.03,h,0x837969)
    }
   }
   for(let k of [-1,1])for(let y of [4.4,12.5,27.5]){
    const u=pathX(k,y)+2.05*k;
    P.bollard(u,y,.208);
    if(y===12.5){
     const S=atelier(...P.xy(u+k*.7,y-2.6),-2.53-k*pi/2);
     S.pad(0,0,3.65,2.33,.221,0xc5ae89);S.seat(0,0,.226)
    }
   }
   trail([P.xy(-5.6,0),[-335,-276],[-310,-252]],3.4,.214);
   trail([P.xy(5.7,0),[-388,-301],[-439,-304],[-483,-312]],3.4,.216)
  }

  // The night plate shows an open observing terrace rather than a dome.
  // Its exact roof is not labelled. Place it over the western academic hall.
  {
   const h=20.54,ox=6.4,oy=-132.5;
   const O=atelier(...Q.xy(ox,oy),q);
   const steel=0x393638,frame=0x2b2929,trim=0x8b8176,brass=0xba9561;
   const box=(x,y,w,d,z,t,c,top=c)=>O.box(x,y,w,d,h+z,t,c,top);
   const diskZ=(x,y,r,z,d,col,top=col,n=32)=>disk(...O.xy(x,y),r,r,h+z,d,col,0,top,n);
   box(-6.4,-3.6,20.96,23.96,-.078,.078,0x877862,0xad9d8c);
   for(let i=-16;i<=3;i++)O.pad(i,-3.6,.014,23.96,h+.008,0x7b6f62);
   for(let i=-15;i<=8;i++)O.pad(-6.4,i,20.96,.015,h+.007,0x796e66);
   // Glazed stair pavilion, low parapet and a timber-trimmed steel rail.
   withFinish(14,()=>box(-10.04,-2.6,13.28,11.8,0,3.14,0x46515e));
   box(-10.04,-2.6,13.53,12.22,3.11,.68,steel,0x716d68);
   box(-10.04,-2.6,13.65,12.36,3.75,.14,frame);
   box(-10.04,-2.6,13.61,12.3,3.21,.073,0x594d41);
   for(let i=0;i<=10;i++){
    const v=-8.5+i*1.18;
    box(-3.38,v,.12,.074,0,3.13,frame);
    if(i%2===0&&i>0){
     withFinish(11,()=>box(-3.34,v-.54,.028,.93,2.38,.58,0xdab384));
     box(-3.317,v-.54,.037,.094,2.36,.61,frame)
    }
   }
   for(let z of [.15,2.33,3.05])box(-3.36,-2.6,.12,11.84,z,.093,frame);
   for(let k of [-1,1]){
    const x=-6.4+10.29*k,y=-3.6+11.85*k;
    box(x,-3.6,.23,23.9,0,.38,trim);
    box(-6.4,y,20.74,.23,0,.38,trim);
    box(x,-3.6,.15,23.9,1.11,.07,trim);
    box(-6.4,y,20.74,.15,1.11,.07,trim);
    for(let z of [.44,.61,.78,.95]){
     box(x,-3.6,.015,23.9,z,.016,steel);
     box(-6.4,y,20.74,.015,z,.016,steel)
    }
    for(let i=-5;i<=5;i++){
     const v=-3.6+i*2.37,u=-6.4+i*2.058;
     box(x,v,.113,.096,.38,.75,steel);
     if(Math.abs(i)<5)box(u,y,.085,.115,.38,.75,steel);
     if(i%2===0){
      for(let [u0,v0] of [[x-.064*k,v],[u,y-.074*k]]){
       box(u0,v0,.154,.158,.65,.24,frame);
       withFinish(18,()=>box(u0,v0,.165,.169,.72,.128,0xff342f));
       if(v0< -4&&u0>-4)for(let j=0;j<4;j++){
        const x=u0+(u0>3?-1.31:0),y=v0+(v0< -13?1.13:0),r=.91-.123*j;
        disk(...O.xy(x,y),r*1.38,r,h+.012+j*.002,0,[0xa18377,0xb37f71,0xc17665,0xd66f58][j],0,[0xa18377,0xb37f71,0xc17665,0xd66f58][j],12)
       }
      }
     }
    }
   }
   for(let [u,v,d] of [[3.21,-2.9,1.9],[3.21,-8.67,2.34],[-2.91,-6.12,1.74],[-2.9,1.16,2.47],[3.19,-13.28,2.41]]){
    box(u,v,.86,d,.014,.48,0x6a5b50);
    box(u,v,.8,d-.08,.493,.015,0x3a3027);
    for(let j=0;j<29;j++)O.bush(u+(rnd()-.5)*.58,v+(rnd()-.5)*(d-.19),.14+.27*rnd(),h+.51,j%5===0?1:0)
   }
   // Pier, levelling bolts, inclined equatorial head, main optical tube and
   // the much smaller finder. Each section shares a single physical axis.
   const cx=-.51,cy=-3.52;
   diskZ(cx,cy,.393,.014,.508,0x938375,0xb4a494,48);
   for(let [r,z,d,c] of [[.292,.522,.071,frame],[.235,.593,.034,steel],[.09,.627,.506,frame],[.126,1.1,.061,steel],[.134,1.16,.023,trim],[.105,1.183,.124,frame]])diskZ(cx,cy,r,z,d,c);
   for(let j=0;j<10;j++){
    const x=cx+.211*cos(j*tau/10),y=cy+.211*sin(j*tau/10);
    diskZ(x,y,.021,.614,.062,steel,brass,8);diskZ(x,y,.013,.673,.033,trim,trim,8)
   }
   for(let k of [-1,1]){
    box(cx+k*.073,cy,.037,.06,.62,.478,steel);
    box(cx+k*.058,cy,.047,.163,1.285,.21,0xc9bfb3);
    O.beam([cx+k*.048,cy,h+1.33],[cx+.13+k*.048,cy-.1,h+1.56],.087,0xeee1ca,8)
   }
   const stem=[-.765,-3.48,1.54],dir=[.425,-.496,.757],norm=Math.hypot(...dir);
   const tube=(t,x=0,y=0,z=0)=>[stem[0]+dir[0]*t/norm+x,stem[1]+dir[1]*t/norm+y,h+stem[2]+dir[2]*t/norm+z];
   const linkTube=(a,b,r,color,n=22)=>{
    O.beam(a,b,r,color,n);
    const [x,y,z]=b,[dx,dy,dz]=b.map((v,i)=>v-a[i]),theta=Math.atan2(dy,dx),tilt=Math.atan2(dz,Math.hypot(dx,dy));
    const cap=t=>O.p(x-r*cos(t)*sin(theta)-r*sin(t)*sin(tilt)*cos(theta),y+r*cos(t)*cos(theta)-r*sin(t)*sin(tilt)*sin(theta),z+r*sin(t)*cos(tilt));
    for(let j=0;j<n;j++)tri(O.p(x,y,z),cap(j*tau/n),cap((j+1)*tau/n),color)
   };
   for(let [a,b,r,c] of [[-.43,-.317,.042,0x252329],[-.32,-.27,.062,0x292628],[-.27,-.187,.041,trim],[-.188,-.10,.085,steel],[-.1,-.027,.1,frame],[-.027,.014,.151,steel],[.014,.89,.147,0xf4e9d8],[.89,.958,.152,frame],[.958,.96,.127,0x293d50]])linkTube(tube(a),tube(b),r,c,28);
   for(let [a,b] of [[.224,.258],[.534,.567]]){
    linkTube(tube(a),tube(b),.156,frame);
    const B=tube(a,.146,0,-.02);O.box(...B.slice(0,2),.05,.12,B[2],.046,steel);
    const t=a<.4?.176:.289;
    linkTube(tube(t,-.096,0,.095),tube(t,-.202,.05,.176),.021,frame,8)
   }
   for(let [a,b,r,c] of [[-.073,.027,.035,frame],[.027,.122,.053,steel],[.122,.31,.046,0xe1d5c7],[.31,.37,.052,frame]])linkTube(tube(a,-.2,.05,.176),tube(b,-.2,.05,.176),r,c,12);
   linkTube([cx+.1,cy-.042,h+1.55],tube(.292,.017,.051,-.063),.094,frame);
   linkTube([cx+.1,cy-.13,h+1.54],[cx+.1,cy+.093,h+1.54],.048,steel);
   linkTube([cx+.1,cy+.092,h+1.54],[cx+.1,cy+.102,h+1.54],.021,brass);
   for(let i=0;i<2;i++){
    const [x,y,z]=tube(.15+i*.26,.145,.07,0);
    disk(...O.xy(x,y),.016,.016,z,.038,brass,0,trim,8)
   }
  }

  // Commencement uses a side lawn off the main quad. The source does not
  // locate the temporary stage, which faces the same ridge as the atrium.
  {
   const C=atelier(...Q.xy(-56.5,-29.7),q);
   for(let j=trees.length-1;j>=0;j--){
    const [x,y]=axis(0,0,trees[j][0],trees[j][1],-q);
    if(Math.abs(x+56.5)<16.8&&y>-36.2&&y<19.4)trees.splice(j,1)
   }
   const cloth=0xf1efe4,silver=0xc4c6c5,skirt=0x22262c;
   C.pad(0,18.9,30.76,47.8,.313,0x768e46);
   C.box(0,0,16.1,7.49,.317,1.22,skirt,0x44464b);
   for(let i=-26;i<=26;i++)C.box(i*.3,3.73,.065,.067,.34,1.14,0x191f25);
   for(let k of [-1,1]){
    for(let j=0;j<7;j++)C.box(k*6.18,4+j*.36,1.92,.41,.32,(7-j)*.167,skirt,0x4a4b4a);
    for(let j of [-1,1]){
     const x=7.39*k,y=3.24*j;
     C.box(x,y,.45,.45,1.53,.11,0x898c8d);
     for(let u of [-.14,.14])for(let v of [-.14,.14])C.box(x+u,y+v,.042,.042,1.61,3.93,silver);
     for(let i=0;i<8;i++){
      const z=1.65+i*.481;
      C.beam([x-.14,y+.14,z],[x+.14,y+.14,z+.48],.016,silver,4);
      C.beam([x+.14,y+.14,z],[x-.14,y+.14,z+.48],.016,silver,4);
      C.beam([x+.14*k,y-.14,z],[x+.14*k,y+.14,z+.48],.018,silver,4)
     }
     C.beam([x,y,5.41],[x*1.34,y*1.46,.33],.016,0xc2b4a2,4)
    }
    C.box(k*8.77,2.72,.98,.83,.32,.76,skirt);
    C.box(k*8.77,2.72,.074,.085,1.05,2.17,dark);
    C.box(k*8.77,2.72,.62,.54,2.77,1.59,skirt);
    C.box(k*8.77,3,.47,.05,2.89,1.34,0x282a2b);
    C.box(7.45*k,0,.143,6.83,5.33,.18,silver);
    C.box(0,3.43*k,15.12,.13,5.31,.19,silver);
    C.box(0,3.54*k,15.43,.11,5.35,.41,cloth);
    C.box(k*7.69,0,.12,7.07,5.35,.41,cloth);
    {
     const u=4.62*k;
     for(let i=0;i<5;i++){
      const v=(i-2)*.81;
      C.box(u+v,3.12,.78,.36,1.54,.21,0x393934);
      for(let j=-1;j<=1;j++)C.bush(u+v+.207*j,3.12,.18+.13*rnd(),1.76,j===0?2:0)
     }
    }
   }
   const ridge=C.p(0,0,7.23),corners=[[-7.71,-3.56],[7.71,-3.56],[7.71,3.56],[-7.71,3.56]];
   for(let j=0;j<4;j++){
    const a=corners[j],b=corners[(j+1)%4];
    const rim=t=>C.p(a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,5.75-.095*sin(t*pi));
    for(let i=0;i<12;i++){
     tri(rim(i/12),rim((i+1)/12),ridge,i%2===0?cloth:0xf5f3e9);
     if(i%3===0){
      const p=i/12;
      C.beam([a[0]*(1-p)+b[0]*p,a[1]*(1-p)+b[1]*p,5.61],[0,0,7.14],.033,silver,4)
     }
    }
   }
   C.box(0,1.82,.87,.67,1.54,1.07,0x754733);
   C.box(0,1.82,1.06,.79,2.61,.12,0x583b2c);
   C.box(0,2.16,.59,.043,1.89,.41,0x234573);
   signage('NASA',...C.p(0,2.19,2.08),.44,.13,q,white);
   C.beam([.33,1.87,2.71],[.16,1.65,3.03],.019,skirt);
   C.beam([.16,1.65,3.03],[.11,1.51,3.02],.045,skirt);
   for(let j=0;j<3;j++)C.banner(-15.53+j*3.1,3.62-j*.13,11.53,['US','CO','NASA'][j],2.44,.315);
   // Empty folding chairs on both sides of the central and side aisles.
   function folding(u,v,z,c,direction=1){
    const p=(x,y,h)=>C.p(u+x,v+direction*y,z+h);
    for(let k of [-1,1]){
     const x=k*.213;
     quad(p(x,-.21,0),p(x+.028,-.21,0),p(x+.028,.205,.79),p(x,.205,.79),0x777b79);
     quad(p(x,.21,0),p(x+.028,.21,0),p(x+.028,-.18,.446),p(x,-.18,.446),0x8e918e)
    }
    C.box(u,v,.469,.434,z+.421,.052,c);
    const lo=[p(-.245,.17,.62),p(.245,.17,.62),p(.245,.213,.62),p(-.245,.213,.62)];
    const hi=[p(-.236,.217,.859),p(.236,.217,.859),p(.236,.261,.859),p(-.236,.261,.859)];
    connect(lo,hi,c);quad(...hi,c)
   }
   for(let k of [-1,1]){
    for(let j=0;j<2;j++)for(let i=0;i<6;i++)folding(k*(1.96+i*.856),.52-j*1.32,1.54,0x354157,-1);
    for(let j=0;j<24;j++)for(let i=0;i<14;i++){
     const x=1.58+.72*i+(i>=9?1.64:0),v=9.17+j*1.126+(j>=14?2.39:0);
     folding(x*k,v,.315,j<14?0x263551:0xe3e2d9)
    }
   }
  }

  // Stone-edged promenade on the east spoke. Snow on the planting and
  // ground is controlled independently by the winter tour viewpoint.
  {
   const W=atelier(...pt(hub,153),hub+pi/2);
   W.pad(0,-4,16.42,78,.296,0xc7bda9);
   W.pad(0,-4,7.41,78,.307,0xb5ad9e);
   for(let i=0;i<31;i++)W.pad(0,-41+i*2.51,7.4,.026,.317,0x857e70);
   for(let k of [-1,1]){
    W.pad(k*3.69,-4,.15,78,.321,0xbab3a7);
    W.pad(k*1.22,-4,.024,78,.319,0xa49987);
    for(let j=0;j<8;j++){
     const v=-35+j*8.74;
     if(j===2||j===6)continue;
     W.bed(k*6.62,v,4.3,6.83,38,.336);
     if(j%2===0||k<0)tree(...W.xy(k*6.47,v+.42),.94+.43*rnd());
     for(let i=-3;i<=3;i++){
      if(i===0&&j%2===0)continue;
      W.stone(k*(4.93+.29*rnd()),v+i*.846,.347,.67+.48*rnd());
      W.bush(k*(5.32+.38*rnd()),v+i*.811,.46+.43*rnd(),.363,i%2?0:1)
     }
     if(j%2===1)W.fixture(4.44*k,v+2.14,4.96,.325)
    }
    for(let v of [-17.53,17.5]){
     const H=atelier(...W.xy(6.15*k,v),hub+pi/2+k*pi/2);
     H.pad(0,0,5.9,3.74,.319,walk);
     H.seat(0,-.36,.337,3.39);
     H.bollard(-2.4,1.18,.324)
    }
   }
  }

  // Open-sided decks on the west rim. The southwest access road and
  // northern sports loop retain the open surface parking shown in Phase III.
  for(let [i,j] of [[5,1],[5,-1]]){
   const b=hub+(i+.5)*pi/5+j*.145,a=b+pi/2;
   const B=atelier(...pt(b,347),a);
   for(let y of [-25.3,-11.2,3.9,18.8,25.3])for(let u=-4;u<=4;u++)B.box(u*8.42,y,.63,.59,.254,6.91,stone);
   for(let k of [1,2]){
    const z=k*3.56;
    B.box(0,0,68.8,51.89,z,.46,0xc9c9bf,0x818382);
    for(let side of [-1,1]){
     B.box(34.29*side,0,.31,51.82,z+.45,.78,stone);
     B.box(0,25.74*side,68.21,.37,z+.45,.78,stone)
    }
   }
   for(let k of [-1,1]){
    const u=29.27*k,v=20.91*k;
    B.box(u,v,8.19,8.53,.25,9.34,0xb8baa8,0xc2c5bd);
    B.box(u,v+4.27*k,5.92,.32,.31,8.39,glass);
    B.box(u,v,8.64,8.92,9.56,.43,stone)
   }
   for(let v of [-18,-5,8,20])for(let j=-8;j<=8;j++){
    const u=j*3.45;
    if(Math.abs(u)>25&&Math.abs(v)>14)continue;
    B.pad(u-1.67,v,.11,5.1,7.598,0xeee4c9);
    if(rnd()>.583)continue;
    const paint=[0x36495b,0xc8cdce,0xf0efe7,0x626264,0x903928][Math.floor(5*rnd())];
    B.box(u,v,1.79,4.59,7.72,.83,paint);
    B.box(u,v-.11,1.65,2.84,8.53,.58,0x3d4d59,paint)
   }
   B.pad(0,0,.16,46,7.61,0xd9c994);
   for(let k of [-1,1]){
    B.fixture(k*32,0,4.81,7.6);
    B.pad(23*k,29,17.48,5.21,.271,walk)
   }
  }

  // Check each trunk against the uppermost horizontal surface. This keeps
  // the staggered street planting off roofs, drives and water while retaining
  // trees on narrow planted medians and inside the courtyards.
  {
   const cells=new Map(),cell=x=>Math.floor(x/32);
   const height=new Float32Array(trees.length),blocked=new Set();
   trees.forEach(([x,y],j)=>{
    const key=cell(x)+4096*cell(y);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(j)
   });
   for(let i=0;i<positions.length;i+=9){
    const x=positions[i],y=positions[i+1],z=positions[i+2],
     a=positions[i+3]-x,b=positions[i+4]-y,c=positions[i+6]-x,d=positions[i+7]-y,
     area=a*d-b*c;
    if(Math.abs(area)<1)continue;
    const kind=surfaces[i/3],h=positions[i+5]-z,r=positions[i+8]-z;
    const right=cell(x+Math.max(0,a,c)),bottom=cell(y+Math.max(0,b,d));
    for(let u=cell(x+Math.min(0,a,c));u<=right;u++)for(let v=cell(y+Math.min(0,b,d));v<=bottom;v++){
     const ids=cells.get(u+4096*v);
     if(!ids)continue;
     for(const j of ids){
      const tx=trees[j][0]-x,ty=trees[j][1]-y,m=(tx*d-ty*c)/area,n=(ty*a-tx*b)/area;
      if(m<0||n<0||m+n>1)continue;
      const top=z+h*m+r*n;
      if(top<height[j])continue;
      height[j]=top;
      if(top>1.1||kind===4||kind===5)blocked.add(j);
      else blocked.delete(j)
     }
    }
   }
   for(let j=trees.length-1;j>=0;j--)if(blocked.has(j))trees.splice(j,1)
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
  const pearl=0xf7f4f0,hull=0xd8ddeb,shadeBlue=0x64889d,bronze=0xb17658,soil=0xb79c76,walk=0xe6d5bc;
  // The wide view establishes the relative positions of the buildings.
  // Local coordinates are metres. The roof plan and roads are estimates.
  const paved=[[-538,381],[-538,-314],[-473,-395],[-223,-396],[62,-356],[189,-255],[314,-141],[510,-5],[523,354],[493,386],[415,397],[-538,397]];
  for(let i=0;i<paved.length;i++)tri([0,0,.122],[...paved[i],.122],[...paved[(i+1)%paved.length],.122],soil);
  // Reserve the walking routes and actual building footprints before planting.
  const buffers=[];
  function reserve(x,y,w,d,a=0){
   buffers.push([x,y,w*.5,d*.5,cos(a),sin(a)])
  }
  const outside=(x,y,r=0)=>{
   for(let i=0;i<buffers.length;i++){
    const b=buffers[i],u=x-b[0],v=y-b[1];
    if(Math.abs(u*b[4]+v*b[5])<b[2]+r&&Math.abs(v*b[4]-u*b[5])<b[3]+r)return false
   }
   return true
  };
  // Ribbons through the survey points. Each station shares both curbs,
  // sidewalks and lane markings to keep the bends continuous.
  const tracks=[];
  function route(nodes,w,street=false,grade=.25,traffic=0){
   const stations=[],loop=nodes[0][0]===nodes.at(-1)[0]&&nodes[0][1]===nodes.at(-1)[1];
   const point=(i)=>nodes[loop?(i+nodes.length-1)%(nodes.length-1):Math.min(nodes.length-1,Math.max(0,i))];
   for(let i=0;i<nodes.length-1;i++){
    const p=point(i-1),q=point(i),r=point(i+1),s=point(i+2);
    const n=Math.max(3,Math.ceil(Math.hypot(r[0]-q[0],r[1]-q[1])/(street?9:14)));
    for(let j=0;j<n;j++){
     const t=j/n,T=t*t;
     const coord=k=>q[k]+.5*t*((r[k]-p[k])+(2*p[k]-5*q[k]+4*r[k]-s[k])*t+(-p[k]+3*q[k]-3*r[k]+s[k])*T);
     stations.push([coord(0),coord(1)])
    }
   }
   stations.push(nodes.at(-1));
   const through=stations.map(([x,y],i)=>{
    const last=stations[i-1]||stations[loop?stations.length-2:0],next=stations[i+1]||stations[loop?1:i];
    return [x,y,Math.atan2(next[1]-last[1],next[0]-last[0])]
   });
   // Taper all lanes and both sidewalks continuously into the divided entry.
   const pt=(i,d,z=0)=>{
    const [x,y,a]=through[i];
    const flare=street&&w===13.6?Math.min(1,Math.max(0,(y-150)/28)):0;
    return axis(x,y,0,d+Math.max(-1,Math.min(1,d*2/w))*flare*5.25,a,z+.091*flare)
   };
   const ribbon=(a,b,z,c,m)=>{
    withFinish(m,()=>{
     for(let i=1;i<through.length;i++)quad(pt(i-1,a,z),pt(i,a,z),pt(i,b,z),pt(i-1,b,z),c)
    })
   };
   const h=w*.5;
   if(street){
    ribbon(-h-2.32,h+2.32,grade-.04,0xd7c3ab,3);
    ribbon(-h-.45,h+.45,grade-.017,0xe6d5b9,15);
    ribbon(-h,h,grade,0x656065,4);
    for(let k of [-1,1])ribbon(k*(h-.27),k*(h-.14),grade+.006,0xe9dfd1,9);
    if(w>=7)ribbon(-.084,.084,grade+.008,0xf0c06e,9)
   }else{
    ribbon(-h-.42,h+.42,grade-.013,0xb08a6a,15);
    ribbon(-h,h,grade,walk,3)
   }
   for(let i=1;i<through.length;i++){
    const [x,y,a]=through[i],prev=through[i-1];
    tracks.push([(x+prev[0])/2,(y+prev[1])/2,a,.5*Math.hypot(x-prev[0],y-prev[1]),h+(street?2.25:.56)]);
    if(street&&w>13)for(let k of [-1,1]){
     const [u,v,z]=pt(i,h*.5*k,grade+.012);
     withFinish(9,()=>flat(u,v,3.84,.132,0xe8e3d8,a,z))
    }
    if(traffic&&i%traffic===3&&i<through.length-3&&(Math.abs(x+163)>158||y<50)){
     const k=Math.floor(i/traffic)%2===0?1:-1;
     const [u,v]=pt(i,k*(w>12?h*.71:h*.49));
     const car=(w,d,z,l,c)=>slab(u,v,w,d,grade+z,l,c,a);
     const color=[0xe1e0db,0x485260,0x778382,0xc6c0b5,0x3e4652,0x74483e][i%6];
     if(u>-200&&u<25&&v<65&&v>-140){
      motorcar(u,v,grade,a-k*pi*.5,color);
      continue
     }
     car(4.66,1.89,.16,.77,color);
     car(2.74,1.71,.93,.48,0x384453);
     car(2.17,1.68,1.41,.068,color)
    }
   }
  }
  // Keep planting beds and lane markings clear at the curbs.
  function inStreet(x,y,r=0){
   return tracks.some(([u,v,a,l,w])=>{
    if(w<5||Math.abs(x-u)>l+w+r||Math.abs(y-v)>l+w+r)return false;
    return Math.abs((x-u)*cos(a)+(y-v)*sin(a))<l+r&&Math.abs((y-v)*cos(a)-(x-u)*sin(a))<w+r
   })
  }
  // The approach ends at a fork just west of the stadium. The southern
  // straight runs through the detailed entrance crossing built below.
  route([[221,397],[417,397],[493,390],[515,355],[512,242],[506,104],[503,16],[449,-24],[331,-102],[256,-183],[111,-317],[35,-352],[-215,-391],[-439,-392],[-509,-377],[-530,-305],[-530,-78],[-530,201],[-530,397]],12,true,.224,11);
  route([[-530,397],[-348,397],[-163,397],[10,397],[221,397]],18,true,.217,13);
  route([[-163,182],[-163,178],[-163,160],[-162.6,151],[-160.4,142],[-156,132],[-150,122],[-136,92],[-138,45],[-143,16],[-132,-22],[-113,-68],[-112,-153],[-78,-243],[-62,-302],[-60,-367]],13.6,true,.316,12);
  route([[-530,-81],[-443,-62],[-337,-30],[-302,3],[-279,22],[-235,46],[-185,54],[-138,43]],8,true,.277,14);
  route([[-149,121],[-110,112],[-42,98],[52,94],[129,101],[179,108],[273,101],[382,119],[502,106]],8.6,true,.289,11);
  route([[174,-261],[173,-163],[180,-62],[177,38],[177,121],[185,185],[185,248],[185,334],[183,397]],10.4,true,.297,17);
  route([[-530,249],[-440,247],[-380,235],[-285,225],[-163,196]],8.6,true,.278,12);
  route([[-290,226],[-298,171],[-295,114],[-303,47],[-303,-18],[-288,-126],[-290,-258],[-277,-392]],7.5,true,.269,19);
  route([[-163,197],[-102,208],[-48,228],[49,234],[188,239],[288,235],[390,244],[511,246]],7.8,true,.281,18);
  // Shorter pedestrian routes link the teaching wings, covered walkways
  // and dormitory courts. The last two paths continue into the copper halls.
  for(const p of [
   [[-505,-253],[-387,-255],[-287,-245],[-169,-236],[-93,-211]],
   [[-279,-175],[-200,-177],[-111,-141]], [[-289,-112],[-202,-113],[-119,-84]],
   [[-231,-394],[-229,-326],[-201,-306],[-125,-283],[-55,-303],[64,-292],[140,-259]],
   [[-114,-222],[16,-208],[126,-201],[169,-174]],
   [[-109,-158],[12,-151],[120,-143],[176,-138]],
   [[-106,-71],[-76,-49],[-49,-73],[-6,-96],[117,-92],[175,-69],[237,-58],[316,-74]],
   [[-491,-36],[-499,4],[-489,50],[-462,68],[-427,72],[-388,60],[-314,49]],
   [[-301,5],[-246,6],[-157,6],[-46,3]], [[-303,153],[-261,132],[-216,138],[-160,153]],
   [[-118,107],[-87,158],[-48,164],[41,167],[138,165],[182,173]],
   [[-47,26],[-29,59],[39,68],[140,52],[179,51],[252,41],[377,88],[491,65]],
   [[163,-33],[202,-8],[194,60],[194,113],[264,136],[281,179],[298,230]],
   [[287,101],[353,103],[429,105],[463,164],[450,247],[488,257]],
   [[-523,317],[-461,313],[-387,317],[-356,369],[-313,399]],
   [[-114,269],[-69,276],[-42,276],[-18,314],[-15,369],[-16,396]],
   [[152,105],[144,59],[142,28],[163,-19],[143,-87],[52,-101]],
   [[-47,87],[18,76],[63,91],[99,122]], [[186,288],[236,303],[361,305],[465,304],[508,314]]
  ])route(p,5.7);
  // Recessed glass walls and two asymmetric white shoulders distinguish
  // the academic wings from the linear residence courts.
  function foil(x,y,w,d,h,a,sweep=.33,sign=1,atrium=false,sail=false){
   reserve(x,y,w+5,d+6,a);
   const n=24;
   const pt=(j,v,mode)=>{
    const t=j/n,u=2*t-1,q=Math.max(0,sin(pi*t))**.71;
    const width=sail?.54+.42*q-.34*u:.495+.473*q+sweep*u,center=sign*sweep*(1-q)*d*.54;
    const roof=h*(sail?.57+.33*q-.277*u+.05*v:.625+.405*q+.118*u+.105*sign*v);
    const k=mode===0?.916:mode===1?.95:1;
    return axis(x,y,(w*.5*u-Math.sign(u)*v*v*3.61*u*u)*k,center+d*.49*v*width*k,a,mode===0?.23:Math.max(.92,roof-(mode===1?2.95:0)-1.56*v*v))
   };
   const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
   for(let j=0;j<n;j++){
    for(const side of [-1,1]){
     const l=pt(j,side,0),m=pt(j+1,side,0),p=pt(j,side,1),q=pt(j+1,side,1);
     withFinish(14,()=>quad(l,m,q,p,shadeBlue,.72+.22*cos(6*pi*j/n)+.05*cos(j*4)));
     if(j%2===0)azBeam(l,p,j%4===0?.32:.153,j%4===0?pearl:0x344f60);
     for(const k of [.33,.67]){
      const lip=(a,b,z)=>mix(a,b,k).map((e,i)=>i===2?e+z:e);
      withFinish(7,()=>quad(lip(l,p,-.13),lip(m,q,-.13),lip(m,q,.24),lip(l,p,.24),0xb5a492))
     }
     const o=pt(j,side,2),r=pt(j+1,side,2);
     withFinish(7,()=>quad(p,q,r,o,hull,.81+.119*side));
     azBeam(o,r,.208,pearl);
     if(side===1&&w>90){
      const led=(a,b)=>mix(a,b,.175);
      withFinish(11,()=>azBeam(led(p,o),led(q,r),.095,0xf7d185))
     }
    }
    for(let k=0;k<8;k++){
     const u=-1+k*.25,v=u+.25,bay=atrium&&k>=2&&k<6&&j>4&&j<20;
     withFinish(bay?1:7,()=>quad(pt(j,u,2),pt(j+1,u,2),pt(j+1,v,2),pt(j,v,2),bay?0x83a0af:pearl,.925+.064*sin(j*pi/n)+.047*u));
     if(bay)azBeam(pt(j,u,2),pt(j,v,2),.153,0xdde0e4)
    }
   }
   for(const j of [0,n])for(let k=0;k<8;k++){
    const u=-1+k*.25,v=u+.25;
    withFinish(14,()=>quad(pt(j,u,0),pt(j,v,0),pt(j,v,1),pt(j,u,1),shadeBlue,.91));
    withFinish(7,()=>quad(pt(j,u,1),pt(j,v,1),pt(j,v,2),pt(j,u,2),hull,.935));
    if(k%2===1)azBeam(pt(j,u,0),pt(j,u,1),.233,pearl)
   }
   // Cantilevered porch and the short apron where each building meets a walk.
   const [u,v]=axis(x,y,0,d*.475,a);
   slab(u,v,16.6,6.49,4.45,.39,bronze,a,pearl);
   flat(u,v,21.54,12,walk,a,.317);
   for(const k of [-1,1]){
    const [cx,cy]=axis(u,v,k*6.571,2.56,a);
    slab(cx,cy,.313,.324,.304,4.148,0x6c594a,a)
   }
  }
  for(const params of [
   [-180,-302,114,41,15,.392,.24,1],[-189,-240,116,41,17,.436,.24,1],[-199,-181,115,40,17,.454,.23,1],
   [16,-305,128,38,16,.163,.21,1],[24,-250,132,43,17,.134,.24,1],[29,-195,130,43,18,.108,.23,1],[36,-133,131,45,18,.126,.26,1,true],
   [-74,-106,102,34,22,1.01,.29,-1,false,true],[-195,-87,106,51,22,-.19,.32,1,true],
   [-340,100,73,41,18,-.32,.38,-1],[-247,173,79,36,19,.17,.28,1],[-433,279,124,49,22,-.071,.36,-1],
   [-342,289,122,53,22,-1.22,.15,1],[-449,350,115,40,19,.058,.38,-1],[-272,331,78,53,17,.089,.35,1,true],[-64,291,51,23,13,.22,.26,-1],
   [55,134,156,48,22,.062,.22,1,true],[67,197,148,47,20,.051,.23,-1],
   [262,1,91,39,19,.237,.29,1],[383,61,107,38,21,.466,.23,1],
   [366,-5,88,32,15,.54,.19,-1],[261,-65,82,32,17,.4,.24,1]
  ])foil(...params);
  // A naturally lit hall sits immediately southwest of the arena. The visible
  // trusses, bridges and terraces extend below a continuous transparent roof.
  {
   const x=-69,y=56,a=-.193;
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   const b=(u,v,w,d,z,h,c,m=7)=>{
    const [X,Y]=p(u,v,z);
    withFinish(m,()=>slab(X,Y,w,d,z,h,c,a))
   };
   const beam=(A,B,r,c,m=7)=>withFinish(m,()=>azBeam(A,B,r,c));
   const panel=(A,B,C,D,col,m)=>withFinish(m,()=>quad(A,B,C,D,col));
   reserve(x,y,116,68,a);
   const section=(j,v)=>{
    const t=j/24,s=2*t-1,q=Math.max(0,sin(t*pi))**.65;
    return p(48*s-v*v*s*(s>0?10:7),v*(24.45+6.82*q)-2.65*t,20.4+6.81*q+1.7*t-v*v*3.5)
   };
   const below=(point,z)=>[point[0],point[1],z];
   const inset=(point,d,z)=>[x+(point[0]-x)*d,y+(point[1]-y)*d,z];
   for(let j=0;j<24;j++){
    for(let k=0;k<12;k++){
     const u=k/6-1,v=u+1/6,r=section(j,u),s=section(j,v),t=section(j+1,v),b=section(j+1,u);
     const glass=k>=3&&k<=8&&j<21;
     panel(r,s,t,b,glass?0x8ba8ba:pearl,glass?17:7);
     if(glass){
      beam(r,s,.097,0x495158);
      if(j%4===0)beam(below(r,r[2]-.72),below(s,s[2]-.72),.082,0x82796f);
      if(k%2===1)beam(r,b,.064,0x565359);
      if(k===3||k===8)beam(k===3?r:s,k===3?b:t,.131,0xc1ad8a)
     }
     if(j===0||j===23){
      const l=j===0?r:b,h=j===0?s:t,front=j===0&&k>=3&&k<=8;
      const A=inset(l,.94,.36),B=inset(h,.94,.36);
      const end=(pt,i)=>inset(pt,.96,pt[2]-(j===0&&i>=3&&i<=9?.313:2.31));
      const C=end(h,k+1),D=end(l,k);
      panel(A,B,C,D,0x618199,front?17:14);
      panel(l,h,C,D,front?0x9ca9b7:pearl,7);
      beam(A,D,.118,0x594b46);
      if(front){
       beam(l,h,.147,0xcfd3d8);
       for(let d=1;d<=5;d++){
        const pick=(a,b)=>a.map((e,i)=>e+(b[i]-e)*(d/6));
        beam(pick(A,D),pick(B,C),.084,d===1?0xc09872:0x685956)
       }
      }
     }
    }
    for(const k of [-1,1]){
     const u=section(j,k),v=section(j+1,k),A=inset(u,.94,.36),B=inset(v,.94,.36),C=inset(v,.96,v[2]-2.31),D=inset(u,.96,u[2]-2.31);
     panel(A,B,C,D,0x6496ab,14);
     panel(C,D,u,v,hull,7);
     beam(u,v,.21,pearl);beam(A,D,.135,0x7c644f);
     if(j%4===0)beam(D,section(j,k*.47),.28,pearl)
    }
   }
   b(0,0,87,42,.204,.263,0xd5bda3,15);
   for(let i=0;i<6;i++){
    const u=(i-2.5)*2.87;
    b(-46.1,u,.105,2.72,.442,3.9,0x95b1bb,17);
    b(-46.24,u+1.38,.21,.117,.425,4.5,0x594441);
    b(-46.48,u+1.14,.132,.08,1.31,.825,0xedd7aa);
    b(-46.31,u,.233,2.8,4.28,.114,0xf8d79d,11)
   }
   for(const k of [-1,1]){
    for(let j=0;j<4;j++){
     const h=5.1+j*4.43;
     b(0,k*16,78,8.85,h,.35,0xd1b5a2);
     b(0,k*11.51,78,.24,h-.081,.153,0xf8dfb6,11);
     b(0,k*11.37,78,.153,h+.31,.945,0xafc4d8,17);
     for(let i=-4;i<=4;i++){
      b(8.65*i,k*16.23,6.77,4.19,h-.22,.11,0xeee3cd,18);
      b(8.65*i,k*20.93,6.86,.42,h-4.18,3.07,0xf5be78,18);
      b(8.65*i,k*12.86,.45,.52,h-4.61,4.621,0xe3cfae)
     }
    }
    b(37.61,k*8.63,3.3,8.37,.45,17.6,0xb58667,19)
   }
   for(const [u,h] of [[18,9.4],[-14,13.85]]){
    b(u,0,4.85,24,h,.5,0xc4a079);
    for(const k of [-1,1]){
     b(u+k*2.39,0,.09,23,h+.5,1.05,0xa4b5cd,17);
     b(u+k*2.39,0,.089,23,h+1.55,.08,0xe0d6c9);
     b(u+k*2.39,0,.057,23,h+.134,.099,0xfddca3,11)
    }
   }
   b(-46.5,0,6.35,20,4.9,.388,pearl);
   b(-49.71,0,.137,20.05,4.99,.085,0xeeba78,11);
   for(const k of [-1,1]){
    b(-49.54,k*9.49,.21,.21,.41,4.54,0x584943);
    b(-50.62,k*13,6.64,2.02,.213,.59,0xc5a788,15);
    b(-50.62,k*13,6.26,1.68,.796,.12,0x735c4d,6);
    for(let l=0;l<11;l++){
     const [u,v]=p(-53.22+l*.52,k*13+sin(l*2.1)*.47);
     shrub(u,v,.87,1.36,1.04+.27*cos(l*3.78),l%4===1?2:0)
    }
    const [u,v]=p(-52.95,k*9.74);
    bollard(u,v);lampPool(u,v,4.15,.78)
   }
   b(-50.75,0,17.52,26.4,.259,.172,0xe3d6c0,15);
   for(let i=-3;i<=3;i++)b(-45.36,i*2.735,.153,.142,.375,4.54,0x50473c);
   for(let i=0;i<6;i++)b(-32+11.3*i,0,8,17,.46,.04,0xefddb9,18)
  }
  // The central venue has a cushion roof and an open, stepped seating bowl.
  // The white bays, transparent facade and roof aperture follow the sunset view.
  {
   const x=54,y=-23,n=112;
   reserve(x,y,198,128);
   const rim=Array.from({length:n},(_,j)=>{
    const a=tau*j/n,u=cos(a),v=sin(a),t=(Math.abs(u)**3.63+Math.abs(v)**3.63)**(-1/3.63);
    return [95*u*t,62*v*t]
   });
   const skin=(j,k,z)=>{
    const p=rim[(n+j)%n];
    if(k<=.34)k*=.86;
    else if(k<1)k-=.0476*(1-k)/.66;
    return [x+p[0]*k,y+p[1]*k,z]
   };
   const band=(j,r,z,R,Z,c,m=7)=>withFinish(m,()=>quad(skin(j,r,z),skin(j+1,r,z),skin(j+1,R,Z),skin(j,R,Z),c));
   const arch=(i,q,z)=>skin(i,.903+q*.095,z);
   for(let j=0;j<n;j++){
    // Broad concourse, the low flight of steps and perimeter inlays.
    band(j,.889,.34,1.135,.34,0xd8c7b3,3);
    band(j,1.093,.348,1.101,.348,0xa28870,9);
    for(let b=0;b<4;b++){
     const r=.982-b*.019,h=.355+b*.163;
     band(j,r,h,r-.019,h,0xe6d5bd,15);
     band(j,r-.019,h,r-.019,h+.163,0xba9a79,9)
    }
    band(j,.88,.993,.908,.993,0xe2c9ad,15);
    // Glazed drum with bronze window frames, backlit headers and arched ribs.
    band(j,.903,.78,.995,20.92,0x816953,17);
    const glow=[0xffb567,0xd8a272,0xf5c181,0xa27862,0xffbf7f,0xc59a73,0xe2b58a];
    for(let l=0;l<4;l++){
     const r=.865+l*.024,z=.97+4.84*l;
     band(j,r,z,r+.024,z+4.84,glow[(j*3+l)%glow.length],18);
     band(j,r+.021,z+4.28,r+.024,z+4.79,0xffdc95,11);
     band(j,r+.024,z+4.79,r+.042,z+4.81,0x866247,7);
     band(j,r+.042,z+4.81,r+.042,z+5.07,0x915e42,9)
    }
    band(j,.905,.994,.911,1.45,0xb59676);
    band(j,.922,4.95,.924,5.18,0x553e39,9);
    band(j,.924,5.18,.926,5.34,0xffd187,11);
    band(j,.978,17.05,.984,17.59,0x756457,7);
    band(j,.987,18.54,.991,18.92,0xe8bb8d,18);
    band(j,.997,20.33,1.004,20.59,0xd7c0a3,7);
    band(j,1.004,20.59,1.006,21.47,0xd9b289,7);
    band(j,1.006,21.47,1,21.98,pearl,7);
    azBeam(arch(j,.01,.94),arch(j,.99,20.87),j%2===0?.405:.18,0x82664b);
    if(j%2===0){
     const foot=skin(j,.916,.99),middle=skin(j,.958,10.93),top=skin(j,1.008,20.39);
     azBeam(foot,middle,.64,0xe7cdb2);
     azBeam(middle,top,.57,0xe4c8a1);
     for(const k of [-1,1]){
      const arm=skin(j+k,1.003,20.32),ankle=middle.map((x,i)=>.61*x+.39*arm[i]);
      ankle[2]+=1.94;
      azBeam(middle,ankle,.249,0xdbc4aa);azBeam(ankle,arm,.26,0xf0cab4)
     }
    }
    // A standing seam separates each inflated panel. The opening has a
    // narrow laminated fascia and an inner illuminated rim above the stands.
    const roof=(i,k)=>{
     const r=1-k*.043,h=21.98+12.26*(1-r*r);
     const puff=(i%2&&k%2)?.45:.035;
     return skin(i,r,h+puff)
    };
    for(let k=0;k<16;k++){
     const a=roof(j,k),b=roof(j+1,k),c=roof(j+1,k+1),d=roof(j,k+1);
     const col=[0xf7f1e8,0xf8f6f0,0xfff7e6][(Math.floor(j/2)+Math.floor(k/2))%3];
     withFinish(7,()=>{if((j+k)%2)quad(a,b,c,d,col);else quad(b,c,d,a,col)});
     if(k%2===0)band(j,1-k*.043,a[2]+.01,1-k*.043-.003,b[2]+.07,0xc2afa2,9);
     if(j%2===0&&k%2===0)azBeam(a,roof(j,k+2),.095,0xd8cab7)
    }
    band(j,.312,32.09,.311,33.15,0xebddc4,7);
    band(j,.311,33.15,.302,33.19,pearl,7);
    band(j,.302,33.19,.302,31.72,0x9b7a63,19);
    band(j,.302,31.72,.307,31.21,0xf8d3a2,11);
    band(j,.307,31.21,.321,30.91,0xb1906e,7);
    band(j,.321,30.91,.331,19.17,0xb09073,19);
    band(j,.323,29.31,.32,28.56,0xe7b377,18);
    // Empty terraced seating in the skylight. Exposed aisle breaks align
    // with the glazed facade's structural bays.
    for(let row=0;row<13;row++){
     const z=28.04-row*.71,r=.318-row*.0114,R=r-.0114;
     const gap=(j+3)%8===0;
     band(j,r,z,R,z,gap?0xf5d7ad:(row%4===0?0x995538:0xa95437),9);
     band(j,R,z,R,z-.71,gap?0xb69779:row%4?0xe09c68:0xb88367,9)
    }
    band(j,.17,18.82,.168,18.72,0xeab873,18);
    withFinish(9,()=>tri([x,y,18.72],skin(j,.168,18.72),skin(j+1,.168,18.72),0xd0a472))
   }
   // The shaded side entries continue the rhythm of the exterior structure.
   for(const side of [-1,1]){
    for(let i=0;i<15;i++){
     const dx=(i-7)*2.64;
     withFinish(9,()=>slab(x+dx,y+side*56.46,.132,.62,1.01,3.85,0x483937));
     if(i%4===0)lampPool(x+dx,y+side*58,5,.46)
    }
    for(let i=-3;i<4;i++){
     const xx=x+side*86.27,yy=y+i*2.82;
     withFinish(9,()=>slab(xx,yy,.81,.17,1,3.87,0x594638))
    }
   }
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
  // The copper shell opens asymmetrically over a recessed glass atrium.
  // Angular sections wind around the back and meet at the crown.
  {
   const x=-430,y=3,n=94,levels=26;
   const opening=(h,k)=>pi/2-.135*h-.49*h*h-k*(.34-.12*h+.056*(1.-h)**2);
   const sphere=(h,t,o=0)=>{
    let r=cos(h*pi/2);
    return [x+(56+o)*r*cos(t),y+(38+o)*r*sin(t),.438+(37.24+o)*sin(h*pi/2)]
   };
   const lip=(h,k)=>sphere(h,opening(h,k),0);
   const skin=(h,j)=>{
    let t=opening(h,-1),u=opening(h,1)+tau;
    return sphere(h,t+(u-t)*j/n)
   };
   const glassPt=(h,s)=>{
    const l=lip(h,-1),r=lip(h,1);
    return [l[0]+s*(r[0]-l[0]),l[1]+s*(r[1]-l[1])-(1.55+2.7*sin(pi*s))*cos(h*pi/2),l[2]-.086]
   };
   for(let i=0;i<levels;i++){
    const h=i/levels,j=(i+1)/levels;
    for(let k=0;k<n;k++){
     const a=skin(h,k),b=skin(h,k+1),c=skin(j,k+1),d=skin(j,k);
     withFinish(12,()=>quad(a,b,c,d,[0xb57660,0xb6755e,0xb07460,0xb87962,0xb4735c][(i*57+k*23)%5]));
     if(k<13||k>n-15)withFinish(9,()=>azBeam(a,b,.043,0x674436));
     if(k%7===0)withFinish(9,()=>azBeam(a,d,.027,0x65453d))
    }
    for(const k of [-1,1]){
     const s=(k+1)*.5,a=lip(h,k),b=lip(j,k),c=glassPt(j,s),d=glassPt(h,s);
     withFinish(7,()=>quad(a,b,c,d,0xc49b82));
     withFinish(9,()=>azBeam(a,b,.228,0x7f4e37,6));
     withFinish(11,()=>azBeam(d,c,.123,0xefddbd,6));
    }
    for(let k=0;k<22;k++){
     const l=k/22,r=(k+1)/22,a=glassPt(h,l),b=glassPt(h,r),c=glassPt(j,r),d=glassPt(j,l);
     withFinish(17,()=>quad(a,b,c,d,0x83b5d7,1.08));
     withFinish(9,()=>{
       if(i%2===0)azBeam(a,b,.126,0x4b484a);
       if(i<9||k%2===0)azBeam(a,d,.046,0x5b5b56)
     });
     if(i%2===0&&i>1&&i<=18)withFinish(10,()=>azBeam([a[0],a[1]+.107,a[2]-.049],[b[0],b[1]+.107,b[2]-.049],.037,0xcae0ec))
    }
   }
   withFinish(15,()=>disk(x,y,56.12,38.13,.087,.376,0xb08873));
   withFinish(7,()=>slab(x-1.9,y+35.7,21,10.3,5.07,.235,0xb9af9b));
   for(let i=-4;i<=4;i++){
     withFinish(17,()=>slab(x+i*1.74-1.9,y+35.9,1.69,1.92,.427,3.97,0x93b4c6));
     withFinish(7,()=>slab(x+i*1.74-2.76,y+36.91,.078,.13,.427,4.58,0x605c5a));
     if(i%2===0)withFinish(11,()=>slab(x+i*1.74-1.9,y+39.4,.82,.12,5.03,.046,0xe8d9b3))
   }
   for(let k of [-1,1]){
    let sx=x-1.9+k*9.85;
    withFinish(7,()=>azBeam([sx,y+40,.369],[sx,y+40,5.14],.14,0x564e47,8));
    lampPool(sx,y+41,5.9,.46)
   }
   withFinish(15,()=>slab(x-2,y+46,46,18,.286,.094,0xddc9b5));

   // Recessed illuminated annulus behind the sloping blue glass.
   for(let i=-8;i<9;i++){
    const dx=i*2.51,dz=33.84-6.9*(i/8)**2,dy=y-1+7*(i/8)**2;
    const c=[0x79aed7,0x89bed7,0xaed1dc,0x77a8ce,0xa5cbd2];
    withFinish(18,()=>slab(x+dx,dy,2.476,1.2,1,dz,c[(i+8)%5]));
    withFinish(7,()=>slab(x+dx+1.25,dy+.49,.052,.5,.5,dz,0xcedeec));
    if(i%2===0)withFinish(10,()=>slab(x+dx,dy+.712,.12,.238,2.87,dz-3.7,0xeaf8fa));
   }
   for(let j=0;j<7;j++){
    const z=3.46+4.61*j,w=42-j*2.57;
    withFinish(7,()=>slab(x,y+6.82,w,8.7,z,.39,0x817f85));
    withFinish(18,()=>slab(x,y+11.27,w,.22,z-.03,.226,0xffe9b2));
    for(let k=0;k<13;k++){
     let u=x+w*((k+.5)/13-.5);
     withFinish(18,()=>slab(u,y+8.1,1.76,4.82,z-.114,.08,0xddecfc))
    }
   }
   for(let k of [-1,1]){
    for(let i=0;i<8;i++){
     const t=i/8;
     const p=s=>[x+13*k*(1-s)+6.2*s,y+23.7-11.1*s*s,.51+31.8*s];
     withFinish(7,()=>azBeam(p(t),p(t+.125),.24,0xc0bfc1,8))
    }
   }
   for(let j=-3;j<=3;j++){
    const bx=x+j*3.7;
    withFinish(18,()=>slab(bx,y+21.4,.153,.45,.5,7.8,0xfef2cc));
    withFinish(7,()=>slab(bx+.25,y+21.4,.27,.89,.5,7.97,0x767c87))
   }

  }

  pod(-62,244,36,26,18,-.39,0xe9d6c3);
  pod(67,312,78,54,41,.47,0xe2c5b2);
  pod(367,177,67,46,34,.7,0xe7ceba);
  // Pinched silver observatory on the pedestrian spine. An asymmetric set
  // of cladding blades curls around the round flight deck above the offices.
  const X=-229,Y=6;
  disk(X,Y,42,38,.327,0,walk);
  const radius=t=>6.18+4.22*Math.pow((t-54)/55,2)+8.1*Math.exp(-t*.13);
  const shaft=(t,z,d=0)=>{
   const r=radius(z)+d;
   return [X+.017*z+r*cos(t),Y+r*sin(t),z]
  };
  function lateral(plot,n,z0,z1,c,m){
   withFinish(m,()=>{for(let j=0;j<n;j++){
    const a=j*tau/n,b=(j+1)*tau/n;
    quad(plot(a,z0),plot(b,z0),plot(b,z1),plot(a,z1),c)
   }})
  }
  for(let j=0;j<23;j++){
   const z=j*4.32;
   lateral(shaft,56,z,z+4.32,0x46627b,14);
   lateral((a,z)=>shaft(a,z,.08),56,z+3.39,z+4.32,0xb7ac9c,7)
  }
  for(let j=0;j<3;j++){
   const a=j*tau/3+.005;
   const pt=(v,k,d=0)=>{
    let z=v*(101+8.5*(1-k*k)+2.0*k);
    const phi=a-.86+.76*v+.38*v*v+k*(.49+.14*Math.pow(2*v-1,2));
    return shaft(phi,z,d+.36+1.2*(1-k*k)+2*Math.pow(v,9))
   };
   for(let i=0;i<30;i++){
    const v=i/30,w=(i+1)/30;
    for(let m=0;m<16;m++){
     const n=m/8-1,h=(m+1)/8-1;
     withFinish(13,()=>quad(pt(v,n),pt(v,h),pt(w,h),pt(w,n),0xc8c3c9))
    }
    for(let k of [-1,1]){
     withFinish(7,()=>azBeam(pt(v,k),pt(w,k),.42,0xeff2fa,6));
     withFinish(9,()=>azBeam(pt(v,k,.44),pt(w,k,.44),.103,0x3a3e4a))
    }
   }
  }
  const viewing=(a,z)=>shaft(a,z,1.45-.22*(z-103));
  lateral(viewing,64,99.24,107.57,0x36485b,13);
  for(let z of [98.97,101.4,105.3,107.62]){
   lateral((a,h)=>shaft(a,h,1.8-.22*(z-103)),64,z,z+.27,0xc8cad8,7)
  }
  withFinish(13,()=>dome(X+1.85,Y,10.17,10.17,2.2,0xd8dadf,0,107.6,64,8));
  withFinish(7,()=>azBeam([X+1.8,Y,105],[X+1.8,Y,122.8],.095,0xdedede,6));
  for(let j=0;j<17;j++){
   const a=j*tau/17;
   withFinish(7,()=>azBeam(shaft(a,.35,.05),shaft(a,7.8,.12),.18,rail))
  }

  arc(X,Y,29,5.6,.35,0,0xae927b);
  arc(X,Y,31.9,.52,.37,.3,0xe3c9a5);
  for(let t=0;t<tau;t+=pi/13){
   bollard(X+33*cos(t),Y+33*sin(t),.99);
   if(sin(4*t)>.44)seat(X+36*cos(t),Y+36*sin(t),t-pi/2);
  }
  // Nine detached wings in each court. Their blank ends face the boulevard,
  // and individual slots between them open to continuous garden walks.
  for(let row=0;row<2;row++)for(let i=0;i<9;i++){
   const x=row?-488+17.49*i:-481+19.27*i;
   const y=row?156+6.23*i:-201+11.44*i;
   const w=row?48.8:61.2,d=row?14.16:15.7,a=row?-1.165:-1.029;
   reserve(x,y,w+1,d+1,a);
   const P=(u,v,z)=>axis(x,y,u,v,a,z);
   const cut=(s,z)=>[[-.5,-.41],[-.436,-.5],[.429,-.5],[.5,-.34],[.5,.418],[.459,.5],[-.438,.5],[-.5,.426]].map(([u,v])=>P(u*(w+s),v*(d+s),z));
   const plate=(offset,z,h,color,m=7)=>{
    const hi=cut(offset,z+h);
    withFinish(m,()=>{
     connect(cut(offset,z),hi,color);
     for(let j=0;j<8;j++)tri(P(0,0,z+h),hi[j],hi[(j+1)%8],color)
    })
   };
   plate(3.46,.123,.17,0xbba68c,15);
   withFinish(14,()=>connect(cut(-1.21,.29),cut(-.38,14.01),0x627680));
   for(let j=1;j<4;j++)plate(.111,j*4.38,.35,0xdbdbd9);
   plate(.859,13.76,1.46,pearl);
   for(const k of [-1,1]){
    const [u,v]=P(k*(w*.5-.11),0);
    withFinish(7,()=>slab(u,v,1,d*.693,1.04,13.76,0xc4bcb5,a));
    for(let j=-2;j<3;j++){
     const [s,t]=P(j*.194*w,k*(d*.5-.24));
     slab(s,t,.451,1.14,.31,13.81,0xcac2b1,a)
    }
   }
   const [u,v]=P(-w*.48,0);
   slab(u,v,8.92,d*.45,3.95,.411,0x8f6b51,a,0xe3d9c5);
   const [s,t]=P(-w*.633,0);
   flat(s,t,w*.285,d*.306,walk,a,.311)
  }
  // The four rectilinear buildings along the southeast boundary carry
  // layered white roofs with a shaded court and recessed window bands.
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
   const x=278+144*j,y=273+62*k,a=.04;
   reserve(x,y,121,42,a);
   const local=(u,v,w,d,z,h,c,m=7)=>{
    const [s,t]=axis(x,y,u,v,a);
    withFinish(m,()=>slab(s,t,w,d,z,h,c,a))
   };
   local(0,0,126,46,.132,.128,0xcfb79d,3);
   local(0,0,114,36,.26,12.47,0x53788d,14);
   for(let l=0;l<3;l++)local(0,0,118,40,4.23*(l+1),.412,0xddd7cf);
   local(0,0,121,41,13.14,.812,pearl);
   local(0,0,119,39,13.948,.146,0xecf0ed);
   for(let s of [-1,1]){
    local(s*57,0,1.21,36,.32,12.68,0xcec7ba);
    for(let i=-5;i<6;i++)local(10.46*i,s*18.81,.6,1.25,.32,12.84,0xecded2);
    local(0,s*19.91,16,8,4.68,.42,0xc8b593);
    for(const side of [-1,1])local(side*6.8,s*22,.348,.346,.31,4.61,0x82694b)
   }
   for(let l=-4;l<5;l++)local(12.5*l,0,.142,39,14.09,.019,0xd1d2d1,9)
  }
  for(const q of [[-457,-316,96,73],[-351,-312,76,83],[219,48,53,46],[222,163,53,77]]){
   parking(...q);reserve(...q)
  }
  // The dome, its shallow copper companion and the corner lecture halls.
  reserve(-430,3,124,99);reserve(-62,244,74,55,-.39);
  reserve(67,312,150,105,.47);reserve(367,177,139,98,.7);
  reserve(-229,6,75,76);reserve(-163,293,39,255);reserve(-163,336,171,86);
  reserve(-420,98,65,122);reserve(-257,57,59,118);reserve(-163,393,295,27);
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
    if(inStreet(X,Y,s+.14)||!outside(X,Y,s))continue;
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
  for(let a of [-2.17,-.13,.411]){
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
  for(let [x,y,a] of [[-54.4,-19,1.57],[37,62,0],[-130,11,.997],[-290,13,1.54],[145,271,.18]]){
   flat(x,y,23,10,walk,a,.34);shelter(x,y,17,6.8,a);
   for(let k of [-1,1]){
    let [X,Y]=axis(x,y,4*k,0,a);seat(X,Y,a);
    let [m,n]=axis(x,y,10*k,2,a);
    bollard(m,n,2.88)
   }
  }

  // Scattered agaves, sand beds and native low shrubs along walkways.
  const agave=(x,y,r)=>{
   if(inStreet(x,y,r)||!outside(x,y,r))return;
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
   if(inStreet(x,y,2.25)||!outside(x,y,1.8))continue;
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

  // Leave the roadway and foreground plaza unobstructed.
  for(let i=trees.length-1;i>=0;i--){
    let [x,y]=trees[i];
    if((Math.abs(x+163)<38&&y>178)||(Math.abs(x+163)<105&&y>343))trees.splice(i,1)
  }
  // Keep the fine planting at the gate independent of the campus planting.
  seed=0x24688697;
  // Sossaman approach. The view is composed around the two flagpoles:
  // split carriageway, rippled copper lecture pavilions and blade canopy.
  {
   const ax=-163;
   const P=(u,v,z)=>[ax+u,416-v,z];
   const tool=(u,v,w,d,z,h,c,m)=>withFinish(m,()=>slab(ax+u,416-v,w,d,z,h,c));
   const bar=(p,q,r,c,m=7,n=6)=>withFinish(m,()=>azBeam(p,q,r,c,n));
   const leaf=0x884e3a;
   // Curbed cross street and central island, through to the academic promenade.
   tool(0,125,82,248,.205,.08,0xc5aa8b,6);
   tool(0,128,38,250,.285,.065,0xd7c5b7,3);
   tool(0,117,24.1,238,.35,.055,0x5b5759,4);
   tool(0,19,275,18,.348,.06,0x615c5c,4);
   for(const v of [9.8,28.2]){
    tool(0,v,272,.159,.412,0,0xeee8e0,9);
    for(const k of [-1,1])tool(76*k,v+Math.sign(v-19)*2,125,3.5,.368,.075,0xd6c1b0,3)
   }
   for(let s of [-1,1]){
    tool(12.2*s,135,.34,216,.386,.192,0xddd5cb,15);
    tool(12.2*s,4,.34,12,.386,.165,0xddd5cb,15);
    tool(11.34*s,135,.12,209,.409,0,0xe4ded1,9);
    tool(3*s,134,.12,192,.41,0,0xd6a249,9);
    for(let i=0;i<25;i++)tool(s*7.5,9*i+32,.118,3.47,.41,0,0xedece6,9);
    for(let n=0;n<15;n++)tool(s*(16.3+n*7.3),19,.106,4.3,.411,0,0xf0e9dd,9);
    for(let i=0;i<32;i++){
     const u=12.8*s,v=33+i*2.48;if(s===1&&v>55&&v<65)continue;
     withFinish(7,()=>disk(ax+u,416-v,.091,.091,.428,1.17,0xa8a5a1,0,0xece2d9,12));
     withFinish(9,()=>disk(ax+u,416-v,.096,.096,1.39,.055,0x554b46,0,0x736558,12))
    }
   }
   for(let v of [14.4,30.44]){
    tool(0,v,23.9,3.02,.416,0,0xcebaab,15);
    for(let k=0;k<8;k++){
     let b=v-1.29+.36*k;
     for(let j=0;j<30;j++){
      const color=[0xc1b1a1,0xd4c6ba,0xb2a193,0x9d938b,0xb7aca4];
      tool((j-14.65+(k%2)*.5)*.784,b,.765,.34,.425,0,color[~~(rnd()*5)],15)
     }
    }
   }
   for(let k of [-1,1])for(let j=0;j<6;j++){
    tool(15*k,12+j*2.55,3.7,1,.414,0,0xe4d8cb,9)
   }
   // The nearer median and the curved island supporting the two flagpoles.
   for(let [v,d] of [[2.84,14.1],[72,67.5],[160,99]]){
    for(let i=0;i<2;i++){
     const w=i?2.53:2.72,c=i?0x967c64:0xd3bca6;
     const z=i?.526:.41,h=i?.054:.15;
     tool(0,v,2*w,d-4,z,h,c,i?6:3);
     for(let s of [-1,1])withFinish(i?6:3,()=>disk(ax,416-(v+(d/2-2)*s),w,2,z,h,c))
    }
    for(let j=0;j<d*3;j++){
      let u=(rnd()-.5)*4.52,b=v+(rnd()-.5)*(d-1.53);
      let w=.46+rnd()*.96;
      shrub(ax+u,416-b,.55,w,w*(.52+rnd()*.39),[0,0,1,3,0,3,2][j%7])
    }
   }
   for(let j=0;j<52;j++){
    const v=6+j*.096,u=(rnd()-.5)*4.6;
    if(v<8.78||Math.abs(u)<1.72)shrub(ax+u,416-v,.387,.53+rnd()*.8,.51+rnd()*.48,[0,0,1,3][j%4])
   }
   // Curved, glazed volumes flanking the entrance. A continuous copper roof
   // sweeps down as it reaches the drop-off. Each horizontal seam follows it.
   function auditorium(side){
    const rows=68,bays=13;
    function shell(t,q,edge=0){
     const xx=side===1?16.8:14.75;
     const u=xx+62*t,v=side===1?71+15*Math.pow(t-.51,2):47+32*Math.pow(t-.41,2);
     const fade=1-Math.exp(-t*(side===1?7:4));
     const base=side===1?6.12+5.93*fade+1.72*sin(2*pi*(t-.08)):5.49+1.13*fade+.89*sin(pi*t);
     const tall=(side===1?2.64:5.75)*Math.pow(Math.max(0,sin(pi*t)),.7);
     const peak=base+tall*(1-Math.pow(1-Math.min(q*2.5,1),2))-.02*q;
     return P(side*(u+2.1*q),v+q*(36+10*sin(t*pi))-edge,peak)
    }
    const low=(t,q)=>{let [x,y]=shell(t,q);return [x+side*(2.58-.76*sin(pi*t)),y-2.7,.485]};
    for(let i=0;i<rows;i++){
     const t=i/rows,b=(i+1)/rows;
     const a=shell(t,0),c=shell(b,0);
     const bottom=low(t,0),next=low(b,0);
     const glazing=(r,z)=>low(r,0).map((u,j)=>u+(shell(r,0)[j]-u)*z);
     withFinish(17,()=>quad(bottom,next,c,a,0x967b6f,1));
     const wall=(t,h,offset=0)=>{let [x,y]=shell(t,.255);return [x,y+offset,h]};
     const h1=shell(t,.248)[2]-.7,h2=shell(b,.248)[2]-.7;
     const tint=i%19<7?0x9b7961:i%18<12?0x69594e:0x947862;
     withFinish(19,()=>quad(wall(t,.31),wall(b,.31),wall(b,h2),wall(t,h1),tint));
     if(i%14<6)withFinish(18,()=>quad(wall(t,.76,.04),wall(b,.76,.04),wall(b,3.96,.04),wall(t,3.96,.04),0x946447));
     if(i%6===0)withFinish(9,()=>bar(wall(t,.36),wall(t,h1),.223,0x786251,9));
     for(let e=0;e<(side===1?2:1);e++){
       const z=e?8.73:4.64;
       if(h1<z||h2<z)continue;
       const panel=(u,h)=>{let [x,y]=shell(u,.085);return [x,y,h]};
       withFinish(7,()=>quad(panel(t,z),panel(b,z),wall(b,z),wall(t,z),0x8c6b59));
       bar(panel(t,z),panel(b,z),.144,0x55453d,9,4);
       bar(panel(t,z-.122),panel(b,z-.122),.046,0xf7d185,11,4);
       if(i%3===0)bar(panel(t,z-.098),wall(t,z-.098),.046,0xf7d185,11,4)
     }
     bar(bottom,a,.092,0x352730,9);bar(a,c,.16,0x613832,9);
     if(side<0)bar(glazing(t,.54),glazing(b,.54),.052,0x735748,7);
     for(let j=0;j<bays;j++){
      const r=j/bays,s=(j+1)/bays;
      withFinish(12,()=>quad(shell(t,r),shell(b,r),shell(b,s),shell(t,s),side>0?0xa86954:0xc97853,1.01+.036*sin(i*3.4)));
      if(i%6===0)bar(shell(t,r),shell(t,s),.024,0x744735,9,4);
      if(j<6)bar(shell(t,r),shell(b,r),.04,0x8d5844,9,4)
     }
     const under=p=>[p[0],p[1]-.035,p[2]-.24];
     withFinish(9,()=>quad(a,c,under(c),under(a),0x764435));
     const back=i=>shell(i,1);
     withFinish(15,()=>quad(low(t,1),low(b,1),back(b),back(t),0xb49783));
     for(let j=0;j<4;j++){
      const r=j/4,s=(j+1)/4;
      const soffit=(a,v)=>{let [x,y,z]=shell(a,0);return [x+v*side*2.35,y-v*5,z-.20-.16*v]};
      withFinish(9,()=>quad(soffit(t,r),soffit(b,r),soffit(b,s),soffit(t,s),0x814f32))
     }
    }
    for(let t of [0,1])for(let j=0;j<bays;j++){
     const u=j/bays,v=(j+1)/bays;
     withFinish(17,()=>quad(low(t,u),low(t,v),shell(t,v),shell(t,u),0x3d5262));
     bar(low(t,u),shell(t,u),.115,0x392f31,9)
    }
   }
   auditorium(-1);auditorium(1);
   // Cantilevered entrance roof, slender leading edge with a brushed underside.
   const whiteMetal=0xe2e1e5;
   function blade(t,v,b){
    const u=-5.6+31.2*t,r=sin(t*pi);
    const x=u+(v-.53)*(1.7-1.8*t),y=61.8+13*v+1.5*t-2.35*r;
    const z=6.3-.42*t+.21*sin(2*pi*t)+.16*sin(v*pi)+.8*v*v;
    return P(x,y,z-b*(.31+.63*r))
   }
   for(let i=0;i<45;i++)for(let j=0;j<8;j++){
    let l=i/45,r=(i+1)/45,a=j/8,b=(j+1)/8;
    for(let h of [0,1])withFinish(7,()=>quad(blade(l,a,h),blade(r,a,h),blade(r,b,h),blade(l,b,h),h?0xa5a0a1:whiteMetal));
    if(!j||j===7){
      let v=j?1:0;
      withFinish(7,()=>quad(blade(l,v,0),blade(r,v,0),blade(r,v,1),blade(l,v,1),whiteMetal))
    }
    if(i===0||i===44){
     let t=i?1:0;
     withFinish(7,()=>quad(blade(t,a,0),blade(t,b,0),blade(t,b,1),blade(t,a,1),whiteMetal))
    }
   }
   // Forked median columns echo the profile of the observation tower.
   for(let v of [63.4,67.2,71.4]){
    for(let k of [-1,1]){
     const branch=t=>P(k*(.47+2.21*t*t),v,.56+5.55*t);
     for(let j=0;j<11;j++)bar(branch(j/11),branch((j+1)/11),.118+.065*j/11,0xe9e5eb,7,8);
     bar(P(.1*k,v,.8),P(1.1*k,v,6),.135,whiteMetal,7);
     if(v>66)bar(P(12.57,v,.4),P(12.5+k*2.36,v,5.5),.246,whiteMetal,7)
    }
   }
   // Structural die-cast portal. One continuous rounded face, a recessed
   // back, cantilevered soffit and cranked piers into a concrete plinth.
   const face=56.9, depth=7.1;
   const welcome=(u,v,z)=>P(u,face+v,z);
   const bez=(a,b,c,n=12)=>Array.from({length:n},(_,j)=>{
     const t=j/n;
     return a.map((v,i)=>(1-t)*(1-t)*v+2*(1-t)*t*b[i]+t*t*c[i])
   });
   const border=[
    [9.28,6.027],[22.95,6.027],
    ...bez([23.22,6.024],[24.28,6.01],[24.72,5.12],11),
    ...bez([24.72,5.12],[25.38,3.94],[25.76,3.064],10),
    [25.76,3.064],[12.425,3.064],
    ...bez([12.38,3.07],[11.05,5.50],[9.28,6.027])
   ];
   const cast=(points,d1,d2,col,m=7)=>{
    const shape=v=>points.map(([u,h])=>welcome(u,v,h));
    withFinish(m,()=>{connect(shape(d1),shape(d2),col);
     for(let d of [d1,d2]){
      const row=shape(d);
      const center=row.reduce((a,q)=>a.map((k,i)=>k+q[i]/row.length),[0,0,0]);
      for(let i=0;i<row.length;i++)tri(center,row[i],row[(i+1)%row.length],col)
     }
    })
   };
   cast(border,0,depth,0xe6e0df,7);
   cast([[12.42,3.07],[25.76,3.07],[25.2,2.48],[24.23,1.97],[12.59,1.97]],-.04,depth,0xbbadab,7);
   cast([[12.41,3.09],[17.06,2.5],[14.72,.451],[12.31,.451]],0,depth,0xd7cacc,7);
   cast([[20.01,2.48],[24.5,2.49],[23.93,.466],[22.18,.466]],1.56,depth,0xad9f9a,7);
   cast([[12.45,.36],[24.26,.36],[24.35,.57],[12.45,.57]],-.45,depth+.7,0xd6cfc6,15);
   // Full-height pier connecting the underside to the island.
   cast([[8.48,5.9],[9.33,5.944],[12.96,2.99],[13.4,.542],[12.23,.542]],.6,depth,0xd4c9c6);
   bar(welcome(12.47,-.102,3.136),welcome(25.88,-.105,3.136),.066,0xc5e7ff,10);
   bar(welcome(12.47,-.065,3.271),welcome(25.73,-.065,3.271),.029,0xb6bfd2);
   for(let j=0;j<4;j++){
    const v=1.5+j*1.68;
    bar(welcome(15.71,v,1.953),welcome(21.47,v,1.953),.046,0xefdaaa,11)
   }
   signage('U.S. SPACE ACADEMY',...welcome(19.9,-.128,4.33),8.29,1.012,0,0xc4e3ff);
   const emblem=(t,r=.846)=>welcome(14.696+cos(t)*r,-.159,4.285+sin(t)*r);
   withFinish(9,()=>{
    for(let i=0;i<64;i++)tri(welcome(14.696,-.16,4.285),emblem(i*tau/64),emblem((i+1)*tau/64),0x0649a8);
    tri(welcome(14.05,-.203,3.76),welcome(15.62,-.203,4.86),welcome(14.789,-.203,4.49),0xff2b27);
    for(let j=0;j<38;j++){
     const q=t=>welcome(14.7+.67*cos(t),-.21,4.29+.24*sin(t)-.31*cos(t));
     bar(q(tau*j/38),q(tau*(j+1)/38),.011,0xd8ecff,10,4)
    }
    for(let k of [-1,1]){
      tri(welcome(13.16,-.16,5.11),welcome(13.16+k*.515,-.16,3.52),welcome(13.16,-.16,3.829),0x141c27);
      tri(welcome(13.16,-.202,4.86),welcome(13.16+k*.24,-.202,3.9),welcome(13.16,-.202,4.17),0x9096a3)
    }
   });
   signage('NASA',...welcome(14.69,-.252,4.26),1.36,.47,0,0xeaf4ff);
   for(let k of [-1,1])bar(welcome(13.16,-.176,5.1),welcome(13.16+k*.55,-.176,3.481),.039,0xe0e5ef,10);

   // Draped textile surfaces share the breeze, but are phased independently.
   for(const k of [-1,1]){
    const u=k*1.21, v=47.4, hh=9.74;
    bar(P(u,v,.42),P(u,v,hh+.14),.043,0xc6c9d1,13,12);
    withFinish(13,()=>dome(ax+u,416-v,.082,.082,.145,0xd8d2bb,0,hh+.1,10,6));
    function cloth(s,t,lift=0){
      return P(u+.049+2.11*s+.114*t*s,v+.124*sin(11*s+1.8*t+.72*k)*s+.24*s+lift,
       hh-.054-1.34*t-.46*s+.062*sin(13*s+2*t+k)*s)
    }
    for(let j=0;j<36;j++)for(let l=0;l<26;l++){
      const a=j/36,b=(j+1)/36,s=l/26,t=(l+1)/26;
      let c=k<0?(j<15&&l<14?0x23335e:Math.floor(l/2)%2?0xf7eee8:0xb52639):
       (l>=13?0x10275d:Math.floor((Math.atan2((.5-s)*.62,.5-a)+.001)*13/pi)%2?0xffb934:0xb0211e);
      withFinish(9,()=>quad(cloth(a,s),cloth(b,s),cloth(b,t),cloth(a,t),c))
    }
    if(k===-1){
     for(let j=0;j<9;j++)for(let b=0;b<(j%2?5:6);b++){
       const xx=.032+.069*b+.035*(j%2),yy=.04+j*.056;
       withFinish(9,()=>quad(cloth(xx-.009,yy-.013,-.019),cloth(xx+.009,yy-.013,-.019),cloth(xx+.009,yy+.013,-.019),cloth(xx-.009,yy+.013,-.019),0xfffdeb))
     }
    }else{
      const tip=i=>cloth(.5+cos(i*pi/5-pi/2)*(i%2?.072:.177),.5+sin(i*pi/5-pi/2)*(i%2?.108:.282),-.042);
      withFinish(9,()=>{for(let i=0;i<10;i++)tri(cloth(.5,.5,-.09),tip(i),tip(i+1),0xdd793d)})
    }
   }
   // Desert planting pockets interspersed with the concrete paving.
   for(let k of [-1,1]){
    for(let j=0;j<23;j++){
     const u=(17.2+8.1*rnd())*k, v=30+j*7.83;
     withFinish(6,()=>disk(ax+u,416-v,4.17,3.08,.342,.097,0xb2936e));
     for(let n=0;n<39;n++){
       const t=tau*rnd(),r=Math.sqrt(rnd());
       const b=1.46*rnd()+.28;
       shrub(ax+u+cos(t)*r*4.06,416-v+sin(t)*r*3.08,.371,b,b*(.46+rnd()*.48),[0,1,3,1,3,2,0,0,0][n%9])
     }
     if(v>37&&v<(k===1?134:112))continue;
     else tree(ax+u,416-v,.54+rnd()*.236);
    }

   }
   for(let [u,v,spin,paint] of [[-7,29,.034,0x909199],[-5,54,0,0x5e5e66],[-7.91,78,0,0xb2aba7],[-4.27,117,0,0x4b5264],[8.3,65,pi,0x313844],[4.4,104,pi,0x817c74],[6.1,130,pi,0xb6b1a6],[15.94,27,pi/2,0xdeded9],[8.15,10,pi/2,0x83909b]])motorcar(ax+u,416-v,.417,spin,paint,u===15.94);
   // A civilian aircraft on climb-out from the neighbouring airport, with
   // swept wings, cockpit glazing and twin engine pods.
   const fuselage=(u,v,z)=>P(95.04+u,448.2+v-u*.12,112.84+z+u*.169);
   const ring=(x,r,h=0)=>Array.from({length:12},(_,k)=>fuselage(x,r*cos(k*tau/12),h+r*sin(k*tau/12)));
   const sections=[[-14,.17,1.2],[-9,.95,.2],[-5,1.41],[7,1.45],[11,1.32],[12.7,.84,-.18],[13.8,.19,-.57]];
   for(let i=1;i<sections.length;i++)withFinish(7,()=>connect(ring(...sections[i-1]),ring(...sections[i]),i===5?0x596273:0xdadce3));
   withFinish(7,()=>{
    quad(fuselage(-14,0,1),fuselage(-9,0,1),fuselage(-13.15,0,5.3),fuselage(-14.74,0,5.36),0x56627a);
    for(let k of [-1,1]){
      quad(fuselage(-3,0,0),fuselage(3,0,0),fuselage(-6,14.7*k,1.7),fuselage(-7,14.7*k,1.7),0xa3aab6);
      quad(fuselage(-13,0,1),fuselage(-9,0,1),fuselage(-14,5.2*k,2),fuselage(-15,5.2*k,2),0xa3aab6);
      bar(fuselage(-2,k*4,-1.2),fuselage(1,k*4,-1.2),.78,0x535865,7,10)
    }
   });
  }
  // Two public walks from the south edge. Both have their own plant
  // palette, path curve, roadway and stopping positions.
  {
   for(let i=trees.length-1;i>=0;i--){
     const [x,y]=trees[i];
     if((x>-306&&x<-206&&y>-4&&y<137)||
        (x>-493&&x<-350&&y>-24&&y<154)||
        (x>-238&&x<-87&&y>223))trees.splice(i,1)
   }
   const pave=(k,t)=>k?
    [-415-.05*t-.114*t*t/95,134-t]:
    [-260-.037*t-.0062*t*t+.000059*t*t*t,108-t];
   function anchor(k,t,lift=0,z=.364){
     const [x,y]=pave(k,t);return [x+lift,y,z]
   }
   function ribbon(k,distance,side,width,z,hue,mat){
    for(let i=-14;i<distance;i+=2){
     let hi=Math.min(distance,i+2);
     const u=(t,j)=>anchor(k,t,side(t)+j*width*.5,z);
     withFinish(mat,()=>quad(u(i,1),u(hi,1),u(hi,-1),u(i,-1),hue))
    }
   }
   const cactus=(x,y,r,z=.36)=>{
    const t=tau*rnd();
    withFinish(9,()=>{
     for(let i=0;i<3;i++){
       const u=x+(i===0?0:r*cos(t)*i*.19*(i===1?-1:1));
       const v=y+(i===0?0:r*sin(t)*i*.19*(i===1?-1:1));
       const h=r*(i===0?1:.42+i*.125);
       const bottom=i===0?z:z+.18*r;
       if(i)azBeam([x,y,z+.21*r],[u,v,bottom+.14*r],.045*r,0x6c7951,8);
       azBeam([u,v,bottom],[u,v,z+h],r*.054,0x65704d,9);
       dome(u,v,.054*r,.054*r,.061*r,0x7a8753,0,z+h,8,3);
       for(let l=0;l<7;l++){
        let xx=u+.054*r*cos(l*tau/7),yy=v+.054*r*sin(l*tau/7);
        azBeam([xx,yy,bottom],[xx,yy,z+h-.033*r],r*.0037,0x9b9b65)
       }
     }
    })
   };
   for(const k of [0,1]){
    const end=k?87:106,lane=t=>k?9.13+4.5*sin(.022*t):5.44+1.84*sin(.063*t)+.027*t;
    ribbon(k,end,()=>0,34,.293,0xc5ab8a,6);
    ribbon(k,end,()=>0,5.16,.349,0xc19779,15);
    ribbon(k,end,()=>0,4.87,.362,k?0xc6b4a9:0xd8bdb0,3);
    ribbon(k,end,lane,k?6.62:3.73,.342,0xecdbc3,15);
    ribbon(k,end,lane,k?6.21:3.39,.361,k?0x626267:0x898282,4);
    if(k)for(let side of [-1,1])ribbon(k,end,t=>lane(t)+side*2.91,.069,.368,0xdad7cc,9);
    for(let t=-7;t<end;t+=3.3){
     const [xx,yy]=pave(k,t);
     withFinish(9,()=>flat(xx,yy,4.89,.017,0x87695c,0,.364));
     const s=lane(t);
     if(k)withFinish(9,()=>link(xx+s,yy,xx+lane(t+1.37)-.14,yy-1.37,.092,0xf6d9a3,.369));
     else for(const side of [-1,1]){
       const x=xx+s+side*1.56;
       withFinish(11,()=>disk(x,yy,.124,.124,.364,.022,0xe9cfad,0,0xffc060,8));
       lampPool(x,yy,1.32,.98)
     }
    }
    // Drought-tolerant planting layered by height, with clusters of red
    // yucca, silver agave, native grasses and palo verde.
    for(let j=0;j<1770;j++){
     const t=-4+(end-2)*(j<720?rnd()**2:rnd());
     const p=rnd(),s=lane(t),l=k?3.46:2.1;
     const u=p<.45?-2.78-rnd()*10:p<.75?2.92+rnd()*Math.max(.44,s-l-3.4):s+l+.39+6.2*rnd();
     const [x,y]=anchor(k,t,u);
     if(u>0&&Math.abs(u-s)<l+.24)continue;
     const color=rnd(),type=color>.93?2:color>.715?1:color>.575?3:0;
     const v=.396+rnd()*1.12;
     const w=type===2?v*.69:v,h=type===2?v*1.05:type===1?v*.67:v*(.47+rnd()*.28);
     shrub(x,y,.295,w,h,type)
    }
    for(let j=0;j<23;j++){
     const t=2.93+j*4.32;
     if(t>end-3)break;
     const u=j%2===0?-(8.5+9.3*rnd()):lane(t)+(k?9.4:11.6)+rnd()*5.2;
     const [x,y]=anchor(k,t,u),r=1.84+rnd()*1.89;
     if(j%5===2&&t>30)cactus(x,y,r,.282);
     else{
      trees.push([x,y,r,.898+.24*rnd(),rnd()*tau,.79+rnd()*.21,1]);
      withFinish(9,()=>disk(x,y,.113,.113,.28,r*.86,0x615346,0,0x63513e,8));
      lampPool(x,y,2.85,.26)
     }
    }
    for(let t=k?6.64:9.3;t<end-3;t+=10.94){
     const [x,y]=anchor(k,t,2.617);
     withFinish(7,()=>{
      disk(x,y,.072,.072,.29,.88,0x706563,0,0x6c5145,10);
      disk(x,y,.09,.09,1.133,.069,0x5d4b44,0,0x604f45,10)
     });
     withFinish(11,()=>disk(x,y,.077,.077,1.004,.113,0xffc060,0,0xffc060,10));
     lampPool(x-.64,y,2.51,.94);
     if(t<21)continue;
     let [u,v]=anchor(k,t+1.39,-2.956);
     withFinish(15,()=>flat(u,v,1.8,3.91,0xc9a486,0,.353));
     seat(u,v,-pi/2)
    }
    if(k){
     let t=13.91;
     motorcar(...anchor(k,t,lane(t)-1.27,.361),pi+.14,0xe8e1d7,true);
     motorcar(...anchor(k,46,lane(46)+1.42,.361),.09,0x5b606b)
    }
   }
   // The podium grounds the tower where it meets the promenade.
   for(let i=0;i<48;i++){
     const t=tau*i/48,outer=(r,z)=>[X+r*cos(t),Y+r*sin(t),z];
     const a=outer(19.67,.41),b=outer(19.67,5.21);
     withFinish(7,()=>azBeam(a,b,.083,0xad9085,6));
     const span=(r,z)=>[X+r*cos(t+tau/48),Y+r*sin(t+tau/48),z];
     withFinish(14,()=>quad(a,span(19.67,.41),span(19.67,5.21),b,0x695b47));
     withFinish(11,()=>azBeam(outer(21.6,5.25),span(21.6,5.25),.074,0xeab276));
     if(i%3===0)lampPool(a[0],a[1],5,.58)
   }
   withFinish(7,()=>disk(X,Y,21.72,21.72,5.29,.31,0xbaa399,0,0xd2ac8f,64));
   // A thinner wave canopy beyond the main copper hall.
   const edge=(t,r=0,z=0)=>[-222+35*t,319-19*r,6.85+1.45*cos((t-.23)*tau)+1.24*t+2.28*sin(pi*r)-.9*r+z];
   for(let j=0;j<46;j++){
     const t=j/46,u=(j+1)/46,foot=t=>[-222+35*t,321,.47];
     withFinish(14,()=>quad(foot(t),foot(u),edge(u),edge(t),0x566573));
     withFinish(7,()=>azBeam(foot(t),edge(t),.086,0x6f5a4a));
     withFinish(11,()=>azBeam(edge(t,0,-.12),edge(u,0,-.12),.061,0xf7d185));
     for(let l=0;l<16;l++){
       const q=l/16,r=(l+1)/16;
       withFinish(12,()=>quad(edge(t,q),edge(u,q),edge(u,r),edge(t,r),0xaf6b4c));
       if(l<7)withFinish(9,()=>azBeam(edge(t,q),edge(u,q),.045,0x845543))
     }
   }
   for(let j=0;j<8;j++){
    const cx=-182-29*rnd(),cy=330+rnd()*6;
    trees.push([cx,cy,2.2+1.1*rnd(),1,tau*rnd(),.8,1]);
    lampPool(cx,cy,3.2,.28)
   }
  }
  // A tapering illuminated marker stands between the divided arrival road
  // and the turn into the arena forecourt in ASU's sunset rendering.
  {
   const X=-99.6,Y=-42.5,a=.39;
   const at=(u,v,z)=>axis(X,Y,u,v,a,z);
   reserve(X,Y,22,20,a);
   disk(X,Y,10.6,8.4,.237,.275,0xbcaf99,a,0xcab8ab);
   disk(X,Y,9.41,7.76,.51,.235,0x88634c,a,0x887554);
   const levels=[[.751,6.66,4.73,0],[2.6,6.39,4.48,.052],[7.2,4.77,3.91,.417],[14.28,2.44,2.32,1.74],[22.4,.52,.96,2.644],[25.03,.12,.18,2.798]];
   const profile=([z,r,d,x])=>[at(x-r,0,z),at(x-.035,d,z),at(x+r,0,z),at(x,-d*.716,z)];
   for(let j=1;j<levels.length;j++){
    const lo=profile(levels[j-1]),hi=profile(levels[j]);
    withFinish(7,()=>connect(lo,hi,0xd8d4c9));
    withFinish(11,()=>azBeam(lo[1],hi[1],.137,0xffe7ce));
    withFinish(13,()=>azBeam(lo[2],hi[2],.162,0xe6e4d8))
   }
   const anchor=at(-1.941,2.029,7.218),angle=a+.688;
   const P=(u,v,z)=>axis(anchor[0],anchor[1],u,v-.19*z,angle,anchor[2]+z);
   for(let j=0;j<32;j++){
    const edge=i=>P(1.71*cos(tau*i/32),.243,1.71*sin(tau*i/32));
    withFinish(18,()=>tri(P(0,.243,0),edge(j),edge(j+1),0x143590))
   }
   signage('NASA',...P(0,.377,0),2.89,.721,angle,0xf3f9ff);
   for(const k of [-1,1]){
    const [x,y]=at(4.54*k,4.65,0);
    lampPool(x,y,5.44,.96);
    withFinish(11,()=>disk(x,y,.23,.23,.676,.119,0xffce8c,0,0xfdd694,12))
   }
   for(let j=0;j<55;j++){
    const a=tau*j/55,u=X+9.2*cos(a),v=Y+7.66*sin(a);
    shrub(u,v,.485,1.5+.53*rnd(),.81+.213*rnd(),j%3===1?1:0)
   }
  }
  // The arena terrace connects to the two branches of the drop-off loop.
  // Keep a clear line of sight to the west doors and the atrium.
  {
   route([[-138,49],[-118,30],[-102,14],[-79,6],[-66,-14],[-66,-41],[-70,-56],[-80,-63],[-95,-65],[-115,-61]],9.81,true,.347,7);
   route([[-119,-66],[-112,-23],[-121,5],[-139,24]],3.96,false,.297);
   route([[-76,-28],[-95,-17],[-99,12],[-81,23],[-55,13],[-29,32]],4.31,false,.284);
   route([[-50,31],[-10,50],[66,55],[128,48],[156,10]],4.85,false,.306);
   reserve(-53,-20,17,66);
   // Match the two side streets to the raised apron of the gate.
   for(const [u,v,x,y] of [[-205,205,-175,197],[-152,198,-121,204]]){
    const a=Math.atan2(y-v,x-u);
    withFinish(4,()=>link(u,v,x,y,8.33,0x605b5d,.429));
    withFinish(9,()=>link(u,v,x,y,.17,0xe5bd81,.44));
    for(let k of [-1,1]){
     const edge=(x,y)=>axis(x,y,0,3.96*k,a,.441);
     azBeam(edge(u,v),edge(x,y),.114,0xe3dccd)
    }
   }
   reserve(-76,-12,29,61);
   reserve(-109,74,32,40,-.495);
   reserve(-97,78,32,46,-.495);
   reserve(-145,61,42,36,-.514);
   reserve(-110,36,50,16,-.514);
   reserve(-105,11,43,34,-.05);
   reserve(58,50,161,24);
   reserve(53,-94,150,12);
   const edges=[[-39.7,-41,-39.7,2],[-128,69,-103,69],[7,41,83,41]];
   for(const [x,y,u,v] of edges){
    const a=Math.atan2(v-y,u-x),len=Math.hypot(u-x,v-y);
    link(x,y,u,v,12.8,0xdac8b6,.373);
    for(let i=0;i<len;i+=2.31){
     const q=axis(x,y,i,0,a);
     flat(q[0],q[1],.093,12.8,0xb9a292,a,.381)
    }
   }
   for(const [x,y,a] of [[-50,6,pi/2],[-51,-47,pi/2],[-96,13,-.42],[12,46,0],[100,46,0],[-116,88,.31],[-57,87,.11]]){
    const v=(i,j)=>axis(x,y,i,j,a,.339);
    const [A,B]=v(0,0);
    slab(A,B,11.61,2.33,.31,.49,0xbdab94,a,0xe7c6a6);
    slab(A,B,11.08,1.86,.799,.064,0x705439,a);
    for(let j=0;j<18;j++){
     const [u,w]=v((j-8.5)*.592,.49*sin(j*3.19));
     shrub(u,w,.843,1.13,1.14+.366*sin(j*1.31),j%5===0?2:0)
    }
    for(const k of [-1,1]){
     const [u,w]=v(k*6.78,.06);
     bollard(u,w,1.11);lampPool(u,w,3.41,.61)
    }
    reserve(x,y,16.86,4.71,a)
   }
  }
  // Irregular desert planting beds beneath the denser canopy of the wide
  // campus view. Avoid ceilings, roadway surfaces and pedestrian clearances.
  {
   const N=286,mask=new Uint8Array(N*N),cell=(x,y)=>Math.round((x+565)/4)+N*Math.round((y+530)/4);
   for(const [x,y,a,l,w] of tracks){
    const bound=.251+(l+w)*.25,c=cos(a),s=sin(a);
    const start=cell(x,y),r=Math.ceil(bound);
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
     if(Math.abs(c*i+s*j)*4<l+3.71&&Math.abs(c*j-s*i)*4<w+3.79)mask[start+i+j*N]=1
    }
   }
   const within=(x,y)=>x>=-518&&x<495&&y>=-378&&y<=383&&y>Math.max(.778*x-405,-.043*x-372);
   const free=(x,y,r=0)=>!mask[cell(x,y)]&&outside(x,y,r);
   const palette=[0x98865e,0x968557,0xa48f67,0x85814e,0x8f8a63,0xa68962,0xa59165];
   for(let j=0;j<955;j++){
    const x=rnd()*1021-520,y=rnd()*768-382;
    if(!within(x,y)||!free(x,y))continue;
    const a=tau*rnd(),rx=14+rnd()*23,ry=8+rnd()*13;
    const c=palette[j%7],z=.131+.041*rnd(),p=[x,y,z];
    const edge=Array.from({length:11},(_,i)=>{
     const t=tau*i/11,k=.74+.47*rnd();
     return axis(x,y,rx*k*cos(t),ry*k*sin(t),a,z)
    });
    withFinish(j%3===0?2:6,()=>{for(let i=0;i<edge.length;i++)tri(p,edge[i],edge[(i+1)%edge.length],c)})
   }
   for(let i=0;i<trees.length;i++){
    const [x,y]=trees[i];
    if(!within(x,y)||Math.abs(x+163)<33&&y>218||Math.abs(x+256)<44&&y>=0&&y<=140||Math.abs(x+425)<41&&y>=27&&y<=143)continue;
    if(!free(x,y,5.41))trees.splice(i--,1)
   }
   for(let j=0;j<82;j++)for(let i=0;i<110;i++){
    const x=-520+(i+rnd()*.754)*9.35,y=-380+(j+rnd()*.817)*9.35;
    if(!within(x,y)||!free(x,y,2.91))continue;
    if(x>-156&&x<-47&&y>-69&&y<23)continue;
    if(x>-206&&x<-133&&y>9&&y<86)continue;
    if(x>-207&&x<-107&&y>110&&y<230)continue;
    if(x>-224&&x<-102&&y>182||x>-312&&x<-177&&y>-30&&y<127||x>-490&&x<-370&&y>35&&y<141)continue;
    const lush=.94+.27*sin(x*.043-y*.034)+.18*sin(y*.094)+.14*cos(x*.106+y*.059);
    const r=(4.21+3.63*rnd())*Math.min(1.3,lush);
    trees.push([x,y,r,1.043+.298*rnd(),rnd()*tau,.698+rnd()*.37,rnd()>.34?1:0]);
    if(i%2===0){
     const w=1.61+2.56*rnd();
     shrub(x+r*.646,y-r*.439,.18,w,w*(.44+rnd()*.34),j%3===1?1:0)
    }
   }
   // Low, curved planting islands frame the marker and its access plaza.
   for(const [x,y,r,scale] of [
    [-93,-28,3.86,.94],[-106,-23,3.21,.88],[-92,-22,4.41,1],[-88,-36,4.7,1.1],[-90,-48,3.45,.84],
    [-79,-41,3.32,1.17],[-111,-10,4.33,.811],[-111,9,5.81,1.04],[-95,8,4.26,.93],[-98,-15,3.74,1.13],
    [-130,8,4.91,.935],[-148,-15,6.91,.92],[-157,0,6.13,.84],[-163,18,4.71,.81],[-163,32,4.72,.86]
   ]){
    disk(x,y,r*1.52,r*1.14,.182,0,0x827954,.4,0x7c804a,11);
    trees.push([x,y,r,scale,rnd()*tau,.83+.163*rnd(),1]);
    for(let k=0;k<21;k++){
     const t=k*tau/21,f=2+rnd()*4.19;
     const u=x+f*cos(t),v=y+f*sin(t);
     if(!mask[cell(u,v)])shrub(u,v,.176,1.86,1.04,k%4===0?1:0)
    }
   }
   // Preserve open sightlines at the tower and dome while finishing their
   // flanking beds and carrying the campus canopy up to the road.
   for(const [x,y,u,v,n,r] of [
    [-508,-41,-501,135,22,6.34],[-499,72,-450,90,10,5.33],[-380,88,-383,134,8,6.14],
    [-292,23,-290,131,18,5.5],[-221,41,-215,117,11,5.36],[-186,86,-184,168,12,5.38],
    [-201,196,-206,264,10,6.34],[-129,209,-133,282,9,4.85],[-122,167,-64,191,9,5.75],
    [-381,125,-369,167,6,6.54],[-346,202,-297,212,6,5.433],[-115,371,-29,377,14,5.155]
   ]){
    for(let j=0;j<n;j++){
     const t=(j+.207)/n,s=x+(u-x)*t+6*(rnd()-.5),b=y+(v-y)*t+6*(rnd()-.5);
     if(mask[cell(s,b)]||!outside(s,b,4.5))continue;
     trees.push([s,b,r*(.747+.523*rnd()),1.21,rnd()*tau,.84+.199*rnd(),1])
    }
   }
   for(const [x,y,w,d] of [[-218,103,14,56],[-298,50,14,73],[-458,101,25,39],[-380,118,17,42],[-173,103,24,50],[-10,51,13,23],[151,40,12,34],[150,141,13,24]]){
    for(let i=0;i<146;i++){
     const a=rnd()*tau,r=Math.sqrt(rnd()),u=x+w*r*cos(a),v=y+d*r*sin(a),s=.48+1.94*rnd();
     if(!mask[cell(u,v)]&&outside(u,v,.723))shrub(u,v,.2,s,s*.635,i%7===0?2:i%4===0?1:0)
    }
   }
  }
  // Nearby hangars and university blocks are traced against the 3.6 km
  // aerial tile. The proposal supplies their silhouettes, not floor plans.
  {
   const unit=3600/2048;
   const geo=(u,v)=>[(u-1024)*unit,(v-1024)*unit];
   const building=(u,v,w,d,h,a=0,hangar=false)=>{
    const [x,y]=geo(u,v);
    const hue=[0xe2ded5,0xcccac6,0xbac1c2,0xe3ded6,0xc2c0bb][(u+v)%5];
    const W=w*unit,D=d*unit;
    const P=(l,m,z)=>axis(x,y,l,m,a,z);
    const box=(l,m,w,d,z,h,c,k=7)=>{
     const [X,Y]=P(l,m,z);
     withFinish(k,()=>slab(X,Y,w,d,z,h,c,a))
    };
    box(0,0,W,D,.048,h,hangar?0x9e9991:0xbfb5a5,hangar?7:15);
    if(hangar){
     for(const k of [-1,1]){
      const slope=(u,v)=>P(W*u*.512,D*v*.517,h+.23+1.89*(1-Math.abs(v)));
      withFinish(7,()=>{
       quad(slope(-1,k),slope(1,k),slope(1,0),slope(-1,0),hue);
       tri(slope(k,-1),slope(k,1),slope(k,0),0xbeb5ae)
      });
      box(0,k*D*.502,W*.84,.63,.12,h*.817,0x7f8586,9);
      box(0,k*D*.516,W*.838,.37,h*.637,h*.115,0x58657a,14);
      for(let j=-3;j<=3;j++)box(j*W*.133,k*D*.521,.42,.35,.21,h*.804,0xb4b3ae);
      box(0,k*D*.523,W*.865,.65,h*.811,.33,0xf4c888,18)
     }
    }else{
     box(0,0,W+1.4,D+1.4,h,.72,hue);
     if(h>8)for(let i=1;i<=Math.floor(h/4);i++)box(0,0,W+.65,D+.67,i*4-2.61,1.79,0x62757c,14);
     for(let j=-1;j<=1;j++)box(W*.212+j*W*.109,-D*.17,W*.085,D*.183,h+.72,1.22,0x9c9e9c)
    }
   };
   // The airfield apron and its offset taxi lane continue beyond the tile.
   const pave=(points,w,z,c,m)=>{
    const p=points.map(([u,v])=>geo(u,v));
    withFinish(m,()=>{
     for(let i=1;i<p.length;i++){
      link(...p[i-1],...p[i],w,c,z);
      if(i<p.length-1)disk(...p[i],w*.5,w*.5,z+.002,0,c,0,c,12)
     }
    })
   };
   const apron=[[1322,550],[1335,600],[1397,689],[1559,533],[1722,374],[1753,332],[1657,247],[1583,241],[1530,341]];
   const poly=(points,z,c,m)=>{
    const list=points.map(([u,v])=>[...geo(u,v),z]);
    withFinish(m,()=>{for(let i=1;i<list.length-1;i++)tri(list[0],list[i],list[i+1],c)})
   };
   poly(apron,.114,0xa3a09d,3);
   poly([[1508,27],[1585,27],[1584,263],[1658,255],[1674,318],[1574,368],[1510,369]],.117,0xaea8a0,3);
   poly([[1498,329],[1533,329],[1545,371],[1438,462]],.119,0xb3aba3,3);
   const run=[[1770,13],[2031,283]],taxi=[[1676,20],[2026,381]];
   pave(run,44,.137,0x8b8784,4);pave(taxi,23,.137,0x989490,4);
   pave([[1654,313],[1789,190],[1849,249],[1917,165]],21,.134,0xa39e95,3);
   pave([[1557,191],[1787,191]],29,.139,0xb9b1a5,3);
   const taxiLines=[
    [[1556,35],[1557,326],[1526,398],[1369,557],[1358,584],[1383,623],[1400,629],[1709,330]],
    [[1560,192],[1773,192],[1833,239],[1870,232],[1916,163]],
    [[1513,393],[1570,389],[1654,319],[1787,190]],taxi
   ];
   for(const path of taxiLines)pave(path,.93,.175,0xf3c977,9);
   const [A,B]=run.map(q=>geo(...q)),a=Math.atan2(B[1]-A[1],B[0]-A[0]),L=Math.hypot(B[1]-A[1],B[0]-A[0]);
   for(let k of [-1,1]){
    const [x,y]=axis(...A,0,k*21,a),[X,Y]=axis(...B,0,k*21,a);
    withFinish(9,()=>link(x,y,X,Y,.78,0xf6efdb,.19));
    for(let i=0;i<L;i+=21){
     const [u,v]=axis(...A,i,k*23,a);
     withFinish(10,()=>slab(u,v,1.83,1.83,.19,1.11,0xf8faff,a));
     if(k===1&&i%42===0){
      const [s,t]=axis(...A,i,0,a);
      withFinish(9,()=>flat(s,t,18,1.16,0xe6dfd6,a,.192))
     }
    }
   }
   for(const path of taxiLines){
    for(let i=1;i<path.length;i++){
     const [x,y]=geo(...path[i-1]),[X,Y]=geo(...path[i]);
     const n=Math.max(1,Math.round(Math.hypot(x-X,y-Y)/31));
     for(let j=0;j<n;j++){
      const t=j/n;
      withFinish(11,()=>slab(x+(X-x)*t,y+(Y-y)*t,1.16,1.16,.19,.781,0xffbf78))
     }
    }
   }
   // Painted bays meet the apron lane and leave the centre open.
   for(const [u,v,a] of [[1616,269,0],[1616,313,0],[1422,536,.81],[1500,465,.81],[1584,380,.81],[1593,103,0]]){
    const [x,y]=geo(u,v);
    const edge=(l,m)=>axis(x,y,l,m,a,.181);
    const stripe=(l,m,L,M,w,col)=>withFinish(9,()=>link(...edge(l,m).slice(0,2),...edge(L,M).slice(0,2),w,col,.186));
    stripe(-19,0,33,0,.39,0xf4cc73);
    for(const k of [-1,1]){
     stripe(-15,3*k,-15,18*k,.38,0xddd9cc);
     stripe(-15,18*k,15,18*k,.38,0xddd9cc);
     stripe(-7,0,-7,k*4,.4,0xf1cc70)
    }
   }
   const frontage=[[1402,723],[1493,655],[1586,626],[1651,605],[1727,540],[1797,463],[1883,529]];
   route(frontage.map(q=>geo(...q)),8.42,true,.168,13);
   route([[1401,722],[1377,713],[1330,670],[1290,627]].map(q=>geo(...q)),8.42,true,.168,12);
   pave([[1445,671],[1521,631],[1601,610],[1658,588],[1731,514]],9,.159,0x9c9590,3);
   for(const [u,v,ang] of [[1493,644,-.4],[1540,633,-.18],[1647,597,-.47],[1741,518,-.68]]){
    const [x,y]=geo(u,v);
    for(let j=-4;j<5;j++)if(j%3!==0){
     const [s,t]=axis(x,y,5.76*j,0,ang);
     withFinish(7,()=>slab(s,t,2.51,4.92,.236,1.1,j%2===0?0x8a8e91:0xcfc9bf,ang));
     withFinish(9,()=>slab(s,t,2.42,3.1,1.335,.62,0x4b5764,ang))
    }
   }
   // Hangar doors face the apron. The taller stepped terminal is on its west edge.
   for(const params of [
    [1316,542,32,27,-.73],[1341,604,26,16,-.79],[1364,637,19,16,-.79],[1396,468,52,18,-.745],
    [1442,426,35,29,-.75],[1489,612,104,46,-.758],[1564,534,45,32,-.742],[1631,557,38,41,-.725],
    [1636,428,51,35,-.767],[1690,417,41,22,-.737],[1742,454,41,37,-.73],[1812,403,65,31,.799],
    [1481,250,29,38,0],[1491,181,22,53,0],[1474,73,30,14,0],[1404,312,26,29,0],
    [1344,289,25,17,0],[1355,242,48,21,0],[1224,442,31,18,0],[1117,516,33,26,0],
    [1253,672,32,18,-.745],[1552,695,66,18,-.292]
   ])building(...params.slice(0,4),params[2]>40?13.3:9.68,params[4],true);
   building(1536,127,51,180,12);
   building(1545,228,44,38,16);building(1535,295,35,76,8.5);
   for(let j=0;j<7;j++)building(1570,54+24*j,13,5,6.4);
   // A glazed operations cab over a tapered shaft and illuminated apron.
   {
    const [x,y]=geo(1586,592);
    const ring=(r,z)=>oval(x,y,r,r,z,0,16);
    const bands=[[8.56,.14],[8.56,4.86],[5.32,6.48],[4.22,53.71],[7.89,56.34],[8.15,60.11],[10.4,61.13],[10.4,61.79],[8.65,61.81],[10.02,67.04],[10.65,67.35],[10.65,68.4],[6.48,69.17],[5.1,70.2]];
    for(let j=1;j<bands.length;j++){
     const mat=j===9?14:j===5||j===8?11:j===4||j===11?9:7;
     withFinish(mat,()=>connect(ring(...bands[j-1]),ring(...bands[j]),mat===14?0x556879:mat===9?0x544843:0xcfb9a0))
    }
    for(let j=0;j<16;j++){
     const d=j*tau/16,p=(r,h)=>[x+r*cos(d),y+r*sin(d),h];
     withFinish(7,()=>azBeam(p(8.63,61.81),p(10.17,67.04),.164,0x695854));
     if(j%4===0)withFinish(18,()=>azBeam(p(5.37,5.7),p(4.26,53.63),.27,0xfdbe6c))
    }
    withFinish(9,()=>disk(x,y,5.2,5.2,70,.63,0x6f6161,0,0x807475,16));
    withFinish(7,()=>azBeam([x,y,70],[x,y,77],.227,0xeee1da));
    withFinish(18,()=>disk(x,y,.92,.92,76.76,1.16,0xf94023,0,0xff3e2d,8));
    building(1580,607,27,10,6)
   }
   for(const [u,v] of [[1584,265],[1538,365],[1459,431],[1427,514],[1344,561],[1433,634],[1554,550],[1639,491],[1671,380],[1731,418]]){
    const [x,y]=geo(u,v);
    withFinish(7,()=>slab(x,y,.42,.42,.13,19.63,0xafa9a0));
    withFinish(11,()=>slab(x,y,3.41,1.46,19.28,1.14,0xffc060));
    lampPool(x,y,18,1)
   }
   // Parked aircraft echo the pair visible alongside the terminal in the aerial tile.
   for(const [u,v,a,s] of [[1616,269,pi,.96],[1616,313,pi,.92],[1422,536,-2.42,.63],[1500,465,-2.39,.67],[1584,380,-2.35,.61],[1593,103,pi,.91]]){
    const [x,y]=geo(u,v);
    const p=(l,m,z)=>axis(x,y,l*s,m*s,a,z*s);
    withFinish(7,()=>{
     azBeam(p(-12,0,2.67),p(13,0,2.67),s*1.69,0xdadce3,8);
     azBeam(p(12,0,2.67),p(15.2,0,2.67),s*1.26,0x586375,8);
     azBeam(p(-15.5,0,3.51),p(-10,0,2.67),s*1.26,0xdadce3,8);
     quad(p(-16,0,3.58),p(-9,0,3.31),p(-14.5,0,8.57),p(-17,0,8.61),0x374e72);
     for(const k of [-1,1]){
      quad(p(-4,0,2.74),p(3,0,2.74),p(-4,16*k,3.65),p(-6,16*k,3.65),0xd2d4dd);
      quad(p(-14,0,3.53),p(-10,0,3.1),p(-14,6*k,4.1),p(-15,6*k,4.1),0xd6d8dd);
      azBeam(p(-2,k*5,1.89),p(1,k*5,1.89),.93*s,0x304464,7);
      azBeam(p(-3,k*2,.211),p(-3,k*2,2.87),.42*s,0x4a4845)
     }
    })
   }
   // Roads connect the campus boundary to the tile's existing crossings.
   for(const points of [
    [[562,188],[562,603],[558,955],[558,1097],[562,1230],[566,1354],[567,1463]],
    [[560,1354],[750,1343],[893,1345],[968,1360],[1108,1449],[1251,1540],[1316,1565],[1467,1571]],
    [[1467,1558],[1468,1173],[1465,931],[1453,852],[1412,766],[1291,634],[1273,592],[1274,539],[1290,508],[1394,400],[1425,361],[1435,321],[1435,25]],
    [[558,1100],[667,1103],[723,1139]],[[556,845],[679,854],[722,847]],[[562,1250],[624,1251],[695,1248],[724,1250]],
    [[1315,1085],[1396,1080],[1468,1100]],[[812,803],[817,659],[817,403],[851,402],[862,340]],
    [[1131,873],[1143,780],[1141,607],[1141,357]],[[1315,1171],[1408,1170],[1467,1172]]
   ])route(points.map(q=>geo(...q)),12.23,true,.202,13);
   for(const params of [
    [804,87,46,54,11],[1008,187,22,38,13],[1104,132,26,29,13],[1169,140,54,18,11],[1353,106,43,74,14],
    [949,240,17,25,14],[1000,242,21,23,14],[1050,245,24,23,14],[1111,247,22,23,14],
    [904,309,46,34,13],[997,321,41,23,14],[1165,283,34,43,11],[1218,312,32,28,9],[1282,309,46,17,12],
    [1210,462,27,21,12],[1172,535,14,42,7],[1074,450,28,22,9],[787,534,23,24,8],[833,550,51,10,9],
    [819,575,74,10,7],[886,380,34,26,9],[608,919,21,27,12],[661,880,28,41,9],[670,934,44,22,8],
    [508,1216,24,38,9],[459,1122,81,16,7],[632,1476,33,24,13],[653,1508,70,14,14]
   ])building(...params);
   for(let j=0;j<4;j++)for(const side of [-1,1])building(951+54*j,246+side*17,35,11,13);
   for(const [u,v] of [[1259,499],[1276,473]]){
    const [x,y]=geo(u,v);
    withFinish(7,()=>{
     disk(x,y,13,13,.027,19.91,0xd5d3c9,0,0xe2dcd1,22);
     disk(x,y,13.34,13.34,19.63,.767,0xe9e6dc,0,0xeee8df,22)
    })
   }
   // Lower buildings and court trees around the campus edge.
   for(let j=0;j<7;j++)for(let i=0;i<17;i++){
    const u=695+i*26+rnd()*9,v=612+j*25+rnd()*7;
    if(Math.abs(u-817)<17||u>1085&&v>743||u>840&&v>782||u>728&&v>787)continue;
    const [x,y]=geo(u,v),m=(i+j)%4;
    const col=[0xc3a98c,0xb4997e,0xa8937a,0xc8b79c][m];
    const a=(rnd()-.5)*.536;
    withFinish(15,()=>slab(x,y,18.3,15.4,.065,5.72,col,a));
    withFinish(7,()=>slab(x,y,19.8,16.8,5.715,.64,col,a));
    for(let k=0;k<5;k++)tree(x+(rnd()-.5)*37,y+(rnd()>.5?1:-1)*(11+12*rnd()),.74+rnd()*.93)
   }
   for(const [u,v,U,V,n] of [[585,421,578,897,72],[545,654,545,1041,65],[637,980,703,981,19],[1215,380,1346,415,39],[1370,385,1282,525,32],[1118,306,901,341,62],[1221,92,928,83,56],[1300,447,1395,337,38],[1160,595,1188,300,44],[1329,39,1329,286,51],[1260,693,1113,775,46],[1351,758,1417,897,41]]){
    plant(...geo(u,v),...geo(U,V),n,31,1.26)
   }
  }
  // In the Mesa sunset rendering two broad motor courts and a row of
  // low roofs sit between the academic precinct and the apron.
  {
   function island(x,y,w,d,a){
    const p=(u,v,z)=>axis(x,y,u,v,a,z);
    withFinish(4,()=>flat(x,y,w,d,0x615f62,a,.139));
    const shades=[0xc2c1c5,0x324359,0x535865,0x70828f,0xe2e2e2,0xab7668,0x5f7171];
    const n=Math.floor((w-10)/3.51);
    for(let row=0;row<Math.floor(d/16);row++){
     const lane=(row+.5)*16-d*.5;
     const [u,v]=p(0,lane);
     withFinish(9,()=>flat(u,v,w-9,.16,0xf6deb5,a,.16));
     for(let j=0;j<n;j++){
      const U=(j+.5-n*.5)*3.51;
      const [xx,yy]=p(U,lane);
      if(j%12===0){
       tree(xx,yy,.7+.34*rnd()); continue
      }
      if(j%2===0)withFinish(9,()=>flat(xx,yy,.16,10.4,0xbdb3a6,a,.159));
      if(rnd()<.355)continue;
      const c=shades[Math.floor(rnd()*shades.length)],m=rnd()>.5?1:-1;
      const [X,Y]=p(U+.818,lane+m*2.91);
      const corner=(s,t,z)=>axis(X,Y,s,t,a,z);
      withFinish(9,()=>{
       connect(rect(X,Y,1.99,4.69,a,.193),rect(X,Y,1.81,4.33,a,1.19),c);
       flat(X,Y,1.8,4.3,c,a,1.195);
       quad(corner(-.86,-1.72,1.2),corner(.86,-1.72,1.2),corner(.86,1.72,1.2),corner(-.86,1.72,1.2),0x29394a);
       flat(X,Y,1.61,1.69,c,a,1.47)
      })
     }
    }
   }
   for(const q of [
    [339,-319,123,68,.69],[528,-290,110,69,.69],[465,-214,108,70,.69],
    [299,-470,108,62,.048],[578,-351,119,65,.69],[-649,86,115,62,-.047],
    [-679,282,130,111,.107],[-631,-353,110,57,.041],[668,-1083,81,84,-.03]
   ])island(...q);
   for(const [x,y,w,d,h,a] of [
    [289,-258,94,52,11,.69],[401,-395,87,49,11.6,.69],[683,-252,94,48,12.72,.81],
    [637,-204,83,43,16.24,.61],[576,-102,98,46,17,.67],[346,-569,109,48,11,.04],
    [449,-452,76,32,8,.691],[-652,28,132,34,11,.054],[-612,370,91,28,9,.102],
    [-769,193,64,22,9,1.62],[414,-156,87,44,8.8,.691],[-612,-410,88,26,9,0]
   ]){
    withFinish(15,()=>slab(x,y,w,d,.09,h,0xab998a,a));
    withFinish(7,()=>slab(x,y,w+2,d+1,h,.86,0xc0bdb6,a));
    for(let j=0;j<Math.floor(h/4.01);j++){
     withFinish(14,()=>slab(x,y,w+1,d+1,2.13+j*4.02,1.79,0x78808a,a))
    }
    for(let k=-1;k<2;k++){
     const [u,v]=axis(x,y,w*(.137*k-.17),d*.183,a);
     slab(u,v,w*.089,d*.211,h+.85,1.27,0xa3a09c,a)
    }
   }
   for(const nodes of [
    [[190,-259],[226,-295],[268,-340],[307,-409],[355,-446],[413,-491],[456,-546]],
    [[307,-409],[393,-338],[471,-273],[565,-207],[671,-134],[768,-79]],
    [[181,-273],[216,-350],[210,-449],[209,-534],[207,-688]],
    [[434,-302],[386,-239],[333,-140]],[[555,-207],[509,-150],[449,-25]],
    [[-530,-151],[-588,-154],[-741,-151],[-813,-151]],[[-563,-150],[-560,68],[-561,219],[-562,396]]
   ])route(nodes,8.64,true,.212,15);
   for(const [x,y,X,Y,n,k] of [
    [113,-374,210,-750,38,1.35],[251,-240,525,-39,71,1.41],[224,-358,371,-485,39,1.24],
    [468,-399,685,-104,58,1.26],[527,-431,720,-154,55,1.06],[329,-166,534,-39,70,1.14],
    [635,-99,728,-47,21,1.26],[184,-329,322,-228,41,1.29],[-586,-152,-592,360,74,1.37],
    [-750,337,-798,-223,72,1.43],[-525,427,-241,427,46,.98],[-45,422,507,426,57,.71]
   ])plant(x,y,X,Y,n,24,k);
   // Recessed basin and its pale rim on the far side of the western road.
   const cx=-655,cy=-67;
   withFinish(15,()=>disk(cx,cy,68,64,.101,.136,0xb39d8c,.13,0xddd0bd,57));
   withFinish(9,()=>disk(cx,cy,62,59,.241,.049,0x344963,.13,0x172d4c,57));
   for(let q=0;q<36;q++){
    const a=tau*q/36;
    if(cos(a)>.93||sin(a)>.78)continue;
    const x=cx+73*cos(a),y=cy+68*sin(a);
    tree(x,y,.61+rnd()*.66)
   }
  }
  // Empty cycle stands at the edge of the separated path in the tower view.
  {
   const frame=(x,y,a,paint)=>{
    const p=(s,t,z)=>axis(x,y,s,t,a,.34+z);
    const wire=(u,v,w,c)=>withFinish(9,()=>azBeam(u,v,w,c));
    for(const k of [-1,1]){
     const h=k*.553;
     const rim=(i,r)=>p(h+cos(i*tau/24)*r,0,.352+sin(i*tau/24)*r);
     const hub=p(h,0,.352);
     for(let j=0;j<24;j++){
      wire(rim(j,.33),rim(j+1,.33),.026,0x262525);
      if(j%2===0)wire(hub,rim(j,.309),.005,0xaeafb0)
     }
     wire(p(h,-.061,.352),p(h,.061,.352),.038,0x585352)
    }
    const saddle=p(-.239,0,.839),stem=p(.352,0,.826),chain=p(-.066,0,.32),rear=p(-.553,0,.352);
    for(const [u,v] of [[rear,saddle],[saddle,chain],[chain,rear],[chain,stem],[saddle,stem],[stem,p(.553,0,.35)]])wire(u,v,.028,paint);
    wire(saddle,p(-.255,0,1.01),.026,0x76695d);
    wire(p(-.361,0,.982),p(-.151,0,.996),.054,0x38302b);
    wire(stem,p(.32,0,1),.027,0x8d8374);
    wire(p(.32,-.24,1),p(.32,.24,1),.033,0x453934)
   };
   const x=-249.3,y=79.7,a=-1.56;
   withFinish(15,()=>flat(x,y,3.43,5.42,0xcbad90,a,.341));
   for(let j=-2;j<=2;j++){
    const u=x+j*.83;
    for(const k of [-1,1])withFinish(7,()=>azBeam([u,y+k*.45,.34],[u,y+k*.45,1.24],.046,0x514637));
    withFinish(7,()=>azBeam([u,y-.45,1.24],[u,y+.45,1.24],.046,0x514637));
    if(j===-2||j===0||j===1)frame(u+.09,y+.23*j,a+.13*j,j===1?0xb08053:0x476375)
   }
   for(const [x,y,r,h,rot] of [
    [-267.23,97.11,4.63,.93,.31],[-425.15,122.86,4.57,.94,.048],[-400.84,118.94,6.07,1.08,.83]
   ]){
    trees.push([x,y,r,h,rot,.87,1]);
    lampPool(x,y,3.24,1)
   }
   for(let i=trees.length-1;i>=0;i--){
    const [x,y]=trees[i];
    if(x>-282&&x<-256&&y<22&&y>-110)trees.splice(i,1)
   }
  }
 }else if(id==='reno'){
  // Inverse perspective of the published Aquila legend, normalized to
  // 1650 px wide. The aerial and evening prints share this plan with a
  // taller crop. Coordinates within each building are local metres.
  const silver=0xe6e6df, sand=0xb89772, shoulder=0xd2b18b;
  const ground=(u,v)=>{
   const d=1+.00164114985*v;
   return [(5.80579301*u-3.02058737*v-3749.81161)/d,(1.72958571*u+8.60490850*v-5852.81340)/d]
  };
  const pv=([u,v],z)=>[...ground(u,v),z];
  const between=(a,b,t=.5)=>a.map((v,i)=>v+(b[i]-v)*t);
  const tangent=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
  const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const at=(a,b,t,v=0)=>axis(...between(a,b,t),0,v,tangent(a,b)).slice(0,2);
  function patch(points,c,z){
   const ring=points.map(p=>pv(p,z));
   const faces=T.ShapeUtils.triangulateShape(ring.map(([x,y])=>new T.Vector2(x,y)),[]);
   for(const [i,j,k] of faces)tri(ring[i],ring[j],ring[k],c)
  }
  function curve(points,smooth=0){
   let route=points.map(p=>ground(...p));
   for(let k=0;k<smooth;k++){
    const next=[route[0]];
    for(let i=1;i<route.length;i++){
     const a=route[i-1],b=route[i];
     next.push(between(a,b,.25),between(a,b,.75))
    }
    next.push(route[route.length-1]);route=next
   }
   return route
  }
  function stripe(path,w,c,z,offset=0){
   let prev;
   for(let j=0;j<path.length;j++){
    const p=path[j],a=tangent(path[Math.max(j-1,0)],path[Math.min(path.length-1,j+1)]);
    const row=[axis(...p,0,offset-w*.5,a,z),axis(...p,0,offset+w*.5,a,z)];
    if(prev)quad(prev[0],prev[1],row[1],row[0],c);
    prev=row
   }
  }
  function along(path,step,draw){
   let d=step*.5,i=0;
   for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j],span=length(a,b);
    for(;d<span;d+=step)draw(at(a,b,d/span),tangent(a,b),i++);
    d-=span
   }
  }
  const pavedPaths=[];
  function highway(points,w=14,planting=0,smooth=1){
   const path=curve(points,smooth);
   pavedPaths.push([path,w]);
   stripe(path,w+6.4,shoulder,.19);
   stripe(path,w,0x696866,.208);
   if(w>=12)stripe(path,w>24?3.1:.55,w>24?0xa29b70:0xe0c79a,.223);
   if(w>20)for(const k of [-1,1])stripe(path,.61,0xe7d8c9,.239,k*(w*.5-.9));
   if(planting)along(path,planting,(p,a,i)=>{
    for(const k of [-1,1]){
     const [x,y]=axis(...p,0,k*(w*.5+6+2*rnd()),a);
     tree(x,y,.77+rnd()*.62);
     if(i%4===2)shrub(x,y,.23,5.8,1.87,1)
    }
   });
   return path
  }
  // The curved outer boundary follows the service aprons and freeway.
  const boundary=[[65,891],[98,832],[130,795],[114,772],[352,525],[540,392],[658,299],[724,231],[706,195],[715,172],[746,160],[794,164],[887,196],[969,240],[1088,330],[1216,442],[1284,466],[1381,491],[1482,501],[1552,520],[1592,548],[1605,583],[1589,621],[1555,648],[1484,669],[1304,688],[608,871],[217,963],[118,959],[75,941],[62,919],[65,891]];
  withFinish(6,()=>patch(boundary,sand,.051));
  withFinish(18,()=>stripe(curve(boundary,1),2.05,0xff9a43,.153));
  patch([[1221,445],[1278,466],[1387,495],[1493,506],[1546,519],[1589,550],[1601,585],[1582,619],[1544,645],[1487,661],[1304,686],[116,956],[75,939],[64,910],[77,870],[1216,614],[1198,581],[1214,559],[779,215],[756,171],[856,191],[961,247],[1198,447]],0x94887c,.112);
  // Two runways with separate parallel taxiways, high-speed exits,
  // threshold striping, edge lights and paved turnouts at the ends.
  function runway(A,B,C,D,apron,n,exits){
   const [a,b,c,d]=[A,B,C,D].map(p=>ground(...p));
   const p=(u,v,z)=>[...between(between(a,b,u),between(d,c,u),v),z];
   const q=(u,v,U,V,z,c)=>quad(p(u,v,z),p(U,v,z),p(U,V,z),p(u,V,z),c);
   q(0,-.31,1.001,1.71,.161,0x948b82);
   q(0,0,1,1,.272,0x37383d);
   q(0,1.02,1,1.58,.263,0x555358);
   for(const v of [.014,.978,1.559])q(0,v,1,v+.012,.298,0xd3ccba);
   q(.001,.006,.002,.99,.309,silver);q(.998,.006,.999,.99,.309,silver);
   for(let j=0;j<n;j++){
    const v=.044+j*.918/n;
    for(const [l,r] of [[.002,.026],[.973,.998]])q(l,v,r,v+.53/n,.318,white)
   }
   for(let j=2;j<77;j+=2)q(.013*j,.491,.013*j+.012,.509,.306,0x8d8c89);
   for(let u of exits){
    q(u-.003,.98,u+.003,1.57,.307,0x454349);
    for(let v of [-.003,.003])q(u+v,.98,u+v+.00058,1.58,.311,stone)
   }
   for(let j=0;j<=76;j++)for(let v of [-.022,1.63]){
    const [x,y]=p(j/76,v,.33);
    withFinish(18,()=>flat(x,y,1.45,1.45,j%4?0xffba62:0xf9ebc4,0,.335))
   }
   for(const [start,end] of apron){
    const path=curve([start,end]);
    stripe(path,35,0x998e80,.172);
    stripe(path,1.25,0xe5c173,.225)
   }
  }
  runway([175,881],[1501,565],[1547,584],[175,920],[],10,[.194,.37,.567,.785]);
  runway([825,209],[1271,567],[1292,560],[847,207],[
    [[944,248],[1036,343]],[[1016,305],[1113,411]],[[1082,354],[1162,455]],
    [[1165,410],[1223,500]],[[1237,455],[1305,521]]
  ],8,[.24,.48,.728]);
  // Interstate access, the two slips serving the commercial strip, and
  // the freight line crossing the edge of the aerial.
  highway([[-90,821],[168,622],[350,469],[525,277],[625,135]],24,0,2);
  highway([[91,677],[112,648],[157,638],[245,635],[370,626],[492,609],[559,592]],14,0,2);
  highway([[194,599],[158,629],[176,636],[220,635]],11,0,2);
  highway([[-90,817],[-71,849],[0,866],[62,870],[105,872],[175,856]],10);
  const railLine=curve([[-180,1092],[451,936],[749,881],[997,837],[1169,823],[1310,828],[1880,938]],2);
  stripe(railLine,21,0x776a59,.139);
  for(let k of [-1,1])stripe(railLine,1.3,0x35312f,.18,3*k);
  along(railLine,12,(p,a)=>flat(...p,2.2,10,0x554941,a,.165));
  // The rail alignment is curved. Space each wagon along the local
  // tangent, keeping the locomotive and the wagons on the same tracks.
  const train=railLine.filter(([x])=>x>50);
  let car=0;
  along(train,23.4,(p,a)=>{
   if(p[0]<366||car>=11)return;
   const wagon=atelier(...p,a);
   wagon.box(0,0,22.8,5.2,.33,1.05,0x413735);
   wagon.box(0,0,22.3,5.16,1.35,4.74,car%4===0?0x989397:0xa3462c,car%3===1?0xcdc7b8:0x8f7564);
   for(let k of [-1,1])wagon.box(k*7.1,0,4.52,5.97,.21,.91,0x36363a);
   if(!car)wagon.box(5.1,0,9,5.3,5.51,1.86,0x824a35);
   car++
  });
  // The background in the aerial has four free-standing launch towers
  // beyond the airfield. These are schematic silhouettes, separated
  // from the campus by the existing desert and access road.
  for(let [u,v,s] of [[1439,210,1],[1336,156,.82],[1218,105,.71],[1113,69,.56]]){
   const [x,y]=ground(u,v),pad=atelier(x,y,.51);
   disk(x,y,133*s,64*s,.121,.12,0x796550,.51,0x8b7c6b,24);
   disk(x,y,44*s,44*s,.263,.39,0x9d8477,0,0xb59b7d,28);
   pad.pad(0,0,222*s,25*s,.282,0x857566);
   for(let k of [-1,1]){
    pad.box(k*70*s,0,25*s,19*s,.31,7*s,0x9d8266,0xd8cab0);
    pad.box(0,39*k*s,56*s,12*s,.34,6.7*s,0xb3a28b,0xe1ac70)
   }
   const ring=(h,r)=>oval(x,y,r*s,r*s,h*s+.65,0,14);
   let last;
   for(let [h,r] of [[0,14],[15,9.6],[67,8],[81,7.1],[95,5.94],[110,.05]]){
    let next=ring(h,r);
    if(last)connect(last,next,h===81?0x4d4b47:0xdddcd8);
    last=next
   }
   for(let i=0;i<4;i++){
    const a=i*pi/2;
    tri(pad.p(8*s*cos(a),8*s*sin(a),36*s),pad.p(19*s*cos(a),19*s*sin(a),2),pad.p(9*s*cos(a),9*s*sin(a),4),0xb9a89b)
   }
   for(let i=0;i<7;i++){
    pad.box(38*s,-5*s,17*s,15*s,(2+i*11)*s,.82*s,0x62514b);
    for(let k of [-1,1])pad.beam([(38+k*7)*s,0,(2+i*11)*s],[(38-k*7)*s,0,(13+i*11)*s],.77*s,0x66514b,4)
   }
   for(let k of [-1,1])pad.box((38+k*7.1)*s,0,2.7*s,2.7*s,.29,82*s,0x645649);
   pad.box(38*s,-3*s,17*s,14*s,79*s,7*s,0xb69a7c,0xd5cdc2);
   pad.box(-58*s,0,5*s,5*s,.24,43*s,0xafa283);
   for(let i=-3;i<=3;i++)pad.box(32*s*i,15*s,1.9,1.9,.3,1.65,0xffc060)
  }
  highway([[1217,445],[1301,391],[1321,320],[1364,273],[1439,210]],9.5,0,2);
  highway([[1439,210],[1336,156],[1218,105],[1113,69]],7.5,0,1);
  // Fan of campus streets. The short links connect to the maintenance
  // road alongside the runway rather than crossing its paved surface.
  const entry=highway([[72,874],[110,815],[198,751],[302,686],[493,606],[625,571],[721,557],[820,558],[951,556],[1085,561],[1190,579],[1230,591]],27,22,2);
  along(entry,34,(p,a,i)=>{
   if(i%3===0)tree(...p,.52);
   if(i%5===2)slab(...axis(...p,0,7,a).slice(0,2),5.5,2.2,.24,1.41,i%2?0x354859:0xd8cbb9,a)
  });
  highway([[354,524],[478,543],[626,545],[690,548]],12);
  highway([[627,571],[703,546],[774,501],[814,461],[832,419],[827,374],[796,316],[724,231],[701,191],[727,164],[789,163],[864,186],[964,239],[1142,376],[1218,445]],21,28,2);
  highway([[614,151],[710,177],[815,219],[933,312],[1077,428],[1213,544],[1237,575],[1236,601]],13,0,2);
  highway([[743,558],[757,542],[848,492],[939,429],[981,382],[985,355]],22,19,2);
  highway([[758,544],[834,517],[898,501],[964,470],[1023,430],[1046,401]],25,21,2);
  highway([[809,557],[891,542],[989,524],[1075,494],[1107,466],[1113,455]],21,18,2);
  highway([[1044,558],[1103,547],[1147,531],[1172,512]],21,20,2);
  highway([[831,406],[885,376],[919,346],[931,314]],12,18,2);
  highway([[843,401],[841,431],[895,451],[912,447]],10,16);
  highway([[842,399],[877,421],[918,431],[953,408],[963,385],[909,365]],10,19);
  highway([[797,485],[837,490],[863,496],[895,512],[912,538]],11,18);
  highway([[920,441],[959,463],[1003,478],[1034,507]],10,16);
  highway([[1051,556],[1031,535],[1017,515]],9,15);
  highway([[763,544],[747,542],[722,544],[712,543]],9);
  disk(...ground(758,544),24,21,.23,0,road);
  disk(...ground(758,544),14,12,.247,.31,stone,0,0x798047,20);
  // Diamond photovoltaic fields. Each row follows its graded parcel,
  // with alternating tilted strips, open headlands and service lanes.
  const arrays=[
   [[166,810],[249,760],[337,735],[271,774]],[[259,763],[366,714],[466,685],[388,722]],
   [[358,712],[482,665],[594,650],[451,695]],[[455,668],[568,625],[684,612],[572,644]],
   [[520,617],[667,581],[716,581],[617,604]],[[619,612],[734,581],[808,577],[708,601]],
   [[712,602],[822,577],[898,585],[818,610]],[[839,610],[907,587],[978,607],[922,625]],
   [[929,583],[988,572],[1048,590],[985,601]],[[1026,573],[1090,576],[1144,597],[1070,595]],
   [[1090,596],[1147,596],[1181,612],[1120,614]],[[1007,605],[1064,595],[1110,617],[1050,628]],
   [[906,626],[980,607],[1044,634],[959,645]],[[780,643],[872,626],[950,653],[864,675]],
   [[662,623],[761,605],[856,624],[759,644]],[[640,683],[751,651],[823,683],[709,711]],
   [[534,679],[653,644],[723,658],[625,691]],[[451,750],[547,710],[632,734],[533,770]],
   [[334,772],[430,720],[518,713],[432,754]],[[406,712],[510,685],[608,697],[522,706]]
  ];
  for(const points of arrays){
   const [a,b,c,d]=points.map(p=>ground(...p));
   const n=Math.max(5,Math.round(length(a,b)/17));
   const row=(s,t,z)=>[...between(between(a,b,s),between(d,c,s),t),z];
   for(let i=0;i<n;i++){
    const u=(i+.076)/n,v=(i+.925)/n;
    const tint=i%3?0x223650:0x304561;
    withFinish(7,()=>{
     quad(row(u,0,.66),row(u,1,.66),row(v,1,2.16),row(v,0,2.16),tint);
     quad(row(v,0,.19),row(v,1,.19),row(v,1,2.16),row(v,0,2.16),0x374149);
     if(!(i%2))for(let f=.13;f<1;f+=.145)quad(row(u,f,.689),row(v,f,2.19),row(v,f+.003,2.19),row(u,f+.003,.689),0x788995)
    })
   }
  }
  // Subdivision and retail frontage. The two triangles of housing are
  // divided by the collector from the interchange. Roof ridges follow
  // the side streets, including the small cul-de-sacs at the west edge.
  patch([[117,772],[352,526],[471,540],[637,546],[529,584],[401,624],[227,711],[133,790]],0x887e49,.112);
  const homeColors=[0xa25735,0xce8260,0x986846,0x835344,0xc79571,0x9e5036,0xa5987b];
  function neighborhood(points,sides=[-1,1]){
   const path=highway(points,8.7,0,1);
   along(path,28,(p,a,i)=>{
    for(const k of sides){
     const [x,y]=axis(...p,0,k*(17+rnd()*2),a);
     const w=15+7*rnd(),d=12+rnd()*4,z=4.5+rnd()*2.2;
     flat(x,y,26,27,i%3?0x768149:0x958958,a,.143);
     const [X,Y]=axis(x,y,w*.25,-k*10,a);
     flat(X,Y,4.7,10,0xc7b79b,a,.192);
     slab(x,y,w,d,.196,z,0xe6c19c,a);
     const [n,e,s,w0]=rect(x,y,w+1.7,d+1.75,a,z+.21);
     const l=axis(x,y,-w*.27,0,a,z+3.4),r=axis(x,y,w*.27,0,a,z+3.4);
     const roof=homeColors[Math.floor(rnd()*homeColors.length)];
     quad(n,e,r,l,roof);quad(l,r,s,w0,roof,.76);tri(n,l,w0,roof,.83);tri(e,s,r,roof,.86);
     tree(...axis(x,y,-11,k*7,a).slice(0,2),.77+rnd()*.64)
    }
   })
  }
  for(const row of [
   [[354,536],[431,548],[516,550],[590,554]],[[330,556],[410,566],[506,569],[558,568]],
   [[310,575],[402,583],[468,587],[497,585]],[[293,593],[386,599],[443,601]],
   [[274,613],[338,615],[388,614]],[[245,649],[304,648],[343,645]],
   [[224,666],[285,667]],[[208,685],[253,686]],[[187,708],[216,707]],[[161,732],[182,732]],
  ])neighborhood(row);
  for(const points of [[[397,533],[376,561],[351,624]],[[457,540],[444,605]],[[545,543],[539,572]],[[264,698],[289,634]],[[341,659],[347,628]]])highway(points,9.9);
  for(const [u,v] of [[310,575],[293,593],[274,613],[245,649],[224,666],[208,685]]){
   disk(...ground(u,v),10,10,.221,0,road,0,road,12);disk(...ground(u,v),5.4,5.4,.231,.2,stone,0,0x688345,12)
  }
  for(const lot of [[[171,630],[232,574],[282,581],[241,630]],[[106,682],[150,647],[229,644],[168,704]]])patch(lot,0x777169,.131);
  function remote(u,v,w,d,h,a,c=0xdbc8ae,roof=0xd1cec1){
   const O=atelier(...ground(u,v),a);
   O.box(0,0,w,d,.2,h,c,roof);
   O.box(0,0,w+.73,d+.73,h+.19,.59,0xb6afa5,roof);
   O.box(-w*.25,-d*.13,.21*w,.28*d,h+.78,1.11,0x84827c);
   for(let k of [-1,1])O.box(0,k*d*.5,.85*w,.39,h*.41,2.29,glass);
   return O
  }
  for(let i=0;i<5;i++){
   remote(190+i*12,620-i*10,30,22,13-(i%2)*5,.12);
   remote(134+i*11,676-i*8,27,18,5.6,.21);
   remote(182+i*8,687-i*8,24,18,6.7,.16);
   if(i<3)remote(230+i*12,614-i*8,30,22,7,.21)
  }
  for(const [x,y,a] of [[219,624,.16],[243,599,.11],[168,676,.17],[183,655,.17]])parking(...ground(x,y),49,17,a);
  remote(102,994,90,39,13,-.12);remote(157,980,58,34,16,-.1);
  // Existing wetlands. The connected lobes, wooded islands, elevated
  // walks and three observation platforms follow the published shoreline.
  const reserve=[[367,519],[534,397],[650,313],[724,240],[805,348],[821,404],[797,470],[730,521],[658,540],[479,535]];
  patch(reserve,0x7e7f45,.102);
  const pools=[
   [492,491,40,25,.2],[552,470,49,24,.2],[586,435,45,17,.24],[634,449,61,17,-.12],
   [596,504,48,17,0],[662,486,64,14,.21],[707,510,53,14,-.13],[732,470,44,19,.18],
   [775,434,34,24,-.22],[748,393,33,18,-.17],[679,382,48,16,-.48],[704,353,29,10,-.26],
   [711,299,20,11,-.77],[726,301,20,6,-.86],[619,466,27,18,-.3],[532,506,39,16,.14]
  ];
  for(const [u,v,rx,ry,a] of pools){
   const edge=(t,f,z)=>{
    const r=f*(1+.073*sin(7*t+v)+.061*cos(9*t)+.043*sin(13*t+u));
    const [x,y]=axis(u,v,rx*r*cos(t),ry*r*sin(t),a);
    return [...ground(x,y),z]
   };
   for(let j=0;j<46;j++){
    const t=j*tau/46,s=(j+1)*tau/46;
    withFinish(5,()=>tri([...ground(u,v),.155],edge(t,1,.155),edge(s,1,.155),0x435f65));
    quad(edge(t,1,.155),edge(s,1,.155),edge(s,1.15,.171),edge(t,1.15,.171),0x71834f);
    quad(edge(t,1.15,.171),edge(s,1.15,.171),edge(s,1.27,.122),edge(t,1.27,.122),0x8f874d);
    for(let m=0;m<2;m++){
     const [x,y]=edge(t,1.09+.38*rnd(),.2);
     tree(x,y,.62+1.12*rnd());
     if(!m)shrub(x,y,.18,5+5*rnd(),2.67,1)
    }
   }
  }
  const walks=[];
  for(const points of [
   [[782,483],[751,450],[710,425],[667,413],[607,408],[589,387],[627,349],[670,320],[693,320],[738,291],[743,270]],
   [[743,263],[708,274],[674,293],[689,324],[713,347],[762,395],[747,426],[740,447]],
   [[828,417],[755,397],[737,377],[717,368],[679,345],[662,337]],
   [[753,448],[699,419],[626,404],[640,378],[665,367],[718,348],[775,356],[811,351]],
   [[692,322],[756,317],[781,313]],[[627,392],[659,397],[711,391],[762,376],[774,355]],
   [[730,326],[698,343],[651,342],[599,371],[607,395],[643,409],[679,422],[709,448]]
  ]){
   const route=curve(points,2);walks.push(route);
   stripe(route,5.6,0x927450,.299);stripe(route,4.74,0xd5b178,.343)
  }
  // Break up the desert floor outside the developed parcels with small
  // islands of low scrub. Instances keep the distant vegetation inexpensive.
  function scatter(a,b,c,count,s){
   const A=ground(...a),B=ground(...b),C=ground(...c);
   for(let i=0;i<count;i++){
    const p=between(A,between(B,C,rnd()),Math.sqrt(rnd()));
    const f=s*(.46+.85*rnd());
    if(i%3===0)tree(...p,f);
    else shrub(...p,.13,7.5*f,3.1*f,i%2)
   }
  }
  for(const [a,b,c,n,s] of [
   [[742,217],[905,316],[833,382],540,.82],[[744,218],[829,224],[905,307],190,.77],
   [[848,372],[912,319],[822,224],225,.84],[[1138,546],[1076,536],[1154,505],140,.86],
   [[1148,552],[1170,520],[1211,550],138,.67],[[119,850],[231,801],[368,785],115,.72],
   [[487,758],[996,645],[193,841],225,.71],[[689,327],[603,369],[716,258],175,1.29],
   [[528,424],[617,388],[708,434],130,1.41],[[391,519],[495,457],[590,532],255,1.21],
   [[572,526],[772,482],[698,529],169,1.17],[[750,342],[799,356],[782,328],130,1.1],
   [[556,574],[615,546],[650,548],96,1.02],[[135,773],[161,765],[234,702],120,1.11]
  ])scatter(a,b,c,n,s);
  // Clear open water and the timber walks. For the water test invert
  // the same projective transform used to trace each irregular bank.
  const wet=(x,y)=>{
   if(x> -70||y> -70)return false;
   const b=-3.02058737-.00164114985*x,d=8.6049085-.00164114985*y;
   const V=(5.80579301*(y+5852.8134)-1.72958571*(x+3749.81161))/(5.80579301*d-1.72958571*b);
   const U=(x+3749.81161-b*V)/5.80579301;
   for(const [u,v,rx,ry,a] of pools){
    if(Math.abs(U-u)>rx*1.44||Math.abs(V-v)>rx*1.44)continue;
    const A=((U-u)*cos(a)+(V-v)*sin(a))/rx,B=(-(U-u)*sin(a)+(V-v)*cos(a))/ry;
    const t=Math.atan2(B,A);
    if(Math.hypot(A,B)<1+.073*sin(7*t+v)+.061*cos(9*t)+.043*sin(13*t+u))return true
   }
   return false
  };
  const platforms=[[757,397],[774,357],[749,425]].map(p=>ground(...p));
  const pathDist=(x,y)=>{
   let dist=Infinity;
   for(const path of walks)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i];
    if(x<Math.min(a,c)-9||x>Math.max(a,c)+9||y<Math.min(b,d)-9||y>Math.max(b,d)+9)continue;
    const dx=c-a,dy=d-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
    dist=Math.min(dist,Math.hypot(x-a-t*dx,y-b-t*dy))
   }
   return dist
  };
  for(const group of [trees,gardens])for(let i=group.length-1;i>=0;i--){
   const [x,y]=group[i];
   if(x> -70||y> -70)continue;
   if(wet(x,y)||pathDist(x,y)<4.44||platforms.some(p=>length(p,[x,y])<18.37))group.splice(i,1)
  }
  // Short timber posts and double guard rails along the over-water runs.
  for(const path of walks){
   let prev;
   along(path,5.78,(p,a)=>{
    if(!wet(...p)||platforms.some(q=>length(p,q)<16.5)){prev=null;return}
    const corners=[-1,1].map(k=>axis(...p,0,k*2.44,a).slice(0,2));
    for(let j=0;j<2;j++){
     const [x,y]=corners[j];
     const post=(r,z)=>axis(x,y,r,0,a,z);
     quad(post(-.115,.27),post(.115,.27),post(.115,1.74),post(-.115,1.74),0x664d37);
     if(prev){
      for(let z of [.99,1.57])quad([x,y,z],[...prev[j],z],[...prev[j],z+.134],[x,y,z+.134],0x7b6048);
      quad([x,y,.37],[...prev[j],.37],[...prev[j],.11],[x,y,.11],0x644a37)
     }
    }
    prev=corners
   })
  }
  for(const [x,y] of platforms){
   disk(x,y,17,17,.19,.46,0x77654c,0,0xd2a372,28);
   for(let i=0;i<40;i++){
    const a=tau*i/40,b=tau*(i+1)/40;
    const p=(t,r,z)=>[x+r*cos(t),y+r*sin(t),z];
    if(pathDist(...p((a+b)*.5,16.5,.4))<4.3){
     quad(p(a,16,.68),p(b,16,.68),p(b,20,.35),p(a,20,.35),0xc39a69);
     continue
    }
    const u=p(a,16.6,.64);
    slab(u[0],u[1],.24,.24,.63,1.16,0x5d5142,a);
    for(let z of [1.1,1.64]){
     quad(p(a,16.6,z),p(b,16.6,z),p(b,16.6,z+.15),p(a,16.6,z+.15),0x705239);
     quad(p(a,16.49,z+.15),p(b,16.49,z+.15),p(b,16.72,z+.15),p(a,16.72,z+.15),0x91704e)
    }
    if(i%7===0){
     const [X,Y]=p(a,12,0);
     atelier(X,Y,a-pi/2).seat(0,0,.64,3.7)
    }
   }
  }
  // Stadium and practice field. Four flared corners surround the open
  // field, with a folded white inner lip and ribbed outer roof panels.
  const stadiumCenter=ground(904,400),stadiumAngle=-.08;
  const arena=atelier(...stadiumCenter,stadiumAngle);
  arena.pad(0,0,227,283,.219,0xc1ad91);
  stadium(...stadiumCenter,stadiumAngle,1.05);
  const shell=(t,r)=>{
   const tip=Math.max(0,cos(4*t-.48))**4;
   return arena.p((44+r*(48+17*tip))*cos(t),(64+r*(57+20*tip))*sin(t),25+9*cos(t)**2+6*sin(pi*r)-6*r+8*r*tip)
  };
  for(let j=0;j<92;j++){
   const a=tau*j/92,b=tau*(j+1)/92;
   for(let m=0;m<5;m++){
    const r=m/5,s=r+.2,c=m===3&&j%23<13?0x536671:m===4?0xaea99f:0xe9e8db;
    quad(shell(a,r),shell(b,r),shell(b,s),shell(a,s),c,.88+.16*cos(3*a));
    if(j%2===0)quad(shell(a,r),shell(a,s),shell(a+.006,s),shell(a+.006,r),0xa6a6a2)
   }
   for(const r of [0,1]){
    const p=shell(a,r),q=shell(b,r);
    quad(p,q,[q[0],q[1],q[2]-1.61],[p[0],p[1],p[2]-1.61],silver)
   }
  }
  for(let k of [-1,1]){
   arena.pad(0,k*128,218,10,.259,0xad9678);
   for(let i=-4;i<=4;i++)tree(...arena.xy(i*22,k*137),.83+.43*rnd());
   for(let j=-1;j<=1;j++){
    const [x,y]=arena.xy(103*k,59*j);
    slab(x,y,17,43,.23,7,glass,stadiumAngle,silver);
    slab(x,y,20,47,7.21,.71,stone,stadiumAngle)
   }
  }
  parking(...ground(856,403),61,35,.23);
  const practice=ground(866,439),track=-.845;
  flat(...practice,85,146,0xad775d,track,.294);
  field(...practice,track,1.15);
  for(let k of [-1,1]){
   const a=axis(...practice,39*k,0,track);
   slab(a[0],a[1],3.4,125,.35,1.13,stone,track);
   for(let i=-2;i<=2;i++){
    const [x,y]=axis(...practice,43*k,i*30,track);
    slab(x,y,.68,.68,.31,13.3,0x555449,track);
    slab(x,y,.9,3.4,13.6,1.1,0xf7d185,track)
   }
  }
  // Stadium forecourt and walking paths to the practice field.
  for(const [u,v] of [[-83,-92],[-88,84],[89,78],[85,-75]]){
   const path=[[u*.85,v*.73],[u,v],[u*1.33,v*1.22]].map(t=>arena.xy(...t));
   stripe(path,7.7,0xd2b896,.266);
   stripe(path,.41,0xeddab3,.279,3.7);
   for(let j=0;j<5;j++){
    const [x,y]=at(path[0],path[2],j/5,5.1);
    slab(x,y,.31,.31,.27,4.46,0x635c54);
    slab(x,y,.64,.64,4.73,.55,0xffc060)
   }
  }
  const sideLine=atelier(...practice,track);
  for(let k of [-1,1]){
   sideLine.pad(48*k,0,8.17,146,.29,0xbca286);
   sideLine.pad(0,77*k,102,8,.29,0xbca286);
   for(let j=-3;j<=3;j++){
    const u=43*k,v=j*17.21;
    for(let m=0;m<3;m++)sideLine.box(u+m*k,v,1.05,15,.26,.5+m*.38,0xb9b4a8);
    sideLine.box(u+1.4*k,v,2.81,15.42,4,.16,0xb1a594);
    for(let s of [-1,1])sideLine.box(u+2.1*k,v+7.18*s,.13,.15,.29,3.76,0x585958)
   }
   for(const [local,scale] of [[arena,1.05],[sideLine,1.15]]){
    const line=k*52*scale;
    local.box(0,line,.28,.29,.32,3.72,0xd9b955);
    local.box(0,line,7.5,.24,3.96,.19,0xeec75f);
    for(let i of [-1,1])local.box(i*3.64,line,.19,.19,4.08,4.87,0xefd16d)
   }
  }
  const crossing=[sideLine.xy(0,-77),[41,-407],arena.xy(-85,92)];
  stripe(crossing,6.9,0xbda180,.28);
  for(let i=0;i<11;i++){
   const [x,y]=at(crossing[0],crossing[2],i/11,7.8);
   tree(x,y,.66+.56*rnd())
  }
  // Tapered roof blades over glazed, terraced wings in the future
  // academic, residential, athletic and partner districts.
  const buildings=[[...stadiumCenter,190,244,stadiumAngle],[...practice,90,144,track],
     [...ground(1044,465),154,160,-.174],[...ground(941,452),145,39,-.827],
     [...ground(990,488),166,71,-.492],[-282,102,233,119,-.101]];
  function pavilion(u,v,w,d,a,f=3,lean=1){
   const [x,y]=ground(u,v),h=4.3*f+1.6;
   const O=atelier(x,y,a),ring=(t,r,z)=>{
    const k=sin(t),l=cos(t);
    return O.p(w*.5*r*l,d*(.51*r*k*(.79+.21*cos(3*t))+lean*(.44*l*l-.12)),z)
   };
   buildings.push([x,y,w,d,a]);
   O.pad(0,0,w+15,d*1.35,.181,0xb8a17f);
   O.pad(0,d*.7,w+25,5.7,.241,0xd2baa0);
   O.pad(0,d*.51,7.5,d*.57,.246,stone);
   const n=18;
   for(let i=0;i<n;i++){
    const t=tau*i/n,b=tau*(i+1)/n;
    withFinish(14,()=>quad(ring(t,1,.22),ring(b,1,.22),ring(b,1,h),ring(t,1,h),0x5b6d74));
    for(let j=1;j<=f;j++){
     const z=j*4.3+.59;
     quad(ring(t,1.04,z),ring(b,1.04,z),ring(b,1.04,z+.8),ring(t,1.04,z+.8),j===f?0xe9c589:0xd5be9a);
    }
    const roof=(t,r)=>ring(t,r,h+.21+2.65*r*cos(t)**2+4.3*(1-r)+1.5*r*sin(3*t));
    const p=roof(t,1.12),q=roof(b,1.12);
    quad(ring(t,1,h),ring(b,1,h),q,p,0x907b5b);
    quad(p,q,roof(b,.64),roof(t,.64),i===2||i===13?0x7c8d90:silver);
    tri(roof(t,.64),roof(b,.64),O.p(0,-d*lean*.12,h+5.2),i%2?0xbdbfbe:0xd5d4ce);
    if(i%2===0){
     const [X,Y]=ring(t,1.03,.25);
     slab(X,Y,.85,1.14,.24,h,0x837058,a+t)
    }
   }
   for(let k of [-1,1])for(let j=0;j<4;j++)tree(...O.xy(k*(w*.55+2),d*(j-1.5)*.34),.86+.37*rnd())
  }
  for(let cfg of [
   // Advanced research pair north of the stadium.
   [944,348,83,57,-.25,4],[955,367,91,62,.12,4,-1],
   // Gymnasiums and arena below the practice green.
   [857,456,98,45,.54,3],[837,476,81,41,.46,2,-1],[841,466,72,26,.34,2],
   // Future education and dormitory parcel.
   [830,506,63,31,-.43,3,-1],[859,495,65,34,-.44,3],[882,488,56,31,1.16,4],
   [900,477,51,27,-.44,3,-1],[907,489,47,24,-.6,3],
   // Non-commercial partner buildings.
   [956,433,74,41,-.36,3,-1],[984,404,66,36,-.3,3],[995,418,87,49,.38,3,-1],[991,427,55,28,.2,2],
   // Dorm and education buildings in the southern sector.
   [977,542,94,37,-.14,3,-1],[1007,543,115,52,.24,4],[1013,530,44,28,-.03,2],
   [1064,515,74,33,-.49,3],[1049,528,74,30,.59,3,-1],[1073,526,68,32,-.49,4],[1073,541,74,32,-.31,3,-1]
  ])pavilion(...cfg);
  remote(922,363,91,23,7,.27);
  highway([[922,336],[952,354],[967,362],[966,385]],8);
  highway([[797,517],[822,493],[856,488]],8);
  highway([[891,498],[923,472],[932,479]],8);
  highway([[963,537],[982,531],[1025,534]],8);
  highway([[1043,512],[1089,508],[1079,544],[1048,552]],8);
  for(let [u,v,a] of [[810,500,-.39],[934,375,.31],[983,433,.18],[970,500,.24],[1018,497,.45],[998,550,.35],[903,485,-.7]])parking(...ground(u,v),46,16,a);
  // Parade lawn, reviewing stand and planted perimeter.
  const parade=atelier(...ground(926,516),-.113);
  parade.pad(0,0,173,91,.272,0xc2ae93);
  parade.pad(0,0,152,70,.287,0x84894a);
  for(let j=-4;j<=4;j++)parade.pad(j*16,0,7.9,69,.296,0x778346);
  for(let k of [-1,1]){
   parade.box(0,k*37,157,1.45,.29,.31,0xe5d7bd);
   for(let i=-4;i<=4;i++)tree(...parade.xy(i*19,k*43),.67+rnd()*.51)
  }
  for(let j=0;j<5;j++)parade.box(80+j*1.22,0,1.39,43,.29,.49+j*.39,0xb5a38b);
  // Ten orange-roofed high bays with loading doors and a service yard.
  const factory=atelier(...ground(1044,465),-.174);
  factory.pad(0,0,174,192,.234,0x857766);
  for(let j=-2;j<=2;j++)for(let k of [-1,1]){
   const x=34*k,y=j*32;
   factory.box(x,y,62,28,.25,11.8,0xd1b797,stone);
   factory.box(x,y,59,25,12.04,.41,0xbf5730,0xc05d2d);
   for(let i=-1;i<=1;i++){
    factory.box(x+k*31.05,y+7*i,.4,5.6,.33,7.8,0x625b57);
    factory.pad(x,y+6*i,56,.61,12.51,0xebaa68)
   }
   factory.box(x+k*37,y+3,7,3,.32,1.86,0xbbb6a6)
  }
  const yard=remote(1067,458,132,17,5.8,1.39,0x91877d,0x656662);
  for(let j=-5;j<=5;j++)yard.box(j*11,0,.82,17,6.5,.2,0xb8afa3);
  // Entry gate, utility enclosures, operations and data buildings.
  const gate=atelier(...ground(634,571),-.085);
  gate.box(0,0,18,49,6.3,.77,stone,silver);
  gate.box(0,0,10,5,.23,5.92,glass,stone);
  for(let k of [-1,1])gate.box(0,20*k,13,4,.21,6.1,0xba9672);
  remote(731,568,53,18,7,.1);
  remote(753,566,43,22,6,.1);
  remote(837,565,61,25,9,.25);
  remote(879,564,58,23,9.5,.24);
  remote(906,564,51,23,8,.25);
  for(let i=0;i<4;i++)disk(...ground(739+4*i,573),5,5,.16,5.6,0x818182,0,0xd7cfc2,10);
  highway([[673,568],[776,578],[822,573],[941,570],[961,558]],9);
  // Two hangars and their aprons. Small white apron aircraft follow
  // the silhouettes of the civil fleet in the aerial.
  for(let [u,v,w,d] of [[1275,477,69,39],[1335,495,103,57]]){
   const [x,y]=ground(u,v),a=.887,H=w*.19;
   const hangar=atelier(x,y,a);
   hangar.pad(0,33,w+47,d+136,.214,0x958d89);
   hangar.box(0,0,w,d,.25,H,0xd8c5ab);
   hangar.box(0,d*.5,w*.91,.61,.25,H*.88,0x484646);
   for(let i=0;i<10;i++){
    const roof=(t,k)=>hangar.p(k*(w*.5+1),(t-.5)*(d+3),H+.34+5*sin(t*pi));
    quad(roof(i*.1,1),roof(i*.1,-1),roof(i*.1+.1,-1),roof(i*.1+.1,1),silver)
   }
   for(let k of [-1,1])hangar.pad(k*w*.54,49,.79,84,.267,0xe5bb61);
   const plane=atelier(...hangar.xy(0,d*.5+39),a+.24);
   // Small civilian apron aircraft. Taper the nose and tail and set the
   // engine nacelles under swept wings visible in the close flyover.
   const fuselage=(v,r,h)=>Array.from({length:14},(_,n)=>{
    const t=tau*n/14;
    return plane.p(r*cos(t),v,h+r*sin(t))
   });
   let previous;
   for(const section of [[-16,.06,3.3],[-15,.82,3.4],[-13,1.46,3.62],[-10,1.69,3.69],[8,1.7,3.71],[12,1.24,4.12],[16,.27,4.81]]){
    const next=fuselage(...section);
    if(previous)withFinish(7,()=>connect(previous,next,silver));
    previous=next
   }
   for(let k of [-1,1]){
    quad(plane.p(0,-6,3),plane.p(k*18,3,3.9),plane.p(k*18,5,3.9),plane.p(0,.4,3),white);
    tri(plane.p(k*18,3,3.9),plane.p(k*18,5,3.9),plane.p(k*18.3,5,5.33),0xb96b43);
    quad(plane.p(.12*k,-13.95,4.78),plane.p(1.29*k,-12.21,4.51),plane.p(1.41*k,-10.94,4.65),plane.p(.13*k,-12.93,5.17),0x283d4c);
    for(let i=0;i<12;i++)plane.box(k*1.67,-9+i*1.35,.13,.64,3.68,.54,0x293b4b);
    plane.box(k*5.98,0,.55,4.18,2.28,1.3,rail);
    const ring=(v,r)=>Array.from({length:12},(_,i)=>plane.p(k*6+r*cos(i*tau/12),v,2.02+r*sin(i*tau/12)));
    connect(ring(-3,1.1),ring(1.8,1.19),0xd4d4d3);
    connect(ring(-3.13,.21),ring(-3.1,1.06),0x34424f);
    connect(ring(1.91,.21),ring(1.87,1.16),0x47545e);
    quad(plane.p(0,10,4.66),plane.p(k*5.7,14,5.44),plane.p(k*5.7,15.4,5.44),plane.p(0,15,4.71),white);
    plane.box(k*1.52,3,.37,.41,.29,2.64,0x5e605f);
    plane.box(k*1.52,3,.64,1.15,.26,.87,0x333034);
    hangar.box(k*w*.47,0,1.33,d+.59,.34,H,0x9b8b7c);
    hangar.box(k*w*.49,18+d*.5,.41,33,.36,.16,0xf0c064)
   }
   plane.box(0,-11,.34,.46,.26,2.38,0x676b6e);
   plane.box(0,-11,.41,.96,.23,.75,0x2b2a28);
   quad(plane.p(0,8,4.66),plane.p(0,16,4.68),plane.p(0,16,10.77),plane.p(0,13.84,10.68),0xd9d7ca);
   tri(plane.p(.02,12.99,9.39),plane.p(.02,15.98,9.39),plane.p(.02,15.98,10.67),0xc06743);
   for(let i=-4;i<=4;i++){
    hangar.box(w*i*.093,d*.5+.34,.35,.25,.35,H*.84,0xb1aea8);
    hangar.box(w*i*.093,d*.5+.34,w*.079,.36,H*.64,1.8,0x658298);
    for(let k of [-1,1])hangar.box(w*.504*k,i*d*.106,.57,.59,.27,H,0x9d8c77)
   }
   for(let i=0;i<9;i++){
    const t=i/8;
    hangar.box(0,(t-.5)*(d+3),w+2.26,.38,H+.42+5*sin(pi*t),.36,0xb1aa9a)
   }
   for(let k of [-1,1])for(let i=0;i<12;i++){
    const p=t=>hangar.p(k*(w*.5+.85),(t-.5)*(d+3),H+.33+5*sin(pi*t));
    const l=p(i/12),r=p((i+1)/12);
    quad(l,r,[r[0],r[1],H+.21],[l[0],l[1],H+.21],0xb6b2aa)
   }
  }
  // Training buildings and the flared glazed control cab.
  const tower=ground(1233,598);
  disk(...tower,18,18,.2,.44,pavement,0,pavement,24);
  disk(...tower,8,8,.64,51,0xa69b8a,0,0x887764,18);
  connect(oval(...tower,8,8,50,0,18),oval(...tower,17,17,57,0,18),stone);
  connect(oval(...tower,16,16,57,0,18),oval(...tower,19,19,65,0,18),glass);
  disk(...tower,20,20,65,2,white,0,silver,18);
  disk(...tower,5,5,67,3,0x8a8173,0,silver,12);
  slab(...tower,.75,.75,70,11,white);
  remote(1167,588,64,28,11,.32);
  remote(1193,595,51,29,7,.38);
  // Each beacon belongs to a built platform, research roof or junction
  // on the plan. The poster's dotted constellation lines are annotations.
  const lights=[];
  const beaconPlan=[[774,357,12],[757,397,19],[749,425,9],[944,348,27],[955,367,29],[951,502,15],[675,568,11],[925,564,18],[1166,588,17],[1233,598,81]];
  for(const [u,v,h] of beaconPlan){
   const [x,y]=ground(u,v);
   const light=atelier(x,y);
   disk(x,y,.52,.52,.28,h,0xb0a792,0,white,12);
   disk(x,y,1.12,1.12,h-.49,.51,0x4e4a42,0,stone,12);
   withFinish(18,()=>disk(x,y,.88,.88,h,.89,0xffdd97,0,0xfff6d5,12));
   dome(x,y,.91,.91,.58,0xf7d185,0,h+.88,12,4);
   for(let k of [-1,1])light.beam([k*.56,0,h-2.2],[k*1.06,0,h-.45],.061,0x817565);
   lampPool(x,y,10,.89);
   lights.push(x,y,h+1.34,1)
  }
  // The amber edge lights are deliberately separate from the ten
  // white beacons. Use the same outline and service lanes as the paving.
  along(curve(boundary,1),7.4,([x,y])=>lights.push(x,y,.51,.35));
  along(entry,31,([x,y],a,i)=>{
   const [X,Y]=axis(x,y,0,i%2?14:-14,a);
   lights.push(X,Y,2.7,.16)
  });
  // Sub-pixel lamps get one small, depth-tested glow at altitude. The
  // halo stays attached to its fixture while the eye moves, and goes
  // away at walking height, in reflections and in both shadow passes.
  addCampusLights=model=>{
   const {eye,viewport,dusk,baking,reflectedPass}=model.userData.u;
   const geom=new T.InstancedBufferGeometry();
   geom.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
   geom.setIndex([0,1,2,0,2,3]);
   geom.setAttribute('lamp',new T.InstancedBufferAttribute(new Float32Array(lights),4));
   geom.instanceCount=lights.length/4;
   const mesh=new T.Mesh(geom,new T.ShaderMaterial({
    uniforms:{eye,viewport,dusk,baking,reflectedPass},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
     attribute vec4 lamp;
     uniform vec2 viewport;
     uniform vec3 eye;
     uniform float dusk;
     uniform bool baking;
     uniform bool reflectedPass;
     varying vec2 uvLight;
     varying vec2 intensity;
     void main(){
      float beacon=step(.8,lamp.w);
      float altitude=smoothstep(16.,246.,eye.z);
      float reach=1.-smoothstep(7400.,15900.,length(eye-lamp.xyz));
      float flux=altitude*reach*mix(dusk*lamp.w,.73+.27*dusk,beacon);
      intensity=vec2(flux,beacon);
      uvLight=position.xy;
      vec4 clip=projectionMatrix*vec4(lamp.xyz,1.);
      if(baking||reflectedPass||flux<.0001||clip.w<=0.){
       gl_Position=vec4(0.,0.,2.,1.);
       return;
      }
      float scale=clamp(viewport.x*.00074,.64,2.9);
      float radius=mix(2.7,18.+4.*dusk,beacon)*scale;
      clip.xy+=position.xy*clip.w*radius*2./viewport;
      gl_Position=clip;
     }`,
    fragmentShader:`
     varying vec2 uvLight;
     varying vec2 intensity;
     void main(){
      float r=length(uvLight);
      if(r>=1.)discard;
      float bloom=exp(-r*4.7)*.67+exp(-r*r*129.)+exp(-r*r*377.)*1.5;
      vec2 axis=abs(uvLight);
      float flare=exp(-min(axis.x,axis.y)*49.)*exp(-r*3.6);
      float point=mix(.28*exp(-r*r*3.5),bloom+.37*flare,intensity.y);
      vec3 color=mix(vec3(1.,.247,.042),vec3(1.,.872,.69),intensity.y);
      gl_FragColor=vec4(color,intensity.x*point*(1.-smoothstep(.68,1.,r)));
     }`
   }));
   mesh.frustumCulled=false;mesh.renderOrder=6;
   model.add(mesh)
  };
  // Keep trees out of roadways, courtyards and glazed lobbies.
  for(let j=trees.length-1;j>=0;j--){
   const [x,y]=trees[j];
   const underRoof=buildings.some(([X,Y,w,d,a])=>{
    if(Math.abs(x-X)+Math.abs(y-Y)>w+d)return false;
    const [u,v]=axis(0,0,x-X,y-Y,-a);
    return Math.abs(u)<w*.51&&Math.abs(v)<d*.51
   });
   const onRoad=pavedPaths.some(([route,w])=>{
    for(let i=1;i<route.length;i++){
     const [X,Y]=route[i-1],dx=route[i][0]-X,dy=route[i][1]-Y;
     const t=((x-X)*dx+(y-Y)*dy)/(dx*dx+dy*dy);
     if(t>0&&t<1&&Math.abs((x-X)*dy-(y-Y)*dx)<Math.sqrt(dx*dx+dy*dy)*w*.49)return true
    }
    return false
   });
   if(underRoof||onRoad)trees.splice(j,1)
  }
  function wingBuilding(x,y,r,a,b,width,n){
   const p=(u,v,z)=>[x+v*cos(u),y+v*sin(u),z], H=n*5.4+1.3;
   arc(x,y,r,width,.25,H,0x426377,a,b);
   const steps=26, outer=r+width*.5,inner=r-width*.5;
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
  const leadAngle=-.101;
  // The ceremonial roof rises from the side garden and fans over the atrium.
  const hall=(u,v,z)=>axis(-282,102,u,v,leadAngle,z);
  const L=atelier(-282,102,leadAngle);
  const edge=(u,t,delta=0)=>{
   const a=-87+196*u,depth=39-68*(u-.38)**2;
   const front=5.5+36.5/(1+Math.exp((u-.48)*12))+16*u**8;
   const rear=19+8*sin(4.54*u-.37)+5*u;
   return hall(a+18*t+8*sin(t*pi),depth*(1-t)-60*t,front*(1-t)+rear*t+6*sin(pi*t)+delta)
  };
  const curtain=(u,dz=0)=>{
   const height=4.5+21.1*Math.exp(-((u-.314)**2)/.063)+9.2*u**2;
   return hall(-33.5+118*u,18-29*(u-.37)**2,height+dz)
  };
  const mix=(a,b,t,z=0)=>a.map((x,i)=>x+(b[i]-x)*t+(i===2?z:0));
  const lower=(u,t)=>{
   const h=curtain(u),e=edge(u,0,-1.51);
   return mix(e,h,t,-2.2*sin(pi*t)*(1-u))
  };
  const base=p=>[p[0],p[1],.28];
  for(let i=0;i<84;i++){
   let a=i/84,b=(i+1)/84;
   for(let j=0;j<22;j++){
    let t=j/22,k=(j+1)/22;
    const material=j===1&&i<=23||j===6&&i>=47?1:7;
    withFinish(material,()=>quad(edge(a,t),edge(b,t),edge(b,k),edge(a,k),material===1?0x547380:0xdddcd7,.97-.12*sin(a*4+t)));
    if(j%3===2)quad(edge(a,k),edge(b,k),edge(b,k,.075),edge(a,k,.075),0x97a0a1);
    if(i%2===0)quad(edge(a,t),edge(a,k),edge(a,k,.09),edge(a,t,.09),0x979e9d)
   }
   withFinish(7,()=>quad(edge(a,0),edge(b,0),edge(b,0,-1.51),edge(a,0,-1.51),0xdedfd9));
   for(let j=0;j<10;j++){
    const p=j/10,q=(j+1)/10;
    let c=j===8?0xb98e60:j===0&&b<.28?0x9ab6c8:0xb1956e;
    withFinish(12,()=>quad(lower(a,p),lower(b,p),lower(b,q),lower(a,q),c,.94-.07*sin(a*pi)));
    if(j===8||j===2)quad(lower(a,p),lower(b,p),mix(lower(b,p),lower(b,q),.074,-.029),mix(lower(a,p),lower(a,q),.074,-.029),0xffc060);
    if(j===0&&i<23)quad(lower(a,p),lower(a,q),mix(lower(a,q),lower(b,q),.12,-.059),mix(lower(a,p),lower(b,p),.12,-.059),0x564b40);
    if(i%4===2)quad(lower(a,p),lower(a,q),mix(lower(a,q),lower(b,q),.066,-.023),mix(lower(a,p),lower(b,p),.066,-.023),0x584732)
   }
   let p=curtain(a),q=curtain(b);
   withFinish(i<42?17:14,()=>quad(p,q,base(q),base(p),0x6b7784));
   slab(p[0],p[1],i%6===0?.36:.095,.36,.24,p[2]-.16,i%6===0?0x454139:0x453832,leadAngle);
   for(let z=4;z<Math.min(p[2],q[2])-.29;z+=4.77){
    let x=z===8.77?.37:.13;
    const line=(a,z)=>[a[0]+.094,a[1]+.149,z];
    quad(line(p,z),line(q,z),line(q,z+x),line(p,z+x),0x453b2e)
   }
   let A=edge(a,1),B=edge(b,1),r=mix(A,hall(4,-41,A[2]),.32,-1),s=mix(B,hall(4,-41,B[2]),.32,-1);
   quad(A,B,s,r,0x957855);
   withFinish(14,()=>quad(r,s,base(s),base(r),0x566c7e));
   slab(r[0],r[1],.28,.24,.2,r[2]-.17,0xc0b092,leadAngle)
  }
  for(let k of [0,1]){
   let a=curtain(k),b=edge(k,1),c=mix(b,hall(4,-41,b[2]),.32,-1);
   for(let j=0;j<34;j++){
    const t=j/34,n=(j+1)/34;
    const rib=(u,v)=>mix(edge(k,u,-1.51),mix(a,c,u),v,-3.4*sin(v*pi)*(1-u));
    quad(edge(k,t),edge(k,n),edge(k,n,-1.51),edge(k,t,-1.51),silver);
    for(let w=0;w<15;w++)quad(rib(t,w/15),rib(n,w/15),rib(n,(w+1)/15),rib(t,(w+1)/15),0xb49669);
    const s=mix(a,c,t),r=mix(a,c,n);
    withFinish(14,()=>quad(r,s,base(s),base(r),0x597489));
    slab(s[0],s[1],.25,.22,.24,s[2]-.23,0x414044)
   }
  }
  // Curved structural fin folds the leading edge back down to the lawn.
  for(let side of [-1,1]){
   let prev;
   for(let j=0;j<=38;j++){
    const t=j/38,u=side===-1?0:.744;
    const peak=edge(u,0,-1.43);
    const X=side===-1?-35:56;
    const path=mix(hall(X,14,.32),peak,t**1.43);
    const h=.32+(peak[2]-.32)*t;
    const ring=oval(path[0],path[1],(1.96+3*sin(t*pi))*(1-t**9),4.76*(1-t**4),h,leadAngle,18);
    if(prev)connect(prev,ring,0xa98b67);
    prev=ring
   }
  }
  L.pad(-4,12,238,164,.28,0xc4ae91);
  L.pad(0,101,40,47,.319,0xcdb492);
  L.pad(-78,27,68,139,.33,0x687539);
  L.pad(0,68,21,110,.367,0xd2bda5);
  for(let i=-4;i<=4;i++)L.pad(i*2.32,70,.027,97,.39,0x82776b);
  for(let i=0;i<33;i++)L.pad(0,21+i*3.15,20,.032,.39,0x8e806c);
  for(let i=-2;i<=2;i++){
   let x=4+i*6.62;
   L.doors(x,18.3-.00205*(x-10)**2,4,.37,3.95)
  }
  for(let k of [-1,1]){
   for(let j=0;j<9;j++){
    let v=30+j*10.3;
    L.bed(k*18,v,14.71,10.18,52,.39);

    if(j===0||j===3&&k===1)tree(...L.xy(k*(23+rnd()*3),v),.48+.16*rnd())
   }
   for(let j=0;j<20;j++){
    const u=k*(27+rnd()*19),v=34+rnd()*55;
    L.bush(u,v,.58+rnd(),.36,j%2)
   }

  }
  // Inscribed limestone at the edge of the parade ground.
  const monument=atelier(...L.xy(-14.5,91),leadAngle-.24);
  withFinish(15,()=>monument.box(0,0,14,.79,.39,1.63,0xcbbaa3));
  signage('TRUMP LEADERSHIP AND CEREMONIAL CENTER',...monument.p(.37,.484,1.33),11.65,.401,leadAngle-.24,0x1b1717);
  for(let j=0;j<3;j++)L.banner(15.5+5.5*j,49-j*3,j===1?24.6:20.7,['NV','US','white'][j],4.67,.39);

  const statue=atelier(...L.xy(-82,-2),leadAngle);
  for(let j=0;j<4;j++)statue.box(0,0,10-j*1.39,9-j*1.3,.33+j*.79,.82,0xcfba91);
  withFinish(12,()=>{
   for(let k of [-1,1]){
    statue.box(.68*k,0,1.13,1.32,3.5,4.51,0xcf9a38);
    statue.box(k*1.48,0,.55,.78,7.51,4.01,0xbd913e)
   }
   connect(oval(...statue.xy(0,0),1.41,.77,7.21,leadAngle,24),oval(...statue.xy(0,0),1.75,.89,11.87,leadAngle,24),0xd5a444);
   disk(...statue.xy(0,0),.73,.71,11.75,1.54,0xd7a853)
  });

  // The student walk follows the outer face of the glazed classroom
  // arc. Preserve the local approaches as the buildings move into plan.
  const schoolAngle=.39+1.5*.707/3;
  const school=ground(941,452);
  const S=atelier(...school,schoolAngle-pi/2);
  wingBuilding(school[0]-927*cos(schoolAngle),school[1]-927*sin(schoolAngle),927,schoolAngle-.056,schoolAngle+.056,34,4);
  const researchAngle=.50+2.5*.695/3;
  const R=atelier(...ground(990,488),researchAngle-pi/2);
  for(let j=trees.length-1;j>=0;j--){
   const [x,y]=trees[j];
   const [a,b]=axis(0,0,x+282,y-102,-leadAngle);
   if(a>-112&&a<43&&b>8&&b<118&&!(b<31&&a>-38)){trees.splice(j,1);continue}
   for(let [loc,angle,w,minV,maxV] of [[S,schoolAngle-pi/2,86,14,64],[R,researchAngle-pi/2,94,-31,98]]){
    const [cx,cy]=loc.xy(0,0);
    const [u,v]=axis(0,0,x-cx,y-cy,-angle);
    if(Math.abs(u)<w&&v>minV&&v<maxV){trees.splice(j,1);break}
   }
  }
  S.pad(0,36,151,52,.26,0xceb99a);
  S.pad(0,27,139,8,.293,0xb8ab98);
  S.pad(0,51,130,8,.294,0xb59d74);
  for(let i=-26;i<=26;i++)S.pad(i*2.66,31,.033,26,.325,0x888275);
  for(let j=0;j<8;j++)S.pad(2,18+j*3.22,139,.043,.303,0x8d8475);
  for(let i=-4;i<=5;i++){
   if(i>-3){
    S.bed(i*11,48,10.88,7.8,41,.335);
    S.bed(i*11,35,10.78,4.32,37,.329);
    if(i===1||i===3)tree(...S.xy(i*11,58),.43+.19*rnd());
    S.fixture(i*11,32,1.08,.3)
   }
   if(i%2===1||i===-1)S.doors(i*11,17.65-.00053*(i*11)**2,4,.29,3.26)
  }
  for(let j=0;j<20;j++){
   const u=j*4.3-38;
   for(let i=0;i<7;i++)S.bush(u+4*rnd()-2,57+rnd()*4,.5+.23*rnd(),.33,i%2===0?1:0)
  }
  // Tapered shafts fan into a mirrored pair of curved skylights.
  for(let u of [-16,23]){
   const canopy=(r,t,k,offset=0)=>{
    const h=.32+8.7*(1-(1-t)**2.31)+4.33*t*t-.41*cos(r*pi);
    return S.p(u+24*r*(.065+.935*t*t),30+k*(.47+14.1*t**2.5),h+offset)
   };
   for(let k of [-1,1]){
    let prior;
    for(let i=0;i<=40;i++){
     const t=i/40;
     const row=Array.from({length:31},(_,j)=>canopy(j/15-1,t,k));
     if(prior)for(let j=0;j<30;j++){
      const rib=(j-14.5)/15;
      const glassRoof=i>24&&Math.abs(rib)>.22&&Math.abs(rib)<.51;
      withFinish(glassRoof?1:7,()=>quad(prior[j],prior[j+1],row[j+1],row[j],glassRoof?0xabcedf:0xe4ded2,.81+.17*cos(rib*3)));
      if(glassRoof||i===40){
       const t=i/40;
       let a=canopy(j/15-1,t,k,-.096),b=canopy((j+1)/15-1,t,k,-.096);
       quad(row[j],a,b,row[j+1],silver)
      }
     }
     prior=row
    }
    for(let i=0;i<40;i++){
     let p=i/40,q=(i+1)/40;
     quad(canopy(k,p,-1),canopy(k,p,1),canopy(k,q,1),canopy(k,q,-1),0xbeb7a9)
    }
   }
   disk(...S.xy(u,30),1.05,1.05,.3,5,0xd1cabe);
   S.box(u,30,1.63,.88,4.6,3,0xd1cabe)
  }
  for(let u of [29,4,-24]){
   motorcar(...S.xy(u,26),.3,schoolAngle-pi,u===7?0xb7b7b6:0xebe5d4,true);
   for(let k of [-1,1]){
    S.box(u+k*3.8,21,4,1.8,.27,.56,0xcbbeaa);
    for(let j=0;j<12;j++)S.bush(u+k*3.8+(rnd()-.5)*3.62,21+1.04*rnd()-.52,.54,.83,j%3?0:2);

   }
  }

  // Curved glass bay and interior light rings on the student-life side.
  const [lobbyX,lobbyY]=S.xy(28.2,13.28);
  for(let j=0;j<4;j++){
   const z=.32+j*5.4;
   disk(lobbyX,lobbyY,8.31,8.31,z,5.2,glass,0,stone,48);
   arc(lobbyX,lobbyY,8.38,.98,z+4.79,.61,0xd3c4b4);
   arc(lobbyX,lobbyY,8.43,.09,z+4.56,.14,0xf7d185);
   for(let i=0;i<25;i++){
    const t=i*tau/25;
    slab(lobbyX+8.43*cos(t),lobbyY+8.43*sin(t),.125,.18,z+.04,4.84,0x463c30,t)
   }
  }
  // Open slats below the skylights follow both lobes of the canopy.
  for(let u of [-16,23]){
   for(let k of [-1,1])for(let side of [-1,1]){
    const pt=(r,t,z)=>S.p(u+24*side*r*(.065+.935*t*t),30+k*(.47+14.1*t**2.5),.32+8.7*(1-(1-t)**2.31)+4.33*t*t-.41*cos(r*pi)+z);
    for(let j=0;j<15;j++){
     const t=.626+j*.0254;
     withFinish(18,()=>quad(pt(.227,t,-.109),pt(.482,t,-.109),pt(.482,t+.017,-.109),pt(.227,t+.017,-.109),0xdde3db));
     quad(pt(.215,t,-.117),pt(.491,t,-.117),pt(.491,t,-.27),pt(.215,t,-.27),0x989084)
    }
   }
   for(let k of [-1,1])S.box(u,30+.7*k,1.97,.25,.28,.5,0xb09b83)
  }
  for(let j=-4;j<=4;j++){
   const u=10.64*j;
   S.box(u,23.9,.22,1.08,.34,.93,0x77736b);
   S.box(u,23.9,.25,1.13,1.27,.12,0xf7d185);
   S.pad(u,37.82,.042,5.91,.358,0x817968)
  }
  // Low terraces with shaded seating, a sequence of bollards and
  // separate landscape ribbons between the shuttle and pedestrian lanes.
  for(let u of [-47,-30,-9,16,37,51]){
   const v=34.82;
   S.box(u,v,4.8,1.63,.34,.45,0xb29c83,0xdfcfb8);
   S.seat(u,v+.84,.36,3.91);
   for(let j=0;j<12;j++)S.bush(u+4*rnd()-2,v,.55,.79,j%3);
   if(u===-47||u===-9)tree(...S.xy(u-.76,v-.17),.47)
  }
  for(let u of [-49,-19,4,23,45]){
   const v=u<0?59:52.8;
   S.bed(u,v,8.3,4.93,37,.36);
   tree(...S.xy(u,v),.52+.12*rnd());
   for(let k of [-1,1])S.stone(u+k*2.71,v-1.41,.36,.96)
  }
  // A polished, vertically displayed spacecraft anchors the pedestrian mall.
  const SX=-34,SY=51.2;
  disk(...S.xy(SX,SY),12,12,.29,.36,0xc3b08d);
  disk(...S.xy(SX,SY),6.3,6.3,.65,.46,0x575857);
  const radius=[[1.11,1.86],[2.91,1.84],[3.2,1.81],[19.55,1.78],[21,1.71],[22,1.48],[23,1.12],[24,.72],[25,.19],[25.2,.03]];
  for(let i=1;i<radius.length;i++){
   const shape=([z,r])=>oval(...S.xy(SX,SY),r,r,z,0,36);
   withFinish(13,()=>connect(shape(radius[i-1]),shape(radius[i]),0xbabbb8))
  }
  for(let j=0;j<14;j++)arc(...S.xy(SX,SY),1.83,.071,2.92+j*1.2,.058,0x716c67);
  for(let k of [-1,1]){
   const p=(r,z)=>S.p(SX+.18,SY+k*r,z);
   withFinish(7,()=>{
    quad(p(1.32,18.5),p(3.1,17.73),p(2.53,21.07),p(1.17,22.3),0x7f8587);
    quad(p(1.38,1.12),p(3.46,1.36),p(3,5.15),p(1.44,11.29),0x9da099)
   })
  }

  arc(...S.xy(SX,SY),7.2,.13,1.63,.06,rail);
  for(let j=0;j<16;j++)S.box(SX+7.2*cos(j*pi/8),SY+7.2*sin(j*pi/8),.08,.08,.65,1,rail);
  // Research building. Curved balcony ribbons turn down to meet stone piers.
  R.pad(0,-10,182,72,.26,0xc4b195);
  R.pad(0,34,146,57,.267,0xddc8a7);
  const facade=(u,k,t=0,off=0)=>{
   const x=2*u-1;
   const left=Math.exp(-((x+.638)**2)*27),right=Math.exp(-((x-.53)**2)*39);
   let y=1+7*x*x+9*left+14*right;
   let h=k===3?15.68+6.72*left+9.92*right:k===2?11.69+5.71*right+4.09*left:k===1?
    6.65-5.14*Math.exp(-((x+.72)**2)*125)-5.19*Math.exp(-((x-.41)**2)*139):.24;
   return R.p(70*x,y+t,h+off)
  };
  for(let i=0;i<124;i++){
   const a=i/124,b=(i+1)/124;
   const ribbon=(k,f,depth,height)=>facade(f,k,depth,height);
   for(let k=1;k<=3;k++){
    let d=k===1?4:k===2?2.32:2,h=k===1?1.69:1.11;
    const q=(u,s=0,z=0)=>ribbon(k,u,s,z);
    withFinish(14,()=>quad(facade(a,k-1),facade(b,k-1),q(b),q(a),0x706f6d));
    withFinish(7,()=>{
     quad(q(a,d),q(b,d),q(b,d,-h),q(a,d,-h),0xeee5d6);
     quad(q(a,d),q(b,d),q(b),q(a),silver);
     quad(q(a,d,-h),q(b,d,-h),q(b,0,-h),q(a,0,-h),0xa08769)
    });
    quad(q(a,d-.24,-h-.016),q(b,d-.24,-h-.016),q(b,d-.34,-h-.016),q(a,d-.34,-h-.016),0xf7d185);
    if(k===1&&q(a)[2]>5){
     quad(q(a,d-.26,.96),q(b,d-.26,.96),q(b,d-.26,1.04),q(a,d-.26,1.04),0x4f4a43);
     const [x,y,z]=q(a,d-.26);
     slab(x,y,.044,.054,z,1.06,0x4d443d)
    }
   }
   const p=(f,v)=>R.p((f*2-1)*70,-36+v,16.9);
   withFinish(7,()=>quad(facade(a,3),facade(b,3),p(b,0),p(a,0),0xbdbcb7));
   withFinish(14,()=>quad(p(a,0),p(b,0),R.p((b*2-1)*70,-36,.28),R.p((a*2-1)*70,-36,.28),0x54758a));
   if(i===0||i===123){
    let u=i===0?0:1;
    withFinish(14,()=>quad(facade(u,0),facade(u,3),p(u,0),R.p((u*2-1)*70,-36,.25),0x55778a));
   }
   let [x,y,h]=facade(a,3);
   slab(x,y,.103,.174,.18,h-.29,0x3d3932,researchAngle-pi/2);
   if(i%17===1)slab(x,y,1.79,1.45,.24,h-1.12,0xa99676,researchAngle-pi/2)
  }
  for(let u of [-11,-4,3,10])R.doors(u,1.58,4,.27,3.88);
  for(let k of [-1,1]){
   for(let i=0;i<7;i++){
    let u=k*(14+i*7.7),v=18+6.21*(i%3)+4.86*sin(i*2);
    disk(...R.xy(u,v),4.25,3.56,.269,.67,0xcdbb99,0,0x82824e,34);
    tree(...R.xy(u,v),.41+.26*rnd());
    for(let l=0;l<37;l++)R.bush(u+6.2*rnd()-3.1,v+3.3*rnd()-1.6,.59,.94,l%6===0?2:0);

   }

  }
  for(let j=0;j<19;j++)R.box(-15,48+j*.66,43,.68,.27,.18+.149*j,0xd0bc9f);
  for(let k of [-1,1]){
   for(let j=0;j<19;j++)R.box(-15+k*21,48+j*.66,.56,.69,.27,.88+.149*j,0xbcab93);

  }
  R.box(-15,64.23,43,8.09,.27,2.86,0xcdbca3);
  for(let k of [-1,1]){
   tree(...R.xy(-15+24*k,49),1.04);

   for(let j=0;j<6;j++){
    const x=-48+k*(22+j*6.1),v=34+2*rnd();
    if(j%3===2)tree(...R.xy(x,v),.32+.12*rnd());
    R.bed(x,v,4.21,3.18,37,.296)
   }
  }
  for(let j=trees.length-1;j>=0;j--){
   const [x,y]=trees[j];
   const [u,v]=axis(0,0,x+282,y-102,-leadAngle);
   if(v<48&&v>-30&&u< -47&&u> -100)trees.splice(j,1)
  }
  // Through the ceremonial entrance the mezzanine curves around a
  // double-height hall. Its rings and rails are visible behind the glass.
  const foyer=atelier(...L.xy(3,-7.3),leadAngle);
  foyer.box(0,0,64,46,.27,.23,0xcfb799);
  foyer.box(0,-21,65,1.6,.41,18.14,0x9c704a);
  for(let j=-4;j<=4;j++){
   foyer.box(j*6.6,-19.34,4.73,.73,1.1,16.55,0x68432c);
   withFinish(18,()=>foyer.box(j*6.6,-18.88,3.9,.21,1.41,15.02,0xd6964e));
   foyer.box(j*6.6,-13,.71,.81,.39,17.15,0xaa8562)
  }
  for(let k of [-1,1]){
   for(let j=-2;j<=2;j++){
    foyer.box(25*k,j*7.34,.69,.69,.38,15.4,0xbb9969);
    foyer.box(25*k,j*7.34,.41,.74,.96,13.82,0xf7d185)
   }
   foyer.box(k*26,0,8.8,36.2,8.27,.57,0xb39873);
   foyer.box(k*26,18.11,8.9,.25,8.77,.18,0xffc060)
  }
  foyer.box(0,-11,46,17.8,8.33,.54,0xcfbba4);
  const balcony=(t,r,z)=>foyer.p(21*r*cos(t),17*r*sin(t)-2,z);
  for(let j=0;j<48;j++){
   const a=j*pi/48,b=(j+1)*pi/48;
   quad(balcony(a,1,8.34),balcony(b,1,8.34),balcony(b,1,8.97),balcony(a,1,8.97),stone);
   quad(balcony(a,1,8.97),balcony(b,1,8.97),balcony(b,1.001,9.06),balcony(a,1.001,9.06),0xffc060);
   tri(balcony(a,1,8.97),balcony(b,1,8.97),foyer.p(0,-2,8.97),0xa88353);
   quad(balcony(a,1,10.2),balcony(b,1,10.2),balcony(b,1,10.3),balcony(a,1,10.3),0x53483c);
   if(j%2===0)slab(...balcony(a,1,0).slice(0,2),.07,.07,8.95,1.3,rail)
  }
  for(const [r,z] of [[7.9,13.4],[12.1,15.13],[17.33,16.69],[21.19,17.8]]){
   const [x,y]=foyer.xy(0,-1.25);
   arc(x,y,r,.43,z,.38,0x9d7450);
   arc(x,y,r,.36,z-.16,.17,0xffc060);
   for(let i=0;i<6;i++){
    const a=tau*i/6;
    slab(x+r*cos(a),y+r*sin(a),.046,.046,z+.19,18.92-z,0x534736)
   }
  }
  // A narrow dark joint under the white roof crest reveals the
  // clerestory. Paired aluminum ribs frame each strip of glazing.
  for(let j=0;j<25;j++){
   const a=j/86,b=(j+1)/86;
   const r=(t,k=0)=>mix(edge(t,0,-.39),lower(t,.138),k,-.17);
   withFinish(14,()=>quad(r(a),r(b),r(b,1),r(a,1),0x47788a));
   const p=r(a),q=r(a,1);
   for(let k of [0,1]){
    const u=mix(p,q,k,-.087),v=mix(r(b),r(b,1),k,-.087);
    quad(u,v,[v[0],v[1],v[2]-.12],[u[0],u[1],u[2]-.12],0x635241)
   }
  }
  // Framework and plaque on the monument shown at the head of the lawn.
  for(let j=0;j<5;j++){
   const u=12.5-j*1.12;
   statue.box(0,0,u,u*.86,.39+j*.14,.18,0xc8aa76)
  }
  statue.box(0,2.84,4.52,.24,2.26,.93,0x836332);
  statue.box(0,2.97,4.01,.054,2.56,.18,0xe9c47e);
  for(let k of [-1,1]){
   for(let i=0;i<10;i++){
    const u=-82+19.7*k,v=-1.4+i*5.37;
    if(i%2===0)L.banner(u,v,6.31+i*.087,'US',1.83,.36);
    L.bush(u+k*1.4,v,1.27,.32,i%2)
   }
   for(let j=0;j<14;j++)L.bush(-83+k*22.3,5.3+j*4.03,.73+.44*rnd(),.38,j%2)
  }
  for(let i=-4;i<=4;i++){
   const v=i*7.3;
   L.box(-81,v,38,3.63,.334,.009,0x788743)
  }
  for(let [u,v,r] of [[-38,37,.78],[-45,50,.93],[-33,57,.72],[32,44,.85],[48,44,1.01],[53,66,.65]]){
   disk(...L.xy(u,v),3.1,2.8,.28,.33,0xbeaa86,0,0x796448,18);
   tree(...L.xy(u,v),r);
   for(let i=0;i<20;i++)L.bush(u+rnd()*4.73-2.38,v+rnd()*3.54-1.8,.49,.59,i%3)
  }
  // Swept side path and terraced rock garden at the flag standards.
  const lawnWalk=[[-12,117],[-10.9,107],[-8.9,93],[-10.4,76],[-13.8,65],[-23,53],[-33,48],[-47,45]];
  for(let k of [-1,1]){
   const path=lawnWalk.map(([x,y])=>L.xy(x*k,y));
   stripe(path,5.26,0xc2a987,.397);
   for(let side of [-1,1])stripe(path,.17,0xedd6b7,.404,2.47*side);
   for(let j=1;j<path.length-1;j++){
    const [x,y]=lawnWalk[j];
    L.bollard((x-3.7)*k,y,.39);
    lampPool(...L.xy((x-3.7)*k,y),3.16,.74)
   }
  }
  // Inset lettering panel and perforated space-flight insignia on the marker.
  withFinish(15,()=>monument.box(.36,.412,12.3,.06,.91,.838,0xf0dfc7));
  const badge=[[-6.69,1.04],[-6.26,1.64],[-5.86,1.08],[-6.49,1.31],[-6.69,1.04]];
  for(let j=1;j<badge.length;j++)monument.beam([badge[j-1][0],.48,badge[j-1][1]],[badge[j][0],.48,badge[j][1]],.032,0x493622,5);
  for(let j=0;j<22;j++){
   const u=-7.12+.645*j;
   monument.bush(u,1.13+.6*rnd(),.23+.39*rnd(),.38,j%3)
  }
  for(let j=0;j<6;j++)monument.stone(-6.2+j*2.14,1.86,.37,.46+.27*rnd());
  // Additional ceremonial planting and the edge of the parade lawn.
  for(let k of [-1,1]){
   for(let j=0;j<11;j++){
    L.bollard(k*8.22,29+j*7.4,.37);
    for(let i=0;i<4;i++)L.stone(k*(11.76+3.41*i),29+j*7.8+rnd()*.68,.38,.37+.52*rnd())
   }
   for(let j=0;j<10;j++){
    L.box(k*8.53,33+j*7.4,.23,7.39,.33,.14,0xc3af95);
    for(let i=0;i<23;i++)L.bush(k*(9+1.26*rnd()),29+j*7.38+7.33*rnd(),.35+.28*rnd(),.394,i%3)
   }
   for(let j=0;j<14;j++){
    L.box(-82+k*19,2+j*5.1,.81,5.13,.31,.28,0x7f8836);
    if(j%2===0){
     const v=2+j*5.1,u=-82+k*21.2;
     L.box(u,v,.24,.23,.31,5.7,rail);
     L.box(u,v,.42,.43,5.99,.29,0xffc060)
    }
   }
   for(let i=0;i<12;i++){
    const u=46+i*2.6;
    L.bush(k*u,44+rnd()*4,.72,.3,i%3)
   }
  }
  L.bed(-7.82,104.61,3.91,9.51,73,.38);
  L.bollard(-5.63,100.62,.386);
  L.bollard(-5.63,106.36,.386);
  L.stone(-7.39,100.42,.395,1.04);
  L.stone(-8.24,106.78,.395,.82);
  // Narrow vertical bronze fins continue the edge of each glazed bay.
  for(let j=1;j<30;j++){
   const u=j/30;
   let q=curtain(u);
   slab(q[0],q[1],.22,.66,.23,q[2]-.76,0x92734b,leadAngle)
  }
  // Delicate ribs return along the undersides of the paired transit canopies.
  for(let u of [-16,23]){
   for(let k of [-1,1])for(let j=0;j<3;j++){
    const r=k*(.196+.172*j);
    const pt=t=>[u+24*r*(.065+.935*t*t),30+(.47+14.1*t**2.5),.23+8.7*(1-(1-t)**2.31)+4.33*t*t-.41*cos(r*pi)];
    for(let i=16;i<32;i++)S.beam(pt(i/32),pt((i+1)/32),.069,j===1?0xf7d185:0x847565,5)
   }
   for(let j=0;j<5;j++){
    let [x,y]=S.xy(u-12+j*5.2,20.9);
    atelier(x,y,schoolAngle-pi/2).seat(0,0,.292,3.07)
   }
  }
  for(let j=0;j<12;j++){
   S.stone(3.83+4.36*j,45.24,.325,.47+rnd()*.6);
   S.stone(5.32+4.36*j,35,.333,.37+rnd()*.43);
   if(j%3===1)S.bollard(-8+j*5.25,37.21,.313)
  }
  S.bed(45,38,16.53,2.26,116,.34);
  for(let j=0;j<29;j++)S.bush(37.31+.55*j,38.11,.39+.32*rnd(),.371,j%3);
  // The canopy projects over bands of warm paving and recessed LED markers.
  for(let j=0;j<9;j++){
   const u=-1.8+j*5.73;
   S.box(u,37.48,.88,.042,.332,.012,0xbf9d70);
   S.box(u,44.06,.91,.04,.329,.012,0xb69a6f);
   lampPool(...S.xy(u,38.1),2.19,.43)
  }
  for(let j=0;j<8;j++){
   const v=46.18+1.18*j;
   S.bush(31.22,v+(j%2?.26:.83),.63,.351,j%3)
  }
  for(let j=0;j<8;j++){
   const u=-43+8.9*j;
   S.box(u,23.18,8.86,.28,.252,.19,0xbbab90);
   S.pad(u,23.41,8.85,.082,.406,0xe8dbad)
  }
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    const u=k*19+j*.52*k,v=39+j*5.24;
    L.bush(u,v,.61,.4,j%3);
    if(j%3===2)tree(...L.xy(u,v),.37+.09*rnd());
    lampPool(...L.xy(k*8.22,51.2+j*7.4),3.61,.71)
   }
   for(let j=0;j<4;j++){
    const v=22.37+6.76*j,u=k*(10.94+3.27*j);
    R.bollard(u,v,.312);
    lampPool(...R.xy(u,v),2.66,.72)
   }
   R.box(-15+15.36*k,60.24,9.83,.88,3.11,.58,0xbeac93);
   R.box(-15+15.36*k,60.24,9.91,.91,3.69,.086,0xe0cdb2);
   R.box(-15+15.36*k,60.71,9.67,.07,3.51,.068,0xf7d185);
   for(let j=0;j<17;j++){
    let x=k*(12.4+j*1.1);
    R.bush(x,29.72+.31*rnd(),.63,.29,j%3)
   }
  }
  for(let i=0;i<17;i++)R.pad(-34.2+i*2.39,64,.035,7.51,3.145,0x9a8976);
  for(let j=0;j<4;j++)R.pad(-15,60.45+j*2.21,42.91,.022,3.146,0x937e69);
  for(let i=0;i<7;i++){
   const u=-9.21+3.24*i;
   R.box(u,4.86,.18,.24,.32,4.78,0x8e633f);
   R.box(u,4.86,.078,.51,5.01,.163,0xf7d185)
  }
  R.box(0,3.46,22.18,3.61,5.12,.17,0xa1794e);
  R.box(0,5.211,22.16,.076,5.041,.093,0xf7d185);

  // Curved railing at the research terrace and ribbed stair edge.
  for(let j=0;j<18;j++){
   const u=j*.66+48;
   R.box(-15,u-.269,41.18,.087,.451+.149*j,.023,0x8c7966)
  }
  for(let k of [-1,1]){
   const u=-15+9*k;
   for(let j=0;j<6;j++)withFinish(7,()=>R.box(u,48+j*2.13,.079,.087,.42+j*.476,1.14,0x645444));
   R.beam([u,48,1.56],[u,59.98,4.23],.064,0x8d877c);
   R.beam([u,59.98,4.23],[u,61.84,4.23],.064,0x8d877c);
   R.box(u,61.84,.08,.08,3.12,1.11,0x67584c);
   R.bed(-15+15*k,64,7.94,5.13,63,3.14);
   R.bollard(u+1.74*k,63.62,3.14);
   R.seat(-15+15*k,60.48,3.13,5.4);
   for(let j=0;j<58;j++){
    const u=k*(18+rnd()*37);
    R.bush(u,32+rnd()*2,.63+rnd()*.23,.32,j%3===1?1:0)
   }
  }
  // The low landing wraps around both sides of the granite stairs.
  R.pad(-15,41.52,51.7,13.06,.318,0xccbba4);
  for(let k of [-1,1]){
   R.bed(-15+k*19.76,43.56,3.47,7.45,48,.33);
   for(let j=0;j<11;j++){
    R.stone(-15+k*22.88,43.43+1.46*j,.32,.54+.61*rnd());
    R.bush(-15+k*23.31,43.17+1.4*j,.54+.36*rnd(),.36,j%3)
   }
  }
  // Transparent balustrades follow the changing slope of the research
  // balcony. A second illuminated soffit marks the central lobby.
  for(let j=0;j<122;j++){
   const a=j/122,b=(j+1)/122;
   if(Math.min(facade(a,1)[2],facade(b,1)[2])<4.89)continue;
   const pt=(t,h)=>facade(t,1,3.71,h);
   withFinish(17,()=>quad(pt(a,.071),pt(b,.071),pt(b,1.08),pt(a,1.08),0x587987));
   quad(pt(a,.49),pt(b,.49),pt(b,.53),pt(a,.53),0x7f867f)
  }
  for(let k of [-1,1]){
   for(let j=0;j<4;j++){
    const u=k*(14+7.7*j),v=18+6.21*(j%3)+4.86*sin(j*2);
    const [x,y]=R.xy(u,v);
    for(let m=0;m<24;m++){
     const p=(a,r)=>[x+4.19*r*cos(a),y+3.59*r*sin(a),.96];
     const a=m*tau/24,b=(m+1)*tau/24;
     quad(p(a,1.04),p(a,.74),p(b,.74),p(b,1.04),0xdfc7a2);
     if(m%4===0)slab(...p(a,1.04).slice(0,2),.08,.1,.48,.48,0xb89e73)
    }
    if(j===0||j===2)R.seat(u,v+3.98,.33,3.95)
   }
   for(let j=0;j<9;j++){
    const u=k*(13+j*5.1),v=14.1+4.7*sin(j*.93);
    if(v>10.8&&j<3)R.bollard(u,v,.31);
    for(let i=0;i<11;i++){
     const a=tau*rnd(),r=2.4*rnd();
     R.bush(k*(48+3*j)+r*cos(a),22+j*1.5+r*sin(a),.43+rnd()*.41,.3,i%3)
    }
   }
   for(let j=0;j<18;j++){
    const v=48+j*.66;
    R.box(-15+k*18.8,v,2.8,.72,.38+j*.149,.18,0xd5bb97);
    R.box(-15+k*18.8,v-.33,2.75,.09,.44+j*.149,.07,0xf7d185)
   }
  }
  // Crosswalk at the rear of the terrace and curved circulation walks
  // from the research forecourt to the outer ring.
  for(let k of [-1,1]){
   const path=[[14*k,17.5],[20*k,29],[44*k,34],[60*k,35],[71*k,29],[80*k,4],[76*k,-37]].map(([x,y])=>R.xy(x,y));
   stripe(path,5.79,0xbca88c,.28);
   stripe(path,.38,0xe2d1b9,.289,2.49*k);
   for(let j=0;j<16;j++){
    let u=k*(68+2.6*rnd()),v=-30+j*5.1;
    if(j%4===1)tree(...R.xy(u,v),1.06+.35*rnd());
    R.bush(u,v,.84+.76*rnd(),.34,j%3)
   }
  }
  for(let i=trees.length-1;i>=0;i--){
   const [x,y]=trees[i];
   const [u,v]=axis(0,0,x+282,y-102,-leadAngle);
   // Leave the view across the reviewing lawn unobstructed.
   if(v> -6&&v<112&&Math.abs(u+4+(115-v)*.66667)<12.8)trees.splice(i,1)
  }
  // Brushed metal emblems on the two site flags. The stars and stripes
  // are hoisted higher in the center.
  for(let k of [0,2]){
   const flag=atelier(...L.xy(15.5+5.5*k,49-k*3),leadAngle);
   const mark=(x,z,d=0)=>flag.p(2.47+x,.87+d,18.84+z);
   if(k===2){
    for(let i=0;i<23;i++){
     const p=t=>mark(.95*cos(t),.93*sin(t));
     tri(mark(0,0),p(i*tau/23),p((i+1)*tau/23),0x174989)
    }
    tri(mark(-1,-.49,.039),mark(.04,.22,.039),mark(1.09,.67,.039),0xc62c2a);
    signage('NASA',...mark(0,-.03,.1),1.46,.42,leadAngle,white)
   }else{
    for(let i=0;i<10;i++){
     const p=j=>mark((j%2?.31:.69)*cos(j*pi/5+pi/2),(j%2?.31:.69)*sin(j*pi/5+pi/2),.13);
     tri(mark(0,0,.13),p(i),p(i+1),0xe9dfc6)
    }
   }
  }
 }else if(id==='thirdcreek'){
  // Third Creek East. The site's offset reflects the distance from the
  // published reference point to the center of the academy in Appendix B.
  const X=325, Y=-135, grass=0x68793e, walkway=0xd9c8aa, asphalt=0x5c5e61;
  const at=(x,y)=>[X+x,Y+y];
  const path=(x,y,u,v,w=13)=>{
   link(...at(x,y),...at(u,v),w+6,walkway,.179);
   link(...at(x,y),...at(u,v),w,asphalt,.235);
   if(Math.abs(x)!==18)link(...at(x,y),...at(u,v),.25,stone,.244)
  };
  const row=(x,y,u,v,n=15,sz=1)=>{
   for(let j=0;j<=n;j++)tree(...at(x+(u-x)*j/n,y+(v-y)*j/n),sz*(.87+rnd()*.31))
  };
  const face=0xeee3d2, roof=0x56779c;
  flat(...at(-37,-3),1080,1220,grass,0,.074);
  flat(...at(0,362),319,327,0x678143,0,.096);
  flat(...at(141,755),718,323,0x7d8351,0,.07);
  for(let x of [-582,510])path(x,-634,x,x===510?949:654,18);
  path(-578,-628,510,-628,16);path(-578,-374,510,-374,10);
  path(-578,-186,512,-186,15);path(-578,167,-354,167,10);
  path(-217,565,510,565,13);path(-219,906,514,906,14);
  path(-18,-625,-18,-151,20);path(18,-625,18,-151,20);
  path(-217,565,-217,914,13);
  for(const [x,y,u,v] of [[-351,167,-255,262],[-255,262,-221,398],[-221,398,-221,569],[-582,375,-415,375],[-415,375,-255,262]])path(x,y,u,v,14);
  for(const [x,y,u,v,n] of [[-570,-605,-570,623,72],[485,-601,485,871,90],[2,-604,2,-179,30],[-350,-340,-350,131,23],[-576,-197,493,-197,59],[-210,549,490,549,39],[-178,183,344,183,31],[373,-182,373,547,47],[457,-147,457,540,46]])row(x,y,u,v,n,1.17);
  // Paired triangular studio wings and folded glass entrance.
  function crystal(x,y,pts,top){
   const rim=pts.map(([a,b,c])=>[X+x+a,Y+y+b,c]),
    lower=rim.map(([x,y,z])=>[x,y,z-1.5]),floor=rim.map(([x,y])=>[x,y,.33]);
   withFinish(14,()=>connect(floor,lower,0x375577));connect(lower,rim,face);
   for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length],c=[X+x+top[0],Y+y+top[1],top[2]];
    withFinish(7,()=>tri(a,b,c,[0x43678d,0x577ca5,0x7795ad,0x476b91,0x6a95b5,0x42678e][i%6]));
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
     slab(ax,ay,.43,.48,.26,h-1.7,0xb7a488);
     const r=(j+.5)/n;
     slab(a[0]*(1-r)+b[0]*r,a[1]*(1-r)+b[1]*r,.098,.114,.26,h-2,0x443d34);
     if(j%3===1)slab(ax,ay,.85,.76,.24,1.3,0xb5aa98)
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
    // The four three-storey garages are added with the site streets below.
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
   path(267*k,-184,267*k,194,11);
   path(18*k,219,51*k,103,8);path(18*k,193,267*k,193,7);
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
  crystal(0,0,[[-40,-32,26],[40,-32,26],[40,26,18],[0,53,22],[-40,26,18]],[0,-16,34],16);
  link(...at(0,50),...at(0,226),31,walkway,.29);
  for(let k of [-1,1])row(k*21,82,k*23.4,152,6);
  const TC=atelier(X,Y);
  // Keep the original entrance planting invariant as district planting changes.
  seed=146750963;
  // Paired lobbies behind a folded, backlit metal canopy.
  for(let k of [-1,1]){
   const p=(u,v,z)=>[X+k*u,Y+53-u*.675+v,z];
   const q=(u,v,z)=>p(u,v,z+Math.abs(u-9)*.14);
   for(let i=0;i<26;i++){
    const a=i,b=i+1;
    quad(q(a,-.6,5.89),q(a,5,5.89),q(b,5,5.89),q(b,-.6,5.89),0x59738d);
    quad(q(a,-.6,5.59),q(a,5,5.59),q(b,5,5.59),q(b,-.6,5.59),0xa47744);
    quad(q(a,5,5.59),q(a,5,5.89),q(b,5,5.89),q(b,5,5.59),0xc9c8b7);
    quad(q(a,5.06,5.48),q(a,5.06,5.58),q(b,5.06,5.58),q(b,5.06,5.48),0xf7d185);
    if(i%7===3)slab(...q(a,4.4,0).slice(0,2),.36,.42,.2,q(a,0,5.53)[2],0x9a7b59)
   }
   for(let j=0;j<4;j++){
    const [u,v]=p(3.06+j*5.63,1.39,0);
    atelier(u,v,-k*.594).doors(0,0,4,.72,3.74)
   }
   for(let i=0;i<6;i++)TC.box(k*12,57-i,24,1.04,.155,.23+i*.11,0xe1d0b6);
   TC.pad(k*24,68,21,46,.274,0xb9aa8a);
   for(let j=0;j<4;j++){
    let y=64+j*10.2,u=17+j*.44;
    TC.bed(k*u,y,6.52,8,27,.293);
    tree(...at(k*u,y),.72+.17*rnd());
    TC.fixture(k*(u-4.2),y,1.21,.29);
    for(let a of [-1,1])TC.box(k*(u-4.13),y+a*2.42,.56,2.67,.295,.42,0xb4a493)
   }
   for(let j=0;j<8;j++){
    const u=k*(11+j*2.1);
    TC.box(u,527,.16,.15,.2,4.2,0x997552);
   }
   for(let i=0;i<6;i++){
    let a=i*6.53+3.25;
    const [u,v]=at(k*a,521-.2*a+.56);
    atelier(u,v,-.1974*k).doors(0,0,4,.47,3.7);
    for(let h=3;h<13;h+=4.5){
     const v=521-.2*a+.49;
     slab(...at(k*a,v),6.69,.62,h+.23,.16,0x7d6545,-.1974*k);
     slab(...at(k*a,v+.33),6.62,.065,h+.31,.063,0xf7d185,-.1974*k)
    }
   }
   for(let j=0;j<4;j++){
    const u=k*(29+j*12);
    TC.bed(u,542,11,6,41,.3);
    tree(...at(u,542),.59+.38*rnd());
    TC.fixture(u,537,3.54,.25);
    for(let a of [-1,1])TC.box(u+a*2.44,538,3,.71,.26,.52,0xbdad96)
   }
   for(let j=0;j<9;j++)TC.bush(k*(12+1.23*j),550,.4+rnd()*.49,.26,j%2)
  }
  for(let j=0;j<47;j++)TC.pad(0,60+j*2.25,30,.034,.303,0xa9a189);
  for(let j=-7;j<=7;j++)TC.pad(j*2,110,.029,100,.302,0x94897c);
  TC.pad(0,537,46,44,.231,walkway);
  TC.pad(0,523,62,7,.235,walkway);
  TC.box(0,527,29,1,4.41,.2,0x857358);
  TC.box(0,527.5,28,.13,4.3,.11,0xf7d185);
  TC.box(0,525,30,5,4.61,.47,0xbca98c);
  for(let u of [-12,-4,4,12])TC.box(u,526.87,.29,.32,.24,4.36,0x847352);

  flat(...at(0,500),153,90,walkway,0,.199);
  crystal(0,497,[[-87,-4,13],[0,-51,21],[87,-4,13],[76,23,18],[40,16,14],[0,24,16],[-40,16,14],[-76,23,18]],[0,-7,31],12);
  for(let k of [-1,1]){
   row(k*92,454,k*100,533,6);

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

   for(let j=0;j<12;j++){
    const a=tau*j/12;
    tree(...at(94*k+7*cos(a),96+7*sin(a)),.345)
   }
  }
  for(let y=235;y<399;y+=16){
   const w=70+.625*(y-230);
   quad([...at(-w*.5,y),.131],[...at(w*.5,y),.131],[...at(w*.5+2.5,y+8),.131],[...at(-w*.5-2.5,y+8),.131 ],0x71834a,1,false)
  }

  for(let j=0;j<4;j++){
   slab(...at(0,526+j),30+j*2,1.1,.19,.62-j*.13,face)
  }

  for(let j=trees.length-1;j>=0;j--){
   const [x,y]=trees[j];
   if(Math.abs(x-X)<31&&y>Y+527&&y<Y+559)trees.splice(j,1)
  }
  for(let x of [-97,97])for(let v of [-1,1]){
   const y=v*96;
   for(let m=-2;m<=2;m++){
    flat(...at(x+Math.sign(x)*22,y+m*2.3),4.3,1.25,0xede8de,0,.33)
   }
  }
  seed=1438158394;
  // Walkways and sheltered forecourts follow the triangular south lawn.
  for(let k of [-1,1]){
   const side=k*12;
   for(let i=0;i<6;i++){
    const v=66+i*10.6;
    TC.bed(side,v,3.13,7.7,28,.32);
    TC.bollard(k*10.14,v+2.69,.301);
    TC.seat(k*11.7,v+4.45,.302,2.95);
    for(let j=0;j<6;j++)TC.bush(side+.76,v+j-.89,.42+rnd()*.16,.343,2);
    if(i>2)tree(...at(side, v),.54+.21*rnd())
   }
   for(let i=0;i<7;i++){
    const u=k*(17.2+i*5.18);
    TC.bollard(u,535,.24);
    TC.box(u,537,.036,13,.237,.021,0xbba885)
   }
   for(let x of [11,17]){
    const u=x*k;
    TC.bed(u,548.7,4.72,10.52,51,.28);
    for(let j=0;j<5;j++){
     TC.stone(u+k*.73,545+j*1.83,.3,.5+.38*rnd());
     TC.bush(u-.73,545+j*1.83,.53,.3,0)
    }
    TC.seat(u,542.46,.25,3.87);
    TC.bollard(u+k*2.33,542.26,.25);
    if(x===17)tree(...at(u,549),.69)
   }
   for(let v of [538,545,552])TC.bollard(8.15*k,v,.27);
   for(let i=0;i<4;i++){
    const u=k*(43+i*13.26);
    TC.pad(u,532,11,2.82,.247,0xe3d5bf);
    TC.seat(u,531,.26,3.14);
    TC.bush(u+3.2,531,.81,.28,3)
   }
   for(let i=0;i<12;i++)TC.pad(k*3.14,558+i*1.23,5.9,.58,.322,0xe2ddc8);
   for(let j=0;j<4;j++){
    const y=256+83*j;
    tree(...at(k*(40+(y-230)*.304),y),1.22);
    TC.fixture(k*(42+(y-230)*.304),y,4.61,.29)
   }
   TC.beam([k*1.16,55.42,6.94],[k*13,44.62,17.12],.146,0xa49176);
   TC.beam([k*17.27,44.65,6.88],[k*26,35.92,16.82],.146,0xa49176);
   for(let i=0;i<5;i++)TC.box(k*(4+i*4),524,.18,1.89,4.41,.13,0xf7d185);
   for(let j=0;j<3;j++){
    const u=42+j*32;
    motorcar(...at(k*u,565+k*2.62),.245,k*pi/2,[0xb7b6ba,0x31404d,0xd1c7af][j])
   }
  }
  for(let i=0;i<9;i++)TC.pad((i-4)*1.98,543,.037,27,.241,0xb19777);
  for(let i=0;i<14;i++)TC.pad(0,530+1.98*i,16,.023,.247,0x998872);
  for(let k of [-1,1]){
   TC.banner(26*k,530,22,k===1?'US':'CO',6.31);

  }
  // Weathering metal and fine metal sunscreens on the academy entrances.
  for(let k of [-1,1]){
   for(let i=0;i<15;i++){
    const u=k*(18+i*.67),v=54.12-Math.abs(u)*.675;
    withFinish(12,()=>TC.box(u,v,.094,.66,7.41,9.82,0xb48758))
   }
   for(let j=0;j<12;j++){
    let u=k*(.51+j*2.05),v=53.62-Math.abs(u)*.675;
    TC.box(u,v,.154,.15,1.11,5.01,0x574338);
    if(j%2===1)TC.box(u,v+.73,.08,.08,1.26,2.15,0xcead77)
   }
   const A=atelier(...at(k*11.4,55.7),-.219*k);
   A.box(0,0,2.23,.89,.31,.44,0xc0b29a);
   for(let j=-2;j<=2;j++)A.bush(j*.42,0,.31,.76,j%2===0?3:0);
   for(let j=0;j<7;j++)lampPool(...at(10.12*k,68.58+j*10.63),3.08,.57);
   if(k>0)for(let j=0;j<4;j++){
    const v=527.65+j*2.17;
    TC.pad(0,v,29,.036,.265,0x6f6048)
   }
   for(let i=0;i<10;i++){
    const u=k*(18.22+i*1.48);
    TC.box(u,521.75-.2*Math.abs(u),.13,.65,.42,13.61,0x72543c)
   }
   for(let j=0;j<6;j++)lampPool(...at(k*(5+j*3.31),529.61),3.2,.74)
  }
  TC.box(0,527.51,21,.35,4.57,1.09,0x3b4349);
  signage('SOUTH PAVILION',...TC.p(0,527.72,5.116),10.21,.539,0,0xf5e5c8);
  // Vent frames on the two long academic wings.
  for(let k of [-1,1]){
   const angle=Math.atan2(313,k*100);
   const W=atelier(...at(k*125,365.5),angle);
   for(let i=0;i<11;i++){
    const u=-146+i*29.2;
    W.box(u,1.4,4.68,3.63,15.35,.91,0x89949a);
    for(let j of [-1,1])disk(...W.xy(u+j*1.14,1.4),.88,.88,16.26,.062,0x374752,0,0x374752,12)
   }
  }

  // Appendix B. The parcel streets are distinct from the outer highways.
  const P=(a,b,w=3.5,z=.257,c=walkway)=>link(...at(...a),...at(...b),w,c,z);
  const ribbon=(pts,off,w,z,col)=>{
   let last;
   for(let i=0;i<pts.length;i++){
    const [x,y]=pts[i],A=pts[Math.max(0,i-1)],B=pts[Math.min(pts.length-1,i+1)];
    const th=Math.atan2(B[1]-A[1],B[0]-A[0]);
    const edge=[-1,1].map(k=>TC.p(x-sin(th)*(off+w*k/2),y+cos(th)*(off+w*k/2),z));
    if(last)quad(...last,edge[1],edge[0],col);
    last=edge
   }
  };
  function street(pts,w,base=.225,split=0){
   ribbon(pts,0,w+6,base-.043,0xb9ae96);
   ribbon(pts,0,w,base,asphalt);
   ribbon(pts,0,split||.23,base+.03,split?0x7c8749:0xe4cb8a);
   for(let k of [-1,1]){
    ribbon(pts,k*(w*.5-.55),.18,base+.028,0xe1dcca);
    if(split)ribbon(pts,k*split*.5,.42,base+.028,0xcebf99)
   }
  }
  const northStreet=[[-1350,-628],[-582,-628]],himalaya=[[-1018,-877],[-1018,-627],[-1018,-113],[-1005,-40],[-975,29],[-932,85],[-871,131],[-810,155],[-744,167],[-577,167]];
  street(northStreet,16);street(himalaya,20,.214,3.28);
  street([[-1363,927],[-570,927],[-286,927],[-214,906]],17,.22);
  street([[510,-628],[545,-618],[580,-592],[606,-548],[621,-483],[621,756],[604,835],[571,889],[510,922],[431,927],[216,926],[42,906]],14,.213);
  for(let k of [-1,1]){
   ribbon([[510,-601],[510,903]],k*7.2,.21,.253,0xede2c3);
   ribbon([[-568,-628],[490,-628]],k*6.8,.18,.256,0xedd8a3)
  }
  // Left-turn pockets, drop-offs and median refuges on Main Street.
  TC.pad(0,-467,15.5,288,.222,0x89944e);
  TC.pad(0,-253,14.5,103,.216,0x889547);
  for(let k of [-1,1]){
   TC.pad(35*k,-457,10.3,320,.237,0xd7ccb2);
   TC.pad(35*k,-244,10.3,69,.239,0xd7ccb2);
   for(let x of [9.4,27.2])TC.pad(x*k,-413,.24,387,.263,0xf6e3c0);
   for(let y=-603;y< -203;y+=24){
    if(Math.abs(y+374)<16)continue;
    TC.pad(13.1*k,y,.17,7,.261,0xdacfb3);
    TC.pad(22.8*k,y,.17,7,.261,0xdacfb3);
    TC.fixture(30.3*k,y,5.6,.222);
    tree(...at(31*k,y+6),.82)
   }
   for(let y of [-597,-391,-358,-204])for(let j=-5;j<=5;j++)TC.pad((18+1.68*j)*k,y,.73,4.3,.27,0xdcd5ba);
   for(let y of [-530,-467,-414,-327,-275])TC.bollard(33*k,y,.247);
   for(let j=0;j<6;j++){
    const y=-577+j*48;
    if(y>-400)break;
    TC.bed(5.4*k,y,2.07,22,18,.24);
    for(let u=0;u<4;u++)TC.bush(5.4*k,y+u*4-6,.78,.26,1)
   }
  }
  path(-326,-616,-326,-183,9);path(-337,-184,-337,152,9);
  path(-574,-4,-341,-4,8);
  path(-572,636,-221,636,9);
  path(-345,326,-345,635,8);
  const connections=[
   [[-479,-613],[-479,-589]],[[450,-622],[450,-530]],[[187,-489],[211,-489]],
   [[-326,-468],[-276,-468]],[[-479,-358],[-479,-315]],[[-467,-184],[-467,-119]],
   [[-478,5],[-478,40]],[[-216,411],[-188,411]]
  ];
  for(let [a,b] of connections)P(a,b,7.8,.245,asphalt);
  for(let [a,b] of [
   [[-570,-571],[-570,140]],[[-564,645],[-222,645]],
   [[-564,-360],[496,-360]],[[-564,-204],[496,-204]],[[-210,583],[371,583]],
   [[-211,895],[491,895]],[[318,-165],[353,-82]],[[353,-82],[353,103]],[[353,103],[310,167]]
  ])P(a,b,3.18,.174,0xc7b89b);

  // Double-loaded parking aisles. The long surface lots and the four
  // structured parking roofs use the same striping and inset car geometry.
  const paint=[0xb3bec6,0x425269,0xe7e7e3,0xd7dcdf,0x8c8179,0x993c30,0x8898a3,0x3e4651,0xb8bfc3];
  function lot(x,y,w,d,a=0,z=.196,density=.34){
   const L=atelier(...at(x,y),a),rows=Math.max(1,Math.floor(d/15.7)),n=Math.floor((w-11)/3.23),space=(w-11)/n;
   if(n<1)return;
   L.pad(0,0,w,d,z,0x58595a);
   for(let r=0;r<rows;r++){
    const v=(r-(rows-1)/2)*15.8;
    for(let k of [-1,1]){
     const b=v+5.05*k;
     for(let j=0;j<=n;j++){
      const u=(j-n*.5)*space;
      L.pad(u,b,.112,4.6,z+.037,0xdad5bc);
      if(j===n||rnd()>density)continue;
      const mid=u+space/2,body=paint[Math.floor(paint.length*rnd())];
      const roof=1.26+.46*rnd(),P=(s,t,h)=>L.p(mid+s,b+t,z+h);
      const car=(s,h)=>[P(-.933,s,h),P(.933,s,h)];
      const A=car(-2.23,.81),B=car(-.91,roof),C=car(.83,roof),D=car(2.19,.79);
      quad(...A,B[1],B[0],0x34424b);quad(...B,C[1],C[0],body);quad(...C,D[1],D[0],0x2f414d);
      connect([P(-.933,-2.23,.137),P(.933,-2.23,.137),P(.933,2.19,.137),P(-.933,2.19,.137)],[...A,D[1],D[0]],body);
      for(let j=0;j<2;j++)quad(A[j],B[j],C[j],D[j],0x475461)
     }
    }
   }
  }
  // Open concrete decks on a pier grid. The north and south curb cuts
  // connect to the same drive as the adjacent research wings.
  for(let k of [-1,1])for(let s of [-1,1]){
   const x=166*k,y=104*s,L=atelier(...at(x,y)),c=0xc3baa8;
   L.pad(0,0,108,87,.187,0xb0a797);
   for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++){
    if(Math.abs(i)!==5&&Math.abs(j)!==3&&i%2)continue;
    L.box(i*9.46,j*12.24,.58,.61,.17,10.48,c)
   }
   for(let z of [3.35,6.69,10.03]){
    L.box(0,0,96.8,74.6,z,.41,c,0x777a7a);
    for(let j of [-1,1]){
     L.box(j*48.31,0,.41,74.4,z+.4,.75,c);
     L.box(0,j*37.06,96.2,.35,z+.4,.75,c)
    }
   }
   for(let i of [-1,1]){
    L.box(i*44.23,i*33.14,7.49,7.56,.18,12.89,stone,0xb3bfc2);
    withFinish(14,()=>L.box(i*44.23,i*36.88,5.7,.33,.21,12.36,0x597b88));
    L.box(i*44.23,i*33.14,7.86,7.75,12.96,.42,c)
   }
   lot(x,y,95.46,62.85,0,10.46,.34);
   for(let i of [-1,1])for(let j of [-1,1])L.fixture(41*i,j*29,3.39,10.51);
   P([k*109,54*s],[k*267,54*s],8.7,.243,asphalt);
   P([k*113,53*s],[k*113,144*s],7.82,.244,asphalt);
   P([k*219,54*s],[k*219,146*s],7.8,.241,asphalt);
   P([k*218,146*s],[k*111,146*s],6.1,.25,asphalt);
   L.pad(0,-42*s,48,13,.243,asphalt)
  }

  // Short runs of façade let apartments turn a corner, leave a garden court
  // open or meet an angled street without spanning a parking or walking aisle.
  const cream=0xddd2bc,brick=0xaa7653,blue=0x5f7991,coal=0x464b54;
  function bar(x,y,w,d,f,a=0,skin=cream,cap=0xbec7ca,housing=false){
   const H=atelier(...at(x,y),a),h=1.24+f*(housing?3.32:4.18);
   H.box(0,0,w,d,.14,h,0x587789);
   H.box(0,0,w+.51,d+.51,.11,.47,0x887d6d);
   for(let i=1;i<=f;i++)H.box(0,0,w+.59,d+.62,(h-1.24)*i/f,.69,skin);
   H.box(0,0,w+.97,d+.99,h,.62,skin,cap);
   const n=Math.ceil(w/(housing?6.35:9.2));
   for(let k of [-1,1]){
    for(let i=0;i<=n;i++){
     const u=(i/n-.5)*(w-.81);
     H.box(u,k*d*.5,housing&&i%3===0?1.69:.59,.72,.25,h-.18,i%3?skin:0xb69978)
    }
    H.box(k*w*.5,0,.51,d+.47,h+.59,.41,skin);
    H.box(0,k*d*.5,w+.51,.45,h+.59,.41,skin);
    if(housing)H.box(k*w*.5,0,.46,d*.39,.14,h+.4,skin)
   }
   for(let i=0;i<Math.ceil(w/41);i++){
    const u=((i+.5)/Math.ceil(w/41)-.5)*w;
    H.box(u,0,3.78,2.03,h+.63,.79,0xa2a7a7,0xd3d4ca);
    H.pad(u,0,2.8,1.56,h+1.43,0x5b656b)
   }
   return H
  }
  function wingRun(x,y,u,v,d,f,c=cream,cap=0xbbb9b0,housing=false){
   return bar((x+u)/2,(y+v)/2,Math.hypot(u-x,v-y),d,f,Math.atan2(v-y,u-x),c,cap,housing)
  }
  function residence(x,y,w,d,f,open,c=cream){
   const H=atelier(...at(x,y)),side=16.4;
   H.pad(0,0,w+8,d+8,.114,0xb8ad95);
   H.pad(0,0,w-10,d-10,.126,0x87934f);
   for(let k of [-1,1]){
    bar(x,y+k*(d-side)*.5,w,side,f,0,c,0xaeb4b2,true);
    if(k!==open)bar(x+k*(w-side)*.5,y,d-side*2-.83,side,f,pi/2,c,0xb4b6b1,true)
   }
   for(let k of [-1,1]){
    H.pad(k*(w/2-20),0,2.56,d-28,.17,walkway);
    H.pad(0,k*(d/2-20),w-41,2.85,.17,walkway);
    for(let j=-1;j<=1;j++)tree(...H.xy(k*(w/2-23),j*(d/2-24)),.64+.29*rnd())
   }
  }
  // Two trapezoidal academy research wings are set behind the north forecourt.
  for(let k of [-1,1]){
   wingRun(k*59,-178,k*71,-93,19,5,0xb5aaa0,0xa5b0b4);
   P([k*46,-163],[k*55,-92],4.1,.254,walkway);
   P([k*19,-165],[k*75,-109],8.2,.245,asphalt);
   P([k*79,-89],[k*24,-59],7,.241,asphalt);
   P([k*111,-53],[k*50,-73],6,.227,asphalt);
   row(45*k,-158,54*k,-99,5,.78);
   TC.pad(k*12.8,-99,14.3,105,.261,0xc7baa1);
   for(let j=0;j<7;j++){
    TC.bed(k*23.3,-125+j*11,4.19,8.36,19,.267);
    TC.fixture(k*19,-125+j*11,4.35,.257)
   }
   const A=atelier(...at(k*61,-104),pi);
   A.box(0,0,20,8,4.37,.61,cream);A.doors(0,3,4,.27)
  }
  // Tree-lined plaza between Main Street and the academy atrium.
  TC.pad(0,-50,62,29,.242,0xc8b396);
  disk(...at(0,-73),19.7,19.7,.256,0,walkway);
  disk(...at(0,-73),8,8,.282,.36,stone,0,0x819153);
  arc(...at(0,-73),6.52,.43,.709,0,cream);
  tree(...at(0,-73),1.02);
  for(let j=0;j<15;j++)TC.bush(5.1*cos(tau*j/15),-73+5.1*sin(tau*j/15),.72,.66,j%3);
  for(let k of [-1,1]){
   const B=atelier(...at(k*13,-33),pi);
   B.box(0,1,22,6.8,5.4,.55,cream);
   B.box(0,4.31,20,.11,5.34,.12,0xf7d185);
   B.doors(0,0,6,.28);
   for(let j of [-1,1])B.box(j*8,3.54,.34,.38,.24,5.25,0x957d57)
  }

  // Senior housing, multifamily courtyards and Main Street mixed use.
  residence(-436,-493,123,188,3,-1,cream);
  lot(-440,-493,144,64,pi/2,.168,.33);
  P([-575,-407],[-496,-407],9,.213,asphalt);
  P([-492,-404],[-492,-578],9,.213,asphalt);
  for(let k of [-1,1]){
   const x=-467+86*k;
   bar(x,-278,136,26,4,pi/2,0xad795c,0x9b9b91,true);
   bar(-467+52*k,-219,42,18,4,0,0xbb9067,0x9b9b91,true)
  }
  lot(-467,-289,130,102,0,.204,.45);
  P([-467,-237],[-467,-195],6,.217,asphalt);
  for(let k of [-1,1]){
   const x=-467+91*k;
   bar(x,-94,121,20,4,pi/2,cream,0xdfdaca,true);
   bar(-467+55*k,-145,51,19,4,0,cream,0xdfdaca,true);
   bar(-467+55*k,-43,51,19,4,0,cream,0xdfdaca,true);
   bar(-467+91*k,68,99,20,4,pi/2,cream,0xd8cfbd,true);
   bar(-467+55*k,28,51,18,4,0,cream,0xd8cfbd,true);
   wingRun(-467+81*k,109,-467+25*k,96,18,4,cream,0xd8cfbd,true)
  }
  lot(-467,-94,149,73,0,.207,.41);
  lot(-467,66,145,47,0,.206,.38);
  for(let y of [-139,-47,24,97])row(-483,y,-448,y,3,.75);
  P([-480,-361],[-480,-335],9,.228,asphalt);
  P([-465,-183],[-465,-115],9,.228,asphalt);
  P([-467,-65],[-467,39],9,.233,asphalt);
  row(-315,-561,-315,-233,23,.82);
  residence(-250,-490,94,183,2,-1,cream);
  lot(-256,-490,131,38,pi/2,.154,.33);
  for(let k of [-1,1]){
   const x=k*112;
   residence(x,-493,130,190,2,0,0xb99875);
   lot(x,-492,76,138,0,.182,.34);
   bar(k*44,-490,182,16,3,pi/2,0xb49475,0x697e94);
   for(let i=-4;i<=4;i++){
    const v=-490+i*18.3;
    const A=atelier(...at(36.7*k,v),k*pi/2);
    A.doors(0,0,2,.24,3.1);A.box(0,1.22,15.8,2.63,3.73,.18,0x6a5441);
    A.box(0,2.57,12,.08,3.62,.104,0xf7d185);
    A.bush(-6.5,2.22,.71,.236,i%2===0?1:2)
   }
   P([k*187,-601],[k*187,-379],9,.212,asphalt);
   row(k*195,-583,k*195,-407,12,.72)
  }
  // Detached walk-up blocks around the northeast apartment courts.
  for(let [u,v,w] of [[245,-576,64],[327,-576,63],[408,-576,61],[246,-509,64],[401,-503,101],[249,-433,69],[339,-434,61]])bar(u,v,w,18,3,0,cream,0xe2e0d7,true);
  bar(469,-537,99,18,3,pi/2,cream,0xe1ded5,true);
  bar(345,-462,37,17,3,pi/2,cream,0xdddbcf,true);
  bar(217,-475,39,17,3,pi/2,cream,0xdddbcf,true);
  lot(334,-545,222,33,0,.197,.38);
  lot(283,-471,86,53,0,.197,.31);
  row(210,-604,472,-604,18,.78);row(384,-481,449,-481,7,.91);
  for(let i=0;i<16;i++)tree(...at(370+94*rnd(),-473+70*rnd()),.74+.51*rnd());
  // The street-front hotel steps back above a low conference podium. Its
  // angled portico, planting and paved forecourt face the academy.
  {
   const a=.21,x=-144,y=-241,H=atelier(...at(x,y),a);
   TC.pad(-131,-269,188,143,.135,0x90894f);
   TC.pad(-149,-241,151,79,.172,0xc9bca1);
   lot(-141,-323,143,77,0,.191,.46);
   H.box(-10,-3,119,39,.179,6.38,0x867059,0xbfb8aa);
   H.box(-12,-5,113,34,6.5,.55,cream,0x8c9096);
   withFinish(14,()=>H.box(1,3,104,23,6.97,20.71,0x526a80));
   for(let z of [7.5,10.98,14.46,17.94,21.42,24.9,27.7])H.box(1,3,104.96,24,z,.43,0xc4ae8e);
   H.box(1,3,106,24.8,28.21,.69,coal,0xa5abad);
   H.box(-19,0,18,8,28.91,2.56,0x737b7d,0xaeb5bb);
   for(let k of [-1,1]){
    H.box(1+k*40,3,8.5,24.9,6.92,21.06,0x8f6548);
    for(let i=-13;i<=13;i++)H.box(1+i*3.88,3+11.44*k,.18,.56,7,20.7,0x59483c);
    H.box(1+k*15.2,23.4,.36,.39,.15,5.2,coal);
    for(let i=0;i<6;i++)H.bush(1+k*(19+i),23.9,.56,.184,i%3);
    H.fixture(1+k*19,25,3.4,.18)
   }
   H.box(1,16,42,3,.23,5.31,glass);
   H.box(1,20,35,10,5.32,.46,0x7a543b,cream);
   H.box(1,25.1,33,.16,5.17,.11,0xf7d185);H.doors(1,17.6,8,.195);
   H.box(1,16.19,18,.74,6.07,1.29,coal);
   signage('HOTEL',...H.p(1,16.59,6.71),7.97,.95,a,white);
   P([-224,-359],[-224,-222],10,.228,asphalt);P([-224,-224],[-161,-206],9,.228,asphalt);
   P([-209,-285],[-208,-217],7,.227,asphalt);
   P([-81,-297],[-58,-297],8,.228,asphalt);
   TC.pad(-56,-284,35,111,.146,0x80924d);
   row(-59,-331,-59,-231,8,.78)
  }
  for(let k of [-1,1]){
   const x=k>0?287:-267,H=atelier(...at(x,-280));
   TC.pad(x,-281,84,164,.162,0xafa690);
   H.box(0,0,56,136,.171,7.81,0xbd9970,0xc6c0b4);
   for(let s of [-1,1]){
    H.box(s*27.78,0,1.59,131,.44,4.74,0x56758a);
    H.box(s*29.31,0,3.6,130,5.04,.47,0x707178);
    H.box(s*27.9,0,1.01,136,7.99,.55,cream);
    H.box(0,s*67.9,56,.89,7.99,.53,cream);
    for(let i=-6;i<=6;i++)H.box(s*28.52,i*10.68,1.02,.94,.14,5.19,cream)
   }
   for(let i=-2;i<=2;i++){
    H.box(-8,i*24,10.3,6.82,8.01,.9,0x8d8f8a,stone);
    H.pad(-8,i*24,8.8,4.3,8.93,0x656d72)
   }
   for(let i=-3;i<=3;i++){
    const S=atelier(...at(x-k*28.9,-280+18.11*i),k*pi/2);
    S.doors(0,0,3,.181);S.fixture(7.4,5.2,3.83,.18)
   }
   row(x-k*36,-346,x-k*36,-218,10,.84)
  }
  lot(143,-279,182,144,0,.194,.45);
  for(let x of [47,241])P([x,-352],[x,-201],10,.219,asphalt);
  for(let y of [-354,-203])P([42,y],[244,y],8,.218,asphalt);
  row(39,-346,39,-221,12,.69);

  // The two office parks west of the curved entrance street use L-shaped
  // bars around surface lots. The southern court opens onto the greenway.
  function office(x,y,u,v,depth=21,skin=0xccc5b6){
   const w=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);
   const H=wingRun(x,y,u,v,depth,2,skin,0xb6b8b4);
   for(let k of [-1,1]){
    H.pad(0,k*(depth/2+1.8),w+5,4.87,.151,walkway);
    const n=Math.max(1,Math.floor(w/42));
    for(let i=0;i<n;i++){
     const offset=((i+.5)/n-.5)*w;
     const R=atelier(...H.xy(offset,k*(depth/2+.37)),a+(k===1?0:pi));
     R.box(0,0,5.28,.4,.17,3.67,0x425c70);
     for(let j of [-1,0,1])R.box(j*1.91,.25,.1,.13,.17,3.66,coal);
     R.box(0,1.23,6.76,2.83,3.79,.26,0x8c7151);
     R.box(0,2.58,5.79,.07,3.72,.11,0xf7d185)
    }
   }
  }
  TC.pad(-470,264,213,178,.107,0x9e9f60);
  TC.pad(-469,503,208,224,.108,0x7e8f4c);
  lot(-470,246,131,124,pi/2,.192,.42);
  lot(-469,508,141,134,0,.194,.49);
  for(let [x,y,u,v,d] of [
   [-553,231,-553,350,21],[-542,340,-493,340,21],[-455,305,-380,305,21],
   [-391,294,-391,214,21],[-444,314,-444,327,22],[-529,410,-557,410,22],
   [-555,422,-555,486,21],[-555,511,-555,588,21],[-567,600,-489,600,21],
   [-449,410,-376,410,21],[-386,422,-386,486,21]
  ])office(x,y,u,v,d);
  for(let [a,b] of [
   [[-546,180],[-546,216]],[[-546,205],[-524,205]],[[-544,226],[-544,316]],
   [[-544,316],[-476,316]],[[-478,384],[-478,303]],[[-476,389],[-476,441]],
   [[-573,498],[-530,498]],[[-548,498],[-548,503]],[[-440,633],[-440,571]],
   [[-440,594],[-539,594]],[[-410,552],[-348,552]]
  ])P(a,b,6.8,.219,asphalt);
  row(-536,178,-387,178,11,.91);
  row(-420,326,-374,326,4,.82);
  row(-538,425,-407,425,9,.78);
  row(-534,581,-410,581,9,.78);
  row(-363,421,-363,602,14,1.04);
  // The long classroom wings border tapering parking aisles. Shorten each
  // row to leave a continuous landscaped walk on the diagonal frontage.
  for(let k of [-1,1]){
   const a=[k*108,217],b=[k*207,531];
   P(a,b,8.1,.201,asphalt);
   P([k*101,218],[k*200,532],3.18,.218,walkway);
   for(let j=0;j<14;j++){
    const y=227+j*22.61,x=k*(103+.319*(y-218));
    TC.fixture(x,y,5.7,.197);
    if(j%2===1)TC.bush(x+k*1.23,y+2.1,.97,.18,1)
   }
  }
  office(-206,260,-121,217,18);
  office(-201,266,-172,322,18);
  P([-218,279],[-163,249],8,.219,asphalt);
  P([-204,291],[-204,532],9.6,.217,asphalt);
  P([-210,531],[-186,531],8.4,.216,asphalt);
  for(let j=0;j<4;j++){
   const x=144.3+j*15.84,y0=j===0?249:j===1?263:327, y1=219+(x-116)*3.14;
   if(y1>y0+16)lot(-x,(y0+y1)/2,y1-y0,15.81,pi/2,.191,.45)
  }
  
  P([-182,340],[-170,333],8.3,.203,asphalt);
  // Buffered office and research frontage along Picadilly Road.
  TC.pad(254,368,181,342,.099,0x74854a);
  office(114,215,323,215,20);
  office(337,207,337,286,21);
  office(337,291,337,398,21);
  office(337,403,337,529,21);
  office(251,526,325,526,21);
  for(let j=0;j<13;j++){
   const x=125+j*15.78,y0=237,y1=Math.min(505,214+(x-116)*3.11);
   if(y1>y0+15)lot(x,(y0+y1)/2,y1-y0,15.8,pi/2,.197,.47)
  }
  P([114,231],[323,231],9.7,.212,asphalt);
  P([322,229],[322,513],6.3,.212,asphalt);
  P([207,511],[324,511],8.4,.212,asphalt);
  P([224,511],[224,563],9.8,.219,asphalt);
  P([345,343],[359,343],5,.159,walkway);
  row(356,203,356,535,25,.97);
  row(128,201,327,201,14,.72);
  for(let x of [149,197,244,291]){
   for(let v of [228,Math.min(516,217+(x-116)*3.1)]){
    TC.fixture(x,v,7.6,.21);
    tree(...at(x+2.4,v),.55)
   }
  }
  // Three independent industrial halls face East 96th. Their separate
  // front office strips, loading areas and plant rooms appear in both
  // aerial plates. Bay spacing and roof details are inferred.
  path(1,573,1,900,12);
  path(172,575,172,902,9);
  path(344,577,344,899,9);
  function industrial(x,y,w,d,index){
   const I=atelier(...at(x,y));
   const eave=12.14,edge=0xabb3b8,concrete=0xd7d6d0;
   I.pad(0,0,w+32,d+52,.122,0xadab9f);
   I.pad(0,0,w+23,d+37,.155,0x626362);
   I.box(0,0,w,d,.17,eave,concrete,0xe0dfd8);
   I.box(0,0,w+.65,d+.68,eave,.69,edge,0xe5e4dd);
   const bays=Math.round(w/7.5),n=17;
   for(let k of [-1,1]){
    I.box(k*w/2,0,.61,d+.25,eave+.68,.43,edge);
    I.box(0,k*d/2,w-.65,.62,eave+.68,.42,edge);
    I.box(k*w*.5,0,.55,d,1.02,1.17,0x8c8e8a);
    I.box(0,k*d*.5,w,.54,1.02,1.17,0x8c8e8a);
    for(let i=0;i<n;i++){
     const u=((i+.5)/n-.5)*d;
     I.box(k*w/2,u,.41,.47,.19,eave,edge);
     if(i%3===1)I.box(k*(w/2+.23),u-.21,.16,6.36,8.67,1.47,glass);
     if(k>0&&i%2===1)I.pad(w/2+4.45,u,7.66,.17,.21,0xeaebd4)
    }
    for(let i=0;i<bays;i++){
     const u=((i+.5)/bays-.5)*w;
     I.box(u,k*d/2,.46,.42,.26,eave-.41,edge);
     if(i%4===1||i%4===2){
      I.box(u,k*(d/2+.23),4.68,.38,.17,4.85,coal);
      I.box(u,k*(d/2+.43),3.87,.15,.29,4.41,0xa3aaa9);
      I.box(u,k*(d/2+.92),5.11,2.03,4.94,.22,edge);
      for(let side of [-1,1])I.box(u+side*2.48,k*(d/2+.92),.16,.16,.17,1.16,0xc4a244)
     }else I.box(u,k*(d/2+.21),5.61,.24,1.62,3.11,glass)
    }
   }
   for(let i=-8;i<=8;i++)I.pad(i*w/18,0,.125,d-.44,eave+.704,0xc5c7c7);
   for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){
    const u=i*w*.297+(index===0?4.1:0),v=j*d*.181;
    I.box(u,v,3.18,5.77,eave+.707,.83,0x9da4a6,concrete);
    I.pad(u,v,2.15,3.84,eave+1.549,0x757f82)
   }
   for(let k of [-1,1]){
    const u=k*(w*.5+7.3);
    I.pad(u,0,8.73,d+13,.185,asphalt);
    for(let j=-3;j<=3;j++)I.pad(u,j*d/7,.16,10,.211,0xddd7cb)
   }
   for(let k of [-1,1]){
    const v=k*(d*.5+11);
    I.pad(0,v,w+25,10,.183,asphalt);
    for(let j=-4;j<=4;j++)I.pad(j*w/9,v,6,.15,.205,0xdcd6bd)
   }
   const front=atelier(...at(x,599));
   front.pad(0,0,w+14,35,.193,walkway);
   front.box(0,0,w,28,.22,8.5,0xc0c2c3,concrete);
   front.box(0,0,w+.62,28.69,8.69,.56,edge,0xd2d4d3);
   for(let k of [-1,1]){
    front.box(0,k*14,w,.58,.22,.53,0x898a88);
    for(let i=-6;i<=6;i++){
     const u=i*w/13;
     if((i+6)%3===0)front.box(u,k*14,6.16,.68,.55,5.28,0x526875);
     else front.box(u,k*14,3.68,.45,1.21,3.56,0x9aa3a8);
     front.box(u+w/26,k*14,.85,.68,.17,8.63,0xd6d4cb);
     if(i%2===0)tree(...at(x+u,599+18*k),.65+.13*rnd())
    }
   }
   for(let i=-2;i<=2;i++){
    front.box(i*21,2,4.66,2.11,9.28,.81,0xb7b8af,white);
    front.pad(i*21,2,3.12,1.21,10.1,0x697478)
   }
   lot(x,635,w+9,32,0,.199,.42);
   lot(x,887,w+8,16,0,.202,.32);
   for(let k of [-1,1]){
    P([x+k*(w*.5+8),575],[x+k*(w*.5+8),658],8.4,.213,asphalt);
    for(let v of [622,650,882])TC.fixture(x+k*(w*.5+1),v,6.86,.209)
   }
  }
  industrial(-103,763,123,202,0);
  industrial(95,763,111,202,1);
  industrial(257,763,117,202,2);
  for(let x of [-193,-26,22,181,335])row(x,617,x,879,19,.93);
  row(-191,896,329,896,39,.72);

  // Crisscross paths in the planted drainage corridor, with one diagonal
  // pair in each parcel and a larger wooded basin south of the offices.
  const swaleColor=0x718044,gravel=0xd4c5a2;
  function greenway(x0,y0,x1,y1,spacing,n,west=false){
   const mid=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0,d=y1-y0;
   TC.pad(mid,cy,w,d,.105,west?0x748748:0x858f50);
   const margin=west?9:7;
   const corners=[[x0+margin,y0+6],[x1-margin,y0+6],[x1-margin,y1-6],[x0+margin,y1-6]];
   const veins=Array.from({length:25},(_,j)=>{
    const t=j/24;
    return [mid+w*(.135*sin(t*7+cy*.01)+.061*cos(t*13.5)) ,y0+3+(d-6)*t]
   });
   ribbon(veins,0,w*.334,.121,swaleColor);
   ribbon(veins,0,w*.204,.123,west?0x668446:0x64723e);
   ribbon(veins,1.3,w*.083,.126,0x999458);
   for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4];
    P(a,b,2.43,.175,gravel);
    if(i<2)P(a,corners[i+2],3.24,.212+i*.003,gravel);
    const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const num=Math.ceil(length/spacing);
    for(let j=0;j<num;j++){
     const t=(j+.5)/num,x=a[0]*(1-t)+b[0]*t,y=a[1]*(1-t)+b[1]*t;
     if(i===0||i===2)tree(...at(x,y+(i===0?1:-1)*(3+5*rnd())),.78+.38*rnd());
     if(j%3===1)TC.fixture(x+(i===1?-2.25:2.25),y+(i===0?2.15:-2.15),3.74,.195)
    }
   }
   const [x,y]=corners[0],dx=w-margin*2,dy=d-12,step=Math.hypot(dx,dy);
   const clear=(u,v)=>{
    const tx=(u-x)/dx,ty=(v-y)/dy;
    return Math.min(Math.abs(tx-ty),Math.abs(tx+ty-1))*dx*dy/step
   };
   for(let j=0;j<n;j++){
    const u=x+3.79+(dx-7.58)*rnd(),v=y+3.79+(dy-7.58)*rnd();
    if(clear(u,v)<4.4)continue;
    const s=.57+rnd()*.77;
    if(j%4===1)disk(...at(u,v),6.07*s,4.52*s,.13+.01*rnd(),0,0x8b8c4b,rnd()*pi,j%3?0x748142:0x90924d,7);
    if(j%4!==0)tree(...at(u,v),s);
    for(let k=0;k<4;k++){
     const a=tau*rnd(),r=1.3+rnd()*2.55;
     TC.bush(u+r*cos(a),v+r*sin(a),.54+.87*rnd(),.15,(j+k)%3)
    }
   }
   // Circular gravel landings and paired benches at path crossings.
   disk(...at(mid,cy),6.49,6.49,.22,0,0xb3986e,0,0xb3986e,28);
   disk(...at(mid,cy),5.91,5.91,.225,0,walkway,0,walkway,28);
   for(let k of [-1,1]){
    const S=atelier(...at(mid+4.81*k,cy),pi*k/2);
    S.seat(0,0,.238,2.67);S.fixture(2.32,.26,3.85,.24);
    S.bed(0,-1.4,4.48,1.73,16,.218);
    S.stone(-1.48,-1.48,.223,.91);S.stone(-.95,-1.04,.223,.68)
   }
  }
  greenway(335,-360,491,-205,13,116);
  greenway(367,-173,490,178,18,208);
  greenway(364,198,491,539,16,213);
  greenway(359,581,493,890,15,348);
  greenway(-335,363,-236,618,13,194,true);
  for(let [a,b] of [
   [[-326,369],[-335,323]],[[-245,369],[-239,331]],[[-326,612],[-328,637]],[[-245,612],[-241,636]],
   [[-354,145],[-341,198]],[[-341,198],[-312,285]],[[-312,285],[-325,372]],
   [[-255,266],[-216,291]],[[-219,401],[-204,401]],[[344,565],[366,587]],
   [[484,533],[486,587]],[[371,533],[366,587]],[[375,204],[374,172]],[[484,204],[483,172]],
   [[483,-167],[484,-211]],[[374,-167],[342,-211]],[[335,-366],[354,-427]],
   [[371,533],[344,536]],[[374,172],[270,177]],[[482,-167],[507,-168]]
  ])P(a,b,3,.192,gravel);
  for(let [a,b,width,count] of [
   [[-362,196],[-302,279],33,74],[[-367,315],[-305,285],19,26],
   [[-555,619],[-356,613],12,49],[[-474,598],[-373,570],16,39],
   [[-549,-600],[-524,-416],36,65],[[467,-457],[474,-394],21,28],
   [[-206,538],[-163,537],9,18],[[259,539],[342,541],9,17]
  ]){
   for(let j=0;j<count;j++){
    const t=rnd(),x=a[0]*(1-t)+b[0]*t+(rnd()-.5)*width,y=a[1]*(1-t)+b[1]*t+(rnd()-.5)*width;
    tree(...at(x,y),.71+.66*rnd());
    TC.bush(x+1.11,y+.75,.77+.93*rnd(),.16,j%4)
   }
  }
  // Great Lawn, pavilion terrace and its two tall flagpoles.
  for(let k of [-1,1]){
   TC.banner(53*k,402,26,k>0?'NASA':'US',7.8);
   disk(...at(k*53,402),3.21,3.21,.216,.11,0xbca98f,0,walkway,18);
   P([k*53,402],[k*50,435],2.28,.226,walkway);
   P([0,224],[k*42,224],3.82,.268,walkway);
   P([0,390],[k*141,510],2.23,.274,walkway);
   P([k*89,498],[k*89,542],3.64,.239,walkway);
   P([k*83,539],[k*112,539],4.7,.179,gravel);
   P([k*74,476],[k*137,506],2.32,.192,gravel);
   P([k*117,516],[k*184,540],4.38,.234,gravel);
   for(let j=0;j<14;j++){
    const v=238+j*19.5,u=k*(33+(v-213)*.32);
    TC.bush(u+1.9*k,v,.64+.58*rnd(),.21,j%3);
    TC.bush(u+1.31*k,v+1.16,.48+.58*rnd(),.2,j%2);
    if(j%2===0)tree(...at(u,v),.78+.38*rnd());
    if(j%3===1){
     const H=atelier(...at(u-2.83*k,v),k*pi*.394);
     H.pad(0,.4,4.76,2.77,.189,walkway);
     H.seat(0,0,.195,3.21);
     H.fixture(-1.97,.24,3.8,.185)
    }
   }
   for(let i=0;i<9;i++){
    const u=14+i*11.56;
    const S=atelier(...at(k*u,419+.735*u),k*.635);
    S.bed(0,0,9.87,3.3,21,.179);
    S.fixture(3,-2.34,3.17,.183)
   }
   for(let i=0;i<9;i++){
    const u=k*(34.1+i*11.1);
    tree(...at(u,550),.79+.29*rnd());
    TC.bush(u+1.13,551,1.1,.204,i%3)
   }
  }
  // Sidewalks link the separated research blocks to the two-sided
  // entrance forecourt and garages. The greenway continues behind them.
  for(let k of [-1,1]){
   for(let j of [-1,1]){
    P([k*278,68*j],[k*225,66*j],3.7,.227,gravel);
    P([k*241,j*67],[k*241,j*47],4.4,.221,gravel);
    P([k*227,j*177],[k*199,j*146],3.46,.227,gravel);
    P([k*105,j*170],[k*105,j*106],3.09,.224,gravel);
    row(k*130,j*14,k*246,j*14,10,.73);
    row(k*129,j*47,k*246,j*47,9,.71);
    row(k*224,j*79,k*224,j*145,5,.64);
    row(k*103,j*114,k*103,j*155,3,.68);
    for(let n=0;n<21;n++){
     const a=-.469+n*.0465;
     const r=j>0?292:333;
     tree(...at(k*r*cos(a),r*sin(a)),.86+.45*rnd())
    }
   }
   if(k<0)row(k*89,202,k*232,202,11,.8);
   row(k*58,-611,k*165,-611,9,.91);
   row(k*60,-385,k*174,-385,10,.88);
   for(let j=0;j<5;j++)for(let s of [-1,1]){
    const u=k*165,v=j*17.7-138;
    TC.fixture(u+s*56,v,5.9,.23)
   }
  }

  // Main Street has planted refuge islands and retail frontages between
  // the two housing courts. Keep clear openings for the four crossings.
  for(let k of [-1,1]){
   const S=atelier(...at(k*35.87,-490),k*pi/2);
   for(let i=-4;i<=4;i++){
    const u=i*18.3;
    for(let j of [-1,1]){
     S.box(u+5.17*j,0,6.58,.19,.271,3.19,0x586f7c);
     for(let t of [-2.58,0,2.58])S.box(u+5.17*j+t,.106,.086,.095,.27,3.39,0x3f4546);
     S.box(u+5.17*j,.13,6.47,.29,.29,.43,0x9b8b79)
    }
    S.box(u,.27,17.57,.64,3.67,.42,i%2===0?0x90634d:0xa77e58)
   }
   TC.pad(k*34.46,-412.2,8.58,4.52,.251,0xd6c9b2);
   for(let i=0;i<9;i++){
    const v=-302+i*11.28;
    TC.bed(4.5*k,v,2.8,10.2,11,.247);
    TC.bush(4.41*k,v+.4,.97,.254,i%2);
    TC.bush(4.53*k,v-1.54,.68,.254,1);
    if(i%3===1)TC.fixture(5.73*k,v-3.58,4.71,.24)
   }
   for(let i=0;i<7;i++){
    const y=-342+i*20;
    TC.bed(30.9*k,y,2.22,9.61,11,.242);
    if(i%2===0)TC.bush(30.8*k,y-2.1,.9,.256,2)
   }
   const a=atelier(...at(42.34*k,-178.31),pi);
   a.box(0,0,4.72,.93,.17,1.24,0xbba889);
   a.box(0,.48,4.16,.08,.41,.78,0x2c434e);
   signage('ACADEMY',...a.p(0,.54,.796),2.95,.372,pi,white);
   for(let i=-2;i<=2;i++)a.bush(i*.78,.84,.32,.166,i%2===0?2:0)
  }
  for(let [u,v,a,c,large] of [
   [-23.8,-336,0,0x8f7d69],[-14.8,-293,0,0x334b63],[23,-225,pi,0xe3e1df],
   [15.2,-277,pi,0x983e2f],[22.7,-477,pi,0xdad6cc,1],[-20.63,-562,0,0x455159],
   [242,-318,pi,0x50667b],[180,564,-pi/2,0x444847],
   [344,791,pi,0xe0dfdc,1],[2,648,0,0x4d545d],[-223,435,0,0x394d5b],
   [-387,164,pi/2,0x864336],[-266,-375,-pi/2,0x444e55],[-578,-51,pi,0x90958f]
  ])motorcar(...at(u,v),.253,a,c,!!large);
  // Reflective clerestory, steel roof edges and a second set of outward
  // facing entrances on the heights above the triangular lawn.
  for(let k of [-1,1]){
   const t=k*.495,H=atelier(...at(k*43.25,469.42),t+pi);
   H.box(0,0,16.52,.56,.34,5.35,0x4b667d);
   H.box(0,2.21,18.3,4.86,4.96,.41,cream);
   H.doors(0,.31,5,.344);
   H.pad(0,5.83,21.45,10.37,.268,walkway);
   for(let j of [-1,1]){
    H.box(j*7.85,4,.35,.38,.25,4.81,0x8b6f55);
    H.bed(j*9.07,7.22,2.13,6.6,9,.27);
    H.fixture(j*7,9.48,4.2,.264)
   }
   P([k*43,463],[k*60,444],3.46,.245,gravel);
   for(let j=0;j<12;j++){
    const u=j*7.23;
    TC.box(k*(u+1.81),445.91+u*.54,.19,.79,.25,19.96-u*.087,0xb99e79)
   }
   for(let i=0;i<7;i++){
    const u=i*5+3,v=521.77-u*.2;
    TC.beam([u*k,v,6.72],[k*(u+5),v-1,13.29],.116,0x514640,5)
   }
  }

  // Check each trunk against the uppermost horizontal surface. This keeps
  // the staggered street planting off roofs, drives and water while retaining
  // trees on narrow planted medians and inside the courtyards.
  {
   const cells=new Map(),cell=x=>Math.floor(x/32);
   const height=new Float32Array(trees.length),blocked=new Set();
   trees.forEach(([x,y],j)=>{
    const key=cell(x)+4096*cell(y);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(j)
   });
   for(let i=0;i<positions.length;i+=9){
    const x=positions[i],y=positions[i+1],z=positions[i+2],
     a=positions[i+3]-x,b=positions[i+4]-y,c=positions[i+6]-x,d=positions[i+7]-y,
     area=a*d-b*c;
    if(Math.abs(area)<1)continue;
    const kind=surfaces[i/3],h=positions[i+5]-z,r=positions[i+8]-z;
    const right=cell(x+Math.max(0,a,c)),bottom=cell(y+Math.max(0,b,d));
    for(let u=cell(x+Math.min(0,a,c));u<=right;u++)for(let v=cell(y+Math.min(0,b,d));v<=bottom;v++){
     const ids=cells.get(u+4096*v);
     if(!ids)continue;
     for(const j of ids){
      const tx=trees[j][0]-x,ty=trees[j][1]-y,m=(tx*d-ty*c)/area,n=(ty*a-tx*b)/area;
      if(m<0||n<0||m+n>1)continue;
      const top=z+h*m+r*n;
      if(top<height[j])continue;
      height[j]=top;
      if(top>1.1||kind===4||kind===5)blocked.add(j);
      else blocked.delete(j)
     }
    }
   }
   for(let j=trees.length-1;j>=0;j--)if(blocked.has(j))trees.splice(j,1)
  }
 }else if(id==='oh'){
  const x0=-155, y0=-14;
  const P=(x,y)=>[x0+x,y0+y], at=(x,y,z)=>[x0+x,y0+y,z];
  const ash=0xcebfac, tile=0xe1d6c7, planting=0x718553, hedge=0x455f33, cinder=0x9c7358, frame=0xb49a76;
  const promenade=(x,y,X,Y,w,c=tile,z=.27)=>link(...P(x,y),...P(X,Y),w,c,z);
  const treesAlong=(x,y,X,Y,n,s=1)=>{
   for(let j=0;j<=n;j++)tree(...P(x+j*(X-x)/n,y+j*(Y-y)/n),s*(.79+.42*rnd()))
  };
  // The three drawings show a diagonal hall district above the gateway,
  // a fan of courtyards below it and a curved road along the nearer edge.
  // Dimensions beyond the two front elevations are estimated from the aerial.
  const pad=(x,y,w,d,c,z=.14,a=0)=>flat(...P(x,y),w,d,c,a,z);
  const roundPad=(x,y,r,z,c,n=16)=>disk(...P(x,y),r,r,z,0,c,0,c,n);
  const shape=(path,z,c,mat=2)=>{
   const points=path.map(([x,y])=>at(x,y,z));
   const faces=T.ShapeUtils.triangulateShape(path.map(([x,y])=>new T.Vector2(x,y)),[]);
   withFinish(mat,()=>{for(const [a,b,d] of faces)tri(points[a],points[b],points[d],c)})
  };
  const walk=(path,w=3,c=tile,z=.242)=>{
   for(let j=1;j<path.length;j++){
    promenade(...path[j-1],...path[j],w,c,z);
    if(j<path.length-1)roundPad(...path[j],w*.5,z+.002,c,10)
   }
  };
  const curve=(points,n=4)=>{
   const path=[];
   for(let i=0;i<points.length-1;i++)for(let j=0;j<n;j++){
    const q=j/n,m=q*q,r=m*q;
    path.push([0,1].map(k=>{
     const a=points[Math.max(0,i-1)][k],b=points[i][k],c=points[i+1][k],d=points[Math.min(points.length-1,i+2)][k];
     return .5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*m+(3*b-a-3*c+d)*r)
    }))
   }
   return path.concat([points.at(-1)])
  };
  function street(path,w=8,center=false,c=0x57585a){
   const points=curve(path,3);
   walk(points,w+3.35,0xc5b9a3,.234);
   walk(points,w+.6,0xe0d5be,.249);
   walk(points,w,c,.263);
   if(center)walk(points,.153,0xecc269,.272)
  }
  const wood=(x,y,u,v,n,w=30,s=1.18)=>plant(...P(x,y),...P(u,v),n,w,s);
  const sidewalkLight=(x,y,h=5)=>{
   const tip=at(x,y,h);
   withFinish(9,()=>slab(...P(x,y),.13,.13,.19,h-.13,0x473e3c));
   slab(...tip.slice(0,2),h<2?.19:1.23,h<2?.18:.53,h,.232,0xffc060);
   lampPool(...P(x,y),h*1.13,.8)
  };
  shape([[-661,-189],[-511,-204],[-326,-169],[-169,-147],[-6,-181],[332,-132],[458,63],[372,278],[247,450],[136,475],[91,656],[-24,585],[-257,544],[-428,423],[-509,309],[-489,213],[-652,147]],.091,0x687f4b);
  shape([[-693,-538],[-661,-786],[99,-784],[362,-554],[432,-262],[335,-79],[159,28],[-184,-34],[-697,-189]],.084,0x5c7946);
  pad(5,201,371,363,0x71824a,.119);
  // The gate sits on an oval paved terrace. Four walks cut its clipped lawn.
  disk(...P(0,7),141,65,.159,0,planting,0,planting,64);
  for(let k of [-1,1]){
   walk([[0,5],[k*91,48],[k*136,48]],6.7,0xf2ecde,.266);
   walk([[k*6,49],[k*57,16],[k*103,-6]],4.8,0xe8e3d2,.269);
   walk([[k*119,8],[k*104,32],[k*101,48],[k*108,73]],3.23);
   walk([[k*18,1],[k*56,-29],[k*112,-53],[k*174,-56]],5.2);
   walk([[k*104,48],[k*127,19],[k*136,-3]],3.61);
   for(let i=0;i<8;i++){
    const x=k*(11.4+10*i);
    sidewalkLight(x,49.7,1.14)
   }
  }
  walk([[-208,49],[238,49]],5.41,0xe9ddcc,.264);
  walk([[0,-9],[0,-83],[-72,-169],[-165,-268]],8.81,ash,.269);
  walk([[0,-9],[0,-83]],5.11,0xaa9c85,.281);
  for(let i=0;i<8;i++)for(let k of [-1,1])sidewalkLight(k*4.5,-18-8.9*i,1.02);
  const courtKit=atelier(x0,y0);
  promenade(0,0,0,80,11,0xb3ae9e,.37);
  withFinish(16,()=>promenade(0,0,0,79,9.4,0x877a70,.38));
  for(let x=-4.5;x<=4.51;x+=.9)promenade(x,3,x,79,.024,0x50473e,.392);
  for(let i=0;i<63;i++)flat(...P(0,4+i*1.19),9.4,.019,0x51483e,0,.396);
  for(let k of [-1,1]){
   for(let i=0;i<11;i++){
    const v=13+i*5.68;
    courtKit.box(k*15,v,18,3.87,.12,.23,0x474332);
    for(let j=0;j<24;j++)courtKit.bush(k*(6.25+j*.748),v,.78,.26,3);
    for(let j=0;j<16;j++)courtKit.bush(k*(6.76+j*1.08),v-1.21,.49,.32,j%3?0:2);
    courtKit.fixture(k*5.37,v,1.08,.38);
    courtKit.box(k*5.37,v+.081,.084,.023,.77,.54,0xffc060)
   }
   for(let j=0;j<11;j++)lampPool(...P(5.37*k,13+j*5.68),3.61,.92);
   for(let j=0;j<7;j++)lampPool(...P(k*(9.43+3.5*j),7.31),3.95,.94);
   courtKit.box(k*5.68,41,.27,63,.16,.29,0xbbac94);
   courtKit.box(k*5.551,41,.049,63,.38,.064,0xffc060);
   for(let j=0;j<12;j++){
    const x=k*(9+j*2.24),y=9.7-.021*j*j;
    for(let i=0;i<9;i++)courtKit.bush(x+rnd()*2-1,y+rnd()*1.92,.72+rnd()*.53,.24,i%4?0:1);
    if(j%2===0)disk(...P(x,y+1.4),.19,.19,.31,.15,0xf7d185)
   }

   for(let j=0;j<9;j++){
    const u=k*(37+j*5),v=12+j*.17;
    tree(...P(u,v),.72+.55*rnd());
    disk(...P(u,v+2),.21,.21,.16,.28,0xf7d185)
   }
   for(let j=0;j<8;j++)tree(...P(k*(10+.48*j),-11-j*6),.71+.46*rnd())
  }
  disk(...P(0,0),43,14,.33,0,tile);
  withFinish(16,()=>disk(...P(0,0),39,12,.349,0,0x968880));
  for(let k of [-1,1]){
   arc(...P(19.5*k,0),13,.24,.41,0,0xffc060,0,pi);
  }

  // Two lofted, flared blade sections spring from the sides of the portal.
  const profile=[[.28,23,63,12],[1.6,22,70,13.9],[3,22,75,15],[5.6,21,78,15.6],
    [6.3,21,77,15.7],[8,20,72,15.5],[11,18,64,15],[15,14,54,14],[18,11,48,13],
    [22,6,42,12],[26,5.1,37,11],[31,4.96,33,10.2],[37,4.81,29,9.7],
    [46,4.76,24.7,8.6],[55,4.62,21,7.5],[64,4.54,17.6,6.1],[70,4.49,14.6,5.2],
    [75,4.42,12,4.2],[78,4.37,9.6,3.1],[79.5,4.36,7.2,1.7],[80,4.33,4.59,.34]];
  const portal=(x,y,z)=>at(x*.412,y*.44,.36+z*.44);
  for(let k of [-1,1]){
   let prev;
   for(let m=0;m<profile.length;m++){
    let [z,inside,outside,d]=profile[m];
    const ring=Array.from({length:56},(_,i)=>{
     const t=i*tau/56,u=.5+.5*cos(t);
     return portal(k*(inside+u*(outside-inside)),d*sin(t)*(1.18-.38*u),z)
    });
    if(prev)for(let i=0;i<56;i++){
     let j=(i+1)%56;
     let shine=(i===12||i===43||i===21||i===34)?0xf2be7c:i===20||i===35?0x9babb6:m===4?0xf7d185:0xf0eeea;
     const tape=(q,t)=>q.map((v,l)=>v+t[l]);
     if(i===20||i===35){
      const off=[k*.07,i<28?.079:-.079,.06];
      const toward=(a,b)=>a.map((v,l)=>v+(b[l]-v)*.18+off[l]);
      quad(tape(prev[i],off),tape(ring[i],off),toward(ring[i],ring[j]),toward(prev[i],prev[j]),0xf7d185)
     }
     if(m%2===0&&m>4&&m<17){
      const off=[k*.067*cos(i*tau/56),.082*sin(i*tau/56),.033];
      const a=tape(ring[i],off),b=tape(ring[j],off);
      quad(a,b,[b[0],b[1],b[2]-.125],[a[0],a[1],a[2]-.125],0xc1c2c2)
     }
     withFinish(m===4?11:7,()=>quad(prev[i],prev[j],ring[j],ring[i],shine,.9+.12*cos(i*tau/56)));
     if(i%4===0){
      const off=[k*.024*cos(i*tau/56),.026*sin(i*tau/56),.01];
      const corner=(p,q)=>p.map((x,j)=>x+(q[j]-x)*.063+off[j]);
      quad(tape(prev[i],off),tape(ring[i],off),corner(ring[i],ring[j]),corner(prev[i],prev[j]),0xa2a49f)
     }
    }
    prev=ring
   }
   for(let i=0;i<56;i++)tri(portal(k*4.38,0,80),prev[i],prev[(i+1)%56],white)
  }
  for(let i=0;i<44;i++){
   const section=t=>{
    const x=24*sin(t),lo=1+16*cos(t),hi=lo+4.92+7.34*(sin(t)**2),r=4.3+5*sin(t)**2;
    return [portal(x,-r,lo),portal(x,r,lo),portal(x,r,hi),portal(x,-r,hi)]
   };
   const a=section(-pi/2+i*pi/44),b=section(-pi/2+(i+1)*pi/44);
   for(let j=0;j<4;j++)quad(a[j],b[j],b[(j+1)%4],a[(j+1)%4],j===0?0xf7c579:white,j===0?.68:.97)
  }
  // Recessed lights continue around the arch and beneath each flared toe.
  for(let k of [-1,1]){
   const plinth=atelier(...P(k*17.8,0));
   disk(...P(k*17.8,0),13.2,6.75,.36,.196,0xb9b7a5,0,0xb6afa0,77);
   disk(...P(k*17.8,0),12.8,6.56,.555,.104,0xf7d185,0,0xe3d7ae,77);
   for(let i=0;i<39;i++){
    const a=pi*i/39,b=pi*(i+1)/39;
    const p=(t,z)=>plinth.p(12.7*cos(t),6.37*sin(t),z+1.3*sin(t));
    quad(p(a,.82),p(b,.82),p(b,.95),p(a,.95),0xf7d185)
   }
   for(let j=0;j<12;j++){
    let t=.75+j*1.51;
    courtKit.box(k*3.91,-3.81+t*.44,.26,.19,.34,.16,0x9e8a6c);
    disk(...P(k*3.91,-3.81+t*.44),.114,.114,.5,.08,0xffc060,0,0xffc060,8)
   }
   const under=(t,r)=>portal(24*sin(t),k*(4.32+5*sin(t)**2),r+1+16*cos(t));
   for(let i=0;i<43;i++){
    const t=i*pi/43-pi/2,q=(i+1)*pi/43-pi/2;
    quad(under(t,.11),under(q,.11),under(q,.41),under(t,.41),0xffc060)
   }
   // Slim grass bands and warm concealed lighting between trimmed hedges.
   for(let j=0;j<4;j++){
    const u=k*(6.93+j*3.19);
    courtKit.box(u,42.79,1.87,58.1,.12,.416,0x3b5428);
    for(let i=0;i<34;i++){
     const y=14.78+i*1.69;
     courtKit.bush(u+.09*cos(i*3),y,.93,.23,3);
     if(i%4===0)disk(...P(u+k*1.14,y),.139,.139,.21,.26,0xffc060)
    }
   }
   for(let j=0;j<14;j++){
    const u=k*(31.85+j*3.71);
    tree(...P(u,5.8+1.42*sin(j)),.56+.53*rnd());
    disk(...P(u,8.47),.21,.21,.29,.21,0xf7d185)
   }
  }
  disk(...P(0,0),1.6,1.6,9.97,.43,0xaacfea);
  disk(...P(0,0),.71,.71,10.4,342,0x93d4fc,0,white,24);
  for(let j=0;j<8;j++)disk(...P(0,0),1.36-j*.12,1.36-j*.12,10.34+j*.105,.11,j>4?0x93d4fc:0x9baaba);
  for(let k of [-1,1]){
   // A bronze inlay and paver joints follow the edges of the central path.
   for(let j=0;j<4;j++){
    courtKit.box(k*(4.34+.08*j),42,.022,75,.384,.014,j===1?0xffc060:0x9a7140);
    for(let i=0;i<39;i++)courtKit.pad(k*4.96,4+i*2,.65,.016,.409,0x716150)
   }
   for(let i=0;i<29;i++){
    let v=15+i*1.69;
    courtKit.bush(k*6.34,v,.53+rnd()*.17,.36,3);
    if(i%3===2)courtKit.bush(k*6.18,v,.37,.36,2);
    if(i%5===0)disk(...P(k*6.04,v),.13,.13,.412,.12,0xf7d185,0,0xf7d185,8)
   }
   for(let j=0;j<6;j++){
    const u=k*(12+j*3.91);
    disk(...P(u,8),.25,.25,.34,.099,0xffc060,0,0xffc060,10);
    courtKit.bush(u,9,.72,.31,1)
   }
   // The rising light line is set slightly proud of the porcelain skin.
   for(let i of [11]){
    const point=([h,u,v,d],i)=>{
     const t=tau*i/56,f=.5+.5*cos(t);
     const p=portal(k*(u+f*(v-u)),d*sin(t)*(1.18-.38*f),h);
     return [p[0]+k*.038*cos(t),p[1]+.045*sin(t),p[2]+.045]
    };
    for(let j=1;j<profile.length-1;j++){
     const p=profile[j],q=profile[j+1];
     const a=point(p,i),b=point(q,i),c=point(q,i+.22),d=point(p,i+.22);
     quad(a,b,c,d,0xf7d185)
    }
   }
   for(let j=0;j<18;j++){
    const t=j*pi/18,w=(j+1)*pi/18;
    const rim=(t,s,z)=>at(k*19.74+s*cos(t),4.53*sin(t),z);
    quad(rim(t,11,.387),rim(w,11,.387),rim(w,11.21,.387),rim(t,11.21,.387),0xffc060)
   }
   // The two three-storey glazed pavilions flare out from the beacon.
   const facade=(u,v,h)=>at(k*(37.5+83*u),-24.7+36*u+8*sin(pi*u)+v,h);
   for(let j=0;j<32;j++){
    const t=j/32,g=(j+1)/32;
    for(let v of [0,-26]){
     const a=(h)=>facade(t,v,h),b=(h)=>facade(g,v,h);
     withFinish(14,()=>quad(a(.42),b(.42),b(18.6),a(18.6),0x708992));
     const [x,y]=a(0);
     slab(x,y,.182,.29,.26,18.77,0x594e3c);
     for(let z of [5.91,11.96,18.04]){
      quad(facade(t,v+.18,z),facade(g,v+.18,z),facade(g,v+.18,z+.48),facade(t,v+.18,z+.48),0xc0b6a2);
      quad(facade(t,v+.21,z),facade(g,v+.21,z),facade(g,v+.21,z+.091),facade(t,v+.21,z+.091),0xffc060)
     }
    }
    quad(facade(t,-26.55,18.94),facade(g,-26.55,18.94),facade(g,.45,18.94),facade(t,.45,18.94),0xced4d7);
    for(let side of [-26.55,.45]){
     quad(facade(t,side,18.33),facade(g,side,18.33),facade(g,side,18.95),facade(t,side,18.95),0xb3b4ae)
    }
    if(j%8===3){
     const x=k*(37.5+83*t),y=-24.7+36*t+8*sin(pi*t)+.17;
     const a=k*Math.atan((36+8*pi*cos(pi*t))/83);
     const portico=atelier(...P(x,y),a);
     portico.doors(0,0,3,.31,3.8);
     portico.box(0,1.3,8,3.43,4.03,.38,0xe7ddc2);
     portico.pad(0,3.15,7.93,7.2,.32,tile)
    }
   }
   for(let side of [0,1]){
    const p=(v,h)=>facade(side,v,h);
    withFinish(14,()=>quad(p(-26,.28),p(0,.28),p(0,18.91),p(-26,18.91),0x617480));
    for(let j=0;j<=12;j++)slab(...p(-26*j/12,0).slice(0,2),.31,.12,.18,18.81,0x77665c);
    for(let z of [5.89,11.99,18.01])slab(...p(-13,0).slice(0,2),.74,26.35,z,.57,0xd0c9b7)
   }
   courtKit.pad(k*81,-3,108,52,.201,0xc7bca8);
   for(let i=0;i<13;i++)tree(...P(k*(35+i*6.7),23+.71*sin(i)),.66+.35*rnd())
  }
  // Store the hall group in façade coordinates, then align the complete
  // structure, signs, lighting, paving and planting to the oblique axis.
  const hallStart=[positions.length,trees.length,gardens.length,signs.length,marks.length];
  // The early aerial sketch shows a long reflecting pool in front of a vaulted hall.
  const H=(u,v,z)=>at(-95+u,-263+v,z);
  flat(...P(-95,-260),258,167,ash,0,.172);
  const soffit=(u,v)=>{
   const x=Math.abs(u),y=Math.abs(v);
   const ridge=Math.max(0,1-x/.31);
   const front=6.71+9.74*(1-x)**1.38+24.68*ridge;
   const vault=8.7+36.9*Math.pow((1-x*x)*(1-v*v)*(.99+.56*v),.52)+3.13*ridge;
   const blend=Math.min(1,Math.max(0,(1-v)*3.35))**.86;
   const z=front+(vault-front)*blend;
   return H(113*u,70*v+14*Math.max(0,1-x/.31)*(v>0?v:0),z)
  };
  for(let i=0;i<60;i++)for(let j=0;j<34;j++){
   let u=i/30-1,v=j/17-1;
   let a=soffit(u,v),b=soffit((i+1)/30-1,v),c=soffit((i+1)/30-1,(j+1)/17-1),d=soffit(u,(j+1)/17-1);
   let col=i===29||i===30?0x7a9eb3:j%8===0?0xd5dadd:0xf4f6f7;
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
    withFinish(14,()=>quad(edge(p),edge(q),ground(q),ground(p),0x7d8e98));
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
  const entry=atelier(...P(-95,-263));
  for(let k of [-1,1]){
   for(let i=0;i<15;i++){
    const brace=t=>H(k*t*34,85.4-14*t,41.7*(1-t)+.18);
    let a=brace(i/15),b=brace((i+1)/15);
    for(let [delta,w,c] of [[0,1.4,white],[-.11,.11,0x93d4fc],[1.38,.24,0x273f59]]){
     const edge=(x,v)=>[x[0]+k*v,x[1],x[2]+v];
     quad(edge(a,delta),edge(b,delta),edge(b,delta+w),edge(a,delta+w),c)
    }
   }
   slab(...P(-95+35*k,-193),4,7,.12,3,stone);
   for(let n=0;n<3;n++){
     const u=k*(32+n*17.04),v=93;
     const plinth=P(-95+u,-263+v);
     disk(...plinth,2.89,2.89,.26,.38,0xa78d65);
     disk(...plinth,2.67,2.67,.64,.125,0xffc060);
     disk(...plinth,2.58,2.58,.765,.73,0x927646,0,0xb09064);
     // Cast bronze figures in pressure suits, on softly lit circular bases.
     const figure=atelier(...plinth,-k*.23);
     const suit=0x987149,shadow=0x66482e,shiny=0xc2955a;
     const part=(u,v,w,d,h,s,col,steps=18)=>disk(...figure.xy(u,v),w,d,h,s,col,-k*.23,col,steps);
     withFinish(12,()=>{
      for(let side of [-1,1]){
       const s=side*.674;
       part(s,.14,.42,.64,1.49,.42,shadow);
       part(s,.02,.417,.46,1.91,.31,shiny);
       figure.beam([s,0,2.19],[s*.83,.06,3.57],.387,suit,12);
       part(s*.86,.12,.434,.488,3.31,.31,shadow);
       figure.beam([s*.86,.09,3.58],[s*.73,0,5.11],.481,suit,14);
       figure.beam([side*1.07,0,6.73],[side*1.44,.12,5.74],.41,suit,14);
       part(side*1.44,.12,.378,.4,5.66,.21,shadow);
       figure.beam([side*1.44,.12,5.74],[side*1.52,.29,4.77],.328,shiny,12);
       part(side*1.51,.27,.291,.346,4.33,.52,suit)
      }
      part(0,0,1.01,.69,4.79,.59,suit);
      part(0,0,1.066,.7,5.27,.231,shadow);
      connect(oval(...plinth,.94,.58,5.49,-k*.23,20),oval(...plinth,1.23,.71,6.89,-k*.23,20),suit);
      dome(...plinth,1.28,.748,.53,suit,-k*.23,6.83,16,4);
      part(0,0,.698,.62,7.28,.21,shiny);
      part(0,0,.637,.671,7.48,.75,suit);
      dome(...plinth,.637,.67,.56,shiny,-k*.23,8.23,20,6);
      figure.box(0,.697,.78,.16,5.85,.86,shadow);
      figure.box(0,.806,.54,.099,6.24,.33,shiny);
      figure.box(0,-.71,1.82,.56,5.14,1.89,shadow)
     });
     withFinish(13,()=>part(0,.32,.558,.53,7.57,.69,0x625547));
     for(let j of [-1,1])entry.bush(u+j*3.42,v+.87,.94,.25,1)
   }
  }
  for(let k of [-1,1]){
   for(let j=0;j<7;j++){
    const x=k*(27+j*9.5);
    for(let l=0;l<11;l++)entry.bush(x+rnd()*5-2.5,90+rnd()*4,.55+rnd()*.59,.27,l%4?0:1);
    entry.fixture(x,95,.66,.21)
   }
   for(let j=1;j<=9;j++){
    let u=k*j*2.44,v=84-Math.abs(u)*14/35;
    entry.box(u,v+.39,.08,.19,.23,38-j*2.62,0x433c34);
    if(j%3===1)entry.doors(u,v+1.2,4,.23,3.37)
   }
   for(let j=0;j<8;j++)tree(...P(-95+k*(88+j*3),-164+j*5),1.22)
  }
  withFinish(15,()=>entry.box(0,83,40.6,2.9,9.9,5.17,0xece2d5));
  for(let k of [-1,1]){
   entry.box(0,84.53,.11+39, .062,k===1?14.84:10.04,.07,0xf7d185);
   for(let j=0;j<64;j++){
    const x=k*(.39+j*1.52),v=70+14*Math.max(0,1-Math.abs(x)/35.03);
    const z=soffit(x/113,1)[2];
    if(j%4===1)entry.box(x,v+.465,.071,.192,.23,z-1.52,0x60513c);
    if(j%8===1)entry.box(x,v+1.09,.17,.169,.27,4.46,0x917253)
   }
   for(let j=0;j<33;j++){
    const x=k*(31.4+j*1.51);
    entry.bush(x,95.8,.81,.25,j%4===0?1:3);
    if(j%3===1)disk(...P(-95+x,-166.4),.173,.173,.23,.21,0xffc060)
   }

  }
  for(let k of [-1,1])entry.box(k*19.85,83,.52,2.9,.22,10,0xd6bca3);
  signage('PRESIDENT DONALD J. TRUMP',...H(0,84.54,13.48),33,1.73,0,0x241611);
  signage('MULTI-PLANETARY HALL',...H(0,84.54,11.42),27.5,1.71,0,0x241611);
  flat(...P(-95,-133),197,88,ash,0,.205);
  withFinish(5,()=>flat(...P(-95,-132),178,65,0x476d82,0,.31));
  courtKit.box(-95,-164.3,178,.33,.246,.055,0xffc060);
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

  for(let k of [-1,1]){
   promenade(-222,-132+43*k,66,-132+43*k,10);
   if(k===1)treesAlong(-207,-132+51*k,-25,-132+51*k,14,1.17);
   if(k===1)treesAlong(-237,-338,-233,-91,20,1.3)
  }
  for(let k of [-1,1]){
   for(let i=0;i<8;i++){
    const x=k*(22+i*10);
    entry.bollard(x,97.35,.28);
    entry.bush(x+.36,96,.45,.29,i%3)
   }
   for(let j=0;j<5;j++){
    const z=18+4*j;
    entry.beam([0,84.5,z],[-k*16,77.5,z-8.4],.057,0xf7d185)
   }
   for(let j=0;j<21;j++){
    let u=k*(j+1)*4.33,v=70+14*Math.max(0,1-Math.abs(u)/35);
    entry.box(u,v+.33,.111,.24,.28,4.7,0x5b4c3c)
   }
   for(let j=0;j<8;j++){
    const x=-95+k*(75+4*j),y=-165+j*2;
    tree(...P(x,y),.56+.35*rnd())
   }
  }
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    const x=k*(34+9*j),v=97.9;
    entry.bush(x,v,.64,.24,3)
   }
  }
  // Tree islands and the lighted crosswalks extend along both pool edges.
  for(let k of [-1,1]){
   for(let j=0;j<10;j++){
    const u=k*(19.7+j*7.45);
    entry.bed(u,98,5.76,3.8,21,.27,.64);
    if(j>7)tree(...entry.xy(u,98),.72+.2*rnd());
    lampPool(...entry.xy(u,97),3.8,.92)
   }
   for(let j=0;j<8;j++){
    const v=101+9*j;
    entry.bed(97*k,v,4.7,5.81,23,.27,.98);
    tree(...entry.xy(k*97,v),.99+.28*rnd());
    entry.fixture(93.2*k,v,1.35,.21);
    lampPool(...entry.xy(93.2*k,v),4.9,.92)
   }
   for(let j=0;j<7;j++)lampPool(...entry.xy(k*(14+j*11.15),86),6,.83);
   for(let i=0;i<12;i++){
    const u=k*(1+i*2.27);
    const V=84.02-Math.abs(u)*14/35.03;
    const top=soffit(u/113,1)[2]-.85;
    for(let z=4.75;z<top;z+=4.93)entry.box(u,V+.37,2.32,.18,z,.102,0xffc060)
   }
  }
  const hallAngle=.669,hallScale=1.34;
  function orientHall(q,i=0,is3D=false){
   const [x,y]=axis(x0-275,y0-505,(q[i]-x0+95)*hallScale,(q[i+1]-y0+263)*hallScale,hallAngle);
   q[i]=x;q[i+1]=y;
   if(is3D)q[i+2]=.31+(q[i+2]-.31)*hallScale
  }
  for(let i=hallStart[0];i<positions.length;i+=3)orientHall(positions,i,true);
  for(let i=hallStart[1];i<trees.length;i++){orientHall(trees[i]);trees[i][2]*=1.12}
  for(let i=hallStart[2];i<gardens.length;i++)orientHall(gardens[i],0,true);
  for(let i=hallStart[3];i<signs.length;i++){
   const q=signs[i],p=[q.x,q.y,q.z];
   orientHall(p,0,true);
   [q.x,q.y,q.z]=p;q.width*=hallScale;q.height*=hallScale;q.a+=hallAngle
  }
  for(let i=hallStart[4];i<marks.length;i++)orientHall(marks[i]);
  // Coordinates are in metres from the beacon. Building outlines follow
  // the bends, bay widths, light wells and roof breaks in the aerial.
  const brick=0xa46c55,sandstone=0xcbab8c,iron=0x464954,silver=0xbec1c0,pearl=0xd7d6d3;
  function brickWing(x,y,w,d,f,a=0,c=brick,roof=silver,mode=0){
   const Q=atelier(...P(x,y),a),h=f*4.16+.65;
   Q.pad(0,0,w+3.02,d+3.14,.186,0xc0b59f);
   withFinish(8,()=>Q.box(0,0,w,d,.22,h-.22,c));
   Q.box(0,0,w+.85,d+.85,h,.62,0x978e83,roof);
   Q.pad(0,0,w-.44,d-.51,h+.65,roof);
   for(let k of [-1,1]){
    Q.box(k*w*.5,0,.32,d,h+.55,.39,c,0xbbbcb5);
    Q.box(0,k*d*.5,w+.35,.32,h+.55,.39,c,0xbbbcb5);
    for(let j=0;j<f;j++){
     const z=1.36+j*4.16;
     const v=k*(d*.5+.064),u=k*(w*.5+.06);
     if(mode===3)continue;
     withFinish(14,()=>{
      quad(Q.p(-w*.476,v,z),Q.p(w*.476,v,z),Q.p(w*.476,v,z+2.37),Q.p(-w*.476,v,z+2.37),0x5f7079);
      if(d>15)quad(Q.p(u,-d*.45,z),Q.p(u,d*.45,z),Q.p(u,d*.45,z+2.37),Q.p(u,-d*.45,z+2.37),0x526575)
     });
     if(mode===1)Q.box(0,v,w,.42,z-.31,.36,0xecdfca)
    }
    const count=Math.max(3,Math.round(w/(mode===1?5.95:3.8)));
    if(mode!==3)for(let j=0;j<=count;j++){
     const u=w*.963*(j/count-.5),v=k*(d*.5+.157);
     if(mode===1)Q.box(u,v,.33,.57,.36,h-.25,pearl);
     else withFinish(8,()=>quad(Q.p(u-.54,v,.55),Q.p(u+.54,v,.55),Q.p(u+.54,v,h-.07),Q.p(u-.54,v,h-.07),c))
    }
    if(mode===2){
     for(let j=0;j<4;j++){
      const v=d*(j/4-.39);
      Q.box(k*w/2,v,1.01,1.2,.27,h,0xb48165)
     }
    }
   }
   if(mode===1||mode===2){
    const v=d*.5;
    Q.box(0,v+1,9.81,3.83,3.86,.46,0xa9aca6);
    Q.box(0,v+2.96,9.25,.17,3.83,.082,0xffc060);
    Q.doors(0,v+.41,4,.24,3.51);
    Q.pad(0,v+3.48,11.84,6.78,.257,tile);
    for(let i of [-1,1])Q.box(i*4.43,v+2.38,.27,.29,.26,3.6,iron);
    lampPool(...Q.xy(0,v+3),6.8,.88)
   }
   if(w>28&&d>14&&mode!==3){
    const x=w*.19,y=d*-.23;
    Q.box(x,y,w*.17,d*.19,h+.69,1.12,0x989690,0xb7b9b6);
    for(let j of [-1,0,1])Q.pad(x+w*.046*j,y,w*.027,d*.134,h+1.82,0x66696b);
    if(w>43){
     Q.box(-w*.28,d*.065,w*.19,d*.07,h+.72,.53,0x868782);
     Q.box(-w*.22,-d*.115,.93,d*.37,h+.73,.69,0x939a99)
    }
   }
   return Q
  }
  // Raised asphalt, bright parking dividers, car roofs, the lamp and its pool.
  function lot(x,y,w,d,a=0,occupied=.48,shade=0x646566){
   const Q=atelier(...P(x,y),a);
   Q.pad(0,0,w+.96,d+.96,.204,0xb9af99);
   withFinish(4,()=>Q.pad(0,0,w,d,.222,shade));
   const paint=[0xd3d3ce,0x363c4a,0x928576,0xf2eee4,0xa7b1be,0x34363b,0x54718e,0x722f2e,0xeee6da,0x35312e];
   const cols=Math.floor((w-4)/2.93),rows=Math.max(1,Math.floor(d/15.36));
   for(let row=0;row<rows;row++){
    const v=d*((row+.5)/rows-.5);
    Q.pad(0,v,w-3.57,.11,.252,0xdcd1b6);
    for(let j=0;j<=cols;j++){
     const u=(j-cols*.5)*2.93;
     Q.pad(u,v,.102,10.24,.254,0xe4d9be);
     if(j===cols)break;
     if((j===0||j===cols-1)&&row%2===0){
      Q.pad(u+1.46,v,2.82,10.03,.273,0x617047);
      if(j===0)tree(...Q.xy(u+1.46,v),.68);
      else sidewalkLight(Q.xy(u+1.46,v)[0]-x0,Q.xy(u+1.46,v)[1]-y0,7.9);
      continue
     }
     for(let k of [-1,1]){
      if(rnd()>occupied)continue;
      const p=(l,t,z)=>Q.p(u+1.46+l,v+(2.58+t)*k,z);
      const col=paint[Math.floor(rnd()*paint.length)],h=1.33+.37*rnd();
      const outline=(w,y,Z)=>[p(-w,-y,Z),p(w,-y,Z),p(w,y,Z),p(-w,y,Z)];
      const belt=outline(.94,2.15,.97),top=outline(.83,1.21,h);
      withFinish(9,()=>{
       connect(outline(.87,2.11,.41),belt,col);
       connect(belt,top,0x354450);
       quad(...top,col)
      })
     }
    }
   }
  }
  function roofLight(x,y,w,d,z,a=0){
   slab(...P(x,y),w,d,z,.71,0xa8aaa7,a,0xbabec1);
   pad(x,y,w-.82,d-.68,0x495963,z+.72,a);
   for(let j=0;j<Math.floor(w/2.4);j++){
    const u=(j+.5)*2.4-w/2;
    pad(x+u*cos(a),y+u*sin(a),.11,d-.54,silver,z+.76,a)
   }
  }
  // A crescent of grass and pale spokes separates the entrance from four
  // independent brick ranges. Cross passages bridge the gaps between them.
  street([[-289,87],[-232,53],[-171,50],[-131,48]],7);
  street([[130,48],[222,46],[264,58],[309,91],[340,136],[353,197],[343,235],[297,252]],8.31,true);
  street([[-269,110],[-205,121],[-156,126],[-61,126],[18,126],[74,128],[129,114],[214,106],[248,107]],6.24);
  for(let spec of [
    [-132,88,74,22,3,-.024,brick,pearl,1],[-149,77,32,13,2,.031,sandstone,pearl],
    [-59,86,52,24,3,0,0xa37e6a,0x7a7670,2],[-21.8,88,13,35,2,-.067,sandstone],
    [31.2,85,36,15,2,.012,0xb97d59], [34,104,40,13,2,-.05,0xb37b58],
    [100,83,66,23,3,.006,0x925e46,0xbcbdb7,2],[116,105,42,12,2,-.02,sandstone],
    [188,128,64,30,3,1.51,0xac8066,pearl,1],[80,146,52,22,3,1.51,0xc0a184,0xd1c9bd],
    [113,149,36,18,2,-.02,0xab775e],[119,195,81,22,4,.021,0xae8363,0x848686,1],
    [47,167,43,24,2,.061,0xa5775b,0x656b71],[14,140,36,22,2,.007,0x916c52,0x777b7a],
    [-19,139,22,13,2,0,0xb98561],[-219,154,41,20,3,.01,brick,silver],
    [-190,129,39,19,3,1.58,0xb68466,silver],[-188,159,27,12,2,.018,brick,0x919191]
  ])brickWing(...spec);
  for(let [x,y,w,d] of [[-26,95,20,7],[0,103,31,7],[113,131,15,17],[69,157,17,8],[163,164,21,7],[-191,174,6,28]]){
   slab(...P(x,y),w,d,3.72,4.19,0x4f646e,0,silver);
   slab(...P(x,y),w+.62,d+.53,7.84,.64,0xc1b69e)
  }
  for(let j=0;j<9;j++){
   const x=86+j*7.82;
   slab(...P(x,190),4.5,6.83,18,1.46,0x999a9a,0,0xd9dadb);
   pad(x,190,3.72,4.87,0x505b63,19.5)
  }
  for(let x of [-183,-113,-92,-29,13,59,144]){
   walk([[x,48],[x,112],[x+4,128]],2.67);
   for(let j=0;j<5;j++)tree(...P(x===13?(j<2?29:9.3):x-3.7,57+11*j),.82+.4*rnd())
  }
  for(let v of [107,137]){
   walk([[-178,v],[-95,v+3],[-41,v+3],[74,v]],2.83);
   treesAlong(-157,v+4,-49,v+4,9,.92)
  }
  // Joined, skewed wings around the intermediate pentagonal light well.
  for(let [x,y,angle] of [[-59,164,-.32],[-24,164,.32],[-11,191,1.71],[-35,207,-.21],[-66,196,.22],[-78,177,1.45]]){
   brickWing(x,y,33.4,16.3,3,angle,0x926a55,0x736d6f)
  }
  pad(-44,186,40,22,tile,.211);
  roundPad(-44,186,8,.253,0x6d7f44);
  tree(...P(-44,186),.88);
  // Curved central portico, radial roof segments and screened projecting end.
  const bow=atelier(...P(10,271)),edge=(a,r,h)=>bow.p(r*sin(a),-r*cos(a),h);
  for(let j=0;j<24;j++){
   const t=(j-12)*.061,q=t+.061;
   const face=(r,z,h,c,m=8)=>withFinish(m,()=>quad(edge(t,r,z),edge(q,r,z),edge(q,r,h),edge(t,r,h),c));
   const roof=(r,R,z,c)=>quad(edge(t,r,z),edge(q,r,z),edge(q,R,z),edge(t,R,z),c);
   face(29,.29,12.96,0xac7954);face(48,.29,12.96,0xb17553);
   for(let floor=0;floor<3;floor++){
    const z=floor*4.08+1.43;
    face(28.89,z,z+2.41,0x68798a,14);
    face(48.09,z,z+2.41,0x68798a,14)
   }
   roof(28.47,48.43,13.03,0x69676b);
   face(28.47,12.59,13.17,0xd2c3af);face(48.43,12.59,13.17,0xd2c3af);
   if(j%2===0){
    const [x,y]=edge(t,28.77,0);
    slab(x,y,.42,.39,.29,12.65,0xc1a184,t);
    if(j%4===0)lampPool(x,y+2.79,6,.82)
   }
  }
  for(let k of [-1,1]){
   brickWing(10+42*k,229,39,19,3,-k*.29,0xa77358,0x5f5f66);
   brickWing(10+51*k,253,41,20,3,k*1.48,k>0?0xc49c6d:0xb3755d,0xc9cbcb);
   const x=10+k*51;
   walk([[x,274],[k*76,277],[k*84,298]],3.43);
   for(let i=0;i<7;i++)for(let j=0;j<6;j++){
    const X=x-7.53+i*2.5;
    const y=274.23-.085*(X-x)*k,z=1.22+1.89*j;
    slab(...P(X,y),2.54,.299,z,1.91,0xdccaa5,-.085*k);
    const p=(u,h)=>at(X+u,y+.19-.085*u*k,z+h);
    withFinish(9,()=>quad(p(-.76,.28),p(.76,.28),p(.76,1.61),p(-.76,1.61),iron))
   }
  }
  brickWing(-26,263,27,21,2,-.31,0xad7855,0x9fa09a,1);
  disk(...P(10,274),19.77,15.83,.21,0,tile,0,tile,38);
  disk(...P(10,274),16.44,11.42,.249,0,0x5e763c,0,0x5e763c,36);
  walk([[10,242],[10,291],[6,320]],3.46,tile,.266);
  for(let i=0;i<8;i++)tree(...P(10+17.1*cos(tau*(i+.5)/8),274+12.3*sin(tau*(i+.5)/8)),.35+.13*rnd());
  // Southwest workshops. Their sawtooth return, triangular corner light,
  // large dark roof and service passages are continuous across departments.
  for(const wing of [
   [-177,191,56,27,2,-.01,0xae8065,0xcfcfc9],[-170,221,58,35,2,.015,brick,silver],
   [-207,229,38,20,2,.038,0x975e48,0x635d59],[-201,255,78,39,3,.019,0x805943,0x5b5a5b,2],
   [-151,262,30,29,2,-.03,0x916a56,silver],[-182,284,51,25,2,.006,0x83624d,0xd2d2cd],
   [-165,314,54,25,3,1.594,0xad7155,0xc2c2c1],[-189,342,43,23,3,-.03,0x96614a,silver],
   [-150,338,32,26,3,-.045,0x9a6a5b,silver],[-185,371,53,26,1,.008,0x885748,silver],
   [-166,346,38,12,5,1.574,0xad8062,0x9a9b9c,1],[-212,338,21,18,1,0,0x99745d,silver]
  ])brickWing(...wing);
  for(const [x,y,w,d,h] of [[-203,251,9,35,13.95],[-188,251,8,28,13.9],[-184,360,9,5,5.68],[-211,213,18,5,9.68],[-145,255,12,4,9.68]]){
   roofLight(x,y,w,d,h)
  }
  function polygonBlock(path,h,c,r,levels=2){
   const top=path.map(([x,y])=>at(x,y,h));
   const low=path.map(([x,y])=>at(x,y,.25));
   connect(low,top,c);
   shape(path,h+.02,r,0);
   for(let i=0;i<path.length;i++){
    const a=path[i],b=path[(i+1)%path.length],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
    const q=(t,u,z)=>at(a[0]+dx*t+u*dy/L,a[1]+dy*t-u*dx/L,z);
    for(let j=0;j<levels;j++){
     const z=.43+j*(h-1)/levels;
     for(let v of [-.07,.07])withFinish(14,()=>quad(q(.027,v,z),q(.973,v,z),q(.973,v,z+2.93),q(.027,v,z+2.93),0x667683))
    }
    const n=Math.round(L/4.53);
    for(let j=0;j<n;j++)slab(...q(j/n,0,0).slice(0,2),.39,.5,.24,h,c,Math.atan2(dy,dx));
    walk([a,b],.39,0xbebdbb,h+.094)
   }
  }
  polygonBlock([[-269,216],[-231,211],[-207,221],[-216,246],[-250,251],[-270,235]],10.81,0xd2c4a7,0x685c53);
  disk(...P(-241,228),5.1,5.1,10.82,1.23,0x515152,0,0x37434f,16);
  const westWedge=[[-232,271],[-169,269],[-171,301],[-222,297],[-229,293],[-232,286]];
  polygonBlock(westWedge,10.81,0xc0bbab,silver);
  walk([[-260,263],[-248,261],[-238,252],[-228,251]],5.19);
  for(let j=0;j<5;j++)pad(-260+2.4*j,240+2.3*j,1.13,13,0xe9dcc7,.285,-.82);
  // South glass-fronted studio with rounded corners and a taller service core.
  const ribbonWall=[[-121,286],[-57,286],[-55,302],[-57,316],[-61,321],[-68,321],[-79,318],[-111,318],[-117,316],[-121,312]];
  polygonBlock(ribbonWall,18.26,0xbabbb2,0xc0c3c1,4);
  slab(...P(-73,294),20.17,15.4,18.35,5.46,0xd5ccbc,0,0xcbcaca);
  roofLight(-99,295,32,7,18.4);
  for(let j=0;j<4;j++){
   const z=4.29+4.44*j;
   slab(...P(-93,318.29),47.18,.84,z,.42,iron);
   slab(...P(-93,318.69),46.55,.21,z-.056,.083,0xffc060);
   for(let k=0;k<16;k++)slab(...P(-114.8+k*2.94,318.26),.123,.22,z-3.86,3.85,0x574738)
  }
  for(let k of [-1,1]){
   const x=-81+k*14;
   courtKit.doors(x,318.3,4,.35,3.49);
   sidewalkLight(x+4.1,323,3.4);
   walk([[x,318],[x,342]],3.1);
   courtKit.bed(x+7.6,325,10,2.51,29,.28,.59)
  }
  // White curved drum and lower splayed south wing front the central parking court.
  brickWing(-15,346,57,31,2,.016,0xc4b79f,pearl);
  brickWing(29,351,43,24,1,.024,0xbfaa92,pearl,1);
  brickWing(-4,342,21,16,4,1.569,0xb89b88,0xc5c6c8);
  polygonBlock([[6,358],[47,355],[57,367],[52,376],[29,376],[21,372]],6.27,pearl,0xdcdad6,1);
  const ell=atelier(...P(-8,362));
  for(let [z,h,c] of [[.22,2.7,0xe3dbcf],[2.92,1.92,0x526773],[4.84,5.9,0xe0ddd5],[10.74,.32,pearl]]){
   disk(...P(-8,362),14,13.5,z,h,c,0,pearl,36)
  }
  for(let j=0;j<18;j++){
   const t=pi*(j+.5)/18;
   ell.box(14.09*cos(t),13.55*sin(t),.1,.19,2.81,2.22,0x9c8e78)
  }
  roofLight(-4,343,9,6,18.12);
  // Eastern complex with a deep, angled, glazed hall and triangular roof light.
  polygonBlock([[118,225],[157,218],[173,231],[173,259],[131,259],[116,249]],12.87,0xb38969,0x625d60,2);
  polygonBlock([[164,211],[225,209],[237,216],[237,226],[190,260],[162,258]],14.44,0x9c715d,0x5b5c5a,3);
  const lightWell=[[186,221],[217,221],[219,224],[191,242],[184,239],[181,224]];
  shape(lightWell,14.59,0x354851,9);
  walk([...lightWell,lightWell[0]],.87,0xb4b7b8,14.74);
  for(let i=0;i<5;i++)walk([[186+5*i,222],[190+4*i,241-i*3.28]],.41,0x949899,14.78);
  for(let j=0;j<7;j++)pad(142,229+4*j,34,.14,0x777674,13.12);
  // Interlocking lecture and research blocks with white front wings,
  // red masonry stair cores, light monitors and recessed entrances.
  for(let args of [
   [147,292,59,22,3,-.16,0xad7b5b,0x626365,2],[173,309,46,21,4,.18,sandstone,0x757576],
   [205,304,37,22,2,.38,brick,0x737575],[140,328,58,33,4,.15,0x986550,0x505153,2],
   [179,334,42,18,3,-.29,0xb08670,pearl],[191,349,37,21,2,.48,0xcdbca1,pearl,1],
   [159,354,31,23,2,-.28,0xdfddd0,pearl,1],[123,350,34,13,3,.32,0xbc7e5b,0xe7dfcf],
   [108,330,13,26,4,-.08,0xa86542,iron],[133,298,13,17,5,-.27,0x997557,silver]
  ])brickWing(...args);
  for(let j=0;j<3;j++)roofLight(128+j*9,328+j*1.42,5,6,18.63,.15);
  slab(...P(166,318),6.13,5.16,15,5.68,0xb4af9e,.22,0x9da3a0);
  disk(...P(166,318),2.26,2.26,20.6,.77,0x909298,0,0x5a6268,16);
  // Tree-lined internal drives and a continuous approach with a branching drop-off.
  street([[-260,102],[-267,161],[-280,215],[-281,248],[-258,284],[-233,296],[-226,354],[-226,379]],7.13);
  street([[-471,270],[-414,256],[-323,250],[-281,249]],7.48);
  street([[-227,341],[-200,326]],5.67);
  street([[-54,278],[-50,307],[-48,337],[-48,391]],5.85);
  street([[-48,391],[5,392],[42,391],[65,388],[80,390],[117,385],[149,380],[178,374],[221,384],[265,371]],7.15);
  street([[34,639],[49,562],[68,507],[59,450],[64,392],[79,363],[86,340],[78,313],[76,288],[73,244],[65,229]],9.44,true);
  street([[67,399],[93,377],[116,367],[147,379]],6.5);
  street([[58,433],[86,436],[152,437],[194,433],[229,410],[254,382],[257,345],[253,326],[268,290],[285,245],[278,208]],8.16,true);
  street([[215,347],[213,318],[220,284],[207,262],[216,247],[252,240],[287,244]],7.2);
  street([[200,260],[193,273],[144,269],[114,279]],4.82);
  street([[222,114],[233,153],[238,198],[228,205]],5.92);
  // Distinct levels of occupancy as drawn, including a mostly empty western lot.
  lot(-359,286,146,41,-.032,.028);
  lot(-332,219,86,43,-.11,.054);
  lot(-254,354,79,40,1.478,.029);
  lot(-84,369,50,66,pi/2,.44);
  lot(-1,424,56,84,pi/2,.62);
  lot(41,308,42,47,pi/2,.43);
  lot(110,406,64,42,-.175,.54);
  lot(181,405,51,39,-.468,.62);
  lot(238,305,58,35,1.87,.58);
  lot(255,216,39,50,.42,.29);
  lot(272,156,78,68,.29,.13,0x958671);
  lot(320,195,22,77,.29,.13,0x9b8c79);
  lot(236,81,54,22,.14,.073);
  for(let [x,y,X,Y,n] of [[-401,264,-284,258,9],[-399,311,-283,311,9],[-230,301,-228,389,7],[-117,393,-52,394,8],[43,393,42,442,4],[85,432,149,431,6],[215,339,233,373,4],[246,114,310,137,6]]){
   treesAlong(x,y,X,Y,n,.89)
  }
  // Crossing bars, reserved spaces and raised islands.
  for(let [x,y,a] of [[65,439,.19],[73,370,.48],[-45,390,pi/2],[83,340,-.18],[-279,231,.03],[286,245,1.49]]){
   const Q=atelier(...P(x,y),a);
   for(let i=-4;i<=4;i++)Q.pad(i*.83,0,.387,2.62,.276,0xede4ce)
  }
  for(let [x,y,w,d] of [[82,386,16,2.43],[49,397,4.3,21],[-37,397,9,2.33],[-17,397,9,2.42],[3,397,9,2.49],[23,397,9,2.51],[-46,441,2.3,12]]){
   disk(...P(x,y),w/2,d/2,.24,.098,0xc1b698,0,0x596c3b,12)
  }
  // The pale criss-crossing pedestrian network runs independently of the
  // serpentine public drives and fans around the ends of each wing.
  const paths=[
   [[-417,191],[-363,160],[-288,132],[-254,123],[-217,123],[-159,118]],
   [[-269,174],[-192,176],[-132,156],[-105,152],[-72,157]],
   [[-243,188],[-241,140],[-242,103],[-230,84],[-196,67],[-181,50]],
   [[-120,128],[-122,189],[-126,228],[-127,289],[-122,345],[-122,394]],
   [[-166,133],[-129,162],[-90,184],[-70,214],[-47,227]],
   [[-125,183],[-94,207],[-132,228],[-190,212]],
   [[-125,218],[-70,217],[-39,202]],
   [[-126,268],[-88,236],[-54,222],[-14,216]],
   [[-141,281],[-107,260],[-73,245],[-51,271],[2,281]],
   [[-126,281],[-85,253],[-50,279],[-20,259]],
   [[-119,332],[-53,332],[-13,313],[3,286]],
   [[-53,317],[-22,293],[6,297],[15,283]],
   [[-51,286],[-22,312],[2,287],[-23,288],[-43,302]],
   [[-18,328],[-14,305],[22,287],[51,279]],
   [[-160,313],[-130,309],[-121,320],[-152,344],[-126,358]],
   [[-168,389],[-120,390],[-149,357],[-123,341]],
   [[-246,308],[-214,305],[-180,305],[-127,293],[-118,290]],
   [[-144,161],[-97,146],[-31,137],[28,133],[70,146]],
   [[12,122],[13,190],[-5,223]],[[62,126],[66,176],[74,210],[112,217],[116,262]],
   [[83,157],[116,173],[167,170],[206,180],[242,168]],
   [[74,223],[111,231],[103,269],[92,284],[76,290]],
   [[95,227],[96,276],[126,266],[128,283]],
   [[79,278],[103,286],[117,309],[104,338],[84,342]],
   [[82,324],[113,302],[145,275]],[[84,375],[101,354],[118,350]],
   [[58,317],[59,346],[79,363],[99,372]],
   [[-44,337],[12,329],[55,326],[84,320]],[[-143,377],[-122,366]],
   [[204,364],[226,351],[248,338]],[[246,292],[214,285],[202,286]]
  ];
  for(let [i,line] of paths.entries()){
   walk(line,i===3?4.67:i%4===1?3.44:2.19,0xe3d8bd,.245);
   if(i%2===1){
    const [x,y]=line[1];
    sidewalkLight(x-2.64,y,4.97)
   }
  }
  for(let i=0;i<11;i++){
   const x=-126,y=149+i*22.8;
   sidewalkLight(x+2.6,y,4.95);
   if(i%2)tree(...P(x+6.89,y),.74)
  }
  for(let [x,y,u,v,n,w=7,s=.94] of [
   [-284,137,-326,197,28],[-276,113,-201,74,33],[-256,166,-265,198,15],[-159,131,-147,167,18],
   [-106,125,-103,200,23,15],[-91,186,-88,149,15,8],[-135,198,-133,271,12],
   [-235,185,-205,183,11],[-242,198,-263,199,12],[-98,222,-55,220,12,3,.61],[-34,217,33,213,11,6,.72],
   [-89,242,-55,246,12,5,.71],[-151,296,-139,298,8,5,.81],[-131,309,-142,357,12,6,.74],
   [-229,384,-219,332,12],[-123,337,-119,373,8,4,.78],[-49,395,-49,463,11,4,.68],
   [43,334,62,348,6,5,.69],[64,273,65,313,8,3,.74],[27,270,23,290,7,4,.58],
   [84,223,117,221,12,5,.8],[103,241,103,297,14],[142,239,137,278,10,4,.63],
   [177,220,176,177,13],[158,165,131,154,11],[69,172,79,181,6],[64,101,60,143,10],
   [17,189,22,211,9],[86,110,164,107,14],[227,113,228,189,11],[214,268,197,262,9],
   [218,324,213,287,9],[211,352,197,363,8],[122,389,88,390,6,4,.61],[47,445,46,407,7,4,.7],
   [52,464,61,516,12,17,1.01],[258,401,171,465,51,26,1.53],[177,455,100,494,65,30,1.38],
   [96,474,53,626,139,39,1.23],[239,418,304,261,135,53,1.38],[156,456,263,444,84,53,1.67]
  ])wood(x,y,u,v,n,w,s);
  for(let [x,y,w,d] of [[-115,206,14,8],[-68,153,36,9],[29,193,25,9],[37,220,18,5],
      [100,265,12,16],[84,301,5,29],[62,377,12,12],[-172,391,19,4],[-150,379,7,7],
      [-93,333,32,5],[-84,272,18,7],[-34,325,14,4],[85,186,7,9],[174,178,10,24]]){
   for(let i=0;i<19;i++)courtKit.bush(x+(rnd()-.5)*w,y+(rnd()-.5)*d,.63+rnd(),.24,i%3)
  }
  // Baseball diamond beside the narrow parking strip. The fence, backstop,
  // infield, foul lines and small bleachers sit inside the open turf.
  pad(-338,347,129,74,0x53753e,.143);
  const park=atelier(...P(-369,371),-.07);
  const diamond=(t,r,z)=>park.p(r*cos(t),-r*sin(t),z);
  for(let j=0;j<45;j++){
   const t=j*pi/90,g=(j+1)*pi/90;
   tri(park.p(0,0,.188),diamond(t,43,.188),diamond(g,43,.188),0xb48368);
   quad(diamond(t,75,.182),diamond(g,75,.182),diamond(g,78,.182),diamond(t,78,.182),0xac8965);
   quad(diamond(t,78,.19),diamond(g,78,.19),diamond(g,78,1.18),diamond(t,78,1.18),0x506246)
  }
  park.pad(12.58,-12.58,18.1,18.1,.212,0x5f8141);
  park.pad(32,0,87,.19,.219,0xeee5cb);park.pad(0,-32,.19,87,.219,0xeee5cb);
  for(let u of [0,25.6])for(let v of [0,-25.6])park.pad(u,v,.91,.91,.245,white);
  disk(...park.xy(12.8,-12.8),2.75,2.75,.219,.21,0xab7951,0,0xbd987a,20);
  for(let i=0;i<=9;i++){
   const t=pi*i/18;
   park.box(-7*cos(t),7*sin(t),.1,.1,.2,5.64,rail);
   if(i)for(let h of [1.6,3.9,5.8])park.beam([-7*cos(t),7*sin(t),h],[-7*cos(t-pi/18),7*sin(t-pi/18),h],.059,rail)
  }
  for(let j=0;j<5;j++)park.box(-10-j,-14,.93,21,.26,.51+j*.4,0x929997,0xadb5b7);
  for(let i of [-1,1])sidewalkLight(-374,347+i*29,12.43);
  // Two practice goals, end lines, midfield, paired tall uprights and mower stripes.
  pad(-81,489,144,63,0x52743c,.182);
  for(let j=0;j<14;j++)pad(-146+j*10,489,5,61,j%2?0x5a7741:0x52723c,.19);
  for(let k of [-1,1]){
   const x=-81+44*k;
   pad(-81,489+24*k,88,.18,0xbec7a5,.211);
   pad(x,489,.16,48,0xbec7a5,.211);
   pad(x-k*11,489,.11,23,0xbec7a5,.206);
   for(let j of [-1,1]){
    pad(x-k*5.5,489+j*11.49,11,.14,0xbec7a5,.212);
    courtKit.box(x,489+j*3.69,.12,.12,.21,2.46,white);
    courtKit.box(x+1.92*k,489+j*3.69,.08,.11,.21,1.68,white);
    courtKit.beam([x,489+j*3.69,2.69],[x+1.92*k,489+j*3.69,1.86],.06,white)
   }
   courtKit.box(x,489,.14,7.49,2.64,.13,white);
   const Y=489+30.74*k;
   for(let j of [-1,1])courtKit.box(-49+j*3.2,Y,.115,.115,.24,9.12,white);
   courtKit.box(-49,Y,6.43,.12,3.31,.12,white)
  }
  arc(...P(-81,489),7.47,.17,.208,0,0xbec7a5);
  pad(-81,489,.19,48,0xbec7a5,.206);
  pad(-117,424,151,48,0x597738,.131);
  for(let i=0;i<13;i++)pad(-188+11*i,424,5,46,0x537239,.134);
  // The divided road and slip roads in the near left corner, with a turn lane,
  // median planting, edge stripes and center lane markers.
  const roadAngle=.622;
  const boulevard=atelier(...P(-282,462),roadAngle);
  boulevard.pad(0,0,427,32,.176,0x6a804d);
  for(let k of [-1,1]){
   boulevard.pad(0,k*8.86,427,12.98,.202,0xafa68e);
   boulevard.pad(0,k*8.86,427,10.95,.217,0x4c5355);
   for(let j of [-1,1])boulevard.pad(0,k*8.86+j*5.06,427,.14,.231,0xdfd8c5);
   for(let j=0;j<38;j++)boulevard.pad(-211+j*11.28,k*8.86,4.95,.13,.23,0xe3dfd0);
   for(let j=0;j<6;j++){
    const x=-211+j*68+25*rnd();
    motorcar(...boulevard.xy(x,k*(j%2?6.4:11)),.231,roadAngle+k*pi/2,[0xddd7cc,0x7a524d,0x424a56][j%3]);
   }
  }
  for(let j=-14;j<=14;j++){
   const u=j*14;
   boulevard.bush(u,0,.97,.207,0);
   if(j%3===0){
    const [x,y]=boulevard.xy(u,0);
    sidewalkLight(x-x0,y-y0,8.19)
   }
  }
  street([[-393,416],[-365,416],[-348,404],[-349,389],[-361,385],[-372,391],[-371,413],[-355,434]],5.21);
  street([[-282,381],[-300,391],[-321,410],[-321,431],[-302,454]],6.32);
  street([[-344,386],[-306,377],[-274,376],[-226,379]],5.2);
  street([[-108,586],[-31,597],[31,588],[68,569],[118,550]],9.4,true);
  // The field behind the west lots and its shelter belt.
  shape([[-618,92],[-301,-62],[-231,-54],[-224,26],[-334,117],[-525,216],[-586,211]],.144,0x9e9889,3);
  for(let [x,y,X,Y,n,w,s] of [
   [-612,77,-303,-78,327,39,1.44],[-592,122,-628,61,94,31,1.3],[-502,218,-284,117,84,17,.89],
   [-436,228,-369,191,24,12,1.21],[-347,184,-263,100,34,16,1.09],
   [-377,405,-288,465,71,16,1.23],[-227,380,-227,471,34,11,.73],
   [-371,516,-216,558,116,57,1.19],[-352,465,-425,410,100,39,1.46],
   [-290,401,-286,375,8,5,.48],[-301,-85,-211,-99,92,27,1.29]
  ])wood(x,y,X,Y,n,w,s);
  // North district. The same diagonal setting-out line continues from the
  // hall portico, along the reflecting pool and down to the beacon terrace.
  const HV=(u,v)=>[-275+hallScale*(cos(hallAngle)*u-sin(hallAngle)*v),-505+hallScale*(sin(hallAngle)*u+cos(hallAngle)*v)];
  walk([HV(-242,88),HV(124,88),[-88,-188],[-31,-111],[0,-54]],29.45,0xf1dfc2,.228);
  for(let k of [-1,1]){
   const front=curve([HV(-248,88+11.85*k),HV(-121,88+11.85*k),HV(122,88+11.85*k),[-90-11.48*k,-192+8.76*k],[-39-12*k,-118+7*k],[0-12*k,-63]],4);
   walk(front,2.66,0x9e9473,.248);
   for(let j=1;j<front.length;j++){
    const [x,y]=front[j-1],[u,v]=front[j],n=Math.ceil(Math.hypot(u-x,v-y)/19);
    for(let i=0;i<n;i++){
     const X=x+(u-x)*i/n,Y=y+(v-y)*i/n;
     if(j>=5&&j<=13)continue;
     tree(...P(X,Y),.94+.32*rnd());
     sidewalkLight(X+2.47,Y+.87,4.99)
    }
   }
  }
  for(let [x,y,w,d] of [[-168,-34,13,92],[-204,-34,13,92],[-241,-34,13,92],[-178,49,11,37],[-223,49,11,37]]){
   const [u,v]=HV(x,y);
   lot(u,v,w*1.28,d*1.29,hallAngle,.047,0x6d6c68);
   for(let k of [-1,1])treesAlong(...HV(x+k*(w/2+1.84),y-d*.483),...HV(x+k*(w/2+1.84),y+d*.483),Math.round(d/12),.72)
  }
  street([HV(-136,-76),HV(0,-86),HV(132,-86),HV(132,60),HV(131,119)],7.8);
  street([HV(-137,-76),HV(-137,76),HV(-131,160),HV(-124,180),HV(127,180),HV(132,119)],7.8);
  for(let [u,v,U,V] of [[-259,72,-259,-86],[-259,72,-138,72],[-259,-8,-143,-8],[-142,-7,-130,-7]]){
   walk([HV(u,v),HV(U,V)],7.38,0x817a74,.235)
  }
  for(let k of [-1,1]){
   for(let i=0;i<20;i++){
    const u=128*k,v=-72+11*i;
    sidewalkLight(...HV(u,v),5.91);
    tree(...P(...HV(u-4*k,v)),.86+.3*rnd())
   }
  }
  // Tree-screened service buildings and branching access lanes beyond the hall.
  street([[-712,-492],[-607,-492],[-570,-488],HV(-163,78),HV(-138,79)],8.24);
  street([[-668,-502],[-651,-400],[-648,-281],[-619,-170],[-637,15],[-628,122],[-550,232],[-471,270]],8.22);
  street([[-646,-354],[-592,-347],[-548,-310],[-518,-240],[-487,-227],[-468,-202],[-411,-139],[-321,-108],[-248,-105],[-178,-102]],6.25);
  street([[-665,-272],[-611,-219],[-515,-224]],6.44);
  for(let j=0;j<3;j++){
   const x=-680+82*j,y=-469-j*22;
   for(let k of [-1,1]){
    brickWing(x,y+k*24,62,14,4,-.08,0x966149,silver);
    brickWing(x+24*k,y-1.7*k,14,38,4,-.08,0x966149,silver)
   }
   pad(x,y,33,31,0x8c9b6c,.164,-.08);
   treesAlong(x-22,y+37,x+27,y+33,5,.8)
  }
  brickWing(-671,-397,63,22,1,-.04,0x986f5a,pearl);
  lot(-581,-424,68,43,.1,.36);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const x=-694+j*49,y=-238+47*i+11*j;
   brickWing(x,y,36,11,2,.219,0x997762,0x6a6461);
   walk([[x-22,y+7],[x+22,y+18]],3.93);
   treesAlong(x-18,y+12,x+14,y+20,3,.89)
  }
  // Small pitched roofs below the pool, clustered around its access street.
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const x=-534+j*37+rnd()*11,y=-235+i*31+j*7;
   const a=.24-.18*rnd(),house=atelier(...P(x,y),a);
   house.box(0,0,21,11,.17,5.44,0x9c7361);
   for(let k of [-1,1]){
    quad(house.p(-11.3,0,8.23),house.p(11.3,0,8.23),house.p(11.3,k*6,5.56),house.p(-11.3,k*6,5.56),0x65595a);
    tri(house.p(k*10.51,-5.51,5.6),house.p(k*10.51,5.51,5.6),house.p(k*10.51,0,8.27),0xbec2bf);
    for(let n=-2;n<=2;n++)house.box(n*4.33,k*5.55,2.57,.09,1.72,1.87,0x556674)
   }
   house.pad(0,8.81,3.15,7.42,.26,0xd3c0a9);
   house.pad(0,14.7,37,5.24,.238,0x666769);
   for(let j=0;j<4;j++)tree(...house.xy(-13+rnd()*26,-8-rnd()*3),.66+rnd()*.56)
  }
  // The elevated tank and its paired brick outbuildings sit west of the gate.
  const tank=atelier(...P(-198,-81));
  disk(...P(-198,-81),5.78,5.78,13.42,5.33,0xb8b5af,0,0xced0c9,20);
  dome(...P(-198,-81),5.82,5.82,4.52,0xdddada,0,18.72,20,6);
  dome(...P(-198,-81),5.72,5.72,-3.59,0xa79d96,0,13.42,20,4);
  for(let i=0;i<6;i++){
   const a=i*pi/3,g=a+pi/3;
   tank.beam([5.75*cos(a),5.75*sin(a),.19],[4.71*cos(a),4.71*sin(a),13.56],.34,0xb9b4ab);
   tank.beam([5.75*cos(a),5.75*sin(a),.36],[4.71*cos(g),4.71*sin(g),12.69],.11,0x95938e)
  }
  tank.box(0,0,.75,.75,.2,11.19,rail);
  for(let k of [-1,1]){
   brickWing(-198+k*40,-76,58,15,2,k*.227,0x97715c,0x5a5559);
   walk([[-197,-75],[-198+k*40,-65],[-198+k*31,-38],[-202,-26]],4.6);
   sidewalkLight(-198+k*23,-64,4.57)
  }
  lot(-199,-55,31,17,.15,.55);
  // Further low service blocks are visible among the woods to the east.
  street([[135,49],[157,12],[172,-44],[195,-108],[248,-187],[246,-259]],7.2);
  street([[189,-101],[102,-115],[16,-131],[-52,-153]],6.99);
  for(let [x,y,w,d,f,a] of [[110,-142,86,17,2,.01],[46,-144,36,14,2,.02],
    [72,-183,24,41,2,.012],[171,-151,36,16,2,-.45],[226,-110,18,42,3,.36],
    [271,-97,63,21,2,-.028],[181,-196,79,12,1,.028],[261,-231,57,18,2,.04],
    [-125,-684,85,19,3,.23],[-41,-671,87,15,2,.23],[-12,-634,20,20,5,.23]]){
   brickWing(x,y,w,d,f,a,0xa28875,0x858887)
  }
  lot(265,-60,81,36,.01,.21);
  lot(110,-82,67,28,.06,.3);
  // Taper woodland density toward the open boundary and keep the roads clear.
  for(let [x,y,u,v,n,w,s] of [
   [-682,-770,-645,-565,297,78,1.36],[-691,-749,-178,-777,397,42,1.2],
   [-181,-723,272,-583,784,116,1.66],[41,-557,351,-248,813,146,1.57],
   [390,-297,401,160,631,144,1.59],[372,141,352,256,300,76,1.3],
   [341,213,371,72,196,34,1.34],[313,78,240,19,106,35,1.28],
   [276,0,358,-141,236,76,1.45],[-122,-365,-34,-177,255,69,1.44],
   [-73,-441,226,-307,579,135,1.33],[-57,-594,13,-427,179,58,1.44],
   [-39,-260,127,-226,237,56,1.51],[12,-175,156,-227,86,18,1.07],
   [-289,-234,-119,-101,164,27,1.21],[-318,-184,-212,-111,113,24,1.55],
   [-236,-85,-225,-12,27,11,1.41],[-161,-50,-131,-119,77,22,1.08],
   [-61,-70,-20,-93,45,22,1.18],[41,-64,142,-28,91,22,1.28],
   [-377,-162,-311,-151,66,19,1.28],[-563,-397,-431,-264,98,24,1.22],
   [-687,-355,-589,-298,116,39,1.22],[-607,-78,-377,-49,112,22,1.18],
   [-701,-102,-579,-37,117,29,1.04],[-627,-362,-521,-329,35,22,1.18],
   [87,-42,177,-41,52,17,1.15],[198,-44,293,16,123,41,1.31],
   [-25,-117,19,-113,42,29,1.06],[12,-94,19,-46,21,12,.98]
  ])wood(x,y,u,v,n,w,s);
  // Tie the perimeter tracks to the surrounding green belts.
  street([[-458,339],[-481,303],[-471,271]],10.3);
  street([[-283,87],[-277,104],[-269,110]],6.87);
  street([[265,371],[266,365],[258,349]],7.16);
  street([[279,208],[269,200],[243,194]],6.83);
  street([[160,14],[159,-36],[149,-77],[131,-100],[102,-115]],6.93);
  for(let [x,y,X,Y,n,w,s] of [
    [-689,-543,-712,-283,75,25,1.08],[-698,-294,-716,-88,79,18,1.16],[-687,-161,-616,93,106,29,1.23],
    [-622,112,-546,252,65,24,1.04],[-546,252,-431,397,84,26,1.28],[-428,415,-207,547,119,24,1.27],
    [-716,-541,-672,-705,42,16,1.04],[-129,-785,49,-724,83,42,1.13],[79,-706,206,-624,76,68,1.23],
    [410,7,308,281,93,33,1.22],[262,386,174,465,93,41,1.22],[75,592,33,639,28,38,1.18]
  ])wood(x,y,X,Y,n,w,s);
  // Crescent court. Complete the inner edge of the curved portico, whose
  // small central landing joins the radial walks in the early aerial.
  bow.pad(0,-23,8.36,11.59,.276,0xbdb099);
  bow.doors(0,-28.69,4,.29,3.06);
  bow.box(0,-26.73,8.86,4.5,3.97,.28,0xa39885,0xc9bfa8);
  bow.box(0,-24.45,8.85,.15,3.89,.12,0xffc060);
  for(let k of [-1,1]){
   bow.box(4.07*k,-24.91,.33,.31,.276,3.81,0xa87a51);
   bow.box(4.07*k,-24.91,.56,.55,.274,.33,0xb9ab96);
   for(let j=0;j<4;j++){
    const t=k*(.23+.122*j),u=27.65*sin(t),v=-27.65*cos(t);
    const q=atelier(...bow.xy(u,v),t);
    q.bed(0,0,3.12,1.27,14,.29);
    if(j===0||j===3)q.fixture(0,1.3,4.53,.28)
   }
   bow.seat(k*8,-16.3,.3,2.72);
   bow.seat(k*11.6,-16.3,.3,2.72);
   walk([[10+k*4,-16.24+271],[10+k*14,254.76],[10+k*18,258.11]],2.58);
   for(let j=0;j<5;j++){
    const v=-13+j*6.79;
    bow.bollard(2.26*k,v,.28);
    lampPool(...bow.xy(k*2.26,v),3.22,.7)
   }
   for(let j=0;j<13;j++){
    const t=.26+j*.19;
    bow.bush(k*14.23*sin(t),3.04-9.35*cos(t),.44+.26*cos(j*3),.27,j%3===0?2:0)
   }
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
   withFinish(color===0xf7d185?11:9,()=>signage(text,x,y,z+height*.5,width,height,0,color))
  }
  function azFlag(x,y,h,mode=0){
   if(!mode){disk(x,y,.19,.19,.1,h,0xbac5c8,0,0xd6d4c2,12);dome(x,y,.38,.38,.35,0xc5924c,0,h)}
   let top=h-.7, w=8.1;
   const p=(u,v)=>[x+w*u,y+.65*sin(u*7)+.13*v,top-w*.55*v-.84*u+.35*sin(6*u)];
   withFinish(9,()=>{
    for(let j=0;j<34;j++)for(let i=0;i<26;i++){
     let u=(j+.5)/34,v=(i+.5)/26;
     let az=mode&&i<13?Math.floor((Math.atan2((v-.5)*.55,u-.5)+pi)*13/pi):0;
     let c=mode?(i<13?(az%2?0xd4a859:0xb54132):0x1a3a65):j<14&&i<14?0x133057:i%4>=2?white:0xb3363a;
     quad(p(j/34,i/26),p((j+1)/34,i/26),p((j+1)/34,(i+1)/26),p(j/34,(i+1)/26),c);
    }
    if(mode){
     const S=(t,r)=>{let [X,Y,Z]=p(.5+r*.55*cos(t),.52+r*sin(t));return [X,Y+.16,Z]};
     for(let j=0;j<10;j++){
      let t=-pi*.5+j*pi/5;
      tri(S(0,0),S(t,j%2?.092:.213),S(t+pi/5,j%2?.213:.092),0xc87843);
     }
    }else for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){
     let [X,Y,Z]=p(.034+.067*j+(i%2?.034:0),.037+i*.056);
     tri([X-.086,Y+.055,Z-.054],[X+.086,Y+.055,Z-.054],[X,Y+.055,Z+.098],white)
    }
   });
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
   azWalk([[k*9,262],[k*9,147],[k*15,125],[k*43,110],[k*109,113],[k*200,115],[k*250,100],[k*262,51],[k*267,-206],[k*231,-234],[0,-234]],13,road,.28);
   azWalk([[k*23,262],[k*23,167],[k*33,128],[k*53,92],[k*53,-110]],5.5,beige,.29);
   link(k*50,9,k*239,9,10,stone,.26);
   link(k*57,-80,k*241,-80,9,stone,.28);
   for(let j=0;j<9;j++){
    let y=-61+j*17;
    tree(65*k,y,1.32);
    tree(47*k,y,.62);
    slab(57*k,y,.33,.33,.3,5.9,0x474038);slab(57*k,y,.69,.69,6.2,1.04,0xffcd86);
   }
   for(let j=0;j<16;j++)shrub(k*(.4+rnd()*.93),167+j*2.2,.3,2.2,1.2,j%2);
   for(let j=0;j<26;j++)if(j<2||j>14)tree(k*(29+rnd()*12),140+j*4.4,.67+rnd()*.31)
  }
  // Open sidewalks flank the two vehicle lanes. Recessed corten
  // columns carry the roof beyond the battered lava-stone piers.
  const basalt=[0x695a50,0x826952,0x9b816b,0x685348,0x76604d,0x9f8b73,0x93785b];
  function masonry(x,y,w,h,rows,courses){
   const dz=h/rows;
   withFinish(15,()=>{
    slab(x,y,w,3.72,.24,h,0x594538);
    for(let j=0;j<rows;j++){
     let last=-w*.5;
     for(let i=1;i<=courses;i++){
      const end=i===courses?w*.5:w*((i+(j%2?.26:-.17)+.36*(rnd()-.5))/courses-.5);
      const face=.34+.28*rnd();
      slab(x+(last+end)*.5,y+1.84,end-last-.044,face,.24+j*dz,dz-.052,basalt[Math.floor(rnd()*basalt.length)]);
      last=end
     }
    }
   });
   slab(x,y,w+.27,4.43,h+.23,.21,0x746454)
  }
  for(let k of [-1,1]){
   masonry(18*k,167,4.45,10.79,18,3);
   masonry(58*k,165.8,12,10.6,20,6);
   withFinish(12,()=>{
    slab(k*18,163.18,4.34,4.48,.23,10.86,cedar);
    slab(k*39,165,26,4.5,.3,10.6,cedar);
    for(let j=0;j<8;j++)slab(k*(27.67+j*3.25),167.5,3.23,.51,.36,10,0x8e573b);
    slab(k*25.53,165,1.46,7.68,.23,11.61,wood);
    slab(k*1.13,164.85,1.31,7.94,.3,10.81,wood);
    slab(k*1.13,168.78,1.52,.35,.26,10.8,0x804629);
    slab(k*23.01,165,5.57,7.69,9.96,1.26,copper)
   });
   for(let side of [-1,1]){
    slab(k*(18+2.14*side),166.91,.23,4.54,.21,10.86,0x735039);
    slab(k*(18+2.07*side),169.23,.075,.119,.41,9.84,0xf7d185)
   }
   slab(22.63*k,165,5.99,8.27,10.98,.69,0x956141);
   slab(k*12.87,165,25.5,8,11.87,.52,copper,0,0xbe845b);
   slab(k*12.8,168.97,25.55,.3,11.14,.84,0x87492c);
   slab(k*9,169.18,13,.15,11.15,.07,0xffc060);
   slab(k*23,168.84,4,.17,9.92,.12,0xffc060);
   for(let i=0;i<3;i++){
    slab(k*1.3,163+i*2.57,.64,.64,.28,1.32,0x4d4641);
    slab(k*1.3,163+i*2.57,.58,.58,1.6,.12,0xf7d185)
   }
  }
  slab(0,165,51.84,8.04,11.11,1.04,0x995432);
  for(let j=0;j<9;j++)slab(0,161.4+j*.88,51.54,.48,10.79,.32,j%2?0xd19a62:0xb6754f);
  for(let k of [-1,1])for(let j=0;j<3;j++)slab(k*9,162.4+j*2.27,13,.28,10.63,.17,0xffc060);

  // Coursed basalt panel, engraved aluminum divider and patinated emblem.
  withFinish(15,()=>{
   slab(39,167.98,26,.26,.35,10.5,0x655147);
   for(let i=0;i<15;i++)for(let j=0;j<7;j++)slab(27.88+j*3.705,168.12,3.69,.11,.4+i*.69,.679,[0x806251,0x785f50,0x80675a,0x765a4a,0x7a6253][Math.floor(5*rnd())]);
  })
  slab(38.55,168.22,.11,.1,4.84,4.2,0xded3c5);
  function nasa(X,Y,Z,r,ang=0){
   withFinish(9,()=>{
   const p=(x,z,b=0)=>axis(X,Y,r*x,b*r,ang,Z+r*z);
   for(let j=0;j<42;j++){
    let a=tau*j/42,b=tau*(j+1)/42;
    tri(p(0,0),p(cos(a),sin(a)),p(cos(b),sin(b)),0x0d3c82);
    let x=rnd()-.5,z=rnd()-.5;
    if(x*x+z*z<.207)tri(p(2*x,2*z,.01),p(2*x+.036,2*z,.01),p(2*x,2*z+.038,.01),0xd4d8de);
    const op=t=>p(.6*cos(t)-.24*sin(t),-.78*cos(t)-.18*sin(t),.021);
    azBeam(op(a),op(b),r*.011,0xe3e1d6);
   }
   tri(p(-1,-.76,.026),p(.94,.77,.026),p(.04,.2,.026),0xcb3c32);
   tri(p(-1.01,.03,.035),p(.38,.13,.035),p(1.17,.8,.035),0xca352b);
   signage('NASA',...p(0,-.038,.06),1.64*r,.5*r,ang,0xffffff)
   })
  }
  nasa(33,168.22,6.99,2.49);
  azLetters('FLAGSTAFF, ARIZONA',39,168.32,2.47,17,.97,0xf7d185);
  withFinish(9,()=>{
  tri([41.95,168.29,4.48],[44.35,168.29,9.72],[46.75,168.29,4.48],beige);
  tri([42.38,168.36,4.88],[44.35,168.36,8.9],[46.32,168.36,4.88],0x292737);
  tri([41.93,168.41,4.48],[44.34,168.41,5.9],[46.76,168.41,4.48],0x795f4f);
  tri([43.16,168.49,5.54],[44.35,168.49,8.5],[45.55,168.49,5.54],0xb5b3b3);
  });
  azFlag(54,163,36);azFlag(54,163,29.64,1);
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
  withFinish(14,()=>slab(0,-109,60,12,0,24,0x597688));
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
    if(y>152&&x*k<73||Math.abs(x*k-146)<6&&y<151)continue;
    let r=.5+1.57*rnd();
    withFinish(15,()=>dome(x,y,r*1.28,r,r*.88,n%3?rock:0xad8d71,rnd()*pi,.17,6,2))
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
    if(X< -69&&X> -215&&Y>76&&Y<95)continue;
    withFinish(15,()=>dome(X,Y,s,s*.78,s*(.38+rnd()*.52),c[i%4],a,.15,6,2));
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
   for(let j=0;j<5;j++)flat(k*(5+j*2.1),139,1.16,5,0xe1daca,0,.42);
   for(let j=0;j<20;j++)flat(k*14.95,142+j*6,.17,4.2,0xe6e1dc,0,.355);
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

  }

  // The high bay has a continuous band of blue displays visible
  // above the dark lower mullions, with a globe in the center bay.
  const screen=atelier(146,75.24,0);
  for(let k of [-1,1]){
   azBeam([146+k*47,75,.4],[146+k*55,80,19],1.4,wood);
   azBeam([146+k*43,75,.4],[146+k*54,80,19],.42,copper);
   screen.box(k*50,1,6.4,2.6,.36,2.1,0x997259);
   for(let j=0;j<5;j++){
    const r=j/5,t=(j+1)/5;
    const frame=(f,y=0,z=0)=>screen.p(k*(45.5+7.3*f),y+2.5*f,.48+18.5*f+z);
    withFinish(12,()=>quad(frame(r),frame(t),frame(t,0,2.6),frame(r,0,2.6),copper));
   }
  }
  withFinish(18,()=>{
   for(let k=-4;k<=4;k++){
    const x=k*8.47;
    screen.box(x,.65,8.31,.26,8.1,7.86,k%3?0x0c3561:0x0b2c51);
    for(let j=0;j<4;j++)screen.box(x,.815,8,.05,8.93+j*1.58,.064,0x2b5981);
    if(!k)continue;
    for(let j=0;j<15;j++){
     const r=rnd();
     screen.box(x-3.28+6.53*rnd(),.842,.31+1.05*r,.055,9.2+rnd()*5.64,.061+.22*r,j%3?0x5187a9:0xd2dede);
     if(j<10){
      const h=1.81*r+.36;
      screen.box(x-3.4+j*.72,.85,.34,.078,8.39,h,j%3?0x65aaec:0xd5b57a);
     }
    }
   }
   const globe=(t,r)=>screen.p(4.69*r*cos(t),.932+.33*(1-r*r),9.5+4.69*r*sin(t));
   for(let i=0;i<40;i++){
    let a=i*pi/40,b=(i+1)*pi/40;
    for(let j=0;j<9;j++){
     const r=j/9,R=(j+1)/9;
     const ocean=[0x185089,0x1163a1,0x2380c1,0x3d99d6,0x53b3e8,0x65bcef,0x9ad2fa,0xaddbf1,0xe3f6ff][j];
     const cloud=sin(9*r+5*a)*cos(r*6-13*a)>.25;
     quad(globe(a,r),globe(b,r),globe(b,R),globe(a,R),cloud&&j<8?0xb3c7bc:ocean)
    }
   }
   screen.box(0,1.04,12.9,.041,9.22,.34,0x4e87a9);
   for(let k of [-1,1])screen.box(k*21,.91,31.9,.09,15.69,.083,0x89c5e0)
  });
  for(let j=-9;j<=9;j++){
   const x=4.24*j;
   screen.box(x,1.61,.26,.36,.36,17.96,0x443f3d);
   if(j%2===0)screen.box(x,1.88,.12,.068,.35,17.97,0xc39465)
  }
  for(let z of [4.2,8,16.2])screen.box(0,1.5,76.54,.56,z,.27,0x494342);
  for(let k of [-1,1])for(let j=0;j<3;j++){
   const x=k*(1.78+3.61*j);
   screen.doors(x,1.93,2,.39,3.38);
   if(j===2)screen.box(x,2.6,.17,.17,.4,5.47,0x4d4743)
  }

  // Observatory shell and equatorial shutter.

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
     withFinish(15,()=>dome(x+rnd()*7,y+1.25*n,r,1.12*r,.54*r,j%2?0x827b58:0x665c3e,rnd()*pi,.27,6,2))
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

  function pocketGarden(x,y,w,d,n,dry=false){
   for(let i=0;i<n;i++){
    const x0=x+w*(rnd()-.5),y0=y+d*(rnd()-.5),s=.68+rnd()*.59;
    const variant=rnd();
    const hue=variant<.34?0x748347:variant<.58?0x8c9948:variant<.83?0x5e803f:0xceaa64;
    for(let j=0;j<14;j++){
     const t=j*2.39996+i,r=(.26+.07*rnd())*s,b=.08+.08*rnd();
     const p=(u,v,z)=>axis(x0,y0,u*s,v*s,t,z);
     let H=(.42+.57*rnd())*s;
     let a=p(r,0,H+.34),l=p(.26,-b,.32+.28*H),g=p(.26,b,.32+.28*H);
     tri(p(0,0,.28),l,g,hue,.71);tri(l,g,a,hue,.97);
     if(!dry&&variant>.62&&j%3===0){
      const A=i%3===0?0xd69aba:i%2?0xd7bf56:0xe5dec4;
      tri(a,p(r,.11,.46+H),p(r+.09,-.04,.49+H),A)
     }
    }
   }
  }

  // Ponderosa and agave margins, rear approach, entrance landscape lighting.
  flat(0,219,116,100,0x9d8265,0,.096);

  for(let k of [-1,1]){

   for(let y=169;y<285;y+=3.8){
    const x=(28+Math.min(31,Math.max(0,205-y)*.32))*k;
    for(let i=0;i<7;i++){
     let X=x+k*(4+rnd()*21),Y=y+2.9*rnd(),r=.39+rnd()*1.6;
     shrub(X,Y,.16,r*1.5,r*.86,i%3);
     if(i===0)dome(X+3,Y,.89*r,.66*r,.63*r,i%2?rock:0x826552,0,.18,7,3);
    }
    if(y>219||k<0)tree(x+k*(5+rnd()*27),y,1.2+rnd()*.82)
   }
   for(let j=0;j<30;j++){
    let y=172+rnd()*28;
    shrub(k*(.35+rnd()*1.36),y,.33,1.72,.48+.95*rnd(),j%2);
    shrub(k*(27.4+33*rnd()),171+7*rnd(),.25,2,1.25,j%2);
   }
   for(let j=0;j<16;j++){
    let y=175+j*7.6;
    slab(k*15.6,y,.42,7.6,.2,.29,0xd4c4aa);
    slab(k*20.4,y,.27,7.6,.2,.26,0xc8b499);
   }
   for(let j=0;j<8;j++){
    let x=k*(27.2+j*4.68);
    withFinish(11,()=>slab(x,168.49,.94,.14,.39,.18,0xffc366));
    slab(x,169.27,.54,.36,.2,.29,0x24292b);
   }
   pocketGarden(k*40,175,28,5.8,100,true);
   for(let j=0;j<86;j++){
    const x=k*(16.53+2.76*rnd()),y=174.3+j*.692;
    const h=.4+rnd()*.43;
    shrub(x,y,.27,h*1.73,h,j%4===1?0:1);
    if(j%3===0)dome(x+.35*k,y,.54,.49,.32,j%4?0x938171:0xab9279,rnd()*pi,.23,6,3);
   }
   for(let j=0;j<40;j++){
    let x=k*(24+34*rnd()),y=170+3.6*rnd();
    shrub(x,y,.35,1.79,.94+rnd()*.44,j%2?0:1);
    if(j%6===0){
     withFinish(11,()=>slab(x,y-.43,.29,.29,.44,.33,0xf7d185));
     slab(x,y-.43,.42,.42,.77,.079,0x453126);
    }
   }
   drift(k*22,-65,8,8,22,true);
   pocketGarden(k*21,-60,13,5,53,true);
   for(let y=-47;y<55;y+=18){
    shrub(42*k,y,.33,3.5,1.7,3);
    tree(40*k,y+.9,.81);
   }
   for(let j=0;j<3;j++){
    let x=k*(3.16+j*4.18);
    withFinish(14,()=>slab(x,-102.1,4.03,.28,1.14,3.42,0x244057));
    for(let n of [-1,1])slab(x+n*.19,-101.84,.08,.13,1.73,1.72,0xc59861)
   }
   for(let j=0;j<9;j++)slab(k*(3.2+j*3.2),-101.25,.3,.48,.5,4.88,0x8f6641);
   for(let j=1;j<7;j++)slab(k*23,-92.86+1.02*j,7.2,.43,.33,.46,0x937a5d)
  }
  slab(0,-93,30,.86,5.51,1.3,0x533c2d);
  signage('UNITED STATES SPACE ACADEMY',2.71,-92.53,6.2,20.5,.88,0,0xf7e4bb);
  for(let i=0;i<54;i++){
   let a=i*tau/54;
   let p=t=>[3.26*cos(t),-73+3.26*sin(t),10.1];
   azBeam(p(a),p(a+.116),.079,0xe9b45b)
  }
  withFinish(12,()=>dome(0,-73,3.29,3.29,3.31,0xb47c3f,0,10.1,32,12));
  // Leading course of low granite steps, broad sun-catching reflecting basin.
  for(let i=0;i<3;i++)arc(0,-73,21.2+i*.54,.58,.31,.47-i*.14,0xa19a8d,0,pi,0xc7b198);
  disk(0,-73,14,14,.784,.22,0x817368,0,0x599598);
  withFinish(5,()=>disk(0,-73,13.68,13.68,1.012,0,0x588886));
  arc(0,-73,14,.51,.87,.32,0xa88769);
  pocketGarden(30,-49,15,4,82,true);
  for(let [x,y,a,c] of [[11.8,184,pi,0x334254],[6.3,151,pi,0xddd8ca],[-11.7,179,0,0xe1dedc],[-7,262,0,0x5c5a51],[55,114,-1.53,0x715642],[-66,110,-1.55,0xbabfbe]])motorcar(x,y,.34,a,c);

  // Retain sight lines across the masonry and both entry signs.
  for(let i=trees.length-1;i>=0;i--){
   const [x,y,r]=trees[i];
   if(y>158&&y<272&&x>16&&x<50+.13*(262-y)||y< -55&&y> -83&&x>10&&x<35)trees.splice(i,1);
  }
  for(let j=0;j<23;j++)tree(63+rnd()*17,164+rnd()*61,1.19+.56*rnd());

  // Complete the divided drive where it curves back out through the
  // pines. The far end meets the diagonal road in the aerial photograph.
  const approach=[[0,261],[0,282],[-2,305],[-9,326],[-19,347],[-34,366],[-56,384],[-82,397],[-112,406],[-151,411],[-197,415],[-238,423],[-271,439],[-300,462]];
  function follow(points,d){
   return points.map(([x,y],i)=>{
    const a=points[Math.max(i-1,0)],b=points[Math.min(i+1,points.length-1)];
    const t=Math.atan2(b[1]-a[1],b[0]-a[0]);
    return [x+d*sin(t),y-d*cos(t)]
   })
  }
  azWalk(approach,39,0x997654,.16);
  azWalk(approach,31.1,road,.295);
  azWalk(approach,5,0x826b45,.32);
  for(const k of [-1,1]){
   azWalk(follow(approach,15.4*k),.69,beige,.33);
   azWalk(follow(approach,2.54*k),.37,0xd3b379,.348);
   azWalk(follow(approach,18*k),4.4,0xbda988,.312);
   for(let i=1;i<approach.length;i++){
    const a=approach[i-1],b=approach[i],t=Math.atan2(b[1]-a[1],b[0]-a[0]),len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let j=1.4;j<len;j+=3.4){
     const pt=v=>axis(...a,j,k*v,t).slice(0,2);
     shrub(...pt(1.15),.34,1.67,.77,j%3<1?0:1);
     if(j%10<3.4)flat(...pt(8.8),3.1,.19,0xe2d9ba,t,.366);
     for(let m=0;m<3;m++){
      const r=1.31+1.24*rnd(),q=pt(22.8+rnd()*14.8);
      shrub(...q,.21,r*1.63,r*.76,m===0?2:1);
      if(m===1)tree(...pt(27+rnd()*30),1.01+rnd()*1.46)
     }
    }
   }
  }
  // Rounded ends of the planted medians. Keep the sidewalk openings
  // at each gate pier clear all the way through the masonry.
  flat(0,219,5.5,86,road,0,.301);
  flat(0,181,5.7,42,beige,0,.318);
  flat(0,181,4.98,42,0x866e51,0,.336);
  flat(0,247,5.7,31,beige,0,.32);
  flat(0,247,5.01,31,0x866e51,0,.34);
  for(const [y,q] of [[202,1],[231,-1]]){
   arc(0,y,2.69,.34,.33,.16,beige,q>0?0:pi,q>0?pi:tau);
   disk(0,y,2.53,2.53,.33,0,0x866e51);
   for(let j=0;j<10;j++)shrub((rnd()-.5)*3,y+q*(rnd()+.1),.39,1.32,.64,j%3)
  }
  for(let j=0;j<6;j++)dome((rnd()-.5)*2.43,193+j*1.51,1.21,.94,.65+.77*rnd(),j%2?rock:0x795d45,rnd(),.31,6,2);
  for(let j=0;j<37;j++)shrub((rnd()-.5)*3.8,232+j*.8,.35,2.1,.61+.49*rnd(),j%2);
  for(let k of [-1,1]){
   for(let j=0;j<5;j++){
    flat(k*(6+j*1.9),159.4,.94,3.47,0xe6dbc6,0,.391);
    flat(k*40.7,106.4+j*2.02,3.82,.92,0xe0d0b7,0,.395)
   }
   for(let y=144;y<172;y+=4.02){
    const u=21.53+Math.max(0,164-y)*.29;
    slab(k*(u-1.33),y,.19,.19,.246,1.31,steel);
    slab(k*(u-1.33),y,.19,.19,1.56,.17,0xf7d185);
    lampPool(k*(u-1.33),y,2.36,.8)
   }
   // Dense dry garden at the gate, with copper-edged terraces and
   // isolated stands of ponderosa behind the low desert plants.
   for(let row=0;row<5;row++){
    const p=[];
    for(let i=0;i<=18;i++)p.push([k*(26.7+i*2.55),171.8+row*4.05+1.8*sin(i*.43+row*.46)]);
    azWalk(p,3.95,0x967253,.186+row*.003);
    for(let i=0;i<55;i++){
     const u=rnd()*44,x=k*(27.4+u),y=171.2+4*row+3.3*rnd()+1.63*sin(u*.171+row*.45);
     const r=.86+rnd()*1.32;
     shrub(x,y,.256,r*1.54,r*.83,i%8===1?2:i%3===1?0:1);
     if(!(i%11))dome(x,y+1.09,r*.79,r*.68,r*.52,i%2?rock:0x8b694b,rnd(),.21,6,2)
    }
   }
   for(let j=0;j<16;j++){
    const x=k*(28.4+j*2.34);
    slab(x,168.95,.36,.4,.3,.42,0x41332b);
    slab(x,168.94,.25,.35,.7,.18,0xffc060);
    lampPool(x,169.57,2.73,.94)
   }
   for(let j=0;j<37;j++){
    const x=(32+rnd()*29)*k,y=192+rnd()*67;
    if(k<0&&j%3===0||Math.abs(x)>51&&y<204)tree(x,y,.82+.91*rnd());
    for(let f=0;f<5;f++)shrub(x+rnd()*4,y+rnd()*5,.21,2.18+rnd(),1+rnd(),f%3)
   }
   // Curbs follow the motor court into the parking accesses. The
   // north walk, perimeter path and the two service yards now join.
   const drive=[[k*35,110],[k*109,113],[k*200,115],[k*250,100],[k*262,51],[k*267,-206],[k*231,-234],[0,-234]];
   for(let s of [-1,1])azWalk(follow(drive,6.62*s),.54,0xbca582,.335);
   for(let v of [-110,-158,-196]){
    link(k*241,v,k*267,v,9.37,road,.297);
    for(let j of [-1,1])link(k*244,v+4.77*j,k*258,v+4.77*j,.36,beige,.32)
   }
   azWalk([[k*56,71],[k*87,89],[k*200,89],[k*231,81],[k*249,55],[k*249,9],[k*246,-80],[k*207,-82]],4.8,0xd4bca1,.309);
   azWalk([[k*237,9],[k*249,9],[k*263,9]],5.7,stone,.321);
   azWalk([[k*53,-81],[k*70,-94],[k*97,-94],[k*152,-94],[k*219,-94],[k*229,-99]],4.4,beige,.32);
   azWalk([[k*53,-80],[k*75,-81],[k*96,-94],[k*96,-172],[k*95,-190]],3.9,0xcbb297,.32);
   azWalk([[k*72,-173],[k*106,-173],[k*110,-190]],3.7,stone,.29);
   azWalk([[0,-164],[0,-176],[k*90,-176],[k*111,-174]],5.1,beige,.35);
   link(k*25,-219,k*25,-235,8.8,road,.323);
   link(k*25,-219,k*25,-214,8.8,road,.323);
   for(let y of [-75,10])for(let i=0;i<6;i++)flat(k*(256+i*2.22),y,1.06,4.1,0xe4d6b6,0,.385);
   for(let i=0;i<9;i++){
    const x=k*(47+i*19),y=84+(i%2)*1.8;
    bollard(x,y,1.11);
    lampPool(x,y,2.8,.76);
    for(let j=0;j<8;j++)shrub(x+k*(3+rnd()*11),y+6*rnd(),.33,1.88,.81+.67*rnd(),j%3)
   }
   for(let i=0;i<8;i++){
    const x=(73+i*23)*k;
    for(let j=0;j<14;j++)shrub(x+12*rnd(),-90+rnd()*5,.29,1.72,1.1,j%3);
    for(let j=0;j<13;j++)shrub(x+11*rnd(),2+rnd()*3,.27,1.71,.74,j%3)
   }
   for(let y=-55;y<65;y+=13.75){
    const x=60*k;
    for(let i=0;i<12;i++){
     const r=.63+.79*rnd();
     shrub(x+1.06*sin(y)+rnd()*4,y+10.8*rnd(),.34,r*2,r,i%6===0?2:i%2)
    }
    for(let j=0;j<9;j++)shrub(k*(43+3*rnd()),y+9*rnd(),.29,1.74,1.07,j%3);
    lampPool(k*57,y,3.83,.76)
   }
   // A second row of taller pines visually closes gaps into the forest.
   for(let j=0;j<118;j++){
    tree(k*(6+rnd()*320),-292-rnd()*145,1.28+1.3*rnd());
    tree(k*(318+55*rnd()),-255+409*rnd(),1.11+1.36*rnd())
   }
  }

  // Open a clear approach to the Moon Yard façade.
  for(let i=trees.length-1;i>=0;i--){
   let [x,y]=trees[i];
   if(y>=68&&y<150&&x>102&&x<186)trees.splice(i,1)
  }
  withFinish(3,()=>flat(146,91,14,34,0xc4aba1,0,.436));
  withFinish(7,()=>slab(146,78,23,10,5.68,.63,0x765046));
  for(let k of [-1,1]){
   slab(146+10*k,81,.34,.34,.39,5.61,0x434249);
   for(let j=0;j<15;j++){
    shrub(146+k*(9.36+1.18*sin(j)),81+j*1.73,.36,2.34,1.27,j%4);
    if(!(j%4))tree(146+k*16,83+j*1.86,.77)
   }

  }
  slab(146,82.85,20,.5,5.11,1.93,0x554744);
  signage('MOON YARD',146,83.17,6.06,10.97,1.13,0,0xffebc9);
  // Bronze hour scales, pinions and stone plinth for the armillary.
  withFinish(12,()=>{
   for(let j=0;j<96;j++){
    const a=j*tau/96,h=j%8?.31:.66;
    azBeam([(7.28-h)*cos(a),-72.78,11+(7.28-h)*sin(a)],[7.36*cos(a),-72.78,11+7.36*sin(a)],j%8?.036:.067,0xe7bc77,5)
   }
   for(let a of [-.47,.74,1.87]){
    const p=t=>[3.32*cos(t)*cos(a),-73+3.32*cos(t)*sin(a),10.1+3.37*sin(t)];
    for(let j=0;j<40;j++)azBeam(p(j*tau/40),p((j+1)*tau/40),.05,0xd5a75f)
   }
   for(let a of [-1.08,-.54,0,.54,1.08])arc(0,-73,3.34*cos(a),.085,10.1+3.32*sin(a),.083,0xe1ac58);
   azBeam([-.4,-73,2.33],[.5,-73,6.98],.56,0xbe8553,9)
  });
  for(let i=0;i<27;i++){
   const t=i*2.4;
   shrub(30+5.4*cos(t),-43+2.1*sin(t),.29,1.99,1.16,i%2?1:2)
  }
  for(let k of [-1,1]){
   withFinish(15,()=>slab(k*23,-92.63,8.3,.35,.27,3.76,0x885e45));
   for(let i=0;i<23;i++){
    const x=k*(17+14*rnd()),y=-87+7*rnd();
    shrub(x,y,.44,1.86,1.44,i%3===0?2:1);
   }
   for(let i=0;i<9;i++)shrub(k*(3.2+i*1.35),-56.8+.5*sin(i*.6),.74,1.28,.66,i%3?0:2);

  }

  // Footlights, thresholds and the shadow from the observation deck.
  for(let k of [-1,1]){
   for(let i=0;i<8;i++)lampPool(k*(27.2+i*4.68),169.7,3.8,.77);
   for(let i=0;i<10;i++)lampPool(k*20,180+i*8,1.69,.49);
   lampPool(k*17.9,168,4.27,.68);
   lampPool(k*10,164.83,5.08,.43);
   lampPool(k*11,-96.45,6.49,.65)
  }
  for(let j=0;j<16;j++)marks.push([175.43,18.3+j*3.52,3.72,4.31,.57]);
  // Low return walls fan into the pines on each side of the gate.
  for(const k of [-1,1]){
   const x0=62.73*k,y0=165.13;
   for(let j=0;j<6;j++){
    const section=atelier(x0+k*(4.5+8.9*j),y0+1.32*j,k*.146);
    const h=9.4-j*1.34;
    section.box(0,0,9.17,1.24,.24,h,wood);
    for(let i=-2;i<=2;i++)section.box(i*1.79,.64,1.72,.26,.24,h-.14,0x885138);
    section.box(0,0,9.22,1.6,h+.16,.19,0xba885d);
    for(let i=0;i<9;i++)section.bush((rnd()-.5)*9,1.93+2*rnd(),.71+rnd(),.24,i%3)
   }
   for(let j=0;j<60;j++){
    const x=(62+rnd()*146)*k,y=183+rnd()*55;
    tree(x,y,.74+rnd()*1.33);
    for(let i=0;i<8;i++)shrub(x+rnd()*8-4,y+rnd()*7,.17,1.4+rnd()*2.56,1.13+rnd()*.54,i%2)
   }
   for(let j=0;j<27;j++){
    const x=k*(37+42*rnd()),y=205+64*rnd();
    for(let i=0;i<9;i++)shrub(x+rnd()*5,y+4*rnd(),.21,1.81+rnd(),.84+rnd()*.76,i%3)
   }
   // Flagstaff's two side gardens carry a narrow strip of gravel
   // and a single timber bench facing the motor court.
   for(let j=0;j<17;j++){
    const x=k*(75+j*8.78),y=95+.025*j;
    for(let i=0;i<14;i++)shrub(x+6.5*rnd(),y+6*rnd(),.22,.95+1.3*rnd(),.53+rnd()*.66,i%3);
    if(j%4===1){seat(x,y-2,0);bollard(x+2.11,y-1.84,1.38)}
   }
   for(let j=0;j<4;j++)tree(k*(40+7*j),174+j*8.7,.79+.38*rnd());
   for(let j=0;j<3;j++){
    const y=29+j*11;
    for(let i=0;i<13;i++)shrub(k*(53.4+4.2*rnd()),y+9.2*rnd(),.23,1.12+rnd(),.69+rnd()*.58,i%3)
   }
  }
  // Follow the curve of the roundabout, with protected crossings to
  // the quad and the Moon Yard forecourt beyond the north lane.
  const ovalLane=t=>[31*cos(t),111+19*sin(t)];
  for(let j=0;j<38;j++){
   const t=tau*j/38;
   link(...ovalLane(t),...ovalLane(t+.089),.23,0xe5d8b9,.367);
   for(let i of [-1,1]){
    const a=j*pi/38,pt=b=>[i*25.91*cos(b),111+15.87*sin(b)];
    link(...pt(a),...pt(a+.083),.24,0xd5bc90,.62)
   }
  }
  for(let x of [-145,146]){
   for(let j=0;j<6;j++)flat(x,108.47+2.16*j,5.1,.91,0xe8dcca,.033*Math.sign(x),.374);
   azWalk([[x,89],[x,106]],5.8,beige,.382);
   azWalk([[x,121],[x,142],[x+7.2,151.3]],5,beige,.374);
   for(let k of [-1,1]){
    for(let j=0;j<14;j++){
     shrub(x+k*(4.4+1.72*rnd()),122+1.46*j,.27,1.36+rnd()*.79,.68+rnd()*.49,j%3);
     if(j%4===0)bollard(x+3.3*k,123+j*1.54,.98)
    }
   }
  }
  // Continuous curb to the observatory service door. The steel
  // instrument hatch is set into the near side of the revolving dome.
  for(let k of [-1,1]){
   const q=t=>[-153+k*2.17,-142+16.24*cos(t),8+15.23*sin(t)];
   for(let i=0;i<33;i++){
    const a=pi*i/33,b=pi*(i+1)/33;
    azBeam(q(a),q(b),.17,0xc8c8ca);
    if(k<0){
     const p=t=>[-153+2.17,-142+16.24*cos(t),8+15.23*sin(t)];
     withFinish(7,()=>quad(q(a),q(b),p(b),p(a),0x5f6670));
     const r=(t,d)=>[-153+d,-142+16.32*cos(t),8+15.32*sin(t)];
     for(let d of [-.71,.71])withFinish(7,()=>quad(r(a,d-.61),r(a,d+.61),r(b,d+.61),r(b,d-.61),0x959a9c))
    }
   }
   for(let j=0;j<8;j++){
    const x=-153+k*(19.6+rnd()*4.3),y=-151+4.44*j;
    shrub(x,y,.41,2.12,.98+.71*rnd(),j%3)
   }
   for(let j=0;j<6;j++){
    const x=-153+k*(5.2+j*1.8),y=-121.8-2.3*sin(.38*j);
    for(let i=0;i<14;i++)shrub(x+rnd()*1.62,y+3.34*rnd(),.32,1.64,.71+.6*rnd(),i%3)
   }
   bollard(-153+k*3.3,-119.81,1.04)
  }
  // The middle of the quadrangle opens onto two curved entry gardens.
  // Keep the long sightline to the armillary clear between the pines.
  for(const k of [-1,1]){
   const edge=[[k*2.34,86],[k*4.3,79],[k*10.1,72],[k*19,67],[k*30,64],[k*42,63],[k*53,66],[k*68,69],[k*91,69]];
   azWalk(edge,5.67,0xdec9ab,.358);
   azWalk([[k*37,87],[k*30,82],[k*27,72],[k*24,65],[k*23,61]],4.55,0xd5bea1,.363);
   azWalk([[k*86,76],[k*85,84],[k*82,93],[k*80,105]],5.4,beige,.347);
   for(let j=0;j<8;j++){
    const x=k*(8+8.5*j),y=76+4.2*sin(.92*j);
    if(j<2||j>=3){
     disk(x,y,4.3,3,.245,.45,rock,0,0x836c51,14);
     if(j%2)tree(x,y,.56+.19*rnd());
     for(let m=0;m<12;m++){
      const r=2.57*rnd(),t=rnd()*tau;
      shrub(x+1.33*r*cos(t),y+r*sin(t),.68,1.86,1.14+.43*rnd(),m%3)
     }
    }
    if(j%2)seat(k*(8.6+j*5),58,pi);
    bollard(k*(5+j*6.2),60,1.12);
    lampPool(k*(5+j*6.2),60,3.2,.92)
   }
   for(let j=0;j<3;j++){
    const x=k*(22+j*12.4);
    azWalk([[x,81],[x+k*4,85],[x+k*7,101]],3.66,beige,.346);
    drift(x,94,5,3,11,true)
   }
   for(let j=0;j<5;j++){
    const x=k*(38+j*6),y=132+2.8*sin(j*1.47);
    tree(x,y,.62+rnd()*.51);
    for(let m=0;m<19;m++)shrub(x+rnd()*6-3,y+rnd()*6-3,.25,2.2,.91+rnd(),m%3)
   }
   // Side garden paths, accessible ramps and service platforms.
   azWalk([[k*39,-62],[k*42,-72],[k*37,-89],[k*24,-100],[k*15,-101]],5.64,0xc0a58a,.394);
   for(let j=0;j<7;j++){
    let x=k*(19.5+j*1.6);
    slab(x,-99,.21,.25,.34,4.98,steel);
    if(j%3===0)slab(x,-98.8,.29,.095,4.53,.41,0xffc060)
   }
   for(let j=0;j<9;j++){
    const y=-41+j*11.4;
    slab(37*k,y,1.73,10.41,.24,.14,0x969451);
    for(let m=0;m<6;m++)shrub((38.62+rnd()*3)*k,y+9*rnd(),.31,1.53,.64+rnd()*.5,m%3)
   }
   // Boardwalks flanking the observation courtyard and the service quad.
   const x=k*151;
   link(x,-84,x,-168,4.75,0xd0bba0,.435);
   link(x-32,-139,x+32,-139,4.43,beige,.432);
   link(x-28,-97,x+28,-97,4.92,beige,.41);
   for(let i=0;i<10;i++){
    const y=-99-i*6.52;
    for(let side of [-1,1]){
     bollard(x+side*24,y,.99);
     for(let j=0;j<5;j++)shrub(x+side*(23+6*rnd()),y-6*rnd(),.32,1.35,.61+rnd()*.47,j%3);
     if(i%3===0)seat(x+side*20,y,side*pi/2)
    }
   }
   for(let z of [4.68,8.85,12.54])for(let i=-4;i<=4;i++){
    slab(x+i*11,-186,9.77,.16,z,.35,0x876d56)
   }
  }
  for(let i=0;i<17;i++){
   const radius=19.88+i*.075,a=i*pi/8.5;
   slab(-153+radius*cos(a),-142+radius*sin(a),3.3,.29,.41,.18,0x977256,a+pi*.5);
   if(!(i%2))bollard(-153+18.9*cos(a),-142+18.9*sin(a),.99)
  }
  arc(-153,-142,17.65,3.71,.349,.086,beige);
  arc(-153,-142,15.2,.36,7.62,.35,0x55595e);
  for(let i=0;i<18;i++){
   const a=i*tau/18;
   const p=t=>[-153+16.06*cos(t)*cos(a),-142+16.06*cos(t)*sin(a),8+15.1*sin(t)];
   for(let j=0;j<9;j++)azBeam(p(j*pi/18),p((j+1)*pi/18),.086,0xc3c1bd);
   withFinish(12,()=>slab(-153+15.37*cos(a),-142+15.37*sin(a),.72,.51,.43,6.04,0x756458,a+pi/2))
  }
  const observatory=atelier(-153,-126.82);
  observatory.doors(0,0,2,.424,3.18);
  observatory.box(0,1.1,7.68,2.63,4.47,.27,0x8d6947);
  for(let y of [-152,-129])for(let x of [140,164]){
   shelter(x,y,11.8,6.1);
   seat(x,y-1,0);seat(x,y+1,pi);
   slab(x,y,4.1,.94,.38,.84,0x947153)
  }
  // Low library terrace. Its glass corner, wood fins, tables and deep
  // shades are visible between the conifers on the west of the lawn.
  const library=atelier(-144,77,0);
  library.pad(0,4.11,129,10,.324,0xcab79c);
  for(let i=-6;i<=6;i++){
   let x=i*9.25;
   library.box(x,.44,.37,.52,.33,12.04,0x4d4640);
   library.box(x,.82,.14,.13,2.05,9.94,0xc4976a);
   if(i%2===0){
    library.box(x,2.62,7.79,6.08,4.07,.31,0x806043);
    library.box(x,5.57,7.82,.19,4.1,.12,0xffc060);
    for(let k of [-1,1])library.box(x+k*3.42,4.91,.14,.16,.34,3.81,steel)
   }
  }
  for(let x of [-47,0,46])library.doors(x,.56,4,.332,3.23);
  for(let j=0;j<6;j++){
   const x=-177+j*12.8;
   if(j!==3){
    disk(x,80.9,1.08,1.08,1.16,.12,0xa46f46);
    disk(x,80.9,.12,.12,.33,.87,steel);
    for(let k of [-1,1])seat(x,80.9+k*1.65,k>0?pi:0)
   }
  }
  for(let k of [-1,1]){
   const loc=atelier(-144+67*k,53,-k*pi/2);
   loc.doors(7,0,4,.312,3.19);
   for(let j=-4;j<=4;j++)loc.box(j*4.75,.19,.37,.74,.31,12.11,0x423e3a);
   loc.box(0,.96,44.6,1.95,6.41,.32,0xcbb595)
  }
  // A rhythm of tall wood fins and continuous bands of exposed roof
  // truss across the atrium. Downlights wash the entrance steps.
  for(let k of [-1,1]){
   for(let j=0;j<11;j++){
    const x=k*(31.68+j*.53);
    slab(x,-98.93,.23,1.73,.35,25.9,j%2?0x965437:0xab6e46)
   }
   for(let j=0;j<7;j++){
    const x=k*(3+j*4.0);
    slab(x,-99.31,.46,6.42,23.27,.83,wood);
    slab(x,-97.24,.42,.54,23.19,.11,0xffc060)
   }
   slab(k*36,-111,1.36,30.65,.39,26.42,cedar);
   slab(k*36,-95.6,.21,.14,1.31,23.81,0xf7d185)
  }
  for(let j=1;j<5;j++){
   const h=4.81*j;
   slab(0,-102.16,59.73,.85,h,.33,0x383537);
   slab(0,-101.66,59.68,.087,h+.25,.096,0xffc060)
  }
  // Planted roundabout with irregular boulders, low light and yuccas.
  for(let i=0;i<118;i++){
   const a=tau*rnd(),r=Math.sqrt(rnd());
   shrub(20.4*r*cos(a),111+10.6*r*sin(a),.62,1.78+rnd()*.62,.69+.68*rnd(),i%3)
  }
  // Keep sweeping vehicle and pedestrian turns clear at the gate and
  // remove billboard vegetation inside the main courtyards.
  for(let i=trees.length-1;i>=0;i--){
   const [x,y]=trees[i],r=Math.abs(x);
   if((x>14&&x<56&&y>168&&y<248)||(y>83&&y<96&&x< -69&&x> -198)||(y>77&&y<105&&Math.abs(Math.abs(x)-145)<4.2)||(y> -442&&y< -273&&r<270&&trees[i][2]>8.74)||(y>60&&y<158&&r>69&&r<157&&trees[i][2]>4.55)||(y>153&&y<262&&r<26.38)||(y>67&&y<110&&r<5)||
      (y>94&&y<129&&r<14)||(x>98&&x<190&&y>64&&y<130)||
      (x> -171&&x< -135&&y> -160&&y< -123)||
      (y> -66&&y<76&&r>71&&r<238&&y>17&&r<213)||
      (y>101&&y<120&&r>32&&r<223))trees.splice(i,1)
  }
  for(let i=gardens.length-1;i>=0;i--){
   const [x,y]=gardens[i],r=Math.abs(x);
   if((x< -73&&x> -218&&y>87&&y<91.2)||(y>80&&y<145&&Math.abs(Math.abs(x)-145)<3.5)||(r>2.81&&r<15.39&&y>145&&y<264)||
      (r>20.71&&r<25.2&&y>160&&y<262)||
      (Math.abs(x-146)<7&&y>77&&y<109))gardens.splice(i,1)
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
   withFinish(color===0xf7d185?11:9,()=>signage(text,x,y,z+height*.5,width,height,0,color))
  }
  function azFlag(x,y,h,mode=0){
   slab(x,y,.38,.38,0,h,0xbac5c8);dome(x,y,.38,.38,.35,0xc5924c,0,h);
   let top=h-.7, w=h*.325;
   const p=(u,v)=>[x+w*u,y+.65*sin(u*7)+.13*v,top-w*.55*v-.84*u+.35*sin(6*u)];
   for(let j=0;j<17;j++)for(let i=0;i<13;i++){
    let c=mode&&id==='philadelphia'?0x16285b:mode?(i<6?(j%3===0?0xd4a859:0xb54132):0x1a3a65):j<7&&i<7?0x133057:i%2?white:0xb3363a;
    withFinish(9,()=>quad(p(j/17,i/13),p((j+1)/17,i/13),p((j+1)/17,(i+1)/13),p(j/17,(i+1)/13),c));if(!mode&&i<7&&j<7&&(i+j)%2===1){let [X,Y,Z]=p((j+.5)/17,(i+.5)/13);tri([X-.094,Y+.19,Z-.06],[X+.094,Y+.19,Z-.06],[X,Y+.19,Z+.115],white)}
   }
   if(mode){
    // Woven delta and orbit on a deep blue standard.
    const q=(u,v,d=.14)=>{let [X,Y,Z]=p(u,v);return [X,Y+d,Z]};
    withFinish(9,()=>{
     for(let s of [-1,1]){
      tri(q(.51,.15),q(.51+.15*s,.81),q(.51,.64),0xf0c27d);
      tri(q(.51,.31,.18),q(.51+.089*s,.699,.18),q(.51,.61,.18),0x2d4168);
      tri(q(.51,.315,.22),q(.51+.033*s,.62,.22),q(.51,.58,.22),0xf6e1a9)
     }
     const L=t=>q(.51+.233*cos(t),.52+.156*sin(t)-.18*cos(t),.23);
     for(let i=0;i<43;i++)azBeam(L(tau*i/43),L(tau*(i+1)/43),.031,0xeac27d);
     for(let [u,v] of [[.6,.32],[.35,.27],[.66,.19],[.39,.43],[.73,.76]]){
      tri(q(u-.014,v+.022),q(u+.014,v+.022),q(u,v-.036),white)
     }
    });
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
    withFinish(panel?15:14,()=>quad(pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),panel?charcoal:glaze,panel?.94:.84));
    let n=panel?7:10;
    if(!panel){
     for(let j=0;j<=n;j++)azBeam(blend(j/n,.01),blend(j/n,1),.23,bronze);
     for(let j=1;j<=21;j++)azBeam(pt(i,j/22),pt(i+1,j/22),.16,j%5===0?0xffc060:0x9d784c);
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
    azBeam(roof(i,0,-1.04),roof(i+1,0,-1.04),.18,0xf7d185);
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
     azLetters(str,X,y+d+2.14,34.7-4*j,str.length*1.47,1.76,0xf7d185);
   }
  }
  portal(0,y0,112,48,20);
  // The published perspective shows two long gallery wings flanking the portal.
  for(let k of [-1,1]){
   block(k*110,-70,102,41,4,0,charcoal,0x6b747d);
   slab(k*110,-50,103,6,19,2.1,bronze,0,charcoal);
   for(let j=0;j<=21;j++)slab(k*(61+4.55*j),-48,.54,1.21,.6,19,bronze);
   for(let j=0;j<4;j++)slab(k*110,-48,101,.52,2+4.3*j,.36,trim);
   link(178*k,-141,178*k,134,11,road,.18);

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
    for(let h of [-1,1]){
     slab(x+16*h,y,.36,35.44,.63,.28,0xa98963);
     slab(x,y+17.62*h,32.4,.29,.64,.26,0xa98963)
    }
   }
   for(let j=0;j<8;j++){
    let y=-8+j*15;
    slab(k*59,y,9,12,.25,.35,0x728140);
    tree(k*59,y,1.28);
    tree(k*72,y-3,1.18);
    disk(k*48,y,.147,.147,.31,4.31,0x353634,0,bronze,9);
    disk(k*48,y,.25,.25,.32,.8,0x373131,0,bronze,10);
    disk(k*48,y,.24,.24,4.51,.72,0xf7d185,0,trim,10);
    for(let j=0;j<4;j++)disk(k*48+.25*cos(j*pi/2),y+.25*sin(j*pi/2),.028,.028,4.47,.8,0x53473d,0,trim,5);
    for(let z of [4.49,4.79,5.13,5.24])disk(k*48,y,.3,.3,z,z===5.24?.135:.066,0x463e39,0,bronze,12);
    dome(k*48,y,.33,.33,.14,bronze,0,5.35,12,3);
   }
   for(let y of [6,47,90,109]){
    let x=k*33;
    // Unbroken streams near each nozzle give way to a fan of glistening droplets.
    for(let j=0;j<28;j++){
     const a=tau*j/28,r=.47+.44*Math.sin(j*7.3)+.18*(j%4),h=(y===109?8.46:y===90?6.21:2.53)+.59*cos(j*1.22)+.25*cos(j*6.29);
     const jet=t=>[x+(.12+r*t)*cos(a),y+(.12+r*t)*sin(a),1.04+4*h*t*(1-t)];
     for(let i=0;i<14;i++){
      const u=.044*i;
      if(i>7&&j%3===0)continue;
      withFinish(i%5===3&&j%3===1?10:13,()=>azBeam(jet(u),jet(u+.045),.043-.0023*i,j%2?0xbcd9dc:0xe5e2ce,3))
     }
     for(let i=0;i<49;i++){
      const u=.34+.65*rnd(),q=.48*(u-.18);
      let [X,Y,Z]=jet(u);
      X+=q*(rnd()-.5);Y+=q*(rnd()-.5);Z+=rnd()*.145;
      const l=.007+.021*rnd();
      withFinish(i%6===1?10:13,()=>tri([X-l,Y-l,Z],[X+l,Y+l,Z-.022],[X,Y,Z+.039+l*1.61],i%2?0xc7e5ef:0xffffff));
     }
    }
   }
   for(let i=0;i<2;i++)azFlag(k*(12.1+i*7.35)-3.1,-10.8+i*2.8,26.8-i*1.43,i);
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
  let base=rect(0,91,20,11,0,.38),upper=rect(0,91,14,9.7,0,11);
  withFinish(15,()=>connect(base,upper,charcoal));quad(...upper,bronze);
  slab(0,91,20.5,11.8,.26,.49,cladding);
  slab(0,91,20.1,11.4,.77,.13,0xf7d185);
  slab(0,91,14.5,10,10.93,.31,bronze);
  slab(0,91,14.35,10,11.28,.11,0xffc060);
  for(let [j,str] of ['UNITED STATES','SPACE','ACADEMY'].entries())azLetters(str,0,96.11+j*.16,8.13-2.86*j,j===0?11.79:j===1?6.7:9.51,j===0?1.28:1.55,0xf7d185);
  for(let k of [-1,1]){
   withFinish(15,()=>tri([-3.8,91+k*2.4,11],[3.8,91+k*2.4,11],[0,91,28],0x242325));
   tri([3.8*k,88.6,11],[3.8*k,93.4,11],[0,91,28],bronze);
  }
  for(let k of [-1,1]){
   plant(k*189,-134,k*189,138,95,14,1.42);
   plant(k*10,-182,k*186,-177,72,13,1.18);
   pocketGarden(k*24,149,47,4,112);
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
   // Dark stone sculpture and tapered gold edging above the inscription.
   azBeam([k*3.8,93.5,11],[0,91.12,28],.118,0xc6a968);
   azBeam([k*10,96.56,.46],[k*7,95.91,11],.27,0xd4ae6e);
   for(let y of [6,47,90,109]){
    let x=k*33;
    for(let q of [2.7,3.3,3.89])arc(x,y,q,.065,.86,0,0x8dbbc6);
    disk(x,y,.37,.37,.81,.43,0xc7b29d,0,0x93d4fc,10)
   }
   // A clipped hedge runs along each of the paired pool walks.
   for(let j=0;j<27;j++){
    let y=-7+j*4.61;
    if(j%4!==0){
     slab(52*k,y,3,4.48,.24,.33,0xbfb194);
     for(let t of [-1,0,1])dome(52*k,y+t*1.29,1.45,1.18,.89,0x61723e,0,.43,9,3)
    }else seat(53*k,y,k*pi/2);
   }
   for(let i=0;i<44;i++){
    let x=k*(.5+i*1.13),y=149+1.27*cos(i*6);
    dome(x,y,.75,1,.76,i%4?0x688041:0x8a7447,0,.16,6,2);
   }
   for(let i=0;i<5;i++){
    drift(k*164,-151+79*i,22,9,21);
   }
   plant(k*201,-84,k*193,150,84,24,1.44);
   plant(k*70,164,k*166,163,39,17,1.12);
  }
  function pocketGarden(x,y,w,d,n,dry=false){
   for(let i=0;i<n;i++){
    const x0=x+w*(rnd()-.5),y0=y+d*(rnd()-.5),s=.68+rnd()*.59;
    const variant=rnd();
    const hue=variant<.34?0x748347:variant<.58?0x8c9948:variant<.83?0x5e803f:0xceaa64;
    for(let j=0;j<14;j++){
     const t=j*2.39996+i,r=(.26+.07*rnd())*s,b=.08+.08*rnd();
     const p=(u,v,z)=>axis(x0,y0,u*s,v*s,t,z);
     let H=(.42+.57*rnd())*s;
     let a=p(r,0,H+.34),l=p(.26,-b,.32+.28*H),g=p(.26,b,.32+.28*H);
     tri(p(0,0,.28),l,g,hue,.71);tri(l,g,a,hue,.97);
     if(!dry&&variant>.62&&j%3===0){
      const A=i%3===0?0xd69aba:i%2?0xd7bf56:0xe5dec4;
      tri(a,p(r,.11,.46+H),p(r+.09,-.04,.49+H),A)
     }
    }
   }
  }

  // Stone pool coping, stainless steel nozzles, recessed LEDs, and fine spray.
  for(let k of [-1,1]){
   for(let y of [6,47,90,109]){
    const x=33*k;
    for(let r of [.5,.78,1.25,2.21])arc(x,y,r,.064,.819,0,0x80989d);
    for(let j=0;j<19;j++){
     let t=j*tau/19,f=cos(t),g=sin(t),h=(y===109?8.29:y===90?5.56:2.62)+rnd()*1.66,r=.69*rnd();
     let A=[x+.18*f,y+.18*g,.96],B=[x+r*f*.72,y+r*g*.72,h];
     withFinish(13,()=>azBeam(A,B,.021,0xd5ecfd));
     for(let i=0;i<7;i++){
      let u=rnd(),a=t+.12*rnd(),R=r*(1+u*rnd())+.3*u,X=x+R*cos(a),Y=y+R*sin(a),Z=.88+(h-.74)*(1-u*u),W=.015+.026*rnd();
      tri([X-W,Y,Z-W],[X+W,Y,Z-W],[X,Y,Z+W*2],j%5===0?0x93d4fc:0xb2c9d4)
     }
    }
   }
   for(let j of [-1,1])for(let i=0;i<3;i++){
    const x=24*k,y=19+40*i;
    azBeam([x+15.88*j,y-17,.86],[x+15.88*j,y+17,.86],.043,0xffc060);
    for(let q=0;q<14;q++){
     withFinish(15,()=>slab(x+16.61*j,y-16.36+2.52*q,1.11,2.48,.75,.19,0xc4ad93));
    }
   }
   // Matched shade trees, planter edges and lower-scale luminaires.
   for(let j=0;j<7;j++){
    const x=60*k,y=1+j*16;
    pocketGarden(x,y,5,8,13);
    if(j<6)tree(66*k,y+3,1.52+.26*rnd());
    for(let i=0;i<4;i++){
     const X=53*k,Y=y+i*2.33;
     slab(X,Y,.29,.29,.35,.37,0xb5a287);
     slab(X,Y,.22,.22,.71,.07,0xffc060)
    }
   }
   pocketGarden(k*25,134,45,5,72);pocketGarden(k*30,141,32,3,48);
   drift(80*k,-24,17,9,16);
   for(let j=0;j<3;j++)slab(35*k,137.42-j*.26,.46,2,.27,.39,0x996f4e);
   // Entrance bronze transoms, uplights and clerestory behind the flags.
   for(let i=0;i<12;i++){
    let X=k*(5+i*4.25);
    slab(X,-30.29,.52,.52,.29,.43,0x382d28);
    slab(X,-30.29,.42,.42,.73,.07,0xffc060)
   }
   for(let j=0;j<4;j++){
    let x=k*(6+j*6);
    azBeam([x,-34.44,8.9],[x,-39.6,14],.12,bronze)
   }
   for(let j=0;j<5;j++){
    const x=k*(65+18*j);
    withFinish(14,()=>slab(x,-48.54,16,2,.7,12.4,glaze));
    for(let i=-2;i<3;i++)slab(x+3.13*i,-47.25,.25,.64,.32,12.85,bronze);
    slab(x,-47.35,16,.65,5,.24,trim);
    slab(x,-47.35,16,.65,11,.14,0xffc060)
   }
  }



  for(let k of [-1,1]){
   for(let j=0;j<46;j++){
    const x=k*(.79+j*.96),y=151.17-4.01*(x/44)**2;
    shrub(x,y,.32,1.45,.55+.24*cos(j),j%4===3?2:3);
    shrub(x,151.82-4.02*(x/43.99)**2,.25,1.01,.39+.16*cos(j*.32),j%2?0:2);
    if(j%5===1){
     slab(x,150.29-4.11*(x/43.99)**2,.5,.37,.4,.19,0x373030);
     slab(x,150.29-4.11*(x/43.99)**2,.48,.28,.6,.08,0xf7d185)
    }
   }
   for(let j=0;j<9;j++){
    const y=-5+14*j;
    for(let i=0;i<12;i++){
     const x=k*(51.7+.77*rnd());
     shrub(x,y+11*rnd(),.48,1.8,.96,i%3===0?2:3)
    }
   }
   for(let j=0;j<6;j++)slab(k*44.7,2.5+j*19.17,.32,.33,.28,.057,0xc5974e);
   for(let i=0;i<4;i++){
    let x=k*(6.43+i*6.58);
    withFinish(14,()=>slab(x,-38.8,5.91,.37,2.13,5.18,0x384f62));
    for(let j of [-1,1]){
     slab(x+j*2.97,-38.41,.162,.23,2.1,5.26,bronze);
     slab(x+j*.185,-38.41,.082,.12,2.9,1.77,trim)
    }
    slab(x,-38.41,.12,.23,2.1,5.26,bronze);
    slab(x,-38.4,5.99,.26,5.3,.18,bronze);
   }
   for(let i=0;i<23;i++)shrub(k*(7+i*1.58),-12.7,.37,1.81,.64+(i%3)*.11,i%4===2?2:3)
  }
  slab(0,-35.6,55,8.1,7.32,.62,0x6e5538,0,bronze);
  slab(0,-31.55,55,.19,7.38,.12,0xf7d185);
  slab(0,-31.52,28,.16,7.51,1.39,0x3e3831);
  signage('UNITED STATES SPACE ACADEMY',0,-31.38,8.2,24.83,.84,0,0xf7d185);
  for(let j=0;j<10;j++){
   let x=-24.3+j*5.4;
   slab(x,-32.05,.26,.28,2.12,5.22,bronze);
   slab(x,-32.03,.32,.33,2.15,.42,0x37332d);
   slab(x,-32.03,.283,.28,2.57,.083,0xffc060)
  }
  slab(0,-33.21,57.6,12.64,.18,2.14,0xb8aa92,0,0xcebaa3);

  for(let k of [-1,1]){
   for(let j=0;j<10;j++)lampPool(k*(1+j*4.82),145.85,3.75,.82);
   for(let j=0;j<8;j++)lampPool(k*48,-8+j*15,4.81,.51);
   for(let j=0;j<18;j++)lampPool(k*42,3+j*6.64,2.14,.57);
   for(let j=0;j<12;j++)lampPool(k*(5+j*4.25),-30.28,2.88,.56)
  }

  // The entrance inscription follows the curve of the low stone parapet.
  // Two terraced beds sit inside its bronze guardrail.
  const coping=u=>149.72-4.12*(u/43)**2;
  function parapet(u,v,z){return [u,coping(u)+v,z]}
  const rails=(a,b,v,z,h,c)=>quad(parapet(a,v,z),parapet(b,v,z),parapet(b,v,z+h),parapet(a,v,z+h),c);
  for(let i=-21;i<21;i++){
   const a=i*2.06,b=a+2.06;
   withFinish(15,()=>{
    rails(a,b,0,.25,1.85,0xfff3dd);
    rails(a,b,.02,2.14,3.44,0x75635a);
    rails(a,b,-3.5,.24,5.54,0x947b61);
    quad(parapet(a,-3.5,5.69),parapet(b,-3.5,5.69),parapet(b,.23,5.69),parapet(a,.23,5.69),0xcfba96)
   });
   for(let [h,r,c] of [[.47,.12,0xbba688],[2.11,.11,0xceb595],[5.64,.17,0xd6bb98],[5.77,.084,0xffc060],[6.43,.059,0x706658],[7.18,.098,0x786e5a]]){
    azBeam(parapet(a,.12,h),parapet(b,.12,h),r,c)
   }
   azBeam(parapet(a,.12,5.66),parapet(a,.12,7.2),.067,0x645e51);
   for(let j=0;j<5;j++){
    const t=(j+.5)*.2;
    const p=s=>parapet(a+(b-a)*s,.122,5.86+.49*sin(pi*s));
    azBeam(p(t-.1),p(t+.1),.029,0x6e654f)
   }
   if(!(i%2)){
    azBeam(parapet(a,.07,.37),parapet(a,.07,5.55),.033,0x6b5c4b);
    const v=coping(a);
    slab(a,v+.83,.44,.27,.39,.17,0x6f6450);
    slab(a,v+.83,.37,.19,.57,.09,0xffc060)
   }
  }
  for(let [text,y,w,h] of [['UNITED STATES SPACE ACADEMY',3.88,68.7,2.24],['HONOR   •   INTEGRITY   •   EXCELLENCE',1.35,45.03,1.04]]){
   for(let i=0;i<text.length;i++){
    const char=text[i];
    if(char===' ')continue;
    const x=((i+.5)/text.length-.5)*w;
    const narrow='I'.includes(char);
    signage(char,x,coping(x)+.154,y,(narrow?.17:char==='•'?.39:.77)*w/text.length,char==='•'?.4:h,-Math.atan(.003861*x),h>2?0xf3cd9e:0x0a0604)
   }
  }
  for(let k of [-1,1]){
   withFinish(15,()=>slab(k*44.77,144.78,4.64,5.12,.27,6.36,0xdac3a8,-k*.18));
   slab(k*44.77,144.78,4.97,5.34,6.59,.34,0xe7d2b7,-k*.18);
   slab(k*44.77,144.78,4.54,4.85,6.97,.172,0xffc060,-k*.18);
   for(let j=0;j<27;j++){
    const x=k*(.87+j*1.55),v=coping(x);
    shrub(x,v+.99,.25,1.78,.48+.36*rnd(),j%3);
    shrub(x,v-4.36,.31,2.46,.96+rnd()*.31,j%4===2?1:0);
    if(j%5===0)lampPool(x,v+.87,3.83,.88)
   }
   for(let j=0;j<9;j++){
    const y=4+j*12;
    for(let i=0;i<4;i++){
     const x=k*(54.5+i*4.8);
     shrub(x,y,.33,1.73,.69+.39*rnd(),i%3)
    }
    lampPool(k*61,y,4.21,.71)
   }
  }
  // The wordmark and dark spire are silhouetted against the lit main stair.
  for(let k of [-1,1]){
   for(let i=0;i<5;i++){
    slab(k*(1.8+2.23*i),96.95,.49,.32,.81,.23,0xffc060);
    lampPool(k*(1.8+2.23*i),97.5,3.72,.88)
   }
   for(let j=0;j<12;j++){
    const v=4+j*9.69;
    lampPool(k*39.84,v,3.49,.6);
    slab(k*40.77,v,.35,.37,.84,.16,0xf7d185)
   }
  }
  // Raised gilded relief on the tapered monument. The gold feather tips,
  // neck curve, small star and beak are traced from the entrance artwork.
  const emblem=(x,y,d=0)=>{
   const h=14.17+(505-y)*.0318;
   return [(x-267)*.0318,93.58-(h-11)*.141+d,h]
  };
  const gild=ring=>{
   const p=ring.map(t=>emblem(...t)),tex=ring.map(([x,y])=>new T.Vector2(x,y));
   withFinish(11,()=>{for(let [a,b,c] of T.ShapeUtils.triangulateShape(tex,[]))tri(p[a],p[b],p[c],0xf3bf61)})
  };
  gild([[259,503],[261,490],[270,477],[286,464],[288,457],[279,446],[275,435],[280,425],[276,414],[301,419],[311,426],[305,430],[294,431],[296,437],[306,448],[304,461],[299,471],[281,487],[281,494],[287,504]]);
  gild([[252,405],[264,399],[263,418],[269,438],[280,452],[269,445],[256,429],[251,417]]);
  gild([[234,421],[245,409],[248,423],[256,436],[278,454],[268,453],[250,444],[239,433]]);
  gild([[225,441],[230,429],[243,442],[258,453],[277,459],[261,461],[242,455],[232,450]]);
  gild([[224,453],[239,461],[254,465],[270,465],[261,473],[246,474],[232,468],[226,461]]);
  gild([[231,476],[247,479],[262,477],[257,485],[247,487],[239,484]]);
  for(let [x,y,r] of [[314,443,6],[304,477,4],[282,407,3]]){
   const v=Array.from({length:8},(_,i)=>[x+cos(i*pi/4)*r*(i%2?.29:1),y+sin(i*pi/4)*r*(i%2?.29:1)]);
   gild(v)
  }
  for(let k of [-1,1]){
   // Sloping, paneled blue gallery roofs and the two exposed eaves.
   const wing=(u,t,h=0)=>[k*(57+104*u),-43.76-28*t,20.62+t*5.57+h];
   for(let j=0;j<28;j++){
    const a=j/28,b=(j+1)/28;
    for(let m=0;m<5;m++){
     let s=m/5,t=(m+1)/5;
     withFinish(7,()=>quad(wing(a,s),wing(b,s),wing(b,t),wing(a,t),m%2===0?0x435572:0x505e76));
     azBeam(wing(a,s,.1),wing(b,s,.1),.077,0x82919d)
    }
    azBeam(wing(a,0,.1),wing(a,1,.1),.099,0x7e8a99);
    quad(wing(a,0),wing(b,0),wing(b,0,-.75),wing(a,0,-.75),0x77614b);
    azBeam(wing(a,0,-.77),wing(b,0,-.77),.075,0xf7d185);
    quad(wing(a,1),wing(b,1),wing(b,1,-6.22),wing(a,1,-6.22),0x555457)
   }
   for(let u of [0,1])quad(wing(u,0),wing(u,1),wing(u,1,-6.22),wing(u,0,-.76),0x555c66);
   for(let j=0;j<6;j++){
    const x=k*(33.95+j*4.28);
    slab(x,-31.62,.152,.31,.5,11.18,0x5a5040);
    azBeam([x,-31.62,11.62],[x,-30.76,10.94],.104,0x9c8e73);
    slab(x,-30.74,.59,.49,10.76,.21,0xf7d185);
    slab(x,-30.89,.54,.33,10.91,.21,0x715842)
   }
   for(let j=0;j<10;j++){
    const u=k*(2.04+j*2.88);
    azBeam([u,-40,2.31],[u,-40,7.27],.146,0xf7d185);
    slab(u,-33.67,1.23,.43,7.26,.11,0xffc060)
   }
   // Row of small clipped trees along the luminous glazed base.
   for(let i=0;i<7;i++){
    const x=k*(28.3+7.31*i),y=-11+1.35*cos(i);
    tree(x,y,.79+.145*rnd());
    const r=.412;
    slab(x,y,4.48,3.53,.23,.18,0x4d5837);
    disk(x,y+1.41,r,r,.4,.19,0xf7d185,0,0xffc060,8);
    lampPool(x,y+1.47,3.8,.94)
   }
   for(let j=0;j<5;j++){
    const [x,y]=[k*(35+j*1.3),121+j*.1];
    pocketGarden(x,y,1.37,1.52,7)
   }
  }
  // Connect the two roof projections to the central lobby.
  for(let k of [-1,1]){
   slab(58*k,-62.29,3.53,32.31,.31,18.16,0x4b5661);
   slab(58*k,-62.29,3.61,32.61,18.47,1.91,0x665447)
  }
  // Beyond the crop, carry the visible detail of the axial entrance into
  // paired paths that join both side streets. No extra campus buildings.
  const path=(coords,w=3.5,z=.309,c=0xd4c9b4)=>azWalk(coords,w,c,z);
  flat(0,196,359,82,0x788652,0,.086);
  flat(0,189.5,137,59,0xafa38c,0,.207);
  flat(0,226,160,24,0xbdb39b,0,.21);
  path([[0,236],[0,271],[8,282],[39,293],[168,322],[356,343]],12.7,.247,0x686566);
  path([[-42,165],[42,165]],12,.219,road);
  path([[-140,179],[-120,191],[0,191],[120,191],[140,179]],5.43);
  for(let k of [-1,1]){
   path([[k*178,139],[k*178,222],[k*156,237],[0,237]],10.53,.26,road);
   path([[k*167,134],[k*157,148],[k*147,156],[k*80,157],[k*53,145],[k*51,108]],4.77);
   path([[k*157,149],[k*169,86],[k*169,-48],[k*137,-48]],3.7);
   path([[k*74,-47],[k*74,143],[k*67,162],[k*67,191]],3.21);
   path([[k*49,120],[k*84,120],[k*142,120],[k*167,102]],4.03);
   path([[k*83,119],[k*131,53],[k*168,21]],3.39);
   path([[k*75,44],[k*126,44],[k*168,44]],3.16);
   path([[k*93,155],[k*93,165]],2.9);
   path([[k*85,-100],[k*124,-104],[k*169,-118]],3.41);
   path([[k*164,-101],[k*164,-135],[k*154,-142],[k*77,-142]],3.46);
   path([[k*139,156],[k*139,182],[k*139,220],[k*78,220]],2.8);
   for(let i=0;i<10;i++){
    const x=k*(85+i*8.63);
    tree(x,-109,.81+.24*rnd());
    tree(x,-135,.89+.17*rnd());
    if(i<7)tree(x,131.32,.84+.22*rnd());
    if(i>0&&i<6)tree(x,212.75,.92+.39*rnd());
    seat(x,-107,-pi);
    if(i%2===0)bollard(x,-139.6,.95);
    if(i%2===1)seat(x,124,-pi)
   }
   for(let j=0;j<11;j++){
    const y=-29+j*12.45;
    tree(k*82,y,.86+.49*rnd());
    tree(k*162,y,.81+.38*rnd());
    for(let i=0;i<3;i++){
     shrub(k*80,y+1.79*i,.25,1.94,.92+.18*cos(j),i%3);
     shrub(k*166,y+1.57*i,.25,1.66,.85+.19*cos(j),i%2)
    }
    if(!(j%2)){
     seat(k*77.2,y,-k*pi/2);
     bollard(k*71.55,y-.32,1.1)
    }
   }
   for(let n=0;n<3;n++){
    const x=k*(107+19*n),y=16+n*27;
    for(let j=0;j<6;j++)tree(x+5.44*cos(j),y+8.06*sin(j),1.02+.22*rnd())
   }
   for(let j=0;j<21;j++){
    const x=k*(3+j*7.64);
    tree(x,211.62,.81+.41*rnd());
    if(!(j%2))bollard(x,216.71,.88);
    if(j<8)seat(x,201.88,0)
   }
   for(let i=0;i<14;i++){
    const x=k*(2.86+4.35*i);
    for(let j of [-1,1]){
     slab(x,167+j*5.87,.33,.34,.22,.14,0x9d8470);
     slab(x,167+j*5.87,.28,.31,.361,.08,0xffc060)
    }
   }
  }
  // A small swept-wing civilian jet and three narrow trails are visible
  // high to the left of the façade in the published entrance perspective.
  {
   const jet=(u,v,h)=>[-314+u,-756+v+.13*u,123-.21*u+h];
   const ring=(u,r,h)=>Array.from({length:14},(_,j)=>jet(u,cos(tau*j/14)*r,h+r*.86*sin(tau*j/14)));
   const stations=[[-20.2,.31,.77],[-18.4,1.66,.55],[-15.1,2.46,.34],[-11.4,2.84,.15],[8.3,2.83,-.38],[14.6,2.1,-.32],[18.3,.44,.48]];
   withFinish(7,()=>{
    for(let j=1;j<stations.length;j++)connect(ring(...stations[j-1]),ring(...stations[j]),j===2?0x324365:j<4?0x7789a1:0x485979);
    for(let k of [-1,1]){
     quad(jet(-7,0,0),jet(3,0,0),jet(22,k*14,1.65),jet(17,k*15,1.84),0x536687);
     quad(jet(12,0,.56),jet(19,0,.84),jet(21.3,k*6.81,1.18),jet(19,k*6.9,1.24),0x3b4b65);
     azBeam(jet(-8.2,k*5.89,-1.81),jet(-2.15,k*5.89,-1.81),1.51,0x334768,10);
     azBeam(jet(-7.37,k*5.89,-1.85),jet(-8.24,k*5.89,-1.85),1.52,0x202938,10);
     for(let j=0;j<8;j++)azBeam(jet(-11+j*2.98,k*2.78,.68),jet(-10.42+j*2.98,k*2.78,.68),.312,0x273857)
    }
    quad(jet(7,0,1.84),jet(16,0,1.21),jet(19.19,0,6.49),jet(14.71,0,6.33),0x4b5e79)
   });
   for(let k of [-1,0,1]){
    const trail=t=>jet(-18-147*t,k*5.81,k*2.26-.84-.41*sin(t*4));
    for(let j=0;j<13;j++)withFinish(10,()=>azBeam(trail(j/13),trail((j+1)/13),.368+.29*j/13,0xffe4c4,5))
   }
  }
  // Bellwether District. Coordinates below are surveyed visually on the
  // 2,048-pixel aerial, at 3.125 m per pixel. The fact sheet gives outlines
  // for all five tracts but only the entrance has an architectural view.
  // The extra slivers north and west are parts of the labelled tracts.
  const startDistrict=trees.length;
  const reserve=[];
  const aerial=(x,y,z=0)=>[(x-1024)*3.125,(y-1024)*3.125,z];
  const channel=[
   [1003,2,1060,2],[978,26,1034,33],[950,90,993,109],
   [901,144,970,156],[863,205,942,213],[859,237,934,259],
   [840,302,905,257],[834,349,882,347],[834,409,881,408],
   [843,449,896,447],[859,481,918,469],[905,518,940,482],
   [967,542,975,496],[1010,541,1015,491],[1048,535,1054,485],
   [1074,537,1085,483],[1094,548,1110,490],[1120,563,1135,506],
   [1128,574,1158,533],[1114,603,1169,559],[1100,637,1168,607],
   [1086,669,1144,653],[1067,716,1116,711],[1049,752,1096,775],
   [1017,780,1078,813],[1014,818,1057,857],[1006,835,1035,882],
   [986,850,1007,902],[958,858,980,913],[906,861,937,915],
   [872,854,874,908],[836,852,847,911],[809,855,825,917],
   [776,869,810,934],[752,901,800,946],[728,933,793,969],
   [740,965,794,1001],[740,1029,801,1077],[741,1093,815,1138],
   [754,1171,835,1213],[764,1217,860,1263],[794,1279,886,1303],
   [812,1316,922,1342],[853,1360,954,1372],[890,1407,995,1400],
   [923,1436,1044,1424],[967,1464,1110,1438],[1024,1488,1172,1449],
   [1093,1505,1210,1449],[1160,1528,1244,1465],[1208,1543,1284,1479],
   [1246,1569,1317,1516],[1270,1594,1398,1541],[1287,1626,1362,1603],
   [1301,1689,1364,1678],[1300,1740,1371,1736],[1288,1800,1396,1803]
  ];
  const line=(a,b,w,z,c,m=4)=>{
   const [x,y]=a,[X,Y]=b;
   withFinish(m,()=>link(x,y,X,Y,w,c,z))
  };
  const bank=(a,b,width,height,c)=>{
   const [x,y]=a,[X,Y]=b;
   withFinish(15,()=>slab((x+X)/2,(y+Y)/2,Math.hypot(X-x,Y-y)+.15,width,.046,height,c,Math.atan2(Y-y,X-x),0xc1bbae))
  };
  const waterZ=.795;
  // Short individual river panels keep the mirror separate from the entry pools.
  for(let i=1;i<channel.length;i++){
   const point=(j,k)=>aerial(...channel[j].slice(k,k+2),waterZ);
   const a=point(i-1,0),b=point(i,0),c=point(i,2),d=point(i-1,2);
   withFinish(5,()=>quad(a,b,c,d,0x456d75));
   for(let k of [0,2]){
    const u=point(i-1,k),v=point(i,k),isQuay=k===2&&(i>=7&&i<=11||i>=20&&i<=25||i>=35&&i<=50);
    if(isQuay)bank(u,v,2.44,1.39,0x817f78);
    else{
     const half=2.8,angle=Math.atan2(v[1]-u[1],v[0]-u[0]);
     const offset=(p,d,h)=>axis(p[0],p[1],0,d,angle,h);
     withFinish(2,()=>{for(const k of [-1,1])quad(offset(u,0,.94),offset(v,0,.94),offset(v,k*half,.07),offset(u,k*half,.07),0x767f57)})
    }
    const dx=v[0]-u[0],dy=v[1]-u[1],length=Math.hypot(dx,dy);
    if(!length)continue;
    const n=Math.max(1,Math.floor(length/12));
    for(let j=0;j<n;j++){
     const t=(j+rnd())/n,s=(k===2?1:-1)*(8+13*rnd());
     const x=u[0]+t*dx+s*dy/length,y=u[1]+t*dy-s*dx/length;
     if(isQuay){
      if(!(j%5))disk(u[0]+dx*t,u[1]+dy*t,.54,.54,1.44,.74,0x4e504c,0,0x555550,6)
     }else if(rnd()>.24)tree(x,y,.65+.76*rnd());
    }
   }
  }
  // Narrow double lines trace the map without painting over the aerial.
  const tracts=[
   // 99 acres, including the small outlying strip.
   [[1086,43],[1072,87],[1120,98],[1126,76],[1081,66],[1089,43]],
   [[1077,98],[1114,105],[1101,154],[1151,163],[1147,175],[1256,229],[1280,257],[1192,245],[1178,301],[1298,320],[1318,310],[1365,372],[1237,351],[1066,321],[1040,314],[1020,301],[1010,286],[1005,264],[1012,232],[1035,186],[1055,188]],
   // 143 acres.
   [[908,262],[992,273],[1000,299],[1014,315],[1037,327],[1308,371],[1330,380],[1271,400],[1229,410],[1114,456],[1131,497],[1150,523],[1124,506],[1099,491],[1063,487],[976,490],[940,476],[904,449],[884,419],[884,348],[894,306]],
   // 459 acres, containing the entrance.
   [[1166,640],[1307,661],[1295,733],[1191,716],[1178,799],[1247,810],[1216,999],[1221,1029],[1260,1077],[1234,1125],[1209,1141],[902,1316],[879,1288],[837,1210],[812,1119],[797,986],[801,946],[813,926],[835,916],[875,912],[937,919],[980,917],[1006,907],[1037,886],[1061,856],[1083,813],[1115,723]],
   // 171 acres, split by the rail right-of-way.
   [[542,1089],[638,1100],[646,1135],[772,1354],[546,1482],[485,1454],[488,1310]],
   [[647,1101],[739,1101],[742,1138],[772,1240],[814,1328],[780,1349],[655,1132]],
   // 98 acres.
   [[913,1330],[1172,1182],[1180,1204],[1171,1266],[1206,1218],[1169,1429],[1176,1431],[1171,1446],[1042,1420],[996,1397],[955,1368]]
  ];
  for(const tract of tracts){
   const raw=tract.map(q=>aerial(...q)),n=raw.length;
   const contour=(w,z,c)=>{
    const section=(j,d)=>{
     const [x,y]=raw[j],prev=raw[(j+n-1)%n],next=raw[(j+1)%n];
     const a=Math.atan2(y-prev[1],x-prev[0]),b=Math.atan2(next[1]-y,next[0]-x);
     const m=d/Math.max(.36,1+cos(b-a));
     return [x-m*(sin(a)+sin(b)),y+m*(cos(a)+cos(b)),z]
    };
    withFinish(11,()=>{for(let j=0;j<n;j++){
     const k=(j+1)%n;
     quad(section(j,-w/2),section(k,-w/2),section(k,w/2),section(j,w/2),c)
    }})
   };
   contour(13.2,.671,0xeedda3);
   contour(8.93,.705,0x102459)
  }
  // Continuous, bank-to-bank decks. The roads climb from their approaches,
  // sit on paired concrete piers, then descend to grade beyond the water.
  function viaduct(route,width,lanes=2,c=0x737477){
   const path=route.map(p=>aerial(...p));
   let chain=0;
   for(let j=1;j<path.length;j++){
    const [x,y,z]=path[j-1],[u,v,h]=path[j];
    const d=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);
    reserve.push([x,y,u,v,width*.5+.85]);
    const local=(s,t,b)=>axis(x,y,s,t,a,z+(h-z)*s/d+b);
    const paint=(start,end,v,r,b,c,m=7)=>{
     withFinish(m,()=>quad(local(start,v-r/2,b),local(end,v-r/2,b),local(end,v+r/2,b),local(start,v+r/2,b),c))
    };
    const wall=(p,b,H,c)=>quad(local(-.42,p,b),local(d+.42,p,b),local(d+.42,p,b+H),local(-.42,p,b+H),c);
    const girder=Math.min(1.9,Math.max(.13,Math.min(z,h)-.16));
    paint(-.46,d+.46,0,width,0,c,4);
    if(girder>.5)paint(-.4,d+.4,0,width,-girder,0x777a79,7);
    for(const k of [-1,1]){
     wall(k*width*.5,-girder,girder+.63,0xb0b0ab);
     paint(-.44,d+.44,k*(width*.5-.18),.42,.64,0xccccbe);
     paint(0,d,k*(width*.5-.75),.18,.058,0xeee9d8)
    }
    paint(0,d,0,.43,.085,0xe7b461);
    if(lanes>2)for(let t=7-chain%11;t<d;t+=11)for(let k of [-1,1]){
     if(t+3.5<=0)continue;
     paint(Math.max(0,t),Math.min(t+3.5,d),width*k/4,.18,.069,0xe6e8de);
    }
    for(let t=42-chain%42;t<d;t+=42){
     const [X,Y,Z]=local(t,0,0);
     if(Z<2.83)continue;
     for(let k of [-1,1]){
      const [xx,yy]=local(t,width*k*.323,0);
      slab(xx,yy,2.32,2.85,.13,Z-2.75,0x97978a,a);
      slab(xx,yy,3.73,4.02,.12,1.07,0x80827c,a)
     }
     slab(X,Y,3.25,width*.91,Z-3.19,1.51,0xbbb9aa,a);
     const [X1,Y1]=local(t,width*.5-.36,0);
     slab(X1,Y1,.18,.17,Z+.53,7.26,0x696861,a);
     const [X2,Y2]=local(t,width*.5-1.61,0);
     slab(X2,Y2,.41,2.85,Z+7.76,.23,0xada99f,a,0xd1ccc0)
    }
    chain+=d
   }
  }
  viaduct([[903,627,.42],[972,606,3.4],[1032,584,10.2],[1081,572,13.6],[1118,564,14.4],[1169,552,14.4],[1217,541,9.9],[1295,523,2.7],[1398,500,.4]],25.3,4);
  viaduct([[495,1556,.41],[552,1525,5.9],[616,1489,16.2],[704,1439,25.8],[807,1380,32.2],[841,1361,33.1],[916,1317,32.7],[1025,1255,26.1],[1130,1195,18.6],[1222,1142,11.8],[1301,1097,5.8],[1368,1055,.52]],26.3,4,0x76777a);
  viaduct([[919,1769,.51],[970,1764,4.23],[1017,1746,10.7],[1066,1711,17.9],[1122,1657,24.6],[1192,1588,35.9],[1257,1523,41.7],[1323,1458,35.1],[1385,1411,27.7],[1446,1382,19.1],[1514,1360,10.3],[1607,1337,.49]],37.5,4,0x747373);
  // Active and former freight alignments, with ballast shoulders, paired
  // railheads and tie groups. The siding fans out beside the southeast docks.
  function tracks(route,count=1,sep=4.42){
   let chain=0;
   for(let j=1;j<route.length;j++){
    const [x,y]=aerial(...route[j-1]),[X,Y]=aerial(...route[j]);
    const d=Math.hypot(X-x,Y-y),a=Math.atan2(Y-y,X-x);
    reserve.push([x,y,X,Y,count*sep/2+2.5]);
    const stripe=(t,w,c,z)=>line(axis(x,y,-.42,t,a),axis(X,Y,.42,t,a),w,z,c,4);
    stripe(0,count*sep+3.94,0x827e73,.27);
    for(let i=0;i<count;i++){
     const u=(i-(count-1)/2)*sep;
     stripe(u,3.1,0x625f58,.31);
     for(let k of [-1,1])stripe(u+k*.76,.24,0xb9b5a4,.43);
     for(let q=6.63-chain%6.63;q<d;q+=6.63){
      const [U,V]=axis(x,y,q,u,a);
      flat(U,V,.58,2.76,0x4e433b,a,.368)
     }
    }
    chain+=d
   }
  }
  tracks([[1094,2],[1080,55],[1061,113],[1032,180],[1010,227],[1003,260],[1008,282],[1020,300],[1041,314],[1078,323],[1163,336],[1310,359],[1358,375],[1378,399]],2);
  tracks([[1081,3],[1056,71],[1018,131],[991,187],[970,222],[955,255],[935,294],[916,357],[905,400],[911,434],[924,453],[945,466],[966,470],[991,466],[1044,443],[1168,379],[1217,372],[1304,373],[1352,381]],2);
  tracks([[1069,2],[1046,66],[1007,128],[972,182],[950,219],[936,256],[925,311],[929,377],[948,442]],3);
  tracks([[1058,4],[1029,73],[984,143],[965,194],[938,243],[921,274],[916,328]],3);
  tracks([[673,1026],[647,1064],[642,1087],[647,1124],[671,1166],[731,1269],[778,1354],[818,1428],[861,1500],[869,1550],[869,1590]],1);
  tracks([[483,1221],[495,1161],[529,1030],[549,934],[558,847],[554,805],[540,780]],2);
  tracks([[1070,1399],[1104,1355],[1141,1312],[1182,1247],[1219,1178],[1246,1141],[1284,1117],[1357,1087],[1380,1065],[1391,1020]],2);
  for(let j=0;j<6;j++)tracks([[1121+j*6,1409],[1127+j*6,1346],[1141+j*5,1314],[1169+j*2,1273]]);
  // The original plate carries a fine connection around the east bank
  // under the northern road bridge, from the 143-acre to the 459-acre tract.
  const towpath=[[1150,523],[1162,533],[1174,560],[1177,581],[1174,612],[1166,640]];
  for(let i=1;i<towpath.length;i++){
   const a=aerial(...towpath[i-1]),b=aerial(...towpath[i]);
   line(a,b,12.6,.67,0xeedda3,11);
   line(a,b,8.8,.71,0x102459,11)
  }
  // Surrounding streets follow the corridors in the orthoimage. Keep the
  // structures and landscaping around the site distinct from the concept.
  function corridor(route,w=8.9,lane=false){
   for(let j=1;j<route.length;j++){
    const a=aerial(...route[j-1]),b=aerial(...route[j]);
    reserve.push([a[0],a[1],b[0],b[1],w*.5+2.2]);
    line(a,b,w+3.71,.19,0xc3b8a3,3);
    line(a,b,w,.22,0x68686a);
    if(lane)line(a,b,.31,.236,0xe9cb8e,7);
    if(j+1<route.length)disk(b[0],b[1],w*.49,w*.49,.23,0,0x68686a,0,0x68686a,8)
   }
  }
  for(const path of [
    [[889,1406],[914,1464],[997,1467],[1022,1462]],[[1382,404],[1439,498],[1413,699],[1382,934],[1358,1049]],
    [[1060,190],[1066,227],[1050,308]],[[1041,221],[1113,232],[1269,259]],
    [[1093,156],[1105,97],[1188,116]],[[1180,117],[1168,182],[1268,226]],
    [[945,330],[1087,354],[1196,370]],[[1120,449],[1144,500],[1168,541]],
    [[1193,417],[1230,467],[1244,520]],[[1001,474],[1026,458],[1068,440],[1106,422]],
    [[1174,556],[1170,613],[1147,667],[1118,731],[1098,790],[1066,858]],
    [[1169,576],[1253,558],[1324,542]],[[1240,555],[1272,659],[1405,682]],
    [[1150,666],[1281,660],[1336,667],[1418,687]],[[1129,710],[1247,698],[1408,709]],
    [[1110,815],[1299,795],[1381,807]],[[1228,728],[1216,803],[1203,872],[1162,1055]],
    [[1315,695],[1316,726],[1299,794],[1291,929],[1316,988],[1332,1046]],
    [[1066,861],[1104,872],[1256,881],[1365,907]],[[1340,828],[1371,839],[1362,893]],
    [[1387,762],[1402,774],[1422,665]],[[1138,1107],[1201,1078],[1249,1064]],
    [[1156,1164],[1092,1130],[1039,1119],[948,1091],[895,1092],[846,1111]],
    [[859,911],[846,955],[845,1097],[872,1148],[917,1211]],
    [[883,915],[898,943],[910,1022],[916,1079]],[[1187,1002],[1124,986],[1091,972],[1081,983]],
    [[806,961],[812,970],[847,967],[909,960],[964,956],[966,970]],[[846,1026],[886,1019],[942,1010],[966,1008]],
    [[871,1149],[905,1116],[945,1110],[966,1098]],[[916,1213],[967,1187],[1036,1148],[1092,1130]],
    [[918,1210],[950,1239],[1012,1203],[1063,1175],[1103,1137]],[[913,1328],[990,1284],[1109,1219]],
    [[953,1370],[1061,1403],[1131,1418]],[[991,1291],[1058,1349],[1100,1360]],
    [[1038,1255],[1107,1224],[1142,1251],[1161,1271]],[[984,1281],[1043,1325],[1115,1340]],
    [[487,1446],[568,1466],[629,1433],[695,1396],[778,1349]],
    [[574,1095],[535,1254],[492,1438]],[[614,1096],[581,1262],[581,1447]],
    [[536,1246],[577,1259],[613,1275],[663,1284],[753,1317]],
    [[640,1096],[628,1151],[610,1258],[588,1355],[575,1445]],
    [[666,1290],[645,1365],[627,1425]],[[747,920],[729,943],[737,1051],[742,1099]],
    [[687,955],[654,1054],[639,1093],[552,1077],[543,1109]],
    [[798,877],[842,856],[871,852],[921,857],[1004,837]],
    [[1389,1372],[1436,1401],[1444,1449],[1482,1517],[1537,1537]],
    [[1402,1561],[1507,1545],[1564,1541],[1652,1570],[1756,1576]],
    [[1454,1546],[1463,1607],[1476,1714],[1534,1723],[1638,1725]],
    [[1402,1589],[1472,1586],[1515,1580]],[[1538,1559],[1534,1714]],
    [[1514,1587],[1543,1582],[1653,1579],[1723,1583]],
    [[1378,1533],[1432,1506],[1530,1488],[1614,1467],[1718,1438]]
  ])corridor(path,6.7);
  for(const path of [
   [[1194,2],[1189,83],[1190,114],[1206,145],[1277,231],[1346,322],[1401,410],[1439,464],[1459,512],[1464,546],[1451,638],[1425,836],[1396,1003],[1378,1105],[1371,1178],[1386,1264],[1405,1320],[1438,1369]],
   [[1477,609],[1466,687],[1471,718],[1490,740],[1518,753],[1642,778],[1822,797],[1933,810]],
   [[900,628],[825,645],[736,664],[698,676],[642,684],[616,698],[606,726],[585,817],[545,1001],[525,1090]],
   [[631,403],[731,457],[858,526],[954,603]],[[1469,416],[1390,447],[1348,482],[1304,513]],
   [[742,849],[768,732],[817,648]],[[546,981],[614,994],[679,1008]],
   [[521,1079],[476,1247],[446,1421],[427,1476]],[[289,1235],[351,1287],[431,1354],[484,1406]],
   [[410,1138],[455,1020],[531,852],[614,607],[681,452]],
   [[485,1552],[555,1521],[738,1414],[811,1370],[867,1337]],
   [[1366,1054],[1333,1092],[1298,1112],[1269,1139],[1252,1189],[1234,1304],[1212,1437]]
  ])corridor(path,17.83,true);
  // Broad low roofs and clipped loading canopies outside the five offers.
  // The footprints are visible in the context map and aerial.
  function depot(px,py,w,d,h,a=0,type=0){
   const [x,y]=aerial(px,py);
   w*=3.125;d*=3.125;
   const wall=[0xbab9ac,0xab8d79,0xbbbbbf,0xb5a691][type],roof=[0xd0d1c8,0x818586,0x9a9c9d,0xbcbcb6][type];
   const box=(u,v,W,D,z,H,c,top=c)=>{
    const [x1,y1]=axis(x,y,u,v,a);
    slab(x1,y1,W,D,z,H,c,a,top)
   };
   withFinish(type===1?8:7,()=>box(0,0,w,d,.08,h,wall,roof));
   box(0,0,w+1.13,d+.85,h,.51,0xa2a097,roof);
   for(const k of [-1,1]){
    box(k*(w/2-.19),0,.27,d,h+.48,.72,0x96958c);
    box(0,k*(d/2-.11),w,.24,h+.52,.69,0xa19e94);
    const count=Math.min(16,Math.floor(w/11));
    for(let j=0;j<count;j++){
     const u=w*((j+.5)/count-.5);
     if(j%3===1)box(u,k*(d/2+.11),4.6,.23,.24,Math.min(h*.59,4.3),0x6b6c69);
     else box(u,k*(d/2+.11),3.8,.25,h*.56,1.06,0x54636f)
    }
   }
   for(let j=0;j<Math.min(10,Math.floor(w/19));j++){
    const u=(.43-rnd()*.86)*w,v=(.42-rnd()*.84)*d;
    box(u,v,4.36,2.54,h+.55,1.31,0x838582,0xbabcb9);
    box(u,v,3.71,1.77,h+1.86,.18,0x626664)
   }
  }
  for(let q of [
   [1134,40,65,41,11.3,.21,3],[1229,64,44,44,12,.11],[1163,167,12,15,8,.26,1],
   [825,489,25,10,8.6,-1.05,2],[732,486,26,13,7.2,.48,1],[710,421,17,10,6.4,.45,2],
   [1225,427,39,6,8.2,-.34,2],[1310,444,17,12,6.4,-.24],[1266,443,12,8,5.4,-.31],
   [1201,465,10,7,8.7,-.42,1],[1211,518,19,10,6.3,-.19,3],[1255,465,15,10,8.4,-.29],
   [1437,542,21,12,6.4,.11,3],[1497,610,58,18,10.1,-1.43,2],[1523,696,77,29,12.1,-1.39,2],
   [1536,606,25,14,8.5,.16],[1573,682,80,35,11.6,-1.51],[1640,690,121,18,13.8,-1.41,2],
   [1613,750,94,20,12.3,.14],[1701,702,65,16,12.7,-1.46,3],[1475,826,16,8,5.2,.15],
   [1288,580,38,15,8.4,-.21,2],[1227,566,22,9,7.7,-.26,1],[1190,561,21,7,5.2,-.23,2],
   [1300,654,14,9,6.6,-.11,1],[1230,695,15,5,5.1,-.08,2],
   [624,906,129,35,13.72,-1.39],[664,899,85,11,6.2,-1.38,3],[575,920,86,13,7.2,-1.39,2],
   [480,899,89,17,9.1,-1.27,3],[475,1043,78,17,11.4,-1.29,1],
   [582,1017,40,16,6.5,.17,3],[624,1021,17,12,5.8,.21,0],[898,777,21,11,6.7,-1.45,1],
   
   [1331,1205,48,18,9.4,-.73],[1340,1253,35,16,9.5,-.44],[1366,1353,87,35,11.7,-1.9],
   [1515,1424,104,13,8.6,-.26,2],[1630,1407,86,17,8.2,-.24,3],[1724,1389,89,26,10.4,-.23,2],
   [1447,1612,101,33,16.2,-.11,2],[1489,1594,45,27,13.6,-.08,2],
   [1436,1685,82,17,11,-1.61,3],[1497,1685,62,22,10.1,-1.61,2],
   [1555,1673,83,17,9.8,-1.59,1],[1606,1640,74,16,10.7,-1.57,3],
   [1692,1673,61,17,8.8,-1.61,1],[1722,1663,102,17,9.1,-1.56,2]
  ])depot(...q);
  // Groves along the cut banks, park edge, rail reserve and overpasses.
  for(let [x,y,X,Y,n,spread,size] of [
   [996,24,907,140,141,59,1.45],[910,139,868,208,88,34,1.2],[888,132,846,189,211,48,1.41],
   [854,198,815,332,120,28,1.08],[812,446,851,499,62,19,1.31],[1056,527,999,550,41,18,1.06],
   [1051,316,1177,337,61,12,1.04],[1184,338,1330,361,76,12,1.12],[1338,365,1436,503,91,18,.94],
   [1061,219,1071,163,44,17,1.07],[935,273,911,382,44,10,.98],
   [1126,580,1067,702,213,42,1.19],[1069,701,1037,753,126,37,1.2],[1075,721,936,704,192,106,1.34],
   [928,693,802,692,92,21,1.22],[842,722,795,843,258,103,1.29],[768,842,890,851,87,19,1.08],
   [1446,540,1375,1068,362,53,1.24],[1422,701,1396,898,181,26,1.26],[1408,991,1365,1182,137,42,1.29],
   [1366,1174,1393,1301,84,27,1.15],[1130,970,1089,949,126,69,1.26],[1161,933,1137,1036,85,41,1.2],
   [680,1094,770,1286,580,99,1.27],[717,1113,775,1266,251,71,1.19],[660,1125,746,1277,131,24,1.02],
   [645,1088,731,1107,54,20,1.26],[689,1278,737,1305,74,23,.97],[478,1436,543,1453,46,15,.91],
   [830,1376,902,1434,81,21,1.06],[947,1458,1102,1502,109,29,1.21],[1192,1540,1271,1605,111,35,1.15],
   [1277,1610,1294,1768,146,54,1.33],[1377,1032,1589,1044,163,43,1.32],[1451,1043,1417,1328,354,79,1.51],
   [1480,1177,1479,1280,203,96,1.59],[1515,1232,1610,1303,298,83,1.51],[1551,1138,1699,1102,298,69,1.24],
   [1653,1051,1792,1103,236,39,1.37],[1709,1236,1830,1155,182,57,1.51],[1732,1297,1795,1225,112,31,1.18]
  ])plant(...aerial(x,y).slice(0,2),...aerial(X,Y).slice(0,2),n,spread*3.125,size);

  // Keep tree trunks out of the water, travel lanes and rail corridors.
  const banks=channel.map(([x,y])=>aerial(x,y)).concat(channel.map(([,,x,y])=>aerial(x,y)).reverse());
  const outsideLand=(x,y,r)=>{
   let water=false;
   for(let i=0,j=banks.length-1;i<banks.length;j=i++){
    const [X,Y]=banks[i],[U,V]=banks[j];
    if((Y>y)!==(V>y)&&x<(U-X)*(y-Y)/(V-Y)+X)water=!water
   }
   if(water)return true;
   for(const [X,Y,U,V,margin] of reserve){
    const radius=r*.56+margin;
    if(x<Math.min(X,U)-radius||x>Math.max(X,U)+radius||y<Math.min(Y,V)-radius||y>Math.max(Y,V)+radius)continue;
    const dx=U-X,dy=V-Y;
    const t=Math.max(0,Math.min(1,((x-X)*dx+(y-Y)*dy)/(dx*dx+dy*dy)));
    if((x-X-t*dx)**2+(y-Y-t*dy)**2<radius*radius)return true
   }
   return false
  };
  for(let i=trees.length-1;i>=startDistrict;i--){
   const [x,y,r]=trees[i];
   if(outsideLand(x,y,r))trees.splice(i,1)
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
  // Reuse studies. Dimensions are estimates from the existing sites.
  // Local frames keep stair landings, lights, planting and signs aligned with each entrance.
  const mainPost=(x,y,a=0)=>{
   const p=(u,v,z)=>axis(x,y,u,v,a,z), xy=(u,v)=>p(u,v,0).slice(0,2);
   const box=(u,v,w,d,z,h,c,mat=-1,top=c)=>withFinish(mat,()=>slab(...xy(u,v),w,d,z,h,c,a,top));
   const face=(u,v,w,z,h,c,mat=9)=>withFinish(mat,()=>quad(p(u-w/2,v,z),p(u+w/2,v,z),p(u+w/2,v,z+h),p(u-w/2,v,z+h),c));
   const post=(u,v,r,z,h,c=0x393f41,n=10)=>withFinish(7,()=>disk(...xy(u,v),r,r,z,h,c,a,c,n));
   const pane=(u,v,w,z,h,trim=white,k=1,mode=1)=>{
    face(u,v,w,z,h,trim);face(u,v+k*.021,w-.21,z+.11,h-.22,0x385466,14);
    if(!mode)return;
    face(u,v+k*.039,w-.1,z+h*.5,.06,trim);
    face(u,v+k*.04,.05,z+.06,h-.14,trim);
    box(u,v+k*.045,w+.22,.24,z-.12,.14,trim,15);
    if(mode===2)box(u,v+k*.04,w+.35,.24,z+h-.03,.23,trim,15)
   };
   const wall=(u,v,w,z,h,m=1.55,trim=0x71797b,l=2.5,k=1)=>{
    face(u,v,w,z,h,0x476275,14);
    const n=Math.ceil(w/m),t=Math.ceil(h/l);
    for(let j=0;j<=n;j++)box(u+w*(j/n-.5),v+k*.048,.093,.16,z,h,trim,7);
    for(let j=0;j<=t;j++)box(u,v+k*.05,w,.16,z+j*h/t,.1,trim,7);
   };
   const doors=(u,v,w,z,h,trim=0x54585b)=>{
    wall(u,v,w,z,h,w*.5+.001,trim,h+.01);
    box(u,v+.103,w,.14,z+.04,.22,trim,7);
    for(let k of [-1,1]){
     box(u+k*.19,v+.205,.038,.056,z+.65,.96,0xd7d9d6,7);
     for(let j of [.68,1.56])box(u+k*.19,v+.17,.04,.12,z+j,.035,0xd7d9d6,7);
     box(u+k*w*.26,v+.137,w*.35,.016,z+1.46,.055,0xf2ead6,9)
    }
   };
   const eave=(u,v,w,d,z,h,c,roof,trim=stone,hip=0)=>{
    const L=w*.5+.34,D=d*.5+.47,r=L-hip;
    box(u,v,w+.48,d+.72,z-.28,.29,trim,9);
    for(let k of [-1,1]){
     const start=p(u-L,v+k*D,z),end=p(u+L,v+k*D,z),top=p(u+r,v,z+h),left=p(u-r,v,z+h);
     withFinish(0,()=>quad(start,end,top,left,roof));
     withFinish(hip?0:8,()=>tri(p(u+k*L,v-D,z),p(u+k*L,v+D,z),p(u+k*r,v,z+h),hip?roof:c));
     if(!hip)for(let side of [-1,1]){
      let edge=u+k*(L+.01);
      quad(p(edge,v+side*D,z-.17),p(edge,v,z+h-.19),p(edge,v,z+h+.04),p(edge,v+side*D,z+.05),trim)
     }
    }
    box(u,v,2*r+.13,.25,z+h-.06,.14,roof,0)
   };
   const lintel=(u,v,w,z,h,c=white,inset=stone)=>{
    box(u,v,w,.48,z-.45,.44,c,9);
    tri(p(u-w*.5,v,z),p(u+w*.5,v,z),p(u,v,z+h),c);
    tri(p(u-w*.38,v+.03,z+.12),p(u+w*.38,v+.03,z+.12),p(u,v+.03,z+h*.82),inset);
   };
   const walk=(u,v,w,d,z=.26,c=0xd0c7b6)=>box(u,v,w,d,z,0,c,3);
   const bed=(u,v,w,d,n=18,g=.26,size=1,type=3)=>{
    for(let i=0;i<n;i++){
     const r=size*(.62+.6*rnd());
     shrub(...xy(u+(rnd()-.5)*w,v+(rnd()-.5)*d),g,r*1.72,r,i%5===3?2:type)
    }
   };
   const lamp=(u,v,g=.26,classic=false)=>{
    if(typeof lampPool==="function")lampPool(...xy(u,v),3.56,.61);
    const c=0x354047;post(u,v,.09,g,4.24,c,8);
    post(u,v,.18,g,.48,c,8);post(u,v,.22,g+4.07,.13,c,8);
    if(classic){
     post(u,v,.24,g+4.19,.08,c,8);
     withFinish(11,()=>disk(...xy(u,v),.215,.215,g+4.27,.5,0xffdb8d,a,0xffdb8d,6));
     dome(...xy(u,v),.34,.34,.19,c,0,g+4.76,8,2);
     post(u,v,.046,g+4.91,.16,c,6)
    }else{
     box(u,v+.41,.47,1.08,g+4.22,.15,c,7);
     box(u,v+.61,.38,.61,g+4.18,.05,0xffd89d,11)
    }
   };
   const bench=(u,v,z=.26,k=1)=>{
    for(let i of [-1,1]){
     box(u+i*.86,v,.1,.6,z,.4,0x434447,7);
     box(u+i*.86,v-k*.32,.09,.07,z+.2,.65,0x434447,7)
    }
    for(let i=0;i<4;i++)box(u,v+k*(i-1.5)*.145,2.25,.132,z+.395,.067,0x9e6848,9);
    for(let i=0;i<2;i++)box(u,v-k*.289,2.25,.06,z+.605+i*.142,.125,0xa57250,9)
   };

   const marker=(u,v,name,w,c=0x323d42)=>{
    box(u,v,w+.25,.58,.19,.46,0xb9ad97,15);
    box(u,v,w,.27,.63,1.22,c,9);
    box(u,v,w,.31,1.84,.045,0xd1bb93,7);
    signage(name,...p(u,v+.16,1.25),w*.87,.41,a);
    bed(u,v+.52,w,.47,Math.round(3*w),.23,.47,0)
   };
   const flag=(u,v,h=14)=>{
    post(u,v,.13,.2,h,0xcbc4b5);post(u,v,.42,.22,.68,0x958d7d);
    dome(...xy(u,v),.15,.15,.26,0xd9b678,0,h+.2,8,3);
    const pt=(j,l)=>p(u+4.48*j,v+.47*sin(j*8)+j*.68,h-.2-.2*j-.18*sin(j*5)-2.37*l/13);
    for(let j=0;j<12;j++)for(let l=0;l<13;l++){
     const i=j/12,q=(j+1)/12;
     withFinish(9,()=>quad(pt(i,l),pt(q,l),pt(q,l+1),pt(i,l+1),j<5&&l<7?0x263c64:l%2?white:0xb73c43))
    }
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
     const t=(.36+i+(j%2)*.41)/14.35,q=.73+j*1.73;
     const star=(f,l)=>{let r=pt(f,l);r[0]-=.02*sin(a);r[1]+=.02*cos(a);return r};
     quad(star(t-.009,q-.17),star(t+.009,q-.17),star(t+.009,q+.17),star(t-.009,q+.17),white)
    }
   };
   return {p,xy,box,face,post,pane,wall,doors,eave,lintel,walk,bed,lamp,bench,marker,flag}
  };
  function campusPath(nodes,w,c=0xd2c8b7,z=.22,edge=0,border=0xbeb8a8){
   const cr=new T.CatmullRomCurve3(nodes.map(([x,y])=>new T.Vector3(x,y,z)));
   let last;
   for(let i=0,n=nodes.length*7;i<=n;i++){
    const {x,y}=cr.getPoint(i/n),t=cr.getTangent(i/n);
    const q=d=>[x-d*t.y,y+d*t.x,z], row=[q(-w/2-edge),q(-w/2),q(w/2),q(w/2+edge)];
    if(last)for(let j=edge?0:1;j<=(edge?2:1);j++)quad(last[j],row[j],row[j+1],last[j+1],j===1?c:border,1,false);
    last=row
   }
  }
  // Site maps give land and access, but no final architecture at these five
  // locations. Keep parcel traces, existing context and illustrative new work
  // in a common metre frame. North-aligned traces undo the site's rotation.
  function siteWorks(a=0){
   const point=(u,v)=>axis(0,0,u,v,a,0).slice(0,2);
   const frame=(u,v,b=0)=>mainPost(...point(u,v),a+b);
   const dry=site.code==='UT'||site.code==='CO';
   const pathColor=dry?0xc9b899:0xc3b8a7;
   function polygon(points,color,z=.08,m=dry?6:2){
    const xy=points.map(p=>point(...p));
    const faces=T.ShapeUtils.triangulateShape(xy.map(p=>new T.Vector2(...p)),[]);
    withFinish(m,()=>{for(const [i,j,k] of faces)tri([...xy[i],z],[...xy[j],z],[...xy[k],z],color)})
   }
   function path(nodes,w=3,c=pathColor,z=.273,m=3){
    const xy=nodes.map(p=>point(...p));
    withFinish(m,()=>{
     for(let i=1;i<xy.length;i++){
      link(...xy[i-1],...xy[i],w,c,z);
      if(i<xy.length-1)disk(...xy[i],w/2,w/2,z,0,c,0,c,12)
     }
    })
   }
   function curve(nodes,w=3,c=pathColor,z=.273,edge=.21,m=3,trim=0xbeb09e){
    withFinish(m,()=>campusPath(nodes.map(p=>point(...p)),w,c,z,edge,trim))
   }
   // Test the same smoothed centreline used by the pavement before
   // pruning tree trunks in the carriageway or the adjoining sidewalk.
   const clear=[];
   function reserve(x,y,w,d,b){
    const [u,v]=point(x,y),ang=a+b,c=cos(ang),s=sin(ang);
    clear.push([u,v,w/2+.78,d/2+.78,c,s])
   }
   function thin(){
    for(let i=trees.length-1;i>=0;i--){
     const [x,y]=trees[i];
     for(let j=0;j<clear.length;j++){
      const zone=clear[j],u=x-zone[0],v=y-zone[1];
      if(Math.abs(u*zone[4]+v*zone[5])<zone[2]&&Math.abs(v*zone[4]-u*zone[5])<zone[3]){
       trees.splice(i,1);break
      }
     }
    }
   }
   function street(nodes,w=7.4,main=false,smooth=false){
    const pts=smooth?new T.CatmullRomCurve3(nodes.map(([x,y])=>new T.Vector3(x,y,0))).getPoints(nodes.length*4).map(p=>[p.x,p.y]):nodes;
    for(let j=1;j<pts.length;j++){
     const [x,y]=pts[j-1],[X,Y]=pts[j];
     reserve((x+X)/2,(y+Y)/2,Math.hypot(X-x,Y-y),w+1.3,Math.atan2(Y-y,X-x))
    }
    const draw=smooth?curve:path;
    if(smooth){
     draw(nodes,w,main?0x585a59:0x686964,.221,main?1.49:.82,4,0xc5b9a4);
     if(main)draw(nodes,.19,0xf1cd7c,.236,0,9)
    }else{
     draw(nodes,w+(main?4.7:2.1),0xc8bca9,.202,3);
     draw(nodes,w,main?0x585a59:0x686964,.221,4);
     if(main)draw(nodes,.18,0xf1cd7c,.236,9)
    }
   }
   function row(start,end,n,r=1,jitter=0){
    for(let j=0;j<n;j++){
     const t=(.5+j)/n,x=start[0]+t*(end[0]-start[0]),y=start[1]+t*(end[1]-start[1]);
     const p=point(x+(rnd()-.5)*jitter,y+(rnd()-.5)*jitter);
     tree(...p,(.75+.48*rnd())*r);
     if(j%2===0&&r>.68)for(let k=0;k<3;k++){
      const rad=r*(1+2*rnd()),t=tau*rnd();
      shrub(p[0]+rad*cos(t),p[1]+rad*sin(t),.17,1+rnd(),.61+rnd()*.49,dry?k%2:3)
     }
    }
   }
   function grove(start,end,n,spread,r=1){plant(...point(...start),...point(...end),n,spread,r)}
   // Framed window reveals, entrance shelter, service cores and rooftop plant.
   // The labels describe uses from the program, not official building names.
   function wing(x,y,w,d,stories,b=0,label='',brick=dry?0xad7a52:0xa26c51,roof=false){
    const f=frame(x,y,b),{p,box,walk,face,pane,post,doors,bed}=f;
    reserve(x,y,w+2,d+2,b);
    const v=d/2,h=stories*3.83+.87,clad=dry?0xd5b886:0xccb9a0,metal=0x576369;
    box(0,0,w,d,.12,h-.12,brick,8);
    box(0,0,w+.36,d+.36,.13,.81,0x938878,15);
    box(0,0,w+.97,d+.97,h-.61,.63,clad,15);
    for(const k of [-1,1]){
     const n=Math.max(3,Math.floor((w-4)/4.6));
     for(let j=0;j<stories;j++){
      for(let i=0;i<n;i++){
       const u=(w-3)*((i+.5)/n-.5);
       if(k===1&&Math.abs(u)<4.8)continue;
       pane(u,k*(v+.055),2.86,1.35+3.83*j,2.18,0xe4d9c6,k,0)
      }
      face(0,k*(v+.087),w,3.77+j*3.83,.179,clad,15)
     }
     const end=mainPost(...f.xy(k*w/2,0),a+b-k*pi/2);
     for(let j=0;j<stories;j++)for(let i=-1;i<=1;i++)end.pane(i*d*.279,.118,2.71,1.34+3.83*j,2.12,clad,1,0);
     box(k*(w/2-1),0,1.74,d+.34,.72,h-.71,clad,15);
     box(k*4,v+.81,.83,1.84,.28,h-.02,clad,15);
     post(k*3.81,v+4.74,.155,.24,3.72,metal,6);
     for(let t=0;t<3;t++)bed(k*(7+t*3.5),v+1.12,2.78,1.14,4,.21,.7,t%2?0:3)
    }
    face(0,v+.14,7.45,.44,h-.4,0x435e72,14);
    for(let i=1;i<stories;i++)box(0,v+.53,7.3,.82,i*3.83+.59,.23,metal,7);
    for(let k of [-1,0,1])box(1.8*k,v+.227,.108,.2,3.78,Math.max(.25,h-3.8),clad,7);
    box(0,v+2.64,10.12,5.5,3.89,.51,metal,7);
    box(0,v+2.64,10.43,5.81,4.39,.15,clad,15);
    box(0,v+4.77,6.6,.35,3.81,.08,0xffdfae,11);
    doors(0,v+.26,3.62,.258,3.26);
    if(label)signage(label,...p(0,v+5.407,4.141),Math.min(9.15,label.length*.31),.37,a+b);
    walk(0,v+6.88,6.3,13.61,.274);
    walk(0,v+4.38,w+3.81,2.42,.269);
    for(let k of [-1,1])walk(k*(w/2+1.72),1.91,2.5,d+5.32,.268);
    if(roof)f.eave(0,0,w,d,h,Math.min(6.46,d*.185),brick,metal,0xd1c5b1,Math.min(w*.24,d*.31));
    else{
     box(0,0,w-.94,d-.94,h+.025,.03,0x92948e,0);
     for(let i=0;i<3;i++){
      box(w*.271,-d*.213+i*3.09,w*.23,2.49,h+.09,.4,0x394d5e,13);
      box(-w*.271+i*3.87,-.54,2.81,3.4,h+.12,1.26,0xc2c3be,7);
      post(-w*.271+i*3.87,-.54,.98,h+1.4,.12,metal)
     }
     for(let i=0;i<=4;i++)box(w*(.156+i*.0575),-d*.213+3,.076,8.72,h+.49,.08,0x9ea9ab,7)
    }
   }
   // A running oval with an infield. Straightaway and bend radii can follow
   // the existing track at Sugar Grove or illustrate a new sports venue.
   function track(x,y,b=0,scale=1,stand=false){
    const f=frame(x,y,b),{box,xy,post}=f;
    reserve(x,y,(stand?113:88)*scale,170*scale,b);
    const R=39*scale,L=43*scale;
    function ring(r,w,z,c,m){
     for(let k of [-1,1]){
      box(k*r,0,w,2*L,z,0,c,m);
      const t=a+b+(k===1?0:pi);
      withFinish(m,()=>arc(...xy(0,k*L),r,w,z,0,c,t,t+pi))
     }
    }
    for(let k of [-1,1])withFinish(2,()=>disk(...xy(0,k*L),R,R,.304,0,0x638849,a+b,0x638849,48));
    box(0,0,R*2,L*2,.304,0,0x638849,2);
    ring(R,8.5*scale,.316,stand?0xa75b42:0x47474b,9);
    for(let j=-3;j<=3;j++)ring(R+j*1.32*scale,.117,.327,0xd8cebd,9);
    if(stand){
     field(...point(x,y),a+b,scale*.98);
     for(let k of [-1,1]){
      for(let j=0;j<9;j++){
       const u=k*(R+7+j*1.16);
       box(u,0,1.21,81,.16,.85+j*.58,0xb3ac9d,15);
       for(let i=-1;i<=1;i++)box(u,i*26,.77,24,1.01+j*.58,.34,k===1?0x304e62:0x36596b,7)
      }
      for(let j of [-1,1]){
       const u=k*(R+17);
       post(u,j*43,.28,.18,19.7);
       box(u,j*43,.78,4.74,19.2,1.8,0x455258,7);
       for(let m=-2;m<=2;m++)box(u-k*.41,j*43+m*.84,.22,.65,19.52,.95,0xe3dec9,9)
      }
     }
     box(-R-16,0,4.87,22,5.58,3.35,0x9d8972,15);
     box(-R-13.49,0,.12,21,6.74,1.68,0x2a4355,14);
     box(-R-15,0,7.79,25,8.93,.51,stone,15)
    }
   }
   function courts(x,y,b=0,n=2){
    const {box,post}=frame(x,y,b);
    reserve(x,y,17*n,35,b);
    box(0,0,17*n,35,.275,0,0x557868,9);
    for(let j=0;j<n;j++){
     const u=(j+.5-n/2)*17;
     box(u,0,11,23.8,.291,0,0x4e7384,9);
     for(let k of [-1,1]){
      for(let t of [4.16,5.48])box(u+k*t,0,.097,23.81,.307,0,white,9);
      box(u,k*11.89,11,.109,.307,0,white,9);box(u,k*6.4,8.23,.101,.307,0,white,9);
      post(u+k*6.28,0,.076,.277,1.12,0x485250,6)
     }
     box(u,0,.093,12.8,.307,0,white,9);
     box(u,0,12.56,.051,.364,.83,0x5d655e,17);
     box(u,0,12.56,.061,1.19,.062,white,9)
    }
   }
   return {point,frame,polygon,path,curve,street,row,grove,wing,track,courts,thin,reserve}
  }
  function townPorch(frame,w,v,start,rise,f,n,c=0xf0e7ce,canopy=0x685853){
   const {box,xy,p,walk,doors}=frame,depth=2.84,bay=w/n;
   for(let j=0;j<f;j++){
    const z=start+j*rise;
    box(0,v+1.4,w+.56,depth+.16,z-.34,.34,c,15);
    box(0,v+1.45,w+.59,depth+.32,z+rise-.51,.36,c,9);
    for(let i=0;i<=n;i++){
     const u=w*(i/n-.5);
     box(u,v+2.6,.26,.26,z,rise-.49,c,9);
     box(u,v+2.6,.39,.39,z,.54,c,9);
     box(u,v+2.6,.46,.46,z+rise-.72,.22,c,9);
     if(i===n||(!j&&Math.abs(u+bay*.5)<1.5))continue;
     for(let r of [.19,.94])box(u+bay*.5,v+2.6,bay,.106,z+r,.099,c,9);
     for(let t=.25;t<bay-.15;t+=.19)frame.face(u+t,v+2.61,.061,z+.25,.7,c)
    }
    doors(0,v+.08,2.3,z,2.83,c)
   }
   const e=start+f*rise-.22;
   withFinish(0,()=>quad(p(-w/2-.51,v-.06,e+.98),p(w/2+.51,v-.06,e+.98),p(w/2+.51,v+3.27,e),p(-w/2-.51,v+3.27,e),canopy));
   box(0,v+3.19,w+1.04,.17,e-.17,.19,c,9);
   const nstep=Math.round((start-.24)/.16);
   for(let i=0;i<nstep;i++)box(0,v+3.08+i*.32,bay,.34,.19,(start-.23)*(1-i/nstep),stone,15);
   for(let k of [-1,1]){
    const X=k*bay*.489;
    for(let r of [0,nstep])box(X,v+3+r*.32,.108,.108,r?.21:start,.96,c);
    quad(p(X,v+3,start+.88),p(X,v+3+nstep*.32,1.08),p(X,v+3+nstep*.32,1.19),p(X,v+3,start+.995),c)
   }
   walk(0,v+6,bay,7)
  }
  // Masonry teaching wings, set back ribbon windows and a weathered mechanical roof.
  function civicWing(x,y,w,d,f,a,c,rim,style=0,roof=0xc3bcad){
   const q=mainPost(x,y,a),{box,xy}=q, rise=4.25, h=f*rise+1.19;
   box(0,0,w,d,.17,h-.17,c,8);
   box(0,0,w+.31,d+.31,.11,.74,rim,15);
   for(let side=0;side<4;side++){
    const W=side%2?d:w,D=side%2?w:d,A=a+side*pi/2;
    const l=mainPost(...axis(x,y,0,D*.5,A).slice(0,2),A);
    const n=Math.max(2,Math.round((W-3.72)/(style===1?4.4:6.67))),pitch=(W-3.72)/n;
    for(let i=0;i<n;i++){
     const u=(i-(n-1)*.5)*pitch;
     if(style===1&&i%4===0)l.box(u,0,pitch-.16,.33,.3,h-.36,c,8);
     else for(let j=0;j<f;j++){
      const W=style===2?pitch-.16:style===1?pitch-.58:pitch-1.27,z=j*rise+1.21;
      l.wall(u,.092,W,z,2.56,1.51,0x484d4f,2.6);
      l.box(u,.185,W+.25,.36,z-.14,.15,rim,15);
      l.box(u,.211,W+.23,.4,z+2.51,.16,style===2?0x585758:rim,7);
      if(style===2)l.box(u,.123,W+.11,.11,z+2.75,1.18,0x525250,7);
      else l.face(u,.211,W,z+1.88,.07,0x4d4e4c);
     }
     if(style===1)l.box(u+.49*pitch,.34,.28,.94,.41,h-.52,rim,15);
     if(style===2)l.box(u+.495*pitch,.25,.44,.68,.58,h-.67,rim,15)
    }
    for(let k of [-1,1])l.box(k*(W*.5-.74),.11,1.48,.3,.61,h-.56,c,8);
    if(!style)for(let j=1;j<f;j++)l.box(0,.154,W,.31,j*rise+.13,.23,rim,15);
   }
   box(0,0,w+.49,d+.49,h-.02,.58,rim,15);
   box(0,0,w-.4,d-.4,h+.54,.04,roof,0);
   for(let k of [-1,1]){
    box(k*w*.49,0,.37,d-.21,h+.57,.47,0x8a8781,7);
    box(0,k*d*.49,w-.22,.37,h+.57,.47,0x8a8781,7);
    box(k*w*.21,-d*.13,w*.22,6.62,h+.58,1.3,0x8e9190,7,0xc8cac3);
    for(let t=-2;t<=2;t++)box(k*w*.21+t*w*.04,-d*.13,w*.031,5.17,h+1.88,.096,0x5f6261,7)
   }
   return q
  }
  if(id==='ca'){
   // Presidio Main Post. The six paired brick barracks step down Montgomery Street.
   const a=-pi/2+.045, brick=0x9c5038, red=0xaf5133, cream=0xeee3cd;
   const post=mainPost(-68,0,a);
   const {box,walk,xy,lamp,bench,bed}=post;
   box(36,65.5,313,53,.13,0,0x71954e,2);
   for(let j=0;j<15;j++)box(-115+j*21+5,65.5,10,53,.131,0,j%2?0x789954:0x71914b,2);
   walk(8,29,391,10,.24,0x8f877b);
   box(8,29,392,7.8,.256,0,0x626569,4);
   walk(36,36.35,316,5.2,.262);walk(36,95.65,316,6.7);
   for(let k of [-120,-1,127,193])walk(k,66,3.9,77,.27);
   for(let k of [-198,205])walk(k,62,8,281);
   for(let j=0;j<6;j++){
    const u=157-j*62;
    const f=mainPost(...xy(u,0),a);
    const {box,pane,face,p,eave,bed}=f;
    // Hipped tile cross wings behind the long double-height porch.
    for(let k of [-1,1]){
     const q=mainPost(...f.xy(k*16.87,-16.3),a+pi/2);
     q.box(0,0,24,11.8,.14,8.93,brick,8);
     q.box(0,0,24.3,12.1,.17,1.18,0xa89b88,15);
     q.eave(0,0,24,11.8,9.24,3.96,brick,red,cream,4.3);
     for(let d of [-1,1])for(let t=-3;t<=3;t++)for(let floor=0;floor<2;floor++)q.pane(t*3.05,5.96*d,1.4,1.89+3.73*floor,2.23,cream,d,0);
     for(let b of [-1,1])box(k*16.85+b*2.6,-15.9,1,1,9,4.68,brick,8)
    }
    box(0,0,46,14,.11,9.75,brick,8);
    box(0,0,46.24,14.2,.12,1.28,0xa08a73,15);
    box(0,0,46.25,14.3,1.26,.17,cream,15);
    box(0,0,46.18,14.2,5.31,.16,cream);
    eave(0,0,46,14,9.98,4.31,brick,red,cream,5.1);
    for(let k of [-1,1]){
     for(let t=-6;t<=6;t++)for(let floor=0;floor<2;floor++){
      if(t||k<0)pane(t*3.32,k*7.045,1.48,2.03+3.97*floor,2.39,cream,k,k>0?2:0)
     }
     for(let t=-2;t<=2;t++){
      const u=t*6.62;
      box(u,k*3.14,2.22,4.5,10.58,2.04,cream);
      pane(u,k*5.43,1.21,10.94,1.52,cream,k,1);
      const r=mainPost(...f.xy(u,k*3.12),a+pi/2);
      r.eave(0,0,4.64,2.16,12.67,.99,cream,red,cream)
     }
     for(let t of [-1,1]){
      box(k*(9.68+t*6.9),-.3,1.34,1.1,9.57,5.94,brick,8);
      box(k*(9.68+t*6.9),-.3,1.51,1.29,15.47,.23,0xb78e68,15)
     }
     const side=mainPost(...f.xy(23*k,0),a-k*pi*.5);
     for(let t of [-1,0,1])for(let floor=0;floor<2;floor++)side.pane(t*3.72,.04,1.55,2.04+3.97*floor,2.39,cream);
     for(let i=0;i<9;i++)box(k*(3.19+i*2.26),8.26,.59,1.89,.24,1.07,0x9b4f3d,8);
     bed(k*12.1,10.63,18.2,1.24,30,.2,.92);
     bed(k*11.9,11.91,18,.91,34,.2,.52,0);
     f.walk(k*25.3,1,2.7,49);
     f.walk(k*12,13.87,22.7,2.42)
    }
    townPorch(f,43.3,7,1.39,4.08,2,13,cream,red);
    f.walk(0,20,3.42,15);
    f.walk(0,21,46,2.65,.255);
    f.lamp(-4.51,22.61,.25,true);
    f.bench(6.4,19.36);f.bench(-17,19.36);
    f.marker(-4.51,15.51,'MAIN POST',3,0x334c42);

    for(let k of [-1,1]){
     tree(...f.xy(k*20,16.53),.77+rnd()*.26);
     tree(...f.xy(k*21.6,-36),1.19+rnd()*.34)
    }

    if(j%2===1)motorcar(...f.xy(-12,31.18),.268,a+pi*.5,[0,0x773e39,0,0xe3dac5,0,0x657885][j])
   }
   for(let t=-106;t<194;t+=22){
    lamp(t,34.35,.24,true);lamp(t,98.67,.24,true);
    bench(t+7,38.55,.27,1);bench(t-2,92.48,.27,-1);

    tree(...xy(t,102.5),1.02);tree(...xy(t,151),1.3)
   }

   post.flag(-114,65,22);
   for(let t of [-68,57,142]){
    parking(...xy(t,112.61),t===142?48:94,19.44,a);
    walk(t+23,125,3.18,47,.224)
   }
   for(let t of [-146,76])walk(t,143,4.31,82,.252);
   box(0,141,219,17,.12,0,0x8c945e,2);
   box(16,191,210,28,.12,0,0x8c945e,2);
   for(let t of [-150,-91,-29,33,95,157]){
    walk(t,191,3.4,84,.245);
    walk(t+19,-28,2.78,23,.238)
   }
   for(let i=0;i<6;i++){
    let u=157-i*62;
    box(u,16.34,46,12,.126,0,0x809655,2)
   }
   for(let t of [-160,-96,-27,34,101])parking(...xy(t,-47),53,15.9,a);
   // Existing park context only. The California bid does not assign buildings.
   // The original parade ground and the long hipped blocks to its east.
   const avenue=.045, chalk=0xeadbc0, bark=0x784638;
   const row=(x,y,w,d,h,angle=avenue,color=chalk,tile=0xb85839)=>{
    const f=mainPost(x,y,angle);
    f.box(0,0,w,d,.11,h,color,9);
    f.box(0,0,w+.21,d+.19,.13,.68,0xb69d81,15);
    f.eave(0,0,w,d,h+.23,d*.257,color,tile,cream,Math.min(w*.28,d*.39));
    for(let side of [-1,1])for(let j=0;j<Math.round(h/3.95);j++){
     const n=Math.round(w/3.65);
     for(let t=0;t<n;t++)f.pane((t+.5-n/2)*w/n,(d*.5+.028)*side,1.48,1.08+j*3.78,2.06,cream,side,0)
    }
    return f
   };
   const route=(path,width=7)=>campusPath(path,width,0x646769,.219,.88,0xb9b29e);
   walk(8,-37,405,9);
   route([[-226,-187],[-110,-190],[1,-201],[116,-212],[234,-224],[385,-224]],10);
   route([[111,-212],[103,-31],[96,100],[87,268]]);
   route([[204,-219],[205,-42],[199,112],[191,273]]);
   route([[274,-221],[270,-53],[261,113],[250,288]]);
   route([[-155,261],[-37,263],[89,271],[192,275],[251,277]]);
   route([[-4,101],[96,103],[201,107],[262,109]],5);
   for(let x of [116,154,219,255]){
    link(x+4,-92,x-12,266,2.56,paver,.244);
    for(let t=-78;t<268;t+=24){
     if(Math.abs(t-105)<7)continue;
     tree(x-4-t*.044,t,.76+rnd()*.4)
    }
   }
   flat(133,3,34,182,0x849952,avenue,.161);
   for(let y of [-94,0,95])link(98-y*.044,y,162-y*.044,y+2.74,2.66,paver,.254);
   for(let y of [-4,116]){
    const x=181-y*.045;
    const b=row(x,y,86,13.9,8.04,a,0xe7c299);
    for(let k of [-1,1]){
     row(...b.xy(38*k,0),24,12,8.42,avenue,0xe3c09a);
     for(let u of [8,23])b.box(u*k,0,1.08,1.12,8,5,brick,8);
     b.walk(0,11*k,63,2.6);
     b.walk(0,13*k,3.3,11)
    }
   }
   row(99,-138,76,12,8.6,a);
   row(145,-117,48,10,6.93);
   for(let x of [126,145,164])row(x+.6,-134,24,9.52,6.48,a,0xdbc4a4);
   row(147,-187,32,12.6,6.9);parking(147,-163,42,18,avenue);
   // The compact frame houses along Funston Avenue, with west-facing verandas.
   for(let y of [-54,-27,-2,25,50,76,129,154,179,204,229,253]){
    const x=242-y*.046;
    const f=row(x,y,14.2,12.8,6.63,a+pi,0xede2cf,0xa9573b);
    const back=f.xy(2.1,-9.12);
    row(...back,8.72,7.17,4.23,a+pi,0xe5d6c3);
    f.box(0,7.59,14.28,2.65,.07,.59,cream,15);
    f.box(0,7.56,14.53,3.11,3.65,.24,cream,9,0x9b5543);
    f.box(0,6.5,1.83,.23,.69,2.71,0x405a50,9);
    for(let j=-2;j<=2;j++)f.box(j*3.26,8.58,.16,.16,.64,3.05,cream,9);
    f.box(-3.14,-.97,1.12,1.01,6,4.73,bark,8);
    for(let i=0;i<3;i++)f.box(0,9.12+i*.38,2.7,.39,.2,.36-i*.12,cream,15);
    f.walk(0,21,2.1,22);
    for(let k of [-1,1])f.bed(k*4,9.75,4.3,1.39,9,.16,.88,3)
   }
   for(let y of [-48,-14,25,72,137,177])row(297-y*.04,y,23.6,14.5,7,a,0xe3caac);
   // South end of the Post: theatre, plaza, chapel and Officers’ Club courtyard.
   row(-18,224,42,28,9.1,a);row(-17,243,28,9,8.48);
   row(-80,228,35,17,7.85,a,0xcbaa91);row(22,222,43,14.4,7.07,a);
   row(-159,-38,31,17,7.43,a);row(-184,32,24,11,6.5,a);
   row(-229,112,53,22,6.87,-.43);
   parking(122,151,37,77,avenue);parking(120,230,37,62,avenue);
   row(168,224,42,12,6.72);row(166,248,43,11.5,6.58);
   flat(64,204,42,119,0x88945a,avenue,.164);
   for(let x of [42,89])link(x+3,147,x-2,264,3.6,paver,.25);
   for(let y of [157,218,259])link(42,y,88,y+2,3.26,paver,.254);
   const squarePost=mainPost(63,219);
   disk(63,219,7.4,7.4,.23,.065,paver);
   squarePost.box(0,0,3.6,3.6,.27,.56,0xb4afa0,15);
   squarePost.box(0,0,2.48,2.48,.82,1.32,0xc5b69f,15);
   squarePost.box(0,0,1.29,1.39,2.12,2.4,0x726758,7);
   row(107,294,42,15.9,6.92);row(150,293,24.9,13.22,6.84);
   row(107,318,34,15,5.67);row(89,305,31,10.2,5.71,a);
   row(229,295,43,11.8,7.87,avenue,0xba8262);
   const chapel=mainPost(162,326,avenue);
   chapel.box(0,0,31,12,.1,6.84,cream,9);
   chapel.eave(0,0,31,12,7,4.22,cream,red,cream);
   for(let k of [-1,1])for(let t=-3;t<=3;t++)chapel.pane(t*4,6.04*k,1.7,1.51,3.83,cream,k,0);
   chapel.box(-11.7,0,4.3,4.3,6.55,6.16,cream,9);
   chapel.eave(-11.7,0,4.48,4.48,12.94,2.91,cream,red,cream,2.29);
   // Visitor and transit buildings, shuttle bays and pedestrian park approach.
   const visitor=row(48,-233,29,20,5.31,a,0xd69f7e);
   visitor.walk(0,13,34,6.36);
   for(let k of [-1,1])visitor.bench(8*k,11.69);
   row(96,-245,26,10.4,5.35,a,0xc29876);
   row(195,-296,52,15,7.43,a,0xdebb8e);
   row(159,-264,27,11.55,5.2);
   parking(153,-305,33,61,avenue);
   route([[103,-210],[106,-316],[134,-346],[199,-349],[238,-227]],6);
   const transfer=mainPost(74,-252,avenue);
   transfer.walk(0,0,12,61);
   for(let k of [-1,1]){
    transfer.box(0,12*k,7.25,19,3.72,.26,0xa7a69d,7,0xd7d4c2);
    for(let i=-1;i<=1;i++)transfer.post(0,k*12+i*7.4,.21,.26,3.51,0x495750,8);
    transfer.bench(2,12*k);transfer.lamp(-4.63,24*k,.24,true)
   }
   campusPath([[-186,-180],[-132,-244],[-55,-296],[40,-309],[68,-289],[74,-225]],6.41,paver,.266);
   campusPath([[-179,-174],[-115,-208],[-8,-213],[34,-240],[3,-284],[-64,-321],[-116,-341]],4.83,paver,.268);
   campusPath([[-270,-199],[-198,-257],[-98,-318],[4,-357],[73,-365]],3.85,paver,.266);
   for(let j=0;j<6;j++){
    const x=-118+j*21,y=-238-j*7;
    const f=mainPost(x,y,-.346);
    f.bed(0,0,14,8,31,.12,1.32,0);f.bed(0,-3,15,3,17,.12,1.74,3)
   }
   plant(-274,-69,-239,-136,94,68,1.82);plant(-146,-140,-140,190,44,13,1.27);
   plant(-187,57,-195,245,93,27,1.66);plant(-165,201,-237,359,184,81,2.03);
   plant(235,-194,225,-83,47,48,1.43);plant(314,-21,318,235,103,25,1.57);
   plant(97,359,255,369,122,42,1.65);plant(26,304,33,375,39,20,1.38);
   plant(-191,-239,-98,-297,39,12,1.33);plant(8,-352,63,-330,23,23,1.07);
   // The historical raster predates Tunnel Tops. Use the present green
   // connection over the parkway, with lookouts and gathering spaces.
   const tops=[[-190,-210,-146],[-214,-211,14],[-259,-189,52],[-293,-160,72],[-329,-115,90],[-356,-62,81],[-373,6,54]];
   for(let i=1;i<tops.length;i++){
    const [y,l,r]=tops[i-1],[Y,L,R]=tops[i];
    withFinish(2,()=>quad([l,y,.108],[r,y,.108],[R,Y,.108],[L,Y,.108],0x889d56))
   }
   for(let [x,y,t] of [[-163,-221,-.63],[-71,-305,-.43],[23,-336,-.11]]){
    const q=mainPost(x,y,t);
    q.walk(0,0,16,9,.26);q.walk(0,9,3.52,11.2,.27);
    for(let u of [-4.3,0,4.3])q.bench(u,2.57,.26,-1);
    q.box(0,-4.41,16,.08,1.24,.07,0x5b594d,7);
    for(let i=-4;i<=4;i++)q.post(i*1.97,-4.41,.07,.27,.99,0x5b594d,7)
   }
   const ring=mainPost(-34,-241);
   disk(-34,-241,13,13,.14,.14,0xc2b08e);
   disk(-34,-241,2.4,2.4,.28,.44,0x978572,0,0x484644,24);
   for(let k=0;k<13;k++){
    const u=k*tau/15;
    const [x,y]=ring.xy(9*cos(u),9*sin(u));
    mainPost(x,y,u+pi*.5).bench(0,0,.28)
   }
   for(let i=0;i<5;i++){
    const x=-136+i*18,y=-274-i*7.7;
    const q=mainPost(x,y,-.42);
    q.box(0,0,3.72,1.05,.23,.81,bark,19);
    for(let k of [-1,1])q.box(0,k*1.08,3.87,.43,.17,.5,0xb88a5b,19)
   }
   route([[-125,-176],[-129,-41],[-132,83],[-136,194],[-124,237],[-113,261]]);
   route([[-222,72],[-164,111],[-120,120],[-44,123]],5.3);
   campusPath([[-222,72],[-197,21],[-181,-11],[-124,-47]],3.21,paver,.24);
   campusPath([[-118,109],[-154,171],[-153,244],[-189,300]],3.22,paver,.243);
   campusPath([[151,277],[138,302],[149,311],[166,312],[205,287]],3.31,paver,.242);
   plant(-182,-108,-212,-47,44,36,1.43);
   plant(-269,24,-314,110,29,43,1.47);plant(-306,192,-260,282,51,37,1.45);
   plant(-330,-89,-350,17,58,56,1.71);plant(-431,83,-395,158,42,33,1.53);
   plant(290,-160,324,-43,34,24,1.48);plant(330,198,297,334,71,24,1.49);
  }else if(id==='monroe'){
   // Fort Monroe. Historic quarters between the creek walk and the northeast corner of the moat.
   const buff=0xdac6a5,timber=0xf3ecdb,brick=0x995841, slate=0x524f4e;
   const coast=[[-718,-329],[-606,-263],[-505,-197],[-411,-137],[-360,-110],[-264,-100],[-207,-93],[-147,-94],[-81,-105],[-25,-126],[20,-154],[56,-197],[88,-254],[131,-364],[167,-459],[202,-565],[254,-719]];
   for(let j=1;j<coast.length;j++){
    const [x,y]=coast[j-1],[X,Y]=coast[j];
    withFinish(5,()=>tri([-718,-719,.126],[x,y,.126],[X,Y,.126],0x477e8a));
    const len=Math.hypot(X-x,Y-y);
    slab((x+X)/2,(y+Y)/2,len+.34,1.84,.03,.65,0x928779,Math.atan2(Y-y,X-x),0xc4b9a4);
    for(let i=0;i<len;i+=2.67){
     const [u,v]=axis(x,y,i,-1.31,Math.atan2(Y-y,X-x));
     dome(u,v,1.22+rnd(),.76+.65*rnd(),.69*rnd(),0x766e62,rnd(),.16,6,2)
    }
   }
   campusPath(coast.map(([u,v],i)=>[u+Math.max(1,1.18*(i-4)),v+Math.max(1,10-.96*(i-4))]),3.2,paver,.24,.46);
   campusPath([[-329,224],[-219,196],[-157,165],[-97,119],[-38,14],[24,-63],[105,-107],[155,-134],[241,-203]],8.55,road,.28,1.16);
   campusPath([[-188,166],[-101,103],[-46,6],[18,-71],[99,-115],[151,-143],[231,-209]],2.8,paver,.265);
   campusPath([[23,-61],[52,-22],[129,3],[159,12],[164,36],[113,182]],7,road,.258,1.1);
   campusPath([[160,-136],[181,-90],[249,-63],[235,15],[203,118],[192,219]],6.5,road,.261,1.1);
   const cottage=(x,y,w,a,finish)=>{
    const q=mainPost(x,y,a),{p,box,pane,face,walk,eave,xy,bed}=q;
    box(0,0,w,12.6,.26,8.61,finish,finish===brick?8:9);
    box(0,0,w+.27,12.81,.16,1.19,brick,8);
    box(0,0,w+.42,13,1.31,.21,timber);
    eave(0,0,w,12.6,9.05,4.48,finish,slate,timber,3.76);
    for(let k of [-1,1]){
     for(let j=-2;j<=2;j++)for(let f=0;f<2;f++){
      if(!j&&k>0)continue;
      let u=j*(w-3.4)/4;
      if(k===1)for(let b of [-1,1])face(u+b*1.16,6.34,.65,1.92+f*3.62,2.45,0x253d38);
      pane(u,k*6.38,1.52,1.91+f*3.62,2.42,timber,k,2)
     }
     const side=mainPost(...xy(k*w*.5,0),a-k*pi/2);
     for(let j of [-1,0,1])for(let f=0;f<2;f++){
      side.pane(j*3.8,.066,1.47,1.92+f*3.62,2.42,timber,1,2);
      for(let b of [-1,1])side.face(j*3.8+b*1.09,.052,.56,1.94+f*3.62,2.38,0x273e3a)
     }
     box(k*w*.339,-.48,1.46,1.33,9,5.44,brick,8);
     box(k*w*.339,-.48,1.66,1.47,14.44,.27,0xbf9980,15);
     bed(k*w*.326,9.81,w*.31,.66,18,.18,1.06);
     bed(k*w*.33,10.65,w*.3,.82,22,.18,.53,2);
     for(let j=0;j<4;j++)box(k*(2.65+1.97*j),7.53,.58,2.32,.15,1.21,brick,8);
     for(let j=0;j<3;j++)box(k*(2.86+2.19*j),8.87,2.14,.11,.21,.78,0x473f38,9)
    }
    for(let i=-1;i<=1;i++){
     box(i*5.26,3.65,2.36,3.31,10.03,1.95,timber,9);
     pane(i*5.26,5.35,1.34,10.18,1.68,white);
     mainPost(...xy(i*5.26,3.65),a+pi/2).eave(0,0,3.45,2.53,12,.87,timber,slate,timber)
    }
    townPorch(q,w-.9,6.3,1.38,3.77,2,5,timber,slate);
    walk(0,16.12,3.3,9.6);
    walk(0,17.54,w+8,2.88);
    q.lamp(w*.35,15.85,.18,true);
    q.bench(-w*.39,15.63);

   };
   const a=pi-.474;
   cottage(43,-50,21.6,a,buff);cottage(70,-64,20.4,a,0xe1d7c5);cottage(97,-78,21,a,brick);
   cottage(126,-93,20.8,a,0xe7d8bb);
   cottage(149,-46,19,.23,buff);
   cottage(177,-36,20,.23,brick);
   const q=mainPost(88,40,pi+.323),{box,post,eave,xy,pane,walk,bed}=q;
   // Institutional court, low pitched roof and projecting entry porch.
   for(let k of [-1,1]){
    const r=mainPost(...xy(k*23,0),pi*.5+.323);
    r.box(0,0,54,13,.16,8.43,brick,8);r.eave(0,0,54,13,8.8,3.14,brick,0xbc9260,timber,5.2);
    for(let l of [-1,1])for(let i=-6;i<=6;i++)for(let j=0;j<2;j++)r.pane(i*3.86,6.55*l,1.61,1.52+j*3.81,2.36,timber,l,0);
    box(0,21*k,60,15,.23,9.04,brick,8);
    box(0,21*k,60.2,15.19,.19,.97,0xb89e82,15);
    eave(0,k*21,60,15,9.38,3.59,brick,0xbe9864,timber,5.36);
    for(let i=-7;i<=7;i++)for(let j=0;j<2;j++)pane(i*3.96,28.55*k,1.8,1.67+j*3.86,2.51,timber,k,1);
    for(let s of [-1,1]){
     const u=k*(s>0?6.34:2.31);
     post(u,33.61,.46,.61,7.72,timber,14);post(u,33.61,.68,.23,.59,stone,14);
     post(u,33.61,.64,8.13,.56,timber,14)
    }
    bed(k*18,31,21,1.67,64,.19,.9)
   }
   box(0,31.48,16,6.37,.18,.64,stone);
   box(0,31.48,16.22,6.57,8.56,.61,timber);
   mainPost(...xy(0,31.48),pi*.5+.323).eave(0,0,6.4,16.1,9.22,3.45,timber,slate,timber);
   q.lintel(0,35.06,16.57,9.19,3.51,timber,0xd9d2c0);
   q.doors(0,28.72,2.94,.85,3.3,timber);
   for(let i=0;i<4;i++)box(0,34.8+i*.31,15.95,.32,.17,.61-i*.145,stone,15);
   walk(0,45,8,18);walk(0,41.3,105,3.1);

   for(let i of [-1,1])for(let j=0;j<3;j++)tree(...xy(i*(11+j*8),37.2),1.09);
   for(let j=0;j<3;j++)place(217-18.26*j,-41+j*54,43,15.4,10.83,pi/2+.32,brick,slate);
   for(let j=0;j<4;j++)place(119+j*30,-154-j*16,27,14.1,7,a,0xe7dfc9,slate);
   for(let j=0;j<3;j++){
    const X=-37+j*34,Y=81-j*39;
    place(X,Y,25,13.4,7.7,a-.22,brick,slate);
    link(X-4,Y-6,X-22,Y-22,3.04,paver,.244);
    tree(X+12,Y+4,1.19)
   }
   place(-219,122,62,19,10,pi-.49,brick,slate);
   const shore=mainPost(70,-64,a);
   shore.walk(0,38,120,3.2,.265);
   for(let s of [-55,-15,38]){
    shore.walk(s,53,2.8,31,.258);shore.walk(s,27,2.8,24,.266);
    shore.lamp(s-2.5,43,.22,true)
   }
   for(let t of [-67,-52,-41,-36,-26,-9,17,22,34,49,63])tree(...shore.xy(t,55+5*rnd()),1.53*rnd()+.59);
   for(let k of [-1,1]){
    shore.bed(k*19,39.99,12,.61,29,.19,.47,0);shore.bed(k*10,36,4,.6,14,.18,.48,0)
   }
   shore.flag(-28,34,17.8);shore.marker(7.77,27.8,'FORT MONROE',4.8,0x2f493c);
   for(let k of [-1,1]){
    shore.bench(15.6*k,36.19);shore.lamp(19.8*k,36.24,.22,true);
    shore.bed(15*k,34.6,7,1.4,26,.21,.67,0);
    for(let t of [13,41,70])tree(...shore.xy(k*t,13.92),1.28+.23*rnd())
   }

   motorcar(...shore.xy(-22.86,23.5),.29,a-pi/2,0x8e999d);
   for(let t of [-31,-61,-80])tree(...shore.xy(t,32),1.35);
   plant(-258,-57,-78,-46,32,44,1.54);plant(-69,15,-189,119,21,28,1.28);
   plant(21,89,150,133,37,29,1.49);plant(97,-202,208,-261,36,48,1.4);

   campusPath([[-181,143],[-145,101],[-114,50],[-106,-13],[-150,-79]],3.5,paver,.242);
   campusPath([[-115,58],[-76,19],[-22,-57],[83,-159]],3.4,paver,.238);
   campusPath([[-12,0],[-63,-28],[-126,-53],[-180,-84]],3.6,paver,.242);
   campusPath([[90,-114],[98,-139],[128,-168],[204,-205]],2.8,paver,.234);
   campusPath([[170,-62],[146,-13],[128,38],[115,110]],3.22,paver,.231);
   campusPath([[183,-105],[164,-75],[125,-72],[106,-67]],3,paver,.241);
   campusPath([[199,-83],[184,-32],[134,106],[106,161]],3.14,paver,.238);
   link(48,23,30,58,3.01,paver,.261);
   for(let j=0;j<3;j++)link(217-j*18.26,-41+j*54,188-j*18.1,-48+j*54,3.33,paver,.267);
   plant(12,87,92,131,19,16,1.32);
   plant(136,93,174,-8,13,9,1.19);
   plant(241,104,253,-63,27,13,1.45);
   plant(13,56,30,16,7,6,1.15);
   plant(-31,35,-45,69,8,8,1.23);
   plant(-93,103,-53,37,11,12,1.24);

   // The expanded study follows the existing lawns and public park landscape.
   // No particular historic building is assigned a future Academy use.
   const beach=[[620,-710],[564,-517],[513,-317],[459,-104],[433,1],[387,154],[339,321],[255,513],[182,708]];
   const island=[...coast,...beach,[-712,715],[-712,-324]];
   withFinish(2,()=>{for(let i=1;i<island.length;i++)
    tri([-10,54,.088],[...island[i-1],.088],[...island[i],.088],0x829353,1,false)
   });
   const tide=(j,d,z)=>[beach[j][0]+d,beach[j][1],z];
   for(let j=1;j<beach.length;j++){
    const water=i=>[724,beach[i][1],.124];
    withFinish(5,()=>quad(tide(j-1,0,.124),tide(j,0,.124),water(j),water(j-1),0x508391,1,false));
    for(const [u,v,z,c]of [[-48,-35,.132,0xbfb68b],[-35,.2,.131,0xdac699],[0,3,.132,0x9ab5ac]])
     withFinish(3,()=>quad(tide(j-1,u,z),tide(j,u,z),tide(j,v,z),tide(j-1,v,z),c,1,false))
   }
   campusPath(beach.map(([x,y])=>[x-54,y]),4.3,paver,.232,.75);
   campusPath(beach.map(([x,y])=>[x-91,y]),8.8,road,.246,1.42);
   for(let j=1;j<beach.length;j++){
    const [x,y]=beach[j],[X,Y]=beach[j-1];
    plant(x-67,y,X-67,Y,15,5,1.07);
    link(x-98,y,x-12,y+(j===beach.length-1?-14:16),3.41,paver,.261);
    for(let t=0;t<11;t++){
     const x1=(x*t+X*(11-t))/11-42,y1=(y*t+Y*(11-t))/11;
     mainPost(x1,y1).bed(0,0,5,11,13,.15,.58,0)
    }
   }
   // Creek pier and the public shoreline path.
   const pier=mainPost(161,-359,pi+.294);
   pier.box(65,0,130,4.16,.282,.48,0x977050,9,0xb79974);
   pier.box(127,0,7,14,.32,.44,0x85644a,9,0xb79974);
   for(let k of [-1,1]){
    for(let j=1;j<32;j++){
     pier.post(j*3.93,k*1.94,.145,.123,1.81,0x77543c,7);
     if(j%8===0)pier.lamp(j*3.93,k*1.94,.77,true)
    }
    for(const z of [1.12,1.67])pier.box(63,1.94*k,121.6,.14,z,.12,0x71563d,9);
    pier.bench(126,4.6*k,.77,-k)
   }
   for(let i=0;i<172;i++)pier.box(.375+i*.75,0,.034,4,.757,.019,0x745032,9);
   for(let i=0;i<4;i++)pier.box(-1.11+i*.32,0,.32,4.17,.146,.17+.137*i,stone,15);
   campusPath([[162,-358],[187,-348],[195,-313],[199,-276],[224,-254],[241,-203],[268,-151],[278,-64],[274,74],[217,262],[128,418],[83,554],[20,674]],7.16,road,.24,1.2);
   campusPath([[181,-371],[206,-445],[256,-548],[319,-712]],7.61,road,.258,1.3);
   campusPath([[191,-344],[266,-337],[340,-308],[421,-261]],6.94,road,.259,1.12);
   campusPath([[236,-207],[310,-226],[355,-181],[398,-165]],6.26,road,.279,1.18);
   campusPath([[263,-67],[322,-45],[353,-13],[345,32]],8.13,road,.286,1.13);
   place(226,-303,40,18,8.29,-1.28,brick,slate);
   place(279,-301,37,19,7.1,-1.29,buff,0x947b66);
   place(365,-140,56,18,9.7,-1.22,timber,slate);
   place(324,-128,41,15,8.2,-1.24,brick,slate);
   for(let i=0;i<3;i++)place(305-i*13,8+42*i,31,15,8.36,-1.27,brick,slate);
   parking(288,-261,32,44,.246);parking(230,-119,49,32,.34);
   parking(233,-383,73,42,.249);
   // Recreational fields and courts on the neck of the peninsula.
   for(const [x,y,R,a]of [[363,-414,61,.34],[320,-564,69,1.84],[432,-577,54,-.14]]){
    const t=mainPost(x,y,a);
    withFinish(2,()=>disk(x,y,R,R,.146,0,0x728f49));
    const [u,v]=t.xy(-21,19);
    withFinish(3,()=>arc(u,v,16.5,32.98,.172,0,0xb48758,a-pi/2,a));
    t.box(-11,9,20,20,.181,0,0x709253,2);
    for(let i=0;i<=1;i++)for(let j=0;j<=1;j++)t.walk(-21+20*i,19-20*j,1.06,1.06,.195,white);
    t.walk(9,19,60,.21,.196,white);t.walk(-21,-11,.21,60,.197,white);
    t.walk(-27,3,3.89,21,.211,0xabaaa3);t.walk(-4,25,21,3.89,.213,0xabaaa3)
   }
   for(let i=0;i<3;i++){
    const u=318+i*22,v=-253+i*6;
    const t=mainPost(u,v,.275);
    t.box(0,0,20.1,33,.201,0,0x60785d,2);t.box(0,0,11,23.8,.206,0,0x426a80,13);
    for(let k of [-1,1]){
     t.walk(5.46*k,0,.18,23.7,.211,white);t.walk(0,k*11.8,11,.16,.211,white);
     t.walk(0,6.55*k,10.9,.12,.211,white)
    }
    t.box(0,0,12,.077,.24,1.05,0xc3beb2,9)
   }
   plant(250,-445,299,-645,38,13,1.4);plant(400,-309,483,-636,57,12,1.35);
   plant(318,-60,315,-102,18,8,1.12);plant(250,105,218,218,24,7,1.23);
   // Mitered shoreline strips meet at the corners of the complete historic moat.
   const moat=[[-444,265],[-338,247],[-279,236],[-213,210],[-146,187],[-68,132],[-39,226],[-8,310],[112,407],[70,488],[38,553],[-109,605],[-219,679],[-286,623],[-455,581],[-417,492],[-408,421],[-425,351]];
   const edge=moat.map(([x,y],j)=>{
    const [x0,y0]=moat[(j+moat.length-1)%moat.length],[x1,y1]=moat[(j+1)%moat.length];
    const a=Math.atan2(y-y0,x-x0),b=Math.atan2(y1-y,x1-x);
    const d=1+cos(a-b);
    return (s,z)=>[x-s*(sin(a)+sin(b))/d,y+s*(cos(a)+cos(b))/d,z]
   });
   const profile=[[-22,.145],[-18,.55],[-17,.15],[16,.15],[16.5,2.56],[19,2.64],[25,4.84],[31,5],[42,.146]];
   const finishes=[[2,0x81964c],[15,0xbdaa8d],[5,0x457988],[15,0xb69c78],[15,0xcebb96],[2,0x839851],[2,0x768c4a],[2,0x7c9852]];
   for(let i=0;i<moat.length;i++){
    const q=edge[i],p=edge[(i+1)%edge.length];
    for(let j=1;j<profile.length;j++){
     const [m,c]=finishes[j-1],u=profile[j-1],v=profile[j];
     withFinish(m,()=>quad(q(...u),p(...u),p(...v),q(...v),c,1,j>3))
    }
    const l=q(28,5.077),r=p(28,5.077);
    link(l[0],l[1],r[0],r[1],2.86,paver,5.07)
   }
   // Bridge crossings and footways by the public green.
   for(const [x,y,a] of [[-235,219,1.21],[-412,453,.128],[70,488,pi+.435]]){
    const m=mainPost(x,y,a);
    m.box(-1,0,44,8.4,.16,.52,0xa99577,15,0xc7b598);
    m.walk(-1,0,44,5.9,.696,road);
    for(let s of [-1,1]){
     m.box(0,4*s,44,.24,.68,1.02,0xcdb99d,15);
     for(let j=-4;j<=4;j++)m.box(j*5,4*s,.69,.72,.67,1.29,0xb6a186,15)
    }
    for(const [u,v,z,Z]of [[19,28,.69,5.1],[28,48,5.1,.21],[-22,-39,.69,.22]])
     withFinish(3,()=>quad(m.p(u,-4,z),m.p(v,-4,Z),m.p(v,4,Z),m.p(u,4,z),0xb7a891))
   }
   // The existing parade lawn and the civic buildings surrounding it.
   const parade=mainPost(-187,451,-.335);
   parade.box(0,0,176,99,.153,0,0x809952,2);
   const drive=(nodes,w=6.78)=>campusPath(nodes,w,road,.267,1.03);
   const loop=[[-304,437],[-282,417],[-213,389],[-119,356],[-88,359],[-57,413],[-44,454],[-95,488],[-192,521],[-270,544],[-304,501],[-315,456],[-304,437]];
   drive(loop);
   campusPath(loop,2.33,paver,.286);
   drive([[-319,459],[-371,454],[-443,447],[-554,432],[-580,478],[-559,616],[-482,688]]);
   drive([[-234,189],[-220,251],[-200,284],[-172,326],[-150,366]]);
   drive([[110,506],[44,478],[-17,453],[-48,442]]);
   drive([[-145,252],[-201,279],[-329,317],[-369,410],[-348,527],[-279,584],[-193,602],[-125,563],[-26,505],[-6,449],[-39,385],[-97,335],[-145,252]]);
   for(let i=0;i<6;i++){
    const x=-316+i*34,y=391-i*12;
    place(x,y,25.8,15.1,10.8,-.335,i%2?brick:0xb47153,slate);
    link(x,y+3,x+9,y+27,3.11,paver,.271);
    tree(x+17,y+21,1.58);tree(x-14,y-12,1.47)
   }
   for(let i=0;i<5;i++){
    const [x,y]=parade.xy(-68+i*33,78);
    place(x,y,21.3,13.6,8.34,pi-.335,i%2?buff:brick,slate);
    link(x,y,x-9,y-28,3.32,paver,.273);
    tree(x-15,y-15,1.31)
   }
   for(let k of [-1,1]){
    for(let j=0;j<8;j++){
     const u=-79+22*j;
     tree(...parade.xy(u,k*53),1.14+.67*rnd());parade.lamp(u-3.5,k*50,.245,true);
     if(j%2)parade.bench(u+5,k*50,.24,-k)
    }
   }
   parade.flag(-5,-45,19.5);
   disk(...parade.xy(-5,-45),5.3,5.3,.168,.069,0xcebc96);
   parade.walk(-5,-51,3.1,8,.253);
   // White board-and-batten Gothic chapel at the edge of the lawn.
   const chapel=mainPost(-306,523,-2.38);
   chapel.box(0,0,12,27,.19,7.4,timber,9);
   mainPost(-306,523,-2.38+pi/2).eave(0,0,27,12,7.58,6.31,timber,slate,timber);
   for(let k of [-1,1]){
    const side=mainPost(...chapel.xy(k*6,0),-2.38-k*pi/2);
    for(let i=-3;i<=3;i++){
     const u=i*3.59;
     side.pane(u,.097,1.5,1.87,3.62,0xc5bbb0);
     withFinish(14,()=>tri(side.p(u-.65,.119,5.39),side.p(u+.65,.119,5.39),side.p(u,.119,6.61),0x35485d));
     side.box(u+1.75,.08,.22,.2,.33,7.16,0xf7eeda,9)
    }
   }
   chapel.box(0,14.1,5.5,3.68,.21,8,timber,9);
   chapel.doors(0,15.99,2.72,.24,3.55,0x7a5742);
   mainPost(...chapel.xy(0,14),-2.38+pi/2).eave(0,0,4.2,5.5,8.21,3.5,timber,slate);
   chapel.walk(0,24,3.31,16.2,.254);
   place(-112,242,57,21,9.6,1.21,brick,slate);
   place(-70,327,49,17,9.26,.84,brick,slate);
   place(-341,422,43,18,10.86,1.19,brick,slate);
   place(-220,578,58,15.4,10.8,-.31,brick,slate);
   parking(-246,319,76,29,-.36);parking(-61,481,42,24,-.36);
   plant(-286,365,-149,283,21,8,1.54);
   plant(-368,393,-364,519,27,14,1.52);
   plant(-46,386,-16,463,11,9,1.52);
   plant(-121,534,-234,599,22,12,1.36);
   // Existing visitor buildings and neighborhood blocks on the west bank.
   drive([[-690,-132],[-596,-118],[-495,-83],[-452,14],[-432,141],[-408,213],[-329,224]]);
   drive([[-618,-119],[-593,67],[-551,210],[-538,332],[-550,436]]);
   drive([[-685,256],[-533,232],[-405,203],[-334,211],[-219,196]]);
   drive([[-558,-105],[-442,-75],[-356,-28],[-294,53],[-278,115],[-281,204]]);
   for(let j=0;j<3;j++)place(-454+j*48,170-j*13,67,21,10.56,1.31,brick,slate);
   for(let j=0;j<5;j++){
    place(-614+j*14,62+j*77,36,18,8,1.3,j%2?brick:buff,slate);
    place(-486-j*4,272+j*55+(j>=3?28:0),36,17,8.7,1.51,brick,slate)
   }
   place(-483,38,63,21,10.74,1.27,buff,slate);
   place(-350,48,55,20,8.37,1.14,brick,slate);
   parking(-404,59,63,48,-.272);parking(-409,-8,46,26,-.35);
   plant(-679,-33,-620,515,112,29,1.49);plant(-529,105,-478,232,31,16,1.62);
   plant(-480,249,-473,616,53,12,1.54);plant(-525,-111,-313,-49,53,25,1.43);
   plant(-319,114,-286,197,22,15,1.41);plant(-508,626,-386,699,28,18,1.44);

  }else if(id==='sugargrove'){
   // Sugar Grove. Low brick buildings and standing-seam roofs along the riverside drive.
   const brick=0x99553e,metal=0xb2b9b9,trim=0xe4dfd4;
   // Alternate Site pp. 2–4, 8–9. Align buildings and the main river bend
   // to the Hedrick Drive aerial rather than the coordinates south of the
   // property printed in the addendum. Parcel corners were not published.
   const G=siteWorks(),{path,curve,row,street,wing}=G;
   // Established lawns form a continuous surface through the campus,
   // following the woods and the long bend in the South Fork.
   G.polygon([[-108,177],[-100,5],[-75,-155],[-25,-222],[69,-243],[97,-333],[174,-343],[230,-324],[326,-475],[405,-487],[496,-452],[533,-335],[499,-223],[387,-59],[338,-37],[268,-48],[253,-5],[337,27],[525,-125],[571,-122],[581,-93],[343,94],[320,215],[186,277],[64,233],[-15,188]],0x748846,.096,2);
   G.polygon([[-131,218],[-22,213],[56,260],[50,351],[-18,377],[-122,357]],0x728347,.101,2);
   G.polygon([[43,57],[118,65],[151,77],[171,147],[147,186],[72,150]],0x82934e,.116,2);
   G.polygon([[232,-265],[311,-412],[410,-485],[463,-413],[460,-314],[423,-271],[290,-214]],0x7f964d,.117,2);
   G.polygon([[252,113],[356,15],[484,-78],[555,-117],[581,-99],[500,-35],[410,36],[359,80],[291,188]],0x7d904d,.122,2);
   const brook=[[-634,588],[-499,416],[-354,266],[-219,226],[-153,183],[-126,86],[-117,-41],[-88,-168],[-49,-244],[41,-302],[166,-344],[253,-407],[365,-496],[463,-536],[657,-543],[858,-668]];
   curve(brook,15.7,0x416e6d,.15,3.29,5,0x88785c);
   for(let i=1;i<brook.length;i++)for(let k of [-1,1]){
    const [x,y]=brook[i-1],[X,Y]=brook[i];
    G.grove([x+k*23,y+k*19],[X+k*23,Y+k*19],51,24,1.63);
    G.grove([x+k*12,y+k*10],[X+k*12,Y+k*10],19,7,.77)
   }
   for(const [s,t,n,w,r] of [
    [[-191,158],[-131,-198],180,66,1.71],[[-48,-194],[72,-276],83,38,1.64],
    [[193,-346],[362,-536],151,52,1.8],[[461,-488],[644,-395],194,67,1.7],
    [[594,-346],[647,-166],189,61,1.72],[[456,-133],[531,-174],62,26,1.25],
    [[215,354],[586,50],416,76,1.77],[[579,81],[763,-247],316,64,1.64],
    [[-211,371],[81,425],198,44,1.54],[[12,347],[98,375],97,41,1.67],
    [[-394,425],[-191,291],110,33,1.36],[[253,-15],[375,-47],97,28,1.31],
    [[-51,-134],[-61,-21],64,24,1.34]
   ])G.grove(s,t,n,w,r);
   // County Route 21 and the two existing entrances. The eastern housing
   // drive and the old recreation loop are distinct from the through road.
   const county=[[-634,648],[-480,357],[-315,245],[-216,213],[-19,206],[28,224],[119,308],[211,294],[302,251],[443,127],[605,-39],[708,-239],[741,-406],[854,-565]];
   street(county,8.4,true,true);
   street([[-13,206],[-6,133],[2,65],[12,29],[43,-37],[93,-94],[110,-130],[90,-179],[62,-219],[77,-255],[107,-266]],7.4,false,true);
   street([[80,286],[110,233],[203,196],[221,147],[236,151],[264,175],[295,179],[301,251]],6.9,false,true);
   street([[3,69],[-41,51],[-63,24],[-94,12],[-92,46],[-55,81],[-8,120]],6.46,false,true);
   street([[0,66],[58,84],[123,82],[198,88],[218,125],[220,148]],6.86,false,true);
   street([[104,-117],[134,-81],[162,-18],[243,-32],[280,-14],[329,48],[359,35],[481,-53],[562,-109]],6.66,false,true);
   street([[112,-130],[151,-145],[170,-180],[183,-222],[231,-175],[313,-262],[366,-277],[416,-282],[457,-277],[478,-288],[494,-321],[474,-432]],6.89,false,true);
   street([[185,-222],[140,-259],[109,-267],[111,-310],[140,-321],[174,-304],[160,-284],[115,-267]],5.87,false,true);
   street([[-318,242],[-313,277],[-287,295],[-242,269],[-192,223]],6.32,false,true);
   street([[-306,285],[-326,317],[-319,344],[-293,356]],5.83,false,true);
   street([[108,235],[84,191],[48,151],[42,106],[43,76]],5.76,false,true);
   street([[227,151],[223,113],[185,85],[172,72]],5.64,false,true);
   street([[150,-50],[231,-69]],6.54);
   parking(-46,102,37,52,-.053);parking(196,-64,69,23,-.065);
   parking(55,-114,59,26,-1.13);
   parking(145,24,31,17,.15);
   for(const [u,v,w,d,b] of [[14,154,24,35,0],[33,53,24,13,.23],[-70,133,29,23,-.05],[-66,11,28,14,.19]])G.frame(u,v,b).walk(0,0,w,d,.164,0xabaca2);
   const hall=(x,y,w,d,a,f=2,entry=false)=>{
    G.reserve(x,y,w,d,a);
    const q=mainPost(x,y,a),{box,pane,p,face,eave,wall,doors,xy,bed,walk}=q;
    const H=1.22+f*3.59,v=d*.5;
    box(0,0,w,d,.17,H-.18,brick,8);
    box(0,0,w+.22,d+.21,.13,.69,0xaca293,15);
    eave(0,0,w,d,H,3.36,brick,metal,trim);
    const n=Math.floor(w/3.84),pitch=(w-3.26)/(n-1);
    for(let k of [-1,1]){
     for(let i=0;i<n;i++)for(let j=0;j<f;j++){
      const u=pitch*(i-(n-1)*.5);
      if(k>0&&entry&&Math.abs(u)<5.4)continue;
      pane(u,(v+.05)*k,1.84,1.41+j*3.59,2.07,trim,k,2);
      face(u,(v+.07)*k,2,1.21+j*3.59,.16,0x6b6f6b);
      if(k>0&&j===0&&i%2===1)bed(u,v+.68,4,.86,8,.23,.88)
     }
     const l=mainPost(...xy(k*w*.5,0),a-k*pi*.5);
     for(let j=0;j<f;j++)for(let i of [-1,0,1])l.pane(i*d*.286,.06,1.72,1.41+j*3.59,2.1,trim,1,2);
     for(let j=-4;j<=4;j++)l.face(0,.39,1.96-.12*Math.abs(j),H+1.22+.123*j,.067,0x5b5b58);
     for(let u=-w/2;u<=w/2;u+=.69){
      withFinish(7,()=>quad(p(u,0,H+3.41),p(u+.053,0,H+3.41),p(u+.053,(v+.46)*k,H+.06),p(u,(v+.46)*k,H+.06),0x878d8c));
     }
     box(0,(v+.46)*k,w+.81,.19,H-.19,.22,trim,7);
     for(let t of [-.49,-.23,.23,.49])box(w*t,k*(v+.11),.14,.19,.2,H-.25,trim,7)
    }
    if(!entry)return q;
    box(0,v+.7,10.25,2.41,.28,H+.26,brick,8);
    const e=mainPost(...xy(0,v-.6),a+pi/2);
    e.eave(0,0,5.67,10.23,H+.61,2.68,brick,metal,trim);
    q.lintel(0,v+2.7,10.93,H+.65,2.65,trim,0xede9de);
    for(let i=-3;i<=3;i++)face(0,v+2.77,1.54-.16*Math.abs(i),H+1.45+i*.129,.066,0x515450);
    wall(0,v+1.95,6.64,.37,H-.58,1.4,0x58666a,1.9);
    doors(0,v+2.12,2.52,.35,2.84,0xb0b4ae);
    box(0,v+3.23,8.06,4.11,3.74,.54,0x424d53,7);
    box(0,v+3.25,8.26,4.26,4.27,.14,trim,7);
    q.face(0,v+5.32,8,3.77,.52,0x344149,9);
    signage('SUGAR GROVE',...p(0,v+5.36,4.02),4.21,.405,a,0xfff4df);
    for(let k of [-1,1]){
     box(k*3.56,v+4.72,.5,.5,.27,3.49,trim,9);
     box(k*3.56,v+4.72,.8,.8,.23,.76,brick,8);
     box(k*3.42,v+4.65,.28,.28,3.67,.09,0xffddae,11);
     for(let i=0;i<7;i++)box(k*(1.32+i*.134),v+2.96,.04,1.19,3.67,.08,0xd9d4cd,9);
     walk(k*13.2,v+3.43,19.4,2.62,.29);
     walk(k*8.8,v+14.6,2.6,17.84,.29);
     q.bench(k*11.6,v+4.94,.25);q.lamp(k*6.36,v+13.23);
     bed(k*4.42,v+14.71,2,8.6,43,.22,.71,2);
     bed(k*3.14,v+14.5,.7,9.3,30,.22,.49,0);

     for(let t of [12,22,31])tree(...xy(k*t,v+12.2+3*rnd()),.88+.28*rnd())
    }
    walk(0,v+9.81,5.7,17.36,.31);
    walk(0,v+3.57,8.9,4.9,.329);
    walk(0,v+19.78,24,4.62,.293);
    walk(0,v+23.12,70,2.84,.278);walk(0,v+23.5,4.5,6.68,.291);
    walk(0,v+25,4.2,2.34,.283);
    for(let i=0;i<8;i++)walk(0,v+26.1+1.06*i,4.12,.47,.317,0xe4ddd0);
    q.flag(8.24,v+19.88,13.2);

    return q
   };
   const base=hall(-6,-26,79,16.2,-1.171,2,true);
   base.marker(-12.37,27.48,'HEDRICK DRIVE',4.7,0x31454a);
   motorcar(...base.xy(19,36.75),.29,-1.171-pi*.5,0x384c60);
   motorcar(...base.xy(-23,40.69),.29,-1.171+pi*.5,0xdfd9ce,true);
   // The three-wing bachelor quarters, athletic complex and former service
   // buildings follow the existing roofs. Use assignments are approximate.
   const roofline=(x,y,a,w,h,name)=>{
    const q=G.frame(x,y,a);
    q.box(0,0,w,.47,h-.53,1.06,0x39484e,7);
    signage(name,...q.p(0,.253,h),w*.88,.59,a);
   };
   hall(166,-99,43,17,-.362,2);
   hall(215,-105,42,17,.069,2);
   hall(189,-116,33,17,-1.48,2);
   roofline(214,-96.1,.069,13,4.16,'RESIDENCE HALL');
   path([[159,-85],[193,-88],[232,-89]],2.86);
   path([[191,-105],[193,-87],[195,-73]],4.13);
   row([158,-82],[228,-86],7,.88,3);
   hall(88,-19,65,24,-1.104,2);
   hall(107,11,37,20,.31,1);
   hall(61,-20,46,12,-1.104,1);
   roofline(106,21,.31,15.4,3.72,'GYM  /  BOWLING');
   hall(-29,-16,28,14,-1.171,1);
   hall(14,163,42,16,pi*.5,1);
   hall(-72,43,17,11,.29,1);
   hall(194,-180,29,18,-.98,1);
   hall(260,114,45,16,-.73,2);
   hall(299,74,50,17,-.73,2);
   hall(314,151,27,13,-.66,1);
   // Recreation deck and outdoor pool southeast of the gym.
   {
    const f=G.frame(86,48,.24);
    f.walk(0,0,49,23,.253);
    f.box(1,0,26.9,14.4,.26,.15,0xeee6d1,15);
    f.box(1,0,25,12.5,.438,0,0x237f99,5);
    for(let j=-2;j<=2;j++)f.box(1,2.3*j,24,.11,.45,0,0x8ac5cc,9);
    for(let k of [-1,1])for(let j=-2;j<=2;j++){
     f.box(17.9*k,3.37*j,3.65,1.76,.25,.27,stone,15);
     f.box(19*k,3.37*j,.88,1.76,.52,.49,0x4b7586,7)
    }
    for(let k of [-1,1])for(let j=-3;j<=3;j++)f.post(7.1*j,11*k,.082,.21,1.27,0x53565a,5);
    for(let k of [-1,1])f.box(0,11*k,42.6,.06,1.39,.08,0x53565a,7);
    path([[52,32],[58,38],f.xy(-24,0)],3.23)
   }
   curve([[37,1],[47,24],[140,40],[185,16],[215,15]],3.17);
   curve([[69,-43],[82,-62],[139,-52],[166,-43],[208,-40]],3.02);
   path([[109,18],[114,68],[97,82]],3.94);
   path([[-2,67],[-32,57],[-47,70],[-47,79]],4.34);
   path([[9,111],[14,111],[17,146]],4.31);
   for(const [u,v,X,Y] of [[25,33,42,17],[129,29,131,65],[138,39,151,87],[4,121,17,136]])row([u,v],[X,Y],4,.86,4);
   // Fire service, clinic and emergency garage. Large glazed bay doors,
   // projecting parapets and paved aprons distinguish them from residences.
   const bays=(x,y,w,d,a,n,label,coat=brick,story=false)=>{
    G.reserve(x,y,w,d,a);
    const f=G.frame(x,y,a),v=d/2,H=story?8.61:5.84;
    f.box(0,0,w,d,.16,H,coat,8);
    f.box(0,0,w+.58,d+.46,H,.43,trim,15);
    f.box(0,0,w-.82,d-.86,H+.43,.11,0x939796,7);
    f.box(w*.27,-v*.46,5.11,3.51,H+.56,.98,metal,7);
    f.walk(0,v+5.83,w+3,12.87,.235,0xb6b3a8);
    for(let j=0;j<n;j++){
     const u=(j+.5-n/2)*(w-2)/n;
     f.face(u,v+.04,4.8,.23,4.21,0x414243);
     f.face(u,v+.06,4.46,.27,4.05,0xded6c9);
     for(let i=-2;i<=2;i++)f.face(u+i*.79,v+.09,.69,1.89,.68,0x40596a,14);
     for(let i=1;i<=9;i++)f.face(u,v+.11,4.46,.29+i*.39,.035,0x6c6c66);
     if(story)f.pane(u,v+.07,3.1,5.81,1.91,trim,1,1)
    }
    if(!n)for(let k of [-1,1])for(let j=0;j<story+1;j++){
     f.pane(6*k,v+.08,4.19,1.19+j*3.8,2.29,trim,1,1);
     f.pane(12*k,v+.08,4.19,1.19+j*3.8,2.29,trim,1,1)
    }
    if(!n)f.doors(0,v+.08,3.2,.31,3.31);
    if(label)roofline(...f.xy(0,v+.27),a,Math.min(w-1,13.5),5.05,label)
   };
   bays(-101,91,39,16.5,-1.43,5,'FIRE STATION');
   bays(-79,159,36,18,pi,0,'CLINIC',0xab8064,true);
   bays(-49,156,12.5,10,pi,2,'');
   place(-98,131,5,4,2.83,.14,0xb3875d,0x8e846f);
   street([[-90,44],[-78,79],[-82,132],[-42,140],[-6,133]],6.29,false,true);
   street([[-49,139],[-48,114]],5.5);
   street([[123,81],[138,30],[142,0],[162,-18]],5.66,false,true);
   // 90 family units in 45 paired houses. The spacing follows the eastern
   // street, the central loop and the tree-lined courts by the south gate.
   const paired=(x,y,b,n,spacing,side)=>{
    const lane=G.frame(x,y,b);
    for(let j=0;j<n;j++){
     const t=j*spacing;
     const [X,Y]=lane.xy(t,side*(16.1+1.39*rnd()));
     const f=G.frame(X,Y,b+(side>0?pi:0));
     G.reserve(X,Y,15.94,8.17,b);
     const paint=[0xb68369,0xb5a995,0xd0b496,0xae7759,0xc6ba9f][j%5];
     const tile=[0x92978a,0xa8a69c,0x747875,0x7b756c][j%4];
     f.box(0,0,15.94,8.17,.18,6.19,paint,8);
     f.box(0,0,16.16,8.24,.18,.57,0x9f9284,15);
     f.eave(0,0,15.94,8.17,6.43,2.12,paint,tile,trim,2.68);
     for(let k of [-1,1]){
      f.box(2*k,5.01,3.02,2.21,2.98,.36,trim,15);
      f.face(k*1.87,4.17,1.42,.39,2.31,trim,9);
      f.face(k*1.87,4.19,1.16,.39,2.18,0x345463,7);
      f.walk(2*k,6.18,2.63,4.57,.248);
      f.walk(5.1*k,10.35,4.35,12.43,.238,0xb8b2a7);
      for(let s of [-1,1])for(let m of [0,1]){
       f.pane(k*5.37,s*4.13,2.01,1.16+2.83*m,1.46,trim,s,0);
       if(m||s<0)f.pane(k*1.94,s*4.13,1.43,1.16+2.83*m,1.46,trim,s,0)
      }
      f.bed(k*3.19,4.98,.74,1.47,4,.17,.78,j%3)
     }
     tree(...f.xy(8.98,-4.35),.86+.27*rnd());
     tree(...f.xy(-8.86,6.39),.69+.23*rnd());
     if(j%3===1)motorcar(...f.xy(5.31,9),.25,b+.04,0x8d9691)
    }
   };
   for(const k of [-1,1]){
    paired(364,31,-.626,11,21.53,k);
    paired(53,155,.865,4,21.44,k);
    paired(202,72,-.626,3,20.9,k)
   }
   paired(132,222,-.373,4,22.06,1);
   paired(137,216,-.373,3,21.38,-1);
   paired(96,111,.21,2,21.25,1);
   street([[125,82],[158,98],[185,84],[202,72],[258,31],[276,16],[264,-21]],5.92,false,true);
   // Ten small recreation cabins around the wooded north loop.
   const cabins=[[93,-291,.26],[94,-313,.47],[114,-329,.04],[132,-334,.13],[151,-332,.41],[169,-322,.76],[185,-306,1.62],[174,-283,2.09],[136,-290,-2.22],[144,-306,.43]];
   for(const [i,[x,y,a]] of cabins.entries()){
    const q=G.frame(x,y,a);
    q.box(0,0,9.66,6.73,.14,3.47,0x94694c,8);
    q.eave(0,0,9.66,6.73,3.67,2.15,0x94694c,i%2?0x556663:0x685f56);
    for(const k of [-1,1]){
     q.pane(k*2.84,3.41,1.52,1.18,1.86,trim,1,1);
     q.post(k*3.86,5.31,.112,.38,2.62,0x70462f,6)
    }
    q.box(0,4.46,8.75,2.57,.21,.28,0xa68060,9);
    q.box(0,4.46,8.99,2.78,2.92,.22,0x68746b,7);
    q.face(0,3.43,1.15,.48,2.26,0x383c3d);
    q.walk(0,7.22,1.84,3.49,.24);
    tree(...q.xy(5.61,-3.66),.81)
   }
   // The existing oval, a proposed training field with spectator stands,
   // courts and support buildings on the northern recreation grounds.
   G.track(352,-398,.617,1.01,true);
   G.courts(428,-306,.02,2);
   curve([[237,-272],[268,-327],[314,-316],[364,-344],[394,-313],[431,-285]],3.67);
   curve([[262,-347],[293,-416],[365,-501],[424,-485],[447,-422],[391,-332]],3.38);
   wing(451,-387,73,25,2,pi*.5,'FITNESS',0x9c6248,true);
   path([[436,-387],[411,-390],[389,-338],[407,-306]],4.11);
   row([468,-431],[471,-347],9,1.11,7);
   row([338,-288],[391,-279],6,.91,4);
   // Treatment lagoon, filtration building, three storage tanks, generator
   // enclosures and a small meter house. Pipe routes are not documented.
   {
    const q=G.frame(337,-161,.594);
    q.box(0,0,97,156,.164,0,0x80944e,2);
    q.box(0,0,88,145,.177,0,0xa49866,6);
    q.box(0,0,82,137,.192,0,0x597c61,5);
    for(let k of [-1,1]){
     q.walk(k*47,0,2.6,151,.193,0xb7ad91);
     q.walk(0,k*75,94,2.56,.193,0xb7ad91);
     for(let j=-5;j<=5;j++)q.bed(k*50,j*13,2.5,9.8,7,.18,.82,j%2?0:3)
    }
   }
   hall(480,-248,47,17,-1.07,1);
   hall(500,-289,29,15,-1.07,1);
   hall(421,-257,29,13,.013,1);
   for(let i=0;i<3;i++){
    const x=509,y=-358+i*14;
    withFinish(7,()=>{
     disk(x,y,4.57,4.57,.14,6.03,0xb0babc,0,0xd3d9d8,24);
     dome(x,y,4.62,4.62,.78,0xaab3b6,0,6.17,24,3);
     for(const z of [1.35,3.71,5.99])arc(x,y,4.62,.1,z,.11,0x818f91)
    });
    const q=G.frame(514,-303,.44);
    q.box(7.55*i,0,i?4.72:7.86,3.91,.27,2.61,0x888d75,7);
    for(let j=0;j<6;j++)q.face(7.55*i,1.99,3.62,.78+.257*j,.12,0x50594e,7)
   }
   place(484,-220,8,5,3.36,.29,brick,metal);
   // New teaching facilities are an interpretation of the cost program.
   // No adjacent purchase area, building plan or precise footprints are set.
   wing(11,-177,81,25,3,-.16,'ENGINEERING',0x99644a,true);
   wing(-38,-107,65,22,3,-1.29,'SCIENCE',0xa0644a,true);
   wing(212,-279,55,20,3,.47,'RESEARCH',0xac7662);
   wing(252,-320,46,22,3,.47,'LABORATORIES',0xb08471);
   wing(140,-196,44,19,2,.47,'DINING',0xa8755e,true);
   wing(254,-58,44,18,2,.03,'STUDENT LIFE',0xb18167,true);
   wing(319,109,57,22,2,-.674,'LEADERSHIP',0x98604f,true);
   path([[-61,-132],[-24,-152],[12,-153],[65,-149],[94,-162]],4.42);
   path([[12,-163],[16,-122],[9,-92],[-9,-74],[9,-52]],4.31);
   path([[197,-271],[185,-249],[166,-240],[131,-236]],4.12);
   path([[242,-312],[224,-291],[225,-267],[212,-206]],3.67);
   path([[248,-49],[254,-24],[237,7],[216,14]],3.29);
   path([[331,119],[358,139],[395,129],[444,126]],4.36);
   row([-12,-139],[37,-146],7,.93,4);
   row([170,-201],[208,-219],5,.83,5);
   // Formation lawn with low ceremonial steps and flagstaffs.
   const lawnPost=G.frame(13,-116,-.13);
   lawnPost.box(0,0,43,53,.16,0,0x638749,2);
   for(let k of [-1,1]){
    lawnPost.walk(k*22.5,0,2.46,57,.232);
    lawnPost.walk(0,k*27.8,46.3,2.46,.232);
    lawnPost.flag(k*16,-24,12.75)
   }
   for(let j=0;j<3;j++)lawnPost.box(0,-25+j*1.06,19+j*1.5,1.09,.25,.86-j*.26,0xbaa992,15);
   // A possible extension on the meadows opposite the entrance for the
   // additional 1,100-student residence program. Boundaries remain unknown.
   street([[-126,206],[-127,330],[-116,367],[-53,379],[49,366],[75,288],[80,256]],6.98,false,true);
   for(let j=0;j<3;j++){
    const y=241+45*j;
    wing(-57,y,98,21,4,.014,j===0?'RESIDENCES':'',0x9f6249,true);
    path([[-124,y+17],[-56,y+17],[4,y+17]],3.73);
    for(let k of [-1,1])row([-57+8*k,y+20],[-57+46*k,y+20],5,.81,2)
   }
   wing(29,299,89,22,4,pi*.5,'',0xae7457,true);
   path([[6,369],[5,224],[-12,212],[-8,181]],4.23);
   path([[-115,365],[-115,231],[-103,210],[-83,192],[-74,174]],3.29);
   parking(-186,260,76,24,-.56);
   street([[-151,240],[-126,247]],6.37);
   row([-82,187],[-17,192],8,.94,5);
   row([68,107],[136,93],8,1.05,7);
   row([72,275],[109,294],5,.92,7);
   row([314,217],[420,124],16,.93,7);
   street([[61,87],[84,104],[116,116],[147,105],[166,95]],5.73,false,true);
   // Grove plantings separate the student walks, family courts and lawn.
   for(const [x,y,u,v,n] of [
    [69,99,123,105,6],[90,138,138,151,7],[109,186,165,168,6],
    [18,98,18,132,5],[-58,175,-26,177,4],[73,25,115,35,4],
    [121,4,133,-24,4],[180,-7,226,-14,6],[189,-138,237,-148,6],
    [413,20,530,-64,16],[379,63,472,-2,13],[315,179,359,173,5],
    [298,-226,376,-261,8],[209,-229,263,-266,7],[257,-327,289,-375,5]
   ])row([x,y],[u,v],n,.91,4.7);
   curve([[45,107],[88,92],[151,106],[168,148],[166,184],[140,207]],2.53);
   curve([[233,173],[275,201],[307,194],[353,160],[392,100],[481,30]],2.87);
   curve([[143,12],[176,-13],[222,-13],[268,14],[292,18],[321,58]],2.85);
   G.reserve(337,-161,98,154,.594);
   G.reserve(13,-116,45,52,-.13);
   G.reserve(144,-305,92,56,0);
   G.reserve(503,-331,37,74,0);
   G.thin();
  }else if(id==='wa'){
   // Former Weyerhaeuser headquarters. Five garden levels step from the lake to the meadow.
   const pale=0xc9c2b2, board=0xb9b3a2,frames=0x494e4b, center=-10;
   // Trace the lake's two banks individually. The north end bends west
   // into the open grassland, with a narrow neck at the wetland edge.
   const edge=[[-34,-60,40],[-75,-59,41],[-106,-58,41],[-129,-58,39],[-142,-57,37],[-146,-57,27],[-155,-57,19],[-169,-58,16],[-190,-60,17],[-208,-63,28],[-225,-68,32],[-242,-73,32],[-259,-81,28],[-278,-98,22],[-292,-106,18],[-308,-107,10],[-335,-94,5],[-360,-82,1],[-377,-74,-8],[-384,-66,-38],[-386,-60,-52]];
   for(let j=1;j<edge.length;j++){
    const [Y,L,R]=edge[j],[y,l,r]=edge[j-1];
    withFinish(5,()=>quad([l,y,.13],[r,y,.13],[R,Y,.13],[L,Y,.13],0x376777));
    for(let k of [-1,1]){
     const x=k>0?r:l,X=k>0?R:L,len=Math.hypot(X-x,Y-y),a=Math.atan2(Y-y,X-x);
     const bank=(u,v,z)=>axis(x,y,u,k*v,a,z);
     if(j<7)slab((x+X)*.5,(y+Y)*.5,len+.23,1.14,.085,.26,0x8d9382,a,0xaba18e);
     else withFinish(2,()=>quad(bank(0,-.24,.14),bank(len,-.24,.14),bank(len,5.3,.25),bank(0,5.3,.25),0x667847));
     for(let t=.41;t<len;t+=.86){
      const [U,V]=bank(t,j<7?1.27+rnd()*1.37:4.3*rnd(),.16);
      shrub(U,V,.17,1.1+rnd(),.56+.91*rnd(),0);
      if(j>6&&t%4<1){
       const [A,B]=bank(t,-.46,.14);
       shrub(A,B,.14,.91,.84+rnd()*.61,1)
      }
     }
    }
   }
   withFinish(5,()=>tri([-60,-386,.13],[-52,-386,.13],[-56,-387,.13],0x376777));
   const frame=mainPost(center,0),{box,xy,wall,p,walk,post,bed}=frame;
   const ivy=(u,v,w,z,k,rich=true)=>{
    box(u,v,w,1.38,z-.55,.92,board,3,0x485135);
    box(u,v+.67*k,w+.1,.19,z+.24,.17,0xadac96,3);
    for(let t=0;t<w;t+=1.16){
     const r=.59+.53*rnd();
     shrub(...xy(u-w*.5+t,v+.2*k),z+.18,2.1*r,.68*r,3);
     shrub(...xy(u-w*.5+t+.36,v+.73*k),z-.32-.65*rnd(),2.21*r,1.19*r,3);
     if(!rich)continue;
     let u0=u-w*.5+t,d=.31+.82*rnd(),c=[0x526431,0x4d6630,0x526d36,0x4c5d32][Math.floor(rnd()*4)];
     for(let j=0;j<4;j++){
      const a=u0+.29*j,left=p(a,v+.84*k,z+.32),right=p(a+.29,v+.84*k,z+.32);
      const tail=p(a+.12,v+(.86+.16*rnd())*k,z-d*(.46+.7*rnd()));
      withFinish(2,()=>tri(left,right,tail,c))
     }
    }
   };
   // The perimeter beams project beyond the dark ribbon glass. The long floor at drive level
   // runs out over its concrete piers to lateral approach walks, with an inset upper pavilion.
   const width=[108,124,147,184,126],depth=[67,56,45,34,23];
   for(let j=0;j<5;j++){
    const z=.36+j*4.12,w=width[j],d=depth[j],v=d/2;
    box(0,0,w-5,d-5.6,z,3.74,0x3e585c,14);
    box(0,0,w+.6,d+.6,z+3.47,.66,board,3,pale);
    box(0,0,w+.6,d+.6,z+3.44,0,pale,3);
    for(let k of [-1,1]){
     const line=k*(v-2.76);
     wall(0,line,w-4.9,z+.036,3.39,1.66,frames,3.41,k);
     box(0,line+.13*k,w-4.61,.13,z+2.65,.086,frames,7);
     box(0,line+.105*k,w-4.69,.112,z+.26,.1,frames,7);
     const steps=Math.floor(w/7.8);
     for(let i=0;i<steps;i++){
      let u=(i-(steps-1)/2)*7.86;
      const foot=j&&Math.abs(u)>width[j-1]/2+8.56?.18:z-.17;
      withFinish(3,()=>disk(...xy(u,(v-1.56)*k),.414,.414,foot,z+3.48-foot,pale,0,pale,12));
      for(let t of [-1,1]){
       withFinish(11,()=>disk(...xy(u+1.93*t,(v-1.86)*k),.145,.145,z+3.419,.064,0xffdea3,0,0xffdea3,8))
      }
     }
     const side=mainPost(...xy(k*(w*.5-2.43),0),-k*pi*.5);
     side.wall(0,0,d-5.63,z+.04,3.33,1.65,frames,3.4);
     side.box(0,.089,d-5.64,.115,z+2.68,.1,frames,7);
     if(j<4){
      ivy(0,v*k,w+.9,z+4.12,k);
      box(0,k*(v-2.46),w-1.36,3.52,z+4.15,0,0xb2ad9b,3)
     }else{
      box(0,v*k,w+.95,.66,z+3.49,.84,pale,3);
      box(0,v*k,w+.91,.72,z+4.27,.13,0x6d6e63,7)
     }

    }
   }
   for(let k of [-1,1]){
    box(k*28,0,10,6.66,20.95,1.53,0xa49f93,3);
    box(k*28,0,10.41,7.03,22.47,.14,pale,3);
    for(let t=-3;t<=3;t++)box(k*28+t*1.27,0,.77,4.5,22.63,.16,0x595d59,7);
    // Stepped landscape retaining walls and the sheltered east / west lobby approaches.
    for(let i=0;i<4;i++){
     const u=width[i]*.5;
     box(k*(u+4),0,10.49,depth[i]-.55,.14,3.86+i*4.1,board,3,0x567147);
     for(let r of [-1,1]){
      ivy(k*(u+4),r*(depth[i]*.5-.48),10.51,4.18+i*4.12,r,false);
      for(let j=-4;j<=4;j++)box(k*(u+4)+j,r*(depth[i]*.5-.21),.135,.59,.18,3.69+i*4.1,0xa5a18f,3)
     }
    }
    const q=mainPost(...xy(k*100,0),-k*pi/2);
    q.box(0,2,21,4,.21,12.49,board,3);
    q.wall(0,4.11,20.46,.34,11.97,1.81,frames,2.98);
    q.doors(-2,4.39,3.56,.35,3.13,pale);q.doors(2,4.39,3.56,.35,3.13,pale);
    q.box(0,8,26,9.42,4.53,.64,pale,3);
    q.walk(0,8,26,9.42,4.51);
    q.walk(0,30,23,54,.29);
    for(let side of [-1,1]){
     q.box(side*10,26.69,2.32,.3,.18,13.23,board,3);
     for(let t=0;t<12;t++)q.box(side*10+(t-5.5)*.184,26.91,.1,.21,.21,13.18,0xb8b4a4,3);
     for(let t=0;t<8;t++)q.box(side*8.83,t*2.71+5.8,.104,.031,.33,12.35,0x8f8878,3);
     q.box(side*8.14,18.6,1.21,11.43,.28,.52,board,3,0x53543c);
     q.bed(side*8.14,18.6,.74,11.43,28,.81,.86)
    }
    q.box(0,4.34,10.76,.61,11.91,1.61,0x8c8475,3);
    signage('WOODBRIDGE',...q.p(0,4.71,12.74),6.88,.81,-k*pi/2,0xfffbef);q.walk(0,78,13.5,68,.285);
    for(let r of [-1,1]){
     q.box(r*9.05,15,1.1,23,.32,12.6,board,3);
     q.box(r*10,15,2.3,23,.26,13.13,board,3,0x52633a);
     for(let i=0;i<20;i++){
      const u=(10.35+rnd()*.45)*r,v=4.12+i*1.14;
      shrub(...q.xy(u,v),12.3,2.7,1.55,3);shrub(...q.xy(r*8.71,v),11.02,1.9,2.88,3)
     }
     for(let t of [9.51,15.9,22.3])withFinish(3,()=>q.post(6.96*r,t,.45,.27,4.3,pale,16));
     for(let i=0;i<7;i++){
      const v=30+i*11.3;
      q.box(r*8,v,2.7,9.96,.19,.73,pale,3,0x585438);q.bed(r*8,v,1.78,9,22,.93,.94);

      if(i%2===0)q.lamp(r*5.8,v+4.56)
     }
     q.bench(r*4.87,12.8,.32);q.bed(r*6.69,7,1.14,2.1,15,.31,.69);
     q.box(r*5.48,4.45,.87,.26,.38,3.91,board,3);

    }

    q.box(0,18,22,14,4.51,.55,pale,3);q.walk(0,18,22,14,4.494);
    q.face(0,25.04,13,4.51,.57,0x434b3f);
    signage(k===1?'EAST ENTRANCE':'WEST ENTRANCE',...q.p(0,25.1,4.8),4.6,.38,-k*pi/2);
    for(let t of [-1,1])for(let b=0;b<6;b++)q.box(t*4.64,5.74+b*3.28,.17,.96,4.451,.084,0xffdfac,11);
    for(let j=-4;j<=4;j++)q.walk(1.38*j,41,.066,68,.316,0x8e8a7f);
    for(let t=5;t<60;t+=3.28)q.walk(0,t,13,.042,.317,0x999688)
   }
   // Water edge, meadow and wooded parking courts.
   walk(0,-32.55,102,3.1,.35);walk(0,33.2,106,4.8,.344);
   for(let b=-46;b<=46;b+=9.2){
    frame.bench(b,34.65,.35);
    box(b,-34.08,.066,.066,.34,.94,frames,7);
    box(b+4.6,-34.07,9.2,.056,1.19,.07,frames,7)
   }
   for(let j=0;j<3;j++){
    parking(82+j*49,-102,36,136);parking(-96-j*50,102,36,136);
    plant(57+j*49,-39,57+j*49,-175,21,7,1.24);
    plant(-72-j*50,42,-72-j*50,169,21,7,1.31)
   }
   // Meadow south of the terrace. Preserve the long unobstructed view
   // from the garden levels to the woodland edge, including the cross trail.
   const meadow=[[35,-56,68],[56,-55,64],[132,-56,58],[197,-54,60],[236,-50,69],[282,-54,65],[304,-57,46],[343,-57,31],[366,-64,44],[393,-81,46],[426,-70,54],[467,-61,51],[486,-55,47],[519,-68,41],[545,-78,32],[558,-72,1],[570,-46,-31]];
   for(let j=1;j<meadow.length;j++){
    const [y,l,r]=meadow[j-1],[Y,L,R]=meadow[j];
    withFinish(2,()=>quad([l,y,.16],[r,y,.16],[R,Y,.16],[L,Y,.16],0x879759));
    for(let k of [-1,1]){
     const u=k<0?l:r,U=k<0?L:R;
     for(let i=0;i<12;i++){
      const t=rnd(),v=y+(Y-y)*t,x=u+(U-u)*t;
      shrub(x-k*rnd()*3,v,.16,2.5+2*rnd(),.39+.58*rnd(),0);
      if((k>0||v>201)&&Math.abs(v-381)>17)tree(x+k*(6+rnd()*18),v,1.41+.81*rnd())
     }
    }
   }
   campusPath([[-43,37],[-28,66],[-22,97],[-36,142],[-26,196],[-36,236],[-48,315],[-49,378]],2.71,paver,.28);
   campusPath([[-239,194],[-222,265],[-177,358],[-132,395],[-57,379],[4,380],[86,377],[117,333],[139,248]],4.86,0x8d8e75,.242,.38);
   for(let i=0;i<132;i++){
    const X=-44+86*rnd(),Y=49+rnd()*246;
    if(Math.abs(X+26)>9)bed(X,Y,5,6,7,.18,.43,0)
   }
   // Existing drives: the two office courts are offset, with separate
   // access to the west through the woods and to the east via the roundabout.
   const approach=(path,w=7.43)=>campusPath(path,w,0x545858,.205,.68,0xada991);
   approach([[-113,-439],[-127,-403],[-122,-361],[-149,-268],[-183,-170],[-217,-113],[-246,-35],[-241,65],[-238,196]]);
   approach([[-240,2],[-173,1],[-158,0]]);
   approach([[199,1],[222,-1],[226,-61],[226,-141],[243,-194],[280,-226],[288,-229]]);
   approach([[257,-482],[258,-346],[263,-282],[287,-229],[343,-186],[402,-165],[456,-146]],12);
   approach([[482,-103],[491,-37],[474,96],[454,239],[439,360],[411,516]],12);
   approach([[476,-146],[546,-201],[587,-222]],8);
   disk(466,-124,24.9,24.9,.22,0,0xaba697,0,0xaba697,40);
   disk(466,-124,23.8,23.8,.223,0,road,0,road,40);
   disk(466,-124,12.4,12.4,.225,.36,0xb6b29e,0,0x6d854b,32);
   frame.bed(476,-124,15,15,84,.58,1.76,0);
   for(let j=0;j<3;j++){
    const x=82+j*49,X=-96-j*50;
    for(let k of [-1,1]){
     const u=k>0?x:X;
     link(u,k*-11,u,k*-35,7.25,road,.247);
     const v=-k*181;
     link(u,k*-168,u,v,7.24,road,.234);
     for(let i=0;i<3;i++)frame.lamp(u+27,k*(-44-i*58),.23)
    }
   }
   approach([[81,-181],[130,-181],[178,-184],[225,-193],[245,-195]]);
   approach([[-96,181],[-144,182],[-196,187],[-240,190]]);
   approach([[163,0],[181,-.4],[207,0]]);
   approach([[123,455],[111,411],[94,375],[129,307],[159,239]],5.86);
   const shed=(x,y,w,d,a)=>{
    const f=mainPost(x,y,a);
    f.walk(0,1,w+13,d+18,.18,0x747775);
    f.box(0,0,w,d,.17,5.4,0x8c887f,3,0xd2d1be);
    f.box(0,0,w+.6,d+.62,5.56,.39,0xb6b2a6,7,0xbebdb3);
    f.box(0,-2,w*.43,d*.33,5.93,.79,0x959899,7);
    for(let k of [-1,1])f.box(w*.24*k,d*.5,w*.33,.36,.2,4.13,0x586467,7);
   };
   shed(123,462,41,24,.16);shed(210,-322,18,36,.086);
   approach([[217,-300],[255,-301]],5.2);
   // Set the firs back from open water, parking lanes and both main drives.
   const grove=(x,y,X,Y,n,w,s)=>plant(x,y,X,Y,n,w,s);
   grove(-103,-49,-126,-210,211,60,1.98);grove(-173,-41,-174,-156,137,39,2.15);
   grove(-70,-46,-72,-216,57,9,1.39);grove(48,-38,47,-143,24,6,1.32);
   grove(-290,22,-313,-230,223,91,2.14);grove(-251,-161,-210,-334,163,78,2.32);
   grove(-114,225,-160,315,99,77,2.01);grove(-189,218,-207,225,52,33,1.77);
   grove(-264,31,-301,240,121,47,2.13);grove(-121,436,-147,532,113,64,2.15);
   grove(116,48,156,230,153,71,2.13);grove(79,39,180,34,64,23,1.71);
   grove(84,69,88,286,128,39,1.95);grove(214,43,293,315,257,131,2.21);
   grove(211,-40,209,-179,37,9,1.46);grove(256,-37,287,-143,71,37,1.94);
   grove(54,-217,193,-239,129,52,1.84);grove(37,-292,51,-454,123,48,2.06);
   grove(105,-314,173,-399,137,76,1.84);grove(241,414,407,174,145,91,2.21);
  }else if(id==='ut'){
   // Weber State Davis. The angled red-brick wings meet at a glazed center.
   const red=0x974c3b, band=0xb69c78,purple=0x51327d,trim=0x858683;
   civicWing(24.7,31,51,28,3,-.342,red,band,0,0xd7d9d4);
   civicWing(99,18.4,53,42.1,3,.017,0x995744,band,0,0xd9d9d5);
   civicWing(184,9,36,93,3,-.336,0xa06349,0xd3bfa3,2,0xdbddda);
   civicWing(215,21,27,64,3,-.35,red,0xc0aa91,1,0xd6d1c9);
   civicWing(-70,24,82,39,2,0,0x8e5c45,0xaf9a86,1,0x636568);
   civicWing(95,-169,41,69,2,-.336,0x8b725b,0xb19f7a,2,0x5a5b5a);
   const a=-.148,center=mainPost(61,33,a);
   const {box,xy,wall,post,walk,bed,lamp,p,face}=center;
   const {beam,stone:rock,cycle,bollard}=atelier(61,33,a);
   box(0,-8.15,27,32.72,.24,14.15,0x405869,14);
   box(0,1.48,16.98,17,.3,17.65,0x547280,14);
   wall(0,10.06,17,.35,17.29,1.48,trim,2.31);
   box(0,1.48,18.48,18.83,17.61,.73,0xbab8ac,7,0xd8d9d5);
   for(let k of [-1,1]){
    box(k*11.42,-4,5.69,28.93,.23,15.36,red,8);
    for(let j of [1.14,4.41,8.89,13.37,15.12])box(k*11.42,-4,5.99,29.16,j,.23,band,15);
    box(k*11.42,-4,5.94,29.37,15.52,.47,band,15);
    box(k*8.5,9.56,.47,2.61,.23,17.73,0xa6a29a,7);
    box(k*8.5,10.9,.23,.09,.36,16.33,0xcebd93,7);
    box(k*8.5,10.979,.097,.031,.38,16.27,0x9d7ccb,9);
    if(k===1)for(let j=1;j<=3;j++)box(0,10.22,16.86,.33,4.46*j,.32,0x797d81,7);
    center.doors(2.4*k,10.34,3.52,.34,3.07,0x646768);
    post(k*6.35,14.83,.25,.26,4.14,0x90938f,12);
    beam([6.33*k,10.6,7.79],[6.33*k,15.76,4.77],.069,trim);
    box(k*11.39,10.574,3.1,.21,10.16,2.96,purple,9);
    signage('W',...p(k*11.39,10.735,11.58),2.08,2.11,a);
    box(k*11.39,10.67,1.62,.29,9.98,.16,0xc89cf2,9);
    for(let i=0;i<3;i++)box(k*(1.48+i*2.22),14,.27,1.31,4.14,.121,0xffe1b0,11)
   }
   box(0,13,17.72,6.24,4.24,.77,0x46474c,7);
   box(0,13,18.03,6.41,4.96,.14,0xb4b6b4,7);
   walk(0,13,17.72,6.24,4.236,0xb09877);
   face(0,16.17,15.66,4.27,.71,0x414046);
   signage('STEWART CENTER',...p(0,16.25,4.61),7.68,.55,a);
   walk(0,16.21,21.6,13.47,.313);walk(0,27.5,7.32,12.8,.306);for(let t=0;t<=8;t++)walk(0,34.93+1.19*t,6.26,.57,.308,0xe1ddd2);
   box(0,19.11,18.3,.87,.319,0,0x9f7059,15);
   for(let k of [-1,1]){
    walk(k*25.4,23,35.71,3.51,.284);
    walk(k*12.34,28.5,2.56,12.9,.29);
    center.bench(k*12.84,20.42);center.bench(k*6.95,21.43,.31);
    lamp(k*10.52,24.7);lamp(k*25.66,24.9);
    for(let i=0;i<5;i++)bollard(k*3.84,24.48+2.44*i,.23);
    bed(k*16.77,17.63,9,3.44,57,.21,.84,0);
    bed(k*6.07,29.39,3.27,9.7,103,.18,.72,0);
    bed(k*7.66,29.74,1.8,9,36,.21,.97,1);
    for(let i=0;i<8;i++){
     rock(k*(6.3+rnd()*2),25.41+.91*i,.1,.58+.93*rnd());
     rock(k*(12.61+6*rnd()),16.74+2.18*rnd(),.18,.8+.58*rnd())
    }
    for(let i=0;i<3;i++)cycle(k*(13.3+i*2.08),24.84,.26,[0x973837,0x41638b,0x9d813f][i]);
    for(let t of [17,23,32,41])tree(...xy(k*t,29.27+rnd()*3.6),.86+rnd()*.39);

   }
   center.flag(-15.91,26.13,12.99);
   center.marker(15.63,32,'WEBER STATE DAVIS',6.21,purple);
   for(let i=0;i<6;i++)walk(0,18.18+3.66*i,7.25,.061,.322,0x948778);
   campusPath([[-321,76],[-189,74],[6,73],[102,74],[213,73],[259,51]],7.3,road,.249,.87);
   campusPath([[-201,66],[44,66],[98,68],[169,59],[201,63],[251,44]],3.42,paver,.275);
   campusPath([[-28,-272],[26,-132],[62,-61],[142,-56],[290,-55]],8.1,road,.25,1.42);
   campusPath([[-114,-34],[-18,-29],[58,-28],[141,-27],[156,-44]],6.3,paver,.28,.27);
   for(let u of [-124,-62,-11,138])link(u,-28,u+1,69,4.62,paver,.26);
   for(let u of [-185,-73,153,259])parking(u,114,102,63);
   parking(40,114,101,63);
   plant(-218,-58,-43,-57,40,13,1.05);plant(25,-40,179,-42,26,8,1.17);
   for(let j=-7;j<7;j++){
    tree(-10+j*16,-19,.87);if(j<4||j>6)tree(-10+j*16,59,.96);

   }
   for(let u of [-128.7,-16,96.5]){
    link(u,78,u,147,5.2,paver,.249);
    for(let t=0;t<4;t++){
     tree(u+3.2,85+16.1*t,.75+rnd()*.17);
     if(t%2===0)mainPost(u,85+16.1*t).lamp(-3.61,0)
    }
   }
   link(-232,148,218,148,5.71,road,.217);
   link(113,-145,114,-53,3.8,paver,.246);
   link(29,-137,89,-153,3.71,paver,.246);
   link(103,41,102,60,3.7,paver,.289);link(129,45,139,48,3.11,paver,.289);
   link(-68,42,-68,66,3.82,paver,.289);link(9,46,9,66,3.39,paver,.289);
   for(let j=0;j<5;j++){
    tree(130.64,7+j*9.78,.92+rnd()*.26);tree(-18.8,6+j*9.7,.89+.39*rnd());
    tree(109.4,-71-j*12,.84+.22*rnd());
    tree(111+j*5.67,55,.79+.31*rnd())
   }
   motorcar(33,75,.27,pi/2,0xa8a8a6);motorcar(106,71,.27,-pi/2,0x47332d);
   // Existing Davis campus context. Approximate footprints use Weber's
   // campus directory and the local aerial, not new academy construction.
   const connect=(nodes,w=7.3)=>campusPath(nodes,w,road,.213,.91,0xbeb9a9);
   connect([[-648,-245],[-609,-141],[-588,-98],[-544,-66],[-446,-22],[-399,43],[-327,249]],15.43);
   connect([[-381,94],[-335,77],[-304,67],[-283,74],[-231,75]],13);
   connect([[-326,74],[-301,133],[-280,155],[-203,167],[-65,182],[-28,173],[43,151],[149,149],[231,149],[308,147],[318,125],[321,11],[320,-46],[290,-55]]);
   connect([[-311,77],[-284,125],[-261,148],[-230,148]]);
   connect([[-27,-269],[-63,-376],[-94,-452]],8.41);
   connect([[-688,-219],[-505,-291],[-307,-368],[-93,-451],[53,-509]],17);
   disk(-16,-250,9.72,9.72,.248,0,road);
   disk(-16,-250,4.4,4.4,.256,.24,0xb2aa9c,0,0x80944d);
   for(let j=0;j<9;j++)shrub(-16+(rnd()-.5)*4,-250+(rnd()-.5)*4,.5,1.88,.76,0);
   // D13 and the Center for Continuing Education by University Park Blvd.
   const smallBlock=(x,y,w,d,h,r,c,roof)=>{
    const f=mainPost(x,y,r);
    f.box(0,0,w,d,.21,h,c,8);
    f.box(0,0,w+.35,d+.35,.23,.77,band,15);
    f.box(0,0,w+.6,d+.6,h+.2,.47,0xbcb2a3,7,roof);
    for(let k of [-1,1]){
     const count=Math.ceil(w/4.22);
     for(let j=0;j<count;j++)f.pane((j+.5-count*.5)*w/count,k*(d*.5+.02),2.46,1.31,2.69,trim,k,0);
     f.box(0,k*(d*.5+.2),w,.24,4.52,.33,band,15);
     f.box(k*w*.26,0,4.84,3.1,h+.66,1.31,trim,7);
     f.box(k*w*.26,0,4.99,3.24,h+1.94,.12,0xacb2ac,7)
    }
    f.doors(0,d*.5+.32,3.71,.27,3.29);
    f.box(0,d*.5+1.7,7.84,3.82,3.91,.33,0x555e64,7);
    for(let k of [-1,1])f.box(k*3.45,d*.5+3.21,.27,.27,.28,3.64,trim,7);
    f.walk(0,d*.5+3.83,10.7,7.82);return f
   };
   smallBlock(-548,-122,43,24,6.06,.52,0x995d4b,0x636464);
   smallBlock(-543,-236,23,35,5.6,-.354,0xaa6b51,0x676c71);
   parking(-591,-195,63,77,-.357);parking(-539,-86,87,25,.45);
   connect([[-622,-180],[-582,-192],[-555,-200],[-542,-199]],5.19);
   connect([[-567,-79],[-553,-96],[-512,-80],[-506,-54]],4.72);
   campusPath([[-544,-220],[-524,-193],[-514,-146],[-529,-106],[-505,-69],[-437,-37],[-386,29],[-365,70],[-322,58],[-269,65],[-121,65]],3.46,paver,.27);
   campusPath([[-259,-9],[-219,-21],[-177,-25],[-124,-28]],2.91,paver,.266);
   plant(-493,-144,-471,-67,19,25,1.12);plant(-531,-211,-512,-162,13,14,1.02);
   plant(-442,-57,-405,-3,18,16,1.19);plant(-351,123,-337,187,20,16,1.08);
   // Greenhouse west of D2, campus service walk and the Institute wing.
   const house=mainPost(-166,-15,-.34);
   house.walk(0,0,28,24,.184,0xbeb294);
   for(let i of [-1,1]){
    const v=i*4.31;
    house.box(0,v,19.2,8.34,.24,3.54,0x8ea8a8,1);
    house.eave(0,v,19.2,7.9,3.87,2.16,0x9ebbc1,0x9ab0b1,0xdbe3d9);
    for(let t=-4;t<=4;t++)house.box(t*2.23,v, .11,8.56,.24,3.51,0xe2dfd4,7);
    house.box(0,v,19.88,.25,6.05,.14,0xd2d7d4,7)
   }
   house.walk(0,13,5,9);house.bed(-5,11,3,10,19,.26,.87,0);
   smallBlock(68,-146,17,38,5.79,-.341,0xa2886a,0x5a605e);
   link(51,-172,79,-181,6.8,road,.263);
   link(63,-121,112,-129,2.9,paver,.264);
   // East engineering bays open to a separate parking apron.
   parking(282,14,64,102);
   link(250,-19,251,54,6.27,road,.242);link(249,49,258,50,7.4,road,.257);
   const bays=mainPost(228,15,-pi/2-.35);
   bays.walk(0,5,43.8,10.44,.251);
   for(let j=-2;j<=2;j++){
    bays.box(j*7.61,1.53,6.01,1.1,.28,5.21,0xbac0be,7);
    for(let i=0;i<5;i++)bays.face(j*7.61,2.11,5.82,.7+i*.92,.07,0x7b8587,7);
    bays.face(j*7.61,2.14,5.57,3.69,.79,0x445d69,14)
   }
   // Transit shelters, marked crossings and charging pedestals on W12.
   const stop=(x,y,r)=>{
    const f=mainPost(x,y,r);
    f.walk(0,0,11.9,3.43,.29);
    f.box(0,0,6.91,3.07,3.22,.21,0x696773,7);
    f.box(0,0,7.21,3.29,3.42,.14,purple,7);
    for(let k of [-1,1]){
     f.box(k*3,0,.09,1.99,.49,2.66,0xa4bdc3,17);
     for(let b of [-1,1])f.post(k*3,b*1.03,.094,.29,2.96,0x545760,8)
    }
    f.box(0,-1.02,5.93,.12,.51,2.44,0x88a4b1,17);
    f.bench(0,-.34,.29);f.post(4,.14,.069,.29,2.88,trim,8);
    f.box(4,.14,.84,.09,2.12,1.32,0xe9eae5,9);
    f.box(4,.21,.72,.04,2.91,.44,0xaf3f37,9)
   };
   stop(-364,102,pi/2-.36);stop(-403,57,-pi/2-.36);
   stop(-88,64,0);
   for(let x of [-124,-16,138]){
    for(let j=0;j<7;j++)flat(x,69+j*1.49,4.32,.56,0xe7e4d9,0,.31);
    flat(x,66,5.17,1.08,0xd8bb62,0,.321)
   }
   for(let u of [29,37,45,53]){
    const e=mainPost(u,81);
    e.box(0,0,2.8,.98,.21,.18,0xd1cec0,15);
    e.box(0,0,.33,.44,.39,1.72,0x464c51,7);
    e.box(0,0,.58,.49,1.43,.69,0xcbd2d4,7);
    e.face(0,.262,.41,1.71,.31,0x477f85,14);
    e.face(0,.266,.36,1.57,.07,0xa9df83,10);
    for(let k of [-1,1])e.post(k*1.12,0,.086,.31,.92,0xe0b143,8)
   }
   for(let i=0;i<10;i++)flat(243+1.66*i,79.73,.094,3.79,0xe0d7c8,0,.34);
   flat(251,79.73,18,4.46,0x565958,0,.251);
   const d2=mainPost(-70,43.95);
   d2.box(0,1.61,16.43,4.72,3.94,.42,0x6f7779,7);
   d2.doors(0,.29,4.45,.3,3.47,0x505758);
   for(let k of [-1,1])d2.box(k*7.16,3.6,.36,.36,.24,3.7,trim,7);
   d2.walk(0,5.14,18.1,10.71);d2.marker(8,9,'D2',2.66,purple);
   // Seven-acre ground-mounted solar field along the southeast edge.
   const solarField=(x,y,w,n)=>{
    const q=mainPost(x,y,-.356);
    const d=(n-1)*8.14;
    q.walk(0,0,w+5,d+11,.13,0xafa382);
    for(let j=0;j<n;j++){
     const v=8.14*j-d*.5;
     for(let i=0;i<w;i+=11.5)q.box(i-w*.5+5.76,v,.18,.29,.17,1.83,0x8d9092,7);
     q.box(0,v,w,.33,1.87,.21,0x797c82,7);
     const p=(u,t,z=0)=>q.p(u,v+t,2.19-t*.38+z);
     for(let i=0;i<2;i++){
      const b=i*2.28-2.28;
      withFinish(1,()=>quad(p(-w/2,b),p(w/2,b),p(w/2,b+2.23),p(-w/2,b+2.23),j%2?0x415674:0x394f68))
     }
     for(let u=-w/2;u<=w/2;u+=3.04)quad(p(u,-2.32,.03),p(u+.066,-2.32,.03),p(u+.066,2.24,.03),p(u,2.24,.03),0xabb7bc)
    }
   };
   solarField(332,176,272,8);solarField(143,218,95,4);solarField(184,189,42,2);
   smallBlock(134,190,18,13,4.74,-.357,0xa69d89,0xd3d1c3);
   connect([[108,150],[111,176],[105,190],[123,194]],4.8);
   plant(-270,177,-111,199,49,23,.96);plant(-109,196,52,181,43,19,.93);
   plant(336,-25,365,67,27,13,.96);plant(312,242,431,195,39,23,.92);
   for(let j=0;j<84;j++){
    const x=-309+rnd()*270,y=-131-rnd()*164;
    if(x<-118||x<y*.36+18)tree(x,y,.74+.48*rnd())
   }
  }else if(id==='la'){
   // New Orleans. Library Quad, shaded walks and the concrete colonnade of Earl K. Long Library.
   const shell=0xd0c4ac, edge=0xac9c84, warm=0xb39a78, bronze=0x4c483f;
   const lib=mainPost(27,152,pi),{p,xy,box,wall,face,post,walk,bed,lamp}=lib;
   const {beam,bollard,cycle}=atelier(27,152,pi);
   const libHeight=16.62;
   box(0,0,76,82,.22,16,0x445c68,14);
   for(let j=0;j<4;j++){
    const D=j%2?38:41,W=j%2?76:82;
    const angle=pi+j*pi/2,l=mainPost(...axis(27,152,0,D,angle).slice(0,2),angle);
    for(let i=0;i<3;i++){
     const z=i*5.09+.34;
     l.wall(0,.1,W,z,4.29,1.78,bronze,2.18);
     l.box(0,.64,W+.54,1.49,z+3.93,.97,edge,15);
     l.box(0,.73,W+.67,1.58,z+4.8,.23,shell,15);
     l.box(0,.72,W+.67,1.58,z+4.98,.07,0x878275,9)
    }
    for(let i=-6;i<=6;i++){
     const u=i*W/12;
     l.box(u,.5,.81,1.31,.27,15.89,shell,15);
     for(let k of [-1,1]){
      l.box(u+k*.59,1.53,.3,1.31,5.55,10.13,shell,15);
      l.box(u+k*1.69,1.4,.25,.97,5.55,10.13,0xc6b9a0,15)
     }
     l.box(u,1.19,1.7,1.18,5.51,10.19,warm,15);
     if(i%3===0)l.box(u,1.19,3.22,1.17,.29,15.41,0xb8aa8e,15)
    }
    for(let k of [-1,1]){
     l.box(k*(W*.5-2.35),.54,5.47,3.16,.27,16.06,0xb29978,8);
     for(let i=-2;i<=2;i++)l.box(k*(W*.5-2.35)+i*.91,2.2,.2,.49,.31,15.97,edge,15)
    }
   }
   box(0,0,83,89,15.76,.87,shell,15);
   box(0,0,81.56,87.62,libHeight+.03,0,0xb2aba0,0);
   for(let k of [-1,1]){
    box(k*40.77,0,.43,88.06,16.63,.52,shell,15);box(0,k*43.91,81.85,.49,16.63,.52,shell,15);
    box(k*22,5,12,17,16.65,2.19,0x948e7f,3);
    for(let t=-1;t<=1;t++)box(k*22,t*4.78+5,9.61,3.15,18.86,.13,0x6e6d6a,7)
   }
   walk(0,47,77,14,.3);
   box(0,46,75.78,9.31,5.23,1.45,shell,15);
   box(0,46,76.16,9.55,6.56,.21,0xe5d9c5,15);
   box(0,46,75.78,9.31,5.215,0,0xc0ae91,3);
   box(0,50.73,75.78,.09,5.19,.11,bronze,7);
   signage('EARL K. LONG LIBRARY',...p(0,50.83,5.97),14.38,.87,pi,0x182023);
   for(let j=-6;j<=6;j++){
    const u=j*5.78;
    if(j){
     box(u,48.6,.95,1.28,.23,5.08,shell,15);
     box(u,48.6,1.04,1.41,.27,.54,edge,15);
     box(u,48.6,1.41,1.61,4.75,.51,shell,15);
     box(u,49.264,.102,.04,.85,3.99,edge,15);
     box(u,49.29,.038,.03,1.12,2.99,0x9c907f,15)
    }
    for(let t of [43.1,47.21])box(u+2.74,t,.54,.54,5.15,.11,0xffdfa5,11)
   }
   box(0,42.62,10.36,3.21,.29,4.97,0x43565d,14);
   wall(0,44.28,10.27,.34,4.82,1.37,bronze,1.92);
   for(let j=-1;j<=1;j++)lib.doors(j*3.19,44.51,2.84,.33,3.16,bronze);
   box(0,44.78,10.54,.69,3.55,.23,bronze,7);
   const table=(u,v,t)=>{
    post(u,v,.069,.28,.73,bronze);post(u,v,.74,.99,.088,0x8b6445,24);
    for(let j=0;j<4;j++){
     const X=u+1.036*cos(pi/2*j),Y=v+1.036*sin(pi/2*j);
     post(X,Y,.06,.28,.45,bronze);post(X,Y,.29,.71,.094,0x866047)
    }
    if(!t)return;
    post(u,v,.048,1.08,1.88,0x514332);
    const top=p(u,v,3.28),pts=oval(...xy(u,v),1.84,1.84,2.44,pi/8,8);
    for(let i=0;i<8;i++){
     withFinish(9,()=>tri(top,pts[i],pts[(i+1)%8],i%2?0x356782:0x416084));
     beam([u,v,3.24],[u+1.84*cos((i+.5)*pi/4),v+1.84*sin((i+.5)*pi/4),2.43],.033,0xe4dbc7)
    }
   };
   for(let k of [-1,1]){
    for(let t=0;t<4;t++){
     table(k*(10.38+t*6.17),46.21,false);
     table(k*(11.11+t*6.2),53.62,t%2===1);

    }
    walk(k*20.94,54.08,30.05,5.27,.289);
    walk(k*18.65,69,3.36,24.4,.274);
    walk(k*22,80,43,3.72,.283);
    for(let j=0;j<6;j++){
     const v=57.62+j*4.69;
     if(j%2===0)lamp(k*6.38,v,.23);
     else bollard(k*5.27,v,.24);
     bed(k*9,v,5,4.64,42,.19,.73,j%2?0:3)
    }
    for(let t of [60,71,84]){
     tree(...xy(k*14.9,t),1.26);tree(...xy(k*23.51,t+2.38),1.56);
     lib.bench(k*16.58,t+.38);
    }
    for(let j=0;j<3;j++)cycle(k*(20.5+j*2.19),57.32,.24,[0x30527b,0x855242,0x455d42][j]);

   }
   walk(0,74.5,9.66,42,.303);
   for(let j=0;j<18;j++)walk(0,55.88+j*2.21,9.62,.06,.319,0x92866f);
   flat(13,-17,105,232,0x79904c,0,.102);
   const cx=25,cy=23;
   link(-199,-139,138,-139,7.45,paver,.241);
   link(-51,-139,-51,-75,3.46,paver,.244);
   link(87,-139,87,148,4.47,paver,.243);
   link(-43,-31,-43,128,3.85,paver,.243);
   link(-182,103,-17,103,4.72,paver,.236);
   link(-182,-24,-45,-24,3.9,paver,.236);
   link(77,114,143,114,4.11,paver,.247);
   link(-45,104,-45,219,6.94,road,.249);
   for(let t=0;t<5;t++)link(-147+t*21,-24,-147+t*21,-37,3.1,paver,.229);
   for(let k of [-1,1]){
    link(cx+k*34,-140,cx+k*34,103,3.21,0xd4cab8,.215);
    for(let t of [-111,-81,-37,-6,cy,74]){
     link(t>-24?-54:-101,t,125,t,t===cy?4.87:3.17,paver,.249);

    }
    for(let s of [-1,1])link(cx,cy,cx+58*s,cy+(k<0?-60:51),3.41,paver,.242);
    for(let i=0;i<9;i++){
     const b=mainPost(cx+k*31.9,-122+18*i,k*pi/2);
     b.bench(0,0);b.bed(0,.93,3.7,.7,14,.18,.55,0);
     if(i%2===0)b.lamp(-2.17,.2);

    }
    for(let i=0;i<7;i++){
     tree(cx+k*29,-135+20*i,1.23+.47*rnd());tree(cx+k*39,-123+22*i,1.53);
     tree(cx+k*42,30+11.4*i,1.39);
     tree(cx+k*50,2+14*i,1.51)
    }
    plant(65*k+cx,-16,65*k+cx,89,31,10,1.29)
   }
   link(cx,-138,cx,74,6.24,0xd0c6b4,.259);
   disk(cx,cy,14.33,14.33,.278,0,0xbaa78f,0,paver,60);
   for(let i=0;i<16;i++){
    const t=i*pi/8,v=(i%2?10.72:6.68);
    const at=(r,a)=>[cx+r*cos(a),cy+r*sin(a),.306];
    withFinish(15,()=>tri(at(1.93,t-.24),at(v,t),at(1.93,t+.24),i%2?0x526c76:0x985334));
    if(i%2===0){
     const b=mainPost(cx+13*cos(t+.32),cy+13*sin(t+.32),t+pi/2+.32);
     b.bench(0,0,.28);
    }
   }
   arc(cx,cy,11.75,.37,.317,0,0x8f7454);arc(cx,cy,4,.17,.321,0,0xb79b75);
   disk(cx,cy,1.98,1.98,.328,0,0x586e77);
   civicWing(-114,-54,125,37,3,0,0xb58c66,shell,1);
   civicWing(-77,16,53,32,3,0,0xa18160,edge,2);
   civicWing(-108,69,105,41,3,0,0xb8a186,shell,1);
   civicWing(154,-53,104,35,3,0,0x9b744e,shell,2);
   civicWing(152,-121,76,36,2,0,0xba9b6a,shell,1);
   civicWing(161,62,83,25,3,pi/2,0xb79e7d,shell,2);
   parking(34,-205,117,97);
   plant(-183,-101,-183,103,61,36,1.47);plant(112,29,115,178,62,35,1.26);
   plant(-94,-132,-112,-92,36,24,1.41);plant(-111,133,-104,212,37,76,1.33);


   // Existing lakefront, drives, canal and outer campus. The Academy precinct
   // below illustrates the program in the bid without asserting a selected parcel.
   const lake=[[-711,-443],[-493,-451],[-405,-517],[-335,-503],[-163,-465],[-15,-478],[111,-471],[224,-414],[318,-371],[416,-452],[538,-362],[693,-322]];
   for(let i=1;i<lake.length;i++){
    const [x,y]=lake[i-1],[u,v]=lake[i];
    withFinish(5,()=>quad([x,-708,.136],[x,y,.136],[u,v,.136],[u,-708,.136],0x4e7e8a,1,false));
    withFinish(2,()=>quad([x,y,.084],[x,513,.084],[u,513,.084],[u,v,.084],0x829353,1,false));
    const a=Math.atan2(v-y,u-x),l=Math.hypot(v-y,u-x);
    slab((x+u)/2,(y+v)/2,l+.68,2.3,.118,.56,0x9d927c,a,0xccc4a9);
    for(let j=0;j<l;j+=4.2){
     const [X,Y]=axis(x,y,j,-1.96,a);
     dome(X,Y,1.05+rnd(),.97+rnd(),.76*rnd(),0x998875,a,.16,6,2)
    }
   }
   campusPath(lake.map(([x,y])=>[x,y+8.2]),4.1,0xc7baa2,.239,.52);
   const canal=[[-535,-447],[-533,-325],[-544,-213],[-580,-99],[-532,36],[-482,104],[-463,223],[-437,344],[-442,492],[-466,631]];
   campusPath(canal,61,0x527d81,.141,7.2,0x6b8647);
   for(let s of [-1,1])campusPath(canal.map(([x,y])=>[x+43*s,y]),3.32,paver,.221);
   const avenue=(points,w=7.52,h=.262)=>campusPath(points,w,road,h,1.19,0xbdb596);
   avenue([[-699,-432],[-509,-433],[-303,-428],[-138,-433],[4,-450],[126,-439],[209,-395],[253,-329],[277,-245],[316,-156],[413,-109],[575,-97],[708,-36]],13.2);
   avenue([[-463,-419],[-458,-262],[-397,-119],[-379,53],[-347,227],[-321,403],[-308,531]],7.13,.267);
   avenue([[-692,505],[-466,508],[-291,523],[-135,549],[48,567],[207,549],[347,528],[542,538],[697,579]],16.79,.245);
   avenue([[36,-450],[45,-372],[70,-318],[152,-295],[241,-237],[240,-81],[233,46],[263,151],[254,258],[277,416],[311,534]],7.73,.24);
   avenue([[275,-246],[330,-139],[419,-103],[488,-66],[541,-19],[552,62],[499,261],[473,403],[435,534]],10.4,.24);
   avenue([[-455,-384],[-354,-356],[-284,-346],[-263,-288],[-147,-292],[-38,-286],[139,-292]],7.5,.251);
   avenue([[-256,-288],[-260,-176],[-236,2],[-235,167],[-234,330],[-228,528]],8.15,.247);
   avenue([[-237,-154],[-166,-148],[-61,-149],[67,-147],[139,-156],[239,-156]],6.5,.241);
   avenue([[-346,117],[-231,117],[-140,118],[-46,118]],7.89,.228);
   avenue([[-40,-153],[-43,-251],[-29,-286]],6.81,.231);
   avenue([[88,118],[86,180],[68,210],[-42,220],[-96,225],[-94,239]],6.47,.224);
   avenue([[264,178],[384,167],[519,174]],7.31,.235);
   avenue([[-312,500],[-178,504],[-37,481],[65,477],[189,482],[253,499],[309,527]],8.4,.268);
   avenue([[71,479],[66,511],[59,561]],7.21,.242);
   for(const [x,y,l]of [[-538,-433,99],[-448,508,88]]){
    slab(x,y,l,15,.158,.46,0xb0a289,0,road);
    for(let k of [-1,1])slab(x,y+7.29*k,l,.37,.59,.89,shell)
   }
   // The western canal crossing, wooded levee and lake promenade.
   slab(-537,-31,149,6.2,.18,.75,0xb6ac97,-.113);
   for(let k of [-1,1])slab(-537,-31+2.86*k,149,.16,.93,1.1,0x717376,-.113);
   campusPath([[-462,-40],[-394,-50],[-356,-53]],5.18,paver,.21);
   plant(-607,-264,-636,-53,73,42,1.32);plant(-626,-12,-531,458,108,39,1.59);
   plant(-451,-97,-399,144,37,19,1.34);plant(-385,168,-377,445,49,16,1.49);
   plant(-317,-444,-98,-446,26,8,1.37);plant(78,-416,208,-364,26,14,1.25);
   for(let i=0;i<8;i++){
    const t=mainPost(-201+i*36,-451-13*sin(i*.5),pi);
    t.bench(0,0,.22);t.lamp(-4.5,0,.2);t.bed(2,-.73,7.76,1.3,21,.16,.8,0)
   }
   // Existing low institutional wings, stepped roofs, brise-soleils and
   // mechanical penthouses, picking up the proportions of the library.
   const slateBlue=0x30495d, stucco=0xe3d8bf, charcoal=0x4b4d4b;
   function academic(x,y,w,d,n,a=0,brick=0xa17e5d,fins=false){
    const b=mainPost(x,y,a),h=n*4.12;
    b.box(0,0,w,d,.17,h,brick,8);
    b.box(0,0,w+.97,d+.86,h+.15,.62,shell,15,0xb5afa6);
    b.box(0,0,w*.41,d*.39,h+.77,2.33,0xafa89b,7,0x8b8d8d);
    for(let i=-1;i<=1;i++)b.box(i*w*.114,0,w*.092,d*.34,h+3.1,.235,0x737b80,7);
    for(let k of [-1,1]){
     for(let i=0;i<n;i++){
      const h=.86+i*4.12;
      b.face(0,k*(d/2+.055),w-3.1,h,2.61,slateBlue,14);
      b.box(0,k*(d/2+.46),w+.21,1.29,h+2.58,.41,stucco,15);
      for(let j=0;j<w-4;j+=3.39)b.face(1.71+j-w/2,k*(d/2+.094),.219,h,2.62,charcoal,7)
     }
     for(let i=-1;i<=1;i++)b.box(i*(w/2-2.14),k*d/2,3.74,.96,.17,h-.01,brick,8);
     b.box(0,k*(d/2+1.56),12,4.1,3.86,.68,shell,15);
     b.walk(0,k*(d/2+4.5),7.34,9,.243);
     if(!fins)continue;
     for(let i=0;i<=Math.floor(w/5.4);i++)b.box(i*5.4-w/2+1.02,k*(d/2+.88),.35,1.81,.19,h-.1,stucco,15);
     const f=mainPost(...b.xy(k*w/2,0),a-k*pi/2);
     f.wall(0,.104,d*.43,.36,h-.42,2.17,bronze,2.19);
     for(let j=0;j<n;j++)f.box(0,.41,d*.66,.89,4.02+j*4.12,.21,shell,15)
    }
    b.doors(0,d/2+.61,3.43,.275,3.16,bronze);
    return b
   }
   academic(-122,-252,109,31,4,0,0xa78767,true);
   academic(-128,-205,94,24,3);
   academic(-198,-221,55,24,2,pi/2);
   academic(157,-207,67,49,2,0,0xb49671,true);
   academic(287,-40,74,41,4,0,0xc1a989,true);
   academic(312,45,53,32,3,pi/2);
   academic(184,191,65,46,3,0,0xb49f7e,true);
   academic(-125,243,71,37,4,pi/2,0xb39273,true);
   academic(-168,242,75,23,3,pi/2);
   academic(-171,334,79,35,3);
   academic(-138,424,75,47,2);
   academic(307,241,58,36,2);
   academic(110,515,54,26,2);
   academic(-122,-344,105,26,3);
   academic(380,-220,70,39,3,.29);
   academic(455,-186,51,33,3,pi/2+.27);
   for(const [x,y,w,d,a]of [[-316,2,93,136,0],[-327,-126,93,67,0],[-291,211,66,142,0],[-276,412,53,137,0],[422,58,128,91,.02],[385,-23,66,52,0],[457,-27,53,52,0],[314,425,61,71,0],[-100,465,105,21,-.1],[-123,-305,142,22,0]])parking(x,y,w,d,a);
   // Apartment court near the levee with common pool and covered balconies.
   const patio=mainPost(-350,-283);
   for(let k of [-1,1])for(let i=-1;i<=1;i++){
    for(const [x,y,a] of [[51*k,37*i,pi/2],[-16+32*i,58*k,0]]){
     const h=mainPost(...patio.xy(x,y),a+.093);
     h.box(0,0,27,14,.2,10.94,0xb29377,8);
     h.eave(0,0,27,14,11.17,3.4,0x998367,0x635e56,stucco,3.19);
     for(let s of [-1,1])for(let f=0;f<3;f++){
      h.box(0,7.6*s,27.1,1.67,.24+f*3.63,.22,0xd6c5a7,15);
      for(let j=-3;j<=3;j++)h.pane(j*3.77,7.027*s,2.24,.77+f*3.63,2.18,stucco,s,0)
     }
    }
   }
   patio.walk(0,0,46,41,.27);
   patio.box(0,0,30,16,.278,0,0x529fbd,5);
   patio.box(0,10,19,5,.278,0,0x529fbd,5);
   for(let i=-2;i<=2;i++)for(let k of [-1,1]){
    patio.bench(i*7.12,15.9*k,.27,-k);tree(...patio.xy(k*33,17*i),1.14)
   }
   campusPath([[-246,-285],[-283,-287],[-308,-257],[-322,-231],[-348,-213],[-433,-218]],3.87,paver,.259);
   plant(-442,-353,-442,-246,26,8,1.35);plant(-401,-367,-278,-362,33,8,1.24);
   // The proposal calls for a formation ground, its own housing and
   // academic space linked to the existing facilities.
   const square=mainPost(99,348);
   square.box(0,0,102,170,.148,0,0x728e49,2);
   for(let j=0;j<12;j++)square.box(0,-77+j*14,98,14,.154,0,j%2?0x829d54:0x799550,2);
   for(let k of [-1,1]){
    square.walk(k*54.5,0,6.74,189,.249);square.walk(0,k*89,111,7.46,.253);
    for(let j=0;j<11;j++){
     const v=-79+j*15.36;
     tree(...square.xy(k*60.9,v),1.07+.42*rnd());
     if(j%2) square.lamp(k*57.38,v+5.3,.25);
     else square.bench(k*57.89,v+6.54,.25,-k);
     square.bed(k*61.07,v+6.7,3.72,8.8,29,.19,.78,j%2?3:0)
    }
    square.walk(k*25.32,97,49,8.57,.228);
    square.bed(33*k,102.5,27,2.94,55,.23,.81,3)
   }
   // South ceremonial terrace and the shaded steps looking over the green.
   square.walk(0,98.7,84,19.4,.258);
   for(let j=0;j<4;j++)square.box(0,97.11+j*.81,21.18-1.32*j,7.18-j*.54,.241,.168*(j+1),shell,15);
   square.flag(0,100.7,22.6);
   for(let k of [-1,1])for(let j=0;j<4;j++){
    const u=k*(14.1+7.96*j);
    square.post(u,104.1,.255,.254,4.71,shell);
    square.post(u,96.3,.255,.254,4.71,shell);
    square.box(u,100.21,.34,9.64,4.92,.38,shell,15);
    square.box(u,100.21,8.06,9.56,5.29,.42,slateBlue,7);
    square.bench(u,101.3,.264,-1)
   }
   const home=academic(205,357,106,24,4,pi/2,0xae805e,true);
   for(let k of [-1,1]){
    const end=academic(204,357+k*62,66,20,4,k<0?0:pi,0xbb976f);
    end.walk(0,15,58,7.64,.254);end.bed(20,19.13,16,1.38,45,.21,.77,2);
    for(let i=0;i<5;i++){
     const u=22-i*11;
     end.box(u,11.07,.51,2.34,.27,16.23,stucco,15);
     end.bench(u+2.74,13.89,.265)
    }
   }
   home.box(0,13.78,16.77,4.46,.22,16.61,slateBlue,14);
   home.wall(0,16.1,16.68,.37,16.23,2.41,shell,2.17);
   home.doors(0,16.33,4.3,.31,3.5);
   home.box(0,17.54,17.83,6.1,4.3,.72,shell,15);
   home.walk(0,30,11.77,31,.273);
   for(let k of [-1,1]){
    home.bed(k*15,16,12.12,4.29,75,.18,1.08,2);
    home.walk(k*27,21,38,4.56,.271);
    home.lamp(k*7.8,19,.234);home.bench(k*11.96,18.83,.242);
    home.box(k*39,11.72,7.87,6.32,.23,18.12,0xa27658,8);
    home.box(k*39,11.72,8.12,6.54,18.26,.54,stucco,15);
    home.wall(k*39,14.94,4.33,.81,16.5,1.76,slateBlue,2.14)
   }
   const school=academic(-14,352,102,39,4,-pi/2,0xbca37e,true);
   academic(-63,317,50,24,3,-pi/2);
   academic(-60,385,44,32,2,-pi/2);
   school.walk(0,28.6,108,14.2,.281);
   school.box(0,25,103,11.1,5.56,.91,shell,15);
   for(let j=-6;j<=6;j++){
    school.box(j*8.14,29.44,.79,1.07,.221,5.36,shell,15);
    school.box(j*8.14,29.44,1.38,1.34,5.2,.48,edge,15);
    if(j%2)school.bench(j*8.14+2.8,30,.284)
   }
   for(const v of [259,311,352,397,437])link(-44,v,44,v,4.23,paver,.254);
   link(97,259,96,114,6.34,paver,.264);link(45,260,45,197,5.19,paver,.266);
   link(152,259,151,228,4.43,paver,.275);link(99,454,98,479,6.1,paver,.284);
   link(-217,288,-47,288,3.67,paver,.255);link(-218,363,-89,363,3.7,paver,.255);
   // Open practice fields east of the campus precinct.
   for(let j=0;j<2;j++){
    const t=mainPost(397,258+j*118,.092);
    t.box(0,0,74,112,.126,0,0x668a4c,2);
    for(let k of [-1,1]){
     t.walk(k*33.2,0,.22,103,.182,white);t.walk(0,k*51.5,66.4,.21,.184,white);
     t.walk(0,k*35.5,37,.19,.181,white);
     t.walk(k*18.43,43.4, .17,16.1,.18,white);
     t.walk(k*18.43,-43.4,.17,16.1,.18,white);
     t.box(0,51.3*k,7.73,.16,2.47,.17,white,7);
     for(let s of [-1,1])t.box(3.81*s,51.3*k,.16,.16,.18,2.34,white,7)
    }
    t.walk(0,0,66.54,.18,.18,white);
    arc(...t.xy(0,0),9.15,.21,.181,0,white)
   }
   for(let k of [-1,1]){
    plant(347+96*(k+1)/2,202,337+97*(k+1)/2,438,25,7,1.3);
    plant(-216+8*k,36,-205+13*k,264,26,12,1.25)
   }
   plant(-214,395,-194,490,29,11,1.28);plant(-86,248,-18,260,24,19,1.2);
   plant(315,482,465,483,25,13,1.23);plant(177,463,239,458,18,7,1.27);
   plant(212,-125,208,123,42,13,1.36);plant(297,137,472,119,23,10,1.37);
   plant(-117,-403,51,-404,34,12,1.27);plant(-211,-347,-203,-284,24,12,1.14);
   plant(235,-186,113,-154,18,7,1.22);plant(273,-210,311,-137,22,7,1.3);
   for(let j=0;j<4;j++){
    plant(-669,561+34*j,610,611+25*j,146,32,1.38);
    plant(586+32*j,-259,563+29*j,537,102,52,1.4)
   }
  }else if(id==='innovation'){
   // Oakdale hilltop. Adaptive reuse study of the former six-story academic building,
   // with an illustrative glazed entrance and landscaped drop-off on the south side.
   const brick=0x974d37, brown=0x75402f,trim=0xb39d84,steel=0x495768,navy=0x193955;
   const hall=civicWing(-1,-2,81,70,6,0,brick,trim,0,0x96897a);
   const {box,walk,p,wall,face,post,bed,lamp,bench,marker,flag,doors}=mainPost(12,33);
   const {beam,bollard,cycle,stone:rock}=atelier(12,33);
   for(let k of [-1,1]){
    hall.box(k*39,11.5,7.49,16.32,.21,27.34,brown,8);
    hall.box(k*39,11.5,7.91,16.79,27.5,.47,trim,15);
    const fl=mainPost(-1+42.79*k,9.5,-k*pi/2);
    for(let t=0;t<6;t++){
     fl.wall(0,.041,11.35,t*4.25+.76,3,1.23,steel,1.91);
     fl.box(0,.21,11.63,.61,t*4.25+3.79,.19,trim,15)
    }
    hall.box(k*31.8,0,.31,69.77,27.32,.21,0x706b67,7);
    hall.box(0,k*24,79.71,.53,27.35,.19,0x776d64,7);
    for(let t=0;t<5;t++)hall.box((t-2)*5,k*23,4.46,3.79,27.39,.87,0xb1b2aa,7,0x576269);
    box(k*11.63,.55,4.81,5.8,.23,27.99,brick,8);
    box(k*11.63,.55,5.14,6.1,28.16,.56,trim,15);
    box(k*11.63,3.54,2.09,.28,1.53,25.82,brown,8);
    for(let i=0;i<6;i++){
     face(k*11.63,3.74,1.38,1.9+4.26*i,2.12,0x385362,14);
     box(k*11.63,3.81,1.67,.35,1.74+4.26*i,.17,trim,15)
    }
    for(let t of [-1,1])box(k*11.63+t*1.04,3.72,.09,.21,1.18,26.51,trim,7)
   }
   // Polygonal bay curtain wall, curved coping, recessed double doors and canopy.
   const sweep=(t,d=0,z)=>p((10.21+d)*sin(t),1.63+(5.91+d)*cos(t),z);
   for(let i=-9;i<9;i++){
    const a=i*pi/18,b=(i+1)*pi/18;
    const panel=(d,z,h,c,m)=>withFinish(m,()=>quad(sweep(a,d,z),sweep(b,d,z),sweep(b,d,z+h),sweep(a,d,z+h),c));
    panel(0,.27,27.73,0x4b7383,14);
    panel(.235,27.87,.77,0xb2bcbf,7);
    panel(.36,28.61,.17,0x525862,7);
    for(let z=4.18;z<=26;z+=4.26){
     panel(.13,z,.72,0x485865,7);panel(.24,z+.64,.14,0xadb7b7,7);panel(.062,z-1.13,.097,steel,7)
    }
    withFinish(7,()=>disk(...sweep(a,.11,0).slice(0,2),.103,.103,.27,27.61,0x9aacae,0,0xaab7b5,7));
    withFinish(0,()=>tri(sweep(a,.36,28.77),sweep(b,.36,28.77),p(0,1.63,28.77),0xb4ae9e));
   }
   box(0,.48,19.95,2.45,27.7,1.04,0xbdc0b9,7);
   box(0,7.1,12.13,3.84,.32,4.25,0x385666,14);
   wall(0,9.05,12.05,.35,4.08,1.61,steel,2.56);
   for(let t of [-1,0,1])doors(t*3.23,9.24,2.82,.35,3.14,0x9da8a9);
   box(0,9.13,21.48,8,4.63,.96,navy,9);
   box(0,9.2,21.66,8.08,5.56,.18,0xc4c5bf,7);
   walk(0,9.11,21.47,7.99,4.612,0xad8e70);
   box(0,13.16,21.42,.09,4.57,.081,0x93d4fc,10);
   signage('SPACE INNOVATION DISTRICT',...p(0,13.215,5.12),14.55,.71,0,0xf0f7fa);
   for(let k of [-1,1]){
    post(k*8.88,11.56,.249,.31,4.36,steel,14);
    beam([k*8.88,11.56,2.16],[k*6.88,11.56,4.59],.14,steel);
    beam([k*8.88,11.56,2.16],[k*10.21,11.56,4.59],.14,steel);
    for(let t=0;t<5;t++)box(k*(.88+1.53*t),11.52,.19,2.09,4.52,.12,0xffdfaa,11);
    for(let t of [12,17,23,29]){
     bollard(k*6.01,t,.31);bed(k*8.39,t,2.71,3.92,24,.23,.58,0)
    }
    for(let t of [15,23])bench(k*t,10.21,.32);
    for(let t of [13,22,30]){
     lamp(k*t,11.39);
     tree(12+k*t,47.15,.93+.14*rnd())
    }
    for(let i=0;i<4;i++)cycle(k*(12.94+i*2.34),5.08,.3,i%2?0x797f89:0x933f33);
    for(let t=0;t<5;t++)rock(k*(8.29+.82*rnd()),17.56+2.59*t,.24,.61+.37*rnd());
    walk(k*17.32,7,29.57,7.14,.29);walk(k*24.42,16,3.72,19,.28);
    bed(k*19.89,3.41,10,1.14,24,.26,.81);
    bed(k*17.29,17.61,9,3.84,46,.22,.82);

   }
   walk(0,12.3,21.47,7.31,.32);walk(0,25,11.73,18.8,.308);
   walk(0,25.44,58.37,4.36,.294);
   for(let t=0;t<6;t++)walk(0,17.61+t*3.09,11.71,.071,.329,0x96856e);
   for(let k of [-1,1])walk(k*5.53,25.26,.4,18.54,.321,0x987363);
   marker(-15.14,29.66,'OAKDALE',4.3,navy);flag(12.76,20.46,16.31);

   // Penn State's former PTC map names an academic building, three halls and a
   // technical shop. The two district illustrations guide massing and planting.
   // Later uses are indicative, with no proposed property lines inferred here.
   const grass=0x798d4e, graphite=0x35394a, pearl=0xe9dfc8, brass=0xd4a265;
   const lawnPatch=(u,v,w,d,z=.086)=>withFinish(2,()=>disk(u,v,w,d,z,0,grass,0,grass,68));
   lawnPatch(4,-2,252,170);lawnPatch(-103,126,157,123,.089);
   lawnPatch(145,45,114,139,.085);lawnPatch(-155,-5,77,99,.08);
   const approach=(list,w=7.6,z=.267)=>campusPath(list,w,0x54555b,z,1.12,0xd0c4aa);
   approach([[-266,303],[-222,207],[-212,134],[-183,59],[-157,-34],[-91,-93],[28,-129],[132,-128],[201,-115],[232,-45],[243,54],[225,43]]);
   approach([[-178,48],[-147,61],[-94,67],[-57,73],[8,85],[67,68],[66,-38],[49,-75]],7.88,.261);
   approach([[-42,77],[-11,69],[12,69],[41,69],[66,65],[105,93],[192,75],[225,43]],7.27,.259);
   campusPath([[-56,73],[-9,63],[24,62],[54,57],[59,25]],3.22,paver,.284);
   for(let i=0;i<7;i++)walk(0,32+.99*i,6.1,.39,.34,0xeee5cd);
   motorcar(45,67.14,.28,pi/2,0xe3e2db);motorcar(-26.4,73.44,.287,-pi/2-.14,0x555e67);
   parking(147,29,118,74,-.224);parking(12,-66,81,33,-.26);
   parking(73,-96,58,36,.018);parking(-94,-64,87,31,-.33);
   // Cross-plan housing. Each gabled wing has its own recessed stair glazing,
   // illuminated fascia and darker ground-level base around the common green.
   function residence(x,y){
    const r=mainPost(x,y);
    r.box(0,0,13.4,13.4,.12,15.78,pearl,15);
    for(let j=0;j<4;j++){
     const a=j*pi*.5,q=mainPost(x,y,a),t=atelier(x,y,a);
     const W=6.62,L=22.6,H=15.84,R=2.34;
     q.box(0,14.5,2*W,16.2,.17,H-.19,pearl,15);
     q.box(0,14.55,2*W+.19,16.29,.17,3.86,0x685340,8);
     q.wall(0,L+.16,9.37,.43,H-.6,1.89,graphite,2.57);
     for(const k of [-1,1]){
      q.box(5.84*k,L,1.17,.66,.26,H-.3,pearl,15);
      q.box(4.95*k,L+.25,.39,.61,.27,H-.21,brass,7);
      q.box(4.93*k,L+.61,.14,.044,.59,3.18,0xffcd80,11);
      const side=mainPost(...q.xy(W*k,14.5),a-k*pi/2);
      for(let fl=0;fl<4;fl++){
       const z=.96+fl*3.77;
       for(const u of [-5,-1,3,6]){
        side.pane(u,.118,fl===0?1.92:1.66,z,2.18,graphite,1,0);
        side.face(u,.17,1.6,z+.98,.085,graphite,7)
       }
       q.box(0,L+.22,9.43,.16,z+2.86,.26,graphite,7)
      }
      side.box(-6.97*k,.109,1.81,.32,4,11.62,0xbd8551,8);
      side.box(0,.54,16.46,1.16,H-.28,.33,graphite,7);
      side.box(0,1.14,16.53,.06,H-.15,.23,0xffb35c,11);
      const b=(u,v,z)=>q.p(u*k,v,z);
      withFinish(0,()=>quad(b(0,0,H+R),b(0,L+.94,H+R),b(W+.97,L+.94,H),b(W+.97,W+.97,H),0x50596c));
      withFinish(14,()=>tri(b(0,L+.19,H+R),b(0,L+.19,H-.11),b(W,L+.19,H-.11),0x526775));
      t.beam([0,L+.98,H+R],[k*(W+.97),L+.98,H],.211,0xffba63);
      for(let i=0;i<8;i++){
       const v=9+i*1.81;
       t.beam([0,v,H+R+.03],[k*(W+.97),v,H+.03],.045,0x727a87,4)
      }
      q.bed(k*5.61,L+1.14,4.7,1.4,24,.22,.86,j%2?2:3);
      q.bed(k*8.36,14.71,2,11,42,.215,1.09,j%3);
      tree(...q.xy(k*9.7,18.3),.83);
      t.bollard(k*3.19,L+2.06);
     }
     q.box(0,11.81,.22,23.66,H+R-.03,.15,0xb2b6ad,7);
     q.doors(0,L+.38,3.06,.31,3.06,graphite);
     q.walk(0,L+3.5,6.1,6.8,.286);
     q.lamp(-4.36,L+3.36);
     q.bench(6.53,L+3.14)
    }
    for(const k of [-1,1]){
     for(const h of [-1,1]){
      r.walk(18.76*k,27.64*h,19,2.38,.23);
      r.walk(27.64*k,18.76*h,2.38,19,.23);
      r.walk(7.3*k,27.64*h,4.73,2.38,.23);
      r.bed(18*k,22*h,12,1.6,33,.23,.72,2)
     }
     r.walk(0,27.64*k,12.14,2.37,.23);r.walk(27.64*k,0,2.38,20.66,.23);
    }
   }
   residence(-156,111);residence(-86,112);residence(-93,180);
   const lawn=mainPost(-147,173);
   lawn.box(0,0,52,48,.154,0,0x7a954c,2);
   for(const k of [-1,1]){
    lawn.walk(k*25.76,0,2.8,68,.236);lawn.walk(0,k*24,54,2.63,.235);
    lawn.lamp(k*22.81,17);lawn.lamp(k*22.86,-20);
    lawn.bench(k*14,22.62,.24,-1);lawn.bed(k*14,24.52,8,1.37,24,.25,.91,2)
   }
   const rings=atelier(-157,179);
   disk(-157,179,6.24,6.24,.206,.122,0xc4b696);disk(-157,179,3.39,3.39,.32,.51,0x71604e);
   for(let i=0;i<3;i++)for(let j=0;j<42;j++){
    const f=t=>[4.47*cos(t)*cos(i*pi/3)-3.52*sin(t)*sin(i*pi/3),4.47*cos(t)*sin(i*pi/3)+3.52*sin(t)*cos(i*pi/3),4.22+3.38*sin(t)];
    withFinish(7,()=>rings.beam(f(tau*j/42),f(tau*(j+1)/42),.201,0xc89043,8))
   }
   campusPath([[-182,193],[-158,183],[-135,176],[-122,161],[-114,138]],3.01,paver,.227);
   campusPath([[-140,139],[-147,152],[-150,168],[-157,175]],2.42,paver,.228);
   campusPath([[-128,112],[-121,134],[-119,148],[-111,155]],2.9,paver,.224);
   // Curved tensile canopy, timber picnic deck and shaded seats.
   const picnic=mainPost(-120,144);
   picnic.walk(0,0,15,11,.29,0xb3855a);
   for(let k of [-1,1]){
    picnic.bench(3.13*k,1.42,.29,-1);picnic.bench(3.13*k,-1.42,.29);
    picnic.box(3.13*k,0,2.55,1.1,.94,.115,0x916344,7);
    for(let j of [-1,1]){picnic.post(k*6,j*4,.12,.24,4.5+k*j);picnic.post(k*3.13,j*.21,.06,.29,.66)}
   }
   for(let i=-6;i<6;i++)for(let j=-4;j<4;j++){
    const f=(u,v)=>picnic.p(u,v,4.63+u*v/24);
    withFinish(9,()=>quad(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),0xf1e8d9))
   }
   approach([[-148,62],[-187,74],[-193,114],[-193,178],[-173,213],[-121,217],[-47,216],[-29,183],[-35,128],[-52,72]],7.5,.255);
   for(let i=0;i<29;i++){
    const y=86+3.28*i,x=-186;
    flat(x,y,5.1,.12,pearl,0,.294);
    if(i%7===0){tree(x,y+1.52,.69);continue}
    if(i%3!==1)motorcar(x,y+1.53,.31,pi/2,[0xe2dac9,0x536574,0x43424a][i%3])
   }
   parking(-104,230,111,14);
   for(const k of [-1,1])for(let i=0;i<6;i++){
    const x=-177+i*20,y=k<0?76:211;
    tree(x,y,.75+rnd()*.24);mainPost(x,y).bed(0,0,6,1.97,17,.25,.73,2)
   }
   for(let j=0;j<10;j++)flat(-193+(j-4.5)*.78,150, .39,3.2,pearl,0,.332);
   // Industrial and Construction Systems Center and the raised roof monitor
   // of the advanced manufacturing shop at the far end of the road.
   function trades(x,y,a,w,d,name,monitor){
    const q=mainPost(x,y,a);
    q.box(0,0,w,d,.18,11.65,0xa46c45,8);
    q.box(0,0,w+1.72,d+1.63,11.8,.56,0x989793,7,0x6a6d76);
    q.box(0,0,w+.21,d+.23,.21,.71,0x766659,15);
    for(let j=0;j<4;j++){
     const W=j%2?d:w,D=j%2?w:d;
     const f=mainPost(...q.xy(-sin(j*pi/2)*D/2,cos(j*pi/2)*D/2),a+j*pi/2);
     const N=Math.round(W/10);
     for(let i=0;i<N;i++){
      const u=(i+.5-N*.5)*W/N;
      f.wall(u,.094,W/N-1.14,.71,10.25,2.09,graphite,2.69);
      f.box(u-W/N*.5+.39,.61,.84,1.54,.19,11.71,i%3?pearl:0xc89970,15);
      f.box(u-W/N*.5+.4,1.43,.19,.044,.78,3.26,0xffc56a,11);
      if(i%2===0)f.bed(u,2.42,6.6,1.11,17,.22,.75,3)
     }
     f.walk(0,4.65,W+12.64,3.42,.239);
    }
    const v=d/2;
    q.box(0,v+1,13,2.1,6.89,4.75,pearl,15);
    signage(name,...q.p(0,v+2.089,9.07),name==='USSA'?8.53:11.49,name==='USSA'?2.6:1.02,a,navy);
    q.doors(0,v+.29,5.17,.28,4.34);q.walk(0,v+3.02,11,7.52,.272);
    if(monitor){
     q.box(0,0,w*.83,d*.49,12.32,3.41,0x4b6173,14);
     q.box(0,0,w*.86,d*.52,15.69,.44,0x777675,7);
     for(let i=-7;i<=7;i++)q.box(i*w*.05,0,.18,d*.52,12.4,3.31,pearl,7)
    }else for(let i=-1;i<=1;i++){
     q.box(0,i*20,14,6.3,12.35,1.58,0xb7b6b4,7,0x747982);
     for(let j=-2;j<=2;j++)q.box(j*2.55,i*20,.19,6.31,13.89,.11,steel,7)
    }
   }
   trades(-98,3,-.108,41,74,'USSA',false);
   trades(162,-73,-.36,54,32,'ADVANCED MANUFACTURING',true);
   campusPath([[-96,47],[-93,68],[-87,89]],4.57,paver,.272);
   campusPath([[154,-52],[153,-33],[166,-20]],3.87,paver,.284);
   for(let j=0;j<16;j++){
    const x=-168+j*6.18,y=54+3*sin(j*.6);
    mainPost(x,y).bed(0,0,6,3.15,23,.24,1.18,j%2?2:0);
    if(j%3===0||j%5===0)tree(x,y,.94)
   }
   // The mixed-use street fronts the pedestrian route to the shuttle.
   // This places the named future programs together without drawing parcel lines.
   const shops=[['MAIN STREET','DINING','MARKET'],['STARTUP INCUBATOR','PROTOTYPING','PARTNERSHIPS'],['EXECUTIVE EDUCATION','HOSPITALITY','AEROSPACE HOTEL']];
   for(let i=0;i<3;i++){
    const u=21+50*i,v=142+(i===2?-12:0),a=i===2?pi-.24:pi;
    civicWing(u,v,43,24,i===2?4:3,a,i===1?0x9e6743:brick,pearl,2);
    const q=mainPost(u,v,a);
    for(let j=-1;j<=1;j++){
     q.wall(j*13,12.16,11.66,.33,3.35,2.21,graphite,3.75);
     q.doors(j*13,12.31,2.31,.32,3.29);
     q.box(j*13,13.46,12.2,2.71,3.81,.347,navy,7);
     q.box(j*13,14.76,12.05,.34,4.13,.87,navy,7);
     signage(shops[i][j+1],...q.p(j*13,14.96,4.55),10.86,.53,a);
     q.bench(j*13+3,15.27,.31);q.lamp(j*13-3.91,15.41,.29)
    }
    q.walk(0,15.58,46.2,7.59,.301);
    q.bed(0,19.85,42,1.29,66,.24,.63,2)
   }
   approach([[-34,113],[18,112],[77,110],[128,98],[166,82]],7.4);
   campusPath([[-82,86],[-58,90],[-19,120],[41,122],[86,121],[148,104]],3.77,paver,.262);
   campusPath([[12,68],[12,91],[20,112],[21,123]],4.36,paver,.28);
   const stop=mainPost(29,93,pi);
   stop.box(0,0,12,4,.17,.15,0xcabba3,15);
   stop.box(0,0,11,3.6,3.22,.34,navy,7);stop.bench(2,-.54,.32);
   for(let k of [-1,1])stop.box(4.91*k,0,.2,1.6,.28,2.98,steel,7);
   stop.box(0,1.72,11,.14,3.54,1.09,navy,7);
   signage('SHUTTLE TO SOUTHFIELD',...stop.p(0,1.807,4.05),9.6,.59,pi);
   motorcar(31,79,.28,pi/2-.19,0xe1e6e8,true);
   parking(207,-19,28,24);
   campusPath([[41,40],[52,40],[79,25],[97,7]],3.46,paver,.264);
   campusPath([[44,35],[47,12],[47,-36],[49,-76]],2.76,paver,.262);
   campusPath([[66,-36],[137,-30],[191,-41],[232,-40]],7.1,road,.255,1.14);
   plant(-213,28,-120,-139,159,32,1.57);
   plant(-131,-147,115,-188,286,65,1.58);
   plant(151,-177,296,-106,208,51,1.63);
   plant(-100,265,177,216,293,47,1.48);
   plant(239,176,286,-76,204,51,1.64);
   plant(-252,199,-233,33,98,32,1.23);
   plant(-74,10,-70,-34,9,4,.9);
   plant(-40,144,-39,188,15,8,1.14);
   plant(52,29,51,-42,13,6,.93);
   for(let n=0;n<4;n++)plant(-390,-232-68*n,330,-286-55*n,220,96,1.68);
   for(let k of [-1,1])for(let j=0;j<7;j++)tree(12+k*(13+j*5.19),100+4.79*rnd(),.82+.25*rnd());

   plant(-205,106,-204,193,23,4.88,1.08);
   plant(-194,-13,-165,34,32,13,1.19);
   plant(-192,-64,-134,-122,56,18,1.36);
   plant(-26,142,-23,194,19,6.83,1.26);
   plant(12,211,149,175,118,16,1.39);
   for(let k of [-1,1])for(let j=0;j<4;j++){
    const u=k*20.6,v=-16.62+j*10;
    tree(...lawn.xy(u,v),.53+.29*rnd());
    lawn.bed(u,v,4.11,6.33,36,.21,.68,j%3)
   }
   for(let j=0;j<8;j++)tree(-179+j*11.6,69,.73+.41*rnd());
   // Play terrace in the residence illustration. A smaller second sail
   // covers a ladder, climbing net, enclosed deck, slide and two swings.
   const play=mainPost(-137,148,.262),fp=atelier(-137,148,.262);
   play.box(0,0,15,9.5,.232,.08,0xbd8055,6);
   for(const k of [-1,1]){
    play.box(0,4.81*k,15.36,.21,.238,.119,pearl,15);
    play.box(7.58*k,0,.21,9.6,.238,.119,pearl,15);
    for(const j of [-1,1])play.post(6.02*k,3.92*j,.093,.27,4.72-.74*k*j,steel);
    for(const j of [-1,1])play.post(-2.1+k,1.03*j,.084,.29,2.56,0x35658c);
    for(const j of [-1,1])fp.beam([3.53+1.9*k,1.8*j,.314],[3.53+1.9*k,0,2.94],.088,0xc57449);
    for(const j of [-1,1])fp.beam([3.53+.86*k+j*.29,0,2.94],[3.53+.86*k+j*.29,.22,.84],.022,0x394353,4);
    play.box(3.53+.86*k,.22,.68,.36,.77,.08,0x284d76,7)
   }
   for(let i=-6;i<6;i++)for(let j=-4;j<4;j++){
    const f=(u,v)=>play.p(u,v,4.99-u*v*.031);
    withFinish(9,()=>quad(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),0xf9f4e4))
   }
   play.box(3.53,0,4.28,.146,2.93,.16,0xb65837,7);
   play.box(-2.1,0,2.11,2.17,1.63,.16,0x39658b,7);
   for(let i=0;i<7;i++){
    play.box(-1.1+i*.24,0,.24,1.29,1.56-i*.187,.18,0xd08849,7);
    play.box(-2.98+i*.284,-1.01,.084,.093,1.73,.97,0xf1bc60,7);
    play.box(-2.98+i*.284,1.01,.084,.093,1.73,.97,0xf1bc60,7)
   }
   for(let i=0;i<13;i++){
    const f=(u,v,z=0)=>play.p(-3.11-2.84*u,v,1.81-1.42*(u*u*(3-2*u))+z);
    const t=i/13,b=(i+1)/13;
    withFinish(7,()=>quad(f(t,-.52),f(t,.52),f(b,.52),f(b,-.52),0x3895bf));
    for(const k of [-1,1])withFinish(7,()=>quad(f(t,k*.51),f(t,k*.51,.24),f(b,k*.51,.24),f(b,k*.51),0x24709e))
   }
   for(let k of [-1,1]){
    fp.beam([-1.18,.66*k,2.42],[.32,.66*k,.94],.052,0xd07436);
    fp.beam([-3.1,1.03*k,2.73],[-1.09,1.03*k,2.73],.063,0xefae57)
   }
   for(let i=0;i<6;i++)fp.beam([-.73+i*.28,.66,.33],[-.73+i*.28,.66,1.96-i*.176],.039,0xb1693a);
   // Arc of stone seating, flowering border and stepped plinth around the art.
   withFinish(15,()=>{for(let j=0;j<3;j++)arc(-157,179,7.2+j*.69,.67,.224,.17*(j+1),0xd0c1a5,.74,2.38)});
   for(let i=0;i<40;i++){
    const a=-1.7+i*.085;
    for(let j=0;j<5;j++){
     const r=7.1+2.1*rnd();
     shrub(-157-r*cos(a),179+r*sin(a),.225,1.63,.55+.38*rnd(),j%3)
    }
   }
   for(let i=0;i<9;i++){
    const x=-176+i*12.76,y=203.4;
    mainPost(x,y).bed(0,0,8.78,2.27,31,.2,.93,i%4);
    if(i%2===0)mainPost(x-3,y).lamp(0,0,.22)
   }
   // Signed technical center, street lamps, angled parking bays, crosswalks
   // and the small landscaped pedestrian islands around the residence loop.
   const centre=mainPost(-98,3,-.108);
   centre.box(0,39.26,15.09,.35,6.81,4.92,0xf2dfbf,15);
   signage('USSA',...centre.p(1.7,39.47,9.21),8.8,2.64,-.108,navy);
   const seal=atelier(-98,3,-.108);
   for(let i=0;i<36;i++){
    const rim=t=>[-4.59+1.52*cos(t),39.49,9.22+1.52*sin(t)];
    seal.beam(rim(tau*i/36),rim(tau*(i+1)/36),.113,navy);
    const t=tau*i/36;
    if(i<31)seal.beam([-4.67+.89*cos(t),39.51,9.27+1.14*sin(t)],[-4.61+.89*cos(t+.18),39.51,9.27+1.14*sin(t+.18)],.081,navy)
   }
   seal.beam([-5.66,39.62,8.53],[-3.43,39.62,10.19],.127,navy);
   centre.walk(0,42,23,7.32,.269);
   for(let k of [-1,1]){
    centre.bed(14*k,42,5.42,6.21,64,.27,1.37,2);centre.lamp(10.77*k,45,.26);
    for(let i=0;i<8;i++){
     const u=17*k,v=-33+9.74*i;
     const t=mainPost(...centre.xy(u+k*8.41,v),-.108);
     t.bed(0,0,2.84,8.41,38,.26,.92,i%4);
     if(i%2===0)tree(...t.xy(1.54*k,1.4),.78)
    }
   }
   approach([[-176,82],[-188,104],[-190,147],[-183,181],[-168,198],[-141,215]],4.2,.258);
   approach([[-193,108],[-208,112],[-218,128]],5.84,.264);
   approach([[-172,213],[-197,235],[-215,264],[-227,294]],7.74,.257);
   approach([[-193,180],[-205,181],[-218,190]],6.72,.261);
   approach([[-92,217],[-86,230]],6.3,.256);
   approach([[-84,-93],[-85,-76]],6.15,.253);
   approach([[17,-126],[38,-113],[51,-108]],6.28,.24);
   approach([[181,75],[172,55]],6.11,.257);
   approach([[207,-38],[210,-22]],6.8,.254);
   for(const [x,y,w,d,a] of [[-203,147,11,67,.05],[-170,211,14,22,-.58],[-218,271,49,12,-1.029]]){
    parking(x,y,w,d,a)
   }
   for(let i=0;i<20;i++){
    const x=-200.1-.25*i,y=108+3.54*i;
    flat(x,y,5.81,.13,0xfff2d4,.075,.312);
    if(i%6===1){
     const p=mainPost(x,y);
     p.box(0,0,5.71,3.21,.271,.13,pearl,15);p.bed(0,0,5.22,2.74,28,.41,1.27,2);
     tree(x,y,.96)
    }else if(i%3!==2)motorcar(x,y+1.61,.32,pi/2+.073,[0x51667a,0xc4c4ba,0xa55e4c,0x303236][i%4]);
    if(i%5===2)mainPost(-187,y).lamp(0,0,.27)
   }
   for(const [x,y,a]of [[-171,214,.32],[-154,216,.16],[-42,205,-.91],[-192,119,-1.57],[-94,67,0],[-8,112,0],[-34,115,1.31]]){
    const q=mainPost(x,y,a);
    for(let i=-4;i<=4;i++)q.walk(.66*i,0,.31,7.3,.323,white);
    q.lamp(3.97,5.45,.28)
   }
   for(const [x,y,k]of [[-162,177,-1],[-134,180,1],[-95,85,1],[-70,132,1],[-176,162,-1]])mainPost(x,y).bench(0,0,.23,k);
   for(const [u,v]of [[-135,209],[-100,212],[-76,210],[-48,207],[-206,189],[-190,201]])mainPost(u,v).lamp(0,0,.265);
   for(let i=0;i<12;i++)tree(-22+i*7.3,171+6.8*sin(i*.43),.85+.24*rnd());
  }else if(['langley','moffett','wallops','falcon','auburn','kaysville'].includes(id)){
   // Illustrative designs for supporting research sites, informed by local building types.
   // The first two values are the offset from the reference pin in metres east and south.
   const layouts={"langley":[0,-18,-28,0],"moffett":[-44,-43,-2,37],"wallops":[29,-11,29,-20],"falcon":[51,49,146,-8],"auburn":[0,13,88,0],"kaysville":[-55,-27,-17,-17]};
   const [east,south,front,north]=layouts[id],angle=deg*(front-north);
   const [originX,originY]=axis(0,0,east,south,-north*deg);
   const {p,xy,box,pad,fixture,bush,bed,doors,banner,beam,bollard,seat,cycle,stone:rock}=atelier(originX,originY,angle);
   const label=(str,u,v,h,w,H,c=0xf8f5e8,b=0)=>signage(str,...p(u,v,h),w,H,angle+b,c);
   const lane=(u,v,U,V,w,c,z=.251)=>link(...xy(u,v),...xy(U,V),w,c,z);
   const plate=(u,v,w,d,z,h,c,a=0,t=c)=>slab(...xy(u,v),w,d,z,h,c,angle+a,t);
   const circle=(u,v,r,R,z,h,c,t=c,n=36)=>disk(...xy(u,v),r,R,z,h,c,angle,t,n);
   const grove=(u,v,U,V,n,W,H=1.19)=>plant(...xy(u,v),...xy(U,V),n,W,H);
   const sprout=(u,v,h=1)=>tree(...xy(u,v),h);
   const building=(u,v,w,d,f=3,c=0xd5cdbe,b=0,r=0xbdc2be)=>block(...xy(u,v),w,d,f,angle+b,c,r);
   const park=(u,v,w,d,b=0)=>parking(...xy(u,v),w,d,angle+b);
   const car=(u,v,t=0,c=0xe0e1de,van=false)=>motorcar(...xy(u,v),.31,angle+t,c,van);
   const fog=0xb7b9b7,black=0x2a3036,clear=0x526e80,steel=0x45515a,alloy=0xe8e8e3,brick=0xa76047,
    blue=0x163b62,trim=0xe2b879,ochre=0xb69160,pale=0xd6ccbb,light=0xffc060,asphalt=0x525257;
   function polyline(list,w,c=pale,z=.29){
    for(let i=1;i<list.length;i++){
     lane(...list[i-1],...list[i],w,c,z);
     if(i<list.length-1)circle(...list[i],w*.5,w*.5,z+.004,0,c,c,12)
    }
   }

   function shrubs(u,v,w,d,n,z=.3,dry=false){
    for(let i=0;i<n;i++){
     let a=i*2.3999,r=Math.sqrt(rnd()),x=u+w*r*cos(a),y=v+d*r*sin(a);
     bush(x,y,.39+1.01*rnd(),z,dry?(i%3===0?0:1):i%7<3?3:i%7<5?2:0);
     if(i%18===0)rock(x+.68,y+.17,z-.08,.24+.67*rnd())
    }
   }
   function cycleCourt(u,v,n=4){
    pad(u,v,n*2.35+2.66,4.31,.35,pale);
    for(let i=0;i<n;i++){
     let x=u+(i-(n-1)/2)*2.42;
     withFinish(7,()=>{
      for(let k of [-1,1])beam([x+k*.34,v,.35],[x+k*.34,v,1.17],.045,steel);
      beam([x-.34,v,1.17],[x+.34,v,1.17],.046,steel)
     });
     cycle(x,v+.13,.353,[0x224964,0xbb644f,0x539487,0xbb8b4c][i%4])
    }
   }
   function drive(u,v,U,V,w=9){
    lane(u,v,U,V,w+.92,0xb5b1a1,.249);
    withFinish(4,()=>lane(u,v,U,V,w,asphalt,.26));
    const L=Math.hypot(U-u,V-v),nx=(U-u)/L,ny=(V-v)/L;
    for(let k of [-1,1]){
     const X=ny*k*(w*.5-.61),Y=-nx*k*(w*.5-.61);
     lane(u+X,v+Y,U+X,V+Y,.11,0xe8e4ce,.282);
    }
    for(let t=1;t<L-5;t+=6.9)lane(u+t*nx,v+t*ny,u+(t+3.54)*nx,v+(t+3.54)*ny,.14,0xe7c986,.29)
   }
   function solarStrip(x,y,w,d,z=1.2,n=16){
    const P=(u,v)=>p(x+u,y+v,z+.08*(d*.5-v));
    for(let k of [-1,1])box(x,y+k*d*.34,w-.5,.16,z-.52,.56,steel);
    for(let i=0;i<n;i++){
     let u=w*(i/n-.5),U=u+w/n-.08;
     withFinish(13,()=>quad(P(u,-d*.5),P(u,d*.5),P(U,d*.5),P(U,-d*.5),0x293948));
     for(let j=0;j<=5;j++)beam([x+u,y+d*(j/5-.5),z+d*.08*(1-j/5)],[x+U,y+d*(j/5-.5),z+d*.08*(1-j/5)],.038,0x888f95,4)
    }
   }
   function glassFront(x,y,w,z,h,bays,frames=steel,floors=2){
    withFinish(14,()=>box(x,y,w,.44,z,h,clear));
    withFinish(7,()=>{
     for(let i=0;i<=bays;i++){
      let u=x+w*(i/bays-.5);
      box(u,y+.26,.138,.25,z,h,frames);
      if(i%4===0)box(u,y+.43,.269,.56,z,h,frames);
     }
     for(let j=0;j<floors;j++){
      let H=z+j*h/floors;
      box(x,y+.33,w,.49,H,.25,frames);
      box(x,y+.29,w,.18,H+.78*h/floors,.105,frames)
     }
    })
   }
   function insignia(x,y,z,r){
    const P=(u,v,b=0)=>p(x+u*r,y+b*r,z+v*r);
    withFinish(9,()=>{
     for(let j=0;j<48;j++){
      const t=j*tau/48,T=t+tau/48;
      tri(P(0,0),P(cos(t),sin(t)),P(cos(T),sin(T)),0x123b82);
      let a=sin(j*1.78)*.84,b=cos(j*5.21)*.67;
      if(a*a+b*b<.87)tri(P(a,b,.014),P(a+.036,b-.017,.014),P(a+.02,b+.021,.014),alloy);
      const E=t=>[x+r*(.61*cos(t)-.19*sin(t)),y+.036*r,z-r*(.78*cos(t)+.19*sin(t))];
      beam(E(t),E(T),.009*r,0xf1efe4,4)
     }
     tri(P(-1,-.72,.047),P(1.2,.86,.047),P(.15,.24,.047),0xcb322f);
     tri(P(-1.21,-.1,.047),P(.36,.12,.047),P(.93,.68,.047),0xcf2d32)
    });
    label('NASA',x,y+.061*r,z-.04*r,1.53*r,.5*r)
   }
   function porch(x,y,z,span,depth,h,c,soffit=0xc79e71){
    for(let j=0;j<5;j++)lampPool(...xy(x+(j-2)*span*.18,y+depth-.62),3.97,.57);
    withFinish(7,()=>{
     box(x,y+depth*.5,span,depth,z+h,.42,c);
     box(x,y+depth-.08,span+.06,.29,z+h-.13,.63,c);
     for(let k of [-1,1]){
      let u=x+k*(span*.5-1.21);
      box(u,y+depth-1,.27,.46,z,h,c);
      box(u,y+depth-1,.46,.65,z,.33,steel);
      beam([u,y+depth-1,z+h*.54],[u,y+depth-2.71,z+h],.17,c)
     }
    });
    withFinish(9,()=>quad(p(x-span*.5,y,z+h-.02),p(x+span*.5,y,z+h-.02),p(x+span*.5,y+depth,z+h-.02),p(x-span*.5,y+depth,z+h-.02),soffit));
    for(let j=0;j<12;j++)box(x,y+.28+j*(depth-.56)/11,span-.26,.045,z+h-.052,.033,0x6d5644);
    for(let j=0;j<5;j++)box(x+(j-2)*span*.18,y+depth-.62,.34,.34,z+h-.104,.09,light)
   }
   function roofPlant(u,v,w,d,z,n=2){
    box(u,v,w,d,z,.39,0x717175);
    for(let j=0;j<n;j++){
     let x=u+w*((j+.5)/n-.5);
     box(x,v,w/n-.5,d-1,z+.39,1.28,0x989a96,0xcccac3);
     for(let t=0;t<6;t++)box(x,v+d*.5-.42,w/n-.89,.112,z+.58+t*.147,.073,0x51575b);
     for(let k of [-1,1])circle(x,v+k*d*.23,1.12,1.12,z+1.69,.14,0x898989,0x42464c,14);
    }
   }

   // A public courtyard exhibit, with a gold thermal blanket and paired photovoltaic wings.
   function scienceExhibit(x,y,s){
    marks.push([...xy(x,y),4.13*s,3.46*s,.74,angle]);
    const q=(X,Y,Z)=>[x+X*s,y+Y*s,Z*s+.32];
    const rod=(P,Q,r,c,n=6)=>beam(q(...P),q(...Q),s*r,c,n);
    const shell=(X,Y,Z,w,d,h,c)=>box(x+X*s,y+Y*s,w*s,d*s,.32+Z*s,h*s,c);
    circle(x,y,4.6*s,4.6*s,.32,.28*s,0x878476,0xa6aba9);
    circle(x,y,2.42*s,2.42*s,.32+.28*s,.36*s,steel,0x868b87);
    for(let k of [-1,1]){
     rod([k*1.36,0,.56],[0,0,3.62],.17,steel,8);
     rod([0,0,4.45],[k*6.42,0,4.45],.156,0x7a7973,8);
     for(let i=0;i<11;i++){
      const x1=k*(1.72+i*.43),x2=x1+k*.419;
      const S=(t,h)=>p(x+t*s,y+.18*s-s*.41*h,.32+(4.45+h)*s);
      for(let j=0;j<8;j++){
       let b=(j-4)*.29;
       withFinish(13,()=>quad(S(x1,b),S(x2,b),S(x2,b+.277),S(x1,b+.277),i%3===0?0x355281:0x233963));
      }
      rod([x1,.66,3.27],[x1,-.3,5.62],.019,alloy,4)
     }
     for(let z of [-1.16,1.16])rod([k*1.72,.18-.41*z,4.45+z],[k*6.43,.18-.41*z,4.45+z],.044,alloy);
     rod([k*.8,0,5.14],[k*.97,.06,6.88],.043,alloy)
    }
    withFinish(12,()=>shell(0,0,3.19,2.19,2.1,2.5,0xd9a74c));
    for(let j of [-1,1])for(let k of [-1,1])rod([j*1.07,k*1.04,3.2],[j*1.07,k*1.04,5.76],.083,rail);
    for(let i=0;i<7;i++)shell(0,0,3.41+i*.33,2.24,2.16,.04,0xf1d28e);
    shell(0,0,5.76,1.65,1.62,.21,0xe3d9bd);
    for(let i=0;i<16;i++)shell((i-8)*.121,1.11,3.51,.035,.09,.66,steel);
    rod([0,0,5.91],[0,0,6.37],.27,alloy);
    const L=(t,r)=>p(...q(r*cos(t),r*sin(t),6.25+.41*r*r));
    for(let j=0;j<34;j++)for(let i=0;i<6;i++){
     const t=tau*j/34,T=t+tau/34,r=.205*i,R=r+.205;
     quad(L(t,r),L(t,R),L(T,R),L(T,r),0xe0dfd7)
    }
    for(let j=0;j<3;j++)rod([1.18*cos(j*tau/3),1.18*sin(j*tau/3),6.81],[0,0,7.34],.028,steel);
    shell(0,0,7.31,.25,.24,.17,rail)
   }
   function vehicleBay(u,v,n,flip=false,z=.218){
    pad(u,v,n*3.19+5,8.11,z,asphalt);
    for(let i=0;i<=n;i++){
     let x=u+3.19*(i-n*.5);
     pad(x,v,.073,6.57,z+.021,0xe9e1c7);
     if(i<n&&i%6!==3){
      let c=[0x818d98,0x444a50,0xd8d5d0,0x374d6c,0x4b5357,0x884333,0x273747][(i+Math.floor(Math.abs(u)))%7];
      motorcar(...xy(x+1.6,v-.33*cos(i)),z+.027,angle+(flip?pi:0)+(i%5===2?pi:0),c,i%9===0)
     }
    }
   }
   function timberShade(x,y,w,d,h){
    for(let k of [-1,1]){
     box(x,y+k*(d*.5-.56),w,.31,h-.33,.32,0x70422b);
     for(let j of [-1,1]){
      box(x+j*(w*.5-1),y+k*(d*.5-.56),.31,.31,.32,h-.48,0x805735);
      box(x+j*(w*.5-1),y+k*(d*.5-.56),.48,.48,.28,.48,steel);
      beam([x+j*(w*.5-1),y+k*(d*.5-.56),h-1.66],[x+j*(w*.5-2.6),y+k*(d*.5-.56),h-.21],.158,0x966143);
     }
    }
    for(let i=0;i<w/.34;i++)box(x-w*.5+i*.34,y,.132,d,h,.226,0xb58350)
   }

   // Curved paths and small low banks interrupt the perimeter at the edges of the
   // aerial photographs. Taller specimen trees stay away from the street views.
   function verges(u,v,U,V,count,h=.98,arid=false){
    const az=Math.atan2(V-v,U-u);
    for(let j=0;j<count;j++){
     let t=(j+.36*rnd())/count,r=(rnd()-.5)*11.3;
     const X=u+(U-u)*t-r*sin(az),Y=v+(V-v)*t+r*cos(az);
     const s=.58+.81*rnd();
     if(!arid||j%3===0)sprout(X,Y,s*h);
     circle(X,Y,7.42*s,4.6*s,.145,0,arid?0x9a8d63:0x737f4c,arid?0x9a8d63:0x737f4c,11);
     for(let g=0;g<6;g++)bush(X+rnd()*8-4,Y+rnd()*5-2,.86*rnd()+.45,.21,arid?1:3)
    }
   }
   function researchFlag(x,y,h){
    const w=.28*h;
    const Q=(u,v,d=0)=>p(x+w*u,y+w*(u*.19+.063*sin(9*u+v)+d),.29+h-w*(.12+u*.11+.013*sin(6*u)+v*.59));
    withFinish(7,()=>circle(x,y,.09,.09,.25,h,alloy,fog,10));
    dome(...xy(x,y),.17,.17,.15,0xaa9258,0,h+.25,8,3);
    withFinish(9,()=>{
     for(let i=0;i<32;i++)for(let j=0;j<13;j++){
      const t=i/32,T=(i+1)/32,g=j/13,G=(j+1)/13;
      quad(Q(t,g),Q(T,g),Q(T,G),Q(t,G),0x162f61)
     }
     const pt=(u,v)=>Q(u,v,.025),star=(t,r)=>pt(.51+r*.58*cos(t),.509+r*sin(t));
     for(let j=0;j<16;j++){
      let t=tau*j/16,T=t+pi/8;
      tri(pt(.51,.509),star(t,j%4===0?.34:j%2===0?.22:.095),star(T,(j+1)%4===0?.34:j%2===0?.095:.22),0xe6d7aa)
     }
     for(let j=0;j<47;j++){
      const a=j*tau/47,A=a+tau/47,c=(t,r)=>Q(.51+r*.346*cos(t),.509+r*(.22*sin(t)-.22*cos(t)),.036);
      quad(c(a,1),c(A,1),c(A,.94),c(a,.94),0xe9e2ce)
     }
    })
   }
   // These facilities illustrate the functions in the state proposals. Building
   // outlines and the educational exhibits are illustrative, not surveyed.
   function pavedCourt(u,v,w,d,z=.298){
    pad(u,v,w,d,z,0xcac3b3);
    for(let t=-w*.5+5;t<w*.5;t+=5)pad(u+t,v,.045,d,z+.006,0x988f83);
    for(let t=-d*.5+5;t<d*.5;t+=5)pad(u,v+t,w,.048,z+.008,0x988f83)
   }
   function crossing(x,y,w=9){
    for(let i=-3;i<=3;i++)pad(x+i*.91,y,.49,w-.72,.339,0xe9e6db)
   }
   function lampRow(u,v,U,V,n){
    for(let j=0;j<n;j++){
     const t=(j+.5)/n,x=u+(U-u)*t,y=v+(V-v)*t;
     fixture(x,y,4.38);lampPool(...xy(x,y-.51),5.39,.41)
    }
   }
   // A column-free teaching high bay. The roof is lofted over visible trusses,
   // with a glazed top light, a folded parapet and masonry or metal returns.
   function highBay(x,y,w,d,h,wall,frame,rise=3.4){
    const crown=u=>h+rise*(1-Math.pow(2*u/w,2));
    const v=y-d;
    box(x,y-d*.5,w,d,.18,.15,0xa19d96,0xc4c3ba);
    box(x,v,w,.54,.29,h,wall);
    for(let k of [-1,1]){
     const X=x+k*w*.5;
     box(X,y-d*.5,.51,d,.21,h,wall);
     box(X,y-d*.5,.84,d,.19,.99,0x9d9f9b);
     box(X,y-d*.5,.92,d,h-.2,.44,frame);
     for(let i=0;i<6;i++){
      const Y=y-d*(i+.5)/6;
      withFinish(14,()=>box(X,Y,.64,d/6-.68,h-3.1,2.45,clear));
      box(X,Y,.73,.125,h-3.17,2.61,frame);
      box(X,Y,.82,d/6-.62,h-3.19,.14,frame);
      box(X,Y,.8,d/6-.62,h-1.22,.097,frame)
     }
    }
    withFinish(7,()=>{
     for(let i=0;i<=4;i++){
      const Y=y-d*i/4;
      for(let k of [-1,1]){
       box(x+k*(w*.5-.32),Y,.52,.71,.22,h,frame);
       beam([x+k*(w*.5-.51),Y,h-3.57],[x+k*(w*.5-4.4),Y,h-.53],.18,frame,4)
      }
      box(x,Y,w,.35,h-1.04,.34,frame);
      for(let j=0;j<12;j++){
       const u=w*(j/12-.5),U=u+w/12;
       beam([x+u,Y,crown(u)],[x+U,Y,crown(U)],.24,frame,4);
       beam([x+u,Y,j%2===0?h-.87:crown(u)],[x+U,Y,j%2===1?h-.87:crown(U)],.113,frame,4);
       if(i===0||i===4){
        const P=(t,z)=>p(x+t,Y-.08,z);
        withFinish(i===0?17:7,()=>quad(P(u,h-.8),P(U,h-.8),P(U,crown(U)),P(u,crown(u)),i===0?0x8caebb:wall))
       }
       if(i===0){
        const P=(t,b)=>p(x+t,b,crown(t)+.12);
        withFinish(j===5||j===6?17:7,()=>quad(P(u,v-.7),P(U,v-.7),P(U,y+1.2),P(u,y+1.2),j===5||j===6?0x8095a5:0xd4d8d6));
        box(x+u,y-d*.5,.15,d+1.8,crown(u)+.09,.17,0xb2bbc0);
        beam([x+u,y+1.2,crown(u)],[x+U,y+1.2,crown(U)],.29,frame,4)
       }
      }
      if(i>0&&i<4)for(let k of [-1,1]){
       const X=x+k*.23*w;
       box(X,Y,4.24,.53,h-1.32,.28,steel);
       withFinish(11,()=>box(X,Y,4.1,.49,h-1.4,.09,0xf7d185));
       lampPool(...xy(X,Y),6.19,.49)
      }
     }
    })
   }
   // A front edge with clear windows allows the training installations behind
   // the facade to remain visible in the exterior tour.
   function viewingWindow(x,y,w,z,h,n,frame=steel){
    withFinish(17,()=>quad(p(x-w/2,y,z),p(x+w/2,y,z),p(x+w/2,y,z+h),p(x-w/2,y,z+h),0x95b4bf));
    withFinish(7,()=>{
     for(let i=0;i<=n;i++)box(x+w*(i/n-.5),y,.14,.22,z,h,frame);
     for(let t of [0,.79,1])box(x,y,w,.23,z+t*h,.12,frame)
    })
   }
   function wing(x,y,w,d,h,wall,edge,levels=2){
    box(x,y-d/2,w,d,.21,h-.21,wall);
    box(x,y-d/2,w+.41,d+.43,h,.44,edge,0xc8c6ba);
    box(x,y-d/2,w+.28,d+.28,.24,.6,fog);
    for(let j=0;j<levels;j++){
     const z=1.23+j*h/levels,H=h/levels-.85;
     for(let k of [-1,1]){
      const X=x+k*w/2;
      withFinish(14,()=>box(X,y-d/2,.28,d-5,z,H,clear));
      box(X,y-d/2,.73,d-4,z+H,.25,edge);
      for(let i=1;i<d/3;i++)box(X,y-2-i*(d-4)/(d/3),.46,.13,z,H,edge)
     }
     withFinish(14,()=>box(x,y-d,w-5,.24,z,H,clear));
     box(x,y-d,w-4,.77,z+H,.25,edge)
    }
    glassFront(x,y,w-4,.75,h-.99,Math.round(w/2.61),edge,levels);
    for(let i=1;i<w/8;i++)box(x+w*(8*i/w-.5),y+.59,.31,1.17,.39,h-.32,edge);
    roofPlant(x,y-d*.61,Math.min(w*.46,18),7.14,h+.46,3)
   }
   // Educational projection screen and stepped tables. Orbital arcs and a
   // schematic globe are drawn in geometry instead of using external images.
   function briefing(x,y,w,s,rows=3){
    const r=2.25*s,Z=3.4*s;
    box(x,y,w,.37,.29,6.38*s,black);
    withFinish(9,()=>box(x,y+.22,w-.55,.13,.61,5.71*s,0x10294a));
    const P=(u,v,t=0)=>p(x+r*u,y+.31+t,Z+r*v);
    withFinish(9,()=>{
     for(let j=0;j<54;j++){
      const t=tau*j/54,T=t+tau/54;
      tri(P(0,0),P(cos(t),sin(t)),P(cos(T),sin(T)),0x176c94);
      for(let k of [-1,1]){
       const orbit=(t,f)=>P(f*(2.51*cos(t)+.13*sin(t)),k*f*(.41*cos(t)+.51*sin(t)),.09);
       quad(orbit(t,1),orbit(T,1),orbit(T,.983),orbit(t,.983),k<0?0xd8a446:alloy)
      }
     }
     for(let i=-3;i<=3;i++){
      const a=i*.23,b=Math.sqrt(1-a*a);
      beam([x-b*r,y+.35,Z+a*r],[x+b*r,y+.35,Z+a*r],.019,0x92bdd2,4);
      for(let j=0;j<12;j++){
       const q=t=>[x+a*r*cos(t),y+.35,Z+r*sin(t)];
       beam(q(pi*(j/12-.5)),q(pi*((j+1)/12-.5)),.017,0x92bdd2,4)
      }
     }
    });
    for(let k of [-1,1])for(let i=0;i<8;i++){
     const X=x+k*(w*.5-1.14*s),b=s*(i%3+1)*.52;
     box(X-k*b*.5,y+.32,(b+.32)*s,.064,s*(4.82-i*.46),.118*s,i%3===1?trim:0x6b94af)
    }
    for(let j=0;j<rows;j++){
     let Y=y+4.2+j*2.66,z=.35+.18*j;
     box(x,Y+.12,w,2.61,.24,z-.24,steel,0x6f7983);
     for(let k of [-1,1]){
      let W=(w-3)/2,X=x+k*(W/2+1.5);
      box(X,Y,W,.88,z+.69,.11,0xb89771);
      box(X,Y-.28,W,.18,z,.7,0x4c555d);
      for(let i=0;i<Math.floor(W/2.36);i++){
       const u=X-W/2+1.18+i*2.36;
       box(u,Y,.13,.16,z+.74,.38,0x242d3a);
       box(u,Y-.06,1.09,.18,z+.97,.61,0x25394c);
       box(u,Y+.99,.14,.14,z,.49,black);
       box(u,Y+.99,.63,.61,z+.43,.11,0x384659);
       box(u,Y+1.23,.63,.14,z+.51,.55,blue)
      }
     }
    }
   }

   if(id==='langley'){
    // Warm masonry bookends, a roof on deep projecting rafters and external light shelves,
    // based on Langley's Integrated Engineering Services Building.
    const clay=0xac634b,stonework=0xcac4b3,metal=0x68777b;
    pad(0,-12,301,223,.14,0x748453);
    drive(-151,80,152,80,10);drive(-109,-62,-109,75,11);
    park(17,-106,147,32);park(122,-3,42,106);
    car(-56,82,pi*.5,0xdce1e1);car(89,77,-pi*.5,0x44606a);
    building(110,-94,77,44,3,stonework,-.17);
    building(-151,1,48,96,3,0xbeb9b0);
    building(-123,-91,68,39,3,clay);
    building(22,-156,126,32,2,stonework);
    for(let k of [-1,1]){
     grove(k*151,48,k*146,177,44,28,1.44);
     grove(k*176,-172,k*49,-192,44,21,1.57);
     grove(k*83,101,k*154,101,21,29,1.21)
    }
    building(-30,-52,97,39,2,clay);
    building(52,-45,40,63,2,stonework);
    withFinish(8,()=>{
     box(0,-17,141,34,.18,11.82,clay);
     box(-31,-14.36,48,32,.31,13.87,0xa65540);
     box(49,-17,32,34,.31,11.87,0x974c37)
    });
    pad(0,-17,142,35,12.04,0xb9b9ad);pad(-31,-14.36,48,32,14.2,0xc2c2ba);
    roofPlant(-29,-13,20,11,14.21,3);
    solarStrip(15,-16,42,7,12.6,20);
    for(let i=0;i<8;i++)box(-65+i*18,-15,1.63,26,12.05,.4,rail,0x617588);
    glassFront(7,2.74,66,.38,14.73,25,metal,3);
    withFinish(14,()=>box(6,-4.21,66,13.82,.38,14.7,clear));
    for(let i=0;i<6;i++){
     const x=-66.7+i*5.59;
     for(let z of [1.06,6.7]){
      withFinish(14,()=>box(x,x>-55?1.82:.16,3.27,.4,z,3.82,clear));
      box(x,x>-55?2.04:.5,3.64,.65,z+3.78,.27,stonework)
     }
    }
    for(let k of [-1,1]){
     const x=k<0?-31.33:44;
     withFinish(8,()=>box(x,1.84,8.09,8.37,.31,15.6,clay));
     box(x,1.84,8.61,8.93,15.9,.3,alloy);
     for(let t=0;t<5;t++)box(x,6.12,8.16,.32,.66+t*.24,.15,stonework)
    }
    insignia(-31.34,6.23,10.58,2.93);
    for(let i=0;i<18;i++)box(-23.7+i*3.55,3.06,.24,.64,.41,15,metal);
    for(let z of [5.1,10.04,13.93]){
     for(let j=0;j<4;j++)box(6.77,3.6+.4*j,66,.29,z-.044*j,.146,0xb9c2c1);
     for(let j=0;j<18;j++)beam([-23.6+j*3.51,3.03,z+.8],[-23.6+j*3.51,5,z-.16],.074,metal,4);
    }
    for(let [x,w] of [[-12,17],[24,22]]){
     for(let i=0;i<6;i++)withFinish(7,()=>box(x,4.29,w,.31,6.49+i*.44,.14,0xb4bdbb));
    }
    box(6,-4,74,19.2,15.12,.51,alloy);
    for(let j=0;j<15;j++){
     let u=-27.2+4.9*j;
     beam([u,-5,14.8],[u,9.47,15.59],.19,metal);
     beam([u,3.14,12.69],[u,8.74,15.57],.14,metal)
    }
    withFinish(9,()=>quad(p(-30.44,2.82,15.11),p(43.2,2.82,15.11),p(43.2,10.12,15.64),p(-30.44,10.12,15.64),0xba8d68));
    quad(p(-30.44,2.82,15.68),p(43.2,2.82,15.68),p(43.2,10.12,16.19),p(-30.44,10.12,16.19),0xbec5c4);
    box(6.38,10.12,73.77,.29,15.61,.59,alloy);
    box(6.38,10.3,73,.08,15.67,.065,light);
    for(let x of [1.23,8.93])doors(x,3.77,4,.36,3.6);
    porch(5,3.55,.35,23,8.8,4.59,0x515963);
    box(5,12.36,23,.33,5.05,1.26,0x41494f);
    label('ENGINEERING RESEARCH',5,12.58,5.66,17.36,.79);
    for(let u of [-23.24,-7.39,17.5,32.85])box(u,5.23,.62,.68,.31,14.9,0x889692);
    for(let z of [1.33,7.13])glassFront(58.43,.67,18.27,z,3.21,8,metal,1);
    // Forecourt crossed by a gently bending campus walk.
    pad(3,14,80,22,.31,pale);
    polyline([[5,20],[5,31],[-1,42],[-12,64],[-12,80]],7.6,0xd7cdbb,.34);
    polyline([[-107,48],[-49,39],[-24,37],[11,39],[92,55],[107,49]],4.1,pale,.326);
    polyline([[-97,26],[-77,19],[-20,19],[73,22],[109,36]],5.6,pale,.338);
    polyline([[-95,73],[55,72],[133,72]],3.9,pale,.315);
    for(let k of [-1,1]){
     for(let j=0;j<6;j++){
      let x=5+k*(14+j*7.6);
      seat(x,21,.37);fixture(x+1.92,21,1.13);
      if(j%2===0)fixture(x,23,5.4);
      shrubs(x,27,3.85,1.27,23);
      if(j>0&&(k>0||x< -37))sprout(x,27.8,.62+rnd()*.48)
     }
     for(let j=0;j<9;j++){let x=k*(48+6.2*j);sprout(x,53+rnd()*12,.85+rnd()*.72);shrubs(x,53,4.4,5.2,17)}
     for(let j=0;j<7;j++)bollard(-12.2+k*4.22+j*.16,67+j*(-3.1));
    }
    banner(-15.1,23.7,16.22,'US');researchFlag(-8.1,23.7,14.52);
    cycleCourt(37,15,6);
    for(let j=0;j<7;j++)pad(-15.55+j*1.22,79.83,.74,8.96,.35,0xf0ecda);
    withFinish(15,()=>box(-14.5,44,15.1,1.19,.31,2.29,0xeee3cd));
    box(-14.5,44,15.17,1.32,2.59,.14,black);
    label('LANGLEY',-14.44,44.68,1.89,7.02,.72,blue);
    label('RESEARCH CENTER',-14.44,44.68,1.06,8.78,.39,blue);
    shrubs(-14.5,45.94,8.41,1.2,31,.26);

    for(let k of [-1,1]){
     grove(k*96,-53,k*95,53,24,8,1.21);
     grove(k*68,-88,k*17,-87,11,4,.95)
    }

    vehicleBay(73,65,10);vehicleBay(-68,65,12,true);
    for(let [u,v,w] of [[33,50,10],[-55,48,8],[-15,60,4]]){
     shrubs(u,v,w,2.9,38,.22);
     circle(u,v,w+1,3.81,.182,0,0x645a41);
    }
    circle(20.75,57,10,10,.27,.043,pale);
    scienceExhibit(20.75,57,.8);
    for(let j=0;j<19;j++)bollard(20.75+8.7*cos(tau*j/19),57+8.7*sin(tau*j/19),.33);
    lane(20.75,57,8,37,3.25,pale,.36);
    for(let k of [-1,1]){
     pad(k*69,15,21,7,.355,pale);
     timberShade(k*69,15,18,5,4.2);
     for(let j=-2;j<=2;j++)seat(69*k+j*3,15,.36);
    }
    shrubs(4,63,4.2,1.43,18);shrubs(-32,42,7,3.43,24);

    for(let k=0;k<84;k++){
     const u=-72+k*1.72;
     for(let h of [1.21,7.36])box(u,-34.08,.21,.4,h,3.8,metal);
    }
    for(let i=0;i<5;i++){
     const u=-69+i*12.9;
     for(let j=0;j<3;j++){
      withFinish(7,()=>box(u,-60+j*2.1,11.9,2.04,11.14,.7,0x748a92));
      solarStrip(u,-60+j*2.1,11.9,1.96,11.86,11)
     }
    }

    // The west walk links the existing ashlar buildings and rear car park.
    lane(-91,-58,-90,71,3.69,pale,.27);
    drive(-109,-62,-84,-62,8);drive(-84,-62,-84,-124,8);
    lane(-84,-106,-55,-106,9,asphalt,.281);
    lane(108,44,138,44,8.1,asphalt,.273);
    lane(125,36,125,76,9.15,asphalt,.297);
    lane(54,65,54,80,6.67,asphalt,.287);
    lane(-45,65,-45,76,5.55,asphalt,.28);
    for(let j=0;j<12;j++)lampPool(...xy(-55+j*10.48,5.38),4.23,.62);
    for(let j=0;j<18;j++)lampPool(...xy(20.75+8.7*cos(tau*j/18),57+8.7*sin(tau*j/18)),2.18,.43);
    verges(19,102,74,105,9,1.3);
    verges(-105,-147,-51,-146,7,1.36);
    verges(-197,-68,-194,143,18,1.7);
    verges(164,-121,161,62,20,1.38);
    for(let j=0;j<22;j++)pad(-150+j*13.16,71.9,11.82,.22,.27,0xeee2d8);
    for(let j=0;j<5;j++){
     const x=6.6+3.53*j;
     withFinish(7,()=>{
      circle(x,70.92,.13,.13,.29,.55,black,black,12);
      circle(x,70.92,.13,.13,.96,.06,black,black,12);
     });
     withFinish(11,()=>circle(x,70.92,.118,.118,.84,.12,light,light,12));
     if(j<4)shrubs(x+1.71,69.12,1.84,.58,14,.22)
    }
    // Virginia assigns the flight and engineering work to Langley. Fold a
    // second row into the service blocks south of the engineering court.
    pad(-5,154,260,107,.132,0x788354);
    drive(103,80,103,195,9);drive(-108,80,-108,195,9);drive(-109,195,106,195,9);
    pavedCourt(-2,169,150,36);
    lane(-72,88,-72,174,4.57,pale,.314);
    polyline([[0,87],[0,100],[-72,100],[-72,171]],4.08,pale,.341);
    polyline([[24,154],[24,169],[67,169],[67,93],[0,93]],4.36,pale,.32);
    for(let k of [-1,1]){
     lane(k*104,170,k*77,170,8.86,asphalt,.311);
     park(k*88,135,22,54);
     lane(k*91,161,k*91,170,7.72,asphalt,.31);
     lampRow(k*70,110,k*70,159,4);
     for(let j=0;j<4;j++)sprout(k*61,113+j*11,.87);
     shrubs(k*63,138,2.43,23,58);
     for(let j=0;j<3;j++)seat(k*57+2.68*j,166,.31);
     grove(k*39,212,k*138,214,21,9,.93);
     building(k*75,235,81,28,2,k<0?clay:stonework,.17*k)
    }
    crossing(-72,80,10);crossing(67,80,10);
    lampRow(-64,183,53,183,7);
    highBay(-28,153,53,41,12.6,stonework,metal,4.25);
    for(let k of [-1,1]){
     let u=-28+23.2*k;
     for(let i=-1;i<=1;i++){
      box(u+i*2,153.28,1.98,.44,.34,11.16,0xd5d9d7);
      box(u+i*2,153.65,.144,.31,.34,11.16,metal);
      withFinish(14,()=>box(u+i*2,153.54,1.79,.14,6.15,2.48,clear))
     }
     for(let j=0;j<6;j++){
      let y=118+j*5.62;
      box(u,y,3.4,1.21,.34,1.19,blue,alloy);
      box(u,y+.64,3.18,.08,.62,.21,rail)
     }
     for(let j=0;j<3;j++)bollard(u+2.5*(j-1),155,.32)
    }
    withFinish(7,()=>box(-28,153.61,52.51,.79,10.63,1.65,blue));
    label('FLIGHT RESEARCH',-28,154.04,11.48,14.76,.96);
    box(-28,112.64,33,.63,.32,10,clay);
    insignia(-28,113.01,6.02,3.25);
    // Civilian sailplane exhibit, suspended by cables from the teaching bay.
    const hull=[[-10,.14,.15,5.4],[-7,.21,.19,5.13],[-3,.33,.39,4.88],[.6,.79,.75,4.63],[3,.84,.93,4.65],[5,.71,.76,4.61],[6.1,.38,.41,4.62],[6.48,.04,.047,4.62]];
    const q=(u,v,z)=>p(-28+u,145+v,z);
    const section=([v,b,h,z],t)=>q(b*cos(t),v,z+h*sin(t));
    withFinish(7,()=>{
     for(let i=0;i<hull.length-1;i++)for(let j=0;j<16;j++){
      const t=tau*j/16,T=t+tau/16;
      quad(section(hull[i],t),section(hull[i],T),section(hull[i+1],T),section(hull[i+1],t),j===8||j===15?blue:alloy)
     }
     for(let k of [-1,1]){
      const chord=(b,z)=>[q(k*b,.82-.051*b,z),q(k*b,3.14-.128*b,z+.08),q(k*b,3.14-.128*b,z-.031),q(k*b,.82-.051*b,z-.19)];
      connect(chord(0,5.02),chord(15.2,6.04),alloy);
      connect(chord(15.2,6.04),chord(16.8,6.42),0xce5535);
      quad(q(k*16.8,-.04,6.42),q(k*16.8,1,6.43),q(k*17.16,.39,7.29),q(k*17.15,-.14,7.29),0xce5535);
      quad(q(0,-10,7.33),q(0,-8,7.33),q(k*3.4,-9.21,7.57),q(k*3.4,-10,7.57),alloy);
      beam([-28+10*k,146.45,5.8],[-28+10*k,142.75,14.93],.034,steel,4)
     }
     quad(q(0,-10.13,5.3),q(0,-7.1,5.14),q(0,-8.66,7.31),q(0,-10,7.36),blue);
     beam([-28,136,7.34],[-28,132.5,16.65],.034,steel,4)
    });
    withFinish(14,()=>dome(...xy(-28,147.96),.76,2.19,1.03,clear,angle,5.07,18,5));
    for(let k of [-1,1])for(let i=0;i<5;i++){
     const u=-28+k*(2.8+3.6*i);
     box(u,155.12,.085,.085,.33,.95,steel);
     if(i)beam([u,155.12,1.23],[u-k*3.6,155.12,1.23],.041,steel,4)
    }
    // The glazed workshop and its covered link face the same exhibit apron.
    wing(28,151,49,35,10.4,clay,metal);
    glassFront(1,143,5.28,.39,5.8,4);
    box(1,141,5.36,4.1,6.19,.35,fog);
    doors(24,151.52,4);porch(24,151.6,.31,15.8,5.83,4.62,alloy);
    box(25,151.89,30,.57,7.65,2.01,clay);
    label('ENGINEERING STUDIO',25,152.21,8.64,17.7,.89);
    solarStrip(28,142,39,7,11,21);
    cycleCourt(42,162,4);
    for(let j of [0,1,4,5]){
     box(8.8+j*7,159.7,6.7,1.6,.32,.27,stonework,0x8b765b);
     shrubs(8.8+j*7,159.7,3.26,.67,12,.59)
    }


   }
   if(id==='moffett'){
    // Paired curving exoskeletons and angled photovoltaic shelves at NASA Ames.
    const pearl=0xe3e8e6,shadow=0x535f69;
    pad(6,-21,371,226,.144,0x928b61);
    drive(-186,73,190,73,11);drive(-159,-152,-159,72,10);drive(150,-132,150,70,10);
    park(-12,-119,180,24);
    car(-54,75,pi*.5,0x233845);car(-91,70,-pi*.5,0xe1e2de);
    vehicleBay(-106,57,12);vehicleBay(112,57,9,true);
    for(let k of [-1,1]){
     grove(k*180,-110,k*175,60,49,12,1.21);
     grove(k*149,97,k*65,101,29,12,1.02);
     building(k*119,-73,49,47,3,pearl);
     building(k*152,-171,122,42,3,pearl);
    }
    function bow(x,y,offset,sign){
     const f=(u,v,z)=>[x+u+offset*v,y+v+sign*(.00371*u*u),z],q=(u,v,z)=>p(...f(u,v,z));
     const rib=(u,v,z,U,V,Z,w,c=pearl)=>beam(f(u,v,z),f(U,V,Z),w,c,5);
     for(let j=0;j<38;j++){
      let u=(j-19)*3.71,U=u+3.71;
      for(let k of [-1,1]){
       withFinish(14,()=>quad(q(u,k*12,.32),q(u,k*12,11.24),q(U,k*12,11.24),q(U,k*12,.32),clear));
       rib(u,k*12,.32,u,k*12,11.58,.13,shadow);
       for(let h of [1.01,4.97,9.31,11.24]){
        rib(u,k*12.23,h,U,k*12.23,h,.22,pearl);
        rib(u,k*13.09,h+.18,U,k*13.09,h+.18,.087,pearl);
        quad(q(u,k*12,h),q(u,k*13.1,h),q(U,k*13.1,h),q(U,k*12,h),pearl)
       }
       if(j%2===0){
        let a=u,b=u+3.71;
        rib(a,k*15,.24,b,k*13.68,6.17,.31);
        rib(b,k*13.68,6.17,a+7.42,k*15.82,13.77,.31);
        rib(a+7.42,k*15,.24,b,k*13.68,6.17,.31);
        rib(b,k*13.68,6.17,a,k*15.82,13.77,.31);
        rib(a,k*15,.24,a,k*15.82,13.77,.26);
        rib(a,k*12.41,10.3,a,k*17,13.64,.13);
        rib(a,k*12.41,11.7,a,k*17,13.64,.14);
        for(let h of [3.67,6.17,10.3])rib(a,k*12.17,h,a,k*15.41,h,.135)
       }
       rib(u,k*15.93,13.41,U,k*15.93,13.41,.28);
       rib(u,k*14.37,6.16,U,k*14.37,6.16,.24);
       for(let l=0;l<5;l++)rib(u,k*12.57,8.14+l*.2,U,k*12.57,8.14+l*.2,.058,0xc5cdc9);
       withFinish(13,()=>quad(q(u,k*12.2,12.39),q(u,k*17.28,13.87),q(U,k*17.28,13.87),q(U,k*12.2,12.39),0x31516a));
       for(let i=0;i<4;i++)rib(u+i*.9275,k*12.2,12.42,u+i*.9275,k*17.28,13.89,.04,alloy)
      }
      quad(q(u,-12,11.1),q(u,12,11.1),q(U,12,11.1),q(U,-12,11.1),pearl);
      quad(q(u,-13,12.28),q(u,13,12.28),q(U,13,12.28),q(U,-13,12.28),0xe3e1d9);
      for(let k of [-1,1])quad(q(u,k*12,10.84),q(u,k*12,12.34),q(U,k*12,12.34),q(U,k*12,10.84),alloy);
     }
     for(let k of [-1,1]){
      let x=k*70.49;
      withFinish(14,()=>quad(q(x,-12,.31),q(x,12,.31),q(x,12,12.31),q(x,-12,12.31),clear));
      for(let y=-12;y<=12;y+=2.4)rib(x,y,.32,x,y,12.47,.18);
      for(let z of [5.19,11.88])rib(x,-12,z,x,12,z,.47)
     }
     for(let j=-2;j<=2;j++){
      roofPlant(x+26*j,y+sign*(.00371*(26*j)**2)-3,13,6.21,12.31);
      solarStrip(x+26*j,y+sign*(.00371*(26*j)**2)+4,21,5,13.12,14)
     }
    }
    bow(0,-13,0,1);bow(0,-79,.12,-.53);
    // A transparent link above the garden and shaded entry court.
    withFinish(14,()=>box(32,-44,13,51,4.76,5.87,clear));
    for(let z of [4.73,10.63])box(32,-44,14.62,51.06,z,.45,pearl);
    for(let y=-66;y< -21;y+=4.5)for(let k of [-1,1])box(32+k*6.77,y,.28,.28,4.88,5.9,pearl);
    glassFront(0,4.74,23,.33,8.22,12,shadow,2);box(0,.14,22.97,8.68,.36,8.05,clear);
    withFinish(7,()=>box(0,4.93,24,1.04,8.41,1.45,blue));
    doors(0,5.24,6,.36,3.62);porch(0,4.89,.36,20,8,5.07,pearl,0x8f6e4f);
    label('APPLIED RESEARCH',0,5.54,9.14,17.4,.88);
    pad(0,14,33,22,.312,pale);pad(0,47,6.45,56,.32,pale);
    polyline([[-144,28],[-81,33],[-35,24],[0,18],[49,30],[87,31],[158,20]],4.91,pale,.328);
    polyline([[-84,69],[-59,44],[-18,43],[0,36],[19,39],[50,46],[83,70]],4.58,pale,.332);
    for(let k of [-1,1]){
     for(let j=0;j<8;j++){
      let x=k*(13+j*7.81),y=11+.00371*x*x;
      shrubs(x,y,4.87,3.38,36,.21,true);
      if(j>1&&j%2===0)sprout(x,y,.89+rnd()*.41);
      fixture(x,y+5.4,1.23);
      shrubs(x,29+.42*j,5,2.6,31,.24,true);
      if(j>3)sprout(x,54+rnd()*6,.94+rnd()*.41)
     }
     for(let j=0;j<10;j++)bollard(k*3.57,25+j*4.25);
     grove(k*86,-45,k*83,27,11,7,.84);
     grove(k*12,-53,k*28,-45,9,9,.78);
     shrubs(k*49,-37,18,13,77);
     lane(87*k,-105,87*k,37,6,pale,.271)
    }
    cycleCourt(-39,36,6);
    banner(-17,20,16.4,'US');researchFlag(-10.4,19,14);
    box(-9.89,34.6,10.99,.76,.23,2.38,0xe1dfca);
    insignia(-13.81,35.03,1.52,.92);
    label('AMES',-8.51,35.03,1.86,4.12,.82,blue);
    label('RESEARCH CENTER',-8.51,35.03,.94,6.31,.38,blue);
    shrubs(-9.67,35.7,6.5,.82,15,.26,true);

    // The landmark barrel roof lies southeast near the airfield. Its position follows
    // the Hangar One footprint in the aerial mosaic instead of the illustrative wings.
    {
     const a=-20*deg;
     const Q=(u,v,z)=>axis(441,222,u,v,a,z),H=(u,v,z)=>axis(0,0,...Q(u,v).slice(0,2),-north*deg,z);
     const roof=(t,v,k=1)=>H(k*49.7*cos(t),v,9+52.54*k*sin(t));
     for(let j=0;j<70;j++){
      let t=j*pi/70,T=t+pi/70;
      for(let i=0;i<26;i++){
       let y=(i-13)*10.2,Y=y+10.2;
       withFinish(7,()=>quad(roof(t,y),roof(t,Y),roof(T,Y),roof(T,y),i%3===2?rail:0xabb3b7));
      }
      // Long corrugated strips and the rounded sliding seams at both ends.
      if(j===2||j===5||j===65||j===68){
       for(let i=0;i<66;i++){
        const v=-132.6+4.02*i;
        withFinish(9,()=>quad(roof(t,v,1.005),roof(t,v+3.8,1.005),roof(T,v+3.8,1.005),roof(T,v,1.005),0x4e5966));
       }
      }
      if(j%6===0)quad(roof(t,-132.6,1.009),roof(t,132.6,1.009),roof(t+.0065,132.6,1.009),roof(t+.0065,-132.6,1.009),0x8a9094);
      for(let k of [-1,1]){
       const end=(u,g)=>H(49.7*cos(u)*cos(g),k*(132.6+38.83*cos(u>pi*.5?pi-u:u)*sin(g)),9+52.54*sin(u));
       for(let i=0;i<10;i++){
        let g=i*pi/20,G=g+pi/20;
        quad(end(t,g),end(t,G),end(T,G),end(T,g),i%3===0?0x9b9fa1:0xb9bdc2);
       }
      }
     }
     for(let k of [-1,1]){
      quad(H(k*49.7,-132.6,0),H(k*49.7,132.6,0),H(k*49.7,132.6,9),H(k*49.7,-132.6,9),0x56636d);
      for(let i=0;i<49;i++){
       const y=-132.6+i*5.4;
       quad(H(k*50.04,y,.29),H(k*50.04,y+4.91,.29),H(k*50.04,y+4.91,6.74),H(k*50.04,y,6.74),0x899093);
      }
      for(let j=0;j<14;j++){
       const t=(j+.5)*.102;
       for(let i=0;i<12;i++){
        const g=i*pi/24,G=g+pi/24;
        const C=(t,g)=>H(49.97*cos(t)*cos(g),k*(132.6+39.14*Math.abs(cos(t))*sin(g)),9+52.87*sin(t));
        for(let T of [t,pi-t])quad(C(T,g),C(T,G),C(T+.0078,G),C(T+.0078,g),0x838d94)
       }
      }
      for(let i=0;i<26;i++){
       let t=i*pi/26,T=t+pi/26;
       const P=(u,z)=>H(49.7*cos(u),k*(132.6+38.83*sin(u)),z);
       quad(P(t,0),P(T,0),P(T,9),P(t,9),0x78838d)
      }
     }
    }

    // Low service and laboratory sheds continue toward the hangar apron.
    for(let [x,y,w,d] of [[297,66,102,54],[222,143,62,35],[305,140,62,74],[145,165,59,29],[181,-74,63,45]]){
     building(x,y,w,d,2,0xbbb7ad,-.31,0xd2cfc1);
     grove(x-w*.4,y+d*.54+2,x+w*.44,y+d*.41+7,11,7,.71)
    }
    for(let j=0;j<5;j++)seat(15+j*2.61,33,.31);
    shrubs(4,47,3,4,37,.31,true);
    shrubs(29,36,5,2.82,19,.31,true);
    polyline([[1,63],[15,43],[23,31]],3.17,pale,.361);

    for(let k of [-1,1]){
     verges(k*48,104,k*136,93,10,1.07,true);
     verges(k*174,-29,k*170,109,11,1.11);
     lane(k*84,-119,k*150,-119,9.86,asphalt,.291);
     lane(k*139,57,k*149,57,6.39,asphalt,.28);
     for(let j=0;j<9;j++)lampPool(...xy(k*3.57,25+j*4.25),1.82,.55);
     for(let j=0;j<6;j++)lampPool(...xy(k*(14+8.2*j),4+j*1.68),4.34,.58)
    }
    grove(90,207,191,266,24,16,.92);
    grove(-124,299,241,287,83,49,1.21);
    grove(250,265,343,416,58,39,1.29);
    grove(185,-125,334,-68,44,21,1.04);
    drive(188,74,304,25,9.16);
    drive(195,220,347,162,9.52);
    polyline([[-80,-41],[-65,-39],[-26,-43],[7,-50],[43,-47],[89,-48]],4.7,pale,.29);
    for(let j=0;j<7;j++)seat(-33+j*6,-47,.31);
    for(let j=0;j<6;j++)bush(11.5+j*2,32.15,.68,.27,2);
    pad(20.2,33.41,15.75,1.7,.29,0xd1c5af);
    // California describes two Moffett locations. Give mission operations a
    // separate court from applied research, with a shaded cross-campus walk.
    pad(-5,177,272,166,.131,0x9c945e);
    drive(-137,73,-137,246,9);drive(-137,245,139,245,9);drive(139,245,195,220,9);
    drive(110,73,110,245,9);
    crossing(0,73,11);crossing(-69,245);
    polyline([[0,80],[0,107],[-69,107],[-69,201],[69,201],[69,106],[0,106]],5.08,pale,.31);
    polyline([[-69,201],[-68,232],[31,232],[68,218],[68,201]],4.08,pale,.315);
    pavedCourt(0,198,118,31);
    lane(-68,245,-68,231,4.2,pale,.336);
    lampRow(-63,123,-63,199,5);lampRow(63,123,63,198,5);
    lampRow(-55,211,55,211,7);
    park(-104,160,48,96);park(88,151,24,76);
    for(let y of [126,175])for(let k of [-1,1])lane(k<0?-134:108,y,k<0?-126:97,y,8.44,asphalt,.28);
    for(let k of [-1,1]){
     for(let j=0;j<6;j++)sprout(k*74,122+j*12,.86);
     grove(k*14,124,k*55,127,16,6,.86);
     vehicleBay(k*92,224,6,false,.28);
     lane(k*92,228,k*92,245,7.1,asphalt,.31);
     wing(k*37,180,42,42,11.4,0xcec9b9,pearl);
     solarStrip(k*37,170,33,8.11,12,18);
     doors(k*35,180.61,4);porch(k*35,180.87,.38,15,6.71,4.4,shadow);
     for(let i=-2;i<=2;i++){
      let x=k*(37+i*7);
      if(i===0)continue;
      beam([x-2.88,181.6,1.13],[x+2.84,181.6,11.47],.23,pearl,4);
      beam([x-2.88,181.56,11.48],[x+2.84,181.56,1.13],.21,pearl,4);
      if(i!==0&&i!==-1)shrubs(x,189,3.25,1.24,13,.31,true)
     }
     for(let j=0;j<3;j++){
      seat(k*(31+j*4),194,.31);
      bollard(k*(27+j*7),205,.3)
     }
     for(let y of [129,149,169])timberShade(k*69,y,6.4,11.4,4.34)
    }
    // Observation gallery, stepped teaching consoles and Earth projection.
    box(0,154.1,32.4,32,.19,10.74,0xbec6c6);
    box(0,178.1,32,17,.18,.17,steel,0x6a7177);
    for(let k of [-1,1]){
     box(k*15.76,178,.51,17,.27,10.72,shadow);
     box(k*15.1,184,1.94,6,.31,10.53,shadow);
     viewingWindow(k*15.96,182.98,1.7,.38,8.2,2);
     for(let j=0;j<5;j++){
      box(k*14.62,172.86+j*2.25,.41,.19,.38,8.6,trim);
      box(k*(3.1+j*2.6),178,.084,15,8.41,.11,light)
     }
    }
    briefing(0,170.35,27.67,1.12,4);
    viewingWindow(0,186.48,29.33,.37,8.03,6,pearl);
    box(0,164,33,52,8.54,2.6,shadow,pearl);
    withFinish(7,()=>box(0,188.44,33.31,3.84,8.46,2.25,blue));
    label('MISSION OPERATIONS',0,190.45,9.54,18.94,1.08);
    roofPlant(0,147,18.5,9,11.21,3);
    for(let i=-5;i<=5;i++){
     box(2.92*i,184.21,.18,15.6,11.22,.48,pearl);
     beam([2.92*i,189.24,10.89],[2.92*i,191.99,11.6],.142,pearl,4)
    }
    // Ring-shaped sunshade and an orbital sculpture on a tiered plinth.
    const C=(t,r,z)=>p(r*cos(t),218+r*sin(t),z);
    circle(0,218,14,14,.32,.08,pale);
    circle(0,218,5.28,5.28,.41,.42,shadow,pearl);
    circle(0,218,3.67,3.67,.83,.35,shadow,0x8a908d);
    for(let j=0;j<44;j++){
     const t=tau*j/44,T=tau*(j+1)/44;
     if(j>25&&j<40)continue;
     quad(C(t,9,4.39),C(T,9,4.39),C(T,12.5,4.39),C(t,12.5,4.39),pearl);
     for(let r of [9,12.5])quad(C(t,r,4.1),C(T,r,4.1),C(T,r,4.4),C(t,r,4.4),shadow);
     if(j%4===0)circle(10.4*cos(t),218+10.4*sin(t),.14,.14,.42,3.98,shadow,shadow,8)
    }
    withFinish(7,()=>{
     for(let j=0;j<42;j++){
      const t=tau*j/42,T=t+tau/42;
      for(let k of [-1,1]){
       const orbit=a=>[4.18*cos(a),218+2.87*sin(a),4.19+k*3.17*sin(a)];
       beam(orbit(t),orbit(T),.121,k<0?trim:pearl,6)
      }
     }
    });
    for(let k of [-1,1]){
     circle(k*37,218,11,4,.222,.02,0x826346);
     shrubs(k*37,218,10,3.69,65,.28,true);
     for(let j=0;j<3;j++)sprout(k*(30+j*6),218,.87)
    }
    // Tie the outlying laboratory sheds and the hangar's apron to the campus.
    drive(342,164,389,144,9.52);
    drive(343,162,380,252,9.52);
    pad(-223,24,117,245,.13,0x949572);
    for(let k of [-1,1]){
     building(-230,k*62,68,98,2,0xb9b9af,-.026);
     lane(-228,k*6,-159,k*6,9,asphalt,.251);
     grove(-184,k*29,-184,k*122,18,8,.93)
    }


   }
   if(id==='wallops'){
    // The Eastern Shore learning campus takes cues from the Wallops Visitor Center:
    // low concrete galleries, a pine-lined arrival and a public Earth science theater.
    const cream=0xe9dfc3,navy=0x123875;
    pad(0,-7,268,214,.16,0x82865a);
    drive(-140,81,141,81,10);drive(-121,-133,-121,74,10);
    park(112,10,40,122);park(-73,-85,74,42);
    vehicleBay(81,65,16);vehicleBay(-81,65,16,true);vehicleBay(-73,-68,6);
    building(37,-86,84,45,2,cream);
    building(-104,-162,62,43,3,cream);
    for(let [x,y,w,d] of [[-8,-162,87,36],[116,-168,85,41],[133,-88,61,23],[-172,19,41,79]])building(x,y,w,d,2,0xb6afa0);
    grove(-127,-131,-143,111,64,16,1.62);grove(149,-58,144,46,24,9,1.13);
    grove(-97,115,-175,153,47,39,1.2);grove(84,-120,-98,-124,37,26,1.38);
    withFinish(15,()=>{
     box(-8,-21,124,41,.21,13.44,0xc2b8a2);
     box(-42,-11.43,35,28,.33,15.3,cream);
     box(37,-21.5,47,49,.21,15.61,0xdfd5bf)
    });
    for(let x of [-66,-61,-32,-26,16,40,46,53])box(x,2.29,.79,3.54,.3,14.17,0xc0b39b);
    for(let i=0;i<70;i++){
     let x=-69+i*1.86;
     if(x< -25||x>39)box(x,x< -60?-.51:x< -25?2.61:3.08,.066,.086,.42,13.17,0x948c80)
    }
    glassFront(-4,3.46,39.7,.36,12.38,19,steel,3);
    withFinish(14,()=>box(-4,1.32,39.71,4.49,.32,12.45,clear));
    box(-3,1.86,45.88,10.7,12.5,1.23,navy);
    for(let i=0;i<3;i++)box(-3,7.25,45.9,.21,12.57+i*.34,.047,0xbad4e5);
    for(let h of [1.19,6.99])glassFront(-42.2,2.73,29,h,3.16,14,0x49617a,1);
    withFinish(9,()=>{
     box(29,3.29,22,.48,.37,15.86,navy);
     box(-43,2.67,31,.61,10.76,2.12,navy)
    });
    insignia(29,3.65,10.67,3.34);
    label('WALLOPS',29,3.68,5.6,14.33,1.58);
    label('FLIGHT FACILITY',29,3.68,3.64,15.46,.82);
    for(let j=0;j<7;j++)box(-55+j*4,3.07,.13,.18,10.97,1.54,0xc7d3db);
    for(let j=0;j<4;j++)box(-43,3.11,27,.14,11.16+j*.43,.071,0x899fb1);
    doors(-3.4,4.09,6,.39,3.89);
    porch(-3.4,4.37,.34,23.2,10.66,5.24,0xd3d1c3);
    box(-3.4,15.09,23.23,.41,5.56,1.25,navy);
    label('LEARNING CENTER',-3.4,15.41,6.17,16.13,.84);
    for(let i=0;i<5;i++){
     const x=-60+i*25;
     roofPlant(x,-17,15.8,8.23,i===0||i===1?15.72:i>3?15.88:13.68,3)
    }
    // A circular dark-sky theater with radial panel joints and a glazed ambulatory.
    const X=-75,Y=-5,R=22;
    circle(X,Y,24,24,.28,6.87,clear);
    circle(X,Y,24.66,24.66,7.15,.88,cream);
    const Q=(t,u)=>[X+R*cos(t)*cos(u),Y+R*sin(t)*cos(u),8.03+18.1*sin(u)];
    for(let j=0;j<44;j++){
     let t=j*tau/44,T=t+tau/44;
     beam([X+24*cos(t),Y+24*sin(t),.38],[X+24*cos(t),Y+24*sin(t),7.21],.21,alloy);
     for(let i=0;i<16;i++){
      let u=i*pi/32,U=u+pi/32;
      withFinish(7,()=>quad(p(...Q(t,u)),p(...Q(T,u)),p(...Q(T,U)),p(...Q(t,U)),0xdbdcd6));
      if(j%2===0)beam(Q(t,u),Q(t,U),.092,0xb8bab6,4);
     }

    }
    circle(X,Y,31,31,.254,0,pale);
    // Open court, public exhibit and a cast-concrete site marker.
    pad(-2.5,15.4,109,24,.298,pale);
    polyline([[-3.5,24],[-3.5,43],[2.9,61],[2.9,79]],8,pale,.339);
    polyline([[-101,43],[-83,34],[-54,23],[38,22],[101,31]],5.8,pale,.322);
    polyline([[-98,22],[-77,39],[-40,51],[-2,45],[52,42],[97,51]],4.1,pale,.359);
    circle(-29,34,11.8,11.8,.28,.04,pale);
    scienceExhibit(-29,34,1.16);
    for(let i=0;i<18;i++)bollard(-29+10.1*cos(tau*i/18),34+10.1*sin(tau*i/18),.325);
    for(let k of [-1,1]){
     if(k<0)banner(-16.15,18.1,17,'US');else researchFlag(4.95,18.1,15);
     for(let i=0;i<8;i++){
      const x=k*(26+8*i),y=54+rnd()*3;
      shrubs(x,y,4.43,3.4,23,.19);
      if(i>2)sprout(x,y,.96+.55*rnd());
      fixture(x,51,4.24)
     }
     for(let j=0;j<6;j++){
      const x=k*(18+j*7.16);
      if(j>2)sprout(x,13,.63+rnd()*.69);
      shrubs(x,13,4.2,1.8,23,.315);seat(x,18.8,.331);
      bollard(x,19.7,.34)
     }
     for(let j=0;j<5;j++)sprout(k*41+rnd()*4,30+j*3.81,1.09);
    }
    withFinish(15,()=>box(31.7,40,11.86,.91,.22,2.59,0xd2c9b6));
    box(31.7,40,12.18,1.14,2.81,.26,cream);
    label('WALLOPS',31.7,40.51,2.03,8.13,.71,blue);
    label('LEARNING CAMPUS',31.7,40.51,1.14,9.54,.53,black);
    shrubs(31.7,41.3,8,.95,27,.31);
    for(let i=0;i<9;i++)pad(-1.92+i*1.12,81,.65,8.27,.331,0xe8e8d8);
    cycleCourt(57,37,6);
    car(-48,83,1.57,0xc5c8d2);car(47,78,-1.57,0x24415c,true);

    shrubs(-10.3,53,4.72,3.1,43);shrubs(12,51,5.68,4.3,36);
    for(let k of [-1,1])for(let j=0;j<9;j++){
     const x=k*(39+j*6);
     for(let t=0;t<9;t++)bush(x-3+rnd()*6,30+5*rnd(),.31+rnd()*.67,.2,0)
    }

    lane(-120,-65,-35,-65,7.74,asphalt,.272);
    lane(113,52,113,79,8.4,asphalt,.276);
    for(let k of [-1,1]){
     lane(k*68,65,k*68,81,7.04,asphalt,.28);
     verges(k*17,106,k*124,112,11,1.41);
     if(k<0)verges(-193,-121,-207,42,13,1.43);
     for(let j=0;j<8;j++){
      const x=k*(8.23+j*7.3);
      lampPool(...xy(x,5.63),4.13,.63);
      if(j<4){bollard(k*5.97,52.23+j*5.17);lampPool(...xy(k*5.97,52.23+j*5.17),2.1,.6)}
     }
    }
    grove(-168,-201,145,-223,80,53,1.74);
    for(let j=0;j<12;j++){
      let t=j*pi/12+pi*.29;
      if(j!==6&&j!==7&&j!==8)shrubs(-75+34*cos(t),-5+34*sin(t),3.87,3.17,17,.32)
    }
    shrubs(-13,45,4.3,2.87,36);
    shrubs(12.3,48,4.3,2.87,36);
    // The Virginia satellite campus adds field learning with MARS. Show the
    // academic side in a payload gallery, mission classroom and field terrace.
    pad(209,-17,141,191,.139,0x889360);
    drive(141,81,270,81,10);drive(270,81,270,-127,9);drive(270,-127,165,-127,9);
    pavedCourt(210,42,109,34);
    polyline([[84,57],[96,57],[105,59],[131,59],[157,49],[211,49],[211,74]],4.7,pale,.312);
    crossing(211,81,10);crossing(145,81,10);
    lampRow(157,56,192,56,3);lampRow(225,56,254,56,3);
    park(212,-80,82,58);lane(249,-85,267,-85,8.55,asphalt,.29);
    lane(224,-39,267,-39,9,asphalt,.298);
    for(let i=0;i<4;i++){
     let x=168+i*20;
     sprout(x,-41,.91);sprout(x-7,67,.83);
     if(i!==2)seat(x-4,52,.32);shrubs(x-2,65,5.6,2.48,24);
    }
    highBay(188,26,45,55,12.76,cream,navy,1.7);
    for(let k of [-1,1]){
     box(188+20.38*k,26.56,4.25,.88,.31,11.79,cream);
     for(let i=0;i<5;i++){
      let u=188+k*(18.5+i*.77);
      box(u,27.19,.21,.29,.34,11.36,0x9eabac)
     }
     viewingWindow(188+12.82*k,25.8,10.36,.34,9.1,3,alloy);
     for(let i=0;i<5;i++)bollard(188+k*(8.6+i*2.69),29.18,.31);
     for(let i=0;i<4;i++){
      const X=188+k*16,Y=-19+9*i;
      box(X,Y,5.4,2.7,.35,.27,fog);
      box(X,Y,4.9,2.4,.62,1.56,steel,rail);
      for(let j=0;j<4;j++)box(X-1.8+j*1.22,Y+1.27,.76,.16,1.2,.58,alloy);
      box(X,Y,4.19,1.96,2.18,.16,cream)
     }
     // A rack of protective transport cases on a low wheeled trolley.
     const X=188+k*9;
     for(let j of [-1,1])for(let i of [-1,1])box(X+j*1.57,16+i*.74,.44,.36,.36,.39,black);
     box(X,16,4.27,2.22,.74,.26,steel);
     for(let j of [-1,1]){
      box(X+j,16,1.84,1.73,1,1.64,k<0?navy:alloy);
      for(let i of [-1,1])box(X+j+.81*i,16,.09,1.8,1,1.72,rail);
      box(X+j,16.87,.68,.11,1.75,.18,black)
     }
    }
    withFinish(7,()=>box(188,26.58,37,1.61,9.48,2.14,navy));
    label('PAYLOAD LAB',188,27.45,10.56,13.26,1.06);
    box(188,-28,29,.68,.33,11,0x676c77);
    insignia(188,-27.58,6,4.4);
    scienceExhibit(188,14,1.01);
    for(let i=0;i<9;i++)pad(188,8+i*2.57,14.14,.072,.349,0xe5cb74);
    // A glazed mission-planning and post-flight review room facing the apron.
    box(234,-8,46,42,.23,9,cream);
    box(234,20.27,46,15.3,.22,.17,0x8d979b);
    box(234,0,47,58,8.83,.61,rail,0xc9c5bc);
    for(let X of [211.19,241.33,256.68])box(X,20,.57,16,.34,8.6,cream);
    briefing(226,13.28,25,.97,3);
    viewingWindow(226,27.82,30,.39,7.37,6,navy);
    glassFront(248.95,27.91,14.51,.3,7.54,6,navy,2);
    doors(249,28.46,4);porch(249,28.94,.35,15.67,4.69,4.53,navy);
    withFinish(7,()=>box(226,28.14,31,.89,7.55,1.72,navy));
    label('MISSION STUDIES',226,28.62,8.46,14.28,.93);
    roofPlant(228,-16,16,8,9.5,3);
    solarStrip(229,-5,28,7,10.14,13);
    // Open-air class terrace and a sheltered meeting point above the field.
    box(244,17,22,18,9.48,.24,0xb38c67);
    for(let j=0;j<18;j++)pad(244,8.36+j,22,.067,9.73,0x795c48);
    box(251,3.6,9.2,8,9.47,3.14,cream);
    box(251,3.6,10,9,12.59,.52,navy,rail);doors(251,7.72,2,9.73,2.37);
    for(let k of [-1,1]){
     for(let j=0;j<8;j++)box(244+k*10.91,8.19+j*2.53,.12,.12,9.72,1.27,alloy);
     for(let h of [10.25,10.99])box(244+k*10.91,17,.13,18,h,.12,alloy);
     for(let j=0;j<3;j++)seat(244+k*5.06,13+j*3.43,9.74,5.3);
    }
    for(let j=0;j<=10;j++)box(233.1+2.18*j,25.99,.14,.14,9.72,1.27,alloy);
    for(let h of [10.25,10.99])box(244,25.99,22,.13,h,.12,alloy);
    cycleCourt(247,45,4);
    // Keep the open grass block from the aerial in front of the classroom.
    pad(147,147,191,111,.138,0x859453);
    polyline([[145,86],[145,113],[133,132],[133,164],[163,183],[211,183],[225,163],[225,122],[211,104],[211,86]],3.76,pale,.281);
    lane(145,112,211,104,3.3,pale,.285);
    pavedCourt(183,105,26,14);
    timberShade(183,105,22,9.3,4.19);
    for(let j=0;j<6;j++)seat(175.5+3*j,105,.32);
    for(let j=0;j<6;j++){
     sprout(126+2*sin(j),118+j*11,.92);
     sprout(233,112+j*11,.83)
    }
    lampRow(150,110,207,104,4);
    grove(-102,174,49,205,48,11,1.16);
    verges(279,-111,284,63,18,1.22);
    for(let j=0;j<6;j++){
     let y=-25.5+j*6.23;
     for(let z of [.94,5.12]){
      withFinish(14,()=>box(257,y,.31,5.64,z,2.71,clear));
      box(257.31,y,.78,5.83,z+2.72,.18,alloy)
     }
     box(257.37,y-2.94,.99,.29,.37,8.44,cream);
     if(j%2===0)shrubs(260,y,1.73,3.1,23)
    }
    // A tabletop model of an uncrewed ocean observation float.
    circle(216,36,3.47,3.47,.31,.39,0x6e757b,cream);
    circle(216,36,2.17,2.17,.7,.4,navy,alloy);
    circle(216,36,.75,.75,1.1,1.26,0xdb7625,trim);
    circle(216,36,.94,.94,2.36,.38,trim,0xed9026);
    circle(216,36,.34,.34,2.74,.37,steel,cream);
    dome(...xy(216,36),.34,.34,.3,alloy,angle,3.11,16,5);
    for(let k of [-1,1]){
     beam([216+.68*k,36,2.24],[216+1.57*k,36,1.26],.091,rail);
     beam([216+.64*k,36,2.47],[216+.64*k,36,3.86],.037,steel)
    }


   }
   if(id==='falcon'){
    // Falcon Hill's innovation offices: graphite metal panels, vertical windows,
    // exposed red steel, and the network motif from the USTAR research park.
    const red=0xc63b2f,iron=0x343a3f,gray=0x696d70,tan=0xb59c75;
    pad(0,-24,326,254,.18,0xb3a279);
    drive(-159,84,159,84,13);
    drive(-108,-161,-108,79,11);drive(105,-156,105,77,11);
    park(0,-81,182,44);
    building(-43,-138,112,42,3,gray);
    building(54,-138,68,46,3,0x837d75);
    building(151,-65,55,114,4,0x7f8082,-.01);
    building(-158,-43,62,106,3,0x6e767b);
    for(let x of [-43,54]){
     for(let f=0;f<3;f++)box(x,-113.1,x<0?98:63,.98,2.33+4.2*f,.4,red);
     for(let k of [-1,1])box(x+k*18,-113.05,1.41,8.7,.32,15.9,0x414748);
    }
    for(let k of [-1,1]){
     grove(k*198,-96,k*191,121,38,13,.88);
     grove(k*51,114,k*180,110,22,12,1.13);
     vehicleBay(k*75,58,14,true);
     vehicleBay(k*72,43,13);
    }
    car(21,87,pi*.5,0x374653);car(-51,81,-pi*.5,0xe8e5db);
    withFinish(7,()=>{
     box(-6,-25,124,47,.2,11.8,gray);
     box(-28,-14,77,27,.31,12.44,iron);
     box(35,-13,46,29,.29,15.3,0x65676a);
     box(-5,-2.41,28,11.76,.29,14.51,0xb2b5b4);
     box(-40,-31,46,35,.42,16.12,0x939591)
    });
    for(let [x,y,w,d,z] of [[-5,-27,116,45,12.06],[-40,-31,45,34,16.57],[35,-13,45,28,15.6],[-5,-2.3,28,11.8,14.82]]){
     pad(x,y,w,d,z+.05,0xbcbcb5);
     for(let k of [-1,1]){
      box(x+k*w*.5,y,.33,d,z,.29,fog);
      box(x,y+k*d*.5,w,.33,z,.29,fog)
     }
    }
    roofPlant(-37,-36,31,12,16.68,5);roofPlant(44,-21,15,9,15.66,2);
    solarStrip(7,-36,39,8,12.73,16);solarStrip(7,-25,39,8,12.73,16);
    // Projecting graphite window reveals and two-storey entrance glazing.
    withFinish(7,()=>{
     for(let i=0;i<17;i++){
      const x=-64.47+i*2.64;
      box(x,-.31,.054,.39,.42,12.21,0x211f24);
      if(i%4===2)continue;
      box(x+1.24,.17,1.63,1.46,.42,10.97,0xb0b1ae);
      withFinish(14,()=>box(x+1.24,.92,1.42,.29,.68,10.49,clear));
      box(x+1.24,1.11,1.48,.24,5.29,.84,0x3d4147)
     }
     for(let j=0;j<8;j++)box(35,1.56,46,.14,.52+j*1.97,.041,iron);
     for(let j=0;j<23;j++)box(13+2*j,1.57,.029,.12,.34,15.19,iron);
     for(let z of [5.84,11.8]){
      box(-32,2.47,79.32,.54,z,.53,red);
      for(let j=0;j<18;j++)box(-67+j*4.19,.99,.29,3.46,z+.11,.31,red)
     }
     box(34.9,1.82,47,1.06,15.36,.31,alloy)
    });
    glassFront(-4,3.53,25,.36,12.42,11,steel,3);
    doors(-4,4.34,6,.34,3.66);
    porch(-4,3.83,.34,23.57,8.57,5.07,red);
    for(let k of [-1,1]){
     withFinish(9,()=>beam([-4+10*k,11,.27],[-4+7*k,11,5.26],.31,red,4))
    }
    withFinish(9,()=>box(-4,12.53,23.76,.41,5.32,.92,red));
    label('RESEARCH PARK',-4,12.81,5.84,14.7,.62);
    label('FALCON HILL',35,2.22,13.46,21.2,1.61);
    const nodes=[[15,8.23,.99],[19,5.11,.36],[21,10.92,.75],[26,7.1,1.56],[28,2.84,.86],[33,9.78,.92],[36,4.4,1.36],[42,7.91,.54],[46,2.96,.76],[51,8.64,.96],[55,5.06,.43]];
    withFinish(9,()=>{
     for(let [a,b] of [[0,1],[0,2],[0,3],[1,3],[1,4],[2,3],[3,4],[3,5],[3,6],[4,6],[5,6],[5,7],[6,7],[6,8],[7,9],[7,8],[8,9],[8,10],[9,10]]){
      beam([nodes[a][0],1.76,nodes[a][1]],[nodes[b][0],1.76,nodes[b][1]],.086,black,5)
     }
     for(let [x,z,r] of nodes){
      const Q=(t,R)=>[x+R*cos(t),1.91,z+R*sin(t)];
      for(let j=0;j<36;j++){
       let t=j*tau/36,T=t+tau/36;
       tri(p(x,1.85,z),p(...Q(t,r)),p(...Q(T,r)),alloy);
       beam(Q(t,r*1.09),Q(T,r*1.09),.081,iron,4)
      }
     }
    });
    pad(-1,13,137,21,.29,0xc6bdad);
    pad(-4,51,7.66,63,.34,pale);
    polyline([[-98,36],[-64,36],[-29,26],[26,26],[64,35],[103,35]],5.6,pale,.33);
    polyline([[-112,67],[-38,67],[-4,59],[33,67],[109,67]],4.8,pale,.35);
    for(let k of [-1,1]){
     for(let j=0;j<8;j++){
      let x=-3+k*(16+j*6);
      shrubs(x,7.01,3.46,3.12,31,.34,true);
      shrubs(x,31.6,4.3,2.11,26,.29,true);
      if(j%2===1){seat(x,20,.32);if(k<0||j>4)fixture(x,22,4.88)}
      if(j>2&&k<0)sprout(x,28,.76+rnd()*.46)
     }
     for(let i=0;i<10;i++)bollard(-4+4.28*k,29+i*4.63);
     for(let j=0;j<4;j++){
      let x=k*(20+j*7);
      sprout(x,57,.8+rnd()*.31);shrubs(x,51,4,5,27,.2,true)
     }
     for(let j=0;j<6;j++)sprout(k*80,17-j*11,.94+rnd()*.34)
    }
    for(let j=0;j<8;j++)pad(-7.64+j*1.03,84,.59,11,.34,pale);
    banner(-24,18,15.67,'US');banner(-18.31,18,13.97,'white');
    cycleCourt(-34,14,5);

    withFinish(15,()=>box(27.45,22.18,12.54,.86,.32,2.38,0x55534f));
    box(27.45,22.19,12.91,1.02,2.69,.18,red);
    label('INNOVATION CENTER',27.45,22.72,1.68,11.21,.75);
    shrubs(27.45,23.44,6.4,.87,18,.31,true);

    withFinish(7,()=>{
     box(10.62,-1.69,3.4,8.57,.28,14.71,0xaeb5b8);
     box(10.63,2.64,.86,.43,.38,14.66,red)
    });
    pad(10.18,42,6.76,34.2,.37,pale);
    pad(8.09,41,18,6.61,.378,pale);
    shrubs(4.33,46.2,3.51,6.36,38,.22,true);
    shrubs(17.13,42.66,3.42,4.33,23,.24,true);
    for(let k of [-1,1])for(let i=0;i<3;i++)bollard(10.18+k*3.55,33+i*2.67);

    for(let k of [-1,1]){
     verges(k*6,108,k*137,107,13,.89,true);
     verges(k*131,75,k*128,14,7,1.2,true);
     lane(k*75,50,k*103,50,7.84,asphalt,.28);
     lane(k*75,50,k*48,50,7.84,asphalt,.28);
     lane(k*46,37,k*46,65,8.53,asphalt,.28);
     for(let j=0;j<9;j++)lampPool(...xy(-4+4.28*k,29+j*4.63),2.17,.56);
    }
    for(let j=0;j<8;j++)lampPool(...xy(15+j*5.67,3.17),3.38,.79);
    lane(-107,-77,107,-77,7.6,asphalt,.264);
    grove(-236,-149,-143,-226,54,25,.84);
    grove(162,-186,249,-204,28,22,1.23);
    // The proposal connects the Utah academic sites with engineering,
    // research and manufacturing at Falcon Hill. A separate prototyping
    // floor and design wing occupy the industrial side of the office park.
    pad(12,-222,259,123,.14,0xa69166);
    drive(-108,-161,-108,-261,11);drive(-108,-178,105,-178,10);
    drive(105,-156,105,-178,11);drive(105,-178,145,-178,10);
    drive(145,-178,145,-285,10);
    drive(-108,-263,-59,-263,9);
    pavedCourt(19,-194,187,19);
    crossing(16,-178,10);crossing(-94,-178,10);
    lane(16,-200,16,-107,4.77,pale,.319);
    lane(-94,-198,-94,-102,4.3,pale,.32);
    lampRow(-78,-187,121,-187,11);
    park(-79,-234,35,52);
    lane(-107,-246,-94,-246,7.67,asphalt,.31);
    for(let j=0;j<4;j++){
     const x=-73+36*j;
     shrubs(x,-171,12,1.14,48,.26,true);
     sprout(x-9,-170,.61);sprout(x+8,-170,.67)
    }
    for(let j=0;j<7;j++)sprout(-54,-208-8*j,.74);
    verges(-90,-277,95,-277,13,.96,true);
    wing(-16,-203,67,42,13.4,gray,iron,3);
    solarStrip(-16,-211,52,7,14.2,26);
    doors(3,-202.38,4);porch(3,-201.7,.34,14,6,4.24,red);
    // Matching red fins and a glazed elevated link to the prototype hall.
    for(let j=0;j<8;j++){
     let x=-45+5.36*j;
     box(x,-201.69,.27,1.76,.26,13.25,red);
     box(x+.42,-201.91,.11,1.16,.26,13.25,alloy);
     if(j%2===0)seat(x+2,-196,.33,3.3)
    }
    withFinish(7,()=>box(-22,-200.97,32,.41,8.81,2.19,iron));
    label('DESIGN STUDIO',-22,-200.69,9.94,15.67,.98);
    box(23,-223,13,9,5.1,.71,gray);
    box(23,-223,13.6,9,10.36,.57,gray);
    for(let y of [-218.77,-227.23]){
     withFinish(14,()=>box(23,y,13,.17,5.82,4.54,clear));
     for(let i=0;i<4;i++){
      let x=16.5+3.25*i;
      beam([x,y+.21,5.63],[x+3.25,y+.21,10.57],.148,red,4);
      beam([x,y+.21,10.57],[x+3.25,y+.21,5.63],.148,red,4)
     }
    }
    // Folded metal workshop roof with a tall north light over each bay.
    box(78,-235,98,62,.3,.086,0xa19887);
    box(78,-265.66,98,.72,.29,11.5,gray);
    box(78,-248,98,35,.37,10.46,0x888478);
    for(let X of [29.34,126.66]){
     box(X,-235,.71,62,.35,10.84,gray);
     for(let j=0;j<10;j++)box(X,-207-j*6.06,1.04,.32,.35,10.78,iron)
    }
    for(let j=0;j<5;j++){
     const a=-266+12.4*j,b=a+12.4;
     withFinish(7,()=>quad(p(29,a,14.43),p(127,a,14.43),p(127,b,11.11),p(29,b,11.11),0x9c9f9f));
     withFinish(14,()=>box(78,a,98,.31,11.09,3.34,clear));
     for(let k of [29,127])tri(p(k,a,11.01),p(k,a,14.48),p(k,b,11.01),gray);
     for(let u=29;u<=127;u+=4.9){
      box(u,a,.19,.55,10.78,3.76,iron);
      beam([u,a,14.52],[u,b,11.19],.108,rail,4)
     }
     if(j>=3)for(let x of [35,58,81,104,121]){
      box(x,b-4.1,11,.41,10.61,.33,light);
      lampPool(...xy(x,b-4.1),6.3,.43)
     }
    }
    withFinish(7,()=>box(78,-203.8,100,.63,8.58,2.77,iron));
    box(78,-203.46,100,.29,11.35,.41,red);
    label('PROTOTYPING',67,-203.42,9.91,19.69,1.24);
    for(let X of [29.59,48.88,68.21,87.56,106.84,126.32]){
     box(X,-204,1.16,1.76,.37,8.21,gray);
     box(X,-203.1,.26,.44,.38,8.2,red)
    }
    for(let j=0;j<4;j++){
     let x=39.2+19.31*j;
     viewingWindow(x,-204.15,18.68,.39,8.25,4,iron);
     for(let i of [-1,1])beam([x+i*8,-203.18,8.61],[x+i*9.69,-203.18,.43],.149,red,4);
     for(let i of [-1,1]){
      const u=x+i*4.97;
      box(u,-225,7.57,3.23,.39,3.64,0xb8babc,alloy);
      withFinish(14,()=>box(u,-223.34,6.74,.17,1.43,2.21,clear));
      for(let k of [-1,1])box(u+1.7*k,-223.18,.124,.22,1.45,2.2,iron)
     }
    }
    // Idle articulated training arms on either side of a shared worktable.
    for(let i=0;i<4;i++){
     const x=39.2+19.31*i;
     box(x,-211.4,15.24,4.94,.39,.16,0x737678,0xd9a63d);
     box(x,-211.4,14.82,4.61,.55,.07,0x616468);
     box(x,-211.4,4.39,2.71,.62,1.09,gray,rail);
     box(x,-211.4,4.67,2.96,1.71,.17,alloy);
     for(let k of [-1,1]){
      const X=x+k*5.14,Y=-211.36,h=i%2===0?4.5:3.86;
      circle(X,Y,1.13,1.13,.62,.77,iron);
      circle(X,Y,.82,.82,1.39,.63,red);
      const q=(u,z)=>[X-k*u,Y,z],points=[q(0,1.99),q(-.52,h),q(2.16,h+1.27*k),q(3.64,h-.44)];
      withFinish(7,()=>{
       for(let j=0;j<3;j++){
        beam(points[j],points[j+1],.37-j*.065,j===2?iron:0xe7742e,8);
        let [u,v,z]=points[j];
        beam([u,v-.41,z],[u,v+.41,z],.51-j*.064,0xd35f24,12);
        for(let l of [-1,1])box(u,v+l*.42,.5,.09,z-.25,.5,iron)
       }
       beam(points[3],q(3.64,2.49),.137,rail,8)
      })
     }
    }
    box(116.45,-204.14,18.8,.67,.38,8.26,gray);
    for(let i=0;i<19;i++)box(116.45,-203.74,16.92,.14,.52+i*.42,.12,steel);
    lane(116.46,-203,116.46,-179,10.4,asphalt,.31);
    car(116.72,-195,0,0xe6e7e8,true);
    for(let j=0;j<6;j++){
     bollard(29+j*14,-200.86,.32);
     shrubs(33+j*13.27,-189,3.81,1.32,26,.31,true)
    }
    cycleCourt(-26,-191,4);
    lane(-106,-110,104,-110,5.77,pale,.351);
    lane(-98,-110,-98,31,4.48,pale,.351);
    lane(98,-110,98,31,4.48,pale,.351);
    lampRow(95,-93,95,3,6);lampRow(-95,-93,-95,3,6);
    for(let j=0;j<15;j++){
     const X=-62+j*8;
     for(let z of [1.36,6.16]){
      withFinish(14,()=>box(X,-48.58,6.57,.49,z,3.53,clear));
      box(X,-48.74,6.8,.73,z+3.57,.17,iron);
      box(X,-48.88,.16,.35,z,3.59,gray)
     }
    }
    for(let k of [-1,1]){
     verges(k*92,-114,k*92,-162,6,.84,true);
     verges(k*78,-56,k*78,15,8,.84,true);
     for(let j=0;j<4;j++)shrubs(k*121,-109+j*29,1.48,6.33,18,.26,true)
    }
    for(let j=0;j<9;j++){
     for(let k=0;k<3;k++)box(33+j*10.8,-258+12.4*k,1.34,1.27,11.88,1.69,0xa5a8a5)
    }


   }
   if(id==='auburn'){
    // Auburn industrial district, with tilt-up concrete bays, selective clerestories
    // and a red display canopy informed by the local Green River trades campus.
    const red=0xbf4433,blackened=0x2f383e,neutral=0xbabcb5;
    pad(0,-57,383,284,.144,0x8d937a);
    pad(0,-81,374,223,.2,0xb5b1a7);
    drive(-211,46,211,46,12);drive(-201,-213,-201,45,12);drive(196,-213,196,45,12);
    drive(-191,-193,188,-193,11);
    park(0,-169,308,27);
    for(let k of [-1,1]){
     for(let j=0;j<3;j++)vehicleBay(k*(67+44*j),33,11,j%2===0);
     for(let j=0;j<4;j++)building(k*236,4-j*57,52,38,2,neutral);
     grove(k*151,64,k*23,64,23,8,1.06);
     grove(k*276,-171,k*269,49,29,9,1.28);
    }
    car(-73,48.8,pi*.5,0xb14237);car(42,43,-pi*.5,0xd2d3ce,true);
    // Three long production halls share a high gallery. Daylighting slots face the yard.
    for(let j=-1;j<=1;j++){
     let x=112*j;
     withFinish(15,()=>box(x,-75,110,146,.18,17.86,neutral));
     for(let i=0;i<14;i++){
      const y=-144.92+i*10.31;
      withFinish(7,()=>{
       quad(p(x-55,y,18.14),p(x+55,y,18.14),p(x+55,y+10.4,20.51),p(x-55,y+10.4,20.51),0xd1d3ce);
       for(let k of [-1,1])tri(p(x+k*55,y,18.14),p(x+k*55,y+10.4,20.51),p(x+k*55,y+10.4,18.04),neutral)
      });
      withFinish(14,()=>quad(p(x-55,y+10.4,18),p(x+55,y+10.4,18),p(x+55,y+10.4,20.51),p(x-55,y+10.4,20.51),clear));
      for(let g=-10;g<=10;g++)box(x+5.31*g,y+10.49,.13,.21,18,2.56,alloy);
      if(i%4===0)roofPlant(x+26,y+3.76,37,5.14,19.61,4)
     }
     for(let i=-10;i<=10;i++){
      box(x+i*5.2,-1.91,.087,.28,.38,17.63,0x757b7d);
      if(i%3===1)box(x+i*5.2,-1.72,.32,.45,.28,17.91,alloy)
     }
     glassFront(x,-1.63,104,13.15,3.28,41,steel,1);
     box(x,-1.17,112,1.52,16.72,.48,blackened);
     if(j!==0){
      for(let k=-2;k<=2;k++){
       let X=x+k*20.2;
       box(X,-1.09,13.61,1.5,.37,10.8,blackened);
       withFinish(7,()=>{
        for(let n=0;n<14;n++)box(X,-.28,12.2,.18,.61+n*.68,.641,n===8||n===9?0x364953:0x9aa3a0);
        for(let r of [-1,1]){
         box(X+r*6.63,-.06,.48,.28,.33,10.16,red);
         for(let w of [1,2])box(X+r*6.91,w*.69,.18,.18,.29,1.15,0xd3a02f)
        }
       });
       box(X,.41,15.7,3,11.24,.42,steel);
       label(String((j<0?4:9)+k).padStart(2,'0'),X,-.01,10.56,1.2,.69);
      }
     }
    }
    withFinish(14,()=>box(0,1.48,58,9.7,.31,15.04,clear));
    glassFront(0,6.32,58,.41,14.88,21,steel,3);
    for(let k of [-1,1]){
     let X=k*42;
     withFinish(7,()=>box(X,1.52,26,10.73,.29,18.71,k>0?blackened:0x859294));
     for(let j=-4;j<=4;j++){
      const u=X+j*2.67;
      box(u,6.98,.087,.24,.31,18.63,steel);
      if(k<0||Math.abs(j)===4)withFinish(14,()=>box(u,7.01,1.54,.36,1.03,15.18,clear))
     }
     if(k>0){
      label('01',X,7.21,12.29,8.63,5.2);
      label('MANUFACTURING',X+1.52,7.61,6.22,13.68,.84)
     }
     doors(k*13.8,7.01,4,.37,3.59);
    }
    // The entrance truss projects over sliding glass doors and the student gallery.
    withFinish(9,()=>{
     for(let i=0;i<8;i++){
      const u=-25.9+i*7.4;
      beam([u,6.62,7.06],[u,16.76,8.54],.24,red,4);
      beam([u,6.62,9.22],[u,16.76,8.54],.24,red,4);
      for(let j=0;j<4;j++){
       const t=j*.25;
       beam([u,6.62+t*10.14,7.06+t*1.48],[u,9.155+t*10.14,9.22-(t+.25)*.68],.108,red,4)
      }
     }
     for(let k of [-1,1]){
      for(let U of [6.9,24.4]){
       beam([k*U,14.61,.36],[k*(U-3.2),16.33,8.53],.36,red,4);
       beam([k*U,14.61,.36],[k*(U+2.42),15.71,8.47],.34,red,4);
       box(k*U,14.61,.91,.91,.32,.58,steel)
      }
     }
     box(0,16.71,54.11,.42,8.32,.83,red);
     box(0,6.94,53.57,.33,9.01,.39,red)
    });
    quad(p(-26.9,6.51,9.2),p(26.9,6.51,9.2),p(27.1,16.7,8.75),p(-27.1,16.7,8.75),0x9da2a6);
    for(let j=0;j<11;j++)box(-24+j*4.8,15.85,3.99,.21,8.25,.11,light);
    label('AUBURN',0,7.27,13.29,17.51,1.91,0xffedda);
    doors(0,7.18,6,.39,4.16);
    box(0,16.93,23.6,.29,7.49,1.44,blackened);
    label('INDUSTRY TRAINING',0,17.14,8.19,19.15,.94);
    pad(0,16,116,22,.3,pale);
    pad(0,33,21,19,.344,pale);
    for(let j=0;j<13;j++)pad(-8+j*1.34,46,.76,10.68,.38,0xe5d9c9);
    for(let k of [-1,1]){
     for(let j=0;j<8;j++){
      let x=k*(15+j*5.24);
      shrubs(x,28,2.82,1.55,27,.22);
      if(j%2===1){seat(x,24,.34);bollard(x+2,24,.37)}
      if(j>3)sprout(x,28,.88+.36*rnd())
     }
     for(let j=0;j<11;j++)box(k*(74+j*9.3),14,.2,29,.32,.012,0xeacc60);
     for(let j=0;j<8;j++)sprout(k*(62+j*11),63,1+rnd()*.46)
    }
    for(let j=0;j<8;j++)bollard(-9.39+2.68*j,38.91,.35);
    cycleCourt(-37,17,6);banner(27,21,16.78,'US');

    for(let [u,v] of [[-103,7],[138,8],[79,11],[-145,14]])car(u,v,0,0xf1efdf,true)

    // Narrow rain gardens shade loading aprons and preserve the clear crosswalk.
    for(let k of [-1,1]){
     for(let i=0;i<7;i++){
      let x=k*(13.6+i*6.04);
      box(x,35.43,5.81,4.64,.21,.21,0xcfc3af,0x806e53);
      shrubs(x,35.43,2.81,2.12,21,.41);
      if(i>2&&i%3===0)sprout(x,35.43,.61);
     }
     for(let i=0;i<9;i++)lampPool(...xy(k*(2.66+i*2.67),15.2),3.68,.67);
     for(let i=0;i<6;i++)lampPool(...xy(k*(70+21.23*i),1.7),3.45,.48);
     lane(k*186,24,k*186,48,10.51,asphalt,.24);
     lane(k*192,-170,k*145,-170,8,asphalt,.269);
     verges(k*181,-135,k*181,32,17,1.11);if(k>0)verges(182,198,45,173,16,1.02);
    }
    verges(-188,-210,213,-215,36,1.24);
    for(let j=0;j<6;j++){
     const x=-135+55*j;
     building(x,-248,48,39,2,0xbbbcb4,0,0xc3bfb7)
    }
    lane(-114,54,54,54,4.2,pale,.27);
    for(let j=0;j<12;j++)pad(-10+j*1.81,40.65,1.69,.19,.31,0xe2c04a);
    for(let j=0;j<15;j++)pad(-118+j*6.7,39.81,5.03,.16,.29,0xdfbf4b);
    // Keep the industrial expansion illustrative. A lower test hall and
    // training building share the factory court, clear of the diagonal rail
    // corridor visible to the south in the aerial image.
    pad(96,113,285,93,.137,0x838965);
    pad(-58,85,104,51,.138,0x848e65);
    drive(206,46,206,171,10);drive(206,171,83,171,10);
    drive(-185,46,-185,79,8);drive(-185,79,-44,79,8);
    park(13,104,84,39);park(-92,93,71,18);
    lane(-85,79,-85,86,8.16,asphalt,.31);
    lane(-44,79,-44,108,8.17,asphalt,.31);lane(-44,108,-28,108,8.17,asphalt,.31);
    polyline([[0,51],[0,72],[66,72],[66,149],[154,149],[154,171]],5.3,pale,.322);
    lane(67,72,187,72,4.21,pale,.322);
    crossing(0,46,12);crossing(154,171,10);
    pavedCourt(122,144,138,29);
    lampRow(70,157,188,157,8);lampRow(-124,72,-2,72,7);
    lampRow(69,75,69,132,4);
    for(let j=0;j<5;j++){
     const x=75+j*23;
     sprout(x,78,.72);
     shrubs(x,78,7.24,1.93,18);
     for(let k of [-1,1])bollard(x+k*3.8,137,.32)
    }
    // Classroom and apprenticeship wing with a strip of exposed services.
    wing(100,130,57,45,12.67,neutral,blackened,3);
    doors(92,130.59,4);porch(92,131,.32,18,6.5,4.49,red);
    withFinish(7,()=>box(102,131.04,45,.74,8.03,2.55,blackened));
    label('TECHNICAL TRAINING',102,131.47,9.28,23.14,1.16);
    for(let j=0;j<8;j++){
     let x=75+j*7.21;
     box(x,130.62,.32,1.04,.39,12.29,red);
     if(j<2||j>3)seat(x+2.48,141,.32)
    }
    for(let k of [-1,1]){
     box(100+k*22,102,1.28,25,13.12,.86,steel);
     for(let j=0;j<4;j++)box(100+k*22,92+j*5.3,1.51,.19,13.12,1.04,alloy)
    }
    solarStrip(100,119,43,8,13.82,20);
    cycleCourt(114,145,4);
    // Full-height structural teaching frame and a model pedestrian bridge
    // inside the clear-span test hall, visible from the student gallery.
    highBay(161,133,61,48,13.4,0xb1b4ae,blackened,1.26);
    withFinish(7,()=>box(161,133.91,62,1.81,10.09,2.61,blackened));
    label('MATERIALS TESTING',161,134.89,11.45,22.18,1.03);
    for(let k of [-1,1]){
     let X=161+k*24;
     viewingWindow(X,132.91,12.54,.36,9.81,4,blackened);
     for(let j=0;j<5;j++){
      box(X-5.67+j*2.83,133.31,.32,.43,.39,9.73,red)
     }
     for(let y of [92,100,108,116,124]){
      box(X,y,7.57,3.84,.34,1.14,blackened,alloy);
      for(let i=0;i<3;i++)box(X-2.42+i*2.42,y,2.06,3.09,1.48,.52,0x718393)
     }
    }
    for(let X of [150,172]){
     box(X,120,6.81,9.74,.33,.69,0x919695);
     for(let k of [-1,1]){
      box(X,120+k*3.61,1.19,1.18,1.02,8.7,red);
      box(X,120+k*3.4,1.44,1.34,1.02,1.28,blackened);
      beam([X-2.8,120+k*3.62,1.11],[X,120+k*3.62,6.64],.22,red,4);
      beam([X+2.8,120+k*3.62,1.11],[X,120+k*3.62,6.64],.22,red,4)
     }
     box(X,120,1.31,9.8,9.13,.93,red);
     for(let j=0;j<4;j++)box(X,116.3+j*2.42,1.42,.22,9.04,1.12,steel)
    }
    box(161,120,24,4.41,3.48,.48,steel,0xbca780);
    for(let k of [-1,1]){
     let v=120+k*2.18;
     const q=(u,z)=>[u,v,z];
     for(let j=0;j<10;j++){
      const x=150+2.2*j;
      beam(q(x,3.83),q(x+2.2,3.83),.149,alloy,4);
      beam(q(x,6.4),q(x+2.2,6.4),.149,alloy,4);
      beam(q(x,j%2?6.4:3.83),q(x+2.2,j%2?3.83:6.4),.121,alloy,4);
      beam(q(x,6.42),[x,120,6.42],.094,alloy,4)
     }
    }
    for(let i=0;i<=12;i++){
     const x=143+i*3;
     box(x,131,.12,.12,.34,1.21,steel);
     if(i<12)for(let h of [.72,1.53])box(x+1.5,131,3.14,.13,h,.1,steel)
    }
    lane(186,145,206,145,7.8,asphalt,.343);
    lane(196,47,196,145,6.64,asphalt,.331);
    for(let i=0;i<4;i++)car(193.66,76+i*12,0,i%2===0?0x9eaaa9:0x3b4348,i%2===0);
    for(let i=0;i<2;i++){
     const y=159.1+i*4;
     lane(-257,y-56,254,y+145,3.93,0x7b766a,.204);
     for(let k of [-1,1])lane(-257,y-56+k*.78,254,y+145+k*.78,.16,0x424449,.236)
    }
    grove(-213,111,-16,179,38,9,1.09);
    grove(31,192,207,258,32,8,.91);
    for(let j=0;j<5;j++){
     let u=-127+j*61;
     lane(u,-194,u,-228,10.3,asphalt,.328);
     for(let i=0;i<3;i++){
      const X=u+12.4+5.22*i;
      box(X,-220,3.36,13.34,.42,3.27,[alloy,0x877362,0x6f8494][i]);
      for(let k of [-1,1]){
       for(let n=0;n<9;n++)box(X+k*1.71,-226+n*1.49,.14,.13,.48,3.21,rail);
       box(X+k*.31,-213.2,.073,.14,.58,2.97,steel)
      }
     }
    }
    polyline([[-28,123],[-27,136],[19,144],[65,144]],4.58,pale,.32);
    polyline([[65,145],[65,172],[83,172]],4.26,pale,.324);
    for(let j=0;j<6;j++){
     const u=-21+j*14;
     sprout(u,131,.89);shrubs(u,131,5.23,2.43,29)
    }
    for(let i=0;i<4;i++){
     let X=82+i*14;
     box(X,152,9.46,2.28,.33,.45,neutral,0x7e6a50);
     shrubs(X,152,4.41,.97,17,.78);
     if(i%2===0)sprout(X,152,.71)
    }
    for(let j=0;j<3;j++)seat(84+j*3,147,.32);
    grove(228,73,243,167,23,11,1.17);


   }
   if(id==='kaysville'){
    // A teaching garden and butterfly-roofed timber pavilion inspired by the USU
    // Botanical Center's Wetland Discovery Point. The water garden is illustrative.
    const cedar=0x8f5e42,pine=0xb28155,zinc=0x8b9697,leaf=0x61794a;
    pad(32,-3,345,245,.136,0x889651);
    drive(-118,-134,-118,196,9);drive(-118,-93,197,-93,9);
    park(-82,-47,43,69);
    vehicleBay(-72,-11,8);vehicleBay(-71,-83,11,true);
    car(-119,59,0,0x35444f);
    building(-32,-64,69,26,2,0x9c765a);
    building(-79,-132,39,55,2,0xa99776);
    for(let k of [-1,1]){
     if(k>0)grove(68,-117,140,-145,47,23,1.32);
     grove(-147,k*4,-158,k*111,37,20,1.18);
     grove(k*26,106,k*89,105,18,13,1.02)
    }
    // Timber base, window walls and deep glulam roof members.
    box(0,-10,61,29,.22,6.26,0x8c8b83);
    glassFront(0,4.69,57,.94,5.61,23,cedar,1);
    for(let k of [-1,1]){
     const H=u=>7.42+.172*u;
     for(let i=0;i<20;i++){
      const x=i*1.55,X=x+1.55;
      withFinish(i>14?7:14,()=>quad(p(k*x,4.47,5.91),p(k*X,4.47,5.91),p(k*X,4.47,H(X)),p(k*x,4.47,H(x)),i>14?zinc:clear));
      quad(p(k*x,-24.51,5.91),p(k*X,-24.51,5.91),p(k*X,-24.51,H(X)),p(k*x,-24.51,H(x)),zinc);
      box(k*x,4.89,.14,.38,6.25,H(x)-6.18,cedar);
      if(i%3===1)box(k*x,-24.72,.26,.31,1.11,H(x)-1.14,cedar);
     }
     box(k*30.41,-10,.74,29.5,1.06,11.35,zinc);
     for(let i=0;i<30;i++){
      let y=-24.3+i;
      box(k*30.88,y,.18,.19,.92,11.24,0x757f7d)
     }
     for(let i=0;i<36;i++){
      const x=i,X=i+1.015;
      withFinish(9,()=>quad(p(k*x,-28,H(x)),p(k*X,-28,H(X)),p(k*X,12.57,H(X)),p(k*x,12.57,H(x)),i%2?pine:0xbd885d));
      withFinish(7,()=>quad(p(k*x,-28,H(x)+.58),p(k*X,-28,H(X)+.58),p(k*X,12.57,H(X)+.58),p(k*x,12.57,H(x)+.58),0x6c787b));
      quad(p(k*x,12.57,H(x)),p(k*X,12.57,H(X)),p(k*X,12.57,H(X)+.58),p(k*x,12.57,H(x)+.58),0x614d3f);
      if(i%4===0)box(k*x,-6.52,.41,43.9,H(x)-.41,.56,cedar)
     }
     beam([0,12.71,7.43],[k*36,12.71,13.57],.059,light,5);
     box(k*36,-7.73,.28,40.58,H(36),.58,zinc);
     for(let i of [7.72,16.1,25.31]){
      withFinish(9,()=>box(k*i,8.26,.55,.56,.91,H(i)-1.2,cedar));
      box(k*i,8.26,.76,.77,.93,.72,0x434541);
      withFinish(9,()=>{for(let j of [-1,1])beam([k*i,8.26,H(i)-3.82],[k*(i+j*3.1),8.26,H(i+j*3.1)-.36],.31,pine,4)});
     }
     box(k*26.52,4.94,7.24,.41,.91,10.83,zinc);
     for(let i=0;i<27;i++)box(k*(23.27+i*.24),5.19,.082,.19,.97,10.7,0xa2a49a);
     for(let j=0;j<4;j++){
      let y=-19.42+j*8.6;
      for(let i=0;i<14;i++){
       let x=5+i*1.83,X=x+1.72;
       withFinish(13,()=>quad(p(k*x,y,H(x)+.82),p(k*X,y,H(X)+.82),p(k*X,y+5,H(X)+.82),p(k*x,y+5,H(x)+.82),0x293b50))
      }
     }
    }
    doors(0,5.61,4,.96,3.71);
    box(0,8.56,16.72,.43,5.38,1.56,0x4d4137);
    label('UTAH STATE UNIVERSITY',0,8.83,6.22,14.97,.71);
    withFinish(9,()=>box(20.29,8.79,7.71,.46,5.03,2.03,0x123454));
    label('RESEARCH',20.29,9.09,6.49,6.76,.61);
    label('GARDENS',20.29,9.09,5.58,6.43,.59);
    // Rainwater garden, wetlands and timber footbridge.
    circle(-.72,45,61,39,.21,.23,0x8a7c5e,0x526e6b,68);
    withFinish(5,()=>circle(-.72,45,58,36.9,.461,0,0x3c6671,0x3c6671,72));
    withFinish(9,()=>{
     box(0,12,73,16,.32,.47,cedar);
     for(let i=0;i<53;i++)box(0,4.12+i*.301,73,.291,.79,.13,i%3?0xb48766:0x987258);
     box(0,50,5.32,62,.44,.38,cedar);
     for(let j=0;j<205;j++)box(0,19.9+j*.30,5.42,.287,.816,.126,j%4?0xb5825c:0xa17756);
    });
    for(let k of [-1,1]){
     for(let i=0;i<20;i++){
      withFinish(9,()=>box(2.62*k,20.21+3.14*i,.159,.159,.17,1.87,0x754d39));
      if(i%4===0)box(2.62*k,20.21+3.14*i,.27,.27,2.04,.108,light)
     }
     for(let z of [1.33,1.61,2.03])beam([2.61*k,20,z],[2.61*k,80,z],z===2.03?.095:.026,z===2.03?pine:steel,5);
     for(let x=5.4;x<36;x+=3.01)box(x*k,19.68,.21,.21,.25,1.74,cedar);
     for(let z of [1.43,1.99])beam([5.29*k,19.68,z],[35.79*k,19.68,z],.089,pine,5);
     for(let j=0;j<5;j++)seat(k*(11+j*4.17),14.69,.93);
     for(let j=0;j<22;j++){
      let a=.12+1.34*j/22;
      for(let g of [-1,1]){
       let x=k*57.8*cos(a),y=45+g*36.9*sin(a);
       if(Math.abs(x)<34&&g<0)continue;
       shrubs(x,y,4.41,3.41,24,.4);
       if(j%5===0&&Math.abs(x)>47)sprout(x,y,1.29)
      }
     }
    }
    for(let j=0;j<7;j++)box(0,80.6+j*.69,5.84,.76,.21,.72-.098*j,cedar);
    // Glass research houses, ridge vents, planting rows and orchard alleys.
    for(let j=0;j<4;j++){
     let x=57+j*18.1;
     withFinish(14,()=>box(x,-27,16.7,82,.31,4.86,0x668691));
     for(let k of [-1,1]){
      withFinish(13,()=>quad(p(x,-68,8.4),p(x,14,8.4),p(x+k*8.51,14,5.17),p(x+k*8.51,-68,5.17),0x8fb5ad));
      for(let i=0;i<29;i++){
       let y=-68+i*82/28;
       beam([x,y,8.43],[x+k*8.55,y,5.19],.104,alloy,5);
       beam([x+k*8.55,y,5.19],[x+k*8.55,y,.33],.091,alloy,4)
      }
      for(let i=1;i<6;i++)box(x+k*1.43*i,-27,.088,82.1,8.38-i*.54,.103,alloy);
     }
     box(x,-27,.52,82,8.45,.31,rail);
     for(let y of [14,-68])tri(p(x-8.51,y,5.17),p(x+8.51,y,5.17),p(x,y,8.4),0x507579);
     doors(x,14.31,2,.32,2.65);
     for(let i=0;i<6;i++){
      const u=x-7.71+i*3;
      pad(u,57,1.91,53,.224,i%3?0x768b43:0x5b7339);
      for(let m=0;m<24;m++){
       let h=.49+.26*rnd();
       dome(...xy(u,31.61+2.16*m),.77,.94,h,i%3?0x688149:0x4a6e42,angle,.23,6,2);
       if(m%2===1)bush(u,31.61+2.16*m,h,.18+h*.64,i%3===0?2:3)
      }
     }
    }
    for(let i=0;i<6;i++)for(let j=0;j<14;j++){
     let x=136+10.53*i,y=-61+j*10;
     sprout(x,y,.67+rnd()*.18);
     if(!j)pad(x,4,5.9,139,.22,0x6d7e4e)
    }
    polyline([[-114,85],[1,86],[40,76],[71,85],[171,86]],4.4,pale,.246);
    polyline([[-118,12],[-46,9],[-32,15]],5.6,pale,.277);
    polyline([[35,11],[47,21],[119,21],[121,-74]],4.7,pale,.274);
    polyline([[37,11],[42,-68],[5,-68],[5,-45],[-62,-45]],4.57,pale,.271);
    vehicleBay(-33,-79,13,true);vehicleBay(39,-81,10);
    timberShade(30,-47,14.8,6.41,4.08);
    for(let i=0;i<5;i++)seat(25+i*2.65,-47,.34);
    for(let i=0;i<11;i++)for(let k of [-1,1]){
     const u=k*(7.71+i*2.45),v=21.52+.76*cos(i*1.09);
     for(let j=0;j<7;j++){
      let x=u+rnd()*2.38,y=v+rnd()*2.14;
      const h=.64+rnd()*.75;
      for(let l=0;l<5;l++){
       const t=l*tau/5;
       tri(p(x,y,.45),p(x+.026*cos(t),y+.13*sin(t),.52),p(x+.3*cos(t),y+.36*sin(t),.45+h),0x707e3b);
      }
      if(j%2===1)bush(x,y,.81,.43,0)
     }
    }
    grove(-71,19,-88,108,57,36,1.41);
    grove(-47,-28,-24,-37,14,12,1.12);
    cycleCourt(-49,15,5);banner(-38,14,14.23,'US');

    // Boardwalk cap, dark wire balustrade and recessed marker lights.
    for(let k of [-1,1]){
     withFinish(9,()=>box(k*2.62,50.22,.23,60.62,2.04,.091,0xac7756));
     for(let j=0;j<5;j++){
      lampPool(...xy(k*2.48,20.21+12.56*j),2.46,.73);
      lampPool(...xy(k*(5+5.9*j),9.64),4.2,.36);
     }
     for(let j=0;j<6;j++){
      const X=k*(8.4+j*4.67);
      box(X,17.36,3.14,.83,.96,.5,0x8a603c);
      for(let g=0;g<8;g++)bush(X-1.37+.39*g,17.41,.58,1.42,g%3===0?2:3)
     }
     for(let u of [6.1,15,25,32])beam([k*u,5.41,7.43+.16*u],[k*u,12.91,7.43+.16*u],.17,0x724d32,4)
    }
    verges(105,108,179,107,9,1.19);
    verges(206,-121,215,93,22,1.23);
    grove(-169,-169,127,-182,79,39,1.42);
    grove(163,226,-130,241,66,19,1.24);
    lane(-121,-43,-102,-43,6.28,asphalt,.28);
    lane(-79,-79,-79,-93,7.41,asphalt,.29);
    // Kaysville and Weber State share the academic and residential program.
    // Group illustrative low-rise buildings around a pedestrian green on
    // the farm side, retaining the wetland and orchard as teaching spaces.
    pad(43,165,304,121,.139,0x809151);
    drive(-118,196,-118,216,9);drive(-118,216,196,216,9);drive(196,216,196,85,9);
    drive(196,85,196,-93,9);
    park(-85,161,45,82);
    lane(-118,140,-105,140,8.3,asphalt,.28);
    lane(-118,185,-105,185,8.3,asphalt,.28);
    lane(-84,202,-84,216,7.8,asphalt,.285);
    polyline([[0,86],[0,118],[0,203],[-85,203]],5.91,pale,.304);
    polyline([[-112,118],[0,118],[57,111],[121,111],[127,139],[127,199]],4.64,pale,.317);
    polyline([[0,202],[53,202],[82,205],[135,202],[189,202]],5.23,pale,.326);
    lane(49,112,49,202,5.14,pale,.311);
    lane(-55,118,-55,203,4.46,pale,.315);
    lane(49,160,127,160,5.13,pale,.32);
    lane(0,203,0,215,6.34,pale,.321);
    for(let X of [0,127])crossing(X,216);
    lampRow(-53,121,-53,197,5);lampRow(52,121,52,200,5);
    lampRow(-82,208,185,208,13);
    lampRow(129,119,129,198,5);
    grove(-111,115,-112,207,17,3,.73);
    // A pair of masonry residence wings. Alternating projecting window
    // surrounds, timber trims and seated porches overlook the shared court.
    const masonry=0xad775b,slate=0x525e65,sand=0xddd1b6;
    for(let k of [-1,1]){
     const u=31*k;
     withFinish(8,()=>box(u,157,22,57,.23,14.23,masonry));
     box(u,157,22.7,57.6,.23,.95,sand);
     box(u,157,23,57.88,14.46,.59,slate,0x9da4a1);
     for(let i of [-1,1]){
      let X=u+11*i;
      for(let j=0;j<12;j++){
       let y=132.66+j*4.45;
       if(j%3!==1){
        box(X,y,1.42,3.63,1.12,12.97,j%3===0?sand:slate);
        box(X+i*.82,y,.36,3.92,13.99,.22,zinc)
       }
       const x=X+i*(j%3===1?.11:.76);
       for(let n=0;n<4;n++){
        const z=1.45+3.42*n;
        withFinish(14,()=>box(x,y,.27,2.93,z,2.08,clear));
        box(x+i*.17,y,.14,.114,z,2.11,slate);
        box(x+i*.22,y,.51,3.11,z-.15,.16,pine)
       }
      }
      for(let s of [-1,1]){
       withFinish(14,()=>box(u+i*6.48,157+s*28.53,4.52,.39,1.29,12.16,clear));
       for(let j=0;j<4;j++)box(u+i*6.48,157+s*28.73,4.68,.54,1.24+j*3.41,.38,sand)
      }
     }
     glassFront(u,185.74,7.96,.37,13.93,4,slate,4);
     for(let j=0;j<9;j++)box(u-3.94+j*.986,186.41,.15,.69,4.91,9.56,pine);
     doors(u,186.36,3);porch(u,186.7,.34,11.7,5.18,4.31,slate);
     withFinish(9,()=>box(u,191.94,11.76,.42,4.57,1.29,cedar));
     label('RESIDENCE',u,192.19,5.22,7.35,.62);
     roofPlant(u,141,11.86,8,15.11,2);
     for(let y of [154,163,172])solarStrip(u,y,18,6.3,15.68,11);
     pavedCourt(u,195,25,15.4);
     for(let j=0;j<4;j++){
      const X=k*(12.69+.62*sin(j)),y=132+j*15.47;
      circle(X,y,4.72,3.9,.229,0,leaf);
      sprout(X,y,.81+.11*cos(j));shrubs(X,y,4.33,3.45,28);
      seat(8.6*k,y+1.36,.34);
      bollard(3.85*k,y,.31);
      lampPool(...xy(3.85*k,y),2.46,.61)
     }
     for(let y of [138,174])lane(k*3,y,k*19,y,2.77,pale,.316);
     cycleCourt(k*38,197,3)
    }
    // Multi-storey classrooms, recessed timber fins and a shared study terrace.
    wing(88,148,63,31,13.49,masonry,slate,3);
    for(let i=0;i<21;i++){
     const x=58+i*3;
     box(x,149.14,.21,1.56,5.02,8.46,cedar);
     if(Math.abs(x-88)>8)box(x,148.74,.21,.99,.31,4.74,pine);
     if(i%4===0&&Math.abs(x-88)>9)shrubs(x,152,4.61,1.81,24)
    }
    doors(88,148.71,5);porch(88,149.21,.37,16.81,5.91,4.48,slate);
    withFinish(9,()=>box(88,155.19,16.81,.35,4.69,1.58,cedar));
    label('ACADEMIC HALL',88,155.41,5.5,11.58,.76);
    pavedCourt(88,155.34,21.38,12);
    solarStrip(88,140.1,49,7.18,14.56,25);
    for(let x of [63,113]){
     timberShade(x,165.8,13.4,5.2,3.74);
     for(let i=-1;i<=1;i++)seat(x+i*3.59,165.8,.32)
    }
    // Low dining and student-service pavilion with a clerestory roof.
    pavedCourt(88,198,61,11);
    wing(88,193,57,21,5.7,cedar,slate,1);
    doors(88,193.82,4);porch(88,194.11,.33,17.54,5.43,4.14,slate);
    withFinish(9,()=>box(88,199.61,17.9,.42,4.34,1.58,cedar));
    label('STUDENT COMMONS',88,199.86,5.12,13.91,.77);
    withFinish(14,()=>box(88,182.82,47,14.35,6.17,2.13,clear));
    box(88,182.82,49,16.63,8.3,.42,slate,0x9caaa8);
    for(let j=0;j<13;j++)box(64.81+j*3.86,190.36,.19,.75,6.16,2.15,pine);
    for(let x of [68,109])for(let y of [195.7,199.4]){
     circle(x,y,1.13,1.13,.98,.14,pine);
     circle(x,y,.21,.21,.32,.68,slate);
     for(let i of [-1,1])seat(x+i*1.64,y,.33,1.34)
    }
    for(let k of [-1,1]){
     for(let j=0;j<4;j++){
      let X=k<0?-97+j*18:55+j*21;
      sprout(X,211,.72);shrubs(X,211,5.19,1.73,18,.21,true)
     }
    }
    // An informal recreation field, without implying a published stadium,
    // seat count or parcel allocation for the three-site Davis County plan.
    pad(159,156,59,83,.216,0x8e7760);
    pad(159,156,53,77,.242,0x75904a);
    for(let j=0;j<7;j++)pad(159,123.4+j*10.41,52.73,5.23,.249,0x7b9450);
    for(let k of [-1,1]){
     pad(159+21*k,156,.15,67,.269,alloy);
     pad(159,156+33.5*k,42,.15,.27,alloy);
     pad(159,156+24.7*k,19,.14,.271,alloy);
     for(let i of [-1,1]){
      pad(159+9.5*i,156+29.1*k,.15,8.8,.271,alloy);
      box(159+3.51*i,156+33.51*k,.13,.14,.28,2.42,alloy);
      beam([159+3.51*i,156+33.51*k,2.69],[159+3.51*i,156+35.21*k,.29],.055,alloy,4)
     }
     box(159,156+33.51*k,7.14,.15,2.63,.12,alloy);
    }
    for(let j=0;j<4;j++)sprout(188,126+j*17.8,.82);
    pad(159,156,42,.16,.27,alloy);
    for(let i=0;i<32;i++){
     const t=tau*i/32,T=t+tau/32;
     lane(159+6*cos(t),156+6*sin(t),159+6*cos(T),156+6*sin(T),.14,alloy,.27)
    }
    lane(127,158,133,158,4.31,pale,.31);
    lane(127,202,127,212,5.21,pale,.328);


   }
  }else if(site.code==='NV'){
   // The four Southern Nevada options identify areas only. These are
   // architectural studies, with no claimed parcel or published design.
   const V=atelier(0,0),travertine=0xe2cda9,bronze=0xa6633b,pearl=0xe8e9e4,slate=0x39454f,ochre=0xbc865b;
   const sand=id==='mesquite'?0xb68f6b:id==='laughlin'?0xb99b78:id==='nellis'?0xc3ad94:0xc9ae87;
   const fig=(x,y,z)=>[x,y,z],skyBlue=0x4c7291;
   const marble=(x,y,w,d,z,h,c=travertine)=>withFinish(15,()=>V.box(x,y,w,d,z,h,c));
   const pane=(x,y,w,d,z,h,c=skyBlue)=>withFinish(14,()=>V.box(x,y,w,d,z,h,c));
   const alloy=(x,y,w,d,z,h,c=pearl)=>withFinish(7,()=>V.box(x,y,w,d,z,h,c));
   const terracotta=(x,y,w,d,z,h,c=bronze)=>withFinish(12,()=>V.box(x,y,w,d,z,h,c));
   const bar=(x1,y1,z1,x2,y2,z2,r,c=pearl)=>withFinish(7,()=>V.beam([x1,y1,z1],[x2,y2,z2],r,c,8));
   function tile(x,y,w,d,z=.25,c=0xcab7a1){
    V.pad(x,y,w,d,z,c);
    for(let i=-w/2+.3;i<w*.5;i+=3.3)V.pad(x+i,y,.024,d,z+.012,0xa09583);
    for(let j=-d/2+.5;j<d*.5;j+=3.3)V.pad(x,y+j,w,.02,z+.015,0x9d8c77)
   }
   function garden(x,y,w,d,z=.29,s=1){
    const a=atelier(x,y);
    a.bed(0,0,w,d,Math.round(w*d*1.06),z);
    for(let j=0;j<w*d*.065;j++)a.stone((rnd()-.5)*w*.83,(rnd()-.5)*d*.85,z+.01,(.36+.43*rnd())*s);
    for(let j=0;j<7;j++)a.bush((rnd()-.5)*w*.86,(rnd()-.5)*d*.89,s*(.43+.42*rnd()),z+.02,j%3)
   }
   function plaque(text,x,y,z,width,a=0,accent=bronze){
    const p=atelier(x,y,a);
    const height=Math.max(.39,Math.min(width/(text.length*.78),.85));
    withFinish(15,()=>p.box(0,0,width+1.86,.67,z,1.52,0xf1dfbb));
    withFinish(7,()=>p.box(0,.34,width+1.63,.07,z+.29,.99,0x344149));
    signage(text,...p.p(.08,.416,z+.79),width,height*.81,a,0xf4e5c8);
    p.box(0,.372,width+1.69,.05,z+1.29,.045,0xf7d185);
    for(let k of [-1,1])p.box(k*(width/2+.85),0,.36,.88,z-.07,1.87,accent)
   }
   function avenueBed(x,y,n,side,direction=1){
    for(let i=0;i<n;i++){
     const v=y+i*8.3*direction;
     garden(x,v,4.8,7.81,.29,.89);
     if(i%2===0){
      const scale=.69+.34*rnd();
      tree(x,v,id==='mesquite'&&side<0&&i>=4?scale*.43:scale)
     }
     if(i%2===1&&!(id==='northlv'&&i===3)&&!(id==='mesquite'&&i===5&&side<0))V.seat(x-side*3.5,v,.31,2.68);
     if(!(id==='mesquite'&&i===5&&side<0))V.bollard(x-side*2.94,v-3.18,.31)
    }
   }
   function drive(x,y,X,Y,w=10){
    const t=Math.atan2(Y-y,X-x),d=Math.hypot(Y-y,X-x);
    const A=atelier((x+X)/2,(y+Y)/2,t);
    A.pad(0,0,d+1.2,w+5.4,.155,0xbba585);
    A.pad(0,0,d,w,.21,0x5f5c58);
    for(let k of [-1,1])A.pad(0,k*(w/2-.33),d,.12,.236,0xe2d4b2);
    for(let i=3;i<d;i+=11)A.pad(i-d/2,0,4.66,.14,.238,0xe4c882);
    for(let i=22;i<d-6;i+=42)A.fixture(i-d/2,w/2+1.3,5.3,.16)
   }
   function habitat(x,y,rx,ry,a=0,count=90){
    for(let i=0;i<count;i++){
     const t=rnd()*tau,d=Math.sqrt(rnd()),[u,v]=axis(x,y,rx*cos(t)*d,ry*sin(t)*d,a);
     disk(u,v,3+5*rnd(),2+3*rnd(),.092+.028*rnd(),0,sand,a+t,i%2===0?0xb49775:0xa98b68,9);
     if(i%4===0)tree(u,v,.26+.41*rnd());
     else V.bush(u,v,.28+.46*rnd(),.12,i%3);
     if(i%11===0)V.stone(u,v,.12,.67+rnd()*.92)
    }
   }
   function pavilion(x,y,w,d,f,a,wall,roof=0xbab5a8){
    block(x,y,w,d,f,a,wall,roof);
    const A=atelier(x,y,a);
    A.pad(0,0,w+7,d+12,.14,0xb9a681);
    A.doors(0,d/2+.61,4,.35,3.02);
    A.box(0,d/2+1.8,11,4.7,4.11,.4,wall);
    for(let k of [-1,1]){
     A.box(k*4.88,d/2+3.87,.29,.29,.17,4,0x746c58);
     A.fixture(k*6.54,d/2+4.66,3.16,.18);
     for(let j=0;j<3;j++)tree(...A.xy(k*(w*.5+2.23),d*(.5-j*.5)),.63+rnd()*.28)
    }

   }
   function solarLot(x,y,w,d,a=0){
    parking(x,y,w,d,a);
    const M=atelier(x,y,a);
    for(let k of [-1,1]){
     for(let i=0;i<5;i++)M.box(k*w*.34,(i-2)*d*.2,.33,.37,.26,3.46,rail);
     M.box(k*w*.34,0,8.26,d*.88,3.72,.31,0xa8aaad,0x3b5570);
     for(let i=0;i<14;i++)M.pad(k*w*.34,(i-6.5)*d*.062,8.24,.078,4.07,0x99abb6);
     M.pad(k*w*.34,0,.13,d*.87,4.09,0x9dabb1)
    }
   }
   function insideArc(x,y,rx,ry,t1,t2,z,h,depth,c,windows=true){
    const n=Math.ceil(Math.abs(t2-t1)*Math.max(rx,ry)/2.25);
    const p=(t,d,H)=>[x+(rx+d)*cos(t),y+(ry+d)*sin(t),H];
    for(let j=0;j<n;j++){
     const a=t1+(t2-t1)*j/n,b=t1+(t2-t1)*(j+1)/n;
     quad(p(a,0,z+h),p(a,depth,z+h),p(b,depth,z+h),p(b,0,z+h),c);
     if(h>.41)quad(p(a,0,z),p(a,depth,z),p(b,depth,z),p(b,0,z),0xb6a287);
     for(let d of [0,depth]){
      withFinish(windows?14:7,()=>quad(p(a,d,z),p(b,d,z),p(b,d,z+h),p(a,d,z+h),windows?0x688093:c));
      if(windows){
       const [u,v]=p(a,d,z);slab(u,v,j%4===0?.42:.159,.212,z,h,j%4===0?0xc3aa7d:0x364249,a)
      }
     }
     if(j===0||j===n-1){
      let t=j===0?a:b;quad(p(t,0,z),p(t,depth,z),p(t,depth,z+h),p(t,0,z+h),c)
     }
    }
   }
   if(id==='northlv'){
    // Concentric solar shade rings on the broad plain north of the city.
    disk(0,0,250,222,.087,0,sand,0,sand,97);
    const accent=0xb49670;
    for(let k of [-1,1]){
     const a=k===1?0:pi;
     for(let j=-1;j<=1;j++){
      let t=a+j*.735;
      crescent(0,0,170,28,3+(j===0?1:0),t-.316,t+.316,pearl);
      arc(0,0,138,12,.179,0,0xcbb895,t-.32,t+.32);
      link(121*cos(t),121*sin(t),161*cos(t),161*sin(t),8,0xcab79b,.203);
      for(let i=0;i<10;i++){
       const b=t-.28+i*.061;
       tree(146*cos(b),146*sin(b),.74+.24*rnd())
      }
     }
     arc(0,0,206,16,.145,0,0xbca47e,a-1.33,a+1.33);
     arc(0,0,206,10,.184,0,road,a-1.33,a+1.33);
     for(let j=0;j<46;j++){
      let t=a-1.33+j*2.66/46;
      arc(0,0,206,.21,.217,0,0xf3db9d,t,t+.024);
      tree(196*cos(t),196*sin(t),.76+.3*rnd())
     }
     for(let j of [-1,1]){
      drive(k*49,j*200,0,j*200);
      pavilion(k*48,j*153,44,22,2,j>0?pi-.28*k:.28*k,pearl,0x7e9399);
      link(k*41,j*115,k*91,j*111,5,0xcab390,.27)
     }
     solarLot(245*k,-29,41,104,.01);
     drive(207*k,-45,223*k,-45,8);
     habitat(237*k,91,53,78,0,124);habitat(k*192,-150,68,67,.14,92);
     pavilion(k*65,-99,58,19,3,.08*k,accent);
     avenueBed(k*15,37,8,k);
     V.banner(k*25,38,17.3,k>0?'US':'NV',4.5);
     plaque(k===1?'SPACE ACADEMY':'NORTH LAS VEGAS',k*15.65,55.88,.29,7.75,-k*.12);

    }
    drive(0,199,0,405,16);drive(-123,405,122,405);
    disk(0,201,21,21,.236,0,road);
    disk(0,201,13,13,.259,.45,0xa5835b,0,0x838750);
    lawnRing(0,201,8,5);
    avenue(0,106,0,176,8,13);
    tile(0,63,139,93);
    tile(0,-6,228,83,.22);
    // Oval atrium and split, deeply shaded academic wings.
    const cx=0,cy=-9,rx=34,ry=29;
    disk(cx,cy,rx,ry,.269,.71,0xc2af93);
    withFinish(14,()=>disk(cx,cy,rx,ry,.98,24.7,0x5a7183,0,rail,104));
    for(let i=0;i<88;i++){
     let t=tau*i/88;
     alloy(cx+rx*cos(t),cy+ry*sin(t),.233,.258,.84,24.93,i%4?0x364449:0x9c8467)
    }
    for(let j=1;j<=4;j++){
     insideArc(cx,cy,rx,ry,0,tau,j*5.2,.41,.94,0xa3865e,false)
    }
    for(let k of [-1,1]){
     const W=atelier(k*69,-10,-k*.13);
     withFinish(14,()=>W.box(0,0,75,37,.22,17.2,0x4f7487));
     for(let j=0;j<4;j++)W.box(0,0,77,39,j*4.37+4.23,.59,pearl);
     for(let j=-16;j<=16;j++){
      W.box(j*2.21,18.72,.15,.69,.17,17.53,0x5e5951);
      if(j%3===0)W.box(j*2.21,18.91,.69,1.47,.26,17.72,pearl)
     }
     W.box(0,0,81,43,17.98,1.28,pearl,0xb6b9b1);
     W.box(0,0,64,16,19.26,.59,0xb5bab3,0x466282);
     for(let j=-12;j<=12;j++)W.pad(j*2.51,0,.07,15.9,19.86,rail);
     W.doors(0,18.82,5,.24,3.59);
     for(let j=0;j<6;j++){
      let x=k*(42+j*9);
      garden(x,20,7.93,4.53);
      tree(x,20,.73+.44*rnd());
      V.bollard(x,23,.23)
     }
     for(let i=0;i<4;i++){
      const [x,y]=[k*(16+i*6.18),13-i*2];
      const rise=u=>-9+37*Math.sqrt(1-(u/46)**2);
      const m=22+i*6.76,b=18+i*6.85;
      bar(x,y,.28,k*m,rise(m),26.86,.55,pearl);
      bar(x,y,.28,k*b,rise(b),26.86,.31,accent)
     }
    }
    disk(0,-9,35,30,25.66,.73,0x8e765c,0,0x7591a3,88);
    for(let j=0;j<3;j++)insideArc(0,-9,17+j*10,13+j*8,0,tau,25.42+j*.54,.98,10.16,pearl,false);
    dome(0,-9,18,13,5.86,0x526f87,0,26.22,56,12);
    for(let j=0;j<50;j++){
     const t=j*tau/50,px=(r,z)=>[r*cos(t),-9+.866*r*sin(t),z];
     V.beam(px(27,26.54),px(46,27.68),.089,rail)
    }
    for(let j=-1;j<=1;j++)V.doors(j*6.6,20.44-.0155*(j*6.6)**2,4,.69,3.83);
    for(let i=0;i<4;i++)marble(0,22+i*.7,22+i,.76,.21,.59-i*.119);
    alloy(0,23.61,25,7.9,5,.57,0x43566a);
    alloy(0,27.52,24.5,.33,5.41,1.66,0x374954);
    signage('NORTH LAS VEGAS',0,27.72,6.24,16,.85,0,0xf4e9d0);
    for(let k of [-1,1])alloy(k*11.6,26.7,.28,.29,.23,4.81,accent);
    // Armillary sphere at the crossing of the two shaded walks.
    const J=atelier(-37,59);
    disk(-37,59,15.8,15.8,.29,.29,0xbb9c77,0,0xd4c4ac,60);
    disk(-37,59,12.8,12.8,.58,.47,0x827156,0,0x282e34,60);
    arc(-37,59,12.3,.136,1.064,.02,0xffc060);
    disk(-37,59,.86,.86,1.05,9.17,0x7e6c4d);
    for(let j=0;j<4;j++){
     const a=j*.82+.2,b=1.2-j*.233,r=9.42-j*.74;
     const path=t=>[r*(cos(t)*cos(a)-sin(t)*cos(b)*sin(a)),r*(cos(t)*sin(a)+sin(t)*cos(b)*cos(a)),10.08+r*sin(t)*sin(b)];
     for(let i=0;i<78;i++){
      const p=path(i*tau/78),q=path((i+1)*tau/78);
      withFinish(j%2?12:13,()=>J.beam(p,q,j%2?.22:.14,j%2?0xb88b58:0xacaea9,8))
     }
    }
    withFinish(13,()=>{
     let last=oval(-37,59,.025,.025,7.43,0,37);
     for(let i=1;i<=23;i++){
      const t=pi*i/23-pi/2,r=2.65*cos(t),next=oval(-37,59,r,r,10.08+2.65*sin(t),0,37);
      connect(last,next,0x9caab2);last=next
     }
    });
    for(let i=0;i<24;i++){
     const a=i*tau/24;

     if(i%2===0)J.bollard(14.8*cos(a),14.8*sin(a),.58)
    }
    for(let k of [-1,1])for(let j=0;j<6;j++){
     if(k===1)continue;
     const x=-37+20*k,y=39+j*8.6;
     garden(x,y,4.25,6.9,.299,.82);
     if(j%2===0)tree(x,y,.65+rnd()*.3)
    }
    J.seat(-8,19,.26,3.57);J.seat(0,19,.26,3.57);
    for(let i=0;i<21;i++){
     let x=-75+i*7.5;
     const [u,v]=[x,118-19*(x/78)**2];
     if(Math.abs(x)>19)tree(u,v,.83+rnd()*.45)
    }
    link(-245,85,-227,-82,8,paver,.17);link(245,85,227,-82,8,paver,.17);
    for(let k of [-1,1]){
     let y=k*81;
     drive(k*222,-36,k*228,36);
     for(let j=0;j<6;j++){
      let x=k*(37+j*10),v=-58-6*sin(j*.72);
      garden(x,v,8.62,6.46,.181,.71);
      if(j%2===1)tree(x,v,.72+rnd()*.22)
     }
     motorcar(k*204,-21,.208,k>0?0:pi,0xb29f8d);
     tile(k*60,62,28,49,.195);
     habitat(k*110,128,32,27,0,56);

    }
    avenue(72,78,132,19,9,6);
    habitat(84,53,28,25,.17,94)
   }
   else if(id==='mesquite'){
    // Sandstone strata, sloped paths and stepped courtyard buildings in the
    // washes northwest of Mesquite. The warm roofs recede floor by floor.
    const terra=0xa46143,apricot=0xd5a077,dune=0xf0dbb4,clay=0x934d37;
    const rockBands=[0xad7754,0xa26042,0x89523e,0xb97850,0xc38865,0xe4b17c];
    function outcrop(x,y,w,d,h,rot){
     const n=21;
     let ring;
     for(let j=0;j<7;j++){
      const ring2=[];
      for(let i=0;i<n;i++){
       const t=i*tau/n,v=(1.02-j*.108)*(1+.099*sin(t*3)+.044*sin(t*9)+.028*rnd());
       ring2.push(axis(x,y,w*v*cos(t)-j*.036*w,d*v*sin(t),rot,.03+h*(j/6)*(.87+.066*sin(t*5)+.06*rnd())))
      }
      if(ring)withFinish(15,()=>connect(ring,ring2,rockBands[j-1]));
      ring=ring2
     }
     for(let j=0;j<n;j++)tri(ring[j],ring[(j+1)%n],[x,y,h*.89],0xbd8c61)
    }
    function terrace(x,y,s,n,a,w=67,d=45){
     const A=atelier(x,y,a);
     A.pad(0,0,w+4,d+3,.21,0xcc936d);
     for(let j=0;j<n;j++){
      const u=-s*j*2.41,v=-j*1.42,H=5.36*j+.19;
      let breadth=w-5.22*j,dep=d-j*3.14,front=v+dep*.5;
      withFinish(14,()=>A.box(u,v,breadth,dep,H,4.76,0x6a8182));
      withFinish(15,()=>{
       A.box(u,v,breadth+3,dep+2.8,H+4.54,.87,rockBands[(j+3)%6],0xdcb593);
       A.box(u,v,breadth+3.2,dep+3,H+5.37,.061,dune);
       A.box(u+s*(breadth*.5-.27),v,1.17,dep+1,H,4.75,apricot)
      });
      for(let b=-breadth/2+1.09;b<breadth/2-.48;b+=1.87){
       A.box(u+b,front+.14,.113,.42,H,4.67,0x4c3f34);
       if((b*s)>breadth*.09)withFinish(12,()=>A.box(u+b,front+.48,.25,1.1,H+.02,4.57,0xac7444))
      }
      if(j>0){
       A.box(u,front+2.71,breadth-.39,1.6,H+.1,.66,0xb28c63);
       for(let b=-breadth/2+1;b<breadth/2-1;b+=.83)A.bush(u+b,front+2.71,.47+.45*rnd(),H+.76,b>0?3:0);
       A.box(u,front+1.96,breadth-.21,.055,H+.91,.088,0x48352b);
       for(let b=-breadth/2+1;b<breadth/2;b+=3.8)A.box(u+b,front+1.96,.05,.061,H,.98,0x45342b)
      }else{
       A.doors(0,front+.53,4,.27,3.33);

      }
      if(j===n-1){
       for(let i=0;i<4;i++)A.box(u,v-d*.22+i*2.58,breadth*.69,2.27,H+5.44,.24,0xaf9a7a,0x476578);
       A.box(u,v+dep*.29,breadth*.6,1.31,H+5.44,.62,0xc48551);
       for(let i=0;i<35;i++)A.bush(u+(rnd()-.5)*breadth*.56,v+dep*.29,.53,H+6.06,0)
      }
     }
    }
    disk(4,-24,213,208,.085,0,sand,0,sand,81);
    tile(0,27,151,116,.23,0xd6b792);
    for(let k of [-1,1]){
     terrace(k*46,-17,k,5,-k*.073,69,53);
     marble(k*10.9,-12,2.81,39,.2,23.18,terra);
     marble(k*10.7,7.76,3.53,.79,.16,23.48,dune);
     for(let j=0;j<10;j++)terracotta(k*10.71,8.17,3.58,.18,1.41+2.11*j,.081,0x89402f);
     terrace(k*129,-65,k,3,.04*k,65,39);
     terrace(k*57,-113,k,3,-.13*k,83,28);
     avenueBed(k*11.73,19,8,k);
     V.banner(26*k,25,15.44,k>0?'NV':'US',4.2);
     garden(k*42,29,26,7.81);
     for(let j=0;j<4;j++){
      const u=k*(32+7*j);
      tree(u,29,.83+.23*rnd());
      V.bollard(u,24.61,.25)
     }

     for(let j=0;j<4;j++){
      const u=k*(107+j*32),v=-138-23*sin(j*1.16);
      outcrop(u,v,41,21,11+j*1.1,.32*k);
      habitat(u,v,44,23,.32*k,48)
     }
     drive(k*6,181,k*138,127,11);
     drive(k*138,127,k*192,72,11);
     drive(k*192,72,k*176,-106,11);
     drive(k*176,-106,k*109,-115,8);
     habitat(192*k,14,24,94,-.11*k,126);
     solarLot(65*k,116,66,53,-.32*k);
     link(41*k,89,103*k,71,6,0xd0b796,.181);
     pavilion(k*146,97,47,21,2,-k*.47,0xb36b42,0xc08d6a)
    }
    drive(0,177,0,319,11);
    disk(0,178,21,21,.216,0,0x595753);
    disk(0,178,13,13,.24,.24,0xcf9970,0,0xb89163);
    outcrop(0,178,9,8,6.12,.16);
    // Pedestrian bridge, sandstone reveals and a timber entrance screen.
    pane(0,-22,18.9,7,.24,17.1,0x5b7584);
    V.doors(0,-18.26,8,.29,3.47);
    pane(0,-3,24.4,9.38,8.81,7.2,0x506973);
    for(let z of [8.21,16])marble(0,-3,29.6,12,z,.67,dune);
    for(let j=-11;j<=11;j++)terracotta(j*.874,2,.093,.63,8.89,7.13,0x795139);
    for(let k of [-1,1])for(let i=0;i<13;i++){
     let u=k*(12.4+i*2.22);
     terracotta(u,12.17,.16,9.09,5.22,.63,0x855039);
     if(i%5===1)marble(u,16.1,.29,.33,.23,5.05,0x995838)
    }
    for(let j=0;j<4;j++)alloy(0,8.62+j*2.37,72,.19,5.11,.22,0x614e37);
    withFinish(7,()=>V.box(0,16.23,24,.72,5.23,1.56,0x4c3930));
    signage('MESQUITE',0,16.64,6.04,10.16,.82,0,0xf0cf9e);
    plaque('SPACE ACADEMY',-11.67,53.96,.26,7.41,-.18,terra);
    // Shallow stone-lined arroyo winds past the academic courts.
    let prev;
    for(let i=0;i<=196;i++){
     let s=i/196,u=-111+17*sin(11*s)+7*cos(5*s),v=-22+s*193,w=4+1.7*sin(23*s);
     const row=[fig(u-w-4,v,.19),fig(u-w,v,.228),fig(u+w,v,.228),fig(u+w+4,v,.19)];
     if(prev)for(let j=0;j<3;j++)quad(prev[j],prev[j+1],row[j+1],row[j],j===1?0x846b51:0xb39a78);
     prev=row;
     for(let j of [-1,1]){
      V.stone(u+j*(w*.41+rnd()*4.3),v,.23,.31+rnd()*.5);
      V.bush(u+j*(w+2.21*rnd()),v,.216+.26*rnd(),.22,i%3);
      if(i%14===0)tree(u+j*(w+2),v,.59+.34*rnd())
     }
    }
    for(let v of [23,74]){
     marble(-108,v,48,5,.21,.42,0xb7966a);
     for(let k of [-1,1]){
      alloy(-108,v+k*2.22,47,.12,1.71,.07,0x604936);
      for(let j=0;j<15;j++)alloy(-130+j*3.1,v+k*2.22,.065,.065,.63,1.11,0x705639)
     }
    }
    for(let j=0;j<3;j++)pavilion(-153,-14+j*38,49,21,2,0,0xd2aa79,0xb78f6c);
    // Raked amphitheater and five overlapping tensile sails.
    const H=atelier(109,7);
    disk(109,7,55,55,.18,0,0xcbb38f,0,0xcab28d,81);
    for(let i=0;i<13;i++){
     const r=15.65+i*2.22;
     for(let k of [-1,1]){
      const aisle=Math.asin(2.93/r),a=k>0?.06:.5*pi+aisle,b=k>0?.5*pi-aisle:pi-.06;
      withFinish(15,()=>arc(109,7,r,2.24,.21,.4+.32*i,i%2?0xad6749:0xc08157,a,b,0xcba782));
      withFinish(12,()=>arc(109,7,r+.52,.71,.61+.32*i,.28,0xa77a52,a,b,0x8b5437));
      const x=109+2.52*k,h=.61+.32*i;
      if(i<12){
       bar(x,r+7,h+.92,x,r+9.22,h+1.24,.048,0x81684e);
       bar(x,r+7,h+.19,x,r+9.22,h+.51,.039,0x7a5237)
      }
      alloy(x,r+7,.07,.09,h,.964,0x483d38);
      alloy(x,r+7,.096,.11,h+.96,.063,0xcaa376);

     }
     for(let j=0;j<2;j++){
      const z=.45+.32*i+.16*j,v=r-.56+j*1.11;
      H.box(0,v,6.32,1.14,.21,z-.21,dune);
      H.box(0,v+.52,5.83,.053,z,.021,0xf7d185)
     }
    }
    H.box(0,50,12,16,.2,4.27,0xceb191);
    H.box(0,0,31,14,.21,.83,0x9b6247,0xdfb485);
    H.box(0,-8,34,2,.21,12.68,0xa5623f);
    for(let i=-12;i<=12;i++)H.box(i*1.24,-6.87,.14,.49,.34,12.48,0x6b4534);
    alloy(109,.51,17,.33,3.4,7.57,slate);
    for(let i=-3;i<=3;i++){
     terracotta(109+i*4.37,.4,.78,.34,11.88,.143,0xf8d17c);
     H.box(4.37*i,-6.47,1.4,.44,11.5,.35,0x624632)
    }
    for(let i=0;i<5;i++)marble(109,14+i*.43,16,.45,.22,.8-i*.155,dune);
    signage('MESQUITE',...H.p(0,-6.23,7.27),9.37,.88,0,dune);
    for(let j=0;j<3;j++){
     const d=j*.36-.36;
     const p=(t,m)=>H.p(7.38*cos(t)*cos(d)-m*sin(t)*sin(d),-6.28,7.24+7.38*cos(t)*sin(d)+m*sin(t)*cos(d));
     for(let i=0;i<96;i++){
      const a=i*tau/96,b=(i+1)*tau/96;
      withFinish(10,()=>quad(p(a,2.76),p(b,2.76),p(b,2.78),p(a,2.78),0x76afcf))
     }
     let [x,y,z]=p(.87+j*1.4,2.78);
     withFinish(11,()=>disk(x,y,.112,.081,z-.11,.22,0xf7d185))
    }
    for(let j=0;j<5;j++){
     const t=.135+j*.575,low=t,high=t+.571;
     const fabric=(u,v)=>{
      const a=low+(high-low)*u,r=13.5+v*32.5;
      return H.p(cos(a)*r,sin(a)*r,17.8+2.5*sin(pi*u)+2.8*(v-.3)*cos(u*pi)-5.91*sin(pi*v)*(.74+.17*sin(pi*u))+1.48*sin(a)*(1-v))
     };
     for(let i=0;i<12;i++)for(let k=0;k<18;k++){
      const f=i/12,g=(i+1)/12,m=k/18,n=(k+1)/18;
      withFinish(7,()=>quad(fabric(f,m),fabric(g,m),fabric(g,n),fabric(f,n),j%2?0xe2b47c:0xf0cf9a));
      if(i===0||i===11){
       const a=fabric(i===0?0:1,m),b=fabric(i===0?0:1,n);
       quad(a,b,[b[0],b[1],b[2]-.21],[a[0],a[1],a[2]-.21],0xae7952)
      }
     }
     for(let t of [0,1])for(let u of [0,1]){
      let [x,y,z]=fabric(t,u);
      if(u===1||Math.abs(x-109)>10)bar(x,y,.21,x,y,z+.72,.14,0x79543b);
      else bar(x,y,z,...fabric(t,1),.097,0x564139);
      if(t===0){
       for(let n=0;n<16;n++)bar(...fabric(n/16,u),...fabric((n+1)/16,u),.079,0x754a2c)
      }
     }
    }
    for(let j=0;j<11;j++){
     let u=(j-5)*4.4;

     if(j%2===0)tree(...H.xy(u*2.31,55.4),.76)
    }
    for(let k of [-1,1]){
     H.bollard(k*3.86,45.4,4.49);
     for(let i=0;i<11;i++){
      const u=k*(15+i*11),v=73+9*cos(i*.63);
      garden(u,v,8.88,5,.28,.81);
      if(i%3)tree(u,v,.73+rnd()*.22)
     }
     for(let i=0;i<10;i++){
      const u=k*(16.3+10.62*i),v=143-17.42*(i/10)**2;
      garden(u,v,7.1,4.9,.2,.91);
      if(i%3!==2)tree(u,v,.81+rnd()*.23)
     }
     H.bollard(k*3.86,49.5,4.49);
     for(let j=0;j<6;j++)H.box(k*5.62,43.2+j*2.4,.09,.12,4.4,1.07,0x744f34);
     H.box(k*5.62,49,.14,13,5.47,.11,0xb39465)
    }
   }
   else if(id==='laughlin'){
    // The river towns west of the Colorado inform the rippled hall and
    // narrow reflecting pools. No river channel is added to the parcel.
    const pale=0xe7e3d3,teal=0x286379,indigo=0x365674,steel=0xc0c4bd;
    disk(0,-10,231,207,.091,0,0xbca386,0,0xbca386,93);
    tile(0,-12,219,112,.204,0xc8b698);
    tile(0,75,181,91,.259,0xddd1ba);
    for(let k of [-1,1]){
     for(let i=0;i<3;i++){
      let x=k*(36+i*76),y=-121-23*cos(i*.94);
      pavilion(x,y,65,30,3,-k*.19,pale,0xaab8b3);
      link(x,y+19,x,y+38,6,paver,.19);
      for(let j=0;j<5;j++)tree(x+(j-2)*10,y+26,.75+.13*rnd())
     }
     drive(k*224,-121,k*234,109);
     drive(k*234,109,k*145,179);
     drive(k*145,179,k*6,184);
     drive(k*224,-121,k*144,-179);
     drive(k*144,-179,0,-179);
     motorcar(k*222,-65,.21,-.03,0xb19a85);
     solarLot(k*116,135,68,47,k*.22);
     for(let i=0;i<3;i++)pavilion(k*192,-47+i*55,46,25,i%2+2,.16*k,0xe0c09b,0x9faeac);
     link(k*163,-98,k*163,91,5.14,paver,.18);
     habitat(k*214,142,39,61,k*.41,84);
     habitat(k*159,-161,72,23,-k*.42,103);
     for(let j=0;j<21;j++)tree(k*218,-93+j*10,.7+.27*rnd());
     for(let j=0;j<5;j++){
      const x=k*(16+j*31),v=149+11*sin(j*.73);
      garden(x,v,15,4.12,.214,.63);
      tree(x,v,.78+.33*rnd())
     }
    }
    drive(0,183,0,381,12);drive(-110,381,126,381);
    disk(0,182,19,19,.212,0,road);
    disk(0,182,10,10,.23,.42,0xbca482,0x0,0x7f8354);
    lawnRing(0,182,5,5);
    avenue(0,160,0,124,4,9);
    // Swept curtain wall under three overlapping silver roof crests.
    const wave=(u,t=0,dy=0,dz=0)=>{
     let x=90*u;
     const face=12+10*cos(2*pi*u+.11)-4*u*u;
     const z=18.2+7.8*cos(2*pi*u-.63)+3.8*sin(3*pi*u)+7.1*(1-u*u);
     return [x,face*(1-t)-54*t+dy,z*(1-.41*t)+7*t+4.2*sin(pi*t)+dz]
    };
    for(let i=0;i<122;i++){
     let a=i/61-1,b=(i+1)/61-1;
     const A=wave(a),B=wave(b),C=wave(a,1),D=wave(b,1);
     for(let [u,v] of [[A,B],[C,D]]){
      withFinish(14,()=>quad(u,v,fig(v[0],v[1],.22),fig(u[0],u[1],.22),0x4f7c86));
      withFinish(7,()=>slab(u[0],u[1],i%5?.112:.42,.32,.23,u[2]-.24,i%5?0x495252:pearl));
      for(let z=4.6;z<Math.min(u[2],v[2])-2;z+=5.16){
       let p=(w,h)=>fig(w[0],w[1]+(u===A?.22:-.22),z+h);
       quad(p(u,0),p(v,0),p(v,.21),p(u,.21),i%5?steel:indigo)
      }
     }
     for(let j=0;j<24;j++){
      const t=j/24,s=(j+1)/24;
      const roof=(u,t,z=0)=>wave(u,t,8.9-12*t,z-.75*sin(pi*t));
      const glassStrip=j===5||j===6||j===17||j===18;
      withFinish(glassStrip?1:7,()=>quad(roof(a,t),roof(b,t),roof(b,s),roof(a,s),glassStrip?0x6398a2:pale));
      if(i%2===0)quad(roof(a,t),roof(a,s),roof(a,s,.09),roof(a,t,.09),0xb7b8b9);
      if(i===0||i===121){
       const u=i===0?a:b,[x,y,z]=wave(u,t),l=wave(u,s);
       withFinish(14,()=>quad(wave(u,t),l,[x,l[1],.24],[x,y,.24],0x4f6e80));
       bar(x,y,.27,x,y,z,.16,steel)
      }
     }
     const rear=(u,z=0)=>wave(u,1,-3.1,z);
     quad(rear(a),rear(b),rear(b,-.87),rear(a,-.87),steel);
     quad(rear(a,-.87),rear(b,-.87),wave(b,1,0,-.87),wave(a,1,0,-.87),pale);
     const roof=(u,z=0)=>wave(u,0,8.9,z);
     quad(roof(a),roof(b),roof(b,-1.56),roof(a,-1.56),pearl);
     withFinish(12,()=>quad(roof(a,-1.56),roof(b,-1.56),wave(b,0,0,-1.56),wave(a,0,0,-1.56),0xb78961));
     for(let t of [3.88,6.18])quad(wave(a,0,t,-1.59),wave(b,0,t,-1.59),wave(b,0,t+.18,-1.59),wave(a,0,t+.18,-1.59),0xf7d185);
     if(i%9===2){
      const [x,y,z]=A;
      bar(x,y+.63,.19,x+2.1,y+6,z-1.49,.31,steel);
      bar(x,y+.63,.19,x-.91,y+3,z-1.63,.26,teal)
     }
    }
    for(let j=-2;j<=2;j++){
     const [x,y]=wave(j*6.57/90);
     atelier(x,y,-.17*j).doors(0,.77,4,.262,3.7)
    }
    // Glazed eyebrow and a walk on each side of a shallow water garden.
    alloy(-1,26,32,9,5,.48,pale);
    alloy(-1,30.1,31,.92,5.34,1.91,teal);
    signage('LAUGHLIN',-1,30.59,6.27,15,1.04,0,0xf4e9d6);
    for(let k of [-1,1])bar(-1+14*k,29,.23,-1+14*k,29,5,.238,steel);
    let prev;
    for(let i=0;i<=98;i++){
     const t=i/98,v=39+53*t,x=1.7*sin(t*pi*2),r=7.65+7.6*sin(t*pi);
     const row=[fig(x-r-.44,v,.39),fig(x-r,v,.31),fig(x+r,v,.31),fig(x+r+.44,v,.39)];
     if(prev)for(let m=0;m<3;m++)withFinish(m===1?5:7,()=>quad(prev[m],prev[m+1],row[m+1],row[m],m===1?0x407783:0xb5a68c));
     if(i%7===0)for(let k of [-1,1])V.bollard(x+k*(r+.91),v,.27);
     prev=row
    }
    for(let v of [39,92])alloy(0,v,16,.39,.272,.18,0xbfa57a);
    for(let k of [-1,1]){
     for(let j=0;j<7;j++){
      let v=35+j*9.24;
      const u=k*(22+5.81*sin(j*pi/6));
      garden(u,v,8.2,8.64);
      if(j%2===0)tree(u,v,.68+.18*rnd());
      V.seat(u,v+4.61,.273,3.7);
      V.bollard(u-4.68*k,v,.27)
     }

     V.banner(k*35,38,18,k>0?'US':'NV',4.6);
     for(let j=0;j<8;j++){
      const x=k*(46+j*5.6),v=36+5*sin(j*.56);
      garden(x,v,5,3.39,.28,.78);
      if(j%3===1)tree(x,v,.67+.15*rnd())
     }
    }
    // A copper-tiled planetarium and its blue glass base.
    const C=atelier(-125,25),domeX=-125,domeY=25;
    tile(-123,52,74,123,.226,0xd4c4a9);
    withFinish(14,()=>disk(domeX,domeY,27,27,.25,9.1,0x376077,0,pearl,94));
    arc(domeX,domeY,26,7,9.23,1.14,pearl);
    arc(domeX,domeY,27.54,1.25,4.24,.49,0x236074);
    for(let i=0;i<64;i++){
     const t=tau*i/64;
     C.box(27*cos(t),27*sin(t),.19,.21,.26,9,0x493e36)
    }
    const cap=(a,b,dr=0)=>C.p((25+dr)*cos(a)*cos(b),(25+dr)*sin(a)*cos(b),10.34+(23+dr)*sin(b));
    for(let j=0;j<22;j++)for(let i=0;i<62;i++){
     const a=i*tau/62,b=(i+1)*tau/62,s=j*pi/44,t=(j+1)*pi/44;
     withFinish(12,()=>quad(cap(a,s),cap(b,s),cap(b,t),cap(a,t),[0xbe8657,0xc89363,0xc08958][(i+2*j)%3]));
     if(j%4===1)quad(cap(a,s,.08),cap(b,s,.08),cap(b,s+.003,.08),cap(a,s+.003,.08),0x6d5035);
     if(i%3===0)quad(cap(a,s,.07),cap(a,t,.07),cap(a+.004,t,.07),cap(a+.004,s,.07),pearl)
    }
    C.doors(0,27.37,6,.29,3.24);
    C.box(0,29,17,7,4.41,.55,pearl);withFinish(7,()=>C.box(0,32.3,16,.52,4.92,1.52,teal));
    signage('PLANETARIUM',...C.p(0,32.6,5.75),10,.72,0,white);
    for(let k of [-1,1]){
     C.box(k*7,31.68,.36,.38,.23,4.28,steel);
     for(let j=0;j<6;j++){
      const v=35+j*8.19,u=k*11.6;
      garden(domeX+u,domeY+v,6.8,7.29,.25);
      C.bollard(u-k*4,v,.26);
      if(j%2===1)tree(...C.xy(u,v),.66+.29*rnd())
     }

    }
    for(let j=0;j<7;j++){
     arc(domeX,domeY,33+j*5.4,.087,.268,0,0x9b7953,.9,2.26);
     disk(...C.xy((j%2?1:-1)*(3.71+j*.16),33+j*5.4),.78,.78,.266,.05,j%2?teal:bronze)
    }
    pavilion(124,-6,62,32,3,.08,pale,0x83a39c);
    for(let i=0;i<3;i++)pavilion(126,27+i*29,61,17,2,-.09,0xd7c8ad);
    plant(165,99,108,86,48,12,.74);
    for(let k of [-1,1]){
     habitat(242*k,-46,18,147,.08,137);
     for(let i=0;i<8;i++){
      const u=k*(48.72+7.21*sin(i*.846)),v=46.34+i*9.47;
      garden(u,v,11.4,8.25,.289);
      if(i%2===1)tree(u,v,.84+rnd()*.29);
      V.bollard(u-6.23*k,v,.28);
      V.seat(u,v+4.26,.275,4.4);
      if(i%2===0)garden(k*83,v,7.49,6.01,.299,.97);
      tree(k*83,v,.74+rnd()*.26)
     }
     for(let i=0;i<11;i++){
      const u=k*(98-i*8.11),v=-91+sin(i*.53)*9;
      garden(u,v,6.59,8.2,.172,.94);
      if(i%2)tree(u,v,.91+rnd()*.24)
     }
    }
   }
   else if(id==='nellis'){
    // A civilian flight gallery and open-air sailplane court, aligned with
    // the diagonal open ground at the illustrative Clark County location.
    const red=0xb5482c,silver=0xc0c6ca,blue=0x25445d,linen=0xe8e5da;
    tile(-31,0,408,288,.103,0xb8a991);
    tile(0,47,187,99,.244,0xd1bfa7);
    V.pad(-11,-37,177,77,.128,sand);
    // Alternating steep clerestories and ribbed folded roofs.
    for(let j=0;j<4;j++){
     const X=-57+j*38,A=atelier(X,-34);
     const roof=(u,v,z=0)=>A.p(u,v,18.8+(u+19)*.327+1.8*(v/35)+z);
     for(let i=0;i<25;i++){
      const a=-19+i*1.52,b=a+1.52;
      withFinish(7,()=>{
       quad(roof(a,-38),roof(b,-38),roof(b,43),roof(a,43),linen);
       quad(roof(a,-38,-1.06),roof(b,-38,-1.06),roof(b,43,-1.06),roof(a,43,-1.06),0xb8aa95);
       quad(roof(a,43),roof(b,43),roof(b,43,-1.06),roof(a,43,-1.06),silver);
       quad(roof(a,-38),roof(b,-38),roof(b,-38,-1.06),roof(a,-38,-1.06),silver)
      });
      quad(roof(a,-38),roof(a,43),roof(a,43,.13),roof(a,-38,.13),0x6c7981);
      if(i%3===1)quad(roof(a,37,-1.065),roof(b,37,-1.065),roof(b,37.21,-1.065),roof(a,37.21,-1.065),0xf7d185);
      for(let k of [-1,1]){
       const v=k*33;
       withFinish(14,()=>quad(roof(a,v,-1.03),roof(b,v,-1.03),A.p(b,v,.22),A.p(a,v,.22),0x49647a));
       A.box(a,33.22*k,.15,.55,.22,roof(a,v,-1.2)[2],0x39474e);
       for(let z=4.86;z<roof(a,v,-1.31)[2];z+=5.32)A.box((a+b)/2,k*33.04,1.54,.5,z,.226,0x626e77)
      }
     }
     for(let k of [-1,1]){
      const x=19*k;
      const side=(v,b)=>b?roof(x,v,-1.05):j<3&&k>0?A.p(x,v,roof(-19,v)[2]):A.p(x,v,.23);
      if(k===1||j===0){
       withFinish(14,()=>quad(side(-33,0),side(33,0),side(33,1),side(-33,1),blue));
       for(let i=0;i<=16;i++){
        let v=-33+i*4.125,h=side(v,0)[2];
        A.box(x,v,.41,.21,h,side(v,1)[2]-h,0x50636e)
       }
      }
      withFinish(7,()=>quad(roof(x,-38),roof(x,43),roof(x,43,-1.06),roof(x,-38,-1.06),linen))
     }
     const end=j===3?1:0;
     for(let v of [-8,14,36]){
      if(j!==2||v<35)A.box(-18.9,v,.77,.84,.17,roof(-19,v,-1)[2],0x9a4324);
      if(end)A.box(19,v,.77,.84,.17,roof(19,v,-1)[2],red)
     }
     withFinish(7,()=>{
      A.beam([-19,38,j===2?5.5:.23],[13,38,roof(13,38,-.95)[2]],.38,red,8);
      A.beam([-18,38,roof(-18,38,-1)[2]],[19,38,j===1?5.5:.23],.28,red,8);
      A.beam([-19,38,roof(-19,38,-1.48)[2]],[19,38,roof(19,38,-1.48)[2]],.52,red,8)
     });
     for(let i=0;i<11;i++){
      const a=-17+i*3.09,b=a+2.94;
      for(let row=0;row<11;row++){
       const y=-28+row*4.87,Y=y+4.66;
       withFinish(1,()=>quad(roof(a,y,.19),roof(b,y,.19),roof(b,Y,.19),roof(a,Y,.19),0x335675));
       quad(roof(a,y,.19),roof(b,y,.19),roof(b,y),roof(a,y),0x7c8a93);
       quad(roof(a,y,.19),roof(a,Y,.19),roof(a,Y),roof(a,y),0x7c8a93)
      }
     }
     if(j===1||j===2)A.doors(j===1?11:-11,33.42,7,.22,3.98);
     else A.doors(1,33.47,5,.22,3.74)
    }
    alloy(0,4,39,11,5.11,.61,0xb34e31);
    alloy(0,9.13,39,.66,5.58,2.12,blue);
    signage('FLIGHT GALLERY',0,9.51,6.62,18.81,1.26,0,0xf3eee3);
    for(let k of [-1,1]){
     alloy(k*18.36,8.74,.42,.44,.23,4.94,0x8d4431);
     for(let j=0;j<6;j++){
      let u=k*(24.1+j*9.4);
      garden(u,18,8.89,6.18,.286);
      V.seat(u,21.64,.28,2.7);
      if(j%2===1)tree(u,18,.59+.18*rnd())
     }
     V.banner(k*23,25,16,k>0?'NV':'US',4.3);
     avenueBed(k*15,32,7,k);

     for(let i=0;i<13;i++)V.pad(k*11.34,25+5.2*i,.159,3,.27,0xeeb879);
     V.pad(k*10.87,50,.072,78,.269,0x775538);
     V.pad(k*10.54,50,.069,78,.271,0xaa6f3e);
     for(let j=0;j<5;j++)V.bollard(k*10.09,35+j*11,.27)
    }
    plaque('CLARK COUNTY',-21.66,48,.26,10.42,.16,red);
    // Open-air teaching exhibit. An unpowered glider is supported from
    // two tapered pedestals beneath the wing roots.
    const G=atelier(118,50,-.17);
    tile(118,60,95,114,.219,0xc3b199);
    disk(118,50,21.3,21.3,.26,.41,0xc1b39c,0,0x646c70,77);
    arc(118,50,19.32,.117,.701,0,0xffc060);
    for(let j=0;j<3;j++)arc(118,50,23+j*3.58,.063,.247,0,0x8e7c59);
    const fuselage=(v,r,d,z)=>Array.from({length:22},(_,i)=>G.p(r*cos(i*tau/22),v,z+d*sin(i*tau/22)));
    const body=[[-12.65,.11,.13,6.28],[-12,.33,.31,6.19],[-4,.47,.45,5.98],[1,.95,.74,5.68],[4,1.16,1.12,5.53],[7,1.06,.92,5.43],[8.6,.69,.69,5.35],[9.31,.16,.19,5.31],[9.38,.05,.054,5.31]];
    for(let j=0;j<body.length-1;j++)withFinish(7,()=>connect(fuselage(...body[j]),fuselage(...body[j+1]),j===7?red:pearl));
    withFinish(13,()=>dome(...G.xy(0,4.03),1.021,3.47,1.33,0x426077,-.17,6.13,36,8));
    for(let k of [-1,1]){
     withFinish(7,()=>G.box(k*3.54,1.86,.54,1.18,.62,5.37,slate));
     G.box(k*3.54,1.86,1.92,2.23,.69,.56,red);
     for(let i=0;i<48;i++){
      const section=t=>{
       const x=k*(.64+16.87*t),y=1.76-2.15*t,w=2.4-1.62*t,h=5.84+1.2*t+.51*t**5;
       return [G.p(x,y+w,h),G.p(x,y+.51*w,h+.28),G.p(x,y-.72*w,h+.069),G.p(x,y-w,h),G.p(x,y,h-.16)]
      };
      const a=section(i/48),b=section((i+1)/48);
      withFinish(7,()=>connect(a,b,i>44||i===41?red:linen))
     }
     const p=(x,v,z)=>G.p(k*x,v,z);
     quad(p(.14,-11.82,6.25),p(.14,-9.36,6.24),p(.09,-11.08,10.16),p(.09,-12.64,10.27),red);
     quad(p(.06,-12.62,10.18),p(4.36,-12.68,10.24),p(4.48,-11.91,10.3),p(.07,-10.88,10.19),linen)
    }
    for(let v of [2.46,4,5.41]){
     const r=Math.sqrt(1-((v-4.03)/3.47)**2);
     const p=t=>[r*1.051*cos(t),v,6.13+1.35*r*sin(t)];
     for(let m=0;m<17;m++)G.beam(p(m*pi/17),p((m+1)*pi/17),.028,0x667588)
    }
    for(let j=0;j<32;j++){
     const a=tau*j/32;
     G.box(18.16*cos(a),18.16*sin(a),.051,.051,.68,1.02,slate);
     if(j%4===0&&j!==8)G.bollard(20.62*cos(a),20.62*sin(a),.68)
    }
    arc(118,50,18.16,.075,1.67,.05,0x5e6569);
    withFinish(7,()=>G.box(0,18.17,10.44,.23,.72,1.05,slate));
    signage('SAILPLANE',...G.p(0,18.34,1.25),6.42,.49,-.17,0xf1e3c2);
    for(let k of [-1,1]){

     G.seat(k*12.67,26.33,.248,4.7);
     for(let j=0;j<6;j++){
      const u=k*(26.44-j*1.85),v=17+j*8;
      garden(118+u,50+v,6.18,6.92,.261,.78);
      if(j%2===1)tree(118+u,50+v,.8);
      G.bollard(u-k*3.71,v,.27)
     }
    }
    // A long open truss frames a sky-lit display court.
    for(let k of [-1,1]){
     const x=118+k*35;
     for(let y of [14,41,68]){
      alloy(x,y,.81,.91,.24,15.77,red);
      bar(x,y,5,x-k*9.4,y,15.96,.28,red);
      bar(x,y,6,x+k*5.77,y,15.96,.22,red)
     }
     alloy(x-k*2,41,18.4,59,16,.67,linen);
     for(let j=0;j<19;j++)alloy(x-k*2,13+j*3.02,18,.15,15.76,.24,slate);

    }
    for(let j=0;j<3;j++){
     const x=-186+j*93;
     pavilion(x,-117,81,37,2,0,linen);
     pavilion(-176,-45+54*j,98,33,2,0,silver)
    }
    for(let j=0;j<2;j++)pavilion(117,-38-j*58,64,38,3,0,linen);
    solarLot(-157,117,118,46);solarLot(-52,121,69,43);
    drive(-229,-155,168,-155);drive(-229,-155,-229,164);
    drive(-229,164,167,164);drive(167,-155,167,164);
    drive(-108,-155,-108,163);drive(-108,86,-5,86);
    drive(167,144,260,223);drive(-229,164,-281,284);
    drive(-229,-79,165,-79);
    for(let i=0;i<5;i++){
     const x=-196+i*29;
     motorcar(x,166,.22,-pi/2,[0x767e84,0xc56a49,0x477489][i%3])
    }
    for(let k of [-1,1]){
     const y=k*172;
     habitat(-41,y,195,22,0,153);
     for(let j=0;j<21;j++)tree(-209+j*17.8,y,.71+.18*rnd())
    }
    avenue(2,99,2,156,5,8);
    avenue(27,72,67,72,6,6);
    field(46,121,pi/2,.61);
    for(let k of [-1,1]){
     const X=46+k*30.5;
     for(let j of [-1,1])alloy(X,121+j*3.61,.119,.113,.38,2.38,linen);
     alloy(X,121,.119,7.32,2.76,.112,linen);
     for(let i=0;i<3;i++)marble(46,121+k*(22.1+i*.91),41,.92,.21,.48+i*.49,0xada8a2)
    }
    for(let u of [-86,-58,-35,37,56]){
     for(let i=0;i<4;i++){
      const v=33+i*12;
      garden(u,v,6.9,9.23,.284,.85);
      if(i%2===0)tree(u,v,.65+.23*rnd());
      V.seat(u,v+5.07,.263,2.57)
     }
    }
    for(let i=0;i<7;i++){
     const u=88+i*10.88;
     garden(u,137,9.88,5.82,.23);
     tree(u,137,.79+.14*rnd())
    }
    for(let i=0;i<9;i++)tree(178,-129+32*i,.84+.19*rnd())
   }
   // GOED specifies on-site power generation and water recycling, but
   // identifies no parcel boundaries, technology or layout for the four
   // southern locations. These example utilities belong to the studies.
   const service=(path,w=6.85)=>campusPath(path,w,0x706963,.195,1.38,0xb29b7f);
   const trail=(path,w=3.3)=>campusPath(path,w,0xd7c09c,.159,.47,0xb99d7b);
   function solarBank(x,y,span,n){
    const A=mainPost(x,y,-site.angle*deg),w=span*.5-6.5,d=8.2*n;
    A.walk(0,0,span+9,d+12,.105,0xb8a284);
    A.walk(0,0,6.6,d+11,.146,0x998c78);
    const pitch=w/Math.ceil(w/2.47);
    for(let k of [-1,1]){
     const u=k*(w*.5+4.65);
     for(let j=0;j<n;j++){
      const v=(j-(n-1)*.5)*8.2;
      for(let i=-w*.5+3.21;i<w*.5;i+=9.7)A.box(u+i,v,.18,.34,.13,2.18,0x929898,7);
      A.box(u,v,w,.31,2.14,.18,0x6a6f73,7);
      const panel=(s,t,h=0)=>A.p(s+u,v+t,2.37-t*.39+h);
      for(let b of [-2.5,0]){
       withFinish(1,()=>quad(panel(-w/2,b),panel(w/2,b),panel(w/2,b+2.46),panel(-w/2,b+2.46),j%2?0x304961:0x3b546e));
       quad(panel(-w/2,b,.016),panel(w/2,b,.016),panel(w/2,b+.052,.016),panel(-w/2,b+.052,.016),0xabb4b8)
      }
      for(let t=0;t<w+.1;t+=pitch){
       const s=t-w*.5;
       quad(panel(s,-2.55,.015),panel(s+.062,-2.55,.015),panel(s+.062,2.5,.015),panel(s,2.5,.015),0x9daeb3)
      }
      for(let b of [-2.5,2.46])quad(panel(-w/2,b),panel(w/2,b),panel(w/2,b,-.14),panel(-w/2,b,-.14),0x788085)
     }
     // Inverter cabinets flanking a clear maintenance aisle.
     for(let i of [-1,1]){
      const a=k*6.9,b=i*(d*.5+2.9);
      A.box(a,b,6.85,3.85,.1,.29,0xbab2a6,3);
      A.box(a,b,5.79,2.82,.39,2.68,0xc3c7bf,7);
      A.box(a,b,6.06,3.12,3.05,.22,0x959b96,7,0xdcddd5);
      for(let j=-2;j<=2;j++){
       A.face(a+j*1.03,b+1.432,.83,.69,2.08,0x999f9b,7);
       A.face(a+j*1.03,b+1.45,.71,1.67,.88,0x566164,7)
      }
     }
    }
   }
   function reuse(x,y,a){
    const Q=mainPost(x,y,a),concrete=0xbfb7a6,metal=0x718080;
    Q.walk(0,0,112,77,.12,0xb4a189);
    Q.walk(0,-.5,99,62,.163,0xbab8aa);
    for(let side of [-1,1]){
     Q.walk(0,side*31,105,7,.176,0x817e74);Q.walk(side*49,0,7,62,.178,0x817e74);
     Q.box(0,side*36.2,110,.49,.12,.89,0xc0a888,15);
     Q.box(side*54,-9,.42,53,.12,.89,0xc0a888,15);
     Q.bed(0,side*37.65,106,1.84,83,.13,.93,0)
    }
    for(let u of [-31,-4]){
     // Two circular basins with raised lips, access walks, hub and rails.
     const z=2.54;
     withFinish(3,()=>disk(...Q.xy(u,-7),12.25,12.25,.17,z-.17,concrete,a,0xd4cfbb,36));
     // The small basins use a fixed glint, avoiding a second scene render.
     withFinish(1,()=>disk(...Q.xy(u,-7),11.28,11.28,z+.012,0,0x467875,a,0x467875,36));
     Q.post(u,-7,1.63,z,.86,metal,16);
     Q.box(u,-7,25,1.91,z+.06,.23,metal,7,0xc9c3b2);
     Q.box(u,-7,2.36,2.24,z+.76,.67,0x9da7a1,7);
     for(let side of [-1,1]){
      Q.box(u,-7+side*.82,24.78,.068,z+1.29,.074,0xd3b878,7);
      for(let j=-4;j<=4;j++)Q.box(u+j*3.07,-7+side*.82,.071,.071,z+.25,1.07,metal,7)
     }
     for(let j=0;j<8;j++)Q.box(u,5.22+.37*j,2.86,.39,.17,z-.17-.29*j,concrete,3);
     for(let i=0;i<3;i++){
      Q.box(u,13.6+i*4.32,21.9,3.73,.17,1.56,concrete,3);
      Q.box(u,13.6+i*4.32,20.91,3.04,1.72,.09,0x6b8982,1);
      for(let j=-2;j<=2;j++)Q.box(u+j*4.2,13.6+i*4.32,.22,3.61,1.81,.23,metal,7)
     }
    }
    for(let u of [19,36]){
     Q.post(u,-13,7.35,.17,6.66,0xb3bcb6,28);
     for(let z of [1.1,3.87,6.61])Q.post(u,-13,7.46,z,.23,metal,28);
     Q.post(u,-13,7.66,6.79,.43,0xd4d6cc,28);Q.post(u,-13,1.34,7.21,.6,metal,16)
    }
    Q.box(27,13.5,32,20,.17,5.83,travertine,15);
    Q.box(27,13.5,33.13,21.1,6,.53,slate,7,0xd5d1c2);
    for(let j=0;j<4;j++){
     const u=15.2+j*7.72;
     Q.box(u,23.6,6.42,.23,.24,4.43,metal,7);
     for(let k=0;k<6;k++)Q.face(u,23.75,6.38,.54+k*.67,.08,0xb4bcb9,7);
     Q.box(u,11.2,5.54,5.7,6.53,1.28,0x939e99,7);
     for(let k=0;k<6;k++)Q.box(u,9.3+.72*k,4.55,.37,7.83,.1,0x525b60,7)
    }
    for(let u of [-45,0,45])Q.lamp(u,26,.17);
    for(let k of [-1,1])for(let j=-3;j<=3;j++)tree(...Q.xy(j*14,k*42.82),.47+.34*rnd())
   }
   function drainage(path,width,count){
    campusPath(path,width,0xab8b6c,.073,2.6,0xbca282);
    campusPath(path,width*.51,0x977a5b,.077);
    for(let j=1;j<path.length;j++){
     const [x,y]=path[j-1],[X,Y]=path[j],a=Math.atan2(Y-y,X-x);
     for(let i=0;i<count;i++){
      const k=i%2?1:-1,t=rnd(),r=k*(width*.5+1.3+11*rnd());
      const u=x+(X-x)*t-sin(a)*r,v=y+(Y-y)*t+cos(a)*r;
      if(i%9===0)tree(u,v,.24+.29*rnd());
      else shrub(u,v,.09,.78+rnd()*1.86,.44+.51*rnd(),i%3)
     }
    }
   }
   // Leave the desert perimeter open; the paths indicate connections
   // into the surrounding landscape rather than a surveyed property line.
   if(id==='northlv'){
    solarBank(154,-306,212,13);
    reuse(-129,-295,-.19);
    service([[0,-199],[0,-244],[-11,-269],[-31,-283],[-76,-289]]);
    service([[0,-244],[56,-229],[137,-224],[161,-230],[161,-248]]);
    service([[-122,405],[-219,403],[-297,347],[-323,217],[-305,69],[-269,-7]]);
    service([[121,405],[272,398],[354,384],[554,380]]);
    service([[262,-28],[313,-39],[337,-144],[315,-287],[264,-309]]);
    for(let k of [-1,1]){
     trail([[k*269,9],[k*288,119],[k*211,205],[k*105,246],[k*16,255]]);
     trail([[k*15,229],[k*19,289],[k*18,393]]);
     trail([[k*217,-35],[k*220,-115],[k*154,-205],[k*46,-213]]);
     for(let j=0;j<14;j++){
      const y=224+j*12.92;
      tree(k*(24+rnd()*3),y,.61+.17*rnd());
      mainPost(k*14,y).bed(0,0,3.61,10,12,.17,.73,0)
     }
     for(let y of [253,297,342,383]){
      const H=mainPost(k*24,y,k*pi/2);
      H.walk(0,0,6.71,5.46);H.bench(0,0);H.lamp(2.37,1.51,.25)
     }
     habitat(k*151,211,48,21,-k*.44,42);
     habitat(k*222,286,82,21,-k*.48,65)
    }
    drainage([[-530,-384],[-457,-296],[-399,-121],[-412,43],[-384,206],[-341,320],[-369,503]],9.3,81);
    drainage([[491,-407],[433,-255],[449,-127],[392,-23],[415,148],[457,243]],7.7,63)
   }else if(id==='mesquite'){
    solarBank(336,22,154,10);
    reuse(-290,31,.38);
    service([[192,72],[231,96],[278,98],[315,92],[366,67]]);
    service([[-188,46],[-209,57],[-222,58],[-247,64]]);
    service([[0,318],[-9,372],[-74,431],[-191,458],[-301,484],[-399,533]],8.34);
    trail([[3,-128],[-9,-198],[-58,-228],[-146,-216],[-231,-170],[-265,-78],[-229,3],[-187,15]]);
    trail([[12,-195],[72,-226],[166,-212],[247,-147],[242,-66],[183,-47]]);
    trail([[-135,133],[-210,176],[-271,182],[-375,112],[-445,48],[-505,46]]);
    trail([[87,153],[165,179],[261,178],[370,200],[459,190]]);
    // Narrow irrigated strips and trees visible southwest of the study.
    for(let [x,y,rx,ry,a] of [[-336,188,63,26,.44],[-257,224,41,21,.37],[-159,302,59,29,.64],[-391,306,84,27,.73],[-308,384,64,18,.84]]){
     const patch=mainPost(x,y,a);
     const edge=t=>patch.p(rx*cos(t)*(1+.08*sin(5*t)),ry*sin(t)*(1+.18*cos(4*t+.78)),.071);
     for(let j=0;j<36;j++){
      const u=j*tau/36,P=edge(u),v=(j+1)*tau/36;
      withFinish(2,()=>tri([x,y,.071],P,edge(v),0x6e874e));
      if(j%3===0)shrub(P[0],P[1],.08,1.6,.74,0)
     }
     for(let k of [-1,1])for(let j=0;j<8;j++){
      const [X,Y]=axis(x,y,rx*(rnd()-.5)*2,k*(ry+6+rnd()*9),a);
      tree(X,Y,.49+.32*rnd())
     }
    }
    drainage([[-529,-249],[-476,-202],[-369,-172],[-207,-253],[-79,-322],[8,-391],[42,-533]],13.3,94);
    drainage([[111,-540],[86,-368],[177,-254],[300,-151],[460,-41],[574,24]],11.7,89);
    drainage([[126,196],[222,236],[324,307],[350,396],[388,543]],8.4,67);
    for(let k of [-1,1])habitat(k*235,-193,49,19,k*.53,55)
   }else if(id==='laughlin'){
    solarBank(-342,-28,167,12);
    reuse(156,280,-.19);
    service([[-229,22],[-268,18],[-304,6],[-356,16]]);
    service([[0,225],[39,237],[74,275],[106,285]]);
    service([[-109,381],[-228,380],[-305,371],[-370,332],[-490,329],[-583,376]]);
    service([[125,381],[231,381],[293,349],[324,258],[305,192],[229,110]]);
    for(let k of [-1,1]){
     trail([[k*20,192],[k*75,207],[k*167,201],[k*235,187],[k*279,123],[k*281,76]]);
     trail([[k*11,200],[k*17,270],[k*16,370]]);
     for(let i=0;i<15;i++){
      const y=201+i*11.9;
      if(k>0&&y>213&&y<252)continue;
      tree(k*(24+2*rnd()),y,.54+.28*rnd());
      for(let t=0;t<8;t++)shrub(k*(10.5+rnd()*2.5),y+t*1.36,.15,1.61,.81+.18*rnd(),0)
     }
    }
    trail([[77,-178],[128,-217],[192,-235],[269,-207],[302,-161],[311,-14],[282,76]]);
    trail([[-142,-179],[-154,-211],[-109,-258],[-12,-287],[96,-272],[194,-234]]);
    drainage([[-501,-154],[-493,-51],[-431,85],[-403,181],[-362,251],[-271,287],[-213,344]],8.16,69);
    drainage([[6,-525],[46,-406],[87,-389],[168,-328],[264,-315],[348,-221],[452,-196]],13.6,94);
    drainage([[573,91],[482,45],[424,10],[357,-9],[329,16],[348,117],[424,197],[558,254]],8.66,77);
    habitat(-144,226,71,19,-.27,61);habitat(-208,313,77,18,.2,72)
   }else if(id==='nellis'){
    solarBank(-363,-33,172,13);
    reuse(103,266,.18);
    service([[-229,-27],[-247,-30],[-278,-60],[-304,-82],[-317,-83]]);
    service([[168,170],[167,214],[166,236],[157,254],[153,278]]);
    service([[260,222],[316,263],[398,307],[487,360],[578,386]]);
    service([[-281,284],[-322,358],[-347,427],[-417,488],[-576,550]]);
    service([[-465,129],[-442,59],[-404,9],[-363,-33],[-322,-75],[-254,-152],[-85,-239],[67,-389],[230,-543]],5.73);
    trail([[-230,91],[-279,119],[-263,206],[-183,225],[-25,223],[82,209],[164,212]]);
    trail([[-256,-147],[-253,-201],[-145,-229],[-38,-236],[73,-225],[176,-193],[204,-131],[191,-62],[168,-51]]);
    trail([[-228,112],[-197,198],[-126,232],[-73,310],[2,351],[134,350],[259,309],[334,267]]);
    // The pair of adjacent rectangular ponds are visible in the aerial.
    // They are existing context, separate from the illustrative reuse yard.
    const pond=mainPost(339,16,-.766);
    pond.walk(0,0,237,175,.104,0xb09e85);
    for(let k of [-1,1]){
     pond.box(k*57.2,0,103.7,154,.127,0,0x999169,6);
     pond.box(k*57.2,0,98.43,148,.136,0,0x737753,5);
     pond.walk(k*57,83,111,4.4,.149,0x998772)
    }
    drainage([[-513,-552],[-460,-427],[-413,-329],[-331,-230],[-307,-179],[-286,-151]],19.6,104);
    drainage([[-524,449],[-468,407],[-435,311],[-421,203],[-393,132],[-386,91]],13.8,79);
    habitat(-232,256,43,19,.27,69);habitat(19,327,69,14,.14,52)
   }
  }else{
   // Illustrative studies for areas with site announcements or parcel maps.
   // These deliberately use local terrain and different campus layouts.
   const dry=['sterling','heritage','eagle'].includes(id);
   const ink=0x303b43, sand=0xd5c1a4,timber=0xaa7049,cream=0xf0eade,slate=0x4d5e70,
     bronze=0xb7855d,alloy=0xc7d0d5,brick=0x96543d,blue=0x446278;
   const V=atelier(0,0);
   function volume(m,x,y,w,d,z,h,c,a=0){
    withFinish(m,()=>slab(x,y,w,d,z,h,c,a))
   }
   function face(m,...args){withFinish(m,()=>quad(...args))}
   function rod(p,q,r,c=alloy,m=7,n=5){
    withFinish(m,()=>V.beam(p,q,r,c,n))
   }
   function stake(x,y,r,h,c,m=7,z=.28){
    withFinish(m,()=>disk(x,y,r,r,z,h,c,0,c,16))
   }
   function bed(x,y,w,d,n,level=.326,a=0,curb=true){
    const {xy,box}=atelier(x,y,a);
    if(curb)withFinish(15,()=>box(0,0,w+.28,d+.28,level-.12,.19,0xcbbba4));
    const z=level+(curb?.078:.008);
    withFinish(dry?6:2,()=>box(0,0,w,d,z,0,dry?0x987255:0x586443));
    for(let j=0;j<n;j++){
     const u=(rnd()-.5)*w,v=(rnd()-.5)*d;
     const [xx,yy]=xy(u,v);
     const k=rnd(),t=dry?(k<.14?2:k<.46?1:k<.78?0:3):(k<.16?2:k<.34?0:3);
     const h=.42+rnd()*.81;
     shrub(xx,yy,z,h*(.84+rnd()*.46),h*(t===2?.92:.44+rnd()*.33),t)
    }
   }
   function grove(x,y,u,v,n,b=11,h=1){
    for(let i=0;i<n;i++){
     const t=rnd(),r=(.74+.58*rnd())*h,a=tau*rnd(),d=rnd()*b;
     const px=x+t*(u-x)+cos(a)*d,py=y+t*(v-y)+sin(a)*d;
     if(dry){
      if(rnd()<.41)trees.push([px,py,2.4*r,1.566,a,.81+rnd()*.25,2]);
      else trees.push([px,py,3.4*r,.898,a,.68+rnd()*.34,1]);
      for(let j=0;j<4;j++)shrub(px+4*cos(a+j),py+4*sin(a+j),.162,1.4,.85,j%3?0:3)
     }else tree(px,py,r)
    }
   }
   function trail(x,y,X,Y,w=6,hue=0xcabfb0,level=.272){
    withFinish(3,()=>link(x,y,X,Y,w,hue,level))
   }
   function lit(x,y,h=.94,z=.34){
    if(h<2)V.bollard(x,y,z);else V.fixture(x,y,h,z);
    lampPool(x,y,h<2?2.56:6.1,h<2?.51:.38)
   }
   function parkway(x,y,X,Y,lanes=2,moving=true){
    const a=Math.atan2(Y-y,X-x),w=lanes*3.62,d=Math.hypot(Y-y,X-x),s=atelier(x,y,a);
    withFinish(3,()=>s.pad(d/2,0,d,w+4.1,.228,0xd4caba));
    withFinish(4,()=>s.pad(d/2,0,d,w,.25,0x585751));
    for(const k of [-1,1])withFinish(9,()=>s.pad(d/2,k*(w/2-.34),d,.094,.259,0xe3dfd7));
    for(let j=3;j<d-2;j+=7.4)withFinish(9,()=>s.pad(j,0,2.84,.096,.26,0xffd488));
    if(!moving)return;
    for(let j=14;j<d-8;j+=29+rnd()*27){
     let side=rnd()>.5?1:-1;
     motorcar(...s.xy(j,1.68*side),.265,a-side*pi/2,[0x203444,0xa6a3a0,0x655555,0xf0e8da,0x96423a][~~(rnd()*5)])
    }
   }
   function publicWay(x,y,X,Y,w=7,n=17,garden=true,z=.334,c=0xd9cbb7){
    const a=Math.atan2(Y-y,X-x)-pi/2,d=Math.hypot(Y-y,X-x);
    const o=atelier(x,y,a);
    trail(x,y,X,Y,w+.67,0xa18c72,z-.016);
    trail(x,y,X,Y,w,c,z);

    if(!garden)return;
    for(let j=0;j<Math.floor(d/12);j++)for(const k of [-1,1]){
     const v=6.3+j*12.05;
     const [bx,by]=o.xy(k*(w/2+2.21),v);
     bed(bx,by,3.42,9.92,52,z-.027,a);
     if(j%3!==1)tree(bx,by,(dry?.64:.87)+rnd()*.326);
     const [fx,fy]=o.xy(k*(w/2+.134),v+.21);
     lit(fx,fy,.95,z-.05);
     if(j%2===1){
      const pt=o.xy(k*(w/2+.85),v-3.64);
      atelier(...pt,a+k*pi/2).seat(0,0,z+.02,2.2)
     }
    }
   }
   function panel(x,y,z,w,h,text,c=ink,a=0){
    const o=atelier(x,y,a);
    withFinish(7,()=>o.box(0,0,w,.46,z,h,c));
    withFinish(11,()=>o.box(0,.241,w,.04,z+.045,.037,0xffc060));
    const [u,v]=o.xy(0,.25);
    signage(text,u,v,z+h*.54,Math.min(w*.91,h*text.length*.338),h*.524,a,0xfff6e5)
   }
   function forecourt(x,y,w,d,n=19,plaza=0xd6cabb,z=.312){
    volume(3,x,y,w,d,z,0,plaza);

    for(let k of [-1,1])for(let j=0;j<4;j++){
     const v=y-d*.414+j*d*.264,u=x+k*(w/2-3);
     let t=atelier(u,v,k*pi/2);
     bed(u,v,4,d*.177,46,z-.01);
     tree(u,v,dry?.72:1.03);
     t.seat(0,2.61,z+.007,3.1);
     lit(u-k*2.57,v+d*.094,3.76,z);
    }
   }
   // A shaded portal cut into a continuous wall. All lettering is placed on
   // the forward face and is visible from both normal and oblique angles.
   function porch(x,y,name,w=19,a=0,c=ink,h=4.92){
    const o=atelier(x,y,a);
    withFinish(14,()=>o.box(0,.61,w-1.2,1.49,.33,h-.43,blue));
    o.doors(0,1.28,4,.36,3.28);
    withFinish(19,()=>o.box(0,2.46,w,5.22,h-.37,.376,timber));
    const [xx,yy]=o.xy(0,5.16);
    panel(xx,yy,h-.087,w,1.46,name,c,a);
    for(let k of [-1,1]){
     withFinish(7,()=>o.box(k*(w/2-.65),4.26,.245,.39,.25,h-.3,0x594c3b));
     const [u,v]=o.xy(k*(w/2-1),4.47);
     lampPool(u,v,4.4,.775)
    }
    for(let j=-4;j<=4;j++)withFinish(11,()=>o.box(w*j*.092,2.49,.045,4.4,h-.402,.041,0xffc060))
   }
   // Ribbon windows shaded by different modules of terra cotta, brick
   // or anodized fins. A second, clear lobby sits behind the fins.
   function cloister(x,y,w,d,f,a=0,c=cream,m=15,interval=4.32,vertical=false){
    const o=atelier(x,y,a),h=f*4.38+1;
    withFinish(14,()=>o.box(0,0,w,d,.235,h,0x65899c));
    withFinish(15,()=>o.box(0,0,w+1.39,d+1.34,.13,.487,0xaa9683));
    const n=Math.round(w/interval),span=w/n;
    for(let j=1;j<=f;j++){
     const z=4.38*j;
     withFinish(m,()=>o.box(0,0,w+(vertical?.51:1.16),d+(vertical?.61:1.72),z,vertical?.58:1.09,c));
     for(let k of [-1,1]){
      withFinish(7,()=>o.box(0,(d/2+.53)*k,w+1.1,1.67,z-.24,.167,0x9c9487));
      if(j===1)withFinish(11,()=>o.box(0,k*(d/2+.82),w-.31,.063,z-.31,.041,0xffc060))
     }
    }
    for(const k of [-1,1]){
     for(let j=0;j<=n;j++){
      let u=(j-n/2)*span;
      withFinish(m,()=>o.box(u,k*d/2,vertical?1.067:.46,vertical?3.42:1.16,.54,h-.477,c));
      if(j===n)continue;
      withFinish(9,()=>o.box(u+span/2,k*(d/2+.025),.083,.197,.46,h-.63,ink));
     }
     withFinish(m,()=>o.box(k*(w/2-.25),0,1.27,d+1,.343,h,c));
     withFinish(m,()=>o.box(0,k*(d/2),w+.75,.54,h,.83,c))
    }
    withFinish(0,()=>o.box(0,0,w+1.1,d+.45,h+.093,.34,0xbdbeb7));
    for(let j=-1;j<=1;j++){
     withFinish(7,()=>o.box(-w*.264+j*3.28,-.08*d,2.71,d*.32,h+.49,1.3,0xbac3c5));
     withFinish(9,()=>o.box(-w*.264+j*3.28,-.08*d,2.24,d*.27,h+1.81,.086,slate));
     withFinish(13,()=>o.box(.18*w,j*.175*d,w*.306,d*.149,h+.48,.276,0x253746))
    }
   }
   function lens(x,y,r,h,d=0,c=white,a=0){
    const base=h+d;
    withFinish(14,()=>disk(x,y,r,r,d,h,blue,0,slate,72));
    withFinish(7,()=>{
     disk(x,y,r+.84,r+.84,base-.5,1.03,c,0,slate,72);
     for(let i=0;i<44;i++){
      let t=i*tau/44;
      slab(x+r*cos(t),y+r*sin(t),.88,.178,d,h,c,t)
     }
    });
    // Telescope dome with a deep equatorial track and open slot.
    for(let i=0;i<68;i++)for(let j=0;j<13;j++){
     const p=(f,t)=>axis(x,y,r*cos(f*pi/26)*cos(t*tau/68),r*cos(f*pi/26)*sin(t*tau/68),a,base+.55+r*.837*sin(f*pi/26));
     const slot=(i>=15&&i<19)||(i>=49&&i<53);
     face(slot?13:7,p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),slot?0x324452:c);
     if((i===15||i===19||i===49||i===53)||i%7===0)rod(p(j,i),p(j+1,i),r*(slot?.018:.005),slot?ink:alloy)
    }
   }
   function cluster(x,y,direction=0){
    const o=atelier(x,y,direction);
    for(const k of [-1,1]){
     o.seat(k*3.73,0,.329,3.95);

    }
    o.cycle(.14,-.564,.337,0x55748b);
    o.cycle(-.22,.015,.337,0x9b6942)
   }
   function pool(x,y,w,d,c=0x486c80){
    volume(15,x,y,w+1.3,d+1.3,.226,.196,0xc6bba2);
    volume(5,x,y,w,d,.432,0,c);
    for(let j=0;j<Math.floor(d/7);j++)for(let k of [-1,1])lit(x+k*(w*.5+.45),y-d*.5+2.98+j*7,.93,.414)
   }
   function hoops(x,y,z,r,n=3){
    for(let j=0;j<n;j++){
     const b=j*pi/n+.18;
     const q=t=>[x+r*cos(t)*cos(b)+.17*r*sin(t)*sin(b),y+r*cos(t)*sin(b)-.17*r*sin(t)*cos(b),z+r*sin(t)*(1-.056*j)];
     for(let i=0;i<66;i++)rod(q(tau*i/66),q(tau*(i+1)/66),r*.028,j===0?0xc28e57:alloy,13,8)
    }
    withFinish(13,()=>dome(x,y,.277*r,.277*r,.277*r,slate,0,z,28,12));
    withFinish(13,()=>dome(x,y,.277*r,.277*r,-.277*r,slate,0,z,28,12))
   }
   // Long-span glazed sheds. Each profile is a section drawn for its site.
   // The underside, fascia, return, jambs and entrance portal are separate.
   function hall(x,y,w,d,a,profile,name,c,m=7,frame=ink,n=32,fins=false){
    const o=atelier(x,y,a);
    const p=(t,b,h,v=0)=>o.p(w*(t-.5),d*(b-1)+v,h);
    const q=(t,b,h=0,v=0)=>p(t,b,profile(t,b)+h,v);
    for(let i=0;i<n;i++){
     const t=i/n,u=(i+1)/n;
     for(let j=0;j<7;j++){
      let b=j/7,e=(j+1)/7;
      const top=(t,b,h)=>q(t,b,h,7.6*b-2.4);
      face(m,top(t,b,.64),top(u,b,.64),top(u,e,.64),top(t,e,.64),c);
      face(19,top(t,b,0),top(u,b,0),top(u,e,0),top(t,e,0),m===12?0x865a46:0x996748);
      if(i%3===0)rod(top(t,b,.646),top(t,e,.646),.074,0x776358);
      if(i===0||i===n-1){
       const k=i?u:t;
       face(m,top(k,b,0),top(k,e,0),top(k,e,.645),top(k,b,.645),c);
       face(14,p(k,b,.33),p(k,e,.33),q(k,e),q(k,b),0x507082);
       rod(p(k,b,.3),q(k,b),.33,frame,7);
       rod(q(k,b,-1.32),q(k,e,-1.32),.23,frame,7)
      }
     }
     for(let k of [0,1]){
      const over=k?5.2:-2.4;
      face(m,q(t,k,0,over),q(u,k,0,over),q(u,k,.64,over),q(t,k,.64,over),c);
      face(14,p(t,k,.23),p(u,k,.23),q(u,k),q(t,k),0x537685);
      rod(p(t,k,.337),q(t,k),.097,frame,9);
      if(k){
       rod(q(t,k,.02,5.224),q(u,k,.02,5.224),.088,0xf7d185,11);
       rod(q(t,k,-.25,.1),q(u,k,-.25,.1),.17,frame);
       if(i%2===0)rod(q(t,k,-.155),q(t,k,-.155,5.07),.091,frame);
       for(let h=4.23;h<Math.min(profile(t,1),profile(u,1))-.43;h+=4.21)rod(p(t,k,h,.05),p(u,k,h,.05),.091,frame,9);
       const l=Math.abs(t-.5)*w;
       if(fins&&l>10.63){
        const xx=(t-.5)*w;
        withFinish(m,()=>o.box(xx,.76,.443,1.73,.233,profile(t,1)-.24,c))
       }
       if(i%6===0&&l>12.18){
        rod(p(t,k,.24,3.54),q(t,k,0,3.54),.268,frame);
        if(i>2&&i<n-2)for(let side of [-1,1])rod(q(t,k,-4.38,3.54),q(t+side/n,k,0,3.54),.142,frame)
       }
      }
     }
    }
    withFinish(15,()=>o.box(0,1,w+2.48,9.56,.216,.141,0xcbc2b6));
    if(name)porch(x,y,name,20.36,a,frame)
   }
   function gardenSteps(x,y,a=0,hue=0xcdb799){
    const o=atelier(x,y,a);
    withFinish(15,()=>{
     for(let i=0;i<6;i++){
      const r=13.8+2.44*i,h=.331+i*.421;
      arc(x,y,r,2.49,.22,h-.219,hue,a+.16,a+pi-.16);
      withFinish(19,()=>arc(x,y,r-1,.42,h,.091,0xa76e47,a+.22,a+pi-.22));

     }
    });
    withFinish(15,()=>disk(x,y,13.1,13.1,.229,.092,0xe8d9c2));
    withFinish(19,()=>o.box(0,-2.42,14.61,6,.28,.42,timber));

    for(const k of [-1,1]){
     withFinish(9,()=>o.box(k*6,-3,.57,.53,.676,2.14,ink));
     withFinish(7,()=>o.box(k*6,-5.2,.236,.25,.337,8.16,ink))
    }
    withFinish(13,()=>o.box(0,-5,11.94,.48,1.25,6.55,0x334858));
    withFinish(7,()=>o.box(0,-5,14.63,.62,7.62,.42,ink));
    withFinish(11,()=>o.box(0,-4.62,14.63,.075,7.61,.11,0xffc060))
   }
   // Alabama, Tennessee and Indiana site context.
   // The announcements identify locations, not architectural plans. Trace the
   // off-campus silhouettes and edges in the local, rotated aerial frame.
   // Keep the landscape open between them so the orthophoto is still visible.
   function ribbon(path,width,z,tint,m=3,shift=0){
    const normal=path.slice(1).map(([x,y],i)=>{
     const a=Math.atan2(y-path[i][1],x-path[i][0]);
     return [-sin(a),cos(a)]
    });
    let prior;
    for(let i=0;i<path.length;i++){
     const [x,y]=path[i],u=normal[i-1]||normal[0],v=normal[i]||u;
     const d=Math.max(.17,1+u[0]*v[0]+u[1]*v[1]);
     const at=l=>[x+(u[0]+v[0])*l/d,y+(u[1]+v[1])*l/d,z];
     const row=[at(shift-width/2),at(shift+width/2)];
     if(prior)face(m,prior[0],prior[1],row[1],row[0],tint);
     prior=row
    }
   }
   function along(path,gap,draw,start=gap/2){
    let i=0;
    for(let j=1;j<path.length;j++){
     const [x,y]=path[j-1],[u,v]=path[j],d=Math.hypot(u-x,v-y);
     for(;start<d;start+=gap)draw(x+(u-x)*start/d,y+(v-y)*start/d,Math.atan2(v-y,u-x),i++);
     start-=d
    }
   }
   function countyRoad(path,w=8,lane=true,traffic=false){
    ribbon(path,w+1.9,.206,0xafa998);
    ribbon(path,w,.223,0x6a6b68,4);
    if(lane){
     for(const k of [-1,1])ribbon(path,.125,.234,0xe2dcc6,9,k*(w*.5-.32));
     along(path,9.7,(x,y,a)=>volume(9,x,y,3.6,.143,.237,0,0xead393,a))
    }
    if(traffic)along(path,71,(x,y,a,i)=>{
     const k=(i%3?1:-1)*w*.255;
     const t=atelier(x-sin(a)*k,y+cos(a)*k,a);
     const c=[0xede7d9,0x763d35,0x293d4e,0xa0aaac][i%4];
     t.box(0,0,4.47,1.87,.245,.89,c);
     t.box(0,0,2.91,1.82,1.12,.52,ink);
     t.box(0,0,2.31,1.85,1.63,.065,c)
    })
   }
   function shelterBelt(path,width=10,s=1,spacing=6){
    along(path,spacing,(x,y,a,i)=>{
     const r=width*(rnd()-.5);
     tree(x-sin(a)*r,y+cos(a)*r,s*(.72+rnd()*.61))
    })
   }
   function basin(x,y,rx,ry,a=0){
    const rim=(t,f,h)=>{
     const r=f*(1+.096*sin(3*t)+.055*cos(5*t-.35)+.021*sin(8*t));
     return axis(x,y,rx*r*cos(t),ry*r*sin(t),a,h)
    };
    for(let i=0;i<52;i++){
     const t=tau*i/52,b=t+tau/52;
     withFinish(5,()=>tri([x,y,.18],rim(t,1,.18),rim(b,1,.18),0x365869));
     face(2,rim(t,1,.18),rim(b,1,.18),rim(b,1.12,.44),rim(t,1.12,.44),0x667649);
     if(i%9<6)for(let j=0;j<3;j++)shrub(...rim(t+j*.035,.98+.12*rnd(),.16),1.34+rnd(),.55+rnd(),3)
    }
   }
   // Lightweight individual roof masses for existing, more distant buildings.
   // The angle follows the aerial, independently of the illustrative campus.
   function neighbor(x,y,w,d,h,a=0,c=0xb6a991,roof=0xd1cec3,pitched=false){
    const t=atelier(x,y,a);
    withFinish(15,()=>t.box(0,0,w,d,.04,h,c));
    if(pitched){
     const r=h+Math.min(4,.28*d);
     for(const k of [-1,1]){
      face(7,t.p(-w/2-.4,k*(d/2+.47),h),t.p(w/2+.4,k*(d/2+.47),h),t.p(w/2+.4,0,r),t.p(-w/2-.4,0,r),roof);
      withFinish(8,()=>tri(t.p(k*w/2,-d/2,h),t.p(k*w/2,d/2,h),t.p(k*w/2,0,r),c))
     }
    }else{
     withFinish(7,()=>t.box(0,0,w+.67,d+.71,h,.59,roof));
     const n=Math.min(6,Math.floor(w/22));
     for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5);
      t.box(u,-d*.17,3.23,2.84,h+.59,1.05,0xabaeab);
      t.box(u,-d*.17,2.71,2.12,h+1.64,.085,0x6b706e)
     }
    }
    for(const k of [-1,1]){
     const n=Math.max(1,Math.round(h/4.4));
     for(let j=0;j<n;j++)withFinish(13,()=>t.box(0,k*d*.5,w*.91,.163,(j+.28)*h/n,h/n*.382,0x415462));
     for(let i=0;i<Math.floor(w/9);i++)t.box(-w*.44+i*9,k*d*.5,.44,.32,.1,h-.15,c)
    }
   }
   function farmstead(x,y,a=0,c=0x735549){
    const o=atelier(x,y,a);
    neighbor(x,y,22,13,4.6,a,0xd4c3a8,c,true);
    neighbor(...o.xy(-17,-23),26,15,5.16,a,0xa9937c,0xe3dfd3,true);
    ribbon([o.xy(-5,-22),o.xy(11,-11),o.xy(15,20)],4,.19,0xb9af98);
    for(let i=0;i<9;i++)tree(...o.xy((i%2?1:-1)*(17+rnd()*8),rnd()*21),.85+.39*rnd())
   }
   // Glazed connector with a real underside, a continuous roof and mullions.
   function airwalk(x,y,X,Y,z=5,w=5.4){
    const o=atelier(x,y,Math.atan2(Y-y,X-x)),d=Math.hypot(Y-y,X-x),n=Math.ceil(d/2.14);
    withFinish(14,()=>o.box(d/2,0,d,w,z,3.96,0x587782));
    withFinish(7,()=>{
     o.box(d/2,0,d,w+.84,z-.45,.54,0xa39b8b);
     o.box(d/2,0,d,w+1.12,z+3.83,.56,cream);
     quad(...rect((x+X)/2,(y+Y)/2,d,w+.84,Math.atan2(Y-y,X-x),z-.45),0x766556);
     for(const k of [-1,1]){
      for(let j=0;j<=n;j++)o.box(j*d/n,k*w/2,.118,.24,z+.04,3.84,ink);
      o.box(d/2,k*(w/2+.06),d,.154,z+1.12,.112,ink);
      withFinish(11,()=>o.box(d/2,k*(w/2+.32),d,.08,z+3.744,.09,0xffc060));
      const span=Math.ceil(d/18);
      for(let i=1;i<span;i++)o.box(i*d/span,k*(w/2-.19),.67,.67,.12,z-.52,stone)
     }
    })
   }
   // Sloped timber approaches connect the high decks to the lower walks.
   function landing(x,y,a,w,d,high,low){
    const t=atelier(x,y,a),end=(u,v)=>t.p(u,v,high+(low-high)*u/d);
    const n=Math.ceil(d/.74);
    for(let i=0;i<n;i++){
     const u=i*d/n,v=(i+.98)*d/n;
     face(19,end(u,-w),end(u,w),end(v,w),end(v,-w),i%2?0xa9805f:0x98765d)
    }
    for(const k of [-1,1]){
     const v=k*(w-.14);
     face(19,end(0,k*w),end(d,k*w),t.p(d,k*w,low-.15),t.p(0,k*w,low-.15),0x685342);
     rod(t.p(0,v,high+1.02),t.p(d,v,low+1.02),.067,0xa78461);
     for(let i=0;i<=2;i++){
      const [u,y,z]=end(d*i/2,v);
      volume(9,u,y,.106,.1,z-.042,1.08,ink,a)
     }
    }
   }
   // Civil aircraft forms for the outdoor museum displays and airport apron.
   function civilPlane(x,y,a,s=1,tint=0x335d80){
    const p=(u,v,h)=>axis(x,y,u*s,v*s,a,.238+h*s);
    const shell=(rows,c)=>{
     let prev;
     for(const [y,r,z] of rows){
      const ring=Array.from({length:14},(_,i)=>p(r*cos(i*tau/14),y,z+r*sin(i*tau/14)));
      if(prev)withFinish(7,()=>connect(prev,ring,c));
      prev=ring
     }
    };
    shell([[-15,.03,2.14],[-14.64,.71,2.28],[-13.62,1.26,2.51],[-11.45,1.65,2.82],[7.85,1.65,2.82],[12.74,.824,3.51],[15.64,.061,4.02]],0xe8e7e2);
    for(const k of [-1,1]){
     const wing=(v,r,w,h)=>{
      const top=[p(k*.52,v,h),p(k*r,v+w*.926,h+r*.049),p(k*r,v+w*1.184,h+r*.049),p(k*.52,v+w*1.31,h)];
      const low=top.map(([x,y,z])=>[x,y,z-.31*s]);
      withFinish(7,()=>{quad(...top,0xe3e1d8);connect(low,top,0x9da4a1);quad(...low,0x8f9697)})
     };
     if(s<.57){
      // Lighter short-span and straight-wing aircraft interspersed with the jets.
      wing(-1.53,s<.43?12.3:16,.98,3.33);
      wing(10.72,5.34,1.44,3.91)
     }else{
      wing(-3.92,14.91,5.39,2.28);
      wing(10.72,5.92,2.92,3.91)
     }
     face(7,p(k*.14,7.82,3.64),p(k*.14,12.29,9.21),p(k*.14,14.52,9.21),p(k*.14,14.24,3.81),tint);
     face(13,p(k*.19,-14.54,2.88),p(k*1.156,-13.61,2.89),p(k*1.247,-12.62,3.51),p(k*.19,-13.68,3.81),0x234157);
     for(let j=0;j<15;j++)face(13,p(k*1.68,-10+j*1.08,2.95),p(k*1.68,-9.46+j*1.08,2.95),p(k*1.57,-9.46+j*1.08,3.52),p(k*1.57,-10+j*1.08,3.52),0x294459);
     if(s<.57)rod(p(k*5.19,-.52,1.7),p(k*5.19,-.52,3.46),.368*s,alloy);
     rod(p(k*5.19,-2.156,1.48),p(k*5.19,.95,1.48),.94*s,tint,7,12);
     withFinish(9,()=>{for(let j=0;j<10;j++)tri(p(k*5.19,-2.155,1.48),...[j,j+1].map(u=>p(k*5.19+.94*cos(u*tau/10),-2.155,1.48+.94*sin(u*tau/10))),ink)});
     for(const [u,v] of [[3.76,1.52],[.26,-10.7]]){
      rod(p(k*u,v,.34),p(k*u,v,2.15),.134*s,0x8a9697);
      rod(p(k*u-.19,v,.38),p(k*u+.19,v,.38),.38*s,0x27292b,9,8)
     }
    }
   }
   if(id==='al'){
    // Huntsville. Concentric orbit gallery, planted forecourt and woods.
    withFinish(2,()=>disk(-8,32,196,176,.164,0,0x75865c,0,0x75865c,92));
    parkway(-235,146,189,146);
    parkway(-192,-86,-192,144);
    parking(-132,114,86,41);
    parking(132,114,86,41);
    for(let k of [-1,1]){
     cloister(127*k,9,82,30,3,pi*.5+k*.116,0xe1decb,15,4.62);
     trail(53*k,15,131*k,6,8);
     grove(k*160,64,k*174,-76,52,21,1.33);
     grove(k*187,79,k*26,79,23,8,1.04);
     forecourt(k*78,41,43,51,6);
     grove(k*29,94,k*57,142,17,13,1.11)
    }
    for(let j=0;j<3;j++)grove(-226,169+23*j,210,169+23*j,157,15,1.39);
    for(let j=0;j<2;j++)grove(-183,-128-13*j,178,-89-21*j,137,16,1.51);
    crescent(0,5,103,26,3,pi*.95,pi*1.74,0xd7c1a8);
    lens(0,-26,32,10,.21,0xe8e6dc,.52);
    // Two polished ribbons emerge from a field of tall silver fins.
    for(let s of [-1,1]){
     let q=(f,v)=>[s*37*cos(f),-26+37*sin(f),12.7+v+7*cos(f)+s*3.83*sin(1.77*f)];
     for(let j=0;j<74;j++){
      const t=j*pi/74,e=(j+1)*pi/74;
      face(13,q(t,0),q(e,0),q(e,1.23),q(t,1.23),0xc5c8cf);
      rod(q(t,0),q(e,0),.092,0xffc060,11)
     }
    }
    porch(0,6.27,'ORBIT GALLERY',19,0,0x243448,4.9);
    forecourt(0,38,94,63,38,0xd5ccbc);
    cluster(26,33,-.89);cluster(-29,39,.83);
    withFinish(15,()=>disk(0,38,15,15,.317,.106,0xbca887,0,ink));
    withFinish(5,()=>disk(0,38,13.6,13.6,.444,0,pond));
    stake(0,38,1.87,.62,stone,15);
    hoops(0,38,7.04,6.18,3);
    for(const k of [-1,1]){
     publicWay(20*k,54,20*k,124,6.88,14);
     trail(0,138,20*k,123,6);
     for(let j=0;j<4;j++)lit(k*(31+j*2.7),14.24+j*14.9,5.18)
    }
    trail(0,130,0,144,10);
    gardenSteps(75,-39,-.49);
    for(let i=trees.length-1;i>=0;i--){
     const [x,y]=trees[i];
     if(y>26&&y<92&&x>4&&x<27)trees.splice(i,1)
    }
    for(let j=0;j<3;j++){
     const u=-5+j*5;
     bed(u,97,3.6,22,68);tree(u,93,1.04)
    };
    // Join the curved academic wing, outdoor seating and both parking lots.
    for(const k of [-1,1]){
     ribbon([[k*123,47],[k*108,68],[k*84,89],[k*55,97],[k*24,97]],4.4,.29,0xd5c5b0);
     countyRoad([[k*138,133],[k*138,146]],7,false);
     porch(k*109,6.9,k<0?'LEARNING LAB':'RESEARCH',13,k*pi/2,0x334a5b,4.17);
     for(let i=0;i<9;i++){
      const t=pi*(.007+i*.119);
      const v=k*16.5*cos(t),u=38+16.5*sin(t);
      V.bollard(v,u,.342)
     }
     for(let i=1;i<=3;i++)withFinish(15,()=>arc(0,38,15.8+i*1.27,.126,.328,0,0xa48d70,k>0?-1.22:1.91,k>0?1.21:4.39))
    }
    ribbon([[-72,-59],[-58,-49],[-39,-22],[-33,4],[-25,17]],6,.267,0xcab9a2);
    ribbon([[25,17],[43,-14],[68,-30],[95,-35],[105,-10]],5,.28,0xd5c7b0);
    // Tranquility Base and the public Space & Rocket Center are existing
    // landmarks north of the Huntsville reference, not an academy parcel.
    const avenue=[[-421,-467],[-293,-414],[-168,-331],[-42,-252],[108,-170],[236,-105],[374,-33],[539,43],[689,112]];
    countyRoad(avenue,9,true,true);
    ribbon(avenue,3,.26,0xc9b496,3,-8.5);
    countyRoad([[-192,-86],[-215,-135],[-224,-216],[-198,-290],[-161,-326]],8);
    countyRoad([[189,146],[228,121],[257,66],[264,16],[311,-64]],8);
    ribbon([[95,-52],[145,-83],[200,-102],[241,-104]],4,.252,0xcab99b);
    const divided=[[-466,-536],[-340,-534],[-200,-522],[0,-490],[193,-457],[367,-418],[516,-373],[676,-316]];
    for(const k of [-1,1]){
     ribbon(divided,15,.142,0xb4b0a3,3,13*k);
     ribbon(divided,12.2,.159,0x696c72,4,13*k);
     for(let i of [-1,1])ribbon(divided,.169,.168,0xf2eadb,9,k*13+i*5.79);
     along(divided,11,(x,y,a)=>volume(9,x-13*k*sin(a),y+13*k*cos(a),4,.137,.172,0,0xe8e4d8,a))
    }
    // Long exhibition hall with articulated glazed end bays and an entry drum.
    neighbor(42,-292,146,54,24,.026,0xb1b6b6,0xd6d6ce);
    const center=atelier(42,-292,.026);
    for(let i=-11;i<=11;i++)withFinish(7,()=>center.box(i*6.27,0,.21,54.6,24.64,.42,white));
    for(let k of [-1,1]){
     withFinish(13,()=>center.box(k*73,0,.78,50,.24,22.45,0x527482));
     for(let i=-6;i<=6;i++)center.box(k*73.48,i*3.92,.29,.24,.195,22.6,cream)
    }
    withFinish(14,()=>disk(111,-261,18.8,15.8,.16,13.72,blue,.17,0xb9c1b7,32));
    stake(111,-261,19.4,1.18,cream,7,13.7);
    signage('DAVIDSON CENTER',46,-264,19.61,67,3,.026,0x20364a);
    ribbon([[97,-244],[144,-245],[194,-267],[261,-248],[300,-220]],14,.235,0xcbbba3);
    // Freestanding Saturn V museum replica. Exterior silhouette and painted
    // bands only, with a circular plaza and a ring of lighting standards.
    const rx=163,ry=-302;
    withFinish(3,()=>disk(rx,ry,36,32,.214,0,0xd8ccbc,0,0xd8ccbc,48));
    withFinish(15,()=>arc(rx,ry,27,.72,.242,.049,0xa79982));
    for(let j=0;j<10;j++){
     const t=j*tau/10;
     lit(rx+28*cos(t),ry+28*sin(t),4.47,.234);
     stake(rx+10.63*cos(t),ry+10.63*sin(t),.26,1.82,0x645f53)
    }
    stake(rx,ry,8.92,1.34,0xa2a198,15);
    const tower=[[1.58,5.03],[5.1,5.03],[8.17,5.03],[34.51,5.03],[42.93,5.03],[46.7,5.03],[62.09,5.03],[67.19,5.03],[72.61,3.31],[86.63,3.31],[91.31,2],[96.01,2],[100,.48],[109,.18],[111,.02]];
    for(let i=1;i<tower.length;i++){
     const [z,r]=tower[i-1],[h,R]=tower[i];
     const lower=oval(rx,ry,r,r,z,0,32),upper=oval(rx,ry,R,R,h,0,32);
     for(let j=0;j<32;j++){
      const dark=[2,4,7].includes(i)&&j%8<4||i===5||i===10;
      face(7,lower[j],lower[(j+1)%32],upper[(j+1)%32],upper[j],dark?0x222934:0xf4f3e8)
     }
    }
    for(let j=0;j<4;j++){
     const a=j*pi/2,o=atelier(rx,ry,a);
     withFinish(7,()=>tri(o.p(4.91,0,10),o.p(8.93,0,1.8),o.p(4.91,0,1.8),0x404349));
     for(let i=0;i<3;i++)signage('USA'[i],...o.xy(0,5.08),26.9-i*4.76,2.63,3.37,a,0xa93731)
    }
    neighbor(337,-205,83,61,14,-.26,0xcac4bb,0xeee9de);
    neighbor(316,-246,64,34,10,-.26,0xada99d);
    neighbor(279,-281,51,28,10,.31,0xcbb69f);
    neighbor(386,-152,53,21,8,.4,0xc4b9a7);
    withFinish(7,()=>dome(340,-269,21,21,17,0xe2dfcd,0,.17,32,9));
    withFinish(15,()=>disk(191,-202,31,21,.147,.08,0xc6bcad,.2));
    withFinish(7,()=>arc(191,-202,13,.63,.18,3.74,0x988978));
    for(let i=0;i<4;i++){
     const a=.28*i-.54;
     neighbor(443+33*cos(a),-125+148*sin(a),35,21,11,a,0xbcab95,0xe9e9dd,true)
    }
    neighbor(112,-540,78,36,10,.48,0xaaa698,0xdbd4c1);
    neighbor(-80,-610,94,43,11,.43,0xbcad9a);
    neighbor(-144,-391,44,23,8,.47,0xc8ad91);
    neighbor(-304,444,79,31,8,1.71,0xc3b89d);
    parking(100,-377,181,44,.13);
    parking(485,-250,123,64,.52);
    countyRoad([[-168,-331],[-110,-357],[-28,-365],[201,-340],[343,-317],[562,-235],[535,-113],[536,42]],7,false);
    shelterBelt([[-387,-425],[-297,-374],[-123,-276],[78,-165],[236,-93],[437,10],[576,77]],24,1.4,3.8);
    for(let i=0;i<4;i++)shelterBelt([[-356,-336+i*45],[-294,-168+i*52],[-258,57+i*64],[-351,315+i*32]],49,1.46,4.1);
    for(let i=0;i<4;i++)shelterBelt([[253+i*53,-53+i*38],[239+i*73,216],[75+i*67,319],[23+i*42,523]],66,1.5,3.8);
    shelterBelt([[-340,333],[-117,293],[34,261],[365,311]],68,1.51,3.1);
    shelterBelt([[-268,-439],[-144,-421],[41,-421],[257,-394],[404,-336]],15,1.07,7)
    // Round-ended visitor walk, concrete forecourt, and small garden islands.
    volume(3,122,-278,102,91,.163,0,0xbfb6a7,-.19);
    volume(2,213,-247,99,63,.151,0,0x71804d,-.17);
    ribbon([[106,-251],[135,-262],[162,-265],[196,-277],[225,-276],[278,-244]],6,.28,0xd0c7b6);
    ribbon([[161,-270],[165,-233],[190,-207],[179,-178],[150,-149]],4,.301,0xcdbda3);
    for(const k of [-1,1]){
     const x=167+49*k;
     bed(x,-301,6,42,142,.281,.26);
     for(let j=0;j<4;j++)tree(x+4.6-j*2.58,-316+j*9,.68)
    }
    for(let i=0;i<9;i++){
     const t=pi*i/8;
     tree(157+66*cos(t),-239+37*sin(t),.81);
     V.seat(159+55*cos(t),-239+27*sin(t),.214,3.72)
    }
    for(let j=0;j<9;j++)V.fixture(231+3*j,-324+10.6*j,5.32,.12);
    for(let j=0;j<12;j++)volume(15,36+j*6.11,-262,5.54,6.21,.118,.164,0xd5ccbd);
    for(let j=0;j<6;j++)volume(7,j*14+2,-264.7,.697,.462,.18,23.35,0x909595)
   }else if(id==='tn'){
    // Tennessee. A creek-side manufacturing court with northern rooflights.
    volume(2,-7,-15,357,319,.17,0,0x728d4e);
    grove(-189,-197,202,-185,155,26,1.32);
    grove(179,-127,182,182,91,18,1.21);
    grove(-219,-178,-204,173,93,17,1.23);
    parkway(-189,-89,-189,179);
    parkway(-189,137,146,137);
    parking(115,103,72,41);
    for(let i=-1;i<=1;i++){
     const x=i*53;
     hall(x,-12,49,83,0,t=>13.6+9.34*(1-Math.abs(t*2-1)),i===0?'RESEARCH WORKS':null,0xb98355,12,0x423732,24);
     if(i)for(let k=-1;k<=1;k++){
      volume(7,x+13*k,-11.48,10.76,.92,.27,6.01,0x879297);
      for(let j=0;j<13;j++)volume(9,x+13*k,-10.98,10.73,.05,.43+j*.45,.044,0x63707a);
      for(let j=-2;j<=2;j++)volume(13,x+13*k+j*1.97,-10.93,1.8,.067,2.24,.67,0x2b4655);
     }
     if(!i)continue;
     cloister(123*i,-47,116,28,2,pi/2,0xa95f46,8,4.26,true);
     trail(85*i,-80,85*i,49,9);
     grove(i*104,57,i*155,61,23,5);
     bed(i*61,8,21,8,132)
    }
    forecourt(0,13,104,46,17);
    publicWay(-12,29,-12,125,7,19);
    publicWay(12,29,12,125,7,14);
    for(let i=0;i<4;i++){
     bed(0,45+i*18,10.4,14,107);
     if(i===3)tree(0,45+i*18,1.17)
    }
    trail(-150,127,78,127,8);
    cluster(-28,21);cluster(27,18);
    withFinish(5,()=>disk(-99,89,52,30,.312,0,0x4b7383,-.196,0x4b7383,64));
    for(let j=0;j<64;j++){
     let a=tau*j/64;
     tree(-99+59*cos(a),89+34*sin(a),.56+.72*rnd())
    }
    for(let i=trees.length-1;i>=0;i--){
     const [x,y]=trees[i];
     if(y<61&&y>0&&x>-23&&x<24)trees.splice(i,1)
    }
    for(let i=-35;i<36;i++){
     const q=t=>[5.76*t,184+13.74*cos(t*.17)-t*.96];
     withFinish(5,()=>link(...q(i),...q(i+1),18,0x436572,.146));
     for(let k of [-1,1])grove(...q(i),...q(i+1),2,16,.87)
    }
    for(let k=-2;k<=2;k++)block(k*63,-141,56,31,2,0,brick,0xc8bba9);
    // Complete the workshop loading court and the north-facing rooflights.
    for(const x of [-53,0,53]){
     for(const k of [-1,1])for(let j=0;j<6;j++){
      const y=-86+j*12.24,roof=u=>23.58-Math.abs(u)*.3812;
      const at=(u,d,h)=>[x+k*u,y+d,roof(u)+h];
      face(13,at(3,0,.13),at(19,0,.13),at(19,5.3,.13),at(3,5.3,.13),0x385575);
      for(const v of [0,5.3])rod(at(3,v,.21),at(19,v,.21),.078,alloy);
      for(const u of [3,7,11,15,19])rod(at(u,0,.226),at(u,5.3,.226),.054,alloy)
     }
     volume(7,x,-98.3,25,7.19,5.23,.42,0x9d9d91);
     for(let k of [-1,1])volume(9,x+11*k,-101.3,.247,.247,.21,5.18,ink)
    }
    countyRoad([[-189,-114],[-132,-114],[134,-114],[162,-103],[162,103],[146,117]],7.8);
    countyRoad([[-188,37],[-145,37],[-108,15],[-78,15]],7,false);
    ribbon([[-131,86],[-117,43],[-85,26],[-54,22]],4.45,.288,0xcab69a);
    ribbon([[115,83],[104,54],[85,33],[47,25]],5,.283,0xcab79c);
    ribbon([[-147,-166],[-73,-166],[73,-166],[151,-166]],4,.281,0xbeb7ab);
    for(let i=-2;i<=2;i++){
     const x=i*63;
     porch(x,-125.6,'STUDIO '+(i+3),12,0,0x5e5042,3.72);
     trail(x,-120,x,-110,3.1);
     for(let k of [-1,1])tree(x+18*k,-165,1.15)
    }
    for(const k of [-1,1]){
     airwalk(k*77,-68,k*109,-68,5.37,4.79);
     countyRoad([[k*84,35],[k*84,9],[k*74,0]],6,false);
     for(let j=0;j<6;j++)V.fixture(k*(37+j*8.23),31.74,4.71,.21);
     ribbon([[k*27,24],[k*42,47],[k*45,95],[k*35,123]],3.72,.29,0xd4c5a6)
    }
    // Wet meadow and riparian cuts follow the pale stream and tree lines.
    const creek=[[-591,181],[-549,132],[-494,112],[-452,110],[-368,86],[-311,49],[-261,40],[-216,61],[-182,84],[-154,91]];
    ribbon(creek,13,.125,0x73804c,2);
    ribbon(creek,5.34,.17,0x3c6071,5);
    const corridor=[[-588,384],[-457,349],[-328,318],[-205,305],[-42,241],[44,214],[161,192],[236,169],[388,133],[551,88],[691,48]];
    shelterBelt(corridor,48,1.41,2.28);
    shelterBelt(creek.slice(0,-2),24,1.16,4.3);
    shelterBelt([[-276,-335],[-181,-357],[-131,-336],[-192,-288],[-260,-315]],27,1.09,3.01);
    for(let j=0;j<5;j++){
     const x=j*22;
     shelterBelt([[196+x*.37,169],[216+x*.41,24],[224+x*.87,-208],[264+x*1.12,-436],[286+x*1.3,-636]],31,1.37,4.13)
    }
    shelterBelt([[249,-104],[459,-129],[610,-153],[699,-112]],15,1.08,5.9);
    shelterBelt([[194,611],[281,399],[354,238],[425,163]],38,1.18,4.11);
    shelterBelt([[-549,420],[-490,645]],21,1.12,5.23);
    // A shared gravel greenway carries the workshop path over the creek.
    const trailhead=[[71,127],[71,198],[58,224],[-28,282],[-172,334],[-330,368],[-452,414],[-579,448]];
    ribbon(trailhead,5,.269,0xb6a17c,3);
    const crossing=[[31,193],[81,180],[160,173],[232,164],[350,123],[474,89]];
    ribbon(crossing,4,.247,0xc5b599,3);
    for(const [x,y] of [[71,168],[-189,224]]){
     volume(7,x,y,7,42,.24,.338,0x9a8d79);
     for(let i=-21;i<21;i++)volume(19,x,y+i+.5,6.94,.964,.58,.081,0xa17c58);
     for(let k of [-1,1]){
      const a=x+k*3.29;
      landing(x,y+21*k,k*pi/2,3.43,6.4,.661,.279);
      for(let j=-21;j<=21;j+=3){
       const h=1.29+1.57*(1-(j/21)**2);
       volume(9,a,y+j,.113,.13,.67,h,ink);
       if(j<21){
        const H=1.29+1.57*(1-((j+3)/21)**2);
        rod([a,y+j,.67+h],[a,y+j+3,.67+H],.126,0x8f522f,12);
        rod([a,y+j,.67+h],[a,y+j+3,.753],.061,0x996244,12)
       }
      }
      for(let j of [-19,-7,7,19])stake(a,y+j,.485,.54,stone,15,.036);
      rod([a,y-21,1.64],[a,y+21,1.64],.071,ink)
     }
    }
    ribbon([[-189,171],[-189,253],[-178,264],[-92,311]],5,.276,0xb9a88b);
    for(const [x,y] of [[-423,161],[-295,156],[54,174],[-466,-596]]){
     for(let i=0;i<29;i++)tree(x+22*sin(i*2.4)*rnd(),y+31*cos(i*2.4)*rnd(),.95+.61*rnd())
    }
    basin(574,429,10,20,.196);
    for(let i=trees.length-1;i>=0;i--){
     const [x,y]=trees[i];
     if((Math.abs(x-71)<7.1&&y>133&&y<216)||(Math.abs(x+189)<7.4&&y>172&&y<260))trees.splice(i,1)
    }
   }else if(id==='grissom'){
    // Grissom. Trussed teaching hangar, apron and an enclosed walk.
    volume(2,9,39,339,312,.157,0,0x819150);
    parkway(-185,128,217,128);
    parkway(176,-117,176,128);
    parking(-115,90,79,43);parking(104,91,98,45);
    hall(0,-20,110,84,0,t=>14.2+11.4*sin(t*pi),null,0xe7e6db,7,0x333d46,52);
    for(let i=-2;i<=2;i++){
     const x=i*12;
     volume(7,x,-19.41,11.87,1.23,.24,12.16,alloy);
     for(let j=0;j<16;j++)volume(9,x,-18.735,11.88,.064,.47+j*.721,.062,0x75828c);
     volume(13,x,-18.62,11.7,.11,2.72,2.91,0x374e5b);
     for(let j=-2;j<=2;j++)volume(7,x+j*2.33,-18.55,.114,.16,2.69,2.94,alloy)
    }
    panel(0,-18.46,12.41,43,3.54,'FLIGHT SCIENCES',0x253544);
    for(const k of [-1,1]){
     for(let n=0;n<4;n++){
      const a=[k*(57.7+1.51*n),-105+22*n,.45];
      rod(a,[k*50,-105+22*n,14.47],.412,stone)
     }
     cloister(k*112,-61,84,38,2,0,alloy,7,6.4);
     trail(55*k,-51,k*70,-51,11);
     grove(k*156,-59,k*149,54,17,6);
     porch(k*112,-42.51,k===1?'LABORATORIES':'STUDIOS',17);
     publicWay(k*112,-31,k*112,52,8,12);
     volume(4,k*81,-4,25,55,.241,0,0x636361);
     cluster(42*k,31,k*.24)
    }
    forecourt(0,18.63,120,78,17,0xafb3b1);
    for(let k of [-1,1])for(let i=0;i<3;i++)volume(9,k*(12+10*i),16,.148,59,.347,0,0xe6be47);
    for(let i=0;i<11;i++)volume(9,0,11+i*3,.23,1.6,.339,0,0xf4d77a);
    publicWay(0,51,0,127,11,22);
    grove(-215,-129,175,-137,138,18,1.27);
    grove(-183,150,191,166,87,27,1.11);
    for(let i=0;i<4;i++){
     const t=pi*2*i/4+.446;
     stake(22*cos(t),31+12*sin(t),.55,.197,ink,9,.32);
     lit(22*cos(t),31+12*sin(t),.9,.51)
    }
    for(const k of [-1,1]){
      for(let i=0;i<5;i++){
       const x=k*(35.4+i*3.26);
       lit(x,-10.7,1.12);

      }

    }
    for(let i=0;i<3;i++)motorcar(-51.6+7*i,.62+i*.34,.366,-.57,[0xeeeee7,0x6d7d8b,0x354251][i],!i);
    // Close the hangar-to-lab links, raised to leave the service routes open.
    airwalk(-72,-59,-54,-59,5.28,5.11);
    airwalk(54,-59,72,-59,5.28,5.11);
    for(const k of [-1,1]){
     ribbon([[k*48,49],[k*72,48],[k*99,45],[k*111,45]],5.78,.341,0xc3bdab);
     ribbon([[k*112,46],[k*112,63],[k*69,63],[k*61,78],[k*61,104],[k*30,124]],4.25,.28,0xc3bda8);
     countyRoad([[k*133,106],[k*133,128]],7.93,false);
     countyRoad([[k*81,-29],[k*80,11],[k*94,36],[k*147,36],[k*168,73],[k*168,127]],6,false);
     for(let j=0;j<5;j++)V.fixture(k*68,-16.6+j*7.5,5.15,.26);
     // Rolled roof seam and repeating truss behind each side of the portal.
     for(let j=0;j<22;j++){
      const u=j*2.46,v=u+2.46;
      const rail=(x,h)=>[k*x,-16.99,14.2+11.4*cos(pi*x/110)+h];
      rod(rail(u,-1.33),rail(v,-1.33),.14,ink);
      rod(rail(u,j%2?-.06:-1.33),rail(v,j%2?-1.33:-.06),.083,alloy);
      for(let m=0;m<4;m++)rod([k*u,-31-19*m,rail(u,.761)[2]],[k*v,-31-19*m,rail(v,.761)[2]],.113,0xa5afad)
     }
    }
    // Former fairways and tree belts northwest of the candidate location.
    for(let j=0;j<8;j++){
     const x=-582+43*j;
     for(let k=0;k<12;k++){
      const y=-343+26*k;
      if((x>-390&&y<-235)||k%5===2)continue;
      tree(x+6*sin(2.1*j+k)+3.5*rnd(),y+8*rnd(),.92+.53*rnd())
     }
    }
    const embankment=[[-437,-566],[-350,-452],[-263,-342],[-185,-239],[-77,-105],[53,71],[142,174],[307,360],[497,539]];
    const north=embankment.slice(0,4),south=embankment.slice(7);
    for(const path of [north,south]){
     ribbon(path,6.8,.208,0x877e68,4);
     for(let k of [-1,1]){
      ribbon(path,.14,.24,0xb5b4a6,7,k*.78);
      shelterBelt(path.map(([x,y])=>[x+10*k,y-8*k]),9,1.13,5.02)
     }
    }
    for(let k=0;k<6;k++)shelterBelt([[-175+k*61,-541],[23+k*55,-384],[112+k*34,-265],[113+k*27,-144]],58,1.44,3.37);
    shelterBelt([[349,-593],[289,-437],[325,-367],[561,-274]],22,1.37,5.1);
    // Western cluster of low buildings, a tree-lined road and service courts.
    const western=[[-624,-179],[-559,32],[-505,208],[-448,360],[-403,512]];
    const near=[[-408,-14],[-363,126],[-310,291],[-256,455],[-209,635]];
    countyRoad(western,7.63,true,true);countyRoad(near,7.5,true,true);
    for(const path of [[[ -562,34],[-413,-9]],[[-487,248],[-317,202]],[[-444,367],[-312,311],[-176,333],[-67,336],[-32,422]],[[-399,519],[-107,446],[58,428],[136,455],[177,517],[204,589],[237,664]]])countyRoad(path,7.32);
    countyRoad([[-314,294],[-163,278],[-82,247],[-36,248],[21,425]],7.9);
    countyRoad([[-314,292],[-185,252],[-185,128]],8,true,true);
    countyRoad([[216,128],[247,161],[213,226],[127,299],[22,388]],5.8,false);
    for(const [x,y,w,d,h] of [[-566,-397,93,36,9],[-545,-393,32,94,9],[-500,-411,69,16,7],[-453,14,95,26,7],[-444,119,92,24,7],[-410,207,79,18,7],[-381,275,92,16,6],[-288,574,64,24,7],[-110,314,44,29,6],[-103,223,32,28,6],[217,177,47,39,6]]){
     neighbor(x,y,w,d,h,-.287,0xb6a595,h>7?0xe5e4dc:0x696866);
     shelterBelt([[x-w*.46,y+d*.6+18],[x+w*.51,y+d*.6-2]],4,.85,11)
    }
    parking(-536,98,61,47,-.3);parking(-517,278,91,52,-.3);
    farmstead(466,-136,.49);neighbor(554,-139,58,27,7,.48,0xc2b3a3,cream,true);
    // Grissom Air Museum. A winding walk around the static air park and
    // Heritage Building. The display aircraft are generalized silhouettes.
    const drives=[[692,33],[617,174],[555,295],[480,437],[412,564],[352,678]];
    for(const k of [-1,1])ribbon(drives,10,.157,0x8c8b83,4,k*9.3);
    countyRoad([[141,458],[206,481],[235,529],[267,600],[319,635],[368,643]],7.32);
    volume(2,309,517,177,216,.161,0,0x7d8955,.161);
    neighbor(251,435,36,27,7.1,-.439,0xb09677,0x8e8579,true);
    parking(236,501,78,27,1.21);
    ribbon([[239,471],[260,449],[294,435],[338,427],[370,463],[374,502],[351,546],[326,571],[285,561],[259,520],[255,477],[239,471]],4.1,.277,0xd8ccb4);
    ribbon([[266,495],[307,511],[329,479],[361,453]],3,.293,0xd8ccb4);
    ribbon([[285,442],[308,510],[324,557],[326,571]],3.2,.297,0xcebfa8);
    const displays=[[212,401,.31,.69],[301,411,.35,.44],[345,398,.71,.52],[375,427,1.39,.71],[396,463,1.27,.88],
     [389,503,2.3,.56],[378,532,2.56,.51],[353,565,2.49,.44],[333,589,2.43,.35],[303,588,2.68,1.14],
     [279,569,-.48,.38],[299,539,-.34,.42],[329,523,1.71,.36],[363,482,.4,.46],[299,462,.44,.58],[313,434,-.38,.36]];
    for(const [j,[x,y,a,s]] of displays.entries()){
     withFinish(3,()=>disk(x,y,17*s,15*s,.236,0,0xbdb4a3,a,0xbdb4a3,16));
     civilPlane(x,y,a,s,[0x333f51,0x85342b,0x445965][j%3]);
     const [u,v]=axis(x,y,16*s,0,a);
     stake(u,v,.072,1.02,ink);
     volume(7,u,v,1.12,.142,.83,.58,0x263952,a)
    }
    for(const [x,y] of [[269,446],[316,533],[361,452],[280,554]]){
     V.seat(x,y,.284,3.2);
     V.fixture(x+2.32,y,3.98,.279)
    }
    ribbon([[215,405],[221,425],[238,439],[259,448]],2.42,.254,0xc3b59f);
    ribbon([[264,445],[283,423],[323,415],[352,411],[370,440],[388,458]],2.62,.249,0xc9bda9);
    for(let i=0;i<15;i++)tree(212+i*11.3,375+6*sin(i),.87+rnd()*.58);
    for(let j=1;j<22;j++)tree(109+3.52*j,239+j*11,.75+rnd()*.53)
   }
   else if(id==='leap'){
    // Lebanon. Paired light-manufacturing bars and a glazed innovation bridge.
    volume(2,12,-103,319,240,.168,0,0x7d944f);
    volume(2,-48,26,116,55,.171,0,lawn);
    parkway(168,-220,168,142);parkway(-142,-216,153,-216);
    parkway(114,3,171,3);
    for(let k of [-1,1]){
     const x=k*96;
     cloister(x,-85,174,40,k===1?4:3,pi/2,0xe8e4dc,15,4.34,true);
     for(let i=0;i<16;i++){
      volume(7,x-19*k,-143+i*8.81,1.63,.69,.41,13.27,k===1?0xb57a4b:alloy);
     }
     parkway(131*k,-215,131*k,-15);
     parking(150*k,-107,156,29,pi/2);
     grove(k*55,-169,k*55,-43,21,4.8,.93);
     grove(k*83,-201,k*5,-201,13,4);
     trail(k*55,-179,k*55,-41,6);
     porch(x,-.03,k>0?'ADVANCED DESIGN':'ASSEMBLY LAB',18,0,0x345361)
    }
    forecourt(0,1,129,42,32,0xc8c7c0);
    const span=(j,v,h=0)=>[j*76,v,13.01+3.78*cos(3.72*j)+h];
    for(let i=0;i<64;i++){
     const a=(i-32)/32,b=a+1/32;
     for(let e of [0,7.7]){
      const c=e?0xe1e5eb:0x977450;
      face(e?7:19,span(a,-31,e),span(a,-10.3,e),span(b,-10.3,e),span(b,-31,e),c);
      rod(span(a,-10,e),span(b,-10,e),.39,e?cream:0x996a44);
      if(!e)rod(span(a,-10.01,-.34),span(b,-10.01,-.34),.057,0xffc060,11);
     }
     for(let v of [-12,-30]){
      face(14,span(a,v),span(b,v),span(b,v,7.7),span(a,v,7.7),0x648695);
      rod(span(a,v),span(a,v,7.7),.084,ink,9);
      if(v===-12&&i%2===0)rod(span(a,v,1.36),span(a+.03,v,7.5),.15,0xdeb372);
     }
    }
    for(const k of [-1,1]){
     for(let j=0;j<2;j++){
      let u=k*(.38+.39*j);
      for(const s of [-1,1])for(const v of [-14,-28]){
       rod([u*76,v,.32],span(u+s*.123,v),.594,0xcad2d4,7,8)
      }
     }
     publicWay(16*k,-155,16*k,-22,6.2,25);
     bed(50*k,-6,26,5.32,101);
     cluster(k*23,4,.43*k)
    }
    cloister(0,-162,97,30,3,0,0xc29267,12,3.7);
    porch(0,-147,'RESEARCH COMMONS',23);
    pool(0,-89,17,89);
    withFinish(15,()=>disk(0,-43,7,7,.26,.51,sand));
    // Polished hexagonal mirror tiles on a space frame.
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
     if(Math.abs(i+j)>2)continue;
     const x=1.41*(i+j*.5),z=5.79+j*1.222;
     const tile=(y,r)=>Array.from({length:6},(_,i)=>[x+r*sin(tau*i/6),y-.13*z,z+r*cos(tau*i/6)]);
     withFinish(7,()=>connect(tile(-43,.785),tile(-42.7,.785),0x514735));
     const q=tile(-42.698,.771);
     for(let k=0;k<6;k++)withFinish(13,()=>tri([x,-42.655-.13*z,z],q[k],q[(k+1)%6],0xf4a950));
     if(!j)rod([0,-43.94,.66],[x,-43.85-.12*z,z],.118,ink)
    }
    panel(0,-37.13,.616,5.1,.71,'PHOTONICS');
    trail(-103,7,129,7,9,0xccbfb4,.303);
    grove(-176,-188,-167,97,141,22,1.27);
    grove(-98,39,-17,114,62,19,1.22);
    publicWay(0,18,0,45,10,6,false);
    // LEAP lies in a grid of county roads with a wooded drainage channel
    // west of the site and a line of existing farm buildings to the east.
    const spine=[[137,-699],[173,-415],[197,-149],[225,103],[247,341],[282,693]];
    const crossroad=[[-710,-419],[-374,-417],[-79,-416],[176,-412],[719,-401]];
    countyRoad(spine,10.6,true,true);countyRoad(crossroad,7.8,true,true);
    countyRoad([[168,-216],[193,-216]],8,false);
    countyRoad([[168,3],[211,3]],8,false);
    countyRoad([[167,141],[225,141]],7,false);
    countyRoad([[-142,-216],[-172,-244],[-168,-320],[-124,-416]],7.4);
    const rail=[[-685,-684],[-642,-366],[-586,-58],[-527,286],[-465,686]];
    ribbon(rail,9,.176,0x706556,4);
    along(rail,1.96,(x,y,a)=>volume(9,x,y,.334,3.7,.188,0,0x504438,a));
    for(let k of [-1,1]){
     ribbon(rail,.18,.207,0xaeb0b0,7,k*.82);
     shelterBelt(rail.map(([x,y])=>[x+k*13,y]),7,1.2,5.8)
    }
    const drain=[[-288,-642],[-262,-463],[-312,-432],[-255,-297],[-182,-167],[-191,-54],[-161,24],[-85,138],[-36,241],[-3,438],[54,686]];
    ribbon(drain,6.72,.164,0x55705f,5);
    for(let k of [-1,1])shelterBelt(drain.map(([x,y])=>[x+13*k,y-4*k]),24,1.32,3.4);
    shelterBelt([[-509,-672],[-423,-666],[-285,-690],[-52,-678]],52,1.48,2.79);
    shelterBelt([[-491,2],[-467,253],[-456,412],[-303,410]],16,1.07,6.4);
    shelterBelt([[301,392],[547,399],[709,406]],13,1.15,5.1);
    shelterBelt([[-63,51],[-48,193],[-44,377],[-7,407]],64,1.48,2.17);
    for(const [x,y,a] of [[-424,-476,-.01],[111,-508,-.07],[179,144,-.08],[281,167,.03],[149,344,-.14],[175,435,-.01],[184,467,.15],[349,489,-.01],[211,566,-.037],[227,602,-.076],[-425,554,-.06]]){
     farmstead(x,y,a);
     const X=x<0?x:spine[3][0]+.106*(y-103);
     ribbon([[x+17,y+18],[x+21,y+22],[X,y+22]],5.84,.216,0xb6a987)
    }
    neighbor(-372,-531,47,13,6,pi/2,0xa69975,0xe1e0d5,true);
    basin(83,144,36,28,.11);
    ribbon([[116,144],[142,138],[164,142]],3,.245,0xbeb8aa);
    // Service bays, truck courts, and a small utilities yard behind the bars.
    for(const k of [-1,1]){
     for(let i=0;i<8;i++){
      const y=-155+i*8.34;
      volume(7,k*116.6,y,1.89,5.21,.25,4.58,0x889596);
      for(let j=0;j<8;j++)volume(9,k*117.58,y,.07,5.08,.64+j*.457,.051,0x515e65);
      volume(7,k*119.31,y,6.24,5.5,4.84,.24,cream)
     }
     volume(4,123*k,-125,12.23,75,.205,0,0x87847c);
     for(let j=0;j<6;j++)volume(9,123*k,-153+8.21*j,9,.127,.215,0,0xe7d5a4);
     ribbon([[k*93,1],[k*93,12],[k*57,12],[k*33,25],[k*5,25]],5,.244,0xd3c9b9);
     ribbon([[k*16,-94],[k*66,-94],[k*77,-91]],4,.324,0xd8ceba);
     ribbon([[k*58,-165],[k*59,-188],[k*75,-190],[k*92,-177]],4.3,.257,0xc8bfac);
     volume(7,k*116,-194,18,23,.26,4.44,0xb1b3a7);
     for(let j=-2;j<=2;j++)volume(9,k*116,-194+j*3.77,14,2.65,4.71,.46,0x676e70);
     for(let i=0;i<6;i++)V.fixture(k*63,-108+i*10.5,4.91,.261)
    }
    // Planting frames the entrance under the arched crossing.
    for(const k of [-1,1]){
     bed(13.14*k,17.5,12.8,5.21,134,.339);
     bed(9.46*k,31.8,6.23,9.11,94,.249);
     V.seat(16.7*k,14.43,.337,3.5);
     for(let i=0;i<5;i++)lit(6.1*k,15.65+4.3*i,.91,i<2?.322:.236);
     for(let i=0;i<4;i++){
      const x=k*(28+i*8.12);
      volume(15,x,-14,1.97,2.12,.226,.24,0xab9d88)
     }
    }
    // Entry across the planted swale, and a covered cycle rack.
    ribbon([[0,39],[17,49],[86,48],[123,32],[168,27]],4.45,.245,0xc4bfa9);
    for(let i=-3;i<=3;i++){
     let x=47+i*2.4;
     if(i%3===0)for(let k of [-1,1])volume(7,x,31.2+1.6*k,.168,.167,.153,3.18,ink);
     volume(13,x,31.2,2.35,4.02,3.4,.13,0x42637a);
     for(let k of [-1,1])volume(7,x,31.2+1.88*k,2.48,.143,3.21,.19,ink)
    }
    volume(3,47,31.2,19.11,6,.164,0,0xc7c0b8);
    for(let j=0;j<6;j++)V.cycle(40+j*2.73,31.2,.185,j%2?0x3b646b:0xb78744)
   }else if(id==='purdue'){
    // West Lafayette. Brick courtyards open south onto a long green mall.
    volume(2,9,14,346,344,.13,0,0x748c51);
    parkway(-181,166,198,166);parkway(-168,-153,-168,162);
    parkway(165,-147,165,157);
    parking(112,124,82,47);parking(-117,124,69,43);
    function college(x,y,w,d,f,a){
     const o=atelier(x,y,a),z=f*4.11+.42;
     withFinish(8,()=>o.box(0,0,w,d,.21,z,0x964f3b));
     withFinish(15,()=>{
      o.box(0,0,w+1.14,d+1.22,.27,.77,0xd1ba97);
      o.box(0,0,w+1.89,d+1.8,z-.74,.84,0xf6edd5);
      o.box(0,0,w+.67,d+.67,z+.13,.49,0xbd9f78)
     });
     for(const k of [-1,1]){
      const t=(u,v,h)=>o.p(u*w*.52,v*d*.53,h+z);
      face(7,t(-1,k,.66),t(1,k,.66),t(.794,0,5.52),t(-.794,0,5.52),0x526567);
      withFinish(7,()=>tri(t(k,-1,.66),t(k,1,.66),t(k*.794,0,5.52),0x455558));
      const n=Math.round(w/4.5);
      for(let i=0;i<n;i++){
       const u=w*((i+.5)/n-.5);
       for(let j=0;j<f;j++){
        const h=1.544+j*4.11,v=d*k*.5;
        withFinish(14,()=>o.box(u,v,2.28,.202,h,2.437,0x436075));
        withFinish(7,()=>{
         o.box(u,v+.134*k,.096,.14,h,2.456,0x282f2e);
         o.box(u,v+.124*k,2.3,.14,h+1.74,.076,0x282f2e)
        });
        withFinish(15,()=>{
         o.box(u,v+.09*k,2.64,.472,h-.16,.186,sand);
         o.box(u,v+.144*k,2.62,.45,h+2.42,.217,cream)
        })
       }
      }
     }
    }
    college(0,-86,109,30,4,0);
    for(let k of [-1,1]){
     college(95*k,-62,114,28,3,pi/2);
     college(94*k,48,79,24,3,pi/2);
     publicWay(k*42,-65,k*42,83,7.4,24,true,.317);
     trail(k*134,-136,k*134,87,4);
     trail(k*40,74,k*12,104,7);
     grove(147*k,-133,145*k,106,30,7,1.05);
     grove(2*k,-146,143*k,-146,26,7,1.22);
     for(let i=0;i<4;i++){
      const y=-15+i*24;
      bed(k*28,y,4.04,14,69);
      tree(k*28,y,1.16);V.seat(k*23,y,.246)
     }
    }
    forecourt(0,-50,77,41,23,0xd7c6a9);
    publicWay(0,-36,0,159,9.72,35,false,.326);
    // Cut-stone portico, stepped bell chamber and a verdigris roof.
    volume(15,0,-72,31,8,.29,16.79,0xe3d6bb);
    volume(14,0,-67,23,.76,.57,12.84,0x35495c);
    for(let j=-4;j<=4;j++){
     if(!j)continue;
     let x=j*3.49;
     stake(x,-62,.613,12.76,0xe8dec6,15);
     stake(x,-62,.895,.87,sand,15);
     stake(x,-62,.987,.62,cream,15,12.5)
    }
    volume(15,0,-65,34,9,13.04,2.93,0xe6dbbe);
    signage('ACADEMIC COMMONS',0,-60.434,14.49,19.22,1.12,0,0x1e2523);
    for(let j=-1;j<=1;j++)V.doors(j*6.84,-66.56,3);
    volume(8,0,-85,16,16,17.28,11.73,0x924c37);
    volume(15,0,-85,17.2,17.2,28.68,1.45,cream);
    for(let k of [-1,1])for(let l of [-1,1])volume(15,k*5.5,-85+l*5.5,1.42,1.42,30.1,8.04,0xf2e6cb);
    volume(15,0,-85,15,15,38,1.236,cream);
    withFinish(7,()=>connect(rect(0,-85,15.41,15.41,0,39.21),rect(0,-85,1.72,1.72,0,48),0x486654));
    stake(0,-85,.162,6.14,bronze,13,47.7);
    // A freestanding metal sun dial set in the brick plaza.
    withFinish(15,()=>disk(0,52,20,20,.333,.04,0xbfa276));
    stake(0,52,7.6,.42,sand,15);
    stake(0,52,5.61,.16,0x916745,13,.71);
    for(let i=0;i<20;i++){
     const t=pi*(i/20+.013);
     rod([5.6*cos(t),52+sin(t)*5.6,.893],[7.2*cos(t),52+sin(t)*7.2,.893],.097,0xba8c5d)
    }
    for(let side of [-1,1]){
      const a=[-.1,48.14,.915],b=[2.7*side,53.4,.925],c=[.26*side,48.04,8.11];
      withFinish(13,()=>tri(a,b,c,0xdbab61));
      rod(b,c,.092,0x947142)
    }
    face(13,[-2.7,53.4,.925],[2.7,53.4,.925],[.26,48.04,8.11],[-.26,48.04,8.11],0xdcb273);
    withFinish(9,()=>tri([-.1,48.14,.915],[-.26,48.04,8.11],[.26,48.04,8.11],ink));
    for(let k of [-1,1]){
     trail(k*84,33,k*16,50,6.6);
     cluster(22*k,53,pi/2*k);
     bed(k*26,-45,6,18,178)
    };
    // Clarify the tower from every direction: a real bell, louvered upper
    // bay and clock faces inset into the brick. Keep the existing roofline.
    stake(0,-85,.23,3.54,0x675944,13,34.61);
    withFinish(13,()=>{
     let ring;
     for(const [r,z] of [[1.96,31.27],[1.96,31.6],[1.53,31.93],[1.14,33.21],[.99,34.1],[.51,34.58],[.17,34.64]]){
      const row=oval(0,-85,r,r,z,0,24);
      if(ring)connect(ring,row,0x937045);
      ring=row
     }
    });
    for(let k=0;k<4;k++){
     const a=k*pi/2,o=atelier(0,-85,a),pt=(r,t,b=8.49)=>o.p(r*sin(t),b,25.1+r*cos(t));
     for(let j=0;j<32;j++){
      const t=tau*j/32,b=tau*(j+1)/32;
      withFinish(15,()=>tri(pt(0,0),pt(2.77,t),pt(2.77,b),0xf2e4c6));
      rod(pt(2.77,t,8.52),pt(2.77,b,8.52),.118,0xab8d57,13)
     }
     for(let j=0;j<12;j++)rod(pt(2.14,j*pi/6,8.58),pt(2.62,j*pi/6,8.58),.069,ink,9,4);
     for(const [a,r] of [[.97,2.14],[-1.05,1.62]])rod(pt(0,0,8.64),pt(r,a,8.64),.105,ink,9);
     for(let j=0;j<3;j++)o.box(0,5.64,10,.45,35.6+j*.61,.28,0x819386)
    }
    // Doorways on the side colleges connect to a continuous cloister walk.
    for(const k of [-1,1]){
     for(const y of [-62,48]){
      const x=k*(y<0?81:82);
      const f=atelier(x,y,k*pi/2);
      f.doors(0,.23,3,.351,3.15);
      f.box(0,1.89,8.6,5.6,4.03,.436,0xd8c29e);
      for(let s of [-1,1])f.box(3.53*s,3.94,.42,.42,.235,3.92,0xe1d2b5);
      ribbon([[x,y],[k*63,y],[k*42,y+(y<0?7:0)]],5.72,.358,0xd5bd9e)
     }
     ribbon([[k*22,-40],[k*42,-42],[k*63,-22],[k*64,68],[k*85,94],[k*96,103]],4.4,.251,0xcbb697);
     ribbon([[k*16,-34],[k*25,-9],[k*25,20],[k*13,36]],3.2,.242,0xcbb59a);
     ribbon([[k*65,5],[k*134,5],[k*165,6]],5,.31,0xc9b599);
     for(let j=0;j<7;j++){
      const y=-33+j*17.4;
      tree(k*71,y,.9+.11*sin(j));
      V.fixture(57*k,y,4.5,.239)
     }
     countyRoad([[k*112,143],[k*112,167]],7.2,false);
     for(let j=0;j<4;j++){
      const x=23.5*k,y=86+j*17;
      tree(x,y,1.18);V.seat(x-4*k,y,.246,2.7);V.fixture(x+3*k,y-4,4.7,.29)
     }
    }
    ribbon([[-165,-150],[-165,-175],[162,-175],[165,-144]],8.3,.222,0x6e6c68,4);
    // Road and building masses visible around Purdue Research Park. The
    // surrounding commercial and residential blocks are separate context.
    const western=[[-371,-661],[-298,-305],[-256,-107],[-195,193],[-151,392],[-88,703]];
    const southern=[[-647,469],[-494,444],[-319,413],[-154,393],[6,353],[107,318],[232,253],[380,180],[542,123],[699,91]];
    const eastern=[[361,-660],[410,-462],[470,-236],[502,-92],[551,122],[628,522]];
    countyRoad(western,9,true,true);
    countyRoad(southern,12,true,true);
    countyRoad(eastern,9.2,true,true);
    countyRoad([[-664,26],[-449,-29],[-261,-67],[-168,-67]],7.3);
    countyRoad([[165,155],[206,202],[235,251]],8);
    countyRoad([[-164,165],[-167,276],[-144,386]],8.5);
    countyRoad([[167,-146],[181,-247],[185,-474],[198,-576],[367,-647]],8.3);
    ribbon(southern,3.62,.207,0xcabfa9,3,-11);
    shelterBelt(southern.map(([x,y])=>[x,y-18]),5,1.12,12.47);
    shelterBelt(western.map(([x,y])=>[x+17,y]),6,1.09,14.2);
    shelterBelt([[-419,-1],[-395,64],[-379,114],[-294,98]],6,1,9);
    // The U-shaped building west of the field encloses a small court.
    const park=atelier(-329,40,-.205);
    neighbor(...park.xy(34,0),31,90,9,-.205,0x958878,0xe2e3df);
    for(let k of [-1,1])neighbor(...park.xy(-21,k*32),79,24,9,-.205,0xae8b70,0xedeeeb);
    ribbon([park.xy(-74,-53),park.xy(-72,55),park.xy(61,55),park.xy(63,-58),park.xy(-74,-53)],8,.203,0x6e706e,4);
    parking(-294,-22,96,25,-.205);
    ribbon([[-239,115],[-393,150],[-422,254],[-437,327]],38,.164,0x36576a,5);
    basin(-399,289,46,61,.37);
    neighbor(-317,328,38,34,6,-.215,0xbfae8c,0xe9e8db);
    parking(-257,338,72,41,-.221);
    countyRoad([[-335,392],[-352,320],[-203,281]],6,false);
    neighbor(206,-609,77,50,6,-.19,0xcaae86,0xb6af9d);
    neighbor(632,-201,81,37,6,1.33,0xb29d88,0xe5dac9);
    countyRoad([[491,-234],[590,-262],[613,-223]],7,false);
    neighbor(351,420,113,53,10,1.01,0xbda692,0xe9e6de);
    volume(3,342,382,187,112,.088,0,0xc4baa6,1.02);
    parking(331,338,94,48,-.482);
    countyRoad([[237,248],[289,359],[334,453]],7,false);
    neighbor(189,212,37,22,6,-.414,0x94775e,0x7d7a73);
    basin(222,606,72,51,-.71);basin(-352,562,34,95,-.286);
    for(let j=0;j<3;j++){
     const p=atelier(-228+j*27,548,-.204);
     for(let k of [-1,1])neighbor(...p.xy(0,k*55),19,87,8,-.206,0xb3aa9d,0xe6e4db);
     ribbon([p.xy(-13,-116),p.xy(-13,114)],8,.173,0x666864,4)
    }
    // Neighborhood streets south of the park and two recreation diamonds.
    for(let j=0;j<4;j++){
     const x=-86+j*77;
     const y=451-j*13;
     countyRoad([[x-16,y-34],[x,y+20],[x-26,y+172]],6.9,false);
     for(let i=0;i<8;i++){
      const h=y+i*18.5;
      for(let k of [-1,1]){
       const u=x+k*22-i*2.61;
       neighbor(u,h,12,13,4.34,.164,0xb9a084,[0x67625c,0x776758,0x96918a][(i+j)%3],true);
       tree(u+k*9.6,h+4,1.07)
      }
     }
    }
    for(const [x,y] of [[573,466],[606,589]]){
     withFinish(6,()=>disk(x,y,26,26,.16,0,0xc79e79,0,0xc79e79,32));
     withFinish(2,()=>disk(x,y,14.1,14.1,.175,0,0x759457));
     for(const k of [-1,1])ribbon([[x,y+19],[x+58*k,y-39]],.32,.191,cream,9)
    }
    for(let i=0;i<4;i++)shelterBelt([[297+i*27,619],[355+i*28,554],[436+i*21,492]],28,1.18,4.12)
   }else if(id==='indy'){
    // Indianapolis. A curved roof follows the airside edge.
    volume(2,33,-2,304,301,.146,0,0x718456);
    parkway(-142,112,233,112);parkway(201,-128,201,111);
    parking(126,79,97,43);parking(-84,76,77,43);
    hall(12,-4,156,69,0,(t,b)=>11+14.31*sin(pi*t)**2+4.28*sin(t*3*pi)+(b-.44)*1.55,'AVIATION HALL',0xe9e8de,7,0x384d61,74,true);
    for(let j=-2;j<=2;j++){
     if(!j)continue;
     const x=12+j*26;
     for(let k of [-1,1])rod([x,3,.33],[x+k*7,1,12.934+8.55*cos(j*.78)],.362,0xf0f2eb,7,8)
    }
    panel(12,2,13.71,29.51,3.84,'INDIANAPOLIS',0x324659);
    forecourt(12,21,159,41,25,0xbbb9b4);
    for(let k of [-1,1]){
     bed(12+48*k,23,21,4.47,142);
     cluster(12+31*k,18,k*.224);
     publicWay(12+k*17,38,12+k*17,107,7.26,14);
     for(let i=0;i<5;i++){
      V.fixture(12+k*(25+i*8.59),37.7,5.03,.342)
     }
    }
    for(let j=trees.length-1;j>=0;j--){
     const [x,y]=trees[j];
     if(y>1&&y<100&&Math.abs(x-12)<16)trees.splice(j,1)
    }
    pool(12,65,17,44);
    for(let i=0;i<7;i++){
     const y=66+i*.79;
     rod([4,y,.68],[20,y,.68],.22,0x916c4e,19,6)
    }
    cloister(144,-2,91,38,3,pi/2,cream,15,5.26,true);
    cloister(11,-130,149,34,3,0,alloy,7);
    hall(-64,-97,47,48,pi/2,t=>14+5.8*sin(t*pi),null,alloy);
    trail(13,-114,13,-71,14);
    trail(91,-21,132,-21,12);
    grove(189,144,-153,134,51,12,.92);
    grove(-90,9,-109,128,28,6,.78);
    grove(187,-52,186,-145,16,5);
    for(let i=-1;i<=1;i++)motorcar(51+i*7,32,.329,1.71,[0xece8dc,0x48576b,0x90979b][i+1],!i);
    // Make each independent aviation wing reachable from the court.
    airwalk(89,-29,126,-29,5.08,6.1);
    airwalk(7,-114,7,-72,5.08,6.1);
    for(const k of [-1,1]){
     const x=12+k*48;
     for(let j=-3;j<=3;j++){
      V.bollard(x+j*3.42,27.4,.312);
      if(j%2)V.seat(x+j*3.42,19.12,.32,2.32)
     }
     const edge=k===1?126:-84;
     ribbon([[12+34*k,42],[edge,47],[edge,62]],4.52,.297,0xd0c4ab);
     ribbon([[12+46*k,2],[12+52*k,17],[12+74*k,37]],5.21,.32,0xd7c9b4);
     countyRoad([[edge,97],[edge,113]],7.6,false);
     for(let j=-2;j<=2;j++)stake(12+k*7.11,67.66+j*1.19,.116,.63,0x675845,7,.426)
    }
    // A timber crossing ties the two paths across the reflecting pool.
    volume(19,12,68.44,17.88,5.6,.763,.184,0xab7750);
    for(let k of [-1,1]){
     landing(12+k*8.94,68.44,k<0?pi:0,2.8,5,.947,.346);
     for(let j=-3;j<=3;j++)volume(9,12+j*2.8,68.4+k*2.66,.072,.069,.92,1.06,ink);
     rod([3.4,68.4+k*2.66,1.94],[20.6,68.4+k*2.66,1.94],.068,0xc3b696)
    }
    panel(145,46,.31,17,1.68,'FLIGHT LAB',0x314a5e);
    ribbon([[144,49],[144,57],[170,57],[170,111]],4,.285,0xcebc9e);
    // Airport vicinity. The surrounding pavement, water, distribution
    // buildings and drainage strips follow the existing aerial, not a new
    // runway or commercial terminal proposed by the state.
    const approach=[[-542,502],[-458,383],[-375,246],[-280,72],[-172,-118],[-87,-255],[14,-411],[125,-562],[234,-702]];
    countyRoad(approach,12.2,true,true);
    countyRoad([[-142,112],[-221,113],[-276,81]],8.1,true);
    countyRoad([[201,-128],[208,-193],[270,-229],[378,-221],[444,-208],[562,-209],[700,-249]],7.58);
    countyRoad([[103,-526],[199,-467],[278,-416],[364,-366],[404,-288],[415,-216]],7);
    countyRoad([[-453,374],[-430,398],[-412,424]],5.4,false);
    const treeline=[[-604,334],[-516,190],[-378,-8],[-269,-222],[-145,-388],[-67,-518],[-23,-670]];
    for(let j=0;j<4;j++)shelterBelt(treeline.map(([x,y])=>[x-j*12,y-8*j]),39,1.41,3.88);
    shelterBelt([[187,-530],[288,-492],[471,-516],[598,-450]],12,1.18,8.7);
    // Detention basins and warehouses on the other side of the tree line.
    basin(-509,-108,91,63,.51);
    basin(359,-557,119,54,.29);
    for(const [x,y] of [[-623,-301],[-496,-514]]){
     const angle=.54,t=atelier(x,y,angle);
     neighbor(x,y,103,163,12.8,angle,0xb8b5a3,0xe2dfd9);
     withFinish(4,()=>t.box(81,0,50,182,.134,0,0x858579));
     for(let j=-8;j<=8;j++){
      t.box(51,j*9.02,1.8,4.44,.19,5.07,0x525b5b);
      t.box(54,j*9.02,5.3,5.74,5.27,.236,cream);
      if(j%3===1)t.box(61,j*9.02,15.41,3.21,.231,3.94,0xc2c4bd)
     }
    }
    const boundary=[[-629,-109],[-559,-149],[-442,-341],[-361,-494],[-302,-566]];
    countyRoad(boundary,8.7,true);
    countyRoad([[543,-445],[586,-265],[627,-84],[685,101]],9.04);
    const concourse=[[-366,629],[-193,584],[81,513],[366,438],[628,370]];
    const pavement=[[57,707],[371,624],[487,594]];
    for(const [pts,w] of [[concourse,28],[pavement,51]]){
     ribbon(pts,w+6,.174,0x8e8d81,4);
     ribbon(pts,w,.194,0xbcb9ae,3);
     for(let k of [-1,1]){
      ribbon(pts,.297,.218,0xf1ead8,9,k*(w*.5-1));
      ribbon(pts,2.2,.21,0x8d9087,4,k*w*.21)
     }
     along(pts,18,(x,y,a)=>volume(9,x,y,8,.44,.234,0,w===51?0xfffae0:0xecbd58,a))
    }
    const apron=[[-384,451],[-378,519],[-346,602],[-295,618]];
    ribbon(apron,28,.202,0xbab5a9);
    const apronSite=atelier(-392,459,-.261);
    withFinish(4,()=>apronSite.box(5,0,173,102,.163,0,0x5d6161));
    volume(3,-392,459,158,75,.189,0,0xc2bcae,-.261);
    for(let k of [-1,1]){
     const line=[apronSite.xy(-50,k*36),apronSite.xy(68,k*36),apronSite.xy(77,k*27),apronSite.xy(77,0)];
     ribbon(line,.35,.219,0xf1d691,9);
     for(let i=-3;i<=3;i++){
      const [x,y]=apronSite.xy(14+i*17,k*44);
      stake(x,y,.196,.66,ink,9,.18);
      stake(x,y,.235,.1,0xf6d7a1,11,.84)
     }
    }
    ribbon([apronSite.xy(-6,-42),apronSite.xy(69,-42),apronSite.xy(85,-22),apronSite.xy(85,16),apronSite.xy(66,42),apronSite.xy(23,42)],6,.216,0xa9a99b,4);
    for(let j=0;j<4;j++){
     const [x,y]=apronSite.xy(-64+j*14,-41);
     V.fixture(x,y,8.1,.18)
    }
    for(let j=0;j<5;j++)volume(9,-435+j*21,461-j*5.47,.237,64,.243,0,0xe2cf9b,-.261);
    civilPlane(-378,446,1.299,1.28,0x1c475f);
    civilPlane(338,446,1.314,1.62,0x315787);
    // Curb at the airport edge, planted roadside inlet, and east parking.
    ribbon([[-339,553],[-108,494],[169,421],[429,354],[692,285]],4.4,.206,0xd7cbbb);
    ribbon([[102,-507],[228,-433],[345,-374],[387,-323]],5.2,.211,0xcfbf9d);
    parking(681,-153,75,121,-.28);
    for(let j=-2;j<=2;j++){
     const x=230+j*37.427,y=-492+j*21.27;
     volume(7,x,y,39.2,9.61,3.4,.55,0x3a4451,.511);
     for(let k of [-1,1])volume(9,x+12*k,y+6.75*k,.32,.33,.128,3.42,ink);
     for(let i=-3;i<=3;i++)volume(13,x+4.79*i,y+2.68*i,5.21,9.34,3.97,.134,0x253654,.511)
    }
    for(let j=0;j<3;j++)shelterBelt([[247,-217-j*8],[342,-193-j*8],[514,-188-j*10]],12,1.09,8.76);
    for(let k of [-1,1]){
     for(let j=-3;j<=3;j++){
      let x=12+k*(42+j*6.4);
      V.fixture(x,-88,5.4,.245)
     }
     ribbon([[12+k*19,-77],[12+k*71,-79],[12+k*78,-117]],4,.25,0xccb796)
    }
   }
   else if(id==='bridgeport'){
    // Charles Pointe. Fieldstone lodge, deep timber eaves and downhill gardens.
    withFinish(2,()=>disk(1,17,178,156,.143,0,0x6e884f,-.196,0x6e884f,82));
    parkway(-176,139,184,139);parkway(-173,139,-183,-102);
    parking(-115,102,77,36);parking(121,102,82,37);
    for(let i=0;i<6;i++){
     const start=-232+i*83;
     const next=start+83;
     const f=x=>-135-.18*x-24*sin(x/49);
     grove(start,f(start),next,f(next),94,36,1.53);
     grove(start,185,next,165,46,16,1.28);
    }
    grove(-207,-114,-209,117,116,23,1.39);
    grove(171,-153,206,149,103,22,1.45);
    hall(0,-18,73,47,0,(t,v)=>12.63+(13.14+1.6*v)*(1-2*Math.abs(t-.5)),'CHARLES POINTE',0x876345,12,0x44372c,36);
    for(let side of [-1,1]){
     const x=side*33;
     volume(15,x,-16,6.81,12.42,.23,18.73,0xb5a68f);
     volume(7,x,-16,7.84,13.11,18.89,.644,0x574c45);
     for(let j=0;j<6;j++){
      const y=-11.63+j*.54;
      rod([side*33,y,12.31],[0,y,25.82],.483,0x905434,19,4)
     }
     for(let j=0;j<6;j++){
      const u=(j+.5)/6,v=(j+1.5)/6;
      rod([u*side*27,-10,12.49],[side*27*v,-10,25.51-v*10.57],.194,timber,19,6)
     }
     rod([0,-10,26.38],[0,-10,12.61],.197,timber,19,8);
     rod([-33,-10,12.41],[33,-10,12.41],.261,timber,19,6);
     const a=side*.139;
     cloister(side*86,-40,81,28,3,a,0xab7f58,19,5.22,true);
     place(side*112,22,88,22,11,side*1.531,0xbca386,0x6c584a);
     trail(side*85,-26,side*81,79,7);
     trail(side*99,27,side*29,27,9);
     grove(side*97,-92,side*37,-93,29,11,1.3);
     grove(side*134,-56,side*143,66,31,17,1.32);
     grove(side*119,66,side*57,73,14,9,1.14);
     // Planted stepped slopes frame the lower amphitheater.
     for(let j=0;j<5;j++){
      const x=side*(46+j*6.7);
      volume(15,x,35,6.73,44,.18,.387+j*.395,0xb7a28b);
      volume(2,x,35,6.35,43,.58+j*.395,0,0x738750);
      for(let n=0;n<28;n++)shrub(x+4*rnd()-2,16+rnd()*38,.6+j*.395,.85+rnd()*.94,.51+rnd()*.58,n%5===0?2:3)
     }
    }
    forecourt(0,7,74,41,24,0xccb397);
    withFinish(15,()=>disk(0,54,35,35,.194,.075,0xe1cfb3));
    gardenSteps(0,52);
    for(let k of [-1,1]){
     cluster(23*k,7,k*.59);
     publicWay(k*29,25,k*29,113,6.44,14,true);
     trail(k*29,107,0,130,8);
     grove(k*12,89,k*14,111,7,4,.93)
    }
    volume(15,0,-10,65,1.37,11.97,.46,0xa68969);
    trail(0,129,0,144,12)

    // WV response pp. 6–10 and 40. The state's 305 developable acres are
    // a selection within the larger Charles Pointe plan, not a surveyed USSA
    // boundary. The academic, residential and training layout is illustrative.
    const B=siteWorks(),{street,path,curve,wing,row}=B;
    const land=(pts,tint)=>B.polygon(pts,tint,.084,2);
    land([[-552,-179],[-451,-263],[-146,-277],[217,-342],[526,-265],[479,-43],[556,103],[468,306],[210,318],[-63,306],[-266,262],[-574,184]],0x849250);
    land([[-556,282],[-309,287],[-194,352],[233,338],[437,351],[467,562],[120,649],[-398,621],[-547,517]],0x859057);
    street([[-182,-102],[-179,-192],[-145,-213],[160,-214],[212,-167],[216,31],[182,139]],8.1,false,true);
    street([[-173,137],[-317,154],[-562,171],[-656,214],[-715,272]],8.1,false,true);
    street([[181,139],[240,122],[356,128],[484,82],[572,44]],8.1,false,true);
    street([[-325,154],[-333,-83],[-280,-205],[-188,-216],[-145,-213]],7.5,false,true);
    street([[0,139],[0,184],[-130,202],[-237,255],[-285,329],[-315,483],[-284,548],[2,540],[127,500],[217,432],[287,329],[315,233],[356,126]],8.37,false,true);
    for(const s of [-1,1]){
     street([[s*117,109],[s*117,139]],7.2);
     path([[s*28,140],[s*28,171],[s*95,182]],4.8);
     path([[s*47,-48],[s*34,-75],[s*34,-157],[s*96,-187]],4.61);
     row([s*47,-101],[s*47,-174],7,1.05);
     path([[s*132,63],[s*145,31],[s*230,31]],5.26);
     path([[s*162,38],[s*161,-129],[s*111,-159]],4.11)
    }
    // Administration, technology support, classrooms, engineering and two
    // specialized research halls separated by a shared testing court.
    wing(0,-158,119,28,3,0,'ADMINISTRATION',0x9c674e,true);
    wing(-252,-90,84,24,3,0,'ACADEMICS',0xab7050,true);
    wing(-246,56,89,31,3,pi,'SCIENCE',0x9f7759);
    for(const [x,y,w,d,n,name] of [[303,-161,110,28,3,'ENGINEERING'],[451,-175,108,32,3,'RESEARCH'],[442,-38,119,41,2,'LABORATORIES'],[297,-27,87,37,2,'TECHNOLOGY']]){
     wing(x,y,w,d,n,y<-90?0:pi,name,0xb07e5a);
     path([[x,y+(y<-90?15:-16)],[x,-92]],4.7)
    }
    path([[207,-92],[511,-92]],6.14);
    for(const s of [-1,1]){
     row([239,-92+s*13],[499,-92+s*13],19,1.06);
     row([-314,-18+19*s],[-183,-18+19*s],10,.92)
    }
    path([[-329,-17],[-170,-17]],5.4);path([[-249,-80],[-249,42]],4.73);
    street([[167,-206],[280,-242],[403,-249],[521,-224],[538,-71],[505,65],[476,87]],7.7,false,true);
    parking(305,52,98,39);street([[305,61],[311,125]]);
    parking(-261,112,93,34);street([[-260,123],[-260,145]]);
    // Western physical-training grounds, fitness center and entry drive.
    B.track(-447,-21,.14,1,true);B.courts(-560,55,.12,3);
    wing(-451,-177,88,41,2,.14,'FITNESS',0x997151,true);
    path([[-451,-158],[-451,-112],[-372,-112],[-335,-75]],4.4);
    curve([[-345,87],[-397,93],[-513,95],[-560,107],[-577,170]],4.71);
    path([[-343,98],[-360,-106],[-522,-127],[-538,-7]],3.86);
    row([-523,113],[-364,109],15,.88);
    street([[-451,165],[-449,101]],6.7);
    // Residential greens with separate dining, student support and health
    // facilities. A ceremonial lawn leads to the original outdoor classroom.
    for(const [x,y,label] of [[-429,331,'RESIDENCES'],[-420,476,''],[-170,384,''],[-155,489,''],[54,397,''],[51,484,'']]){
     const s=y>448?-1:1;
     wing(x,y,104,24,4,s>0?0:pi,label,0x9b6048,true);
     path([[x,y+s*12],[x,x<-300?412:439]],4.4);
     for(const k of [-1,1])row([x+10*k,y+s*28],[x+51*k,y+s*28],4,.81)
    }
    path([[-510,412],[-318,412],[-268,438],[161,438]],4.8);
    street([[-316,494],[-396,541],[-517,519],[-538,420],[-542,308],[-496,253],[-488,168]],7.56,false,true);
    wing(192,205,115,25,2,.03,'DINING',0x966c54,true);
    wing(398,203,99,31,2,-.27,'STUDENT HEALTH',0xb59477);
    wing(371,406,121,34,3,pi-.195,'STUDENT LIFE',0xaa7553,true);
    path([[189,216],[190,283],[294,256],[400,221]],4.17);
    path([[370,398],[354,349],[287,329]],4.21);
    curve([[-100,185],[-121,227],[-112,290],[-40,318],[113,286],[138,244],[132,201]],5.34);
    flat(0,246,138,78,0x71934c,0,.196);
    for(let k of [-1,1]){
     path([[k*73,198],[k*73,291],[k*72,354],[k*123,389]],4.85);
     path([[-73,246+k*43],[73,246+k*43]],5.13);
     row([k*81,212],[k*81,290],7,1.14);
     mainPost(k*59,196).flag(0,0,17.25)
    }
    path([[-1,186],[-1,203]],8);
    const stage=mainPost(0,197);
    for(let j=0;j<3;j++)stage.box(0,2.34-j*1.14,37-j*2.1,2.38,.19,.26+j*.29,0xc9b492,15);
    stage.box(0,-2.64,32,6.1,.21,.81,0xc1af96,15);
    stage.box(0,-5.72,32,.38,1.02,1.12,0x766050,19);
    // Riparian strips and stepped stormwater ponds, including the two
    // prominent basins on either side of the central site.
    const brook=[[-780,-274],[-674,-131],[-633,91],[-581,217],[-391,224],[-218,291],[-106,319],[97,322],[281,302],[500,281],[640,196],[691,95]];
    curve(brook,13.8,0x5a814b,.147,5.7,2,0x6c864f);
    curve(brook,4.23,0x496e65,.184,1.61,5,0x6d8352);
    for(const [x,y,w,d,a] of [[-778,-277,65,32,.32],[-877,-169,39,16,.24],[671,191,48,32,-.42],[680,88,49,21,.23],[587,253,24,13,-.03]]){
     withFinish(2,()=>disk(x,y,w+5,d+5,.175,0,0x75874b,a));
     withFinish(5,()=>disk(x,y,w,d,.19,0,0x427678,a));
     for(let j=0;j<60;j++)shrub(...axis(x,y,(w+3)*cos(j*tau/60),(d+3)*sin(j*tau/60),a,.18),2.54,1.82,j%4)
    }
    for(const [A,C] of [[[-757,-218],[-660,35]],[[-660,35],[-614,158]],[[-536,220],[-374,219]],[[-213,296],[-142,307]],[[103,323],[226,305]],[[377,291],[513,269]],[[588,268],[722,135]]]){
     B.grove(A,C,58,22,1.19)
    }
    // Plan inset at p. 8 (2048 × 1325). Fit by the interchange, pond,
    // Worthington streets and ballfields. The development outside the
    // academic program remains context, not additional Space Academy land.
    const mapPoint=(u,v)=>[-2628+2.57*u+.57*v,-852-.57*u+2.57*v];
    const mapPath=(nodes,w=7.6,main=false)=>street(nodes.map(p=>mapPoint(...p)),w,main,true);
    const angle=-.218;
    const mapped=(x,y,b=0)=>mainPost(...mapPoint(x,y),angle+b);
    mapPath([[598,1148],[675,1140],[911,1138],[1097,1150],[1184,1107],[1279,1044],[1308,1020],[1514,974],[1606,957],[1801,930]],12.6,true);
    mapPath([[1586,237],[1547,415],[1551,572],[1574,738],[1552,878],[1519,980]],14.4,true);
    mapPath([[647,1148],[685,1022],[765,870],[809,810],[1036,817],[1170,800],[1395,806],[1515,856],[1560,855]],9.31,true);
    mapPath([[1101,1148],[1111,1026],[1100,936],[1146,841],[1194,798]],8.6);
    mapPath([[493,591],[590,615],[656,705],[803,778],[940,824]],7.3);
    mapPath([[991,476],[1100,469],[1173,484],[1325,547],[1437,555],[1553,595]],10.28);
    mapPath([[1231,801],[1240,782],[1351,707],[1422,690],[1524,700],[1564,752]],9.4);
    // Interstate 79 lies above both the development and campus. Follow
    // the divided roadway and pull-offs from the aerial rather than drawing
    // the master plan's interchange labels as academy entrances.
    const freeway=[[-1950,-802],[-1575,-586],[-1042,-461],[-735,-409],[-386,-464],[83,-508],[344,-583],[602,-658],[955,-714],[1208,-725],[1408,-778],[1616,-930],[1851,-1104],[2115,-1180]];
    for(const k of [-1,1]){
     const lane=freeway.map(([x,y])=>[x,y+12*k]);
     curve(lane,12.85,0x676760,.205,2.4,4);
     curve(lane,.19,0xd9d8ca,.233,0,9)
    }
    for(const k of [-1,1]){
     curve([[-509,-435+k*12],[-337,-461+k*43],[-148,-468+k*79],[-43,-501+k*79],[65,-502+k*48],[183,-532+k*12]],7,0x7c7871,.213,.85,4);
     parking(-138,-470+k*76,78,19,-.13)
    }
    // Existing city recreation campus. The four diamonds and oval are
    // outside the academy site, as are the housing clusters to the west.
    B.polygon([[995,1067],[1042,962],[1087,920],[1116,865],[1178,864],[1217,926],[1279,972],[1280,1036],[1198,1089],[1118,1126],[1073,1117]].map(p=>mapPoint(...p)),0x809653,.103,2);
    B.polygon([[1106,970],[1120,904],[1189,908],[1212,951],[1204,982],[1159,995],[1112,998]].map(p=>mapPoint(...p)),0xb0ac9e,.134,3);
    const center=mapped(1172,1047);
    withFinish(2,()=>disk(...center.xy(0,0),127,127,.124,0,0x668943));
    for(let k=0;k<4;k++){
     const t=k*pi/2+.32,A=mapped(1172,1047,t);
     const home=A.xy(0,15);
     for(const k of [-1,1]){
      const bleachers=mainPost(...A.xy(k*22,29),angle+t-k*pi/4);
      for(let j=0;j<4;j++){
       bleachers.box(k*j*.91,0,.95,21,.15,.6+j*.46,0xbdb5a9,15);
       bleachers.box(k*j*.91,0,.58,18,.77+j*.46,.17,0x405569,7)
      }
      A.post(k*65,75,.29,.25,17.85,0x848988);
      A.box(k*65,75,4.32,.62,16.8,1.5,0x455456,7);
      for(let j=-2;j<=2;j++)A.box(k*65+j*.77,74.67,.57,.14,16.93,1.14,0xe3ddc7,9)
     }
     withFinish(6,()=>arc(...home,28,47,.261,0,0xb48155,angle+t+pi/4,angle+t+3*pi/4));
     withFinish(2,()=>disk(...A.xy(0,42),10,10,.275,0,0x638f49));
     for(const j of [-1,1]){
      path([home,A.xy(j*56,71)],.4,0xf2e2c3,.29,9);
      A.box(j*17,32,1.31,1.31,.303,0,white,9)
     }
     A.box(0,16,1.64,1.64,.307,0,stone,9);A.box(0,49,1.41,1.41,.309,0,white,9);
     withFinish(7,()=>arc(...home,80,.41,.211,1.48,0x416455,angle+t+pi/4,angle+t+3*pi/4))
    }
    B.track(...mapPoint(1258,1004),angle,.89);
    const recreation=mapped(1151,923);
    recreation.box(0,0,152,89,.121,14.6,0xb4a189,15,0xe1dbc4);
    recreation.box(43,47,58,28,.12,8.7,0xab9375,15,stone);
    for(let k of [-1,1]){
     for(let j=-7;j<=7;j++){
      recreation.pane(9.7*j,k*44.56,7.34,4.36,5.17,0xceb99b,k,0);
      recreation.box(9.7*j,k*44.91,.6,1.21,.26,14.77,0xbaa881,15)
     }
     recreation.box(k*47,0,17,7.1,14.93,1.69,0xaaa89e,7);
     for(let j=-1;j<=1;j++)recreation.post(k*47+j*4,0,1.61,16.6,.18,0x686e6b)
    }
    recreation.box(0,49,32,12.93,6.36,.53,0x5e615f,7);
    recreation.wall(0,44.68,25.61,.35,5.91,2.67);
    for(let k of [-1,1])recreation.post(k*14,54,.24,.26,6.14);
    for(let j=-3;j<=3;j++)recreation.box(20*j,0,1.23,88,14.74,.51,0xaaa999,7);
    for(const [u,v,b] of [[1157,882,pi/2],[1024,1052,.38],[1046,1011,.38],[1068,970,.38]])field(...mapPoint(u,v),angle+b,.79);
    B.courts(...mapPoint(1087,994),angle+.43,3);
    for(const [x,y,w,d] of [[1186,953,112,34],[1138,986,129,25],[1263,966,96,21]])parking(...mapPoint(x,y),w,d,angle);
    mapPath([[1114,1020],[1145,977],[1228,968],[1321,946]],7.61);
    const homes=[];
    for(let k=0;k<3;k++){
     const nodes=[[[531,711],[574,758],[618,827],[651,875],[724,825],[740,863]],[[528,852],[540,787],[571,757],[609,710]],[[629,1069],[698,962],[752,863]]][k];
     mapPath(nodes,6.63);
     for(let i=1;i<nodes.length;i++){
      const A=mapPoint(...nodes[i-1]),C=mapPoint(...nodes[i]),dx=C[0]-A[0],dy=C[1]-A[1],len=Math.hypot(dx,dy),b=Math.atan2(dy,dx);
      for(let j=20;j<len-12;j+=31){
       for(let k of [-1,1]){
        const [x,y]=axis(...A,j,k*22,b,0);
        if(homes.some(([u,v])=>Math.hypot(u-x,v-y)<20))continue;
        homes.push([x,y]);
        place(x,y,16,10,4.47,b,k<0?0xb28363:0xb0a797,0x665c4c);
        tree(...axis(...A,j+12,k*19,b,0).slice(0,2),1.12)
       }
      }
     }
    }
    for(let i=0;i<7;i++)place(...mapPoint(731+i*4,1054-i*8),43,14,7,.34,0xb5805d,0x646060);
    // Constrain the development's recorded non-campus uses to separate
    // representative masses. Do not include those footprints in USSA area.
    for(const [x,y,w,d,f] of [[1206,462,148,74,3],[1334,469,163,116,1],[1455,509,92,48,1],[1495,539,91,47,1],[1428,888,113,87,3],[1475,877,83,93,2],[1652,544,113,58,2],[1605,645,81,29,3],[1595,693,91,49,3],[1623,873,89,41,2],[1367,695,57,58,3]]){
     block(...mapPoint(x,y),w,d,f,angle,0xb99d7e,0xb8ada0)
    }
    for(let j=0;j<4;j++)for(let i=0;i<2;i++)block(...mapPoint(1400+j*37,621+i*42),71,41,3,angle,0xc19b72);
    for(const k of [-1,1]){
     const pts=[[1380,609],[1383,713],[1467,708],[1517,714]];
     path(pts.map(([x,y])=>mapPoint(x+5*k,y)),4.1)
    }
    mapPath([[1372,561],[1377,677],[1398,701],[1533,698]],8.2);
    mapPath([[1354,911],[1387,834],[1474,836],[1545,853]],7.61);
    mapPath([[1413,834],[1424,902],[1431,960]],7.66);
    mapPath([[1276,805],[1369,790],[1448,734],[1558,780]],7.18);
    for(const [a,b,n,s] of [
     [[-1339,-376],[-827,-305],226,71],[[-711,-258],[-433,-245],143,67],
     [[-415,-337],[12,-300],168,59],[[186,-367],[573,-435],257,72],
     [[608,-368],[728,-134],125,87],[[596,-34],[718,97],77,56],
     [[-624,360],[-661,559],78,79],[[-697,288],[-1041,412],144,68],
     [[-417,629],[-161,757],121,59],[[201,574],[567,495],161,58],
     [[486,557],[728,697],146,69],[[98,868],[347,1265],238,92],
     [[1178,-409],[1524,-306],131,61],[[1358,956],[1555,718],119,37]
    ])B.grove(a,b,n,s,1.64);
    // Connect the enlarged grounds to the two access spines on the plan.
    curve([[1,538],[168,617],[293,649],[416,654],mapPoint(1041,813)],8.45,0x686965,.246,1.47,4);
    curve([[-515,476],[-445,668],[-363,699],mapPoint(803,778)],8.44,0x676665,.247,1.23,4);
    curve([[511,66],[646,16],[721,-63],[907,-158],mapPoint(1353,557)],8.4,0x676665,.239,1.33,4);
    for(let i=trees.length-1;i>=0;i--){
     const [x,y]=trees[i];
     if(Math.abs(y-139)<8&&Math.abs(x)<194||Math.abs(y-31)<4&&Math.abs(x)>110&&Math.abs(x)<231||Math.abs(Math.abs(x)-116)<5&&y>116&&y<144||Math.abs(x)<11&&y>116&&y<208||Math.abs(x)<57&&y<-133&&y>-184)trees.splice(i,1)
    }
    // Existing district infrastructure in the WV response, pp. 8–9. Show
    // the two storage tanks, booster house and utility yard as context.
    // The publication gives their capacities but omits precise positions.
    {
     const yard=B.frame(581,-353,.18),{box,xy}=yard;
     box(0,0,108,81,.16,0,0xa29b8a,6);
     box(1,17,96,8,.2,0,0x727367,4);
     for(const k of [-1,1]){
      const [x,y]=xy(-19+14*k,-13);
      withFinish(7,()=>{
       disk(x,y,8.9,8.9,.19,7.62,0xa4afb3,0,0xc3c7c3,32);
       dome(x,y,8.94,8.94,1.61,0xb6beb9,0,7.81,32,4);
       for(const z of [1.44,3.56,5.68,7.8])arc(x,y,8.96,.13,z,.12,0x788581)
      })
     }
     place(...xy(25,-17),27,14,4.54,.18,0x9e7154,0x545d5b);
     for(let i=-1;i<=1;i++){
      box(26+i*8,6,5.2,6.31,.18,2.67,0x68736d,7);
      for(let j=0;j<7;j++)box(23.35+i*8+j*.86,6,.083,6.8,.39,2.54,0x47534e,7)
     }
     street([xy(37,17),[601,-272],[535,-195]],6.31,false,true);
     row([510,-405],[627,-390],13,.96,6);
     row([647,-389],[653,-301],11,.96,6)
    }
    // Additional catchments and the peripheral planned drainage works.
    // Their shapes are illustrative, as are the two lift station buildings.
    for(const [x,y,b] of [[-585,259,.14],[548,313,-.32]]) {
     const f=B.frame(x,y,b);
     f.box(0,0,21,17,.154,0,0xb1a888,6);
     place(x,y,10.6,7,3.4,b,0x956b4d,0x696d69);
     for(const k of [-1,1])f.post(k*7,3,1.16,.17,.92,0x797f7d,9)
    }
    for(const [i,[x,y,w,d,b]] of [
     [-654,-259,27,12,.46],[-628,-158,18,11,-.43],[-713,120,23,11,.74],
     [-468,259,26,10,.36],[495,256,24,9,-.17],[629,354,35,17,-.54],
     [724,403,23,14,.43],[797,506,38,17,.44],
     [-837,778,29,14,.65],[-555,923,21,16,.29],[-405,844,36,19,.4]
    ].entries()){
     withFinish(2,()=>disk(x,y,w+3,d+3,.183,0,0x698448,b,0x698448,24));
     withFinish(i<8?5:2,()=>disk(x,y,w,d,.193,0,i<8?0x407267:0x8c9057,b,i<8?0x407267:0x8c9057,24));
     for(let j=0;j<23;j++)shrub(...axis(x,y,(w+1.5)*cos(j*tau/23),(d+1.5)*sin(j*tau/23),b,.19),1.38,1.07,j%4)
    }
    // Walks link the sports centre, playing fields and the four diamonds.
    for(const [x,y] of [[1024,1052],[1046,1011],[1068,970],[1157,882]]){
     const f=mapped(x,y,x===1157?pi/2:.38);
     for(const k of [-1,1]){
      f.box(k*28,0,.16,91,.332,0,0xf6ead2,9);
      for(let j=0;j<4;j++){
       f.box(k*(32+j*1.1),0,1.13,34,.15,.61+j*.49,0xa89e90,15);
       f.box(k*(32+j*1.1),0,.71,32,.79+j*.49,.14,0x365669,7)
      }
     }
    }
    const walkway=[[1035,1073],[1078,1012],[1102,980],[1149,958],[1202,972],[1233,1003],[1227,1049],[1213,1077],[1174,1100],[1127,1081],[1114,1031],[1149,958]];
    curve(walkway.map(([x,y])=>mapPoint(x,y)),4.17);
    path([recreation.xy(-5,59),mapPoint(1159,968),mapPoint(1170,995)],5.27);
    path([recreation.xy(-64,-44),mapPoint(1105,885),mapPoint(1080,924),mapPoint(1102,980)],4.62);
    row(mapPoint(1133,963),mapPoint(1098,975),10,.97,4);
    for(let j=0;j<18;j++){
     const t=.44+j*.142;tree(...center.xy(134*cos(t),134*sin(t)),.87)
    }
    for(const y of [897,919])row(mapPoint(1114,y),mapPoint(1087,y+36),9,.94,6);
    B.thin();
   }else if(id==='sterling'){
    // Sterling Ranch Town Center. A shaded street with a south-facing square.
    volume(6,0,-4,354,321,.119,0,0xc9b184);
    parkway(-237,146,234,146);parkway(166,-161,166,217);
    parkway(166,205,96,267);
    parking(-124,111,68,46);
    for(let k of [-1,1]){
     cloister(k*112,-36,158,30,k>0?4:3,pi/2,0xddcdb0,15,4.3,true);
     cloister(k*44,-114,78,28,3,0,0x996547,8,5.4);
     trail(k*78,58,k*79,-108,9);
     trail(k*104,41,k*35,41,12);
     grove(k*142,-151,k*132,61,47,11);
     grove(k*21,131,k*133,131,26,6,.86);
     const x=k*76;
     for(let j=0;j<8;j++){
      bed(x,-65+j*13,3.7,9.2,41);
      if(j%2)tree(x,-65+j*13,.74)
     }
    }
    // Low stacked stone returns and a cantilever overlooking the square.
    cloister(0,-49,115,29,3,0,0xd9c9ab,15,4.4,true);
    volume(14,0,-32,44.4,8.52,.17,17.36,0x6c8f9b);
    for(let j=-10;j<=10;j++)volume(7,j*2.15,-27.43,.126,.53,.29,17.36,ink);
    volume(19,0,-29,51.8,17,17.36,.63,timber);
    volume(15,0,-29,52.36,17.42,17.98,1.14,cream);
    volume(11,0,-20.62,51.85,.12,17.27,.13,0xffc060);
    porch(0,-27.13,'TOWN CENTER',21.08,0,0x655042,5.36);
    for(let k of [-1,1]){
     volume(15,k*26,-32,6.82,12.72,.2,18.52,0xab805e);
     for(let j=0;j<8;j++)volume(7,k*(12.09+j*1.26),-25.29,.148,5.8,6.206,11.1,0xab825e);
     for(let i=0;i<=12;i++){
      const x=k*(27.05+4.88*i);
      rod([x,-19,.33],[x,-19,5.35],.194,0x504539,9,6);
      rod([x,-25.98,5.3],[x,-18.1,5.3],.16,timber,19,6)
     }
     volume(15,k*56.43,-22.41,63,9,5.34,.615,cream);
     for(let i=0;i<31;i++)volume(19,k*(27.3+1.96*i),-22.44,.28,8.61,5.99,.28,timber)
    }
    forecourt(0,6,99,52,26,0xdac3a7);
    parkway(-191,38,171,38);
    for(let j=-6;j<=6;j++)volume(9,j*.887,38,.432,8.12,.366,0,0xe1dccb);
    volume(2,0,85,141,76,.224,0,0x7d965b);
    publicWay(0,48,0,138,8,16);
    withFinish(5,()=>disk(29,81,14.5,20,.266,0,0x426675));
    cluster(15,21);cluster(-21,20);
    for(let i=0;i<3;i++){
     bed(31,1+10*i,13,5,62);
     bed(-32,3+10*i,12,5,67)
    }
    for(let i=0;i<6;i++){
     const x=i%2?99:130,y=65+Math.floor(i/2)*23;
     place(x,y,26,14,7.2,0,0xb7a082,0x756858)
    }
    for(let k of [-1,1]){
     volume(15,k*54,-21,62,11.9,.197,.146,0xc9ae87);
     for(let j=0;j<5;j++){
      let x=k*(34+10.74*j);
      V.seat(x,-25.4,.35,3.99);
      lampPool(x,-21.67,5.6,.56);
      withFinish(11,()=>slab(x,-22.34,4.32,.17,5.24,.069,0xffc060));
      if(j===4)continue;

      if(j!==3)bed(x+2.77,-17.83,3.62,1.5,18,.34)
     }
    }
    for(let i=trees.length-1;i>=0;i--)if(Math.abs(trees[i][0])>70&&Math.abs(trees[i][1]+21)<9)trees.splice(i,1)

    // Appendix B pp. 12–13. Scale the four parcel shapes off the road
    // intersections on the USGS image. Paving within them is illustrative.
    const S=siteWorks(), {polygon,path,curve,street,row,wing}=S;
    const west=[[-765,-364],[-416,-360],[-416,38],[-766,36]];
    const town=[[-766,42],[-412,42],[-412,-360],[461,-354],[529,-314],[588,-229],[633,-54],[743,154],[754,380],[719,433],[-766,431]];
    const northeast=[[487,-356],[762,-351],[759,124],[650,-62],[598,-231],[549,-316]];
    const east=[[804,-349],[849,-272],[919,26],[983,128],[1088,200],[1207,230],[1288,221],[1403,182],[1415,252],[1253,435],[812,433]];
    for(const [i,lot] of [west,town,northeast,east].entries()){
     polygon(lot,[0xb4a375,0xb9a57c,0xaca16b,0xb09d6a][i],.082);
     path([...lot,lot[0]],3.62,0xd0bb90,.134,6)
    }
    const titan=[[-1050,443],[-770,444],[-58,449],[494,452],[736,456],[1436,462]];
    const eagleRiver=[[346,-370],[456,-350],[531,-304],[614,-211],[645,-66],[684,26],[754,148],[769,247],[764,405],[764,420]];
    street(titan,14.2,true);
    street([[-780,-577],[-778,443],[-778,678]],8.6,true);
    street([[-779,-377],[24,-371],[348,-370]],8.6,true);
    street(eagleRiver,14,true,true);
    street([[503,454],[505,710]],8.4,true);
    street([[763,492],[755,675]],12,true);
    for(const [r,c,z,m] of [[38,0xccc1ae,.249,3],[34,0x575e60,.259,4],[22,0xd4cbb7,.267,3],[19,0x868a53,.273,2]]){
     withFinish(m,()=>disk(763,458,r,r,z,0,c,0,c,48))
    }
    withFinish(9,()=>arc(763,458,28.2,.21,.277,0,0xf0cf75));
    tree(763,458,1.32);
    for(let j=0;j<40;j++)shrub(763+14*cos(j*tau/40),458+14*sin(j*tau/40),.27,1.96,.95,j%3);
    // Full Sea's eastern holding contains an existing farmstead. Leave the
    // rest of this parcel and the northeast strip open for future growth.
    curve([[959,456],[948,382],[909,321],[899,234],[914,202]],5,0x978065,.19);
    for(const [u,v,w,d,b] of [[910,207,29,14,-.38],[937,186,22,13,-.45],[902,255,42,17,-.1],[850,274,18,12,-.26]]){
     place(u,v,w,d,4.4,b,0xb89371,0xb9bcaf)
    }
    row([895,202],[891,302],12,.97,17);row([951,178],[980,228],8,.95,19);
    curve([[795,-345],[860,-83],[906,18],[1013,167],[1195,228],[1363,198]],7.28,0x6e8554,.175,1.2,2);
    S.grove([1025,187],[1235,247],56,34,.93);S.grove([1240,245],[1360,206],34,26,.83);
    curve([[789,431],[811,325],[863,291],[990,278],[1148,350],[1255,414]],3.5);
    row([721,-329],[726,-61],21,.91,10);
    // Preserve the farm drainage swale, the tree stand in the center field
    // and the surveyed divide at the northwest corner.
    curve([[-120,-358],[-82,-271],[-17,-212],[12,-156]],19,0x8c8d51,.163,2.7,2);
    S.grove([-89,-212],[-69,-128],29,19,1.2);
    for(const x of [-418,-755])row([x,-322],[x,26],25,.89,6);
    row([-752,34],[-432,34],25,.91,5);
    for(const y of [392,-325])row([-712,y],[466,y],79,.87,5);
    // Campus paths and internal drives join Titan, Roxborough and the
    // curved street. Small storefronts face the existing town square.
    street([[-775,146],[-237,146]]);
    street([[234,146],[498,146],[554,108],[589,36],[692,36]]);
    street([[-191,38],[-307,38],[-359,64],[-530,64],[-784,64]]);
    street([[-364,147],[-364,-282],[-361,-372]],8.48);
    street([[-364,-281],[-229,-281],[-189,-251],[167,-251],[426,-251],[486,-270],[556,-270]]);
    street([[166,-251],[166,-161]]);
    street([[96,267],[65,315],[65,451]],9.1);
    street([[-365,146],[-365,450]]);
    street([[364,-250],[364,333],[414,393],[414,453]]);
    street([[-361,338],[-54,338],[65,370],[141,365],[250,338],[364,333]]);
    street([[-246,147],[-246,339]]);
    street([[477,146],[505,258],[504,453]],7.5);
    for(const side of [-1,1]){
     const x=side*250;
     polygon([[x-61,55],[x+60,55],[x+64,128],[x-59,132]],0x9a925f,.154);
     for(const t of [-1,1]){
      wing(x+32*t,89,49,18,2,pi,'',side<0?0xb37e58:0x9c7761,true);
      path([[x+t*32,79],[x+t*32,48]],3.26)
     }
     path([[x-59,59],[x+57,59]],4.82);
     row([x-56,124],[x+56,124],9,.79);
     row([x-54,65],[x+53,65],8,.76)
    }
    // Separate centers for student life, residences and laboratories. Rear
    // greenways naturally divide the active area from reserve acreage.
    for(const j of [-1,1]){
     wing(-268,-105+j*69,121,26,4,j<0?0:pi,j<0?'RESIDENCES':'',0xac7958);
     wing(259,-102+j*72,117,35,3,j<0?0:pi,j<0?'RESEARCH':'',0xc5ac92);
     for(const x of [-269,258]){
      const xl=x-59,xr=x+59,y=-104+j*42;
      path([[xl,y],[xr,y]],4.4);path([[x,y],[x,-103]],5);
      row([xl,y-j*7],[x-8,y-j*7],5,.84);row([x+8,y-j*7],[xr,y-j*7],5,.84)
     }
    }
    for(const x of [-342,-186,187,336])path([[x,39],[x,-221]],4);
    for(const [x,X] of [[-364,-135],[132,364]])path([[x,-103],[X,-103]],6.15);
    path([[-364,-219],[352,-219]],4.27);
    for(const x of [-120,78]){
     wing(x,-187,106,28,3,0,x<0?'ACADEMICS':'STUDENT LIFE',x<0?0xbc8c6a:0xd7c098);
     path([[x,-174],[x,-140],[0,-140],[0,-82]],4.65)
    }
    for(const x of [-335,-191,181,339])row([x,-201],[x,-18],13,.78);
    for(const j of [0,1]){
     wing(-160+123*j,222,83,23,3,0,j?'DINING':'',0xa47054,true);
     path([[-160+123*j,233],[-160+123*j,281]],3.56)
    }
    path([[-245,280],[92,280]],4.27);row([-221,290],[57,290],19,.82);
    parking(258,208,105,41);parking(-299,255,78,37);parking(436,-107,44,104);
    for(const [x,y,u,v] of [[258,229,258,337],[258,186,258,148],[-299,236,-299,145],[413,-107,364,-107]])street([[x,y],[u,v]],6.93);
    curve([[-727,100],[-527,94],[-413,202],[-425,294],[-583,345],[-694,270],[-702,160],[-727,100]],4.32);
    row([-412,177],[-417,300],11,.81,3);row([-651,334],[-516,339],14,.94,5);
    path([[-393,177],[-355,178],[-343,149]],4.1);
    S.courts(-493,237,0,4);
    curve([[-691,141],[-651,147],[-588,228],[-558,318]],7.7,0x818345,.183,3,2);
    for(let i=0;i<4;i++)row([-643+i*20,181+i*19],[-618+i*21,220+i*20],6,.68,11);
    curve([[-723,-311],[-611,-303],[-536,-207],[-448,-163],[-377,-163]],3.5);
    curve([[-624,64],[-615,8],[-632,-51],[-620,-155],[-535,-208]],3.49);
    for(const k of [-1,1])row([k*41,394],[k*41,321],6,.93);
    for(let i=0;i<10;i++)path([[-2.5+i*.65,146-4.3],[-2.5+i*.65,146+4.3]],.37,white,.362,9);
    path([[0,129],[0,144]],7.87);
    path([[0,151],[0,171],[65,204],[82,244]],5.36);
    street([[-124,125],[-124,146]],6.3);
    for(let t=0;t<36;t++)shrub(29+15.3*cos(t*tau/36),81+21.1*sin(t*tau/36),.25,1.63,.81,t%3);
    curve([[45,38],[54,66],[51,99],[11,124]],3.4);
    row([61,55],[62,112],6,.88);
    // Crossings outside the arcade stay clear of the original tree belt.
    for(let j=trees.length-1;j>=0;j--){
     const [x,y]=trees[j];
     if(Math.abs(x+124)<5&&y>114&&y<151||Math.abs(y-38)<6&&Math.abs(x)<175)trees.splice(j,1)
    }
    S.thin();
   }else if(id==='heritage'){
    // Heritage. Low timber studios wrapped around a sheltered round court.
    withFinish(6,()=>disk(-12,-8,168,178,.178,0,0xb39b75,0,sand,72));
    parkway(-189,132,166,132);parkway(-167,-171,-167,147);
    parking(-110,109,79,33);parking(102,106,93,38);
    parkway(153,-94,153,108);
    crescent(0,2,111,25,2,pi*.93,pi*2.08,0xbf9874);
    arc(0,2,91,6,.262,0,0xcaba9d,pi*.98,pi*2.025);
    for(let i=0;i<40;i++){
     let t=pi*(i/40+1.02);
     grove(85*cos(t),85*sin(t),80*cos(t),80*sin(t),2,4,.71)
    }
    // Central rotunda and a faceted copper light scoop.
    withFinish(14,()=>disk(0,-37,30,28,.23,12.7,0x496b79,0,0x798e96,72));
    const shell=(a,r)=>[35*r*cos(a),-37+35*r*sin(a),13.04+5.6*(1-r)+3.7*sin(3*a+.34)*r+1.42*cos(a)];
    for(let i=0;i<100;i++){
     const a=tau*i/100,b=tau*(i+1)/100,p=t=>[30*cos(t),-37+28*sin(t),.297];
     const pa=p(a),pb=p(b);
     face(14,pa,pb,shell(b,.86),shell(a,.86),0x586f79);
     rod(pa,shell(a,.86),i%2?.136:.236,0x996545,19,6);
     for(let j=0;j<9;j++){
      const r=.28+.08*j;
      face(12,shell(a,r),shell(a,r+.08),shell(b,r+.08),shell(b,r),0xb17a62);
      if(j%2===1)rod(shell(a,r),shell(b,r),.057,0x78553b,9,4)
     }
     if(i%2===0)rod(shell(a,.8),shell(a,1),.22,0xa3714f,19);
     rod(shell(a,1),shell(b,1),.31,0x9b6950,19);
     rod(shell(a,.984),shell(b,.984),.079,0xffc060,11);
     withFinish(14,()=>tri(shell(a,.28),shell(b,.28),[0,-37,21.65],0x698390))
    }
    porch(0,-8.1,'HERITAGE COMMONS',17,0,0x623f32);
    forecourt(0,16,67,38,21,0xd2bda2);
    for(let k of [-1,1]){
     hall(k*77,4,57,32,k*.396,t=>7.87+5.89*Math.abs(t-.36),null,0x9c684b,12,0x684e3c,24,true);
     trail(k*68,11,k*34,36,7);
     grove(k*118,33,k*65,70,16,7,.98);
     cluster(k*18,26,k*.6);
     bed(43*k,42,7.6,26,148);
     bed(70*k,54,27.6,6,93);
     for(let j=0;j<3;j++)place(k*(64+28*j),67-4*j,24,16,7.89,k*.14,0xac8059,0x745441)
    }
    publicWay(0,34,0,126,7.96,24);
    for(let j=0;j<5;j++){
     const p=[.54+j,1.99-j,3.17+j,1.71-j];
     for(let k of [-1,1])withFinish(15,()=>dome(k*(19+j*4.85),58+18*sin(p[j%4]),2.37,3,1.08+rnd(),0xb19a7d,j*.87,.17,9,4))
    }

    bed(-52,24,9.32,4.7,56,.27);
    V.seat(-64,13,.28)
    // Appendix B pp. 14–16. The crossroad and southern transmission
    // easement are visible in the aerial. Parcel geometry is approximate.
    const H=siteWorks(17*deg), {polygon,path,curve,street,wing,row}=H;
    const tracts=[
     // R0600104 and the small notch R0461102 on the NW edge of R0461103.
     [[-726,-672],[-281,-671],[-281,-202],[-726,-201]],
     [[-1062,111],[-997,111],[-997,171],[-1062,171]],
     [[-1062,172],[-995,172],[-995,110],[-281,110],[-281,517],[-1062,517]],
     // R0268878 wraps around R0628876, the small rectangle at the south.
     [[-253,-671],[98,-539],[84,-363],[118,-161],[187,-64],[285,-4],[337,4],[256,156],[243,234],[270,355],[323,463],[342,517],[-87,517],[-68,210],[-253,210]],
     [[-253,213],[-72,213],[-91,517],[-253,517]]
    ];
    for(const [j,nodes] of tracts.entries()){
     polygon(nodes,[0xb8a673,0xa29165,0xb8a175,0xbd9e75,0xb39b74][j],.096);
     path([...nodes,nodes[0]],3.44,0xcfb892,.156,6)
    }
    street([[-1164,-693],[-271,-685],[798,-681],[1278,-675]],13.1,true);
    // Roxborough Park Road's proposed widening is represented by the
    // existing alignment. Its final intersections have not been designed.
    street([[-267,-909],[-270,-683],[-268,-156],[-271,246],[-274,884]],9.1,true);
    const rampart=[[728,-685],[684,-570],[658,-483],[559,-253],[468,-91],[411,63],[399,172],[425,314],[479,471],[542,625],[557,871]];
    street(rampart,12.84,true,true);
    // Existing CAB office and service yard. Their relocation site is unknown.
    H.frame(-186,349).walk(0,0,118,177,.179,0xa29b8e);
    for(const [x,y,w,d,b] of [[-213,394,56,23,pi/2],[-197,275,44,18,.044],[-131,282,33,14,-.11]]){
     place(...H.point(x,y),w,d,4.14,b+17*deg,0xbca183,0x9e9a8d)
    }
    street([[-272,428],[-193,428],[-155,346],[-165,304]],6.3);
    parking(...H.point(-155,375),53,21,17*deg);
    row([-234,251],[-229,330],9,.87);row([-136,319],[-134,358],4,.7);
    // Preserve the southwest reserve and the two disjoint tracts across
    // the road. Their path loops follow the map's five outer lot edges.
    for(const [p,q] of [[[-1022,480],[-319,480]],[[-697,-646],[-323,-646]],[[-714,-265],[-711,-591]],[[-1040,195],[-1040,452]]])row(p,q,Math.floor(Math.hypot(q[0]-p[0],q[1]-p[1])/19),.9,6);
    curve([[-267,142],[-541,140],[-765,160],[-944,237],[-966,375],[-747,442],[-429,447],[-305,379],[-273,337]],4.18);
    curve([[-268,-269],[-433,-255],[-630,-305],[-681,-522],[-599,-604],[-421,-565],[-332,-611],[-262,-603]],4.26);
    // Existing ranch across the road, outside of the proposed parcels.
    for(const [u,v,w,h] of [[-488,-65,58,28],[-499,-37,93,13],[-453,79,26,17]])place(...H.point(u,v),w,h,5.85,17*deg,0xc3ae8b,0xab4f41);
    street([[-270,-38],[-389,-38],[-418,-21],[-572,-21],[-570,64]],6.1);
    polygon([[-398,-9],[-318,-9],[-317,80],[-399,79]],0x958565,.184);
    row([-365,-44],[-299,-44],8,.73);
    // Illustrative campus buildings within the larger parcels. Two labs on
    // the northwest site and a residential court on the southern one.
    street([[-267,-406],[-416,-406],[-552,-478],[-551,-690]],8.1);
    for(const x of [-483,-360]){
     wing(x,-507,94,34,3,0,x===-483?'RESEARCH':'LABORATORIES',0xb79467);
     path([[x,-488],[x,-406]],5.15);
     row([x-44,-480],[x-13,-480],5,.91);row([x+16,-480],[x+44,-480],5,.91)
    }
    parking(...H.point(-376,-352),128,42,17*deg);
    street([[-372,-400],[-372,-366]]);
    path([[-542,-454],[-264,-454]],5.21);
    row([-529,-461],[-313,-461],17,.76);
    street([[-270,256],[-375,256],[-537,260],[-702,309],[-757,396]],8.1);
    for(const [x,y] of [[-388,180],[-531,180],[-388,340],[-531,340]]){
     const s=y>250?-1:1;
     wing(x,y,105,23,4,s===1?0:pi,x===-388&&y===180?'RESIDENCES':'',0xb28056,true);
     path([[x,y+11*s],[x,256]],4.7);
     for(let k of [-1,1])row([x+12*k,y+28*s],[x+46*k,y+28*s],4,.78)
    }
    wing(-694,211,111,31,2,0,'STUDENT LIFE',0xc79869,true);
    path([[-692,225],[-692,311]],5.53);
    H.courts(-836,275,.06,4);
    H.frame(-845,364).walk(0,0,171,74,.18,0xb3aa83);
    H.grove([-872,422],[-724,440],32,23,1.06);
    path([[-861,293],[-853,311],[-756,320],[-690,310]],3.36);
    // The angular streets at the inner court connect with the north-aligned
    // roads via just two local connectors. Keep the east side open.
    const local=siteWorks();
    local.street([[-167,-171],[-167,-215],H.point(-266,-175)]);
    local.street([[-187,132],H.point(-271,249)]);
    local.street([[152,108],[152,133],[166,132]]);
    local.street([[153,-94],[157,-182],H.point(54,-383),H.point(41,-567),H.point(41,-682)],7.93,false,true);
    local.street([[-109,122],[-109,136]]);local.street([[109,119],[109,135]]);
    local.path([[0,122],[0,152],H.point(114,175)],6.3);
    local.path([[-123,-28],[-167,-28],[-195,-38],H.point(-265,-5)],4.8);
    local.path([[117,19],[149,19],H.point(237,-7)],4.7);
    for(let k of [-1,1]){
     local.path([[k*137,49],[k*136,80],[k*42,84],[k*4,99]],3.7);
     local.row([k*135,23],[k*147,-111],10,.96,5);
     local.row([k*131,145],[k*38,147],8,1.07,7);
     local.path([[k*21,66],[k*41,77],[k*125,75]],3.19)
    }
    street([[-272,-406],[-82,-409],[35,-403]],7.54);
    wing(-118,-313,109,30,3,pi,'ACADEMICS',0x9d7051,true);
    wing(-118,-488,112,28,3,0,'ENGINEERING',0xb88460,true);
    path([[-122,-146],[-194,-230],[-195,-351],[-188,-560],[-116,-672]],4.55);
    path([[-117,-473],[-117,-329]],5.71);
    curve([[-50,-188],[38,-236],[85,-146],[203,-49],[291,37],[400,94]],3.86);
    // Access drive visible along the south of the main holding.
    street([[-270,295],[-130,309],[-58,301],[54,182],[251,149],[362,137],[415,86]],7.5,false,true);
    for(const x of [7,127]){
     wing(x,360,89,26,2,pi,x?'DINING':'',0x9c6145,true);
     path([[x,347],[x,307],[58,254],[58,183]],3.91)
    }
    curve([[237,70],[180,202],[231,391],[291,473],[432,448]],3.63);
    row([-174,-630],[-175,-508],11,.93);row([93,216],[189,295],9,.82);
    // A line of lattice supports continues along the transmission corridor
    // south of, and separate from, the campus property.
    for(let i=-4;i<=5;i++){
     const x=-263+i*195;
     const {p,box}=H.frame(x,558);
     for(const k of [-1,1]){
      rod(p(k*4.51,0,.14),p(k*1.36,0,20.44),.19,0x706c60);
      for(let j=0;j<4;j++)rod(p(k*(4.41-j*.78),0,j*5),p(-k*(3.65-j*.78),0,5+j*5),.082,0x776e60)
     }
     for(const z of [16,20])box(0,0,15.8,.46,z,.43,0x696865,7);
     if(i<5)for(const k of [-1,1])for(let j=0;j<7;j++){
      const at=t=>p(195*t,6.45*k,19.75-3.17*sin(t*pi));
      rod(at(j/7),at((j+1)/7),.056,0x4b4b47,7,3)
     }
    }
    local.thin();
    H.thin();
   }
   else if(id==='eagle'){
    // Utah County. Desert teaching court with a public radio astronomy dish.
    withFinish(6,()=>disk(-11,1,181,157,.189,0,0xc4a783,.13,0xba9f77,85));
    parkway(155,-134,154,129);
    parkway(-155,125,154,125);
    parking(-93,91,72,44);parking(92,91,74,44);
    const dish=(x,y,s)=>{
     const p=(u,v,h)=>[x+u*s,y+(v*.76+h*.65)*s,14*s+(-.65*v+.76*h)*s];
     withFinish(7,()=>disk(x,y,6*s,6*s,.26,3*s,alloy,0,slate));
     for(let k of [-1,1]){
      for(let j of [-1,1])rod([x+k*4*s,y+j*2*s,2.1*s],[x+k*1.75*s,y,14*s],.74*s,cream,7,8)
     }
     const surface=(r,t)=>p(r*cos(t),r*sin(t),.019*r*r);
     for(let i=0;i<54;i++){
      const a=tau*i/54,b=tau*(i+1)/54;
      for(let j=0;j<8;j++){
       const r=j*1.8125,upper=r+1.8125;
       face(7,surface(r,a),surface(upper,a),surface(upper,b),surface(r,b),i%2?0xdfded8:0xf3f1ed);
       if(i%3===0)rod(surface(r,a),surface(upper,a),.083*s,0xa5a9a6)
      }
      rod(surface(14.5,a),surface(14.5,b),.158*s,alloy);
      if(i%9===0)rod(surface(14.19,a),p(0,0,13.1),.124*s,0x7d888e)
     }
     rod(p(0,0,12.3),p(0,0,13.9),.76*s,0x586069)
    };
    for(let k of [-1,1]){
     hall(k*91,21,67,60,k*.221,t=>10.14+6.5*sin(t*pi),k>0?'SPECTRUM LAB':'RADIO SCIENCE',0xd3bd98,15,0x594336,36,true);
     cloister(k*83,-80,89,30,3,0,0xb77952,15,6,true);
     trail(k*91,25,k*91,67,8);
     trail(k*93,49,0,49,8);
     publicWay(k*28,-23,k*28,77,6.26,13,true,.328);
     trail(k*28,74,0,104,7);
     grove(k*144,84,k*141,-109,38,19,.87);
     grove(k*10,-125,k*133,-117,23,7,.89);
     cluster(k*57,46,.341*k)
    }
    forecourt(0,11,82,61,27,0xd6b794);
    withFinish(15,()=>disk(0,0,20,20,.316,.196,sand));
    withFinish(6,()=>disk(0,0,18,18,.519,0,0xb0916b));
    dish(0,0,1.27);
    for(let i=-2;i<=2;i++)dish(i*15.41,-80,.41);
    for(let k of [-1,1]){
     for(let i=0;i<5;i++){
      const t=pi*i/7+.61;
      lit(k*22*sin(t),22*cos(t),.85);
      for(let j=0;j<14;j++)shrub(k*(14.37+2.29*rnd())*sin(t+.18*rnd()),15.3*cos(t),.52,1.07,.66,j%4)
     }
    }
    for(let k of [-1,1])publicWay(8*k,40,8*k,118,6.77,8,false);
    for(let j=0;j<4;j++){
     bed(0,58+12.1*j,8.26,11.35,84,.25)
    }
    // USU names Eagle Mountain without a legal tract or concept plan. Trace
    // the roads, neighboring homes and field house from the city-area aerial.
    // Keep the hypothetical campus inside the open area, away from housing.
    const E=siteWorks(), {row,path,curve,street,wing}=E;
    const east=[[309,-246],[302,-169],[325,-130],[391,-72],[475,9],[499,71],[544,136],[637,226]];
    const edge=[[176,-104],[190,-11],[226,70],[249,182],[309,316],[326,427],[325,549],[310,675]];
    street(east,8.6,true,true);
    street(edge,8.12,true,true);
    street([[232,-263],[299,-246],[367,-222],[443,-160],[507,-60],[611,112]],6.93,false,true);
    street([[301,-246],[341,-334],[420,-366],[545,-392]],8.86,false,true);
    street([[181,-97],[223,-138],[305,-159]],6.32,false,true);
    street([[246,181],[359,132],[498,70]],6.82,false,true);
    street([[305,317],[420,304],[515,285],[646,223]],7.61,false,true);
    street([[-704,-70],[-477,8],[109,229],[308,302]],5.85);
    street([[-662,-281],[-385,-492],[-121,-640],[347,-454]],6.2);
    // The north-south trail and the diagonal farm track define the edge
    // of the context. No cadastral boundary is asserted for this alternative.
    curve([[-657,-261],[-458,-190],[-267,-192],[-16,-222],[180,-106]],4.31,0xbfa887,.176);
    curve([[183,-109],[238,-269],[348,-454]],4.41,0xb89f7b,.174);
    for(const [x,y,a,n] of [[248,-227,.36,2],[350,-198,.7,4],[479,-142,1.01,6],[332,-85,.85,5],[258,115,-.34,7],[368,99,-.39,5],[507,29,.98,4],[534,100,.88,4],[313,-350,-.41,3],[399,-332,-.29,4]]){
     const {xy,box}=E.frame(x,y,a);
     for(let i=0;i<n;i++){
      const u=i*23.3,h=3.9+(i%3===1?2.81:0);
      place(...xy(u,1.2*rnd()),13.63,9.23,h,a,[0xa88f6d,0xd6b890,0xae856a,0xb8ac9f][i%4],i%2?0x73675e:0x56555c);
      box(u+3,12.4,4.8,14.3,.18,0,0xc1b7a3,3);
      tree(...xy(u-5,10.18),.87);
      if(i%3===1)box(u+5,-12,6,6,.16,2.83,0xae9d84,15)
     }
    }
    // Existing building complex, striped parking and its playing field,
    // southeast of the site marker. These do not form part of the academy.
    {
     const {box,xy}=E.frame(226,411,1.177);
     box(0,0,124,53,.13,7.42,0xd2c4af,15,0xf5f3ee);
     box(-39,-15,46,44,.17,10.24,0xb59577,8,0xe6e2d6);
     box(4,29,51,12,.18,7.2,0xd2b39b,15,0xe0dad1);
     for(let k of [-1,1])for(let i=-5;i<=5;i++)box(i*9.31,k*26.69,6.14,.08,2,3.14,0x455b69,14);
     for(let j=0;j<5;j++)box(-8+j*11,4,5,8,7.71,1.19,0x929290,7);
     parking(...xy(7,-51),111,23,1.177);
     box(-6,86,165,71,.23,0,0x668846,2);
     for(let j=0;j<6;j++)box(-71+25*j,86,12,69,.24,0,0x74974d,2);
     for(let s of [-1,1]){
      box(-5,86+s*30,115,.21,.26,0,stone,9);box(-5+s*57.5,86,.21,60,.26,0,stone,9)
     }
     box(-5,86,.22,60,.26,0,stone,9);
     path([xy(-61,-51),[306,328]],6.52,0x66676a,.24,4);
     path([xy(57,-51),[324,448]],6.31,0x68686a,.238,4)
    }
    // Illustrative, low-rise residential and learning areas in the same
    // palette as the original radio court. Keep the foothill view open.
    street([[-155,125],[-214,125],[-292,102],[-355,53],[-355,-179],[-330,-343],[-212,-393],[76,-374],[139,-270],[156,-134]],7.53,false,true);
    street([[154,125],[221,115],[239,115]]);
    street([[155,-134],[120,-158],[-52,-161],[-203,-160],[-356,-148]],7.18);
    street([[-216,125],[-206,42],[-207,-160]]);
    street([[-95,125],[-95,154]]);street([[94,124],[94,198]]);
    for(const s of [-1,1]){
     path([[s*81,49],[s*82,67],[s*84,72]],4.16);
     path([[s*32,44],[s*40,9],[s*43,-68],[s*82,-68]],4.41);
     path([[s*39,-115],[s*39,-171],[s*53,-201]],3.69);
     path([[s*30,-116],[s*135,-116]],3.29);
     path([[s*41,96],[s*49,96],[s*59,96]],3.19);
     street([[s*98,107],[s*98,125]],6.46);
     row([s*47,73],[s*48,115],4,.71);
     row([s*16,-178],[s*98,-177],6,.68)
    }
    for(let j=-2;j<=2;j++)path([[j*15.41,-82],[j*15.41,-115]],2.36);
    path([[-43,-115],[43,-115]],3.36);
    path([[-140,-4],[-206,-3],[-254,-5]],4.73);
    curve([[-142,55],[-173,32],[-187,-31],[-169,-128],[-145,-231],[-109,-279]],3.72);
    wing(-275,-98,106,22,3,0,'RESIDENCES',0xc19a73,true);
    wing(-275,14,106,22,3,pi,'',0xb47c59,true);
    wing(-72,-229,99,31,3,0,'ACADEMICS',0xc1aa8c);
    wing(56,-232,103,31,3,0,'ENGINEERING',0xb28766);
    wing(-251,-225,97,28,2,0,'STUDENT LIFE',0xb99571);
    for(let x of [-251,-70,56]){
     path([[x,-216],[x,-188],[x,-159]],4.72);
     row([x-45,-186],[x-15,-186],4,.73);row([x+10,-186],[x+38,-186],4,.74)
    }
    path([[-331,-40],[-269,-40],[-205,-40]],5.21);
    path([[-273,-85],[-273,6]],4.78);
    for(const s of [-1,1]){
     row([-326,-41+s*15],[-286,-41+s*15],4,.88);
     row([-261,-41+s*15],[-226,-41+s*15],4,.82)
    }
    E.courts(-254,-304,0,3);
    path([[-225,-295],[-161,-292],[-10,-292],[74,-273]],3.66);
    curve([[-353,-263],[-424,-273],[-485,-203],[-500,-92],[-316,14]],3.93);
    // Dry swales, clumps of sage, scattered foothill juniper and outcrops.
    for(const points of [
     [[-470,-148],[-436,-214],[-359,-233],[-314,-280]],
     [[-180,-349],[-81,-323],[33,-326],[87,-290]],
     [[-176,-24],[-181,32],[-146,77],[-144,117]],
     [[-309,190],[-164,203],[-15,262],[124,314]]
    ]){
     curve(points,7.31,0xaf905d,.191,1.44,6,0xb29e74);
     for(let j=1;j<points.length;j++){
      const [x,y]=points[j-1],[u,v]=points[j];
      for(let i=0;i<58;i++){
       const f=rnd(),X=x+(u-x)*f+11*(rnd()-.5),Y=y+(v-y)*f+11*(rnd()-.5);
       shrub(X,Y,.19,.58+1.82*rnd(),.46+.59*rnd(),i%3);
       if(i%15===0)dome(X,Y,1.1,1.74,.93,0x948168,i*.23,.16,7,3)
      }
     }
    }
    for(const [x,y] of [[-102,-331],[12,-303],[-405,-194],[-473,-133],[-313,84],[-299,159],[-104,189],[-37,221]])E.grove([x,y],[x+19,y+19],6,11,.76);
    E.thin();
   }
   else if(id==='md'){
    // Greenbelt vicinity. A compact forest research court. Existing buildings
    // in the regional reference area informed the scale and setbacks.
    volume(2,0,11,237,196,.161,0,0x738453);
    parkway(-132,95,153,95);parkway(129,-132,129,91);
    parking(67,74,84,28);
    parking(-72,72,79,33);
    for(let k of [-1,1]){
     cloister(77*k,-39,111,26,k===1?4:3,pi*.5,0xcfbf9f,15,5.19);
     trail(79*k,21,79*k,55,6.57);
     trail(77*k,41,11*k,41,6.3);
     grove(k*117,-87,k*113,51,31,9,1.08);
     trail(55*k,-63,55*k,31,6);
     grove(59*k,4,57*k,-70,12,2,1);
     cluster(24*k,17,k*.45)
    }
    cloister(1,-84,102,26,3,0,0xb48462,8);
    volume(14,0,-34,73,32,.19,23.62,0x41647a);
    for(let k of [-1,1]){
     volume(7,k*37.31,-32.1,5.46,42,.21,26.94,0xe2e6e1);
     volume(13,k*37.31,-10.46,2.47,1.33,.6,24.58,0x354361);
     for(let j=0;j<3;j++)volume(11,k*37.31,-9.772,.084,.064,5.14+j*5.55,5.28,0xffc060);
     volume(7,k*51.36,-31,26,9.03,7.55,1.06,cream);
     volume(14,k*51.36,-31,25,8.94,8.59,4.57,0x647d8b);
     volume(7,k*51.36,-31,26.51,9.78,13,.51,0xc0c6c3)
    }
    volume(7,0,-30.87,80.4,41.38,23.74,3.61,0xd8dad5);
    for(let j=-12;j<=12;j++)volume(9,j*2.86,-17.83,.131,.68,.23,23.58,ink);
    for(let j=1;j<=4;j++){
     volume(7,0,-17.31,69.34,.58,j*4.73,.196,alloy);
     volume(18,0,-16.94,69.34,.09,j*4.73+.06,.083,0x9cc3e0)
    }
    volume(7,0,-28,34,17,27.4,2.48,0x869197);
    signage('EARTH SCIENCE',0,-10.089,25.52,21.13,1.81,0,0x20394a);
    porch(0,-17.08,'RESEARCH GALLERY',21,0,ink,5.11);
    forecourt(0,17,80,47,24,0xd6c7b2);
    publicWay(0,39,0,92,7.88,14,true,.322);
    // Spherical Earth exhibit suspended in a tilted equatorial ring.
    for(let i=0;i<2;i++){
     const x=i?21:-20,y=i?19.4:8.2;
     withFinish(15,()=>disk(x,y,9.8,9.8,.332,.149,0xae9e87));
     stake(x,y,2.44,.84,slate,7,.484);
     if(!i){
      const h=6.248,r=4.81;
      const q=(lat,lon,f=1)=>[x+f*r*cos(lat)*cos(lon),y+f*r*cos(lat)*sin(lon),h+f*r*sin(lat)];
      // A stylised globe on the exhibition pedestal. Orient the Americas
      // toward the plaza and trace the continental shapes in longitude/latitude.
      const plates=[
       [[-168,67],[-156,71],[-127,68],[-112,72],[-89,70],[-94,59],[-82,51],[-75,62],[-54,51],[-69,45],[-76,37],[-81,30],[-81,24],[-85,30],[-96,28],[-97,20],[-91,18],[-87,21],[-86,15],[-78,9],[-81,7],[-97,16],[-105,19],[-116,32],[-123,39],[-125,51],[-142,60],[-155,59],[-167,61]],
       [[-80,8],[-73,12],[-62,10],[-50,1],[-35,-5],[-39,-17],[-47,-25],[-55,-35],[-66,-48],[-67,-55],[-73,-51],[-74,-36],[-71,-22],[-81,-5]],
       [[-74,78],[-47,84],[-19,82],[-20,71],[-45,60],[-53,66],[-61,76]],
       [[-17,15],[-11,27],[-4,36],[12,37],[26,31],[33,31],[43,12],[52,12],[41,-4],[36,-19],[27,-34],[17,-35],[12,-16],[9,4],[-7,5]],
       [[-9,37],[-10,43],[3,46],[9,54],[23,60],[9,58],[21,71],[42,68],[68,73],[99,78],[141,72],[180,67],[166,60],[142,50],[137,44],[120,40],[121,21],[108,20],[102,6],[93,24],[79,8],[67,25],[55,24],[44,13],[34,32],[19,42],[13,41],[9,45],[4,42]],
       [[113,-22],[124,-14],[134,-12],[140,-17],[145,-11],[153,-27],[144,-38],[129,-30],[116,-34]],
       [[-11,50],[-6,59],[0,56],[1,51]],[[127,33],[141,45],[142,39],[133,33]],[[47,-12],[50,-16],[45,-26],[44,-20]]
      ];
      const inside=(p,l,f)=>{
       let s=false;
       for(let j=0,k=p.length-1;j<p.length;k=j++){
        const [u,v]=p[j],[U,V]=p[k];
        if((v>f)!==(V>f)&&l<(U-u)*(f-v)/(V-v)+u)s=!s
       }
       return s
      };
      for(let j=-90;j<90;j+=3)for(let k=-180;k<180;k+=3){
       const a=deg*j,b=deg*(j+3),l=deg*(-19-k),m=l-3*deg;
       const land=plates.some(p=>inside(p,k+1.5,j+1.5));
       const shade=Math.abs(j+1)>74||(k<-15&&k>-65&&j>62&&land)?0xe9ebe2:land?0x80a16a:0x315c82;
       face(land?15:13,q(a,l),q(b,l),q(b,m),q(a,m),shade)
      }
      for(let j=0;j<96;j++){
       const a=tau*j/96,b=a+tau/96,u=t=>[x+6.1*cos(t),y+5.6*sin(t),h+2.62*sin(t)];
       rod(u(a),u(b),.19,0xb5c3c8,13,8)
      }
      stake(x,y,.4,3.48,ink)
     }else{
      // Small earth-observation satellite exhibit with two laminated arrays.
      stake(x,y,.52,4.43,ink);
      volume(13,x,y,2.1,1.67,4.17,2.43,0xd3a968);
      withFinish(7,()=>dome(x,y,1.15,1.15,1.21,0xece8db,0,6.52,26,12));
      for(let k of [-1,1]){
       rod([x,y,5.62],[x+7*k,y,5.62],.1,alloy);
       for(let j=0;j<4;j++)for(let n=0;n<4;n++){
        let u=x+k*(2.84+1.423*j),h=4.4+n*.679;
        volume(13,u,y+.231,1.355,.107,h,.636,0x142b57);
        volume(7,u,y+.287,1.38,.055,h,.026,alloy)
       }
      }
     }

    }
    // Greenbelt is a regional reference, with no published academy parcel.
    // Follow the visible roundabout, drives, roof masses and tree lines in the
    // bundled aerial outside the illustrative central teaching court.
    const green=(x,y,w,d,a=0,h=.108)=>volume(2,x,y,w,d,h,0,0x75884f,a);
    const way=(points,w=7.3,z=.212)=>campusPath(points,w,0x66686a,z,1.14,0xc6beaa);
    const route=(points,w=3.07,z=.264)=>campusPath(points,w,0xd6ccb8,z);
    green(-46,14,999,723,-.18,.083);
    green(10,301,680,206,-.27,.085);
    green(-307,307,391,283,-.31,.088);
    green(348,-179,528,428,-.31,.091);
    green(162,-386,677,179,0,.094);
    green(-235,-307,493,192,-.49,.096);
    green(412,101,478,158,-.41,.1);
    green(-583,-232,249,269,-.04,.102);
    // Pond and the wooded open land beyond the west side.
    const waterline=[[-713,-393],[-690,-349],[-677,-280],[-660,-193],[-630,-139]];
    campusPath(waterline,61,0x50797c,.137,4.63,0x748344);
    route([[-676,-422],[-643,-323],[-629,-236],[-594,-156]],2.67,.207);
    way([[-698,-99],[-593,-147],[-493,-213],[-390,-336],[-291,-441],[-208,-500],[-76,-488],[105,-499],[243,-514],[435,-543],[570,-499],[661,-433]],8.2);
    way([[-718,-97],[-657,28],[-586,155],[-524,228],[-395,281],[-256,293],[-126,278],[-55,281],[-55,396],[-64,557]],8.2,.217);
    way([[-617,682],[-336,639],[-130,579],[138,538],[412,482],[575,405],[711,301]],16.1,.222);
    way([[18,-709],[210,-568],[264,-517],[384,-366],[468,-272],[516,-247],[624,-304],[699,-317]],10.2,.217);
    way([[142,536],[119,412],[91,334],[59,291],[31,198],[4,136],[-5,95]],12.6,.236);
    way([[-491,-218],[-343,-115],[-272,-55],[-207,-10],[-159,41],[-131,94]],7.1,.223);
    way([[-222,-23],[-181,72],[-156,172],[-128,282]],7.7,.22);
    way([[-534,230],[-406,195],[-278,185],[-147,185],[32,189],[151,178],[287,159],[404,131],[511,79],[619,-19],[707,-139]],8.1,.218);
    way([[-523,230],[-511,344],[-492,480],[-435,652]],6.8,.214);
    way([[-273,295],[-208,287],[-116,276],[-15,275],[55,285]],6.5,.216);
    way([[-400,-316],[-315,-214],[-156,-135],[-83,-113],[27,-117],[130,-130],[248,-221],[359,-338],[533,-432],[615,-467]],8.1,.229);
    way([[-285,-448],[-140,-383],[-64,-300],[-49,-251],[-77,-218]],7.4,.231);
    way([[-80,-114],[-98,-148],[-125,-188],[-190,-291]],7,.225);
    way([[111,-491],[18,-397],[3,-322],[41,-246],[103,-156],[115,-127],[194,-61],[223,11]],7.4,.235);
    way([[91,-481],[116,-461],[160,-462],[304,-404],[342,-317]],6.8,.239);
    way([[127,-13],[175,6],[222,19],[321,-5],[403,-24],[480,-85],[535,-117]],7.9,.221);
    way([[230,14],[260,101],[288,161],[322,289]],8.3,.224);
    way([[364,-340],[416,-241],[430,-137],[453,-68],[509,78],[578,166]],7.3,.215);
    way([[151,96],[216,76],[309,59],[365,42],[453,-58]],6.71,.227);
    way([[264,-240],[335,-192],[340,-119],[362,-38],[365,-17]],6.91,.226);
    for(const [r,z,h,c,m] of [[20.4,.239,0,0xd1c7ae,3],[18.1,.247,0,0x555860,4],[11.27,.253,.17,0xbdb39f,15],[10.9,.433,0,0x778f4a,2]])
     withFinish(m,()=>disk(226,19,r,r,z,h,c,0,c,60));
    for(let i=0;i<9;i++){
     const a=i*tau/9;
     tree(226+6.6*cos(a),19+6.6*sin(a),.62);
     for(let j=0;j<13;j++)shrub(226+9.5*cos(a+j*.055),19+9.5*sin(a+j*.055),.447,1.35,.55,j%3)
    }
    // Framed brick offices with inset glazing and attached service roofs.
    function office(x,y,w,d,n,a=0,c=0xb18464){
     const q=mainPost(x,y,a),h=n*4.05+1.42;
     q.box(0,0,w,d,.18,h,c,8);
     q.box(0,0,w+.88,d+.88,h+.16,.62,0xd7c9b2,15,0xc0c2ba);
     q.box(0,0,w*.42,d*.43,h+.79,1.88,0xa8a9a5,7,0x91999d);
     for(let i=-2;i<=2;i++)q.box(i*w*.081,0,w*.066,d*.32,h+2.68,.093,slate,7);
     for(const k of [-1,1]){
      for(let j=0;j<n;j++){
       const z=1.32+4.05*j;
       q.face(0,k*(d/2+.045),w-4,z,2.2,0x456373,14);
       q.box(0,k*(d/2+.147),w-3,.53,z-.13,.16,0xe0d8c8,15);
       for(let i=0;i<w-4;i+=3.37)q.face(2.1-w/2+i,k*(d/2+.085),.15,z,2.2,ink,7)
      }
      for(let i=-1;i<=1;i++)q.box(i*(w/2-6.2),k*d/2,2.86,.67,.24,h-.09,c,8);
      const side=mainPost(...q.xy(k*w/2,0),a-k*pi/2);
      side.box(0,.22,Math.min(9.8,d*.47),.62,.44,h-.58,0xd9c9ab,15);
      side.wall(0,.56,Math.min(7.47,d*.35),1.18,h-1.45,1.88,ink,2.12);
      q.box(0,k*(d/2+1.18),10.6,3.26,3.86,.48,cream,15);
      q.walk(0,k*(d/2+4),5.8,8,.259)
     }
     q.doors(0,d/2+.44,3.46,.28,3.17,ink);
     return q
    }
    const rot=-.292;
    for(const item of [
      [-387,223,108,19,3,rot],[-290,232,44,29,2,rot],[-406,55,55,28,2,rot],[-577,-9,52,34,2,rot],
      [-398,-211,54,27,2,.58],[-293,-118,79,27,3,.56],[-249,-83,64,25,2,.55],
      [-454,401,171,24,3,1.28],[-441,333,72,19,3,rot],[-286,350,81,22,3,rot],[-254,378,71,21,3,1.28],
      [-121,140,61,26,2,1.28],[-65,137,49,19,2,1.28],[75,132,54,22,2,1.28],[98,153,53,17,2,rot],
      [24,320,70,24,3,rot],[8,369,78,15,2,rot],[259,338,79,20,3,rot],
      [164,-42,74,28,3,1.28],[266,-71,79,42,4,1.28],[383,-82,91,23,3,1.28],[361,82,87,19,2,rot],
      [559,91,69,28,2,-.77],[579,174,59,52,2,-.7],[604,-221,99,36,3,-.35],
      [641,-266,78,18,3,-.35],[467,-445,69,21,2,-.48],
      [-226,-283,79,43,3,-.71],[-177,-310,65,37,3,-.71],[-162,-267,65,22,2,-.71],
      [-11,-182,77,36,3,-.68],[27,-161,62,18,2,-.68],[-30,-254,43,23,2,-.68],
      [84,-436,43,25,2,-.68],[119,-381,52,31,3,-.68],[160,-301,86,35,4,-.68],[185,-408,58,38,3,-.68],
      [214,-343,53,29,4,-.68],[247,-354,34,19,2,-.68]
    ])office(...item);
    for(const [x,y,w,d,a] of [
      [-546,38,82,29,rot],[-377,141,132,51,rot],[-384,-92,117,53,.57],[-324,-354,116,119,-.72],
      [-172,-375,94,33,.73],[-81,-214,55,28,-.71],
      [72,-320,69,71,-.72],[197,-457,86,26,.35],[302,-343,41,21,.97],
      [472,-368,86,42,-.58],[566,-382,74,46,-.58],[260,-165,105,43,rot],
      [182,52,71,35,rot],[205,124,71,41,rot],[385,197,92,44,rot],[397,249,97,44,rot],
      [-37,233,143,49,rot],[-120,342,91,84,rot],[-351,433,106,67,rot],[-557,409,60,120,rot]
    ])parking(x,y,w,d,a);
    // Round high bay beside the northern research halls.
    const bx=256,by=-392;
    withFinish(7,()=>disk(bx,by,21.9,21.9,.19,9.63,0xc7c6be,0,0xb3b8b9,68));
    withFinish(14,()=>disk(bx,by,21.75,21.75,9.82,2.84,0x456473,0,slate,68));
    withFinish(7,()=>dome(bx,by,22.43,22.43,8.25,0xdedcd2,0,12.44,68,14));
    for(let j=0;j<34;j++){
     const a=j*tau/34;
     volume(7,bx+21.8*cos(a),by+21.8*sin(a),.89,.37,.19,12.45,0xb8b9b4,a)
    }
    // A pair of stepped laboratory wings and their glazed connector at the
    // south end of the research campus, aligned with the visible roof lines.
    const campus=mainPost(243,273,rot);
    for(const k of [-1,1]){
     const q=office(...campus.xy(k*27,0),74,39,k>0?5:3,rot+pi/2,0xa26b4b);
     q.box(0,-k*19.8,29,1.6,.22,12.8,0xcfc8ba,7);
     campus.walk(k*27,41,44,4.26,.256);
     campus.bed(k*27,44.77,41,3.29,85,.18,.85,k===1?0:2)
    }
    campus.box(0,0,19,24,.24,13.94,0x486d80,14);
    campus.box(0,0,18.52,24.56,14.13,.57,cream,15);
    campus.wall(0,12.18,15.28,.35,13.71,2.41,alloy,3);
    campus.doors(0,12.29,5.33,.36,3.48,ink);
    campus.box(0,15.36,14,7.44,4.29,.68,ink,7);
    campus.walk(0,29,15.61,36,.26);
    route([[228,320],[194,340],[122,364],[82,370]],4.31);
    route([[216,236],[173,221],[139,202],[123,173]],3.89);
    route([[76,46],[116,40],[137,16],[146,-1]],3.71);
    route([[54,5],[103,-4],[125,-38],[139,-49]],3.38);
    route([[54,-76],[65,-107],[83,-137],[147,-257],[172,-272]],3.71);
    route([[-53,-63],[-68,-115],[-46,-150],[-12,-174]],3.88);
    route([[-475,251],[-404,254],[-311,259],[-211,201],[-150,153],[-98,97]],3.57);
    route([[-490,9],[-340,-43],[-306,-75],[-297,-91]],3.33);
    route([[-324,358],[-294,324],[-238,294],[-163,274]],3.31);
    // Frame the existing woodland belts and stagger the street trees.
    for(const [x,y,u,v,n,b,h] of [
     [-676,-435,-286,-595,373,67,1.68],[-290,-572,172,-608,286,55,1.54],[-287,-497,-35,-519,146,17,1.56],
     [-673,-187,-431,-406,175,31,1.44],[-608,-309,-432,-460,132,49,1.46],[-719,84,-571,345,145,26,1.57],
     [-655,217,-516,628,226,59,1.62],[-459,555,-213,519,162,63,1.52],[-228,474,-98,450,114,41,1.43],
     [-35,472,91,439,118,45,1.44],[130,469,437,352,285,58,1.51],[366,424,650,239,278,42,1.66],
     [666,221,692,-293,225,39,1.64],[665,-398,391,-633,174,56,1.59],[365,-447,265,-553,82,17,1.42],
     [311,-276,288,-239,17,8,1.26],[553,-166,490,-62,91,34,1.47],[420,-171,446,-87,40,13,1.47],
     [-125,-447,-14,-384,99,34,1.36],[-162,-253,-119,-170,69,18,1.29],
     [-560,-111,-516,-37,54,24,1.42],[-481,-26,-461,114,44,19,1.37],[-404,-48,-291,-23,35,16,1.3],
     [-213,-123,-147,-54,86,29,1.38],[-201,32,-173,152,50,15,1.35],
     [-140,-101,-138,51,63,9,1.32],[-124,-103,57,-108,52,9,1.33],
     [99,-100,109,89,43,9,1.27],[-90,105,-3,105,22,4,1.11],[24,109,103,102,20,4,1.19],
     [-328,249,-181,210,29,11,1.16],[123,397,208,369,24,8,1.22],[162,206,189,291,14,6,1.22],
     [416,72,459,54,16,9,1.46],[446,268,533,166,39,16,1.28],[377,-299,439,-205,39,13,1.27]
    ])grove(x,y,u,v,n,b,h);
    for(const k of [-1,1]){
     const a=mainPost(0,0);
     a.walk(48*k,-27,4.61,97,.279);
     a.walk(43*k,12,9.37,4.61,.312);
     if(k>0)a.walk(0,-59,106,4.51,.275);
     for(let i=0;i<6;i++){
      const y=-69+16*i;
      bed(44*k,y,2.6,13,37,.26);
      lit(45.4*k,y+4.19,.96,.26);
      if(i!==2)tree(43.72*k,y,.91)
     }
     for(let i=0;i<5;i++)bed(16.2*k+5.14*k*i,-11,5.07,3.56,27,.29);
     for(let i=0;i<6;i++)lit((5.61+i*1.66)*k,-10.4,.93,.297);
     for(let i=0;i<4;i++)a.bench(k*(13.5+i*6.25),36.1,.31,-1);
     a.lamp(k*31.92,33,.31);a.lamp(k*31.92,-4,.31)
    }
    // Instrument mount, solar panel bus bars and display plinths.
    for(const k of [-1,1]){
     for(let j=0;j<5;j++)volume(7,21+k*(2.15+j*1.417),19.73,.063,.098,4.37,2.76,alloy);
     for(let j=0;j<4;j++)volume(7,21+k*5,19.74,5.72,.054,4.41+j*.68,.034,alloy);
     rod([21+k*.72,19.4,4.47],[21+2.17*k,19.4,5.57],.069,alloy);
     volume(7,21+k*1.15,19.4,.18,1.85,4.18,2.41,alloy);
     stake(21+k*.66,19.4,.14,1.42,bronze,7,6.34);
     withFinish(7,()=>disk(21+k*.66,19.4,.27,.27,7.62,.12,0xe3c37a));
     for(let i=0;i<4;i++)volume(7,21+k*.51,20.25,.64,.081,4.41+.5*i,.061,ink)
    }
    for(const [x,y,name] of [[-20,8.2,'EARTH'],[21,19.4,'EARTH OBSERVATION']]){
     const q=mainPost(x+(x<0?7.1:2.76),y+6.34,x<0?-.47:.19);
     q.marker(0,0,name,x<0?2.94:4.62,ink);
     for(let i=-3;i<=3;i++){
      const t=pi*.51+i*.097;
      shrub(x+8.6*cos(t),y-8.6*sin(t),.51,1.47,.62,(i+3)%3)
     }
    }
    // Short service lanes and entrance walks tie the isolated roof groups and
    // car parks to the perimeter roads without crossing the teaching court.
    for(const nodes of [
     [[-665,12],[-613,29],[-578,36]],[[-575,48],[-536,75],[-478,83],[-448,115],[-443,147]],
     [[-343,-114],[-377,-79],[-395,-54],[-399,17],[-394,40]],[[-178,-364],[-225,-380],[-252,-401],[-284,-391]],
     [[-80,-121],[-85,-167],[-85,-208]],[[29,-271],[50,-296],[57,-311]],[[2,-320],[30,-315],[51,-313]],
     [[186,-195],[208,-191],[209,-159]],[[341,-152],[312,-159],[295,-171]],
     [[497,-418],[511,-391],[539,-377]],[[462,-398],[480,-381],[492,-365]],
     [[571,-271],[557,-245],[532,-216],[489,-184],[422,-173]],
     [[286,166],[324,178],[333,201],[353,209]],[[321,285],[332,267],[356,258]],
     [[200,84],[204,102],[206,116]],[[161,1],[146,24],[152,61]],[[95,187],[165,209],[219,199],[264,180]],
     [[-50,186],[-70,203],[-79,224]],[[-142,281],[-159,298],[-149,326]],
     [[-491,452],[-531,450],[-546,438]],[[-361,282],[-361,359],[-374,414]],
     [[-258,302],[-221,322],[-208,411],[-298,453]],[[254,69],[289,31],[316,-3]],
     [[75,298],[125,279],[167,259],[177,232]],[[208,-192],[163,-242],[109,-309],[103,-350]]
    ])way(nodes,5.71,.232);
    for(const nodes of [
     [[134,-275],[165,-253],[202,-266],[235,-292],[271,-320],[283,-353]],
     [[194,-305],[208,-279],[224,-259]],[[123,-365],[148,-380],[184,-370],[219,-383],[236,-395]],
     [[153,-343],[134,-354],[117,-349]],[[38,284],[-25,307],[-47,353],[28,347],[90,335]],
     [[-213,282],[-237,333],[-316,351]],[[278,-9],[261,-41],[235,-96],[210,-133]],
     [[394,-27],[409,-43],[422,-101],[417,-147],[391,-164],[352,-154]],
     [[-150,-248],[-219,-248],[-259,-299],[-292,-336]],
     [[296,172],[355,132],[328,85],[324,-3]],[[-361,133],[-390,79],[-429,83],[-441,137]]
    ])route(nodes,3.04,.271);
    for(const [x,y,u,v,n,b,h] of [
     [145,-261,204,-216,24,9,1.22],[232,-278,286,-327,21,7,1.11],[108,-288,24,-317,21,5,1.14],
     [201,-106,211,-38,26,9,1.11],[303,-98,320,-34,18,6,1.16],[310,-243,370,-311,41,15,1.29],
     [31,258,-52,262,18,5,1.09],[47,217,93,208,16,5,1.07],[136,311,165,349,18,8,1.39],
     [177,333,211,325,8,5,1.33],[348,153,425,139,19,5,1.12],[416,51,362,69,16,4,1.17],
     [-310,525,-176,506,47,13,1.38],[-217,314,-207,406,18,7,1.24],[-429,393,-396,382,9,3,1.31],
     [-473,258,-344,250,33,8,1.11],[-327,185,-203,159,26,7,1.16],[-311,-227,-269,-256,16,5,1.21]
    ])grove(x,y,u,v,n,b,h);

   }
  }
 }

 // Street furniture, glazing modules and planting aligned to local courtyards.
 function atelier(x0,y0,a=0){
  const p=(u,v,h)=>axis(x0,y0,u,v,a,h),xy=(u,v)=>p(u,v).slice(0,2);
  const box=(u,v,w,d,z,h,c,top=c)=>slab(...xy(u,v),w,d,z,h,c,a,top);
  const pad=(u,v,w,d,z,c)=>flat(...xy(u,v),w,d,c,a,z);

  const fixture=(u,v,h=1.1,z=.28)=>{
   const d=h>2?.11:.16,t=h>2?.84:.16;
   box(u,v,d,d,z,h-.22,0x3c3d38);
   box(u,v-t*.35,t*.95,t,z+h-.22,.16,0xffc060);
   box(u,v-t*.35,t*1.07,t*1.1,z+h-.06,.06,0x384047)
  };
  const bush=(u,v,s=.5,z=.26,kind=0)=>{
   const [x,y]=xy(u,v);
   shrub(x,y,z,s*(1.5+.72*rnd()),s*(.73+.47*rnd()),kind)
  };
  function bed(u,v,w,d,n,z=.32){
   pad(u,v,w,d,z,0x9c8460);
   for(let i=0;i<n;i++)bush(u+w*(rnd()-.5),v+d*(rnd()-.5),.17+.42*rnd(),z+.012,i%7===0?2:i%4===0?1:0);
   for(let k of [-1,1])box(u+k*w*.5,v,.13,d,z-.08,.18,0xc1af92)
  }
  function doors(u,v,n=4,z=.28,h=3.2){
   const w=n*1.65;
   withFinish(14,()=>box(u,v,w,.54,z,h,0x698899));
   withFinish(7,()=>{
    for(let i=0;i<=n;i++){
     const x=u+i*1.65-w/2;
     box(x,v+.29,.094,.15,z,h,0x392e27);
     if(i<n)box(x+(i%2?.19:1.46),v+.404,.056,.099,z+.63,1.04,0xcca477)
    }
    box(u,v+.3,w+.25,.18,z+h,.19,0x514335);
    box(u,v+.3,w+.12,.16,z,.19,0x403c34);
    box(u,v+.71,w+1.3,2,z+h+.37,.25,0x9a8874)
   });
   box(u,v+1.62,w+.75,.037,z+h+.31,.062,0xf7d185)
  }
  function beam(start,end,r,c,n=6){
   let [x,y,z]=start,[dx,dy,dz]=end.map((a,i)=>a-start[i]);
   const tilt=Math.atan2(dz,Math.hypot(dx,dy)),theta=Math.atan2(dy,dx);
   const ring=([x,y,z])=>Array.from({length:n},(_,j)=>{
    let phi=tau*j/n,b=r*cos(phi),h=r*sin(phi);
    return p(x-b*sin(theta)-h*sin(tilt)*cos(theta),y+b*cos(theta)-h*sin(tilt)*sin(theta),z+h*cos(tilt))
   });
   connect(ring(start),ring(end),c)
  }
  function bollard(u,v,z=.33){
   const c=0x4c443b;
   box(u,v,.19,.19,z,.64,c);
   box(u,v,.15,.15,z+.64,.21,0xffc060);
   for(let k of [-1,1])for(let j of [-1,1])box(u+k*.085,v+j*.085,.026,.026,z+.63,.23,c);
   box(u,v,.232,.23,z+.85,.062,c);
   box(u,v,.294,.29,z,.039,c)
  }
  function seat(u,v,z=.34,len=2.4){
   const steel=0x594834;
   for(let k of [-1,1]){
    box(u+k*len*.41,v,.091,.51,z,.385,steel);
    box(u+k*len*.41,v-.19,.094,.082,z+.28,.57,steel)
   }
   for(let i=0;i<4;i++)box(u,v-.17+i*.126,len,.104,z+.385,.081,0x966344);
   for(let i=0;i<3;i++)box(u,v-.207,.96*len,.1,z+.528+i*.118,.097,0x926241)
  }
  function cycle(u,v,z,paint){
   const rim=0x38332e;
   for(let k of [-1,1]){
    const q=t=>[u+.337*cos(t)+k*.566,v,z+.344+.337*sin(t)];
    for(let j=0;j<22;j++){
     const r=tau*j/22;
     beam(q(r),q(r+tau/22),.026,rim,4);
     if(j%3===0)beam(q(r),[u+k*.566,v,z+.344],.005,0x868582,3)
    }
   }
   const A=[u-.566,v,z+.344],B=[u+.566,v,z+.344],C=[u-.097,v,z+.334],D=[u-.221,v,z+.84],E=[u+.413,v,z+.87],F=[u+.4,v,z+.996];
   for(let [a,b] of [[A,C],[A,D],[D,E],[E,C],[C,D],[B,E],[E,F]])beam(a,b,.031,paint);
   box(u+.4,v,.043,.46,z+1,.049,rim);
   box(u-.22,v,.24,.14,z+.84,.08,rim);
   for(let k of [-1,1])box(u-.097,v+.069*k,.17,.11,z+.334+.103*k,.043,rim)
  }
  function stone(u,v,z,s){
   const [x,y]=xy(u,v),t=6*rnd(),r=.63+.19*rnd();
   const base=oval(x,y,s,s*r,z,t,7);
   const top=oval(x+s*.13,y-s*.12,s*.62,s*r*.63,z+.41*s,t+.32,7);
   for(let i=0;i<7;i++)top[i][2]+=s*.19*rnd();
   withFinish(15,()=>{
    connect(base,top,0xa89782);
    for(let i=0;i<7;i++)tri(top[i],top[(i+1)%7],[x,y,z+s*.64],0xb6a488)
   })
  }
  function banner(u,v,h,country='US',width=h*.28,z=.24){
   const [x,y]=xy(u,v);
   disk(x,y,h*.006,h*.006,z,h,0xbebdb6,0,rail,10);
   disk(x,y,h*.013,h*.013,z,.47,0x797871,0,rail,12);
   dome(x,y,h*.009,h*.009,h*.012,gold,0,z+h,8,3);
   const wave=(t,l,off=0)=>p(u+width*t,v+width*(t*.23+.051*sin(11*t+l)),z+h-width*(.14+t*.095+.035*sin(t*6)+l*.59)+off);
   function panel(a,b,r,s,col){
    quad(wave(a,r),wave(b,r),wave(b,s),wave(a,s),col,.93+.07*cos(a*11))
   }
   withFinish(9,()=>{for(let j=0;j<30;j++){
    const t=j/30,m=(j+1)/30;
    if(country==='US'){
     for(let k=0;k<13;k++)panel(t,m,k/13,(k+1)/13,j<12&&k<7?0x203766:k%2?0xfbf6e8:0xb42332);
    }else if(country==='CO'){
     for(let k=0;k<3;k++)panel(t,m,k/3,(k+1)/3,k===1?white:0x193f74)
    }else panel(t,m,0,1,country==='white'?0xe8edf3:0x2a4673)
   }})
   function dot(t,l,w,d,col,offset=.018){
    const q=(T,L)=>{let v=wave(T,L);v[0]-=sin(a)*offset;v[1]+=cos(a)*offset;return v};
    quad(q(t-w,l),q(t,l-d),q(t+w,l),q(t,l+d),col)
   }
   if(country==='US'){
    for(let i=0;i<9;i++)for(let j=0;j<6-(i%2);j++)dot(.038+j*.064+(i%2)*.032,.051+i*.055,.014,.02,white)
   }else if(country==='CO'){
    for(let j=0;j<22;j++){
     const t=.58+j*.241;
     dot(.415+.136*cos(t),.5+.235*sin(t),.075,.118,0xbd2136,.114)
    }
    for(let i=0;i<17;i++){
     const t=tau*i/17;
     dot(.415+.053*cos(t),.5+.088*sin(t),.043,.077,0xebac23,.176)
    }
    dot(.415,.5,.064,.111,0xebac23,.175)
   }else{
    const [x1,y1,z1]=wave(.5,.5);
    if(country==='NASA'){
     for(let j=0;j<15;j++){
      const d=j/14;
      dot(.17+d*.7,.69-.41*d,.053,.023,0xc52638,.248)
     }
     signage('NASA',x1-sin(a)*.35,y1+cos(a)*.35,z1,width*.68,width*.153,a,white)
    }
    else dot(.51,.5,.149,.255,country==='white'?0x214a87:gold,.16)
   }
  }
  return {p,xy,box,pad,fixture,bush,bed,doors,banner,beam,bollard,seat,cycle,stone}
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('pigment',new T.Float32BufferAttribute(colors,3));
 geometry.setAttribute('surface',new T.Float32BufferAttribute(surfaces,1));
 const model=buildObject(site,geometry,trees,{gardens,signs,marks,panes});
 if(addCampusLights)addCampusLights(model);
 return room?setupRoom(model,room,panels,site):model
}
export const modelLayer=()=>createLayer(make);
export {make};
