// The lagoon and the two canal mouths use the same waterline. Points in
// local metres follow the planting and inlets of the two water garden views.
const {cos,sin,PI,hypot,abs}=Math, tau=2*PI;
const water=0x435e62, limestone=0xd0c3ad, grass=0x73824a, mud=0x94856a;
export const lakeZ=.187;
export function waterGarden(api,land){
 const {T,tri,quad,withFinish,axis,tree,shrub,protect}=api;
 const {mark}=land;
 let seed=2387;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const curve=(nodes,n)=>{
  const path=new T.CatmullRomCurve3(nodes.map(([x,y])=>new T.Vector3(x,y,0)));
  return path.getSpacedPoints(n).map(p=>[p.x,p.y])
 };
 // Start at each northern canal wall and finish at the corresponding
 // southern wall. There is no transverse cap or grass across either mouth.
 const west=curve([[-7.5,-102],[-7.5,-96],[-9,-88],[-20,-82],[-32,-85],[-45,-90],
  [-53,-98],[-61,-101],[-70,-99],[-75,-91],[-72,-77],[-77,-69],[-81,-55],[-74,-51],
  [-65,-52],[-58,-50],[-55,-45],[-66,-41],[-82,-40],[-88,-36],[-90,-23],
  [-103,-17],[-105,-9],[-103,3],[-92,7],[-88,14],[-91,23],[-85,30],[-77,32],
  [-73,39],[-64,44],[-52,45],[-46,51],[-39,56],[-28,54],[-20,50],
  [-14,51],[-8.7,55],[-7.5,59],[-7.5,62]],260);
 const east=curve([[7.5,-102],[7.5,-95],[12,-90],[28,-88],[37,-96],[46,-104],[56,-101],
  [60,-93],[59,-82],[66,-75],[77,-68],[86,-55],[94,-46],[98,-34],[103,-28],
  [105,-18],[102,-12],[92,-11],[85,-8],[77,-10],[72,-5],[76,2],[83,6],[91,7],
  [94,13],[86,21],[77,24],[65,29],[55,28],[49,34],[35,36],[29,33],
  [21,34],[16,40],[10,44],[8,50],[7.5,58],[7.5,62]],260);
 const rim=[...west,...east.slice().reverse()];
 const lake=rim.map(([x,y])=>[x,y,lakeZ]);
 const faces=T.ShapeUtils.triangulateShape(rim.map(([x,y])=>new T.Vector2(x,y)),[]);
 withFinish(5,()=>{for(const [i,j,k] of faces)tri(lake[i],lake[j],lake[k],water)});
 // Keep randomly distributed woodland off the lagoon and low parade lawn.
 protect(0,-18,197,164);
 for(let y=-98;y<=61;y+=5){
  const intersections=[];
  for(let i=0;i<rim.length;i++){
   const [x0,y0]=rim[i],[x1,y1]=rim[(i+1)%rim.length];
   if((y0<=y)!==(y1<=y))intersections.push(x0+(x1-x0)*(y-y0)/(y1-y0));
  }
  intersections.sort((a,b)=>a-b);
  for(let i=0;i+1<intersections.length;i+=2){
   const l=intersections[i],r=intersections[i+1];
   for(let x=l+2;x<r;x+=5)mark(x,y,3.7,true)
  }
 }
 // A narrow, continuous graded lip on dry sections, broken at the lateral
 // streams. Vary its width, so the edge reads as soil rather than a curb.
 function bank(path,side){
  let prev;
  for(let i=0;i<path.length;i++){
   const [x,y]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
   const dx=b[1]-a[1],dy=a[0]-b[0],l=hypot(dx,dy)||1;
   const off=(d,z)=>[x+side*d*dx/l,y+side*d*dy/l,z];
   const opening=side===1?x>84&&y<4&&y> -51||x>36&&y< -83:
    x< -88&&y> -23&&y<10||x< -52&&y< -83;
   if(opening||y< -101||y>61){prev=null;continue}
   const w=.79+.21*sin(i*.422)+.15*sin(i*.149);
   const row=[off(-.16,.153),off(.08,.26),off(w,.38),off(1.6*w,.087)];
   if(prev)for(let j=0;j<3;j++)withFinish(j===2?2:15,()=>quad(prev[j],prev[j+1],row[j+1],row[j],j===2?grass:j===1?0xb3a286:mud));
   prev=row;
   if(i%4===0&&abs(x)>14&&hypot(x/108,y/114)<.88&&random()<.80){
    const [u,v]=off(w*1.06);
    shrub(u,v,.28,1.7+random()*2.2,.62+random()*.83,i%3)
   }
  }
 }
 bank(west,-1);bank(east,1);
 // Low planted bars with terraced banks. The largest island and the
 // suspended silver bowl are built together in houston-core.js.
 function islet(x,y,rx,ry,angle,wooded){
  const n=40,phi=random()*tau;
  const point=(t,f,z)=>{
   const r=f*(1+.12*sin(3*t+phi)+.06*cos(5*t-phi)+.04*cos(7*t));
   return axis(x,y,rx*r*cos(t),ry*r*sin(t),angle,z)
  };
  for(let i=0;i<n;i++){
   const t=tau*i/n,u=tau*(i+1)/n;
   const p=point(t,.99,.41),q=point(u,.99,.41);
   withFinish(15,()=>quad(point(t,1.12,.153),point(u,1.12,.153),q,p,mud));
   withFinish(2,()=>tri([x,y,.69],p,q,grass));
   if(i%3===0)shrub(...point(t,.87,.37),1.55+random()*1.6,.65+random(),i%4)
  }
  if(wooded)for(const k of [-.44,.16,.41]){
   const [u,v]=axis(x,y,rx*k,ry*.32*sin(k*7),angle,0);
   tree(u,v,.54+random()*.39)
  }else shrub(x,y,.63,Math.min(6,rx*1.2),1.2+random(),2)
 }
 for(const p of [
  [-60,-17,13.8,7.4,.21,true],[-35,-11,7.4,4.3,-.25,false],[-43,21,9,5.1,.35,true],
  [10,-37,9.2,5.4,.49,true],[48,-59,11.5,7.2,-.25,true],[58,-32,7,4.1,.18,false],
  [56,-16,5.6,3.2,-.22,false],[37,14,7.1,3.4,.04,false],[72,-42,3.6,3,.21,false]
 ])islet(...p);
 // Plant the perimeter, keeping the graded southern meadow open and
 // leaving room for the walks from the hall, residences and laboratories.
 for(const [x,y,r,n,scale] of [
  [-88,-47,8,5,.89],[-41,-97,8,4,.94],[-20,-94,5,3,.7],[-85,43,5,3,.7],
  [-37,68,9,7,.88],[-58,65,7,7,.97],[-72,52,5,3,.94],[75,37,6,4,.74],
  [62,53,5,4,.72],[92,-5,4,3,.62],[30,-104,6,5,.84],[71,-89,4,3,.7]
 ]){
  for(let i=0;i<n;i++){
   const a=i*2.399,d=r*Math.sqrt(random()),u=x+d*cos(a),v=y+d*sin(a);
   if(land.wet(u,v,1)||hypot(u/108,v/114)>.902)continue;
   tree(u,v,scale*(.77+.49*random()));
   shrub(u+1,v,.21,4.3,1.47,i%3)
  }
 }
 // The two canal sidewalks turn with the shore and join the circular
 // promenade. The former square ends stopped just short of the lagoon.
 function walk(nodes){
  const rows=curve(nodes,72);
  let prev;
  for(let i=0;i<rows.length;i++){
   const [x,y]=rows[i],a=rows[Math.max(i-1,0)],b=rows[Math.min(i+1,rows.length-1)];
   // Start square to the end of each canal sidewalk.
   const dx=b[1]-a[1],dy=i===0?0:a[0]-b[0],length=hypot(dx,dy)||1;
   const z=.317+.147*Math.min(1,i/12)+.026*i/72;
   const p=(d,h=0)=>[x+d*dx/length,y+d*dy/length,z+h];
   const r=2.56-.9*Math.min(1,i/14);
   const row=[p(-r,-.3),p(-r),p(r),p(r,-.3)];
   if(prev)for(let j=0;j<3;j++)withFinish(j===1?3:15,()=>quad(prev[j],prev[j+1],row[j+1],row[j],j===1?0xd3cab7:mud));
   mark(x,y,3.1);prev=row
  }
 }
 walk([[10.44,62],[10.44,58],[12.3,51],[18.2,44],[25,41],[35,43],[48,39],[61,34],[75,31],[89,24],[97,24],[106,28]]);
 walk([[-10.44,62],[-10.44,61],[-13,57],[-18,55],[-28,59],[-41,61],[-49,54],[-59,49],[-66,49],[-75,54],[-85,61],[-91,62]]);
 // Short planted drifts along the limestone rim and above the shore.
 for(const [x,y,w,d] of [[-53,-65,16,10],[-42,-73,12,9],[-91,-47,6,8],[-46,63,19,7],
    [69,35,13,6],[46,42,11,4],[28,45,8,4],[-29,62,7,4],[82,19,6,4],[21,-98,5,6]]){
  for(let i=0;i<w*3;i++){
   const a=i*2.4,r=Math.sqrt(random()),u=x+r*w*cos(a),v=y+r*d*sin(a);
   if(!land.clear(u,v,.75)||hypot(u/108,v/114)>.92)continue;
   shrub(u,v,.17,1.83+2.5*random(),.55+1.12*random(),i%4)
  }
 }
 // A narrow footbridge on the west bank, returning to the promenade at
 // both ends. Continuous cheeks and a timber deck rise over the water.
 const path=curve([[-104,-32],[-87,-35],[-75,-29],[-60,-25],[-45,-22],[-42,-14],
  [-48,-4],[-60,-4],[-71,-7],[-79,-1],[-70,8],[-56,10],[-42,12],[-31,22],
  [-35,32],[-49,37],[-62,39],[-73,42],[-75,53],[-75,68],[-75,82]],158);
 let prev;
 for(let i=0;i<path.length;i++){
  const [x,y]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
  const dx=b[1]-a[1],dy=a[0]-b[0],len=hypot(dx,dy)||1;
  const z=.445+.56*sin(PI*i/(path.length-1))**2;
  const p=(d,h=0)=>[x+d*dx/len,y+d*dy/len,z+h];
  const row=[p(-1.64,-.4),p(-1.64),p(-1.41,.04),p(1.41,.04),p(1.64),p(1.64,-.4)];
  if(prev)for(let j=0;j<5;j++)withFinish(j===2?3:15,()=>quad(prev[j],row[j],row[j+1],prev[j+1],j===2?0xb99b7e:limestone));
  if(i%6===0)for(const k of [-1,1])api.slab(...p(k*1.12).slice(0,2),.37,.37,.11,z-.21,mud);
  mark(x,y,2.7);prev=row
 }
}
