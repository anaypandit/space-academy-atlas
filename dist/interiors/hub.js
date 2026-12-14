// Pittsburgh Innovation Hub. The courtyard, lab and shell share one level.
// The glass follows an ellipse. A second, fuller curve defines the shell
// so the depth of the window reveal changes continuously around the arch.
import {hubLab} from '../hub-lab.js?v=8';
import {hubPlaza} from '../hub-plaza.js?v=8';

const {PI,cos,sin,asin,hypot,atan2,max,min}=Math,rad=PI/180;
const cx=-3.48,cy=-18.60,rx=6.20,ry=6.27,top=6.445;
const focus=640/Math.tan(32*rad),horizon=435,eye=1.63;
const left=asin((-1.12-cx)/rx)/rad,right=asin((.78-cx)/rx)/rad;
const matte=9,metal=7,warm=11,opal=18,glazing=17,stone=16;
const iron=0x292428,bronze=0x8f705b,aluminium=0xced1d2,gunmetal=0x494245;
const mix=(a,b,f)=>a+f*(b-a);
const lerp=(a,b,f)=>a.map((x,k)=>mix(x,b[k],f));
const tint=(a,b,f)=>[16,8,0].reduce((v,s)=>v|(Math.round(mix(a>>s&255,b>>s&255,f))<<s),0);
const pane=(t,z,d=0)=>[cx+(rx+d)*sin(t*rad),cy+(ry+d)*cos(t*rad),z];

// Heights measured against the projected opening at five-degree intervals.
// The two spring lines near the ground are deliberately asymmetric.
const ordinate=[550,448,416,392,374,351,329,307,287,269,254,242,234,231,230,233,238,246,258,271,288,305,322,344,366,389,417,465,525];
function rise(t){
 if(t<=-50||t>=90)return 0;
 const q=(t+50)/5,i=Math.floor(q),v=mix(ordinate[i],ordinate[i+1],q-i);
 return max(0,eye+(horizon-v)*(-cy-ry*cos(t*rad))/focus);
}
function section(z){
 const h=Math.abs((z-1.07)/(top-1.07));
 const base=max(0,1-z/2.42)**1.65;
 const scale=n=>max(0,1-h**n)**(1/n);
 return [6.55*scale(2.52)-.249*base,6.66*scale(2.94)-.26*base];
}
function skin(t,z,b=0){
 const [w,d]=section(z);
 return [cx+(w+b)*sin(t*rad),cy+(d+b)*cos(t*rad),z];
}

export const rooms=[{
 site:'pittsburgh',photo:15,title:'Innovation Hub',
 eye:[0,0,eye],target:[0,-12,eye],fov:64,shift:2*horizon/718-1,
 floor:0,ceiling:4.15,mirrorFloor:true,fill:1.12,dusk:.42,sun:12,
 sunPosition:[73.78,-374,66.82],
 bounds:[-17,-31,17,10],build
}];

function build(api){
 const {slab,rect,quad,withFinish,azBeam}=api;
 function box(x,y,w,d,z,h,c,a=0,f=matte){
  withFinish(f,()=>{
   slab(x,y,w,d,z,h,c,a);
   if(z>.01&&h>0)quad(...rect(x,y,w,d,a,z),c,.75);
  });
 }
 function rail(A,B,w,z,h,c,f=matte){
  const dx=B[0]-A[0],dy=B[1]-A[1];
  box((A[0]+B[0])/2,(A[1]+B[1])/2,hypot(dx,dy),w,z,h,c,atan2(dy,dx),f);
 }
 function rod(A,B,r,c,n=5,f=matte){withFinish(f,()=>azBeam(A,B,r,c,n))}
 const tools={...api,box,rod,rail};
 withFinish(matte,()=>{
  pavement(tools);
  envelope(tools);
  glass(tools);
  displays(tools);
  structure(tools);
  service(tools);
 });
 hubLab(api);
 hubPlaza(api);
}

