import {lakeZ} from './houston-garden.js?v=9';
// Clear Lake, from the wetland walk to the lunar test court. Distances are
// estimated from the two oblique campus views and the close workshop study.
export function houstonAxis(api,land,rover,{trees,gardens}){
 const {quad,tri,axis,connect,oval,slab,flat,link,disk,arc,marks,shrub,lampPool,withFinish,protect}=api;
 const {sin,cos,PI:pi,hypot}=Math,tau=2*pi;
 let seed=8703;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const stone=0xd9cebe,bronze=0x867564,light=0xffc060;
 // The channel ends at the edge of the court. A second reach runs under
 // the entrance portals. Keep the lake itself clear of straight paving.
 const spans=[[-1250,-102],[62,249],[312,441]];
 for(const [a,b] of spans){
  const y=(a+b)/2,d=b-a;
  const channel=a<300;
  withFinish(5,()=>flat(0,y,15,d,channel?0x435e62:0x548591,0,channel?lakeZ:.37));
  for(const k of [-1,1]){
   slab(k*7.69,y,.39,d,.095,.425,stone);
   const width=5.125;
   withFinish(a<0?2:3,()=>slab(k*(7.875+width/2),y,width,d,.101,.216,a<0?0x79804b:stone));
  }
  for(let Y=a;Y<=b;Y+=10)land.mark(0,Y,8,true)
 }
 for(const list of [trees,gardens])for(let i=list.length-1;i>=0;i--){
  const [x,y]=list[i];
  if(y< -107&&y> -1250&&Math.abs(x)<9)list.splice(i,1)
 }
 const bridges=[[-1090,26,4],[-965,31,4],[-872,32,5],[-744,32,4],[-693,34,4.4],[-586,34,5.2],[-446,35,5],[-352,35,4],[-240,38,6],[-115,21.5,7.1],[113,40,7],[214,65,5],[441,26,4]];
 for(const [y,w,d] of bridges){
  slab(0,y,w,d,.32,.44,bronze,0,stone);
  for(const k of [-1,1]){
   slab(0,y+k*(d/2-.1),16,.2,.74,.12,bronze);
   slab(0,y+k*d/2,16,.05,.55,.085,light);
   for(const side of [-1,1])slab(8.32*k,y+side*(d/2-.2),.6,.65,.2,.64,stone)
  }
  for(let i=-7;i<=7;i++)flat(i,y,.024,d-.35,bronze,0,.776)
 }
 // The short crosswalk south of the skylight steps down to the two
 // gallery entrances. Join the deck at its exact width and elevation.
 for(const side of [-1,1]){
  const end=side<0?55.1:54.45;
  const a=[32.5*side,211.5,.76],b=[32.5*side,216.5,.76];
  const c=[(end+1.8)*side,216.5,.42],d=[(end-1.2)*side,211.5,.42];
  const ground=p=>[p[0],p[1],.11];
  withFinish(3,()=>quad(a,b,c,d,stone));
  for(const [u,v] of [[a,d],[b,c]])withFinish(15,()=>quad(u,v,ground(v),ground(u),bronze));
  land.mark(43*side,214,5)
 }
 for(let y=-1247;y< -105;y+=2.4){
  if(bridges.some(([Y,,d])=>Math.abs(y-Y)<d/2+2)||y> -126)continue;
  for(const k of [-1,1])shrub(k*(8.41+random()*.43),y,.36,1.81+random()*.88,.52+random()*.71,Math.floor(random()*4))
 }
 // Step the plants back along both banks. Stop before each bridge.
 for(let j=0;j<24;j++){
  const y=65+1.78*j;
  if(y>100)break;
  for(const k of [-1,1])shrub(k*(14.1+.64*random()),y,.21,2.17+random(),.65+.56*random(),j%4)
 }
 // A broad, dusty oval meets the smaller test track outside the workshops.
 // Its surface stays under the existing workshop paving and demonstration yard.
 protect(0,281,103,65);
 withFinish(6,()=>disk(0,281,50,33,.29,.104,0x99897d,0,0x9c9086,84));
 for(let k of [-1,1]){
  const side=k===1?0:pi;
  for(let j=0;j<38;j++){
   const a=side-.94+1.88*j/38,b=a+1.88/38;
   const point=(t,s)=>[50*s*cos(t),281+33*s*sin(t),.409];
   quad(point(a,1),point(b,1),point(b,1.042),point(a,1.042),stone)
  }
 }
 const pits=[[-27,280,3.7],[-30,298,2.83],[-40,287,3.71],[-24,271,2.16],[-10,272,5.6],[30,277,9.4],[1,289,7.3],[-12,300,3.5],[22,298,4.4],[34,264,2.6],[-3,257,2.8],[5,305,1.6],[-16,287,1.3],[40,286,1.6],[1,270,1.9],[21,263,1.3]];
 for(const [x,y,r] of pits){
  const n=r>3?36:17;
  const ring=(s,h)=>Array.from({length:n},(_,i)=>{
   const a=i*tau/n,d=r*s*(1+.047*sin(3*a+x)+.034*sin(5*a+y)+.032*random());
   return [x+d*cos(a),y+.89*d*sin(a),.409+r*h*(.8+.31*random()+.1*sin(3*a))]
  });
  const lip=ring(.85,.158),inside=ring(.72,.129),base=ring(.5,.005);
  withFinish(6,()=>{
   connect(ring(1.12,0),lip,0xa29788);
   connect(lip,inside,0xb7a998);
   connect(inside,base,0x766b62);
   for(let i=0;i<n;i++)tri(base[i],base[(i+1)%n],[x,y,.411],0x867a70)
  })
 }
 for(let j=0;j<730;j++){
  const t=j*2.4,r=Math.sqrt(random()),x=48*r*cos(t),y=281+31*r*sin(t);
  if(hypot(x+30.18,y-264.6)<4.2||pits.some(([X,Y,R])=>hypot(x-X,y-Y)<1.15*R))continue;
  const s=.045+.39*random()**4,ring=oval(x,y,s,.71*s,.393,t,5);
  for(let i=0;i<5;i++)tri(ring[i],ring[(i+1)%5],[x+s*.22,y,.4+s*.91],[0x827367,0x796c66,0xb0a698][j%3])
 }
 for(const k of [-1,1])for(let i=0;i<48;i++){
  const pt=t=>[3+(10+k*1.04)*cos(t),274+(10+k*1.04)*sin(t)];
  link(...pt(.88-i*.035),...pt(.88-(i+1)*.035),.29,0x82776d,.419)
 }
 rover(12,268,-1.18,2.64,.415,2);
 marks.push([12,268,3.7,2.4,.63,-1.18]);
 // The upright black-and-ivory display sculpture sits on a stepped stone
 // plinth between the west terrace and the edge of the workshop building.
 const x=-30.18,y=264.6;
 for(let i=0;i<3;i++)disk(x,y,3.74-i*.43,3.74-i*.43,.21+i*.25,.25,bronze,0,stone,40);
 arc(x,y,2.68,.12,.94,.08,light);
 const ink=0x22232a,ivory=0xf3f1e9;
 const bands=[[.96,2.04,ink],[1.46,2.04,ink],[4.9,1.56,ink],[7.2,1.56,ivory],[19.2,1.56,ink],[22.3,1.56,ivory],[23.1,1.56,ink],[24.25,1.56,ivory],[27.65,1.56,ink],[28.2,1.54,ink],[29.7,1.16,ink],[31.3,.51,ink],[32,0,ink]];
 const ring=(z,r)=>oval(x,y,r,r,z*.858,.18,36);
 withFinish(7,()=>{
  for(let i=0;i<bands.length-1;i++){
   const [z,r,c]=bands[i];
   connect(ring(z,r),ring(...bands[i+1]),c)
  }
  for(let i=0;i<4;i++){
   const a=i*pi/2+.29;
   const p=(u,v,z)=>axis(x,y,u,v,a,z);
   for(const v of [-.13,.13]){
    quad(p(1.45,v,1),p(2.57,v,1),p(2.57,v,1.95),p(1.45,v,5.68),ink);
    quad(p(1.56,v,24.25),p(1.56,-v,24.25),p(1.56,-v,27.7),p(1.56,v,27.7),ink)
   }
   quad(p(2.57,-.13,1.95),p(2.57,.13,1.95),p(1.45,.13,5.68),p(1.45,-.13,5.68),ink);
   quad(p(2.57,-.13,1),p(2.57,.13,1),p(2.57,.13,1.95),p(2.57,-.13,1.95),ink)
  }
 });
 for(const z of [9,14,18.9])arc(x,y,1.563,.035,z*.858,.076,0x7e7772);
 lampPool(x,y,5,.83)
}
