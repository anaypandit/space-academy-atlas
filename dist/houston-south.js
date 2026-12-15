// Southern gateway. Horizontal outlines are traced in the 1700 px overview
// (plate 1). Roof relief and elevations are estimated from the aerial
// perspective on plate 2. Local architectural detail is in metres.
export function houstonSouth(api,assets,plan){
 const {T,tri,quad,axis,rect,connect,slab,flat,disk,withFinish,protect,tree,shrub,marks,lampPool}=api;
 const {x:X,y:Y,m,mx=m,my=m}=plan;
 const {PI,hypot,cos,sin,ceil,floor,abs,min,max}=Math;
 const tau=2*PI,sides=[-1,1];
 const turf=0x72844e,meadow=0x818753,moss=0x617446,water=0x395b63,
   bank=0x7c884b,limestone=0xd2c2ac,aggregate=0xb3a79a,clay=0xb68967,
   tarmac=0x676b6c,stone=0xc5baa6,iron=0x494e52,glass=0x4b6572,
   nickel=0xcad1d1,pearl=0xe8e6de,bronze=0xa27755,amber=0xffdc96;
 let seed=34231;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pt=(u,v,z=0)=>[X(u),Y(v),z];
 const paint=(a,b,w,d,z,c,s=3)=>withFinish(s,()=>flat(X(a),Y(b),w*mx,d*my,c,0,z));
 const shadow=(x,y,w,d,a=0,p=.65)=>marks.push([x,y,w,d,p,a]);
 const mask=[],wet=[],islets=[],banks=[];
 // Keep the parent campus canopy away from the lower block. Individual
 // trees here are placed around the actual shoreline, paths and buildings.
 protect(X(660.5),Y(719.5),381*mx,119*my);
 function close(u,v,w,d){
  mask.push([u-w/2,v-d/2,u+w/2,v+d/2]);
 }
 close(659,719,18,122);
 function planar(ring,z,col,surface=3){
  const pts=ring.map(([x,y])=>pt(x,y,z));
  const triangles=T.ShapeUtils.triangulateShape(pts.map(([x,y])=>new T.Vector2(x,y)),[]);
  withFinish(surface,()=>{for(const [i,j,k] of triangles)tri(pts[i],pts[j],pts[k],col)});
 }
 function curve(points,loop=false,n=5){
  const spline=new T.CatmullRomCurve3(points.map(([u,v])=>new T.Vector3(u,v,0)),loop);
  const count=(points.length-(loop?0:1))*n;
  return Array.from({length:count+(loop?0:1)},(_,i)=>{
   const p=spline.getPoint(i/count);
   return [p.x,p.y];
  });
 }
 // The broad phase keeps tree placement independent of path length.
 const trails=new Map();
 function reserve(a,b,dx,dy,r){
  const margin=r+4,segment=[a,b,dx,dy,r];
  for(let i=floor((min(a,a+dx)-margin)/35);i<=floor((max(a,a+dx)+margin)/35);i++)
   for(let j=floor((min(b,b+dy)-margin)/35);j<=floor((max(b,b+dy)+margin)/35);j++){
    const index=i+j*4096;
    if(!trails.has(index))trails.set(index,[]);
    trails.get(index).push(segment);
   }
 }
 // Offset each station along the normal in metres, with a continuous
 // paving surface around bends and two narrow edging strips.
 function route(points,width,z=.289,c=aggregate,s=3,edging=.18){
  const path=points.length>2?curve(points):points;
  let prev;
  withFinish(s,()=>{
   for(let i=0;i<path.length;i++){
    const [x,y]=pt(...path[i]),[x0,y0]=pt(...path[max(0,i-1)]),[x1,y1]=pt(...path[min(i+1,path.length-1)]);
    const dx=x1-x0,dy=y1-y0,len=hypot(dx,dy),r=width/2;
    const P=(k,h=0)=>[x+dy*k/len,y-dx*k/len,z+h];
    const row=[P(-r-edging,-.016),P(-r),P(r),P(r+edging,-.016)];
    if(prev){
     quad(prev[1],prev[2],row[2],row[1],c);
     if(edging>0)for(const j of [0,2])quad(prev[j],prev[j+1],row[j+1],row[j],s===4?0xaaada5:stone);
     const [a,b]=pt(...path[i-1]);
     reserve(a,b,x-a,y-b,r+edging);
    }
    prev=row;
   }
  });
 }
 function tooNear(x,y,buffer){
  return trails.get(floor(x/35)+floor(y/35)*4096)?.some(([u,v,dx,dy,r])=>{
   const t=max(0,min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)));
   return (x-u-t*dx)**2+(y-v-t*dy)**2<(r+buffer)**2;
  });
 }
 function inside(x,y,polygon){
  let result=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
   const [a,b]=polygon[i],[c,d]=polygon[j];
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)result=!result;
  }
  return result;
 }
 const overWater=(u,v)=>wet.some(([l,t,r,b,ring])=>u>=l&&u<=r&&v>=t&&v<=b&&inside(u,v,ring));
 const occupied=(u,v,pad=0)=>mask.some(([l,t,r,b])=>u>l-pad&&u<r+pad&&v>t-pad&&v<b+pad);
 function bush(u,v,r=1.8,h=1,k=0,z=.11){shrub(X(u),Y(v),z,r,h,k)}
 function grove(u,v,w,d,n,s=1.45){
  for(let i=0;i<n;i++){
   const a=rand()*tau,r=Math.sqrt(rand()),x=u+r*w*cos(a),y=v+r*d*sin(a);
   if(x<470||x>851||y<661.7||y>774.5)continue;
   if(occupied(x,y,.5)||tooNear(X(x),Y(y),3.6)||overWater(x,y))continue;
   const k=rand();
   if(k<.29)bush(x,y,2+rand()*4,.68+rand()*2,k<.19?0:2);
   else tree(X(x),Y(y),s*(.54+.77*rand()));
  }
 }
 function frame(u,v,a=0){
  const x=X(u),y=Y(v),P=(i,j,h=0)=>axis(x,y,i,j,a,h);
  const box=(i,j,w,d,z,h,c,s=7,top=c)=>{
   const [U,V]=P(i,j);
   withFinish(s,()=>slab(U,V,w,d,z,h,c,a,top));
  };
  const face=(p,q,r,t,c,s=7)=>withFinish(s,()=>quad(P(...p),P(...q),P(...r),P(...t),c));
  const side=(k,v,w,b,h,c,s=7)=>{
   const [L,R]=[k-w/2,k+w/2];
   face([L,v,b],[R,v,b],[R,v,b+h],[L,v,b+h],c,s);
  };
  const end=(k,v,d,b,h,c,s=7)=>{
   const [L,R]=[v-d/2,v+d/2];
   face([k,L,b],[k,R,b],[k,R,b+h],[k,L,b+h],c,s);
  };
  // Ordinary solid slabs leave the underside open. Seal canopies and
  // projecting roof edges for low views beneath them.
  const cover=(i,j,w,d,z,h,c,s=7,top=c)=>{
   box(i,j,w,d,z,h,c,s,top);
   const [u,v]=P(i,j);
   withFinish(s,()=>flat(u,v,w,d,c,a,z));
  };
  return {P,box,cover,face,side,end};
 }
 // The shallow shelves rise towards irregular islands. Match the height
 // of the main bayou so both water surfaces share one reflection pass.
 function pool(boundary,island=false){
  // Sample in metres so long reaches and narrow coves have the same
  // resolution. The wet and dry meshes share precisely the same contour.
  const spline=new T.CatmullRomCurve3(boundary.map(([u,v])=>new T.Vector3(X(u),Y(v),0)),true);
  spline.arcLengthDivisions=boundary.length*20;
  const n=Math.max(48,ceil(spline.getLength()/4.2));
  const ring=spline.getSpacedPoints(n).slice(0,-1).map(p=>[659+p.x/mx,534+p.y/my]);
  const us=ring.map(p=>p[0]),vs=ring.map(p=>p[1]);
  const bounds=[min(...us),min(...vs),max(...us),max(...vs),ring];
  if(island)islets.push(bounds);
  else wet.push(bounds);
  const waterZ=.187,top=.248;
  planar(ring,island?top:waterZ,island?moss:water,island?2:5);
  const direction=Math.sign(ring.reduce((sum,[x,y],i)=>{
   const [u,v]=ring[(i+1)%n];
   return sum+x*v-u*y;
  },0));
  const rows=ring.map(([u,v],i)=>{
   const [l,t]=pt(...ring[(i+n-1)%n]),[r,b]=pt(...ring[(i+1)%n]);
   const dx=r-l,dy=b-t,length=hypot(dx,dy)||1;
   const nx=direction*dy/length,ny=-direction*dx/length;
   const P=(d,z)=>[X(u)+d*nx,Y(v)+d*ny,z];
   const a=tau*i/n;
   const width=(island?1.65:3.11)+.39*sin(7*a)+.22*sin(15*a);
   // On the outside bank, close the inland edge against the turf. At an
   // island the slope is reversed, ending just below the water plane.
   if(i%2===0)banks.push([u,v,nx,ny,island,width]);
   return island?[P(0,top),P(width,waterZ-.012)]:
     [P(0,waterZ),P(width,top),P(width+1.7,.093)];
  });
  withFinish(2,()=>{
   for(let i=0;i<n;i++){
    const p=rows[i],q=rows[(i+1)%n];
    quad(p[0],q[0],q[1],p[1],bank);
    if(!island)quad(p[1],q[1],q[2],p[2],turf);
   }
  });
 }
 function marshes(){
  // Turf sits below the main campus work and the two shoreline vales.
  planar([[469,665],[483,661],[500,660],[511,657],[528,659],[771,659],[787,656],
   [799,660],[814,664],[836,663],[847,661],[852,663],[853,760],[845,767],
   [819,770],[807,775],[803,777],[470,777],[467,759],[469,747],[470,721],[467,702]],.109,turf,2);
  planar(curve([[473,665],[502,664],[545,664],[576,667],[588,698],[602,743],[637,769],
   [574,771],[491,771],[473,749],[472,706]],true),.123,moss,2);
  planar(curve([[726,667],[773,663],[803,670],[822,668],[846,674],
   [847,746],[810,763],[762,773],[737,770],[737,715]],true),.129,moss,2);
  planar(curve([[607,663.9],[641,665],[653,686],[652,759],[622,759],[590,743],[593,701]],true),.13,meadow,2);
  // Western marsh, including the network of channels behind the utility drive.
  pool([[476,663.45],[493,665.3],[510,671],[529,671],[546,670],[563,674],[577,684],[574,698],
   [562,708],[568,719],[564,732],[560,741],[547,747],[541,753],[552,755],[582,750],
   [598,749],[610,759],[639,769],[626,773],[570,772],[511,772],[509,754],[506,742],
   [495,744],[482,747],[474,743],[472,727],[474,709],[472.95,685],[473.35,673]]);
  for(const a of [
   [[482,669],[491,673],[501,681],[508,684],[521,681],[529,685],[526,692],[509,691],[503,693],[493,684],[484,682]],
   [[477,691],[480,686],[490,689],[497,696],[513,702],[508,704],[499,703],[497,711],[483,705],[479,699]],
   [[488,714],[496,716],[507,709],[519,712],[526,719],[528,727],[539,729],[547,737],[537,742],[520,738],[509,721],[501,725],[493,722]],
   [[480,728],[486,722],[496,727],[503,734],[497,738],[487,739]],
   [[514,701],[517,696],[530,701],[544,711],[549,721],[546,724],[539,719],[528,709]],
   [[548,700],[559,699],[557,711],[551,710]],
   [[517,744],[524,745],[532,752],[526,764],[516,765],[515,758]],
   [[540,766],[546,760],[558,759],[570,754],[584,756],[590,763],[571,768],[551,769]],
   [[533,676],[544,674],[553,680],[548,685],[542,681]]
  ])pool(a,true);
  // Smaller east pools follow the bend of the road around the two outbuildings.
  pool([[812,669],[823,676],[836,674],[846,666],[845,677],[841,685],[834,693],[817,695],[805,692],[801,682]]);
  pool([[800,702],[820,704],[832,704],[835,708],[835,716],[839,719],[845,721],[843,728],
    [847,737],[844,750],[825,754],[809,756],[798,760],[795,770],[783,770],[781,758],[784,731],[790,719]]);
  pool([[798,721],[806,712],[818,714],[826,719],[818,728],[807,733],[799,735]],true);
  pool([[814,743],[824,735],[831,739],[829,746],[821,749]],true);
  pool([[724,669],[734,664],[746,668],[747,687],[746,709],[743,731],[739,743],
    [737,752],[734,771],[731,774],[730.7,767],[732,748],[737,734],[740.5,718],
    [739.9,705],[736.1,693],[732.2,681],[726,677]]);
 }

 // Timber-framed crossings with a gently rising deck and open railings.
 function bridge(A,B,width=4.8,rise=.98){
  const a=pt(...A),b=pt(...B),L=hypot(b[0]-a[0],b[1]-a[1]);
  const turn=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const at=(t,w,h=0)=>axis(a[0],a[1],L*t,w,turn,.31+rise*sin(PI*t)+h);
  const n=ceil(L/3.5);
  reserve(a[0],a[1],b[0]-a[0],b[1]-a[1],width*.5);
  for(let i=0;i<=n;i++){
   const t=i/n,u=(i+1)/n;
   if(i<n)withFinish(19,()=>{
    quad(at(t,-width/2),at(t,width/2),at(u,width/2),at(u,-width/2),0xbf9064);
    quad(at(t,-width/2,-.24),at(t,width/2,-.24),at(u,width/2,-.24),at(u,-width/2,-.24),0x927055);
    quad(at(t,-width/2,.008),at(t,width/2,.008),at(t+.052/L,width/2,.008),at(t+.052/L,-width/2,.008),0x917155);
   });
   for(const k of sides){
    const w=k*width/2;
    if(i<n)withFinish(7,()=>{
     for(const [z,h,c] of [[-.28,.32,0x867560],[.43,.039,iron],[1.03,.114,bronze]]){
      quad(at(t,w,z),at(t,w,z+h),at(u,w,z+h),at(u,w,z),c);
      if(h>.05)quad(at(t,w,z+h),at(t,w-k*.168,z+h),at(u,w-k*.168,z+h),at(u,w,z+h),c);
     }
    });
    const [x,y,z]=at(t,w-k*.095);
    withFinish(7,()=>{
     slab(x,y,.128,.14,z-.25,1.356,iron,turn);
     if(i%3===2)slab(x,y,.412,.381,.062,z-.053,0x8b827a,turn);
    });
   }
  }
 }
 // Follow the existing divided drive to the junction. Draw one street
 // surface between the curbs instead of two overlapping turning lanes.
 function junction(){
  const start=819.5,end=Y(776.77),r=17;
  const asphalt=0x706f6b;
  const lane=(x,y,w,d,z,c,finish)=>withFinish(finish,()=>flat(x,y,w,d,c,0,z));
  lane(0,(start+end)/2,16,end-start,.361,asphalt,4);
  const joins=[Y(765.4),Y(773)];
  for(const side of sides){
   lane(side*10.25,(start+end-r)/2,4.5,end-r-start,.341,0xc88e6c,3);
   // Drop the curb alongside each crossing.
   let y=814.5;
   for(const [v,h] of [[joins[0],3.35],[joins[1],2.05],[end-r,0]]){
    const b=v-h;
    if(b>y)slab(side*8,(y+b)/2,.3,b-y,.3,.18,limestone);
    y=v+h;
   }
   const p=(a,d,h)=>[side*(8+r-d*cos(a)),end-r+d*sin(a),h];
   const v=[side*8,end,.361];
   for(let i=0;i<20;i++){
    const a=PI*i/40,b=PI*(i+1)/40;
    withFinish(4,()=>tri(v,p(a,r,.361),p(b,r,.361),asphalt));
    withFinish(3,()=>quad(p(a,r,.341),p(b,r,.341),p(b,r-4.5,.341),p(a,r-4.5,.341),0xc88e6c));
   }
   // Taper the returns into the shoulder of the shared arterial.
   const X=side*(8+r);
   withFinish(3,()=>quad([X,end,.341],[X,end-4.5,.341],
    [X+side*4.5,end-1,.153],[X+side*4.5,end,.153],0xafa693));
  }
  for(const y of joins){
   const d=y===joins[0]?4.33:2.65;
   for(let k=-6;k<=6;k++)lane(k*1.23,y,.56,d,.39,0xe0d9c5,7);
  }
  for(let y=start+6;y<end-6;y+=7.2)if(!joins.some(v=>abs(v-y)<6))
   lane(0,y,.165,3.25,.397,0xe4c386,7);
 }
 function circulation(){
  // The avenue, north boundary walk and memorial square are shared with
  // the central campus. Terminate the connectors on the avenue sidewalks.
  junction();
  reserve(X(518),Y(660),X(755)-X(518),0,5.35);
  route([[605.8,660],[600.1,676],[592.3,701],[589.4,718.5],[591.8,736],[601.2,748.8],[617.6,757.4],[640.6,762.9],[655.6,765.4]],4.1);
  route([[662.4,765.4],[678.7,764.2],[696,761.2],[713.9,755.7],[725.6,747],[734.8,731],[738.1,713.4],[734.2,693],[729.4,682]],5.1,.304,limestone);
  bridge([729.4,682],[722.2,660.5],5.1,1.16);
  route([[716.3,666.5],[722.2,660.5]],2.9);
  route([[700.4,660],[700.4,684.6]],6.1,.307,stone);
  route([[683.3,660.4],[689,667.5],[700.4,669],[711,667.4],[715.8,660.4]],4.12,.306);
  route([[676.65,679.9],[674,669],[678,663.5],[684.5,660]],2.5);
  route([[672.1,693],[673,686.8],[677,679.3],[689.2,672.7],[700.4,672.2],[714.6,672.8],[721,676.3],[731.4,686.5]],3.15,.295);
  route([[671.9,776.77],[671.9,710.8],[672,694],[673.5,689.2],[680.4,686],[718.7,686],[723.7,687.2],
    [726.7,694],[727.2,743.3],[727.2,776.77]],5.5,.281,tarmac,4,.42);
  route([[675.6,691.4],[680,691],[720.6,691],[726.3,692]],6.08,.308,stone);
  route([[675.6,711],[675.8,704],[675.6,691.4]],3.2);
  route([[618.4,660],[618.4,671]],7.48,.3,tarmac,4,.46);
  route([[626.4,683],[627.6,692],[627.6,717]],4,.295);
  route([[618.3,705.8],[627.7,705.8],[641,705]],4.6,.3);
  route([[618.3,705.8],[618.3,716.7]],4.1,.3);
  route([[595,718.4],[613.4,718.4],[619.5,716.7],[639.5,716.7],[655.6,716.7]],6.21,.315,limestone);
  route([[610.9,718.4],[610.9,731.2]],6.21,.309,limestone);
  route([[639.6,702.4],[639.6,727.9]],6.21,.317,limestone);
  route([[638.9,731.4],[642.6,738.4],[645.1,745.7]],3.92,.297);
  for(const [x,y,r] of [[641,716.7,9.8],[627.6,705.8,7.3],[618.4,716.8,5.4],[610.9,718.4,5.8]]){
   withFinish(3,()=>disk(X(x),Y(y),r,r,.324,0,clay,0,clay,18));
  }
  planar([[662.5,712.3],[665.2,712.3],[671.8,709.7],[677.1,709.7],[677.1,725.2],[671.2,725.2],[666.7,722.4],[662.5,722.2]],.319,stone);
  planar([[637.1,715.1],[655.6,715.1],[655.6,718.5],[638.1,718.5]],.309,stone);
  planar([[671.9,711.4],[675.2,710],[679.2,710],[679,724.6],[671.9,724.6]],.324,limestone);
  close(669.6,716.7,14,19);
  // Southern maintenance walk with timber crossings at each marsh outlet.
  route([[737.2,773],[749.2,773],[755.8,774.55],[779,774.72],[798.9,773.82]],3.05,.314);
  bridge([730.4,773],[737.2,773],3.08,.55);
  route([[662.5,773],[730.4,773]],3.04,.286);
  route([[655.5,773],[629,773]],3.04,.285);
  // A single landing keeps the two perpendicular rails out of the turn.
  bridge([629,773],[602.82,771.55],3.06,.87);
  bridge([601.98,770.78],[601.5,749],3.06,.85);
  withFinish(19,()=>slab(X(602),Y(771.5),6.6,6.6,.063,.246,0xb28a65));
  reserve(X(602),Y(771.5),.01,0,4.5);
  // Both service drives meet the existing arterial at its near edge.
  route([[484.2,776.77],[484.2,766.6],[484.5,753.2],[495,752.4],[497.4,764],[496.6,776.77]],6.1,.302,tarmac,4);
  route([[798.9,775.92],[798.9,767.4],[801.6,761.1],[808,759.6],[837,759.4],
    [848.2,756.3],[851,744],[851,710],[850.76,703.75]],5.96,.299,tarmac,4);
  route([[793.3,653.36],[793.6,672.2],[796,687],[801,695.1],[811.2,699.3],
    [833.6,699.3],[837.6,700.2],[839.4,703.8],[850.88,703.95]],3.89,.298,tarmac,4);
  route([[841,703.8],[841,706.4]],4.25,.301);
 }
 // Plate 1 shows a two-unit step in the west wall at the footpath.
 // Plates 2 and 14 show the long roof slot open to the north, returning
 // across a single broad recess in the south wall.
 function workshop(){
  const cx=700.23,cy=719.21,w=47.92*mx,d=47.26*my,h=24.6,g=5.32*mx;
  const {box,cover,face,side,end}=frame(cx,cy);
  const west=-w/2,east=w/2,north=-d/2,south=d/2;
  const step=2*mx,corner=(709.55-cy)*my,well=15.25,bridge=4.45;
  const opening=19.8*mx,recess=4.8,lintel=6.2,back=south-recess;
  const wall=0xd4d6d2;
  close(cx,cy,w/mx+5,d/my+4);
  // Two hardstands, tree screen and rounded apron inside the perimeter loop.
  planar([[676.1,695.7],[676.1,690.5],[682,690.5],[682,686.7],[722,686.7],[722,690.4],[724.7,690.4],[724.7,695.7]],.303,aggregate);
  planar([[676.2,742.8],[724.2,742.8],[724.2,748.5],[713.5,755.2],[695.8,761.2],[697.2,758.4],[676.2,758.4]],.301,0xaaa497);
  close(700.4,690,49,12);close(700.3,750.4,50,16.8);
  route([[700.1,743],[700.1,756.5],[696.8,760.3],[688,762.8]],7.87,.326,tarmac,4);
  for(let j=0;j<17;j++){
   const u=682.6+j*2.19;
   if(abs(u-700.4)>1.7)tree(X(u),Y(684.1),.966+.18*rand());
  }
  route([[700.4,684],[700.4,696]],5.1,.323,stone);

  // Build the walls around the two actual voids. Keep the floor, jambs
  // and soffit continuous at walking height, including under the lintel.
  const entry=(716.9-cy)*my,span=15.3,inset=2.8;
  const block=(l,r,n,s,b,t)=>box((l+r)/2,(n+s)/2,r-l,s-n,b,t-b,wall,0);
  block(west+step,east,north,corner,.29,well);
  block(west+inset,east,corner,back,.29,well);
  block(west,west+inset,corner,entry-span/2,.29,well);
  block(west,west+inset,entry+span/2,back,.29,well);
  cover(west+inset/2,entry,inset,span,lintel,well-lintel,wall,0);
  block(west,-opening/2,back,south,.29,well);
  block(opening/2,east,back,south,.29,well);
  cover(0,back+recess/2,opening,recess,lintel,well-lintel,wall,0);
  block(-g/2,g/2,south-bridge,south,well,h);
  box(0,south-bridge/2,g,bridge,h,.29,pearl);

  // The shorter west return and full-length east span share a datum.
  // Make the standing seams part of the roof surface, so the thin lines
  // stay stable when the two spans are seen at a grazing angle.
  function spanRoof(l,r,n,s){
   const x=(l+r)/2,y=(n+s)/2;
   block(l,r,n,s,well,h);
   const rows=Math.round((s-n)/2.85);
   for(let i=0;i<rows;i++){
    const a=n+i*(s-n)/rows,b=n+(i+1)*(s-n)/rows;
    const strip=(u,v,c)=>face([l,u,h+.22],[r,u,h+.22],[r,v,h+.22],[l,v,h+.22],c,0);
    strip(a,b-.13,i%2?0xedece6:0xf0efea);
    strip(b-.13,b,0xc7cacc);
   }
   if(n===north)box(x,n+.095,r-l,.19,h,.42,pearl);
   else box(l+step/2,n+.095,step,.19,h,.42,pearl);
   if(s===south)box(x,s-.095,r-l,.19,h,.42,pearl);
   for(const k of sides)box(x+k*(r-l-.19)/2,y,.19,s-n,h,.42,pearl);
  }
  spanRoof(west+step,-g/2,north,corner);
  spanRoof(west,-g/2,corner,south);
  spanRoof(g/2,east,north,south);

  // The roof channel is lined in warm glazing. The east reveal is
  // especially visible in the night panorama, above the lower roof.
  const len=d-bridge;
  box(0,-bridge/2,g,len,well,.13,0x94817b,7);
  for(const k of sides){
   const b=k*g/2;
   end(b-k*.024,-bridge/2,len,well+.16,3.72,0xefad76,18);
   end(b-k*.04,-bridge/2,len,well+3.88,h-well-3.93,0xd6bdb5,0);
   box(b-k*.09,-bridge/2,.177,len,well+3.85,.26,bronze);
   const count=Math.round(len/3.16);
   for(let j=1;j<count;j++){
    const v=north+len*j/count;
    box(b-k*.11,v,.22,.168,well+.13,h-well+.06,0xe2d1c8);
   }
  }
  side(0,south-bridge-.02,g,well+.15,3.73,0xdb9969,18);

  // Cladding flutes turn the corner at the stepped west wall. Stop the
  // low courses at each jamb instead of drawing ribs over the glazing.
  for(let k of sides){
   for(let i=1;i<62;i++){
    const y=north+d*i/62,x=k<0?(y<corner?west+step:west):east;
    const base=k<0&&abs(y-entry)<span/2+.35?lintel:.33;
    end(x+k*.028,y,.5,base,h-base,0xbec7ca,7);
    if(i%3===0)box(x+k*.061,y,.155,.24,base,h-base,nickel);
   }
   for(let i=1;i<58;i++){
    const left=k<0?west+step:west;
    const x=left+(east-left)*i/58;
    const base=k>0&&abs(x)<opening/2+.34?lintel:.33;
    const top=k<0&&abs(x)<g/2?well:h;
    side(x,k*d/2+k*.027,.44,base,top-base,0xc0c8c9,7);
   }
  }
  // Recessed entrance screens in the two apertures. The outer mullions
  // support the long south lintel, with a clear route down the middle.
  function screen(width,depth,count,westSide=false){
   const panel=(i,j,w,d,z,a,c,s=7)=>westSide?
    box(west-j,entry+i,d,w,z,a,c,s):box(i,south+j,w,d,z,a,c,s);
   const step=width/count;
   panel(0,-depth/2,width,depth+.56,.279,.078,limestone,3);
   panel(0,-depth+.094,width,.18,.36,lintel-.37,glass,14);
   panel(0,-depth+.206,width,.07,4.26,1.56,0xfac689,18);
   for(let i=0;i<=count;i++){
    const x=step*(i-count/2);
    panel(x,-depth+.261,.164,.23,.356,lintel-.356,nickel);
    if(!westSide&&i>0&&i<count&&i%3===0){
     panel(x,-.58,.4,.54,.356,lintel-.356,0xa89981);
     panel(x,-.58,.57,.67,.356,.68,stone,3);
    }
   }
   panel(0,-depth+.276,width,.248,4.08,.21,iron);
   panel(0,-.26,width,.15,lintel-.17,.16,bronze);
   panel(0,-.84,width,.13,lintel-.046,.03,amber,18);
   for(const k of sides){
    panel(k*1.13,-depth+.321,2.11,.112,.37,3.63,0x354a53,14);
    panel(k*.22,-depth+.424,.088,.11,1.06,1.51,bronze);
   }
   const pools=westSide?2:6;
   for(let i=0;i<pools;i++){
    const x=width*((i+.5)/pools-.5);
    if(westSide)lampPool(X(cx)+west-1,Y(cy)+entry+x,6.8,.82);
    else lampPool(X(cx)+x,Y(cy)+south+.7,8.3,.6);
   }
  }
  screen(opening,recess,21);
  screen(span,inset,5,true);
  // A flush entrance faces the planted north court below the open slot.
  side(0,north-.034,g-.21,.34,5.77,glass,14);
  for(let i=-3;i<=3;i++)box(i*g/7,north-.101,.23,.237,.34,5.8,nickel);
  cover(0,north-.9,g+.25,2.04,6.11,.279,bronze);
  lampPool(X(cx),Y(cy)+north-1.4,7,.57);
 }

 // Low single-storey research pavilions. Raised white roofs have shallow
 // central ridges; the ridge turns a quarter turn on two of the six.
 function research(u,v,W,D,h,angle,doors){
  close(u,v,W+3,D+3);
  const rotate=abs(sin(angle))>.5,w=rotate?D*my:W*mx,d=rotate?W*mx:D*my;
  const {box,cover,face,side,end,P}=frame(u,v,angle);
  const rise=min(1.76,.047*d),width=w+.89,depth=d+.94;
  const n=ceil(w/3.34),ny=ceil(d/3.36);
  const pillar=0xb8aba0;
  shadow(X(u),Y(v),w*.69,d*.74,angle,.46);
  box(0,0,w+1.9,d+1.9,.154,.232,aggregate,3);
  box(0,0,w-.86,d-.88,.385,h-.39,glass,14);
  box(0,0,w+.09,d+.1,.382,.51,0x7e7467,3);
  box(0,0,w+.12,d+.13,h-1.38,.83,0x776958);
  cover(0,0,width,depth,h-.53,.53,pearl);
  for(const k of sides){
   const e=k*d/2,x=k*w/2;
   // A dark folded verge surrounds each white panel field on plates 2
   // and 14. Follow the gable all the way down to the two eave gutters.
   const roof=(a,b,z=0)=>[a,k*b*depth/2,h+rise*(1-b)+z];
   const strip=(l,r,c)=>face(roof(l,0),roof(r,0),roof(r,1),roof(l,1),c,0);
   for(let i=0;i<2*n;i++){
    const a=width*(i/(2*n)-.5),b=a+width/(2*n);
    strip(a,b-.115,0xedece6);
    strip(b-.115,b,0xb7bdbf);
   }
   for(const j of sides){
    const a=j*width/2,b=a-j*.54;
    withFinish(7,()=>tri(P(...roof(a,0)),P(...roof(a,1)),P(a,0,h),nickel));
    face(roof(a,0,.27),roof(a,1,.27),roof(b,1,.27),roof(b,0,.27),iron);
    for(const p of [a,b])face(roof(p,0,.27),roof(p,1,.27),roof(p,1),roof(p,0),0x736e65);
   }
   cover(0,k*(depth/2-.2),width+.12,.67,h-.18,.49,0x78736c,7,iron);
   for(let i=0;i<=n;i++){
    const a=(w-.42)*(i/n-.5);
    if(i%3===0||i===n)box(a,e-k*.2,.37,.67,.87,h-1.38,pillar);
    else side(a,e-k*.276,.16,.87,h-1.48,iron);
   }
   for(let i=1;i<ny;i++){
    const a=(d-.41)*(i/ny-.5);
    if(i%3===0)box(x-k*.21,a,.7,.39,.87,h-1.38,pillar);
    else end(x-k*.24,a,.15,.87,h-1.51,iron);
   }
   end(x-k*.241,d*.2,d*.19,.84,h-1.72,0x877366,15);
   for(let i=0;i<6;i++)end(x-k*.187,d*(.12+i*.031),.164,.84,h-1.71,0xc2b1a0);
   box(x,0,.191,d,h-.91,.114,0x977457);
  }
  // The walks meet specific faces, sometimes off centre. Each doorway
  // uses the same local axes as its canopy, regardless of roof direction.
  for(const [edge,offset=0] of doors){
    const endWall=abs(edge)===2,k=Math.sign(edge),r=(endWall?w:d)/2;
    const Q=(a,b,w,d,h,H,c,s=7,draw=box)=>endWall?
     draw(k*(r+b),offset+a,d,w,h,H,c,s):draw(offset+a,k*(r+b),w,d,h,H,c,s);
    Q(0,1,7.43,3.36,.16,.231,stone,3);
    Q(0,-.171,4.92,.361,.391,3.86,iron);
    for(const j of sides){
     Q(j*.94,.044,1.795,.19,.423,3.57,0x41515c,14);
     Q(j*.203,.214,.091,.103,1.16,1.24,bronze);
    }
    Q(0,1.1,7.41,3.4,3.976,.38,0x93806c,7,cover);
    Q(0,2.832,6.93,.064,4.015,.081,amber,18);
    const [x,y]=endWall?P(k*(r+1.85),offset):P(offset,k*(r+1.85));
    lampPool(x,y,4.8,.43);
  }
  box(0,0,width-1.08,.365,h+rise-.038,.141,pearl);
 }
 // The four members of the north crescent sit at two different angles.
 function northCourt(){
  for(const k of sides)for(const outer of [false,true]){
   const u=700.3+k*(outer?17.43:6.14),v=outer?665.88:669.22;
   const a=k*(outer?-1.068:.253),w=(outer?8.02:10.13)*mx,d=(outer?3.78:3.79)*my,h=11.94;
   close(u,v,outer?10.4:12.35,outer?10.43:8.06);
   const {P,box,cover,side,end}=frame(u,v,a);
   const count=outer?5:7;
   shadow(X(u),Y(v),w*.72,d*.86,a);
   box(0,0,w+3.8,d+3.8,.22,.17,stone,3);
   box(0,0,w,d,.39,h-.39,0x9d755a,8);
   for(let sideK of sides){
    const b=sideK*d*.5;
    for(const j of [0,1]){
     const z=1.16+5.23*j;
     end(sideK*(w/2+.053),0,d*.638,z,3.37,glass,1);
     for(let i=0;i<count;i++){
      const span=(w-1.26)/count,x=span*(i-(count-1)*.5);
      side(x,b+.085*sideK,span-.58,z,3.42,glass,14);
      side(x,b+.125*sideK,.12,z,3.42,iron);
      side(x,b+.13*sideK,span-.58,z+.269,.081,nickel);
      box(x,b+.261*sideK,span-.489,.61,z-.174,.188,0xaf9b89);
     }
    }
    for(let i=1;i<count;i++)box((w-1.26)*(i/count-.5),b+.096*sideK,.458,.396,.397,h-.419,0xb08968,8);
    side(0,b+.23*sideK,4.096,.39,3.9,glass,14);
    cover(0,b+1.23*sideK,6.95,2.86,4.31,.271,bronze);
    for(let j of sides)box(j*3.16,b+2.26*sideK,.207,.207,.39,4.02,iron);
    end(sideK*(w/2+.09),0,.18,1.17,8.62,iron);
    const [X0,Y0]=P(0,b+1.85*sideK);
    lampPool(X0,Y0,4.7,.58);
   }
   cover(0,0,w+.57,d+.65,5.36,.35,0x977155);
   cover(0,0,w+.8,d+.8,h,.728,pearl,0);
   for(const j of sides){
    box(j*w/2,0,.32,d+.43,h+.71,.28,nickel);
    box(0,j*d/2,w+.47,.32,h+.71,.28,nickel);
   }
   for(let j=1;j<count;j++)box(w*(j/count-.5),0,.138,d-.42,h+.71,.078,0xb5babc);
  }
  paint(700.37,677.9,21.54,10.09,.283,0x897e70,3);
  // Planted benches separate the three parallel outdoor terraces.
  for(const y of [674.9,678.2,681.6])for(const k of sides){
   const {box}=frame(700.4+k*5.67,y);
   box(0,0,9*mx,1.54*my,.28,.129,limestone,3);
   box(0,-.86*my,9*mx,.54*my,.291,.417,0xab9880,3);
   box(0,-.611*my,8.8*mx,.44,.693,.08,bronze,19);
   for(let j=0;j<17;j++)bush(700.4+k*(1.52+.489*j),y-.896,1.9,.77+rand()*.54,j%4,.624);
  }
  for(const k of sides){
   const g=frame(700.4+k*6,663.1);
   g.box(0,0,7.72*mx,1.14*my,.13,.316,0x8b805c,2);
   for(let j=0;j<13;j++)bush(700.4+k*(2.58+.545*j),663.1,2.45,1.35+.72*rand(),0,.367);
  }
 }
 // The two marsh drives have different, stepped service footprints.
 // Each outline starts on its north edge and ends with the west return.
 function utility(ring,h,color=pearl,vent){
  const us=ring.map(p=>p[0]),vs=ring.map(p=>p[1]);
  const l=min(...us),r=max(...us),n=min(...vs),s=max(...vs);
  close((l+r)/2,(n+s)/2,r-l+2.75,s-n+2.75);
  const wall=(z,t,c,m)=>withFinish(m,()=>connect(
   ring.map(([u,v])=>pt(u,v,z)),ring.map(([u,v])=>pt(u,v,t)),c
  ));
  wall(.095,.42,aggregate,3);
  wall(.42,h,0xaa9881,15);
  wall(h,h+.48,color,7);
  planar(ring,h+.48,color,0);
  const x=ring[1][0]-l,y=ring.at(-1)[1]-n;
  frame(l+x/2,n).side(0,-.04,x*mx*.46,.42,3.41,0x717b78,0);
  frame(l,n+y/2).end(-.04,0,y*my*.59,1.64,1.72,glass,14);
  if(vent){
   const {box}=frame(...vent);
   box(0,0,4.86,3.78,h+.48,.49,nickel);
   for(const k of sides)box(k*1.14,0,1.97,3.28,h+.97,.05,iron);
  }
 }
 function buildings(){
  workshop();
  northCourt();
  // Door addresses ±1 use the eaves, ±2 the gable ends.
  research(595.07,718.27,6.24,6.31,5.62,PI/2,[[-1]]);
  research(610.76,731.52,9.8,8.99,6.64,PI,[[1]]);
  research(618.36,705.74,9.6,8.13,6.85,0,[[-1],[1],[2]]);
  research(640.08,702.31,16.61,14.57,8.96,0,[[-2,3.49*my],[1,-.48*mx]]);
  research(637.25,727.53,13.01,12.09,7.07,PI/2,[[-2,-2.35*mx],[2,-3.68*mx]]);
  research(645.02,745.83,6.29,5.8,5.48,PI,[[1]]);
  // Service buildings at the two outer drives, separate from the research courts.
  paint(489.8,759.1,19,12,.267,0x968f82);
  close(489.8,759.1,20,13);
  utility([[487.2,754.2],[494.9,754.2],[494.9,757],[491.2,757],[491.2,762.1],[487.2,762.1]],5.14);
  utility([[492.6,759.5],[495.2,759.5],[495.2,765.3],[492.6,765.3]],4.28);
  planar([[837.2,697.1],[849,696.6],[850.9,714],[846.1,717.8],[838.3,717.7],[837.1,715.8]],.265,0x8a8b72,2);
  close(844,707,15.1,22.36);
  utility([[837.6,706.2],[845.4,706.2],[845.4,716.6],[839.2,716.6],[839.2,710.8],[837.6,710.8]],5.04,pearl,[841.7,711.5]);
  utility([[842.6,696.7],[849.6,696.7],[849.6,703],[845.3,703],[845.3,701.9],[842.6,701.9]],5.37,0xd6c3aa,[847.4,698.5]);
 }

 // Parked cars use a short body loft and separate wheel discs. They
 // keep their silhouettes in the courts without copying the full detail
 // of each vehicle on the axial drive.
 function car(x,y,a){
  const color=[0xc5ccd0,0x716c69,0xebe8e2,0x4c5d66,0xc3c7c8,0x444b53,0xa0978b][floor(7*rand())];
  const k=.92+.15*rand(),P=(u,v,z)=>axis(x,y,u*k,v*k,a,.33+z*k);
  const body=[[-2.23,.784,.735,.804],[-2.04,.88,.815,.914],[-1.52,.942,.874,1.027],
    [-.928,.943,.901,1.425],[-.159,.942,.897,1.498],[.461,.935,.891,1.433],
    [1.26,.924,.844,.957],[1.929,.885,.736,.887],[2.23,.742,.649,.727]];
  const row=([u,r,h,top])=>[P(u,-r*.818,.185),P(u,-r,h),P(u,-r*.81,top),P(u,r*.81,top),P(u,r,h),P(u,r*.818,.185)];
  const panels=body.map(row);
  for(let i=1;i<panels.length;i++)for(let j=0;j<5;j++){
   const window=j===2?(i===3||i===6):(j===1||j===3)&&i>=3&&i<=6;
   const first=panels[i-1],last=panels[i];
   withFinish(window?13:7,()=>quad(first[j],first[j+1],last[j+1],last[j],window?0x192731:color));
  }
  for(const j of sides){
   const end=panels[j<0?0:panels.length-1];
   withFinish(7,()=>{
    quad(end[0],end[1],end[4],end[5],color);
    quad(end[1],end[2],end[3],end[4],color);
    quad(P(-.21,j*.949,.893),P(-.113,j*.949,.893),P(-.113,j*.769,1.489),P(-.21,j*.769,1.489),iron);
   });
   const panel=(u,v,h,w,c,s=7,z=2.245)=>withFinish(s,()=>quad(P(j*z,u,v),P(j*z,u+w,v),P(j*z,u+w,v+h),P(j*z,u,v+h),c));
   panel(-.57,.28,.209,1.14,0x232629,9);
   panel(-.169,.309,.127,.338,0xc5c6bc,7,2.258);
   for(const side of sides){
    panel(side*.583-.131,.533,.115,.262,j===1?0xf2eedd:0xb43126,j===1?7:9);
    const cp=(t,r,d)=>P(1.434*j+r*cos(t),side*d,.338+r*sin(t));
    const n=9;
    for(let i=0;i<n;i++){
     const t=tau*i/n,v=tau*(i+1)/n;
     withFinish(9,()=>{
      quad(cp(t,.34,.723),cp(v,.34,.723),cp(v,.34,.957),cp(t,.34,.957),0x171719);
      tri(cp(t,.34,.957),cp(v,.34,.957),cp(0,0,.957),0x19191b);
     });
     withFinish(7,()=>tri(cp(t,.219,.963),cp(v,.219,.963),cp(0,0,.963),i%2?0x91969b:0xcad0d2));
    }
   }
  }
  shadow(x,y,2.9,1.45,a,.84);
 }
 function light(u,v,a=0){
  const {P,box}=frame(u,v,a);
  box(0,0,.33,.33,.314,.559,0x77766e);
  box(0,0,.155,.174,.75,4.71,iron);
  box(.46,0,1.21,.39,5.38,.196,iron);
  box(.714,0,.773,.36,5.34,.05,amber,18);
  const [x,y]=P(.74,0);
  lampPool(x,y,5.1,.43);
 }
 function parking(){
  // West parking lot with a flared entry, a central planted island and a
  // short foot connection to the two nearest buildings.
  const lot=[[609.8,692.3],[609.8,674.1],[614.8,668],[617.3,665.6],[619.5,665.6],[623.9,668.6],[626.9,673.9],[626.9,692.3]];
  close(618.5,679.24,20.13,29.3);
  planar(lot,.304,0x8a8781,4);
  route([[618.4,664],[618.4,682],[618.4,691.6]],5.2,.311,0x968e83,4,.087);
  for(const k of sides){
   const u=618.41+k*6.17;
   for(let j=0;j<24;j++){
    const y=674.22+j*.74;
    paint(u,y,1.69,.031,.326,0xd4cdbd,7);
    if(j>0&&(j+(k===1?0:1))%4===0)car(X(u),Y(y-.37),k===-1?PI:0);
   }
   const v=618.31+k*2.88;
   for(let j=0;j<15;j++){
    const y=679.35+j*.746;
    paint(v,y,1.53,.03,.327,0xc5baab,7);
    if(j>0&&j%6===1)car(X(v),Y(y-.373),k===1?PI:0);
   }
   for(const y of [673.28,687.58])light(618.46+k*8.86,y,k===1?PI:0);
  }
  for(let k=0;k<7;k++){
   tree(X(628.86),Y(667.1+k*3.82),1.64+.22*rand());
   if(k<6)tree(X(607.6),Y(670.1+k*3.69),1.16+.13*rand());
  }
  route([[618.41,690.9],[618.41,702.8]],4.2,.318,aggregate);
  // Two banks of parking stand clear of the loading doors at the rear.
  for(const k of sides){
   const u=700.1+k*10.06;
   paint(u,749.6,16.43,5.28,.316,0x97948e,4);
   for(let j=-9;j<=9;j++){
    paint(u+j*.831,749.97,.033,1.57,.332,0xd0c9b8,7);
    if(j>-9&&[1,6,7].includes(j+(k===1?3:0)))car(X(u+(j-.5)*.831),Y(749.9),k*PI/2);
   }
   paint(u,750.76,15.09,.044,.333,0xe4dece,7);
   for(const t of [-6,6]){
    light(u+t,751.85,-PI/2);
    light(u+t,689.09,PI/2);
   }
  }
  route([[672,745.3],[700.1,745.3],[727.2,745.3]],7.4,.322,0x9b958f,4,.168);
  for(let j=0;j<19;j++){
   paint(700.1,744.7+j*.754,.067,.34,.34,0xffecab,7);
  }
  for(let i=0;i<6;i++){
   const k=i%2===0?1:-1;
   light(617+6*i,716.7+k*1.28,-k*PI/2);
  }
 }
 function sedges(){
  // Intermittent stands of cypress and broad mats of wetland grass break
  // up the shore, leaving the low channels between the islands visible.
  for(const [l,t,r,b,ring] of islets){
   for(let i=0;i<(r-l)*(b-t)*.26;i++){
    const u=l+rand()*(r-l),v=t+rand()*(b-t);
    if(!inside(u,v,ring)||tooNear(X(u),Y(v),2.3))continue;
    if(rand()>.75)tree(X(u),Y(v),.89+rand()*1.27);
    else bush(u,v,3.8+rand()*4.2,1.1+rand()*2.8,rand()<.73?0:3,.197);
   }
  }
  for(const [x,y,nx,ny,island,width] of banks){
   // Scatter along the bank, never across it. A winding shore can have a
   // second arm just a few metres behind this one, so check both polygons.
   const dry=(u,v)=>island?islets.some(([l,t,r,b,p])=>u>=l&&u<=r&&v>=t&&v<=b&&inside(u,v,p)):!overWater(u,v);
   const count=rand()>.67?1:3;
   for(let j=0;j<count;j++){
    const tall=j===0&&rand()<.194;
    const d=(island?-1:1)*(tall?width+1.42+rand()*1.21:1+rand()*width),t=(rand()-.5)*7.69;
    const u=x+(nx*d-ny*t)/mx,v=y+(ny*d+nx*t)/my;
    if(u<470||v<661||u>851||v>774||occupied(u,v)||tooNear(X(u),Y(v),tall?4:2.44)||!dry(u,v))continue;
    if(tall)tree(X(u),Y(v),1.03+1.09*rand());
    else bush(u,v,2.5+rand()*4.4,.78+rand()*2.22,j%2===0?3:0,island?.217:.126);
   }
  }
 }
 function plantings(){
  // A dense screen follows the marsh on either side of the open grounds.
  for(const row of [
   [519,667,40,8,89],[554,694,24,11,89],[566,713,19,33,255],[577,739,16,22,165],
   [589,673,19,14,157],[588,693,11,19,114],[589,752,22,16,155],
   [626,769,24,5,77],[650,749,11,24,50],[602,709,9,14,69],[597,729,8,12,53],
   [639,674,10,19,98],[632,685,6,16,72],[637,747,10,11,43],[616,742,11,7,34],
   [675,679,9,16,63],[683,764,13,6,38],[711,764,24,6,47],[727,675,6,18,56],
   [754,709,14,59,611,2.11],[764,702,18,44,445,1.94],[745,752,17,27,304,1.74],
   [790,675,17,21,189],[779,729,10,44,168],[812,768,24,6,36],[841,681,12,10,47],
   [504,757,7,14,67],[480,752,8,6,48],[543,743,9,11,45]
  ])grove(...row);
  for(const [u,v,w,d,n] of [
   [615,748,20,9,112],[602,701,6,11,77],[627,695,4,7,36],[627,736,4,13,41],
   [646,737,5,4,46],[642,751,8,6,50],[639,685,7,8,47],[683,677,5,5,54],
   [580,713,8,34,195],[704,763,12,6,53],[748,707,8,39,147]
  ])for(let j=0;j<n;j++){
   const a=rand()*tau,r=Math.sqrt(rand()),x=u+cos(a)*r*w,y=v+sin(a)*r*d;
   if(occupied(x,y)||tooNear(X(x),Y(y),1.67)||overWater(x,y))continue;
   bush(x,y,1.22+3.4*rand(),.37+rand()*1.55,j%4,.116);
  }
  // Deliberate, tighter lines along the workshop walls and office walk.
  for(let i=0;i<16;i++){
   const y=696.16+3.08*i;
   if(abs(y-717.06)>9.8){
    tree(X(670.01),Y(y),1.08+.39*rand());
    for(let j=0;j<4;j++)bush(669.4,y+.66*j,2.18,1.33+rand()*.69,j%3);
   }
   if(i%2===0)tree(X(730.1),Y(y),1.33+.28*rand());
  }
  for(let i=0;i<18;i++){
   const y=682.5+i*3.84;
   if(abs(y-716.7)>5.6)tree(X(651.01),Y(y),1.06+.41*rand());
  }
  for(const [u,v] of [[614,713.96],[626,713.7],[632.1,712.4],[632.1,719.5],[624.1,722.9],[600.2,714.44],[603.2,730.6],[626.2,743.27],[648.2,756.1],[677.5,761.1],[716.4,759.24]]){
   tree(X(u),Y(v),.97+rand()*.36);
   for(let i=0;i<12;i++){
    const a=tau*i/12;bush(u+1.1*cos(a),v+.81*sin(a),2.08,1.11+.51*rand(),i%3);
   }
  }
 }
 marshes();
 circulation();
 buildings();
 parking();
 plantings();
 sedges();
}