function pavement({flat,withFinish}){
 flat(4.5,-11,59,60,0x625651,0,-.005);
 // Subtle stone variations, continuous at the flush door threshold.
 const yard=[0xa99590,0xa99592,0xa69592,0xa89492,0xa69390,0xaa9893];
 const hall=[0x988c80,0x9c8d84,0x978980,0x988981,0x9b8c80,0x95877f];
 const size=1.25;
 withFinish(stone,()=>{
  for(let i=0;i<47;i++)for(let j=0;j<48;j++){
   const x=-24.25+i*size,y=-40.375+j*size;
   const inside=y>=-27.1&&((x-cx)/6.5)**2+(max(0,y-cy)/6.53)**2<1;
   flat(x,y,size-.009,size-.009,(inside?hall:yard)[(i*53+j*31+i*j*7)%6],0,0);
  }
 });
}

function envelope({quad,tri,withFinish,rod}){
 // Each lap of the rolled cladding has a recessed shadow line and a
 // rounded leading edge. Clip its cross section against the arched cutout
 // before closing the cut face to the glazing. The ribs stay horizontal.
 const angles=Array.from({length:61},(_,i)=>-90+i*3);
 angles.push(-50,left,right);
 angles.sort((a,b)=>a-b);
 const limits=angles.map(t=>t<-50||t>=90?0:rise(t)+.085);
 const lip=0xe1b08a;
 function band(z,b){
  const [W,D]=section(z),w=W+b,depth=D+b;
  const front=angles.map((t,i)=>({
   p:[cx+w*sin(t*rad),cy+depth*cos(t*rad),z],t,h:z-limits[i]
  }));
  // The rear broadens into a service bay. Round both back corners and
  // let their radii shrink with the vault, closing on the axial ridge.
  const rear=[front[0].p];
  for(const s of [-1,1])for(let k=0;k<=6;k++){
   const a=(s===1?6-k:k)*PI/12;
   rear.push([cx+s*w*(.72+.28*cos(a)),-25.94-.28*depth*sin(a),z]);
  }
  rear.push(front.at(-1).p);
  return {front,rear};
 }
 function lap(A,B,c){
  const a=A.front,b=B.front;
  for(let i=1;i<a.length;i++){
   const L=a[i-1],R=a[i],U=b[i],V=b[i-1];
   if(U.h<=0&&V.h<=0)continue;
   if(L.h>=0&&R.h>=0){quad(L.p,R.p,U.p,V.p,c);continue}
   const contour=[L,R,U,V],cut=[],pts=[];
   for(let j=0;j<4;j++){
    const u=contour[j],v=contour[(j+1)%4];
    if(u.h>=0)pts.push(u.p);
    if((u.h<0)!==(v.h<0)){
     const s=u.h/(u.h-v.h),p=lerp(u.p,v.p,s);
     pts.push(p);
     cut.push([p,pane(mix(u.t,v.t,s),p[2]-.085,.027)]);
    }
   }
   for(let j=2;j<pts.length;j++)tri(pts[0],pts[j-1],pts[j],c);
   if(cut.length===2)quad(cut[0][0],cut[1][0],cut[1][1],cut[0][1],lip);
  }
  for(let i=1;i<A.rear.length;i++)quad(A.rear[i-1],A.rear[i],B.rear[i],B.rear[i-1],c);
 }
 const n=69,Z=i=>top*sin(PI*.5*i/n);
 let last=band(-.015,0);
 withFinish(metal,()=>{
  for(let i=0;i<n;i++){
   // Taper the seam near the ridge as the laps become narrower. This
   // keeps the thin metal edges from flickering at grazing angles.
   const a=Z(i),b=Z(i+1),h=b-a,k=min(1,h/.06);
   const crest=min(1,max(0,(a-5.08)/.93)),roll=k*(1-.95*crest);
   const next=band(b,0);
   if(crest===1){
    lap(last,next,0xc5bbbe);
    last=next;
    continue;
   }
   const bottom=band(a+h*.18,.019*roll),edge=band(a+h*.46,.017*roll);
   lap(last,bottom,tint(0x78625a,0xb4abb5,crest));
   lap(bottom,edge,tint(a<3.8?0xe1bba1:0xded1c5,0xc8c1c9,crest));
   lap(edge,next,tint(a<3.74?0xb49184:a<4.83?0xa48882:0x988889,0xbab0b2,crest));
   last=next;
  }
 });
 // The inner skin behind the ribs is a separate lining, with a dark
 // acoustic soffit above the open laboratory and light perimeter coves.
 let previous;
 for(const z of [0,1.07,2.2,3,3.6,4,4.32,4.62,4.9]){
  const current=angles.map(t=>skin(t,z,-.12));
  if(previous)for(let i=1;i<angles.length;i++){
   const a=angles[i-1],b=angles[i];
   if(a>=-50){
    const lo=previous[0][2],u=rise(a)+.01,v=rise(b)+.01;
    if(u>=z&&v>=z)continue;
    const edge=(t,h)=>skin(t,max(lo,min(z,h)),-.12);
    quad(edge(a,u),edge(b,v),current[i],current[i-1],0x3c3332);
   }else quad(previous[i-1],previous[i],current[i],current[i-1],0x6b5b50);
  }
  if(z===4.9){
   for(let i=1;i<angles.length;i++)tri([cx,cy,z],current[i-1],current[i],0x332a2a);
  }
  previous=current;
 }
 const [w]=section(4.9);
 quad([cx-w+.12,cy,4.9],[cx+w-.12,cy,4.9],[cx+w-.12,-26,4.9],[cx-w+.12,-26,4.9],0x332a2a);
 // A continuous folded reveal overlaps the clipped ribs and inner liner.
 for(let i=1;i<angles.length;i++){
  const t=angles[i-1],u=angles[i];
  if(t<-50)continue;
  const frame=a=>{
   const z=rise(a);
   return [skin(a,z+.14,-.012),pane(a,z+.012,.066),pane(a,z-.006,.018),pane(a,z-.006,-.078),skin(a,z+.03,-.137)];
  };
  const A=frame(t),B=frame(u),colors=[0xe4b188,0xe2af75,0x1c191b,0x493934];
  for(let j=0;j<4;j++)quad(A[j],B[j],B[j+1],A[j+1],colors[j]);
  rod(A[2],B[2],.035,iron,5);
  rod(A[1],B[1],.023,0xffac54,4,opal);
 }
}

