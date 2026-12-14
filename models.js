import {buildObject,modelLayer as createLayer} from './materials.js?v=5';
import * as T from './three.js';
// Coordinates in metres. Local X points east, Y points south, Z is height.
const pi=Math.PI,tau=2*pi,deg=pi/180,cos=Math.cos,sin=Math.sin;
const stone=0xded8c9, white=0xf6f8f8, glass=0x547c91, rail=0xb5c5c8,
 lawn=0x738956, pavement=0xada894, pond=0x4b8796, dark=0x384957,
 gold=0xd2a377, sage=0x7f9464, road=0x65696a, rust=0xb65d39;
const colors=new Map();
function rgb(c){if(!colors.has(c)) colors.set(c,new T.Color(c));return colors.get(c)}
const coincident=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<1e-8;
function make(site){
 const positions=[],colors=[],surfaces=[],trees=[],crowd=[],gardens=[],signs=[],marks=[],panes=[];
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
 // People and plantings are instanced at their actual size. The renderer
 // uses the same object positions in the sun, reflection and main passes.
 function pedestrian(x,y,z=.34,s=1,light=0){
  const v=Math.abs(Math.sin(x*41+y*73+light*8)*5341.25);
  crowd.push([x,y,z,Math.floor(v)%8,s,Math.sin(v)*.22+.86,v%1])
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
 if(id==='tx'){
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
   if(y>395&&y<535&&Math.abs(x)<51)return;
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
   const hole=bridge?14:9,depth=d*.29;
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
  // Central garden with shallow reflecting pool and polished bowl.
  flat(0,-50,26,944,limestone,0,.32);flat(0,-50,15,944,0x53848e,0,.37);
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
  for(let k=0;k<3;k++)for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const [x,y]=axis(51,55,k*17.1-20+j*1.23,(i-3.6)*1.56,-.17);
   pedestrian(x,y,.326,.94+.05*sin(i*13.6+j));
  }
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
   for(let j=0;j<15;j++)pedestrian(k*(8.6+.93*Math.abs(cos(j*2.4))),13+j*6.94,.36,1.03,j%4===0);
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
   for(let [x,y] of [[9.1,489],[10.21,488.7],[11.64,497],[19,484],[20,484.5],[15.5,444],[16.41,443.7],[11,427],[12,422],[12.9,422.3]])pedestrian(k*x,y+.74*k,.39,.91+rnd()*.16,rnd()>.66);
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
  for(let [x,y,h] of [[-8.57,499.5,1.02],[-9.48,499.2,.96],[8.78,499.56,.95],[9.65,499.75,1],[11.42,496.14,1.04],[-9.07,492.45,1]])pedestrian(x,y,.371,h);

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
    if(i%4===0&&y<365)tree(x+3.7*k,y,.53)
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
    pedestrian(x+1.09,u+.37,.41,1)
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
  for(let [x,y] of [[-37.9,293.4],[-28.35,282.2],[-28.9,283.8],[-32.7,289.1],[-43.4,284.6],[-42,294.4]])pedestrian(x,y,.455,.99);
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
  for(let [x,y] of [[-46.51,281.93],[-45.48,283.52],[-43.51,276.45],[-41.67,283.5],[-30.1,283.65]])pedestrian(x,y,.427,.972);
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
   const row=[[u-2.7,.367],[u-.97,.367],[u+1.83,.367],[u+2.87,.367],[bank,.328],[bank+w,.328],[bank+w+2,.327]].map(([x,z])=>trail(x,v,z));
   if(lastEdge)for(let k=0;k<6;k++)quad(lastEdge[k],lastEdge[k+1],row[k+1],row[k],[0xbb8c73,0xac7057,0xd1b993,0x65713e,0x4d7176,0x637542][k]);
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
  for(let i=0;i<13;i++){
   let t=-3.15+2.28*rnd(),j=i%5,r=13.85+.87*j;
   pedestrian(courtX+r*cos(t),courtY+r*sin(t),.65+.33*j,.96,i%3===1)
  }
  for(let k of [-1,1])pedestrian(...cp(1.9*k,8*k,.382),1,k>0);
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
  for(let [x,y] of [[.53,-16],[.31,-26],[-.62,-30],[.63,-46],[.52,-49],[-.12,-63],[-.74,-65]])pedestrian(...trail(x+route(y),y,.38),1,y<-23);
  for(let j=0;j<94;j++){
   let [x,y]=trail(rnd()*81-39,-59-rnd()*18);
   pedestrian(x,y,.21,.9+.21*rnd(),rnd()>.7)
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
  for(let [u,v,s] of [[-4.9,-4.91,.75],[-5.83,-4.6,1.05],[-.56,-13.64,.95],[1.54,-30,1.02]])pedestrian(...trail(u+(u<-4?0:route(v)),v,.36),s);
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
    const t=rnd()*pi-.18;
    pedestrian(k*(12+10.3*sin(t)),470-16*cos(t),.38,1,rnd()>.7)
   }
  }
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
  function walker(x,y,z){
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
  const wings=[-229,-121,-13,203,276];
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
  flat(16.5,0,619,51,0xe3ddd3,0,.33);
  flat(17.5,0,610,46,water,0,.38);
  for(let s of [-1,1]){
   flat(17.5,s*22.44,609,1.08,0x427788,0,.398);
   flat(17.5,s*19.66,609,.42,0x72a2af,0,.411);
   for(let i=-15;i<=15;i++)flat(i*20,s*35,.14,19,trim,0,.35);
  }
  flat(96,0,22,83,ivory,0,.43);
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
    for(let y of [49,80])for(let n=0;n<5;n++){
     const u=x+11*n-22;
     if(y===80&&nearWing(u))continue;
     tree(u,k*(y+(rnd()-.5)*6),.5+rnd()*.28);
    }
    for(let l of [-1,1])slab(x+l*23,k*42,21,2.7,.15,.9,0x73884c)
   }
   for(let i=0;i<19;i++){
    let x=-288+i*33;
    if(i%3===2)palm(x,k*42,.65);
    else tree(x,k*42,.47);
    if(i%2===0){
     disk(x+7,k*29,.15,.15,.1,8,0x675f55,0,ivory,6);
     quad([x+7,k*29,7.7],[x+7,k*29,4.3],[x+9,k*29+.38,4.2],[x+9,k*29+.38,7.6],0x274970)
    }
   }
   for(let y of [94,182,264,346,433,522]){
    if(k===1&&y>272)continue;
    link(-413,k*y,375,k*y,9,0xc3bcaa,.25);
    for(let j=0;j<30;j++){
     const u=-305+21*j;
     if(y===94&&nearWing(u)||Math.abs(u+210)<5)continue;
     tree(u,k*y,y===94?.59:.82)
    }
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
   for(let j=0;j<32;j++){
    const x=-374+rnd()*72,y=k*(6.1+rnd()*Math.min(16.3,.49*(x+386)));
    const inside=Math.hypot(x+357.8,y-k*21.57)<3.73;
    const h=.93+.139*rnd();
    if(!inside&&(x<-332||Math.abs(y)>(x+330)*.62+.58))pedestrian(x,y,.339,h,j%3===1)
   }
   for(let [x,y] of [[-381.11,3.69],[-380.68,3.18],[-377.6,3.17],[-377.39,3.83],[-376.89,4.23],[-371,2.41],[-364,6.78],[-336,7.21],[-340,10.44]]){
    const h=.94+rnd()*.12;
    if(k===1&&x<-379){
     if(y>3.3)pedestrian(-379.68,4.94,.327,h,1);
     continue
    }
    if(k===-1&&x<-381)continue;
    pedestrian(x+.47*k,k*y,.327,h,k>0)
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
  walker(-380.41,2.97,.333);
  cart(-365.48,5.13,.333,1.37);
  for(let i=0;i<11;i++)for(let j=0;j<2;j++)pedestrian(-291.61+i*1.39,-24.9-j*1.21,.34,1);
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
   for(let t=0;t<39;t++)if(Math.abs(-102+t*17)>5)tree(-312+t*17,255*k,.82);
   for(let t=0;t<36;t++)if(!nearWing(-308+t*18))tree(-308+t*18,93*k,.52)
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
  // Planted academic wings turn toward the edges of the gardens.
  for(let k of [-1,1])for(let x of wings){
   if(k>0&&x===-13)continue;
   const y=83.5*k;
   terrace(x,y,27,48,4,2);
   for(let j=0;j<3;j++)for(let n=0;n<5;n++){
    const z=5.84+j*4.05+n*.723;
    for(let a of [-1,1]){
     slab(x+13.92*a,y,.83,40,z,.11,0xb5977e,0,ivory)
    }
    slab(x,59.27*k,19,.89,z,.11,0xb5977e,0,ivory)
   }
   for(let j=-4;j<=4;j++){
    const Y=y+j*4.95;
    slab(x-13.7,Y,.63,.29,.32,4.66,ivory);
    slab(x-12.67,Y,.23,.17,.32,4.78,trim);
    slab(x-13.42,Y,2.18,.114,4.89,.082,0xf7d185);
   }
   for(let m=-4;m<=4;m++)shrub(x-10.92,y+m*4.77,18.09,5.04,1.72,m%2===1?2:3)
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
    if(j!==0){
     pedestrian(X(1.31+rnd()*1.74),y-rnd()*5,.34,.91+rnd()*.19,j%3===0);
     pedestrian(X(8.04),y-3.55,.34,1,j%3===1)
    }
   }
   for(let i=0;i<72;i++){
    let x=-295+i*7.94;
    if(Math.abs(x-66)<67)continue;
    for(let j=0;j<3;j++)shrub(x+1.64*j,k*(43.9+sin(i+j)),.39,2.09,.69+.56*rnd(),(i+j)%4)
   }
  }
  pedestrian(-212.17,-193.08,.34,1.06);
  pedestrian(-211.36,-193.42,.34,.97,1);
  pedestrian(-206.22,-189.41,.34,1.05);
  pedestrian(-210.72,-204.4,.34,1.04);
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
  // Layered vegetation visible from the elevated viewing gallery.
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    const x=-264+j*108,y=k*120;
    if(j===3&&k>0)continue;
    for(let n=0;n<36;n++)shrub(x-42+n*2.4,y+k*(7.52+1.16*cos(n*4.6)),18.49,3.41,1.23+.42*sin(n*2.41),n%3===1?0:3);
    for(let n=0;n<13;n++){
     const xx=x-45.2+n*7.46;
     if(!nearWing(xx))tree(xx,k*(98.32+2.93*sin(n*2.4)),.69+.32*rnd())
    }
   }
   for(let j=0;j<61;j++){
    const x=-302+j*9.86;
    if(Math.abs(x-58)<71)continue;
    tree(x,k*(48+1.81*cos(j)),.51+rnd()*.41);
    for(let q=0;q<7;q++)shrub(x+q*1.41,k*(47.11+1.15*cos(q*1.33)),.35,2.12,.75+.46*rnd(),q%3)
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

  {
   // End-zone ceremony, viewed west toward the main video board.
   // u is the transverse field offset, d is the distance from midfield.
   const X=218,Y=-867,turf=.43;
   const p=(u,d,z)=>[X-d,Y-u,z],ink=0x172233, navy=0x162339, aluminium=0xa8acac, gilt=0xe7ae56;
   const box=(u,d,w,l,z,h,c,m=9)=>withFinish(m,()=>slab(X-d,Y-u,l,w,z,h,c));
   const panel=(points,c,m=9)=>withFinish(m,()=>quad(...points.map(r=>p(...r)),c));
   const stroke=(a,b,r,c,m=9,n=4)=>withFinish(m,()=>strut(p(...a),p(...b),r,c,n));
   const word=(t,u,d,z,w,h,a=-pi/2,c=0xf0eee2)=>signage(t,...p(u,d,z),w,h,a,c);
   let state=97276;
   const sample=()=>((state=(1664525*state+1013904223)>>>0)/4294967296);
   const spectator=(u,d,z,s=1)=>pedestrian(X-d,Y-u,z,s*(.86+.16*sample()));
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
     if(side===1)for(let i=0;i<4;i++)spectator(side*57.27,t+.84*i,12.39,.85)
    }
    for(let j=0;j<11;j++){
     const u=57.18+j*1.094,z=19.6+j*.773;
     box(side*u,0,1.12,77,z,.796,j%2?0x5f606a:0x7a7780);
     for(let t=-38;t<38;t+=.655){
      if(sample()>(side===1?.84:.22)||Math.abs(t%15)<.93)continue;
      spectator(side*(u-.16),t+.15*sample(),z+.78,.89)
     }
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
    // People on the stepped parts of the original oval below and beside the suite level.
    for(let n=0;n<20;n++){
     const z=.91+n*1.025,ru=(49+n*1.4)*1.09,rd=(72+n*1.65)*1.09;
     for(let t=-1.56;t<1.562;t+=.744/Math.hypot(ru*sin(t),rd*cos(t))){
      const u=(ru-.31)*cos(t)*side,d=(rd-.51)*sin(t);
      if(Math.abs(d)<38.6&&Math.abs(u)>57&&n>=11||sample()>(side===1&&d>0?.89:d>30?.55:side===1&&d>-31?.5:.105)||Math.abs(t%.29)<.013)continue;
      if(n>8&&d>72&&Math.abs(u)<23)continue;
      spectator(u,d,z-.36,.97)
     }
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
      if(end===1&&side===1)for(let t=.3;t<26;t+=.57)if(sample()>.09)spectator(...loc(t,r+.31,z+.15),.96)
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
   // Sculpted helmets, numbered jerseys and a line of cadets in dress blues.
   function ceremony(u,d,a,j,player=false,detail=1,s=1){
    const ca=cos(a),sa=sin(a);
    const skin=[0x865337,0xdb9b72,0xa9613d,0x754327,0xbc8059,0xdda17a,0x633c2b,0xbc8663][j%8];
    const shirt=player?0x283552:0x354568, helmet=0x23334b, leather=0x222837, cream=0xf8f0e3;
    const pt=(r,t,h)=>p(u+s*(ca*r+sa*t),d+s*(ca*t-sa*r),turf+.022+s*h);
    const loft=(rings,c,n=6,m=9)=>{
     let prev;
     for(const [x,y,z,w,l] of rings){
      const R=Array.from({length:n},(_,i)=>pt(x+w*cos((i+.5)*tau/n),y+l*sin((i+.5)*tau/n),z));
      if(prev)withFinish(m,()=>connect(prev,R,c));prev=R
     }
    };
    const rod=(A,B,r,c,n=5,m=9)=>withFinish(m,()=>strut(pt(...A),pt(...B),s*r,c,n));
    const face=(A,B,C,D,c,m=9)=>withFinish(m,()=>quad(...[A,B,C,D].map(q=>pt(...q)),c));
    const step=player?.057+.059*sin(j*4.69):.219+.042*cos(1.64*j);
    if(!detail){
     loft([[0,0,.84,.175,.13],[0,0,1.41,.25,.166],[0,0,1.54,.082,.087]],shirt,5);
     loft([[0,0,1.53,.071,.069],[0,0,1.72,.101,.118]],skin,5);
     loft([[0,0,1.69,.139,.128],[0,0,1.79,.12,.117],[0,0,1.8,0,0]],ink,6);
     loft([[0,0,1.002,.213,.146],[0,0,1.046,.213,.146]],cream,5);
     for(let k of [-1,1]){
      rod([k*.093,0,.9],[k*.103,step*k,.03],.096,ink,4);
      rod([k*.192,0,1.41],[k*.221,.038,.89],.078,ink,4)
     }
     return
    }
    for(let k of [-1,1]){
     const x=k*(player?.143+.02*cos(j*3.41):.084),f=k*step;
     const knee=[x,.043+f*.43,.519],ankle=[x*1.101,f,.106];
     if(player){
      const tights=j!==4&&j!==6;
      loft([[x*1.101,f,.115,.055,.062],[x*1.106,f*.83,.292,.079,.086],[x*1.061,.014+f*.57,.39,.085,.094],[x,.036,.48,.076,.084],[x,.049,.564,.082,.089]],tights?0x1f293f:skin,7);
      loft([[x*1.1,f,.089,.063,.069],[x*1.1,f*.94,.219,.074,.082]],leather,7);
      if(j%3!==0)loft([[x*1.1,f*.95,.187,.075,.081],[x*1.1,f*.91,.227,.077,.084]],cream,7);
      const breeches=[[x,.043,.473,.094,.101],[x,.038,.591,.112,.119],[x*.79,.006,.799,.134,.151],[x*.71,-.009,1.024,.134,.147]];
      loft(breeches,shirt,8);
      const piping=(idx,t)=>{
       const [x,y,z,w,l]=breeches[idx];
       return [x+k*(w*cos(pi/8)+.003),y+t*l,z]
      };
      for(let l=1;l<breeches.length;l++)for(let t of [-1,0,1]){
       const h=t?.066:.137,v=t*.252;
       face(piping(l,v-h),piping(l,v+h),piping(l-1,v+h),piping(l-1,v-h),t?cream:gilt)
      }
     }else{
      loft([[ankle[0],f,.079,.089,.108],[ankle[0],f,.179,.083,.097],[x,.045+f*.43,.522,.084,.094],[x*.86,.011,.711,.101,.118],[x*.87,0,.925,.109,.127]],0x293856,6);
      rod([x+k*.078,.038+f*.42,.512],[k*.169,0,.912],.009,gilt,4)
     }
     loft([[ankle[0],f+.042,.013,.076,.142],[ankle[0],f+.042,.071,.077,.142],[ankle[0],f,.131,.057,.074]],leather,7);
     if(player)loft([[ankle[0],f+.042,.006,.078,.143],[ankle[0],f+.042,.024,.078,.143]],j%2?cream:gilt,7)
    }
    if(player){
     const jersey=[[0,0,.884,.238,.169],[0,-.002,1.129,.211,.154],[0,0,1.283,.261,.181],[0,.005,1.412,.345,.184],[0,.018,1.501,.269,.154],[0,.022,1.546,.105,.104]];
     loft(jersey,shirt,10);
     loft([[0,.018,1.483,.092,.09],[0,.029,1.673,.089,.092]],skin,8);
     loft([[0,.023,1.508,.117,.124],[0,.02,1.532,.118,.131]],cream,9);
     const n=['07','65','22','83','48','12','36','57','16'][j%9];
     // Fit each ink stroke to the precise facets and waist taper of this jersey.
     // A loft ring has a centre-back vertex with two neighbouring side triangles.
     const print=(x,h)=>{
      const i=jersey.findIndex(r=>r[2]>=h),A=jersey[i-1],B=jersey[i];
      const f=(h-A[2])/(B[2]-A[2]),l=x<0?A:B,r=x<0?B:A;
      const q=Math.min(Math.abs(x),l[3]*sin(pi/5)*(x<0?1-f:f));
      const t=(1-f)*(A[1]-A[4])+f*(B[1]-B[4])+Math.tan(pi/10)*(q*l[4]/l[3]+(Math.abs(x)-q)*r[4]/r[3]);
      return [x,t-.004,h]
     };
     function strip(x,z,w,h,c=0xe1d5be){
      if(z<1.283&&z+h>1.283){strip(x,z,w,1.283-z,c);strip(x,1.283,w,z+h-1.283,c);return}
      face(print(x,z),print(x+w,z),print(x+w,z+h),print(x,z+h),c,18)
     }
     for(let i=0;i<2;i++){
      const bars=marks[Number(n[i])],x=i?.011:-.103,z=1.157;
      for(let b=0;b<7;b++)if(bars[b]==='1'){
       if(b%3===0)strip(x+.006,z+.15-.025*b,.08,.022);
       else{
        const top=b<3?bars[0]=='1'?.15:.172:bars[3]=='1'?.075:.086;
        const low=b<3?bars[3]=='1'?.097:.086:bars[6]=='1'?.022:0;
        strip(x+(b%3===1?0:.069),z+low,.023,top-low)
       }
      }
     }
     for(let i=0;i<4;i++){
      const x=(i-2)*.033+.003,z=1.366;
      for(let h of [0,1,2])if(i?i!==3||h:!h)strip(x,z+.013*h,.026,.006);
      if(i===0||i===3){
       strip(x,z,.006,.029);strip(x+.02,z,.006,.029)
      }else{
       strip(x,z+.019,.006,.007);strip(x+.02,z+.006,.006,.007)
      }
     }
     for(let k of [-1,1]){
      const tilt=.038*sin(3.81*j+k);
      const elbow=[k*(.326+.014*cos(j+k)),.049+tilt,1.096+tilt],wrist=(!j&&k<0)||j%3===1?[k*.244,.252,1.106+tilt]:[k*.32,.089+2*tilt,.853+tilt];
      rod([k*.283,.024,1.406],elbow,.091,skin,7);
      rod(elbow,wrist,.074,skin,7);
      loft([[k*.297,.034,1.251,.104,.108],[k*.28,.029,1.422,.123,.133],[k*.244,.025,1.504,.08,.095]],shirt,8);
      for(let t=0;t<3;t++){
       let z=1.256+t*.051;
       loft([[k*(.303-.009*t),.034,z,.11+t*.005,.115+t*.006],[k*(.299-.009*t),.034,z+.026,.111+t*.005,.118+t*.006]],t===1?cream:gilt,8)
      }
      const [x,y,z]=wrist;
      rod([x,y,z+.037],[x,y,z-.006],.063,ink,6);
      rod([x,y,z],[x,y+.018,z-.1],.049,j%2?cream:skin,6);
      if(j%3===2)rod(elbow,[elbow[0],elbow[1]-.003,elbow[2]+.067],.093,ink,6)
     }
     if(!j){
      loft([[-.289,.183,.979,.015,.036],[-.292,.18,1.03,.079,.092],[-.289,.18,1.105,.106,.118],[-.282,.18,1.197,.065,.107],[-.273,.182,1.247,.01,.027]],0x814526,9);
      rod([-.385,.18,1.072],[-.367,.18,1.155],.008,cream)
     }
     loft([[0,.063,1.57,.081,.118],[0,.075,1.723,.108,.111]],skin,8);
     const shell=[[0,.008,1.572,.124,.151],[0,.008,1.703,.153,.178],[0,.012,1.779,.139,.148],[0,.008,1.838,.094,.11],[0,.008,1.86,.02,.021],[0,.008,1.862,0,0]];
     loft(shell,helmet,10,7);
     const stripe=(t,k,edge)=>{
      const [,y,h,w,l]=shell[t];
      const r=edge*(t===4?.27:1);
      return [r,y+k*(l-Math.abs(r)*Math.tan(pi/10)*l/w+.004),h]
     };
     for(let k of [-1,1])for(let t=0;t<4;t++)for(let q of [-1,0,1]){
      const a=q*.03-(q?.008:.014),b=q*.03+(q?.008:.014);
      face(stripe(t,k,a),stripe(t,k,b),stripe(t+1,k,b),stripe(t+1,k,a),q?gilt:cream)
     }
     for(let k of [-1,1]){
      rod([k*.128,.038,1.628],[k*.136,.056,1.677],.036,0x24344a,6);
      rod([k*.135,.063,1.661],[k*.118,.224,1.642],.012,0x1d232c,4);
      rod([k*.135,.039,1.67],[k*.106,.193,1.565],.012,0x222936,4);
      rod([k*.112,.187,1.562],[k*.11,.216,1.685],.008,0xa6a59b,4)
     }
     for(let z of [1.57,1.619,1.662])rod([-.122,.212,z],[.122,.212,z],.009,0x2e353e,4);

    }else{
     loft([[0,0,.839,.185,.14],[0,0,1.041,.172,.122],[0,0,1.361,.243,.152],[0,0,1.452,.221,.134],[0,0,1.503,.087,.099]],shirt,7);
     loft([[0,.006,1.474,.071,.074],[0,.023,1.519,.076,.081],[0,.041,1.547,.083,.086],[0,.032,1.69,.102,.089],[0,.036,1.733,.082,.092]],skin,7);
     loft([[0,.015,1.666,.108,.114],[0,.01,1.711,.128,.13],[0,.024,1.776,.147,.142],[0,.024,1.794,.108,.113],[0,.024,1.802,0,0]],ink,8);
     loft([[0,.012,1.705,.126,.137],[0,.012,1.726,.133,.141]],gilt,8);
     face([-.114,.068,1.689],[.114,.068,1.689],[.087,.191,1.66],[-.087,.19,1.66],leather);
     face([-.039,.113,1.681],[.039,.113,1.681],[.014,.14,1.738],[-.014,.14,1.738],gilt);
     loft([[0,0,.991,.18,.139],[0,0,1.037,.181,.137]],cream,7);
     for(let k of [-1,1]){
      const elbow=[k*.245,.042+.022*sin(j),1.15+.024*sin(j*2)],wrist=[k*.047,.182,1.247+.016*cos(j)];
      rod([k*.185,.012,1.386],elbow,.076,shirt);
      rod(elbow,wrist,.061,shirt);
      rod(wrist,[k*.01,.201,1.279],.046,cream);
      rod(wrist,[k*.081,.156,1.22+.016*cos(j)],.064,gilt,5);
      rod([k*.201,.039,1.451],[k*.108,.057,1.473],.026,gilt,4);
      face([k*.089,.069,1.467],[k*.016,.153,1.332],[0,.153,1.416],[0,.079,1.486],cream)
     }
     for(let i=0;i<4;i++){
      const h=1.319-i*.064,y=.148-i*.006;
      face([-.011,y,h],[.011,y,h],[.011,y,h+.021],[-.011,y,h+.021],gilt)
     }
    }
   }
   for(let i=0;i<9;i++)ceremony(-4.22+i*.833+.021*sin(1.25*i),-51.88+i*.236-.011*sin(2.45*i),.26+.08*sin(2.59*i),i,true,1,.997+.036*sin(i*1.37));
   for(let j=0;j<3;j++)for(let i=0;i<6;i++)ceremony(-8.97+i*.87+.36*(j%2)+.053*sin(i*1.6+j),-41.59+1.23*j+.104*cos(j*3+4*i),pi-.037+.093*sin(3.2*j+1.7*i),i+j*6,false,j<2?1:0,1+.025*cos(2.33*i+j));
   for(let i=0;i<2;i++)ceremony(-13.15+.69*i,-22.14,-.21,i,false,0);
   for(let i=0;i<14;i++)ceremony(27.51+.12*cos(i),-3.5+i*1.33,-1.57+.078*cos(i*3),i,false,0,.986+.033*sin(i*2.27));
   for(let i=0;i<11;i++)ceremony(15.48+i*.76,-28.08+.076*sin(i*2.64),-1.57+.08*sin(2.1*i),i,false,0,1+.037*sin(i*4.11));
   for(let t of [-3.51,13.79]){
    box(27.51,t,.08,.08,.445,5.1,aluminium,7);
    starsAndStripes(27.51,t,5.39,2.66,1.41,false,.48)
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
    return [x+r*cos(t),y+r*sin(t),z+(up?(h+y0*(.65-.4*k)+3.5*(1-k*k))*(main?.99-.48*Math.max(0,cos(t-3.88))**4-.58*Math.max(0,cos(t+.26))**6:1):0)];
   }
   for(let i=0;i<n;i++){
    const t=tau*i/n,b=tau*(i+1)/n;
    for(let side of [-1,1]){
     const k=side*.79,base=main?5.3:3.5;
     const low=a=>point(a,k*.96,base),hi=a=>point(a,k,-2.1,true);
     const l=low(t),m=low(b),p=hi(t),q=hi(b);
     withFinish(14,()=>quad(l,m,q,p, i%7===0?0x698da2:blue,.75+.17*cos(6*t)+.08*cos(19*t)));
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
  // An illuminated collar, supports and segmented perimeter glass at the proving grounds.
  arc(dx,dy,80,1.2,3.5,.58,0x93d4fc);
  for(let j=0;j<48;j++){
   const t=tau*j/48;slab(dx+81*cos(t),dy+81*sin(t),3,.52,1,3.8,0xb7c3cd,t)
  }
  for(let [x,y,w,d] of [[-313,-169,27,24],[136,-299,68,30],[-396,205,44,85],[144,352,155,22],[448,258,58,13],[21,256,90,20]])drift(x,y,w,d,34);

  // Terraced arrival amphitheatre within the main ring, oriented to the chapel.
  for(let j=0;j<7;j++){
   let r=57+j*3;
   arc(-11,-25,r,2.8,.35,(j+1)*.35,0xc6b9a8,2.08,2.67,0xe3d9cb);
   if(j%2===1)arc(-11,-25,r-1.3,.22,.45+j*.35,.08,0xffc060,2.08,2.67)
  }
  for(let j=0;j<35;j++){
   let a=2.09+rnd()*.55,k=Math.floor(rnd()*7),r=57+k*3;
   pedestrian(-11+r*cos(a),-25+r*sin(a),.70+k*.35,.9+rnd()*.17,j%3)
  }
  for(let [x,y,w,d] of [[-304,158,16,21],[-190,349,65,21],[244,-261,51,49],[400,52,42,32],[172,271,19,41],[-99,-343,62,35]])drift(x,y,w,d,36);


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
  const cable=v=>20+18.2*Math.min(1,v/222);
  {
   const section=v=>[[-2.5,1.28],[-2.5,.57],[-1.99,-.18],[1.99,-.18],[2.5,.57],[2.5,1.28]].map(([u,w])=>pc(u,v,cable(v)+w));
   for(let i=0;i<47;i++){
    const v=4+i*7.8,V=v+7.8;
    let a=section(v),b=section(V);
    for(let j=0;j<6;j++)quad(a[j],a[(j+1)%6],b[(j+1)%6],b[j],j===2?0xb8ad9d:0xe3dfd2);
    for(let k of [-1,1])arch(k*2.47,v,cable(v)+.52,k*2.47,V,cable(V)+.52,.109,0x686858);
   }
   for(let v of [65,176,258,341]){
    let h=cable(v),u=v===65?12.9:8;
    sc(u,v,2.15,2.81,.31,h+1.4,0xc3bfb5);
    sc((u-1.6)*.5,v,u+3.57,2.96,h+1.26,1.98,0xe0ddd1);
    sc(u,v,3.3,4.1,.32,.98,0xb1a99a);
    sc(u,v,2.54,3.54,1.26,.45,cream);
   }
   for(let [v,k] of [[84,1],[52,-1],[136,-1],[227,-1],[262,1],[329,-1]]){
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
  for(let [u,v,s,l] of [[-1.68,118.7,1.05,0],[-.69,118.4,.99,1],[-2.31,88,1.08,0],[-2.91,88.5,.98,0],[2.6,57,1.02,0],[1.87,56.3,.98,2],[5.46,78,.98,0],[6.35,78.51,1.01,0]])pedestrian(...pc(u,v,.44),s,l);
  people(...xc(-33,36),...xc(32,36),18,.42,4);
  for(let i=0;i<110;i++){
   let a=1.52+rnd()*1.43,r=78+rnd()*65,x=r*cos(a),y=r*sin(a);
   if(Math.abs(x-12)>8&&Math.abs(y-48)>11)tree(x,y,.72+rnd()*.79)
  }

  // Tailored seated figures for the lounge chairs and café, in chair-local coordinates.
  function seated(q,variant=0){
   const skin=[0x935e40,0x78462e,0xc79269,0xd7a17c][variant%4],shirt=[0x23304a,0x354e6b,0x182239,0x404958][variant%4];
   const hair=[0x251c19,0x1a1919,0x443024,0x483128][variant%4],pants=variant%2?0x947651:0x2c3644;
   const point=(u,v,h)=>q(u,v,h);
   const limb=(a,b,r,c,n=6)=>azBeam(point(...a),point(...b),r,c,n);
   function loft(levels,c,n=10){
    let last;
    for(let [z,rx,ry,y,x=0] of levels){
     const ring=Array.from({length:n},(_,i)=>point(x+rx*cos(i*tau/n),y+ry*sin(i*tau/n),z));
     if(last)connect(last,ring,c);
     last=ring;
    }
   }
   withFinish(9,()=>{
    for(let k of [-1,1]){
     let t=k*(variant%2?.097:.136);
     limb([t,.12,.54],[t,.45,.536],.099,pants,7);
     limb([t,.461,.57],[t+.026,.52,.133],.089,pants,7);
     limb([t+.028,.43,.09],[t+.031,.664,.069],.082,0x201e1d,6);
     limb([t+.028,.433,.041],[t+.031,.682,.033],.05,0x352c25,6);
     limb([.167*k,.105,1.035],[.244*k,.247,.795],.079,shirt);
     limb([.232*k,.249,.811],[.179*k,.491,.835],.056,shirt);
     limb([.174*k,.48,.846],[.102*k,.548,.854],.039,skin);
    }
    loft([[.46,.164,.128,.092],[.621,.169,.115,.046],[.778,.152,.111,.069],[.961,.197,.136,.102],[1.068,.202,.121,.121],[1.124,.096,.084,.121],[1.132,.068,.074,.119]],shirt,12);
    loft([[1.044,.114,.10,.127],[1.119,.084,.07,.128],[1.143,.069,.068,.14]],0x15202b,9);
    loft([[1.115,.055,.067,.136],[1.189,.054,.065,.16],[1.201,.072,.086,.193],[1.235,.082,.098,.185],[1.283,.084,.109,.178],[1.335,.081,.102,.171],[1.376,.06,.076,.172],[1.387,.026,.051,.173]],skin,12);
    loft([[1.198,.056,.049,.095],[1.261,.087,.086,.122],[1.324,.091,.109,.162],[1.362,.083,.105,.165],[1.393,.066,.084,.164],[1.41,.038,.052,.161],[1.418,.003,.006,.161]],hair,12);
    for(let k of [-1,1]){
     limb([.085*k,.166,1.229],[.093*k,.163,1.263],.014,skin);
     limb([.019*k,.276,1.264],[.054*k,.255,1.272],.005,0x493b33);
    }
    tri(point(-.016,.277,1.248),point(.016,.277,1.248),point(.001,.305,1.243),skin);
    if(variant%2)loft([[1.19,.025,.022,.038],[1.222,.052,.044,.039],[1.262,.053,.054,.036],[1.3,.013,.018,.052]],hair,8);
   })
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
    if(k<0)seated((X,Y,H)=>p(u-X,v-Y,H+.226),2);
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
   for(let [u,v] of [[4.98,-10.69],[-8,-13.7],[-7.05,-13.5],[-5.47,-14.3],[2.5,-14.88],[1.67,-14.8],[-1.89,-16],[-2.7,-16],[9,-15]])pedestrian(...p(u,v,.017),1.03,0);
   people(...xy(-15,-15.16),...xy(15,-15.15),7,z+0.018,2.8)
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
   // Distant groups on the arcaded balcony and the lower path.
   for(let [u,v,z] of [[-6,38,1.34],[-5,38.69,1.34],[8,38,.47],[9,38.4,.47],[22,48,.47],[23,48.3,.47],[-21,24,.47],[-19,24,.47],[7,24,.46],[8,24,.46]])pedestrian(...p(u,v,z),1.05,0);
   for(let i=0;i<13;i++)pedestrian(...ovalPt(.38+i*.19,7.3,.975),.94,i%3);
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
     if(j===1||parasol&&j===0)seated(Q,(u<0?2:0)+j);
    }
   }
   for(let [u,v,z,b] of [[2.2,28.8,1.24,1],[-8,21.9,2.12,1],[.15,21.8,2.12,0],[-16,14.33,3,1],[4.71,14.44,3,0],[-9,14.44,3,0]])cafe(u,v,z,b);
   people(...xy(-17,7),...xy(8,7),12,pad,2.7);
   for(let [u,v,z] of [[7.81,22.1,2.12],[8.9,21.8,2.12],[6.8,14.6,3.01],[-6.19,27.91,1.24],[-7.16,27.61,1.24],[-9.09,15,3],[-12.41,19,2.12]])pedestrian(...p(u,v,z),1.07,0);
   for(let [u,v,z] of [[-14.7,27.62,1.24],[-10.98,33.21,.58],[-7.38,34,.58],[15.2,29.13,1.24],[-21,14,3]]){
    box(u,v,4.46,1.43,z,.44,stonework);
    for(let i=0;i<24;i++)shrub(...xy(u+4.21*rnd()-2.1,v-.51+1.1*rnd()),z+.44,.91,.43+.46*rnd(),i%3?2:0)
   }
   for(let j=0;j<15;j++)tree(...xy(-25-6*rnd(),9+j*2.41),.72+1.17*rnd());
  }

  for(let k of [-1,1])for(let j=0;j<13;j++)lampPool(...xc(k*(12+4.51*j),10+7.96*sin(j*.19)),4.44,.64);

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
  for(let i=0;i<18;i++)pedestrian(...pt(i*.678,7+8*rnd()),.28,1,i%2);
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
   for(let j=0;j<30;j++)Q.guest(k*(4+rnd()*27),-(rnd()*82+11),.21,j%4===0);
   for(let j=0;j<12;j++)Q.guest(k*(3+rnd()*26),-115+rnd()*9,.3,j%2)
  }
  Q.box(-10,19.1,8.61,13,.31,.53,stoneSkin);
  Q.box(-10,19.1,7.7,12.11,.84,.31,0xbeb1a3);
  for(let j=0;j<3;j++)Q.banner(-11.8+j*1.65,23-j*4.73,11.96,['US','CO','NASA'][j],3.17,1.15);
  Q.box(3.4,7.8,6,.81,.24,.51,0xd2bda2);
  for(let [u,v,pose] of [[-3.39,38.9,0],[-2.49,39.23,2],[-1.72,38.2,3],[3.12,37.7,9],[2.4,10.3,5],[1.4,10.5,2]])Q.guest(u,v,0.32,pose);
  // Glazed welcome booth with a stone base and a separate cycling path.
  const ga=Math.atan2(-348,-533),G=atelier(430,-429,ga);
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
  G.guest(-2.16,4,.38);
  for(let k of [-1,1]){
   G.guest(12.65+k*.43,21.74+k*.37,.301,k===1?8:0);
   G.guest(13+k*.51,7+k*.48,.33)
  }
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
  for(let [u,v,pose] of [[4,14,1],[4.91,13.5,3],[-3.64,-1,16],[7.48,6.28,16],[-0.58,5.2,23]])D.guest(u,v,0.43,pose);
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
   for(let j=0;j<6;j++)D.box(4.24,15+j*2.19,3.07,.026,.44,.015,0x948877);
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
   [-76,56,96,54,26,-.47,.35,-1,true],[-329,103,78,45,19,-.32,.38,-1],
   [-255,171,85,38,19,.13,.28,1],[-437,283,123,54,22,-.06,.36,-1],[-333,293,129,58,20,-1.22,.15,1],
   [-443,344,111,43,21,.14,.38,-1],[-261,320,77,57,16,.03,.35,1,true],[-61,288,55,27,13,.22,.26,-1],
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
   people(x-16,y+44,x+14,y+44,13,.383,7.33);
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
   people(x-11,y+29.4,x+11,y+30,13,.41,4.4)
  }

  pod(-62,244,36,26,18,-.39,0xd3ac90);
  pod(67,312,78,54,41,.47,0xd3a28a);
  pod(367,177,67,46,34,.7,0xd8b598);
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
  // The two staggered residence rows point at the tower.
  for(let i=0;i<9;i++){
   let x=-482+i*16.3;
   block(x,-168+i*13,65,15,3,-.85,pearl,0xe3e3dc);
   block(x,176+i*8,48,14,3,-.83,pearl,0xe3e3dc)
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
  for(let a of [-2.17,-.13,.99]){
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


  // Leave the roadway and foreground plaza unobstructed.
  for(let i=trees.length-1;i>=0;i--){
    let [x,y]=trees[i];
    if((Math.abs(x+163)<38&&y>178)||(Math.abs(x+163)<105&&y>343))trees.splice(i,1)
  }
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
    for(let n=0;n<49;n++){
     let u=k*(13.55+rnd()*3.55),v=31+104*rnd();
     if(k===1&&v>52&&v<81)continue;
     pedestrian(ax+u,416-v,.376,.92+rnd()*.134,n)
    }
   }
   for(let [u,v,spin,paint] of [[-7,29,.034,0x909199],[-5,54,0,0x5e5e66],[-7.91,78,0,0xb2aba7],[-4.27,117,0,0x4b5264],[8.3,65,pi,0x313844],[4.4,104,pi,0x817c74],[6.1,130,pi,0xb6b1a6],[15.94,27,pi/2,0xdeded9],[8.15,10,pi/2,0x83909b]])motorcar(ax+u,416-v,.417,spin,paint,u===15.94);
   // A civilian aircraft on climb-out from the neighbouring airport, with
   // swept wings, cockpit glazing and a pair of slim condensation trails.
   const fuselage=(u,v,z)=>P(88+u,415+v+u*.19,99+z+u*.146);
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
    [-260+.233*t-.011*t*t+.000078*t*t*t,108-t];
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
    const end=k?87:106,lane=t=>k?9.13+4.5*sin(.022*t):5.72+2.11*sin(.047*t)+.04*t;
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
       withFinish(11,()=>disk(x,yy,.093,.093,.364,.022,0xe9cfad,0,0xffc060,8));
       lampPool(x,yy,.89,.64)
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
    let clusters=k?[[8.1,-.883,3],[8.23,.03,1],[15.22,1.68,5],[16.24,1,0],[23.67,-1.58,4],[27,-1.02,3],[30.17,.68,2]]:
                   [[5.472,.27,1],[5.35,1.24,6],[13.87,-.58,5],[14.26,.93,2],[14.18,.23,7],[24.23,-1.03,2],[25.15,.03,6]];
    for(const [t,u,person] of clusters){
     const [x,y]=anchor(k,t,u);
     pedestrian(x,y,.35,.94+rnd()*.091,person);
     crowd.at(-1)[3]=person
    }
    for(let j=0;j<25;j++){
     const t=31.88+(end-33)*rnd(),u=rnd()*3.81-1.905;
     pedestrian(...anchor(k,t,u,.352),.9+rnd()*.173,j)
    }
    if(k){
     let t=17.74;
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
    if(r!==1086||j!==2)wingBuilding(cx,cy,r,a,b,34,j%2+3);
    if(r===1086&&j===2)continue;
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
  // The ceremonial roof rises from the side garden and fans over the atrium.
  const hall=(u,v,z)=>axis(-282,102,u,v,-.53,z);
  const L=atelier(-282,102,-.53);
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
   withFinish(14,()=>quad(p,q,base(q),base(p),0x6b7784));
   slab(p[0],p[1],i%6===0?.36:.095,.36,.24,p[2]-.16,i%6===0?0x454139:0x453832,-.53);
   for(let z=4;z<Math.min(p[2],q[2])-.29;z+=4.77){
    let x=z===8.77?.37:.13;
    const line=(a,z)=>[a[0]+.094,a[1]+.149,z];
    quad(line(p,z),line(q,z),line(q,z+x),line(p,z+x),0x453b2e)
   }
   let A=edge(a,1),B=edge(b,1),r=mix(A,hall(4,-41,A[2]),.32,-1),s=mix(B,hall(4,-41,B[2]),.32,-1);
   quad(A,B,s,r,0x957855);
   withFinish(14,()=>quad(r,s,base(s),base(r),0x566c7e));
   slab(r[0],r[1],.28,.24,.2,r[2]-.17,0xc0b092,-.53)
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
    const ring=oval(path[0],path[1],(1.96+3*sin(t*pi))*(1-t**9),4.76*(1-t**4),h,-.53,18);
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
   for(let j=0;j<37;j++)L.guest(k*(.64+rnd()*9),24+rnd()*46,.38,j%3===0)
  }
  // Inscribed limestone at the edge of the parade ground.
  const monument=atelier(...L.xy(-14.5,91),-.53-.24);
  withFinish(15,()=>monument.box(0,0,14,.79,.39,1.63,0xcbbaa3));
  signage('TRUMP LEADERSHIP AND CEREMONIAL CENTER',...monument.p(.37,.484,1.33),11.65,.401,-.77,0x1b1717);
  for(let j=0;j<3;j++)L.banner(15.5+5.5*j,49-j*3,j===1?24.6:20.7,['NV','US','white'][j],4.67,.39);
  for(let [u,v,pose] of [[-0.17,101.72,29],[0.91,101.65,3],[-4.2,78.4,3],[-3.6,77.6,2]])L.guest(u,v,0.348,pose);
  const statue=atelier(...L.xy(-86,-4),-.53);
  for(let j=0;j<4;j++)statue.box(0,0,10-j*1.39,9-j*1.3,.33+j*.79,.82,0xcfba91);
  withFinish(12,()=>{
   for(let k of [-1,1]){
    statue.box(.68*k,0,1.09,1.3,3.5,3.6,0x926533);
    statue.box(k*1.48,0,.54,.73,7.51,2.26,0xad803e)
   }
   connect(oval(...statue.xy(0,0),1.41,.77,6.73,-.53,24),oval(...statue.xy(0,0),1.75,.89,9.77,-.53,24),0xb08a4b);
   disk(...statue.xy(0,0),.64,.71,9.75,1.4,0xb58a51)
  });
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
  // The student walk follows the outer face of the classroom arc.
  const schoolAngle=.39+1.5*.707/3;
  const S=atelier(...polar(927,schoolAngle),schoolAngle-pi/2);
  const researchAngle=.50+2.5*.695/3;
  const R=atelier(...polar(1086,researchAngle),researchAngle-pi/2);
  for(let j=trees.length-1;j>=0;j--){
   const [x,y]=trees[j];
   const [a,b]=axis(0,0,x+282,y-102,.53);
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
  for(let u of [32,7,-24]){
   motorcar(...S.xy(u,26),.3,schoolAngle-pi,u===7?0xb7b7b6:0xebe5d4,true);
   for(let k of [-1,1]){
    S.box(u+k*3.8,21,4,1.8,.27,.56,0xcbbeaa);
    for(let j=0;j<12;j++)S.bush(u+k*3.8+(rnd()-.5)*3.62,21+1.04*rnd()-.52,.54,.83,j%3?0:2);
    S.guest(u+k*3.4,22.7,.31)
   }
  }
  for(let i=0;i<79;i++)S.guest(-48+71*rnd(),i%2?39+rnd()*4:18+5*rnd(),.33,i%2);
  for(let [u,v,pose] of [[40.3,42.65,2],[43.5,42.81,11]])S.guest(u,v,0.307,pose);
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
  for(let j=0;j<31;j++){
   let a=j*tau/31;
   S.guest(SX+9*cos(a),SY+9*sin(a),.65,j%3===1)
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
    tree(...R.xy(u,v),.32+.22*rnd());
    for(let l=0;l<37;l++)R.bush(u+6.2*rnd()-3.1,v+3.3*rnd()-1.6,.59,.94,l%6===0?2:0);
    for(let j=0;j<3;j++)R.guest(u+3*rnd()-1.5,v+4.18,.27,j%2)
   }
   for(let j=0;j<31;j++)R.guest(k*(1+10.5*rnd()),3+28*rnd(),.28,j%2)
  }
  for(let j=0;j<19;j++)R.box(-15,36+j*.66,43,.68,.27,.18+.149*j,0xd0bc9f);
  for(let k of [-1,1]){
   for(let j=0;j<19;j++)R.box(-15+k*21,36+j*.66,.56,.69,.27,.88+.149*j,0xbcab93);
   for(let j=0;j<4;j++)R.guest(-15+k*(5+2.27*rnd()),36+j*2.64,.414+.596*j,j%2)
  }
  R.box(-15,53.06,43,9.75,.27,2.86,0xcdbca3);
  for(let k of [-1,1]){
   tree(...R.xy(-15+22*k,47),1.21);
   for(let j=0;j<11;j++){
    const [x,y,z]=facade(.5+k*(.008+j*.013),1,1.56+rnd());
    pedestrian(x,y,z,.92+.1*rnd(),j%2)
   }
   for(let j=0;j<6;j++){
    const x=-48+k*(22+j*6.1),v=34+2*rnd();
    tree(...R.xy(x,v),.35+.16*rnd());
    R.bed(x,v,4.21,3.18,37,.296)
   }
  }
  for(let j=trees.length-1;j>=0;j--){
   const [x,y]=trees[j];
   const [u,v]=axis(0,0,x+282,y-102,.53);
   if(v<48&&v>-30&&u< -47&&u> -100)trees.splice(j,1)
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
   slab(q[0],q[1],.22,.66,.23,q[2]-.76,0x92734b,-.53)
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
   R.box(-15+15.36*k,48.24,9.83,.88,3.11,.58,0xbeac93);
   R.box(-15+15.36*k,48.24,9.91,.91,3.69,.086,0xe0cdb2);
   R.box(-15+15.36*k,48.71,9.67,.07,3.51,.068,0xf7d185);
   for(let j=0;j<17;j++){
    let x=k*(12.4+j*1.1);
    R.bush(x,29.72+.31*rnd(),.63,.29,j%3)
   }
  }
  for(let i=0;i<17;i++)R.pad(-34.2+i*2.39,53,.035,9.62,3.145,0x9a8976);
  for(let j=0;j<5;j++)R.pad(-15,48.45+j*2.21,42.91,.022,3.146,0x937e69);
  for(let i=0;i<7;i++){
   const u=-9.21+3.24*i;
   R.box(u,4.86,.18,.24,.32,4.78,0x8e633f);
   R.box(u,4.86,.078,.51,5.01,.163,0xf7d185)
  }
  R.box(0,3.46,22.18,3.61,5.12,.17,0xa1794e);
  R.box(0,5.211,22.16,.076,5.041,.093,0xf7d185);
  for(let j=0;j<16;j++)R.guest(-35.1+2.75*j,34.1+rnd()*.66,.307,j%2);
  for(let k of [-1,1]){
   let u=-8+8.71*k;
   R.guest(u,50.01+.41*k,3.138,k===1?16:7);
   R.guest(u+.68,50.01-.29*k,3.139,k===1?19:5)
  }
  // Curved railing at the research terrace and ribbed stair edge.
  for(let j=0;j<18;j++){
   const u=j*.66+36;
   R.box(-15,u+.291,41.18,.051,.451+.149*j,.023,0x837565)
  }
  for(let k of [-1,1]){
   const u=-15+9*k;
   for(let j=0;j<6;j++)withFinish(7,()=>R.box(u,36+j*2.13,.079,.087,.42+j*.476,1.14,0x645444));
   R.beam([u,36,1.56],[u,47.98,4.23],.064,0x8d877c);
   R.beam([u,47.98,4.23],[u,49.84,4.23],.064,0x8d877c);
   R.box(u,49.84,.08,.08,3.12,1.11,0x67584c);
   R.bed(-15+15*k,52,7.94,5.13,63,3.14);
   R.bollard(u+1.74*k,51.62,3.14);
   R.seat(-15+15*k,48.48,3.13,5.4);
   for(let j=0;j<58;j++){
    const u=k*(18+rnd()*37);
    R.bush(u,32+rnd()*2,.63+rnd()*.23,.32,j%3===1?1:0)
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
   link(...at(x,y),...at(u,v),.75,stone,.244)
  };
  const row=(x,y,u,v,n=15,sz=1)=>{
   for(let j=0;j<=n;j++)tree(...at(x+(u-x)*j/n,y+(v-y)*j/n),sz*(.87+rnd()*.31))
  };
  const face=0xeee3d2, roof=0x526f91;
  flat(...at(-37,-3),1080,1220,grass,0,.074);
  flat(...at(0,362),319,327,0x678143,0,.096);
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
   withFinish(14,()=>connect(floor,lower,0x375577));connect(lower,rim,face);
   for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length],c=[X+x+top[0],Y+y+top[1],top[2]];
    withFinish(7,()=>tri(a,b,c,[0x385a81,0x527098,0x6d87a1,0x49617f,0x7195b0,0x3d597c][i%6]));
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
  crystal(0,0,[[-40,-32,26],[40,-32,26],[40,26,18],[0,53,22],[-40,26,18]],[0,-16,34],16);
  link(...at(0,50),...at(0,226),31,walkway,.29);
  for(let k of [-1,1])row(k*21,82,k*21,218,9);
  const TC=atelier(X,Y);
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
   TC.banner(62*k,527,26,k>0?"US":"CO",7)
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

   for(let j=0;j<12;j++){
    const a=tau*j/12;
    tree(...at(94*k+7*cos(a),96+7*sin(a)),.345)
   }
  }
  for(let y=235;y<399;y+=16){
   const w=70+.625*(y-230);
   quad([...at(-w*.5,y),.131],[...at(w*.5,y),.131],[...at(w*.5+2.5,y+8),.131],[...at(-w*.5-2.5,y+8),.131 ],0x71834a,1,false)
  }
  for(let i=0;i<82;i++){
   const x=(rnd()-.5)*18.6,y=59+rnd()*149;
   if(Math.abs(y-118)>16||Math.abs(x-2)>9)pedestrian(...at(x,y),.31,.95+rnd()*.14,i%2)
  }
  for(let j=0;j<4;j++){
   slab(...at(0,526+j),30+j*2,1.1,.19,.62-j*.13,face)
  }
  for(let j=0;j<63;j++)pedestrian(...at(rnd()*132-66,532+rnd()*9),.26,1,j%2);
  for(let j=trees.length-1;j>=0;j--){
   const [x,y]=trees[j];
   if(Math.abs(x-X)<31&&y>Y+527&&y<Y+559)trees.splice(j,1)
  }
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
   for(let i=0;i<3;i++){
    const x=k*(4+i*.73),v=95+2.91*i;
    TC.guest(x,v,.32,i%2)
   }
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
  drive(228,241,228,602,23);drive(228,241,355,241,12);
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
    const roof=[p(0,.54,.36),p(k*.54,.495,x>0?1.18:1.28),p(k*.47,-.49,1.02),p(0,-.48,.81)];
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
      let shade=x>0?(i===3||i===4?0x7393a6:0x597da2):0x496794;
      quad(folded(u,v),folded(m,v),folded(m,l),folded(u,l),shade,.96+.06*cos(i));
      quad(folded(u,v,-2.12),folded(m,v,-2.12),folded(m,l,-2.12),folded(u,l,-2.12),0xb5834e);
      quad(folded(u,v),folded(u,l),folded(u,l,.11),folded(u,v,.11),0x96a6b6)
     }
     let pos=v=>folded(v,.162,-2.12),r=pos(u*.76),s=pos(m*.76);
     withFinish(14,()=>quad(r,s,[s[0],s[1],.15],[r[0],r[1],.15],glazing));
     slab(r[0],r[1],.38,.52,.18,r[2]-.17,0x403936,a);
     let rafter=v=>folded(v,.008,-2.16);
     quad(rafter(u),rafter(m),folded(m,.033,-2.16),folded(u,.033,-2.16),0xf7d185)
    }
    const toe=p(k*.35,.345,0),crown=folded(.94,.026,-2.12);
    // The side fascia returns behind the front glass in a tapered fold.
    if(x>0){
     const root=p(k*.364,.324,.018);
     const wrap=(u,v,off=0)=>{
      const a=folded(1,v,-2.12);
      return [root[0]*(1-u)+a[0]*u+k*(off-1.09*sin(pi*u)),root[1]*(1-u)+a[1]*u,root[2]*(1-u)+a[2]*u]
     };
     const glassCorner=folded(.76,.162,-2.12);
     for(let i=0;i<14;i++){
      const u=i/14,v=(i+1)/14;
      const corner=t=>[glassCorner[0],glassCorner[1],.36+(glassCorner[2]-.36)*t];
      withFinish(12,()=>quad(corner(u),corner(v),wrap(v,.066),wrap(u,.066),0xb57d4b))
     }
     for(let j=0;j<8;j++)for(let m=0;m<16;m++){
      const u=m/16,q=(m+1)/16,v=j*.039,t=(j+1)*.039;
      withFinish(12,()=>quad(wrap(u,v),wrap(q,v),wrap(q,t),wrap(u,t),0xcb975b));
      if(j===0)quad(wrap(u,v),wrap(q,v),wrap(q,v,.28),wrap(u,v,.28),0xffc060);
      if(m%3===2)quad(wrap(u,v,-.071),wrap(u+.006,v,-.071),wrap(u+.006,t,-.071),wrap(u,t,-.071),0x81522f)
     }
     for(let i=0;i<16;i++){
      const a=folded(i*.061,.103,-2.159);
      disk(a[0],a[1],.19,.18,a[2]-.06,.082,0xf7d185,0,white,8);
      let l=folded(i*.061,.155,-2.159),m=folded((i+1)*.061,.155,-2.159);
      quad(l,m,folded((i+1)*.061,.161,-2.159),folded(i*.061,.161,-2.159),0xf7d185)
     }
    }
    withFinish(12,()=>connect(oval(toe[0],toe[1],1.1,1.1,.21,0,10),oval(crown[0],crown[1],.58,.58,crown[2],0,10),0xd7b681));
    for(let edge of [t=>folded(.76,.162+t*.741,-2.12),t=>folded(.76*t,.903,-2.12)]){
     for(let i=0;i<18;i++){
      const r=edge(i/18),s=edge((i+1)/18);
      withFinish(14,()=>quad(r,s,[s[0],s[1],.15],[r[0],r[1],.15],glazing));
      slab(r[0],r[1],.44,.52,.12,r[2]-.09,0xc3c3ae,a)
     }
    }
    for(let i=0;i<12;i++){
     let r=folded(i*.76/12,.162,-2.12),s=folded((i+1)*.76/12,.162,-2.12);
     for(let z=5;z<Math.min(r[2],s[2])-1;z+=9)
      quad([r[0],r[1],z],[s[0],s[1],z],[s[0],s[1]+.26,z+.31],[r[0],r[1]+.26,z+.31],0x564131)
    }
   }
   slab(x,y,w*.81,d*.79,.11,.43,0xc5ab87,a)
  }
  butterfly(8,148,100,64,32,.02);
  butterfly(-179,144,146,86,31,-.16);
  const arrival=atelier(8,148,.02);
  arrival.pad(0,64,142,90,.286,0xd3bda3);
  for(let k of [-1,1]){
   slab(8+k*74,209,5,37,.15,2.1,0x637133);
   block(8+k*103,218,38,19,1,0,stucco,sky);
   for(let j=0;j<4;j++){
    const u=k*(3.45+j*6.6),v=24.7-Math.abs(u)*.055;
    arrival.doors(u,v,4,.49,4.9);
    arrival.box(u,v+1.16,6.65,1.22,6.06,.28,0x47382c);
    arrival.box(u,v+1.61,6.6,.16,5.82,.26,0xffc060)
   }
   for(let j=0;j<5;j++){
    let u=k*9.6*j,v=24.4-.052*Math.abs(u);
    arrival.box(u,v,.43,.46,.36,11.17+j*4.26,0x835b3a);
    arrival.box(u,v+.265,.085,.07,.48,11.24+j*4.26,0xf7d185)
   }
   for(let j=0;j<6;j++){
    let v=41+j*7.6,u=10+1.28*j;
    arrival.bed(k*(u+13),v,26,7.56,62,.308);

    if(j%2===0)tree(...arrival.xy(k*(u+9+j*2.9),v),.9+.62*rnd())
   }
  }
  for(let j=0;j<5;j++)arrival.box(0,26.2+j*.63,61+j*1.23,.68,.27,.31-.061*j,0xd8c7ae);
  arrival.pad(0,57,17,60,.305,0xdac9b5);
  for(let j=0;j<26;j++)arrival.pad(0,30+j*2.22,17,.021,.318,0x998476);
  for(let j=0;j<7;j++)arrival.pad((j-3)*2.46,57,.03,56,.318,0x98846e);
  for(let j=0;j<14;j++)arrival.guest((rnd()-.5)*35,30+rnd()*11,.32,j%2);
  for(let [u,v] of [[-6,51],[-6.9,51.43],[4.3,46.5]])arrival.guest(u,v,.32);
  parking(-45,319,96,96);parking(63,319,96,96);
  for(let x of [-108,11,125])palms(x,274,x,369,8);
  drive(5,248,5,389,12);drive(5,384,232,384,10);
  // Sandstone paving joints, shaded waiting area and desert planting islands.
  for(let k of [-1,1]){
   for(let j=0;j<7;j++)slab(8+k*62,198+j*3.4,.43,.43,.16,4.23,0x997556);
   slab(8+k*62,209,9,24,4.38,.69,stucco,0,sky);
   for(let j=0;j<12;j++){
    const y=-94+j*13.26;
    flat(8+k*84,y,7,.21,0xb09267,0,.277);
    if(j%3!==0)pedestrian(8+k*88,y,.236,.98,j%2)
   }
  }
  for(let j=0;j<35;j++)pedestrian(8+(rnd()-.5)*69,77+(rnd()-.5)*14,.24,.92+rnd()*.14,j%3===1);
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
  const blue=0x2e508b;
  withFinish(7,()=>{
  disk(349,-85,7,7,.25,12,0x29436c);
  disk(349,-85,37,37,11.75,2.1,blue);
  disk(349,-85,9,9,13.85,2.6,rail);
  disk(349,-85,6.8,6.8,16.45,35,rail);
  for(let j=0;j<7;j++){
   const a=j*tau/7;
   const P=(r,s,z)=>axis(349,-85,r,s,a,z);
   const toe=P(19,0,.26),rim=P(34.74,0,11.97);
   connect(oval(toe[0],toe[1],1.46,1.52,toe[2],a,8),oval(rim[0],rim[1],1.11,1.09,rim[2],a,8),blue);
   const offset=P(9,0,11.9);
   connect(oval(toe[0],toe[1],1.21,1.21,toe[2],a,8),oval(offset[0],offset[1],.91,.91,offset[2],a,8),0x35507d);
   slab(...P(19,0,0).slice(0,2),2,4,.17,12,blue,a);
   slab(...P(6.65,0,0).slice(0,2),.88,1.2,16.45,35,blue,a)
  }
  connect(oval(349,-85,7,7,51.4),oval(349,-85,12,12,53.4),blue);
  disk(349,-85,12,12,53.4,5.4,0xb5b8b3);
  disk(349,-85,12.4,12.4,58.7,.8,blue);
  });
  withFinish(13,()=>connect(oval(349,-85,12,12,59.5),oval(349,-85,15,15,64),0x6c7280));
  withFinish(7,()=>disk(349,-85,15,15,64,1.8,blue));
  slab(349,-85,.36,.36,65.8,5,rail);
  flat(353,89,105,242,0xb7b09d,0,.21);
  flat(334,157,80,26,asphalt,0,.24);
  flat(310,126,24,42,asphalt,.18,.247);
  const terminal=atelier(384,108);
  for(let j=0;j<8;j++)slab(192,-227+j*11,.3,.3,.24,8,white);
  block(606,-675,98,62,2,0,stucco,sky);
  withFinish(14,()=>{
   disk(384,108,33,21,.21,3.87,glazing,0,rail,80);
   disk(384,108,37,25,4.8,13.7,glazing,0,rail,80)
  });
  for(let a=0;a<tau;a+=pi/40){
   withFinish(7,()=>slab(384+37.04*cos(a),108+25.04*sin(a),.28,.21,4.95,13.3,0x283b4c,a));
   if(cos(a)<0)slab(384+33*cos(a),108+21*sin(a),.32,.21,.23,3.8,rail,a)
  }
  for(let z of [4,18.39])disk(384,108,37.55,25.55,z,1.15,stucco,0,rail,80);
  withFinish(7,()=>disk(384,108,37.1,25.1,19.54,2.7,0x183e89,0,sky,80));
  disk(384,108,37.2,25.2,10.6,.28,dark,0,dark,80);
  for(let j=0;j<13;j++){
   const x=303-.11*j,y=149-3.9*j;
   if(j%3===0)terminal.fixture(-56+j*2.54,31,.89);
   for(let i=0;i<10;i++)terminal.bush(x-384+4*rnd()-2,y-108+rnd()*2,.3+.3*rnd(),.24,i%2)
  }
  for(let j=0;j<12;j++)terminal.guest(-40+rnd()*10,-12+rnd()*41,.23,j%2);
  motorcar(346,137,.24,pi*.5,0xe5ded1);
  parking(354,-201,81,95);
  for(let [x,y,u,v] of [[-455,-213,-492,199],[-381,280,-228,353],[266,-274,277,231],[-39,-305,168,-339],[-79,409,140,451]]){
   plant(x,y,u,v,59,69,.44)
  }
  // Arrival paving, shaded seat walls and the curbside desert garden.
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    let u=10+1.28*j,v=41+j*7.6;
    arrival.box(k*u,v,.31,7.6,.29,.16,0xb49a78);
    arrival.box(k*u,v,.11,7.6,.45,.035,0xdfcfa9);
    for(let i=0;i<6;i++)arrival.stone(k*(u+1.14+i*2.2),v+rnd()*5-2,.35,.38+.74*rnd());
    for(let i=0;i<13;i++)arrival.bush(k*(u+.46+rnd()*3),v+rnd()*7-3,.39+.46*rnd(),.39,i%3===1?1:0);
    if(j%2===0)arrival.seat(k*(u-2.28),v+1.9,.32,2.79)
   }
   for(let j=0;j<6;j++)arrival.bollard(k*7.63,37+8.26*j,.31);
   for(let j=0;j<3;j++)arrival.pad(k*7.96,49+.14*j,1.42,.057,.314,0x594438);
   for(let j=0;j<3;j++)arrival.guest(k*(5.62+j*.62),55+rnd()*6,.315,j%2);
   const A=(u,v,z)=>axis(8,148,k*u,v,.02,z);
   // The folded fascia thickens as the two roof tips meet.
   const trim=(t,d)=>A(t*54,34.62-t*2.88,11.52+t*26.24-d*(4.32-2.17*t));
   for(let i=0;i<38;i++){
    const u=i/38,v=(i+1)/38;
    withFinish(7,()=>quad(trim(u,0),trim(v,0),trim(v,1),trim(u,1),0xe4d9c5));
    const edge=(t,d)=>A(54*t,34.6-t*2.88-d*.91,11.52+t*26.24-(4.32-2.17*t)+d*.22);
    quad(edge(u,0),edge(v,0),edge(v,1),edge(u,1),0x956c3a);
    quad(edge(u,.72),edge(v,.72),edge(v,.84),edge(u,.84),0xffc060)
   }
   for(let j=0;j<6;j++){
    const u=31.1+j*1.28,h=24.19+j*.46;
    arrival.box(k*u,23.1-u*.047,.14,.64,.32,h,0x634539);
    arrival.box(k*u,23.49-u*.047,.043,.04,.57,h-.34,0xcca06d)
   }
  }
  // A staggered entry median leads to the airside terminal.
  const island=atelier(310,152,.18);
  island.box(0,-9,2.42,44,.24,.15,0xb5a186,0x927449);
  for(let k of [-1,1])island.box(k*1.23,-9,.23,44,.24,.24,0xc5af87);
  for(let i=0;i<78;i++)island.bush(.86*(rnd()*2-1),12.64-i*.54,.27+.38*rnd(),.39,i%3);
  for(let j=0;j<10;j++){
   island.stone(.4,10.2-j*4.38,.39,.55+rnd()*.21);
   island.pad(3.24,10-j*4.4,.074,1.9,.311,0xf7e1b7)
  }
  for(let j=0;j<6;j++)island.pad(11+j*1.01,-4,.37,5.96,.316,0xd4c7b2);
  for(let a=2.21;a<3.8;a+=.21){
   const [u,v]=[34.2*cos(a),22.03*sin(a)];
   const d=atelier(384+u,108+v,a-pi/2);
   d.doors(0,0,3,.23,2.69);
   d.box(0,1.3,5.72,2.21,3.55,.16,0xc1b8a7)
  }
  motorcar(344,127,.22,.21,0xa19a87,true);
  for(let t=0;t<tau;t+=pi/9){
   const p=(r,z)=>axis(349,-85,r,0,t,z);
   connect(oval(...p(12,59.5).slice(0,2),.15,.15,59.5,0,6),oval(...p(15,64).slice(0,2),.16,.16,64,0,6),0xe3ebf3)
  }
  for(let j=0;j<4;j++)arc(349,-85,6.87,.17,17+j*8,.16,0x6b7277);
  // Curbside details, metal fins, the sky deck and glazed top floor.
  for(let r of [12.16,12.39])arc(349,-85,r,.33,57.89,.65,blue);
  withFinish(14,()=>disk(349,-85,12.13,12.13,54.08,3.58,0x25425b));
  for(let i=0;i<22;i++){
   const t=tau*i/22;
   slab(349+12.16*cos(t),-85+12.16*sin(t),.2,.19,54.05,3.7,0x4e617b,t);
   slab(349+36.41*cos(t),-85+36.41*sin(t),.69,.29,13.64,1.12,rail,t)
  }
  arc(349,-85,36.37,.22,14.72,.13,rail);
  arc(349,-85,36.72,.32,11.68,.15,0xf7d185);
  for(let i=0;i<21;i++){
   const a=1.78+i*.088;
   const [u,v]=[41.38*cos(a),30.2*sin(a)],K=atelier(...terminal.xy(u,v),a-pi/2);
   K.box(0,-.21,3.29,.26,.206,.136,0xa89279);
   if(i%2===0){
    K.bollard(0,-1.14,.213);
    lampPool(...K.xy(0,-1.14),1.71,.29)
   }
   if(i%4===0)K.seat(0,-2.21,.214,2.13)
  }
  for(let j=0;j<8;j++){
   let v=77+j*6.34;
   island.bed(.04,53-v,2.81,6.26,36,.249);
   island.bush(.06,53-v,.84,.31,j%3);
   if(j%3===0)island.fixture(.17,53.6-v,3.77,.29)
  }
  for(let j=0;j<9;j++){
   const u=336+j*5.58;
   flat(u,145,.033,17,0x746a5b,0,.223);
   if(j%3===2)terminal.fixture(u-384,34,4.44,.24)
  }
  for(let i=0;i<13;i++)flat(347,148+i*2.28,72,.029,0x5f5a54,0,.274);
  for(let u of [-26,26])for(let i=0;i<5;i++){
   const v=44.4+i*7.22;
   arrival.bush(u,v,.74,.32,i%3);
   arrival.bush(.96*u,v,.49,.32,(i+1)%3);
   lampPool(...arrival.xy(u*.31,v),3.6,.47)
  }
  for(let k of [-1,1]){
   for(let j=0;j<29;j++){
    const u=280+k*(18+rnd()*4),v=-197+j*14.1;
    terminal.bush(u-384,v-108,.94,.236,j%3);
    if(j%3===0)tree(u,v,.38+rnd()*.31)
   }
   let X=k<0?-325:371;
   for(let j=0;j<251;j++){
    const t=tau*rnd(),r=Math.sqrt(rnd());
    let x=X-21+86*r*cos(t),v=508+112*r*sin(t);
    disk(x,v,3+rnd()*4.3,2+rnd()*3.8,.081+rnd()*.019,0,0xae855f,rnd()*4,0xad885e,8);
    if(j%4===1)tree(x,v,.22+.21*rnd());
    else shrub(x,v,.115,1.4,.74,j%3)
   }
  }
  for(let j=0;j<17;j++){
   const x=303+j*9,y=48+8*sin(j*.41);
   terminal.stone(x-384,y-108,.225,.71+.42*rnd());
   for(let i=0;i<5;i++)terminal.bush(x-384+i*1.81,y-108+rnd()*6-3,.53,.23,i%3)
  }
  for(let j=0;j<5;j++)terminal.guest(-39-j*.67,23+rnd()*4,.254,j%2);
  for(let j=0;j<13;j++){
   const f=t=>[-706+t*110.2,471.94+130.98*Math.sin(t*.249-.64)];
   const [x,y]=f(j),[u,v]=f(j+1);
   if(j>=10)break;
   drive(x,y,u,v,17.4);
   for(let i=0;i<14;i++){
    const a=(i+.5)/14,[X,Y]=[x+a*(u-x),y+a*(v-y)];
    if(Math.abs(X-228)<19)continue;
    if(i%7===1)motorcar(X,Y+(i%2===0?4:-4),.262,(i%2===0?pi/2:-pi/2)+Math.atan2(v-y,u-x),[0xd6bf98,0x676a84,0xb79e95][i%3]);
    for(let k of [-1,1]){
     const z=Y+k*(14+22*rnd());
     disk(X,z,3.3+3.74*rnd(),2.4+2.78*rnd(),.113,0,0xad8b61,rnd()*pi,0xb58e65,8);
     if(i%3===1)tree(X,z,.23+.15*rnd())
    }
   }
  }
  for(let j=0;j<4;j++){
   const u=j*21+354;
   flat(u,171,16,.18,0xdfc651,0,.271);
   flat(u,176,16,.18,0xdfc651,0,.271)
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
  const courtKit=atelier(x0,y0);
  promenade(0,0,0,243,11,0xb3ae9e,.37);
  withFinish(16,()=>promenade(0,0,0,254,9.4,0x877a70,.38));
  for(let x=-4.5;x<=4.51;x+=.9)promenade(x,3,x,116,.024,0x50473e,.392);
  for(let i=0;i<94;i++)flat(...P(0,4+i*1.19),9.4,.019,0x51483e,0,.396);
  for(let k of [-1,1]){
   for(let i=0;i<11;i++){
    const v=13+i*5.68;
    courtKit.box(k*15,v,18,3.87,.12,.23,0x474332);
    for(let j=0;j<24;j++)courtKit.bush(k*(6.25+j*.748),v,.78,.26,3);
    for(let j=0;j<16;j++)courtKit.bush(k*(6.76+j*1.08),v-1.21,.49,.32,j%3?0:2);
    courtKit.fixture(k*5.37,v,1.08,.38)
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
   block(...P(k*59,-10),57,21,3,k*.04,0xe4d8bd,0x9da49d);
   for(let j=0;j<9;j++){
    const u=k*(29+j*5),v=12+j*.17;
    tree(...P(u,v),.72+.55*rnd());
    disk(...P(u,v+2),.21,.21,.16,.28,0xf7d185)
   }
   for(let j=0;j<8;j++)tree(...P(k*(10+.48*j),-11-j*6),.71+.46*rnd())
  }
  disk(...P(0,0),43,14,.33,0,tile);
  withFinish(16,()=>disk(...P(0,0),39,12,.349,0,0x968880));
  for(let k of [-1,1]){
   arc(...P(19.5*k,0),13,.24,.41,0,0xffc060,0,pi);
   for(let j=0;j<16;j++)courtKit.guest(k*(1.22+2.8*rnd()),-21+65*rnd(),.397,j%3===0);
   for(let j=0;j<7;j++)courtKit.guest(k*(5+j*1.86),7+2*rnd(),.37,j%3===0);
   for(let j=0;j<9;j++)courtKit.guest(k*(1.5+2*rnd()),83+rnd()*105,.4,j%2)
  }
  for(let [u,v,pose] of [[-1.84,63,16],[-1.01,62.7,7],[0.96,62.3,30],[1.4,51,3],[-1.15,47,0]])courtKit.guest(u,v,0.373,pose);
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
    const u=k*(22.85+j*3.71);
    tree(...P(u,5.8+1.42*sin(j)),.56+.53*rnd());
    disk(...P(u,8.47),.21,.21,.29,.21,0xf7d185)
   }
  }
  disk(...P(0,0),1.6,1.6,9.97,.43,0xaacfea);
  disk(...P(0,0),.387,.387,10.4,148,0x93d4fc,0,white,24);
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
   const W=atelier(...P(k*59,-10),k*.04);
   for(let j=-15;j<=15;j++){
    W.box(j*1.85,10.57,.121,.24,.37,13.9,0x4d4942);
    if(j%5===0)W.box(j*1.85,10.74,.28,.38,.4,14.3,0x8a806f)
   }
   W.doors(0,10.73,4,.37,3.29);
   W.box(0,10.62,56,.42,13.88,.16,0xd9d6bf);
   W.box(0,10.73,56,.13,13.64,.093,0xf7d185)
  }

  // The early aerial sketch shows a long reflecting pool in front of a vaulted hall.
  const H=(u,v,z)=>at(-95+u,-263+v,z);
  flat(...P(-95,-260),258,167,ash,0,.172);
  const soffit=(u,v)=>{
   const x=Math.abs(u),y=Math.abs(v);
   const ridge=Math.max(0,1-x/.31);
   const front=6.71+9.74*(1-x)**1.38+24.68*ridge;
   const vault=9.39+29.13*(1-x**1.49)**.81+5.45*ridge;
   const blend=Math.min(1,Math.max(0,(1-v)*3.4))**.71;
   let z=front+(vault-front)*blend-7.7*Math.max(0,-v)**2*(1-x*x);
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
   for(let j=0;j<13;j++){
    const u=k*(2+j*1.81);
    entry.guest(u,87.3+3*sin(j*1.41),.284,j%2);
    entry.guest(u,92.7+1.96*cos(j*4.12),.258,(j+1)%2)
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
  for(let j=0;j<97;j++){
   const x=-197+210*rnd(),y=j%2?-174:-89;
   if(y===-89&&Math.abs(x+95)<14)continue;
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
  promenade(0,340,0,501,10,road);
  for(let i=0;i<13;i++)promenade(0,373+10*i,0,378+10*i,.154,0xd5bd79,.291);
  promenade(-269,474,97,510,14,road,.211);
  promenade(-269,474,97,510,.13,0xe2c885,.259);
  for(let i=0;i<15;i++)tree(...P(-249+17*i,444+1.69*i),.9+.31*rnd());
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
   for(let j=0;j<10;j++){
    const u=k*(28+j*10.31),v=281;
    tree(...P(u,v),.8+rnd()*.58)
   }
   for(let i=0;i<17;i++){
    const v=141+i*13.4;
    tree(...P(k*(23.2+rnd()*5),v),.61+.73*rnd());
    courtKit.fixture(k*15.8,v,3.71,.3)
   }
   for(let n=0;n<22;n++){
    let u=k*(16+n*6),v=377+rnd()*8;
    tree(...P(u,v),1.1+.68*rnd())
   }
  }
  // A ball field and shaded spectator seating at the southwest corner.
  const ball=atelier(...P(-278,299));
  ball.pad(0,0,124,163,.108,0x6d8649);
  disk(...P(-278,299),56,59,.173,0,0x5b8044,0,0x5b8044,76);
  const base=(t,r,z)=>ball.p(-34+r*cos(t),36+r*sin(t),z);
  for(let i=0;i<54;i++){
   const t=-i*pi/108,q=-(i+1)*pi/108;
   tri(base(0,0,.21),base(t,44,.21),base(q,44,.21),0xac805e);
   quad(base(t,88,.21),base(q,88,.21),base(q,92,.21),base(t,92,.21),0xab8967);
   quad(base(t,92,.21),base(q,92,.21),base(q,92,2.04),base(t,92,2.04),0x426754)
  }
  ball.pad(-21,23,21,21,.235,0x678553);
  for(let k of [-1,1])for(let h of [-1,1])ball.pad(-21+12.8*k,23+12.8*h,.75,.75,.26,white);
  disk(...P(-299,322),2.96,2.96,.264,.073,0xbc926b);
  for(let n=0;n<6;n++){
   ball.box(-45-n,12,1.03,32,.23,.49+n*.47,rail);
   ball.box(-12,45+n,32,1.03,.23,.49+n*.47,rail)
  }
  for(let [x,y] of [[-55,-16],[-51,38],[12,56],[52,49]]){
   ball.box(x,y,.36,.37,.15,14.78,rail);
   ball.box(x,y,3.61,.69,14.92,1.08,0xe3dede)
  }
  promenade(-347,382,-204,370,8,road);
  promenade(-338,382,-338,228,9,road);
  promenade(-275,224,-211,222,7,ash);
  treesAlong(-331,368,-218,368,12,1.18);
  treesAlong(-322,217,-237,217,8,1.07);
  treesAlong(-327,230,-326,263,4,.98);
  for(let k of [-1,1]){
   for(let n=0;n<14;n++){
    const u=k*(18+n*9.17);
    courtKit.fixture(u,281,4.47,.23);
    tree(...P(u,298),.66+.26*rnd())
   }
   for(let j=0;j<16;j++){
    const u=k*(10.68+7*j);
    tree(...P(u,102+4.86*sin(j*1.29)),.91+.42*rnd());
    courtKit.fixture(u,111.88,4.54,.25)
   }
   treesAlong(181*k,93,181*k,-80,23,1.12);
   treesAlong(12*k,-48,67*k,-59,14,1.29);
   treesAlong(17*k,-29,67*k,-34,9,1.24);
   treesAlong(164*k,60,165*k,-70,16,.87);
   for(let j=0;j<15;j++){
    const x=k*(181+24*rnd()),y=-42+rnd()*189;
    tree(...P(x,y),1.12+.71*rnd())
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
   withFinish(color===0xf7d185?11:9,()=>signage(text,x,y,z+height*.5,width,height,0,color))
  }
  function azFlag(x,y,h,mode=0){
   slab(x,y,.38,.38,0,h,0xbac5c8);dome(x,y,.38,.38,.35,0xc5924c,0,h);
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
   azWalk([[k*9,340],[k*9,147],[k*15,125],[k*43,110],[k*109,113],[k*200,115],[k*250,100],[k*262,51],[k*267,-206],[k*231,-234],[0,-234]],13,road,.28);
   azWalk([[k*23,340],[k*23,167],[k*33,128],[k*53,92],[k*53,-110]],5.5,beige,.29);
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
  // Stone piers, a weathered steel gate canopy, and two flag standards.
  for(let k of [-1,1]){
   withFinish(12,()=>slab(40*k,165,43,4.5,.3,10.6,cedar));
   withFinish(12,()=>{for(let j=0;j<9;j++)slab(k*(20.8+j*4.6),167.5,4.5,.51,.36,10,0x8e573b)});

   for(let i=0;i<15;i++){
    let u=i%2?1.3:2.47;
    slab(18*k,165,4,7.81,.27+i*.75,.71,0x90745b);
    slab(18*k-2.1+u/2,169,u,.38,.27+i*.75,.69,i%3?rock:beige);
    slab(18*k-2.05+u+(4.15-u)*.5,169,4.15-u,.38,.27+i*.75,.69,i%2?0xc19771:0x937558)
   }
   withFinish(12,()=>slab(k*.99,165,1.55,7,.3,11.8,wood));
   if(k===1)withFinish(12,()=>slab(0,165,45,6,11,1.17,cedar,0,copper));
   slab(k*12,165,20,8,11.9,.38,copper)
  }
  for(let j=0;j<4;j++)slab(0,163+j*1.6,44,.39,10.7,.33,0xe5a75a);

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
  azFlag(54,163,36);azFlag(54,163,30.5,1);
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
    if(k!==1||x<25.9||x>52.1)slab(x,167.91,.105,.16,.28,10.52,0x623826);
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
  flat(0,251,116,165,0x9d8265,0,.096);
  flat(0,270,5,131,road,0,.29);
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    flat(k*14.95,254+j*6,.17,4.2,0xe6e1dc,0,.355);
    flat(k*8.99,254+9*j,.14,4,0xe8e4db,0,.36);
   }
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
    let y=169+rnd()*32;
    shrub(k*(.35+rnd()*1.36),y,.33,1.72,.48+.95*rnd(),j%2);
    shrub(k*(27.4+33*rnd()),171+7*rnd(),.25,2,1.25,j%2);
   }
   for(let j=0;j<16;j++){
    let y=175+j*7.6;
    slab(k*15.6,y,.42,7.6,.2,.29,0xd4c4aa);
    slab(k*20.4,y,.27,7.6,.2,.26,0xc8b499);
   }
   for(let j=0;j<8;j++){
    let x=k*(21.8+j*5.27);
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

  // Open a clear approach to the Moon Yard façade.
  for(let i=trees.length-1;i>=0;i--){
   let [x,y]=trees[i];
   if(y>=68&&y<150&&x>102&&x<186)trees.splice(i,1)
  }
  withFinish(3,()=>flat(146,104,14,62,0xc4aba1,0,.436));
  withFinish(7,()=>slab(146,78,23,10,5.68,.63,0x765046));
  for(let k of [-1,1]){
   slab(146+10*k,81,.34,.34,.39,5.61,0x434249);
   for(let j=0;j<18;j++){
    shrub(146+k*(9.36+1.18*sin(j)),81+j*1.73,.36,2.34,1.27,j%4);
    if(!(j%4))tree(146+k*16,83+j*1.86,.77)
   }
   for(let j=0;j<7;j++)pedestrian(146+k*(1.8+1.1*sin(j)),83+j*3.2+k*1.6,.442)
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
   pedestrian(k*20.4,-68,.4,.98,0);
   pedestrian(k*21.41,-67.8,.4,1.04,1)
  }
  for(let [x,y] of [[18,-45],[17.2,-44.78],[-8,-54],[-8.75,-54.33],[-14.2,-50.81],[-15.2,-51.4]])pedestrian(x,y,.28,1.04,0);

  // Footlights, thresholds and the shadow from the observation deck.
  for(let k of [-1,1]){
   for(let i=0;i<8;i++)lampPool(k*(21.8+i*5.27),169.7,3.8,.77);
   for(let i=0;i<10;i++)lampPool(k*20,180+i*8,1.69,.49);
   lampPool(k*17.9,168,4.27,.68);
   lampPool(k*10,164.83,5.08,.43);
   lampPool(k*11,-96.45,6.49,.65)
  }
  for(let j=0;j<16;j++)marks.push([175.43,18.3+j*3.52,3.72,4.31,.57]);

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
   for(let y of [6,47,87,109]){
    let x=k*33;
    // Unbroken streams near each nozzle give way to a fan of glistening droplets.
    for(let j=0;j<28;j++){
     const a=tau*j/28,r=.47+.44*Math.sin(j*7.3)+.18*(j%4),h=4.18+.78*cos(j*1.22)+.25*cos(j*6.29);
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
   for(let i=0;i<2;i++)azFlag(k*(12.1+i*7.35)-3.1,-10.8+i*2.8,20.8-i*2.43,i);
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
   withFinish(15,()=>tri([-3.8,91+k*2.4,11],[3.8,91+k*2.4,11],[0,91,25],0x242325));
   tri([3.8*k,88.6,11],[3.8*k,93.4,11],[0,91,25],bronze);
  }
  slab(0,143,94,4,.36,5.3,0x473e3c,0,cap);
  azLetters('UNITED STATES SPACE ACADEMY',0,145.27,2.79,69,2.12,0xf7d185);
  slab(0,145.13,94,.21,.3,1.68,0xc9b7a3);azLetters('HONOR   INTEGRITY   EXCELLENCE',0,145.31,.69,41,.97,0x1e1c1b);
  for(let k of [-1,1])slab(k*49,143,5,5,.3,6.1,cap);
  for(let k of [-1,1]){
   plant(k*189,-134,k*189,138,95,14,1.42);
   plant(k*10,-182,k*186,-177,72,13,1.18);
   pocketGarden(k*24,149,47,4,112);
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
   azBeam([k*3.8,93.5,11],[0,91.12,25],.118,0xc6a968);
   azBeam([k*10,96.56,.46],[k*7,95.91,11],.27,0xd4ae6e);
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
   people(46*k,90,46*k,-4,20,.34,4.25);
   people(5*k,73,4*k,51,5,.34,3.35);people(5*k,9,4*k,-5,6,.34,3);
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
   plant(k*70,164,k*166,163,39,17,1.12);
  }
  for(let a of [-.68,.57]){
   let p=t=>[1.67*cos(t)*cos(a)-.67*sin(t)*sin(a),93.31,14.2+1.67*cos(t)*sin(a)+.67*sin(t)*cos(a)];
   for(let i=0;i<33;i++)azBeam(p(i*tau/33),p((i+1)*tau/33),.092,0xf7d185)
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
   for(let y of [6,47,87,109]){
    const x=33*k;
    for(let r of [.5,.78,1.25,2.21])arc(x,y,r,.064,.819,0,0x80989d);
    for(let j=0;j<19;j++){
     let t=j*tau/19,f=cos(t),g=sin(t),h=4.2+rnd()*1.7,r=.69*rnd();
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
   for(let i=0;i<10;i++){
    let x=k*(.5+i*5);
    slab(x,145.23,4.72,.31,5.53,.19,0xb79e76);
    slab(x,145.38,4.66,.21,5.51,.06,0xf7d185);
   }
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
  flat(0,182,130,38,0xa8a592,0,.18);
  flat(0,220,170,34,0x777a5c,0,.1);

  // Low planting bed, backlit address band and arrival pavement.
  withFinish(15,()=>{
   for(let x=-47;x<47;x+=3.34){
    slab(x+1.68,145.11,3.316,.23,2.14,3.39,0x4a4036);
    slab(x+1.68,145.18,3.306,.176,.23,1.78,0xc9bdad)
   }
  });
  for(let k of [-1,1]){
   for(let j=0;j<51;j++){
    const x=k*(.79+j*.96),y=147.76+.8*cos(j*.21);
    shrub(x,y,.32,1.45,.55+.24*cos(j),j%4===3?2:3);
    shrub(x,149.26,.25,1.01,.39+.16*cos(j*.32),j%2?0:2);
    if(j%5===1){
     slab(x,146.78,.5,.37,.4,.19,0x373030);
     slab(x,146.78,.48,.28,.6,.08,0xf7d185)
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
   const people=(u,v,n=2,z=.27,s=1)=>{
    for(let i=0;i<n;i++)pedestrian(...xy(u+s*((i%3)-.5)*.78+.14*rnd(),v+s*(Math.floor(i/3)*1.07+.53*rnd())),z,.92+.14*rnd())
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
   return {p,xy,box,face,post,pane,wall,doors,eave,lintel,walk,bed,lamp,bench,people,marker,flag}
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
   const {box,walk,xy,people,lamp,bench,bed}=post;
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
    const {box,pane,face,p,eave,bed,people}=f;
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
    people(4.1,13.49);people(-1.21,18.2);people(8,8.45,1,1.42);people(-8.32,8.56,2,5.47);
    for(let k of [-1,1]){
     tree(...f.xy(k*20,16.53),.77+rnd()*.26);
     tree(...f.xy(k*21.6,-36),1.19+rnd()*.34)
    }
    for(let i=0;i<6;i++)people((rnd()-.5)*41,20.5,1);
    if(j%2===1)motorcar(...f.xy(-12,31.18),.268,a+pi*.5,[0,0x773e39,0,0xe3dac5,0,0x657885][j])
   }
   for(let t=-106;t<194;t+=22){
    lamp(t,34.35,.24,true);lamp(t,98.67,.24,true);
    bench(t+7,38.55,.27,1);bench(t-2,92.48,.27,-1);
    people(t-3,35.76,2);people(t+5,94.17,3);
    tree(...xy(t,102.5),1.02);tree(...xy(t,151),1.3)
   }
   for(let t=0;t<44;t++)people(rnd()*282-106,41+48*rnd(),1,.14);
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
   for(let i=0;i<4;i++)place(...xy(142-i*82,247),73,15.4,7.8,a,0xd2b28e,0xa65a37);
   for(let i=0;i<7;i++)place(...xy(149-i*53,307),22,15.4,6,a,0xcda884,0xa65a37);
   place(...xy(144,164),80,12,9.1,a,0xe5c8a2,0xb35c38);
   place(...xy(128,207),42,12,8,a,0xb88761,0xaf5533);
   place(...xy(-227,48),46,31,8,a,0xe1c49a,0xb04d36);
   walk(8,173,396,8);walk(8,269,396,8);walk(8,-37,405,9);
   plant(-167,-69,-176,216,93,35,1.51);plant(216,-197,213,170,72,26,1.26);
   plant(-109,197,169,201,58,20,1.4);plant(24,-223,163,-237,40,25,1.39);
  }else if(id==='monroe'){
   // Fort Monroe. Historic quarters between the creek walk and the northeast corner of the moat.
   const buff=0xdac6a5,timber=0xf3ecdb,brick=0x995841, slate=0x524f4e;
   const coast=[[-360,-110],[-264,-100],[-207,-93],[-147,-94],[-81,-105],[-25,-126],[20,-154],[56,-197],[88,-254],[131,-364]];
   for(let j=1;j<coast.length;j++){
    const [x,y]=coast[j-1],[X,Y]=coast[j];
    withFinish(5,()=>tri([-370,-380,.126],[x,y,.126],[X,Y,.126],0x477e8a));
    const len=Math.hypot(X-x,Y-y);
    slab((x+X)/2,(y+Y)/2,len+.34,1.84,.03,.65,0x928779,Math.atan2(Y-y,X-x),0xc4b9a4);
    for(let i=0;i<len;i+=2.67){
     const [u,v]=axis(x,y,i,-1.31,Math.atan2(Y-y,X-x));
     dome(u,v,1.22+rnd(),.76+.65*rnd(),.69*rnd(),0x766e62,rnd(),.16,6,2)
    }
   }
   campusPath(coast.map(([u,v],i)=>[u+1.19*i,v+(10-.96*i)]),3.2,paver,.24,.46);
   const inlet=[[-320,261],[-213,230],[-145,195],[-96,161],[-69,143],[-52,153],[-31,220],[3,317]];
   campusPath(inlet,33,0x447684,.138,2.3,0xab9e86);
   campusPath([[-329,224],[-219,196],[-157,165],[-97,119],[-38,14],[24,-63],[105,-107],[155,-134],[241,-203]],8.55,road,.28,1.16);
   campusPath([[-188,166],[-101,103],[-46,6],[18,-71],[99,-115],[151,-143],[231,-209]],2.8,paver,.265);
   campusPath([[23,-61],[52,-22],[129,3],[159,12],[164,36],[113,182]],7,road,.258,1.1);
   campusPath([[160,-136],[181,-90],[249,-63],[235,15],[203,118],[192,219]],6.5,road,.261,1.1);
   const cottage=(x,y,w,a,finish)=>{
    const q=mainPost(x,y,a),{p,box,pane,face,walk,eave,xy,people,bed}=q;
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
    people(-3.8,7.37,1,1.41);people(.02,12.87);people(-w*.34,17.36,2)
   };
   const a=pi-.474;
   cottage(43,-50,21.6,a,buff);cottage(70,-64,20.4,a,0xe1d7c5);cottage(97,-78,21,a,brick);
   cottage(126,-93,20.8,a,0xe7d8bb);
   cottage(149,-46,19,.23,buff);
   cottage(177,-36,20,.23,brick);
   const q=mainPost(88,40,pi+.323),{box,post,eave,xy,pane,people,walk,bed}=q;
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
   for(let i=0;i<6;i++)people((rnd()-.5)*42,40.5);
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
    shore.people(s+.3,49);shore.lamp(s-2.5,43,.22,true)
   }
   for(let t of [-67,-52,-41,-36,-26,-9,17,22,34,49,63])tree(...shore.xy(t,55+5*rnd()),1.53*rnd()+.59);
   for(let k of [-1,1]){
    shore.bed(k*19,39.99,12,.61,29,.19,.47,0);shore.bed(k*10,36,4,.6,14,.18,.48,0)
   }
   shore.flag(-28,34,17.8);shore.marker(7.77,27.8,'FORT MONROE',4.8,0x2f493c);
   for(let k of [-1,1]){
    shore.bench(15.6*k,36.19);shore.lamp(19.8*k,36.24,.22,true);
    shore.people(11.7*k,37.83);shore.bed(15*k,34.6,7,1.4,26,.21,.67,0);
    for(let t of [13,41,70])tree(...shore.xy(k*t,13.92),1.28+.23*rnd())
   }
   shore.people(10.73,33.57);shore.people(-9.8,26.54);
   motorcar(...shore.xy(-22.86,23.5),.29,a-pi/2,0x8e999d);
   for(let t of [-31,-61,-80])tree(...shore.xy(t,32),1.35);
   plant(-258,-57,-78,-46,32,44,1.54);plant(-69,15,-189,119,21,28,1.28);
   plant(21,89,150,133,37,29,1.49);plant(97,-202,208,-261,36,48,1.4);
   // Grass-covered slopes beside the historic moat.
   const berm=[[-360,306],[-279,273],[-191,252],[-127,226],[-102,199],[-82,179],[-62,194],[-47,267],[-13,351]];
   campusPath(berm,23.42,0x78894a,.173,1.18);
   for(let j=1;j<berm.length;j++){
    const [x,y]=berm[j-1],[X,Y]=berm[j],a=Math.atan2(Y-y,X-x);
    const L=Math.hypot(X-x,Y-y);
    slab((x+X)/2,(y+Y)/2,L+2.8,10.1,.18,3.24,0xaa967a,a,0x839652);
    for(let k of [-1,1]){
     const point=(u,v,z)=>axis(x,y,u,v*k,a,z);
     withFinish(2,()=>quad(point(-1.74,5,3.43),point(L+1.74,5,3.43),point(L+1.74,11,.19),point(-1.74,11,.19),0x849854))
    }
   }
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
  }else if(id==='sugargrove'){
   // Sugar Grove. Low brick buildings and standing-seam roofs along the riverside drive.
   const brick=0x99553e,metal=0xb2b9b9,trim=0xe4dfd4,drive=0x797978;
   const brook=[[-146,270],[-147,171],[-138,113],[-125,32],[-121,-36],[-96,-107],[-84,-184],[-60,-251],[-46,-319]];
   campusPath(brook,13.7,0x3b727a,.15,3.46,0x88785c);
   for(let i=1;i<brook.length;i++)for(let k of [-1,1]){
    const [x,y]=brook[i-1],[X,Y]=brook[i];
    plant(x+k*22,y,X+k*22,Y,58,24,1.76);
    plant(x+k*11,y,X+k*11,Y,25,5,1.05)
   }
   plant(-170,132,-117,-214,240,42,1.82);
   plant(-114,-141,26,-248,112,68,1.75);
   plant(102,-204,264,-171,123,55,1.45);
   plant(-129,239,188,249,124,51,1.53);
   campusPath([[-11,207],[-8,112],[4,66],[11,27],[39,-37],[62,-109],[74,-183],[37,-260]],7.5,drive,.25,1);
   campusPath([[1,66],[31,51],[85,31],[120,26],[174,2],[232,-26],[290,-31]],6.9,drive,.247,1.46);
   campusPath([[-118,201],[-21,208],[54,183],[155,166],[248,135]],7.3,drive,.25,1.06);
   campusPath([[52,-126],[112,-102],[145,-61],[169,-30],[223,-52],[252,-86]],7.1,drive,.243,1.18);
   campusPath([[10,28],[-31,47],[-75,66],[-69,119],[-27,176],[-14,209]],6.3,drive,.26,.62);
   parking(-43,90,44,59,-.04);parking(189,-67,63,23,-.07);
   const hall=(x,y,w,d,a,f=2,entry=false)=>{
    const q=mainPost(x,y,a),{box,pane,p,face,eave,wall,doors,xy,people,bed,walk}=q;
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
     people(k*7.6,v+2.94,2,.29);people(k*1.34,v+14.77,1,.29);
     for(let t of [12,22,31])tree(...xy(k*t,v+12.2+3*rnd()),.88+.28*rnd())
    }
    walk(0,v+9.81,5.7,17.36,.31);
    walk(0,v+3.57,8.9,4.9,.329);
    walk(0,v+19.78,24,4.62,.293);
    walk(0,v+23.12,70,2.84,.278);walk(0,v+23.5,4.5,6.68,.291);
    walk(0,v+25,4.2,2.34,.283);
    for(let i=0;i<8;i++)walk(0,v+26.1+1.06*i,4.12,.47,.317,0xe4ddd0);
    q.flag(8.24,v+19.88,13.2);
    q.people(.33,v+4.32,2,.33);
    q.people(5.5,v+19.32,2,.3);
    return q
   };
   const base=hall(-6,-26,79,16.2,-1.171,2,true);
   base.marker(-12.37,27.48,'HEDRICK DRIVE',4.7,0x31454a);
   motorcar(...base.xy(19,36.75),.29,-1.171-pi*.5,0x384c60);
   motorcar(...base.xy(-23,40.69),.29,-1.171+pi*.5,0xdfd9ce,true);
   hall(89,-18,64,23,-1.12,2);
   hall(103,7,34,23,.31,1);
   hall(62,-20,56,13,-1.12,1);
   hall(171,-108,42,17,-.012,2);
   hall(206,-107,30,15,.05,2);
   hall(180,-130,38,15,pi*.5-.19,2);
   hall(150,-101,36,13,-.41,2);
   hall(-29,-20,52,13,-1.19,1);
   place(15,171,53,18,6,pi/2,brick,metal);
   place(-102,99,67,17,7,pi*.5+.13,brick,0x626560);
   for(let j=0;j<6;j++){
    const x=64+j*31.2,y=147-7.61*j;
    place(x,y,23.1,13.8,5.51,-.23,j%2?0xca9974:0x94533d,j%3?0xa6a9a7:0x676760);
    for(let k of [-1,1])tree(x+12*k,y+14,1.04);
    link(x,y+5,x+8,y+35,3.81,paver)
   }
   for(let j=0;j<3;j++)place(208-j*34,41+j*16,23,16,6,-.46,brick,metal);
   for(let t=0;t<16;t++)tree(47+t*9,96-3.48*t,.8+.5*rnd());
   plant(-70,-116,-44,-31,41,19,1.71);plant(43,-67,113,-82,18,21,1.37);
   plant(70,51,36,131,19,29,1.14);
   campusPath([[40,8],[53,19],[75,22],[117,20],[160,5]],2.75,paver,.301);
   campusPath([[64,185],[43,118],[36,53],[54,23]],3.06,paver,.263);
   campusPath([[12,96],[54,89],[129,54],[182,14]],2.65,paver,.251);
   campusPath([[44,-11],[59,-56],[101,-43],[137,-16],[191,-30]],2.94,paver,.251);
   campusPath([[153,12],[132,41],[168,82],[216,80],[248,126]],6.12,drive,.259,.58);
   plant(-36,135,-37,187,15,12,1.23);
   plant(12,64,15,120,14,17,1.19);
   plant(124,-45,141,-17,18,11,1.25);
   plant(159,92,214,67,18,16,1.04);
   for(let k of [-1,1])for(let j=0;j<3;j++){
    let u=47+k*(10+j*5.64),v=97-2.01*k*j;
    tree(u,v,.9+.39*rnd())
   }
  }else if(id==='wa'){
   // Former Weyerhaeuser headquarters. Five garden levels step from the lake to the meadow.
   const pale=0xc9c2b2, board=0xb9b3a2,frames=0x494e4b, center=-10;
   const edge=[[-34,50],[-78,50],[-129,49],[-149,45],[-173,35],[-192,32],[-220,39],[-248,55],[-276,67],[-328,92],[-394,127]];
   for(let j=1;j<edge.length;j++){
    const [Y,D]=edge[j],[y,d]=edge[j-1];
    withFinish(5,()=>quad([center-d,y,.13],[center+d,y,.13],[center+D,Y,.13],[center-D,Y,.13],0x376777));
    for(let k of [-1,1]){
     const x=center+k*d,X=center+k*D,len=Math.hypot(X-x,Y-y),a=Math.atan2(Y-y,X-x);
     slab((x+X)*.5,(y+Y)*.5,len+.23,1.14,.085,.26,0x8d9382,a,0xaba18e);
     for(let t=.41;t<len;t+=.83){
      const [U,V]=axis(x,y,t,k*(1.26+1.36*rnd()),a);
      shrub(U,V,.17,1.1+rnd(),.56+.91*rnd(),0)
     }
    }
   }
   const frame=mainPost(center,0),{box,xy,wall,p,walk,post,bed,people}=frame;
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
     if(j>0)for(let i=0;i<6;i++)people((rnd()-.5)*(width[j-1]-8),(v+2.35)*k,1,z+.05)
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
      q.people(r*(1.78+2.7*rnd()),v,2);
      if(i%2===0)q.lamp(r*5.8,v+4.56)
     }
     q.bench(r*4.87,12.8,.32);q.bed(r*6.69,7,1.14,2.1,15,.31,.69);
     q.box(r*5.48,4.45,.87,.26,.38,3.91,board,3);
     q.people(r*3.6,16.54);q.people(r*1.72,6.61)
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
    people(b,-32.81,2,.36);people(b,32.14,2,.36);frame.bench(b,34.65,.35);
    box(b,-34.08,.066,.066,.34,.94,frames,7);
    box(b+4.6,-34.07,9.2,.056,1.19,.07,frames,7)
   }
   for(let j=0;j<3;j++){
    parking(82+j*49,-102,36,136);parking(-96-j*50,102,36,136);
    plant(57+j*49,-39,57+j*49,-175,21,7,1.24);
    plant(-72-j*50,42,-72-j*50,169,21,7,1.31)
   }
   campusPath([[-43,37],[-28,66],[-22,97],[-36,142],[-26,196]],2.88,paver,.28);
   box(0,102,97,133,.167,0,0x829a51,2);
   for(let i=0;i<75;i++){
    const X=-44+86*rnd(),Y=49+rnd()*119;
    if(Math.abs(X+22)>6)bed(X,Y,5,6,7,.18,.43,0)
   }
   for(let i=0;i<21;i++)people(-33+60*rnd(),45+82*rnd(),1,.19);
   plant(-100,-43,-106,-222,247,66,1.93);plant(-206,-35,-218,-212,223,82,2.26);
   plant(-64,-46,-62,-192,46,8,1.33);plant(46,-38,43,-151,28,6,1.38);
   plant(124,74,138,211,193,101,2.16);plant(94,38,153,49,63,29,1.82);plant(68,54,56,211,95,24,1.83);
   plant(218,-41,226,-246,168,43,2.03);plant(41,-207,201,-216,144,35,1.72);
   plant(-138,204,-64,202,64,51,1.74);plant(-187,-30,-123,-19,68,20,1.78);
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
   const {box,xy,wall,post,walk,bed,lamp,p,face,people}=center;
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
    people(k*2.86,14.7,2,.32);people(k*8.62,22.12,2,.32);people(k*12.15,29.17);
    people(k*1.69,28.92,2,.32)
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
    if(Math.abs(j)%2)pedestrian(-8+j*16,65)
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
  }else if(id==='la'){
   // New Orleans. Library Quad, shaded walks and the concrete colonnade of Earl K. Long Library.
   const shell=0xd0c4ac, edge=0xac9c84, warm=0xb39a78, bronze=0x4c483f;
   const lib=mainPost(27,152,pi),{p,xy,box,wall,face,post,walk,bed,lamp,people}=lib;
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
     people(k*(11.3+t*6.31),50.67,2,.31)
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
     lib.bench(k*16.58,t+.38);people(k*18.59,t,2,.283)
    }
    for(let j=0;j<3;j++)cycle(k*(20.5+j*2.19),57.32,.24,[0x30527b,0x855242,0x455d42][j]);
    people(k*2.97,48.1,3,.31);people(k*3.12,61.15);people(k*2.08,78.72)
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
     for(let j=0;j<3;j++)pedestrian(k*(36+25*rnd())+cx,t+.35*rnd(),.26)
    }
    for(let s of [-1,1])link(cx,cy,cx+58*s,cy+(k<0?-60:51),3.41,paver,.242);
    for(let i=0;i<9;i++){
     const b=mainPost(cx+k*31.9,-122+18*i,k*pi/2);
     b.bench(0,0);b.people(1.41,-2.2,2,.23);b.bed(0,.93,3.7,.7,14,.18,.55,0);
     if(i%2===0)b.lamp(-2.17,.2);
     pedestrian(cx+k*(.52+rnd()*1.73),-121+i*18,.27)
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
     b.bench(0,0,.28);b.people(.23,1.67,2,.31)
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
  }else if(id==='innovation'){
   // Oakdale hilltop. Adaptive reuse study of the former six-story academic building,
   // with an illustrative glazed entrance and landscaped drop-off on the south side.
   const brick=0x974d37, brown=0x75402f,trim=0xb39d84,steel=0x495768,navy=0x193955;
   const hall=civicWing(-1,-2,81,70,6,0,brick,trim,0,0x96897a);
   const {box,walk,p,wall,face,post,bed,lamp,bench,people,marker,flag,doors}=mainPost(12,33);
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
     people(k*t,7.61,2,.31);lamp(k*t,11.39);
     tree(12+k*t,47.15,.93+.14*rnd())
    }
    for(let i=0;i<4;i++)cycle(k*(12.94+i*2.34),5.08,.3,i%2?0x797f89:0x933f33);
    for(let t=0;t<5;t++)rock(k*(8.29+.82*rnd()),17.56+2.59*t,.24,.61+.37*rnd());
    walk(k*17.32,7,29.57,7.14,.29);walk(k*24.42,16,3.72,19,.28);
    bed(k*19.89,3.41,10,1.14,24,.26,.81);
    bed(k*17.29,17.61,9,3.84,46,.22,.82);
    people(2.97*k,14.12,2,.32);people(k*4.14,22.82,2,.31);people(k*17.61,24.81,2,.31)
   }
   walk(0,12.3,21.47,7.31,.32);walk(0,25,11.73,18.8,.308);
   walk(0,25.44,58.37,4.36,.294);
   for(let t=0;t<6;t++)walk(0,17.61+t*3.09,11.71,.071,.329,0x96856e);
   for(let k of [-1,1])walk(k*5.53,25.26,.4,18.54,.321,0x987363);
   marker(-15.14,29.66,'OAKDALE',4.3,navy);flag(12.76,20.46,16.31);
   campusPath([[-237,259],[-207,188],[-167,82],[-139,5],[-87,-59],[-3,-107],[123,-128],[204,-42],[246,52]],7.86,road,.258,1.25);
   campusPath([[-165,-7],[-105,43],[-57,73],[8,85],[67,68],[66,-38],[49,-75]],7.88,road,.261,.87);
   campusPath([[-42,77],[-11,69],[12,69],[41,69],[66,65],[105,93],[192,75],[225,43]],7.27,road,.259,.87);
   campusPath([[-54,71],[-9,63],[24,62],[54,57],[59,25]],3.22,paver,.252);
   for(let i=0;i<7;i++)walk(0,32+.99*i,6.1,.39,.34,0xeee5cd);
   motorcar(45,67.14,.28,pi/2,0xe3e2db);motorcar(-26.4,73.44,.287,-pi/2-.14,0x555e67);
   parking(137,-58,118,78,-.441);
   parking(150,44,121,71,-.364);
   parking(12,-66,81,33,-.26);
   plant(81,12,207,-37,23,7,1.04);
   plant(-77,3,-69,35,23,13,1.31);
   plant(-122,-34,-73,-81,31,22,1.18);
   for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const x=-124+48*i-18*j,y=88+j*39+i*17;
    place(x,y,32,17,11.3,.421,0xa95e45,0x6a6560);
    link(x,y+10,x+21,y+21,3.2,paver,.248)
   }
   campusPath([[1,85],[-35,123],[-60,189],[-145,242]],6.61,road,.244,1.12);
   plant(-158,58,-211,179,28,9,1.35);
   plant(-89,62,-175,35,14,15,1.25);
   plant(-58,119,-76,162,21,14,1.23);
   plant(-66,2,-57,-61,18,18,1.49);
   plant(51,27,51,-41,11,7,1.06);
   plant(86,111,182,99,26,12,1.22);
   campusPath([[7,81],[5,87],[9,105],[32,119],[45,149]],3.11,paver,.284);
   campusPath([[-143,62],[-67,99],[-52,104],[-9,105]],2.8,paver,.249);
   campusPath([[-112,10],[-53,28],[-49,40],[-25,58]],3.08,paver,.243);
   campusPath([[41,40],[52,40],[79,25],[97,7]],3.46,paver,.264);
   campusPath([[44,35],[47,12],[47,-36],[49,-76]],2.76,paver,.262);
   plant(-219,19,-112,-129,207,64,1.7);
   plant(-121,-138,104,-204,203,62,1.68);
   plant(139,-154,238,-57,164,58,1.76);
   plant(-64,195,209,144,194,65,1.48);
   plant(209,154,279,9,73,45,1.73);
   for(let k of [-1,1])for(let j=0;j<10;j++)tree(12+k*(14+j*4.45),93.47+8.11*rnd(),1.08+.49*rnd());
  }else if(['langley','moffett','wallops','falcon','auburn','kaysville'].includes(id)){
   // Illustrative designs for supporting research sites, informed by local building types.
   // The first two values are the offset from the reference pin in metres east and south.
   const layouts={"langley":[0,-18,-28,0],"moffett":[-44,-43,-2,37],"wallops":[29,-11,29,-20],"falcon":[51,49,146,-8],"auburn":[0,13,88,0],"kaysville":[-55,-27,-17,-17]};
   const [east,south,front,north]=layouts[id],angle=deg*(front-north);
   const [originX,originY]=axis(0,0,east,south,-north*deg);
   const {p,xy,box,pad,guest,fixture,bush,bed,doors,banner,beam,bollard,seat,cycle,stone:rock}=atelier(originX,originY,angle);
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
   function guests(u,v,U,V,count,z=.34,spread=1.5){
    const t=Math.atan2(V-v,U-u);
    for(let j=0;j<count;j++){
     let f=(j+.21+rnd()*.58)/count,l=(rnd()-.5)*spread,X=u+(U-u)*f-l*sin(t),Y=v+(V-v)*f+l*cos(t);
     guest(X,Y,z,j%3);
     if(rnd()<.33)guest(X+.92*sin(t),Y-.92*cos(t),z,2)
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
   if(id==='langley'){
    // Warm masonry bookends, a roof on deep projecting rafters and external light shelves,
    // based on Langley's Integrated Engineering Services Building.
    const clay=0xac634b,stonework=0xcac4b3,metal=0x68777b;
    pad(0,-12,301,223,.14,0x748453);
    drive(-151,80,152,80,10);drive(-109,-128,-109,75,11);
    park(17,-106,147,32);park(122,-3,42,106);
    car(-56,82,pi*.5,0xdce1e1);car(89,77,-pi*.5,0x44606a);
    building(110,-94,77,44,3,stonework,-.17);
    building(-151,1,48,96,3,0xbeb9b0);
    building(-123,-91,68,39,3,clay);
    building(22,-156,126,32,2,stonework);
    for(let k of [-1,1]){
     grove(k*151,48,k*146,177,44,28,1.44);
     grove(k*176,-159,k*49,-181,54,28,1.57);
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
    guests(-38,17,33,17,16,.36,3.54);
    guests(4.26,13,4.56,31,7,.36);
    guests(-7,55,3.63,35,5,.37);
    guests(-41,38.3,15,39,10,.34);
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
    guests(16.7,61,21.8,62,3,.34,.46);
    guests(-71,16,-58,16,5,.41,1.62);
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
    lane(-96,-106,-90,71,3.69,pale,.27);
    lane(-83,-106,-111,-106,11.6,asphalt,.321);
    lane(108,44,138,44,8.1,asphalt,.273);
    lane(125,36,125,76,9.15,asphalt,.297);
    lane(54,65,54,80,6.67,asphalt,.287);
    lane(-45,65,-45,76,5.55,asphalt,.28);
    for(let j=0;j<12;j++)lampPool(...xy(-55+j*10.48,5.38),4.23,.62);
    for(let j=0;j<18;j++)lampPool(...xy(20.75+8.7*cos(tau*j/18),57+8.7*sin(tau*j/18)),2.18,.43);
    verges(-66,102,118,105,17,1.3);
    verges(-105,-154,84,-165,22,1.36);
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
    guests(-60,29,-17.3,21,13);guests(19,23,51,31,10,.35,1.47);
    guests(-1,59,1,12,11,.36,3.19);
    guests(-14,16,14,15,9,.37,3.46);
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
    for(let [x,y,w,d] of [[297,66,102,54],[222,143,62,35],[305,140,62,74],[145,165,59,29],[43,176,99,36],[179,-74,83,46]]){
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
    grove(64,115,231,277,43,18,.92);
    grove(-124,299,241,287,83,49,1.21);
    grove(250,265,343,416,58,39,1.29);
    grove(185,-125,334,-68,44,21,1.04);
    drive(188,74,304,25,9.16);
    drive(195,220,347,162,9.52);
    polyline([[-80,-41],[-65,-39],[-26,-43],[7,-50],[43,-47],[89,-48]],4.7,pale,.29);
    for(let j=0;j<7;j++)seat(-33+j*6,-47,.31);
    for(let j=0;j<6;j++)bush(11.5+j*2,32.15,.68,.27,2);
    pad(20.2,33.41,15.75,1.7,.29,0xd1c5af);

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
    grove(-127,-131,-143,111,64,16,1.62);grove(145,-147,160,83,37,19,1.13);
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
     if(j%2===1)guest(X+26*cos(t),Y+26*sin(t),.29);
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
    guests(2.8,55,-3,17,9,.38,3.47);
    guests(-47,22,41,22,21,.34,2.1);
    guests(-42,11,-12,11,7,.34);guests(52,43,92,50,7,.34);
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
     verges(k*152,-121,k*168,42,13,1.43);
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
     grove(k*181,-96,k*178,121,38,13,.88);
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
    guests(-56,16,46,16,28,.36,4.1);
    guests(-4.1,53,-4,22,10,.39,4.48);
    guests(29,67,71,67,8,.41);guests(-61,36,-32,28,7,.36);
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
    guest(8.71,34,.4);guest(9.62,33.78,.4,2);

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
    grove(125,-186,272,-196,41,33,1.23);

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
     building(k*107,124,142,63,2,0x8c9b9a,.031);
     grove(k*162,87,k*5,82,29,11,1.06);
     grove(k*201,-171,k*218,49,29,11,1.28);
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
    guests(-34,20,25,20,15,.36,2.41);guests(-5,36,3,12,8,.39,4.8);
    guests(31,18,54,18,5,.34);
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
     verges(k*181,-135,k*181,32,17,1.11);verges(k*169,168,k*6,173,16,1.02);
    }
    verges(-188,-210,213,-215,36,1.24);
    for(let j=0;j<6;j++){
     const x=-135+55*j;
     building(x,-248,48,39,2,0xbbbcb4,0,0xc3bfb7)
    }
    lane(-114,54,54,54,4.2,pale,.27);
    for(let j=0;j<12;j++)pad(-10+j*1.81,40.65,1.69,.19,.31,0xe2c04a);
    for(let j=0;j<15;j++)pad(-118+j*6.7,39.81,5.03,.16,.29,0xdfbf4b);

   }
   if(id==='kaysville'){
    // A teaching garden and butterfly-roofed timber pavilion inspired by the USU
    // Botanical Center's Wetland Discovery Point. The water garden is illustrative.
    const cedar=0x8f5e42,pine=0xb28155,zinc=0x8b9697,leaf=0x61794a;
    pad(32,-3,345,245,.136,0x889651);
    drive(-118,-134,-118,111,9);drive(-118,-93,197,-93,9);
    park(-82,-47,43,69);
    vehicleBay(-72,-11,8);vehicleBay(-71,-83,11,true);
    car(-119,59,0,0x35444f);
    building(-32,-64,69,26,2,0x9c765a);
    building(-79,-132,39,55,2,0xa99776);
    for(let k of [-1,1]){
     grove(k*68,-117,k*140,-145,47,23,1.32);
     grove(-147,k*4,-158,k*111,37,20,1.18);
     grove(k*26,138,k*138,121,37,28,1.22)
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
    polyline([[37,11],[42,-68],[-112,-69]],4.57,pale,.271);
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
    guests(-24,12,26,12,9,.96,4.1);
    guests(-1.44,25,-1.28,43,3,.96,.83);guests(1,70,.2,79,3,.95);
    guests(44,21,108,21,8,.34,3.22);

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
    verges(-48,115,175,111,21,1.19);
    verges(206,-121,215,93,22,1.23);
    grove(-169,-169,127,-182,79,39,1.42);
    grove(129,171,-148,190,73,38,1.72);
    lane(-121,-43,-102,-43,6.28,asphalt,.28);
    lane(-79,-79,-79,-93,7.41,asphalt,.29);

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
     if(i%2===0)tree(x,v,.69+.34*rnd());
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
    for(let j=0;j<5;j++)A.guest((rnd()-.5)*11,d/2+2.11+rnd()*3.38,.19,j%2)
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
     for(let j=0;j<27;j++)V.guest(k*(1.6+7*rnd()),33+35*rnd(),.287,j%2)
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
     J.guest(16.6*cos(a),16.6*sin(a),.26,i%2);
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
     for(let j=0;j<5;j++)V.guest(k*(3+2*rnd()),65+j*2,.26,j%2)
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
       for(let i=0;i<6;i++)A.guest(s*(i-3)*1.68,front+2+rnd()*3.2,.26,i%2)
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
     for(let j=0;j<19;j++)V.guest(k*(1.88+4.64*rnd()),6+rnd()*47,.262,j%2);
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
      for(let m=0;m<4;m++){
       const t=a+(b-a)*rnd();
       H.guest((r-.35)*cos(t),(r-.35)*sin(t),.61+.32*i,m%2)
      }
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
     H.guest(u*.59,1.53+1.42*sin(j),1.05,j%2);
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
     for(let i=0;i<26;i++){
      const s=rnd();
      V.guest(1.7*sin(tau*s)+k*(10.47+7.6*sin(s*pi)+1.48*rnd()),39+s*50,.27,i%2)
     }
     for(let i=0;i<21;i++)V.guest(k*(1.33+rnd()*18),28+rnd()*9,.272,i%2);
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
     for(let j=0;j<21;j++)C.guest(k*(1+rnd()*4.9),29+rnd()*33,.25,j%2)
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
     for(let i=0;i<20;i++)V.guest(k*(.56+9*rnd()),14+rnd()*43,.262,i%2);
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
     for(let i=0;i<22;i++){
      const a=pi*.5+k*(rnd()*2.57);
      if(Math.abs(a-pi*.5)>.29)G.guest((22+3*rnd())*cos(a),(22+3*rnd())*sin(a),.25,i%2)
     }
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
     for(let j=0;j<7;j++)V.guest(x-k*(1+rnd()*8),18+j*7,.23,j%2)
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
  }else{
   // Illustrative studies for areas with site announcements or parcel maps.
   // These deliberately use local terrain and different campus layouts.
   const dry=['sterling','heritage','schriever','powers','eagle'].includes(id);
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
    for(let i=0;i<n;i++){
     const u=(rnd()-.5)*(w-1.61),v=3.69+rnd()*(d-7.3);
     o.guest(u,v,z+.007,i);
     if(i%4===0)o.guest(u+.89,v+.184,z+.007,i+3)
    }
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
    for(let i=0;i<n;i++){
     const dx=(rnd()-.5)*(w-6),dy=(rnd()-.5)*(d-6);
     pedestrian(x+dx,y+dy,z+.007,.896+.186*rnd(),i)
    }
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
     for(let i=0;i<5;i++)o.guest(k*(2.62+rnd()*3.33),1.07+rnd()*2.45,.325,i*3)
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
      for(let j=0;j<i+2;j++){
       const t=a+.27+rnd()*(pi-.54);pedestrian(x+r*cos(t),y+r*sin(t),h,.966+rnd()*.084,j)
      }
     }
    });
    withFinish(15,()=>disk(x,y,13.1,13.1,.229,.092,0xe8d9c2));
    withFinish(19,()=>o.box(0,-2.42,14.61,6,.28,.42,timber));
    o.guest(-1,-1.2,.72,5);
    for(const k of [-1,1]){
     withFinish(9,()=>o.box(k*6,-3,.57,.53,.676,2.14,ink));
     withFinish(7,()=>o.box(k*6,-5.2,.236,.25,.337,8.16,ink))
    }
    withFinish(13,()=>o.box(0,-5,11.94,.48,1.25,6.55,0x334858));
    withFinish(7,()=>o.box(0,-5,14.63,.62,7.62,.42,ink));
    withFinish(11,()=>o.box(0,-4.62,14.63,.075,7.61,.11,0xffc060))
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
    }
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
       V.guest(x,-6.32+3.1*rnd(),.336,i)
      }
      for(let j=0;j<5;j++)V.guest(29.6*k+j,12.4+rnd()*2.62,.33,j)
    }
    for(let i=0;i<3;i++)motorcar(-51.6+7*i,.62+i*.34,.366,-.57,[0xeeeee7,0x6d7d8b,0x354251][i],!i);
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
    publicWay(0,18,0,45,10,6,false)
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
    }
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
    for(let i=-1;i<=1;i++)motorcar(51+i*7,32,.329,1.71,[0xece8dc,0x48576b,0x90979b][i+1],!i)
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
    for(let i=crowd.length-1;i>=0;i--)if(Math.hypot(crowd[i][0]+16,crowd[i][1]-73)<6.2)crowd.splice(i,1)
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
      V.guest(x+1,-22,.347,0);
      if(j%2)V.guest(x-1,-22,.347,1);
      if(j!==3)bed(x+2.77,-17.83,3.62,1.5,18,.34)
     }
    }
    for(let i=trees.length-1;i>=0;i--)if(Math.abs(trees[i][0])>70&&Math.abs(trees[i][1]+21)<9)trees.splice(i,1)
    for(let i=crowd.length-1;i>=0;i--)if(Math.hypot(crowd[i][0]+8,crowd[i][1]-26)<6.2)crowd.splice(i,1)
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
    for(let i=crowd.length-1;i>=0;i--)if(Math.hypot(crowd[i][0]-14,crowd[i][1]-29)<6.72)crowd.splice(i,1)
    for(let i=0;i<17;i++)pedestrian(-82+29.5*rnd(),6.16+15.2*rnd(),.293,.94+.12*rnd(),i);
    bed(-52,24,9.32,4.7,56,.27);
    V.seat(-64,13,.28)
   }
   else if(id==='schriever'){
    // A compact, low-impact astronomy field station on open Colorado prairie.
    // Gravel paths and native plantings keep the rolling land visible.
    withFinish(6,()=>disk(-5,-8,138,88,.17,0,0xae9372,-.2,0xb19876,96));
    parkway(-165,-123,-164,110);parkway(-161,106,-17,106);
    parking(-106,83,82,31);
    for(let j=0;j<6;j++){
     const x=-114+j*45;
     const y=-63+sin(j*2.7)*14;
     lens(x,y,j%2?8:6.82,j%2?5.6:4.5,.146,0xe9e3d8,j*.74);
     const col=0xc2a881;
     trail(x,y+7,x,-24,4,col);
     bed(x+11,y+15,9,15,76,.24,0,false)
    }
    trail(-144,-27,124,-27,5.45,0xceb898);
    cloister(-44,-.81,70,20,2,0,0xad7d62,15,3.64,true);
    cloister(73,-7,66,24,1,-.17,0xc2a383,15,4.41);
    lens(15,11,23.4,11.67,.18,0xe2e4e5,-.41);
    for(let j=0;j<5;j++){
     const u=j*3.9-6.6;
     rod([u+14,34,.33],[u+14,34,7.8],.112,ink)
    }
    porch(15,34.69,'OBSERVATORY',17,0,0x4a514e);
    forecourt(15,56,67,37,14,0xcfbfa4);
    publicWay(-16,54,-77,54,5.23,9,false);
    publicWay(12,67,12,103,7.36,7);
    trail(-53,64,-53,13,6.1);
    trail(43,44,90,2,4.33,0xd9c09c);
    for(let k of [-1,1]){
     for(let i=0;i<5;i++){
      const x=k*65+24*sin(i*3.2),y=-21+i*17;
      grove(x,y,x+7,y+2,4,4,.64)
     }
    }
    // Raised boardwalk to a low night-sky viewing platform.
    for(let i=0;i<60;i++){
     volume(19,79,-26.91+i*2.1,4.78,2.06,.35,.226,0x9b7855);
     if(i%3)continue;
     for(const k of [-1,1]){
      stake(79+k*2.29,-27+i*2.1,.062,1.35,ink);
      for(let n=0;n<3;n++)rod([79+2.3*k,-27+i*2.1,.94+n*.31],[79+2.3*k,-27+(i+3)*2.1,.94+n*.31],n===2?.052:.022,ink,9,5)
     }
    }
    withFinish(19,()=>disk(79,104,14.85,15,.164,.45,0x96704b,0,0xb08558,52));
    for(let i=0;i<5;i++){
     const x=79+11.04*cos(i*1.14+.08),y=104+11.04*sin(i*1.14+.08);
     for(let j=0;j<3;j++)rod([x+cos(j*tau/3)*.86,y+sin(j*tau/3)*.86,.61],[x,y,1.88],.052,ink);
     rod([x,y-.4,1.56],[x,y+.41,2.37],.142,white,7,12);
     rod([x,y+.38,2.31],[x,y+.48,2.414],.161,ink,9,12)
    }
    for(let j=0;j<340;j++){
     const t=rnd()*tau,f=1+rnd()*.46;
     const x=143*cos(t)*f,y=104*sin(t)*f;
     if(Math.abs(x+165)<8||y>100&&x<0)continue;
     const rr=2.21+rnd()*6.4;
     withFinish(6,()=>dome(x,y,rr,rr*.572,rr*.18,0xb1976e,t,.04,12,3));
     for(let i=0;i<7;i++)shrub(x+10.43*rnd()-5,y+6.25*rnd()-3,.11,.78+rnd(),.43+rnd()*.52,i%3?0:3)
    }
    for(let j=0;j<5;j++)V.guest(78.43+1.28*rnd(),32+j*7.91,.584,j)
   }else if(id==='powers'){
    // Powers Boulevard. An angular corten roof and exposed structural frame.
    volume(6,0,3,283,332,.179,0,0xb59471);
    parkway(-167,-147,-167,199);parkway(-161,148,145,148);
    parking(-87,112,89,34);parking(81,117,102,40);
    hall(0,-14,106,54,0,(t,b)=>14.34+9*Math.abs(2*t-.74)+4.5*sin(t*3*pi)*(.64+.34*b),'DESIGN PAVILION',0xae6041,12,0x443c39,57,true);
    for(let k of [-1,1]){
     const a=k*.441,x=k*69;
     cloister(x,16,114,23,3,pi/2-a,0x9e694b,12,3.85,true);
     cloister(k*61,-112,98,28,3,0,cream,15);
     trail(k*6,-114,k*6,-65,12);
     trail(k*49,19,k*37,64,6.2,0xc6ae88);
     grove(k*129,-91,k*134,86,38,13,.93);
     grove(k*81,85,k*113,79,10,7,.84);
     publicWay(k*19,18,k*19,114,6.35,k<0?14:8,true,.328,0xc8b5a0);
     bed(k*11,13,7.38,3,43);
     cluster(k*24,7,k*.23);
     for(let j=0;j<4;j++){
      const u=k*(14.4+j*9),z=17.51+4.7*cos(j*.98-.56);
      rod([u,2,.32],[u+k*7,-8,z],.48,0x88452e,12,5);
      rod([u,2,.42],[u-k*4,-7.43,z-3.45],.294,0x804330,12,6)
     }
    }
    forecourt(0,5,66,30,23,0xe1cbb1);
    // Xeric rain garden with copper-edged boulder beds.
    for(let i=0;i<7;i++){
     const y=29+12*i;
     bed(0,y,17.51,11.21,151,.296,.02*sin(i));
     for(let j=0;j<4;j++){
      const s=rnd()*1.79+.5;
      withFinish(15,()=>dome(-6.1+12.6*rnd(),y+6*rnd()-3,s,s*.67,.28+s*.63,0x9b7759,pi*rnd(),.326,9,3))
     }
    }
    trail(0,141,-20,109,6);trail(0,141,20,109,6);
    trail(-138,134,133,134,5);
    for(let i=0;i<8;i++){
     const x=-95+i*27;
     grove(x,-147,x+6,-149,5,7,.68)
    }
    for(let i=trees.length-1;i>=0;i--){
     const [x,y]=trees[i];if(y>9&&y<54&&Math.abs(x+19-(49-y)*.34)<9)trees.splice(i,1)
    }
    for(let i=crowd.length-1;i>=0;i--)if(Math.hypot(crowd[i][0]+19,crowd[i][1]-49)<8)crowd.splice(i,1);
   }else if(id==='eagle'){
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
   }
   else if(id==='md'){
    // Greenbelt vicinity. A compact forest research court. Existing buildings
    // in the regional reference area informed the scale and setbacks.
    volume(2,0,11,237,196,.161,0,0x738453);
    parkway(-132,95,153,95);parkway(129,-132,129,91);
    parking(67,74,84,28);
    parking(-72,72,79,33);
    for(let k of [-1,1]){
     for(let j=0;j<3;j++){
      grove(-172,120*k+j*23*k,145,124*k+j*25*k,102,16,1.44);
      grove(k*(157+j*22),-98,k*(154+j*25),113,64,14,1.48)
     }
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
      for(let j=0;j<42;j++)for(let k=0;k<72;k++){
       const a=pi*(j/42-.5),b=a+pi/42,l=k*tau/72;
       const m=sin(5*a+3.2*cos(l)+sin(7*l)*.45)+.74*cos(3*l+.4*sin(3*a))+.36*sin(11*a)*cos(5*l);
       const shade=Math.abs(a)>1.27?0xdee4e2:m>.72?0x739162:0x315c82;
       face(m>.72?15:13,q(a,l),q(b,l),q(b,l+tau/72),q(a,l+tau/72),shade)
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
     for(let j=0;j<9;j++)pedestrian(x-5.56+10*rnd(),y+4.2+4.2*rnd(),.482,.96+rnd()*.12,j)
    }
   }
  }
 }

 // Street furniture, glazing modules and planting aligned to local courtyards.
 function atelier(x0,y0,a=0){
  const p=(u,v,h)=>axis(x0,y0,u,v,a,h),xy=(u,v)=>p(u,v).slice(0,2);
  const box=(u,v,w,d,z,h,c,top=c)=>slab(...xy(u,v),w,d,z,h,c,a,top);
  const pad=(u,v,w,d,z,c)=>flat(...xy(u,v),w,d,c,a,z);
  const guest=(u,v,z=.32,l=0)=>pedestrian(...xy(u,v),z,.91+rnd()*.16,l);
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
  return {p,xy,box,pad,guest,fixture,bush,bed,doors,banner,beam,bollard,seat,cycle,stone}
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('pigment',new T.Float32BufferAttribute(colors,3));
 geometry.setAttribute('surface',new T.Float32BufferAttribute(surfaces,1));
 return buildObject(site,geometry,trees,{crowd,gardens,signs,marks,panes})
}
export const modelLayer=()=>createLayer(make);
export {make};