function glass({quad,withFinish,box,rod,marks}){
 // The two leaves slide clear of an unobstructed 2.25 metre opening.
 // Their jambs line up with the vertical joints of the curtain wall.
 const stiles=[-37.1,-32.35,-22.4,-14.1,-7.1,-5.9,left,right,50.45,60.6,70.2,79.2,89.6];
 const knots=[...new Set([...stiles,...Array.from({length:71},(_,i)=>-50+i*2)])].sort((a,b)=>a-b);
 for(let j=1;j<knots.length;j++){
  const a=knots[j-1],b=knots[j],door=a>=left&&b<=right;
  const base=door?2.73:0;
  const A=pane(a,base),B=pane(b,base);
  withFinish(glazing,()=>quad(A,B,pane(b,rise(b)+.021),pane(a,rise(a)+.021),0x465365));
  if(door){
   rod(A,B,.021,iron,4);
   rod(pane(a,2.72,.021),pane(b,2.72,.021),.006,aluminium,4,metal);
  }else{
   quad(pane(a,.04,.042),pane(b,.04,.042),pane(b,0,.042),pane(a,0,.042),iron);
   quad(pane(a,.04,-.042),pane(b,.04,-.042),pane(b,.04,.042),pane(a,.04,.042),gunmetal);
   quad(pane(a,.04,-.042),pane(b,.04,-.042),pane(b,0,-.042),pane(a,0,-.042),iron);
  }
  for(const d of [-.049,.049])rod(pane(a,.006,d),pane(b,.006,d),.009,0x766353,4,metal);
 }
 for(const t of stiles){
  const [x,y]=pane(t,0),h=rise(t),u=-t*rad,isDoor=t===left||t===right;
  const w=isDoor?.062:.039;
  box(x,y,w,.079,0,h+.019,0x171517,u);
  box(...pane(t,.007,.043).slice(0,2),w*.64,.011,.007,h-.012,0x413639,u);
  box(x,y,w+.028,.113,0,.068,iron,u,metal);
  marks.push([x,y,.22,.21,.62,u]);
  if(isDoor){
   for(const z of [.82,1.16,2.58]){
    box(x,y,.09,.148,z,.05,bronze,u,metal);
   }
   rod(pane(t,.844,.075),pane(t,1.185,.075),.014,aluminium,6,metal);
   box(...pane(t,0,.051).slice(0,2),.025,.02,1.35,.058,0x6cd9b9,u,opal);
  }
 }
}

function displays({axis,box,rod,quad,signage,screenPanel,marks}){
 // Fixed displays are mounted on three angled walls. The labels are
 // typeset in the model, so each remains legible at a visitor's distance.
 function wall(A,B,h,c,panels=0){
  const w=hypot(B[0]-A[0],B[1]-A[1]),a=atan2(B[1]-A[1],B[0]-A[0]);
  const p=(u,v,z)=>axis(...A,u,v,a,z);
  const casing=(x,y,z,W,D,H,c,f)=>box(...p(x,y,z).slice(0,2),W,D,z,H,c,a,f);
  const label=(s,x,y,z,w,h,c=0xfbfaff)=>signage(s,...p(x,y,z),w,h,a,c);
  casing(w/2,-.048,0,w+.02,.096,h,c);
  casing(w/2,.014,.01,w,.038,.126,gunmetal,metal);
  if(panels){
   for(let i=0;i<panels;i++){
    const x=(i+.5)*w/panels;
    casing(x,.01,.15,w/panels-.018,.022,h-.2,i%2?0xa29285:0xaa998a);
   }
  }
  for(let i=0;i<2;i++)casing(i*w,.03,.015,.058,.083,h-.014,iron);
  marks.push([...p(w/2,.095,0).slice(0,2),w*.62,.37,.65,a]);
  // Only the active LCD area uses the proposal's graphics. The folded
  // chassis, mounting bosses, cable duct and indicators have real depth.
  function screen(x,z,W,H,pixels,v=.118){
   casing(x,v*.28,z+.15,W*.64,v*.55,H-.30,gunmetal);
   casing(x,v-.046,z-.031,W+.068,.087,H+.062,0x181920);
   casing(x,v-.002,z-.016,W+.025,.017,H+.032,0x0c0f12);
   for(let i=0;i<2;i++)casing(x+(i?1:-1)*W*.39,v+.007,z-.015,.056,.008,.007,i?0x94e6d5:aluminium,i?opal:metal);
   const points=[[-.5,1],[.5,1],[.5,0],[-.5,0]].map(([u,t])=>p(x+u*W,v+.009,z+t*H));
   screenPanel('plates/pa/origpa20.jpg',points,pixels.map(([u,t])=>[u/1280,t/718]));
   casing(x,.038,.18,.057,.058,z-.18,gunmetal);
  }
  return {w,p,casing,label,screen};
 }
 const shoulder=[-7.26,-21.881],knee=[-2.21,-25.164];
 const west=wall([-9.48,-18],shoulder,3.49,0x3b3434,5);
 west.screen(.96,1.9,1.84,1.05,[[123,381],[172,369],[172,417],[123,416]]);
 const sign=wall(shoulder,knee,4.57,0x29272b);
 sign.screen(1.60,1.542,2.99,1.411,[[306,374],[436,381],[436,421],[306,437]]);
 sign.screen(4.655,1.54,2.174,.846,[[457,403],[539,405],[539,437],[457,437]]);
 sign.label('USSA',1.79,.018,3.967,.91,.306);
 sign.label('Innovation Hub',2.286,.018,3.617,1.928,.287);
 // The orbital insignia is built in relief on the charcoal wall.
 function orbit(x,z,u,v,theta,a,b,c,r){
  let last;
  for(let j=0;j<=30;j++){
   const t=mix(a,b,j/30),X=u*cos(t),Z=v*sin(t);
   const point=sign.p(x+X*cos(theta)-Z*sin(theta),.033,z+Z*cos(theta)+X*sin(theta));
   if(last)rod(last,point,r,c,4,opal);
   last=point;
  }
 }
 orbit(.652,3.81,.447,.103,.575,0,2*PI,0xf5f2f4,.015);
 orbit(.652,3.81,.296,.29,0,.35,2.95,0xa6a8b7,.006);
 orbit(.652,3.81,.296,.29,0,3.53,5.94,0xd7dde2,.006);
 rod(sign.p(.767,.045,4.09),sign.p(.767,.045,4.118),.029,0xe09d4e,7,opal);
 const programs=['Robotics & Mobility','Additive Manufacturing','Materials & SRU','Simulation & Digital Twin','Lunar–Mars Systems'];
 for(let j=0;j<programs.length;j++){
  const z=3.97-.307*j,w=[1.462,1.72,1.247,1.788,1.525][j];
  sign.label(programs[j],3.842+w*.5,.019,z,w,.209);
  sign.label(String(j+1),3.644,.019,z,.048,.125);
  for(let i=0;i<12;i++){
   const pt=k=>sign.p(3.644+.094*cos(k*PI/6),.024,z+.094*sin(k*PI/6));
   rod(pt(i),pt(i+1),.008,0xe1e6ec,4,opal);
  }
 }
 sign.casing(sign.w/2,.031,4.403,sign.w,.048,.039,bronze,metal);
 wall(knee,[-1.84,-25.3],4.8,0x3b3233);
 const rear=wall([-1.84,-25.3],[2.53,-25.3],3.62,0x605046,5);
 rear.screen(2.262,1.83,.565,.575,[[653,404],[668,404],[668,422],[653,423]]);
 rear.screen(3.392,1.69,1.576,.849,[[702,401],[729,400],[729,433],[702,433]]);
 // Rolling service door and emergency release on the inside of the east bay.
 const east=wall([2.53,-25.3],[2.57,-18.6],3.52,0x5a4c46,7);
 east.casing(2.299,.075,.005,1.55,.115,2.47,0x453d38);
 east.casing(2.299,.14,.01,1.36,.094,2.315,0x917e72);
 east.casing(2.299,.19,1.325,.972,.03,.556,0x24262e);
 east.casing(2.299,.21,1.36,.904,.018,.491,0x466377,metal);
 east.casing(2.299,.24,1.03,1.067,.062,.047,0xc2b8ac,metal);
 east.casing(2.299,.147,2.48,.549,.064,.195,0x28786c);
 east.label('EXIT',2.299,.182,2.578,.324,.111);
 for(let j=0;j<6;j++){
  east.casing(2.299,.197,.18+j*.051,.927,.021,.018,iron);
 }
 east.casing(1.29,.066,1.112,.178,.092,.256,0xc6b8a8);
 east.casing(1.29,.12,1.148,.15,.032,.193,0x93372a);
 // Continue the lining above the partitions to the ceiling, letting the
 // high side walls ease inward with the vault rather than pierce the roof.
 const base=[[-9.48,-18,3.49],[...shoulder,3.49],[...shoulder,4.57],[...knee,4.57],[-1.84,-25.3,3.62],[2.53,-25.3,3.62],[2.57,cy,3.52]];
 const [W]=section(4.9);
 const upper=base.map(([x,y])=>[max(cx-W+.12,min(cx+W-.12,x)),min(cy,y),4.9]);
 for(let k=1;k<base.length;k++){
  const [x,y]=base[k];
  if(x!==base[k-1][0]||y!==base[k-1][1])quad(base[k-1],base[k],upper[k],upper[k-1],0x393232);
 }
 // Terminate the two ends of the curved liner with insulated jambs.
 for(const [t,index] of [[-90,0],[90,6]]){
  const [x,y,z]=base[index];
  const wallPoint=h=>[mix(x,upper[index][0],max(0,(h-z)/(4.9-z))),mix(y,cy,max(0,(h-z)/(4.9-z))),h];
  const levels=[0,1.07,2.2,3,z,3.6,4,4.32,4.62,4.9];
  for(let k=1;k<levels.length;k++){
   const A=levels[k-1],B=levels[k];
   quad(wallPoint(A),wallPoint(B),skin(t,B,-.119),skin(t,A,-.119),0x51433b);
  }
 }
 // Acoustic baffles on the curved side of the robotics station.
 for(let i=0;i<13;i++){
  const t=-85+i*2.72;
  for(const [a,b] of [[.12,1.08],[1.08,2.21],[2.21,3],[3,3.6],[3.6,4],[4,4.32]]){
   rod(skin(t,a,-.156),skin(t,b,-.156),.029,0x998272,4,metal);
  }
 }
}

function structure({quad,rod,rail,box,withFinish}){
 // Exposed steel, cable ladders and supply drops above the work stations.
 const frame=(a,h)=>[cx+4.78*sin(a*rad),cy+4.78*cos(a*rad),h];
 for(let a=-90;a<90;a+=4){
  const A=frame(a,4.606),B=frame(a+4,4.606);
  rail(A,B,.104,4.557,.239,0x463832);
  rail(A,B,.147,4.543,.022,0x907365,metal);
 }
 const rails=[[-16.27,-7.45,.51],[-17.96,-8.33,1.47],[-19.65,-8.43,1.57],[-21.34,-7.21,1.57],[-23.03,-4.827,1.57],[-24.72,-2.17,1.57]];
 for(const [y,a,b] of rails){
  for(const z of [4.56,4.823])box((a+b)/2,y,b-a,.121,z,.032,0x625750,0,metal);
  box((a+b)/2,y,b-a,.038,4.583,.242,iron);
  for(let x=-7.45;x<b;x+=1.58)if(x>a){
   box(x,y,.127,.159,4.522,.042,0x746a64,0,metal);
  }
 }
 for(const [x,start,end] of [[-7.45,-15.7,-21.6],[-5.87,-14.1,-22.68],[-4.29,-13.82,-23.56],[-2.71,-13.82,-24.48],[-1.13,-14.1,-25.36],[.45,-15.57,-25.36],[1.47,-17.85,-25.36]]){
  box(x,(start+end)*.5,.104,start-end,4.457,.101,0x5e534c,0,metal);
  for(const d of [-.103,.103])rod([x+d,start,4.42],[x+d,end,4.42],.018,0xb7a08c,5,metal);
  for(let y=end+.19;y<start;y+=.583)box(x,y,.28,.036,4.396,.027,0x928171,0,metal);
 }
 // A halo light on slender suspension wires, with a separate upper return
 // and continuous annular diffuser on its underside.
 const halo=(t,r,z)=>[-2.095+r*cos(t),-16.8+r*sin(t),z+.028];
 const ring=[[1.556,4.199,0xa36532,metal],[1.556,4.171,0xffc06f,warm],[1.556,4.116,0xffdc86,warm],[1.702,4.116,0xffc676,warm],[1.702,4.171,0xa66728,metal],[1.702,4.21,0xca9657,metal]];
 for(let i=0;i<80;i++){
  const a=i*PI/40,b=(i+1)*PI/40;
  for(let j=0;j<ring.length;j++){
   const [r,z,c,f]=ring[j],[R,Z]=ring[(j+1)%ring.length];
   withFinish(f,()=>quad(halo(a,r,z),halo(b,r,z),halo(b,R,Z),halo(a,R,Z),c));
  }
  if(i%16===0){
   rod(halo(a,1.624,4.196),halo(a,1.624,4.895),.011,aluminium,4,metal);
   rod(halo(a,1.624,4.202),halo(a,1.624,4.249),.034,gunmetal,6);
  }
 }
 function pendant(A,B,z,w=.057){
  rail(A,B,w+.027,z+.028,.051,0x905527,metal);
  rail(A,B,w+.008,z-.013,.046,0xffcc82,warm);
  for(const t of [.1,.9]){
   const [x,y]=lerp(A,B,t);
   const hook=x>1.99?4.47:x>1.51?4.71:4.902;
   rod([x,y,z+.069],[x,y,hook],.009,gunmetal,4);
   box(x,y,.066,.093,z+.063,.055,bronze,0,metal);
  }
 }
 pendant([-5.92,-16.86],[-3.55,-19.9],4.02);
 pendant([-7.77,-17.15],[-6.93,-17.88],3.507);
 pendant([-8.59,-18.32],[-7.00,-20.72],3.35);
 pendant([-8.025,-19.11],[-6.88,-20.89],3.914);
 pendant([-2.6,-19.42],[1.24,-15.85],3.78,.084);
 pendant([-.63,-21.78],[1.86,-18.96],3.58);
 pendant([.08,-20.85],[1.96,-19.85],3.42);
 pendant([-1.51,-21.98],[.75,-23.14],3.29);
 pendant([.62,-23.14],[2.23,-22.18],3.11);
 pendant([.91,-19.33],[1.79,-17.41],3.673);
 for(let i=0;i<5;i++){
  const A=[-7.01+i*1.03,-21.235-i*.67];
  box(...A,.208,.213,4.481,.24,iron,0,metal);
  box(...A,.161,.166,4.46,.029,0xffcc8f,0,warm);
 }
}

// Rear maintenance entrance, matching external fire door and ventilation
// grilles give the shell a service side when visitors walk around it.
function service({axis,box,rod,signage,marks}){
 function entry(x,y,a,W,double){
  const P=(u,v,z)=>axis(x,y,u,v,a,z);
  const body=(u,v,w,d,z,h,c,f)=>box(...P(u,v,z).slice(0,2),w,d,z,h,c,a,f);
  body(0,-.145,W+.27,.43,0,2.722,0x4f4241);
  body(0,.067,W+.19,.085,.02,2.571,0xb4a89f,metal);
  body(0,.126,W+.052,.048,0,2.527,0x282528);
  for(const side of double?[-1,1]:[0]){
   const w=double?W*.5:W,u=side*w*.5;
   body(u,.15,w-.027,.039,.015,2.484,0x655e5d,metal);
   body(u,.184,w*.7,.032,1.384,.732,0x342e2b);
   body(u,.21,w*.7-.054,.022,1.41,.68,0x384453,13);
   for(let i=0;i<6;i++)body(u,.184,w*.68,.031,.22+i*.053,.019,0x332b28);
   for(const h of [.86,1.168]){
    body(u-(side||1)*w*.395,.203,.069,.071,h,.041,aluminium,metal);
   }
   for(const h of [.174,1.182,2.285])body(u+(side||1)*w*.486,.194,.038,.049,h,.145,aluminium,metal);
   rod(P(u-(side||1)*w*.395,.249,.86),P(u-(side||1)*w*.395,.249,1.2),.022,aluminium,7,metal);
  }
  body(0,.172,W+.153,.363,.007,.022,aluminium,metal);
  body(0,.133,W+.53,.676,2.721,.084,0x787173,metal);
  body(0,.298,W*.62,.099,2.694,.028,0xffcb81,warm);
  body(-W/2-.251,.009,.194,.244,1.061,.317,gunmetal);
  body(-W/2-.251,.142,.14,.023,1.082,.266,iron);
  body(-W/2-.251,.158,.094,.009,1.284,.027,0x8edfd2,opal);
  marks.push([x,y,W,.346,.707,a]);
 }
 entry(cx,-27.82,PI,2.34,true);
 entry(3.106,-23.004,-PI/2,1.36,false);
 function grille(x,y,a,w,z,h){
  const panel=(v,W,d,Z,H,c,f)=>box(...axis(x,y,0,v,a,Z).slice(0,2),W,d,Z,H,c,a,f);
  panel(-.076,w+.129,.28,z-.07,h+.14,0x6a615d,metal);
  panel(.074,w,.056,z,h,0x272327);
  const n=Math.ceil(h/.093);
  for(let i=0;i<n;i++)panel(.133,w-.012,.093,z+(i+.24)*h/n,.036,0xaaa19c,metal);
 }
 for(const s of [-1,1])grille(cx+s*3.08,-27.825,PI,1.786,1.43,1.085);
 for(let i=0;i<3;i++)grille(-10.062,-20.05-2.16*i,PI/2,1.807,1.55,1.172);
 box(cx,-27.829,2.432,.305,3.025,.493,0x433c3e);
 signage('INNOVATION HUB',cx,-27.99,3.267,2.094,.181,PI,0xf2eee8);
}
