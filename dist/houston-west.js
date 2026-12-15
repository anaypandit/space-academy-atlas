// Context outside the site. The school and low commercial roofs follow the
// 1700 px plan and local aerial. Heights and individual lots are approximate.
export function westHouston(api,plan){
 const {T,axis,rect,slab,flat,quad,tri,connect,tree,withFinish}=api;
 const {x:X,y:Y,mx,my}=plan;
 const {PI,sin,cos,hypot,atan2}=Math;
 let seed=7328;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const choose=a=>a[Math.floor(rnd()*a.length)];
 const stone=0xc4beb4,shade=0x506071,zones=new Map(),roads=[];
 // Roof setbacks and small service bays on the school and office blocks.
 function hall(u,v,w,d,h,a=0,c=0xb9bcbb){
  const x=X(u),y=Y(v),W=w*mx,D=d*my;
  reserve(x,y,W*.5,D*.5,a);
  withFinish(8,()=>connect(rect(x,y,W,D,a,0),rect(x,y,W,D,a,h),stone));
  withFinish(0,()=>slab(x,y,W+.72,D+.72,h,.68,0xcacabf,a,c));
  if(Math.min(W,D)<18)return;
  for(const k of [-1,1]){
   const p=(i,z)=>axis(x,y,k*i,k*(D*.5+.07),a,z);
   const q=(i,z)=>axis(x,y,k*(W*.5+.07),k*i,a,z);
   withFinish(1,()=>quad(q(-D*.33,1.45),q(D*.33,1.45),q(D*.33,h-1.2),q(-D*.33,h-1.2),shade));
   withFinish(1,()=>quad(p(-W*.42,1),p(W*.42,1),p(W*.42,h-1),p(-W*.42,h-1),shade));
  }
  const [i,j]=axis(x,y,-W*.12,D*.13,a);
  slab(i,j,W*.22,D*.15,h+.68,1.25,0x808685,a,0x9ea4a5);
 }
 // Low, connected wings set back from the west side of the parkway.
 for(const unit of [
  [265,327.5,12.5,16,8.7],[268,348,11.8,16,7.1],[269,370.5,12.8,15.4,7.6],
  [266.6,390.9,7.3,21,7.4],[270.2,399.3,11.7,4.2,6],
  [284.2,352.4,7,13.4,7.8],[293.5,352.4,7.6,13.4,8],[289.3,347.6,5.2,3.8,6],
  [284.6,389.2,7.6,15.8,7.6],[294,389.2,8,15.8,7.9],[289.2,387.6,4.8,4.3,6],
  [314.2,337.8,9.5,5.6,5.3],[312,348.3,4,11.5,7.8],[319.3,353.7,17,4.1,8],
  [326.9,357.3,4.4,8.5,7.7],[335.4,354,4,16.6,7.8],[331.7,362.7,7.6,3.4,6],
  [317.1,394.9,9.9,15.5,12.9],[331.3,395,16.2,16,7.9,0,0xb4a58f],
  [357.2,389,15.8,16.4,12.7],[256,437.1,7.3,24.1,7],[268,436.9,14.6,10.6,6.9],
  [257.6,477.4,9,15,9.7],[266.4,475.7,8,15.6,10.4],[260,508.8,6,16.7,7.8],
  [254.1,520,18,5.3,7.6],[257,543,14,5.7,5.8],[273.3,542,10,5.8,5.6],
  [278,563.6,12,11,12.2,-.68,0x8d949b],[254.5,577,6,14,6.3],[262,586,20,4.2,6],
  [251,798.4,18.5,6.7,6.4],[264.4,812,7.5,17.5,7.7],[295,797,11.8,6.6,7.3],
  [295,810.3,11.3,7.3,7.2],[323.5,812,26.7,5.6,6.9,0,0x999e9c],
  [329,792,6,13.5,7.1,-.65],[358,793.3,16,5,5.7],[374,814,8.4,5.7,6],
  [291.4,833.4,7,8.7,7.3],[323.9,836.5,11.6,13.6,7.6],
  [355,831,5.9,9.2,8.2],[361,834,7,3.5,7.4],[371.8,832.4,9.9,5.9,8.4],
  [383.3,829.8,6.7,10.1,8.1],[388,833.2,6.3,3.2,7.4],
  [416.5,841.2,14.7,6.9,8.2],[411.8,847.9,5.4,7.2,8.1],[421,847.4,5.3,6.3,7.8]
 ])hall(...unit);
 // School south of the main intersection. The gym, classroom wings and
 // service buildings share a drive, with the athletic field to the east.
 for(const unit of [
  [532,804.9,22.9,18.8,8.6,0,0xcacecf],[547.9,804.1,10.7,15,9.7],[522,806.4,13.4,10.8,7.5],
  [513,808,9.9,11.6,7.3,.71],[507.8,819.1,9.6,10.8,7.8],
  [515.3,819.3,6.7,7.6,7],[510.5,831.4,17.1,15.3,10.4,0,0xd1d1cd],
  [560.6,800.8,4.8,5.3,5.5],[560.6,808.5,5.1,6.3,5.1],
  [522.5,796,13,2.9,4.2],[537.8,796,13,3.1,4.4]
 ])hall(...unit);
 const ground=(u,v,w,d,c,z=.23,s=3)=>withFinish(s,()=>flat(X(u),Y(v),w*mx,d*my,c,0,z));
 ground(493.1,825.1,15.1,32.6,0x898989,.176,4);
 ground(485,794,2.3,33,0x99988e,.177,4);
 ground(492,809.3,15.1,2.1,0x99988e,.167,4);
 // The school drop-off runs immediately north of the classroom wings.
 // The two legs on the plan return to the south side of the arterial.
 ground(532.1,791.75,37.7,2.41,0xa9a49a,.173);
 for(const u of [514.3,549.9])ground(u,785.82,1.91,13.72,0x99988e,.171,4);
 for(const u of [522.5,537.8])ground(u,793.54,1.13,3.29,0xbeb29d,.221);
 ground(499.9,824.8,1.4,32.4,0xbeb29d,.213);
 ground(501.6,822.8,3.7,2.2,0xc1b8aa,.219);
 slab(X(501.3),Y(822.8),10.9,11.5,3.9,.51,0xafb4b3,0,0xcacbca);
 for(const k of [-1,1])slab(X(500.1),Y(822.8)+k*4.8,.4,.4,.2,3.7,0x747677);
 ground(506.3,840.1,13.2,1.5,0xbeb29d,.211);
 ground(499.5,850.33,1.1,21.29,0xc1b8aa,.208);
 for(const v of [849.5,860])ground(500.35,v,1.31,.96,0xbeb29d,.228);
 ground(521.11,840.1,6.79,1.1,0xbeb29d,.217);
 ground(520.82,844,1.01,8.61,0xbeb29d,.214);
 ground(519.81,848.18,2.51,.97,0xbeb29d,.216);
 for(let j=0;j<36;j++)for(const x of [489.2,495.6]){
  ground(x,809.75+j*.86,2.8,.052,0xccccc1,.245);
  if(rnd()<.55){
   const u=X(x),v=Y(810.15+j*.86),paint=choose([0x949798,0xc4c4c1,0x505562]);
   slab(u,v,4.73,1.91,.21,.8,paint);
   const cap=rect(u,v,2.31,1.56,0,1.65);
   withFinish(9,()=>connect(rect(u,v,3.42,1.86,0,1.01),cap,0x41484d));
   quad(...cap,paint);
  }
 }
 // Parallel straights and semicircular bends keep the lane spacing constant.
 const cx=X(536),cy=Y(841),radius=41.4,half=46.5;
 function bend(r,i,z){
  const lower=i<=16,t=(lower?i:i-1)*PI/16;
  return [cx+r*cos(t),cy+(lower?half:-half)+r*sin(t),z]
 }
 withFinish(2,()=>{
  for(let j=0;j<34;j++)tri([cx,cy,.204],bend(radius-8,j,.204),bend(radius-8,(j+1)%34,.204),0x647b43);
 });
 withFinish(6,()=>{
  for(let j=0;j<34;j++){
   const k=(j+1)%34;
   const strip=(r,b,z,c)=>quad(bend(r,j,z),bend(b,j,z),bend(b,k,z),bend(r,k,z),c);
   strip(radius-8,radius,.247,0xa94839);
   for(let l=0;l<=6;l++)strip(radius-8+1.3*l,radius-7.83+1.3*l,.306,0xce967f);
  }
 });
 for(const [x,y] of [[505.3,849.5],[514.4,849.5],[505.4,860]]){
  ground(x,y,9,9.8,0x995948,.211,6);
  ground(x,y,5.94,7.15,0x61746a,.265,2);
  for(const k of [-1,1]){
   ground(x+k*1.59,y,.08,6.41,0xd2cdc1,.332);
   ground(x,y+k*3.19,3.22,.069,0xd2cdc1,.332)
  }
  slab(X(x),Y(y),12.6,.12,.26,1.03,0x83867f);
 }
 for(let i=0;i<12;i++){
  const u=489.5+i*5.8;
  tree(X(u+(i===4?-1.4:i===10?-1.1:0)),Y(788.8+rnd()*.65),1.19+rnd()*.56);
 }
 for(let i=0;i<34;i++)tree(X(482+i*2.55),Y(872.5+rnd()*2.4),1.35+rnd()*.66);
 // The smaller roofs turn with the curved residential streets. Use the
 // same simple hipped profile on the longer, taller apartment buildings.
 const roofTiles=[0x615f63,0x545862,0x795f55,0x60636b,0x736c60,0x515459,0x706962],
   walls=[0xb7ab9b,0xb5967b,0xbda891,0x9b7663,0x9d8a79];
 function hip(x,y,w,d,a,h,top,facing=0){
  const eaves=rect(x,y,w,d,a,h);
  withFinish(8,()=>connect(rect(x,y,w,d,a,0),eaves,choose(walls)));
  const ridge=(k)=>axis(x,y,k*Math.max(1.35,w*.5-d*.33),0,a,h+d*.184);
  const [p,q,r,s]=eaves,A=ridge(-1),B=ridge(1);
  withFinish(9,()=>{
   quad(p,q,B,A,top);tri(q,r,B,top,.88);
   quad(r,s,A,B,top,.88);tri(s,p,A,top)
  });
  if(facing){
   const front=(i,z)=>axis(x,y,i,facing*(d*.5+.06),a,z);
   const z=h>5?4.23:1.02;
   withFinish(1,()=>quad(front(-4.6,z),front(2.6,z),front(2.6,z+1.5),front(-4.6,z+1.5),shade))
  }else{
   for(const k of [-1,1]){
    const f=(u,z)=>axis(x,y,k*u,k*(d*.5+.075),a,z);
    withFinish(1,()=>quad(f(-w*.43,1.1),f(w*.43,1.1),f(w*.43,h-.9),f(-w*.43,h-.9),shade))
   }
  }
  reserve(x,y,w*.5,d*.5,a);
 }
 // Rows flanking the northern courtyard and the long buildings along the
 // diagonal at the south. Each endpoint is measured in plan coordinates.
 function row(u,v,s,t,b=4.2,h=8.5){
  const dx=X(s)-X(u),dy=Y(t)-Y(v);
  hip((X(u)+X(s))/2,(Y(v)+Y(t))/2,hypot(dx,dy),b*my,atan2(dy,dx),h,choose(roofTiles));
 }
 for(const unit of [
  [309,294,321,294],[309,301,320,301],[324,291,324,302],[331,291,331,301],
  [338,291,338,301],[345,291,345,301],[348,292,359,292],[353,298,359,298],
  [309,307,326,307],[321,314,327,314],[331,304,331,314],[338,304,338,314],
  [342,305,359,305],[345,311,357,311],[313,322,313,329],[319,319,332,319],
  [318,326,332,326],[352,316,352,332],[358,315,358,332],[347,339,347,353],
  [352,341,362,341],[353,348,362,348],[356,353,362,353],
  [296,423,313,423],[294,430,308,430],[301,445,301,467],[309,444,309,467],
  [325,421,338,421],[324,428,324,439],[334,428,334,439],[350,426,350,440],
  [357,427,357,442],[328,451,350,453],[330,458,352,460],[294,473,316,473],
  [294,480,317,480],[332,472,352,475],[331,479,350,482],[295,488,317,488],
  [294,496,317,496],[294,502,317,502],[294,518,316,518],[329,489,348,491],
  [330,496,347,498],[329,503,346,505],[292,522,292,532],[297.5,523,297.5,531],
  [300,525,314,525],[301,531,311,531],[307,539,312,536],[299,546,306,555],
  [322,532,332,523],[323,539,335,529],
  [251,611,270,611,4.9],[249,614,249,627.4,5],[250,631,267,641,5],
  [263,619,272,627,5],[273,614,284,623,5],[283,629,272,639,5],
  [252,645,252,660],[260,648,260,659],[248,672,248,689],[256,669,256,684],
  [267,668,277,668],[267,674,278,674],[265,684,277,684],[265,690,277,690],
  [249,710,279,710],[252,713,252,728],[269,713,269,729],[269,731,269,740],
  [247,743,267,743],[282,715,291,728],[290,717,300,732],
  [300,733,311.5,750],[312,751,323,768],[292,733,304,752],[305,754,314,766],
  [289,748,289,765],[298,751,298,767],[248,755,248,768],[255,768,285,768],
  [255,774,287,774],[295,774,326,774],[245,788,268,788]
 ])row(...unit);
 // Sample tangents in metres so parcel depths stay consistent on curves.
 // Sides are relative to the direction of travel along each polyline.
 const street=(path,side=0,width=7.4,turnaround=false)=>{
  const c=new T.CatmullRomCurve3(path.map(([u,v])=>new T.Vector3(X(u),Y(v),0)));
  const length=c.getLength(),n=Math.ceil(length/7);
  const station=t=>{
   const {x,y}=c.getPointAt(t),tan=c.getTangentAt(t);
   return [x,y,atan2(tan.y,tan.x)]
  };
  let prev;
  const z=.162+.0013*roads.length;
  for(let j=0;j<=n;j++){
   const [x,y,a]=station(j/n);
   const strip=[axis(x,y,0,-width*.5,a,z),axis(x,y,0,width*.5,a,z)];
   if(prev)withFinish(3,()=>quad(prev[0],strip[0],strip[1],prev[1],0xa7a499));
   prev=strip
  }
  roads.push({station,length,side,n,width});
  // The short branches against the canal and the two paired courts are
  // cul-de-sacs. Round their ends and keep the turning heads clear.
  if(turnaround){
   const [x,y]=station(1),r=6.25;
   const p=t=>[x+r*cos(t),y+r*sin(t),z];
   withFinish(3,()=>{
    for(let i=0;i<24;i++)tri([x,y,z],p(i*PI/12),p((i+1)*PI/12),0xa7a499);
   });
   reserve(x,y,r,r,0);
  }
 };
 street([[279,410],[280,490],[282,543],[297,566],[285,587],[286,603],[298,626],[286,646],[283,672],[285,699],[307,733],[337,779]],0,11);
 street([[320,441.4],[321,482],[321,514],[315,536],[326,549],[347,571],[363,587],[378,600],[399,605],[410,604]],0,9.2);
 street([[296,566],[327,545],[352,525],[359,498],[364,459],[369,410]],0,8.9);
 street([[402.3,420],[410,441],[416,464],[417,493],[401,527],[400,558],[404,577],[410,606],[410,635],[406,654],[397,681],[397,701.55]],0,8.5);
 street([[368,421],[386,421],[410,420],[423,423]],1,7.4,true);
 street([[366,444],[388,444],[410.3,442]],2);
 street([[363.2,465],[389,465],[416,464]],2);
 street([[359,500],[388,500],[416,498]],2);
 street([[392,465],[392,481],[395,500]],2);
 street([[361,486],[372,480],[391.8,478]],2);
 street([[355.1,519],[391,519],[404.5,518]],-1);
 street([[399.5,535],[416,529],[422.8,531]],-1,7.4,true);
 street([[399.4,539],[387,538],[378,532]],-1,7.4,true);
 street([[399.4,549],[423.1,549]],2,7.4,true);
 street([[401.4,566],[423,565]],2,7.4,true);
 street([[405.6,584],[423,584]],2,7.4,true);
 street([[409.45,601],[423,600]],2,7.4,true);
 street([[410.7,619],[423,618]],2,7.4,true);
 street([[410,635],[423,637]],2,7.4,true);
 street([[406.7,651],[423,655]],2,7.4,true);
 street([[401.8,666],[422,673]],2,7.4,true);
 street([[396.8,684],[422.8,690]],2,7.4,true);
 street([[295.1,582.4],[300,587],[315,575],[332,564],[336.5,560.2]],2);
 street([[311.6,587.8],[317,594.1],[321.5,591.7],[332,584],[348.8,572.8]],2);
 street([[365.1,576],[372,582],[388,586],[406,587]],2);
 street([[365.1,576],[373,562],[383,565],[402.2,569]],-1);
 street([[286.25,604],[301,604],[325,601],[344,601],[364,597],[363,587]],0);
 street([[314,631],[333,632],[351,632]],0);
 street([[306,604],[313,617],[315,625],[312,634],[301,654],[301,674]],2);
 street([[325,601],[331,615],[333,627],[330,642],[320,657],[317,672]],2);
 street([[345,601],[351,617],[351,633],[346,648],[335,666]],2);
 street([[364,597],[369,617],[368,640],[364,653],[355,671]],2);
 street([[410.75,625],[385,625]],2,7.4,true);
 street([[368,639],[386,642],[407,650]],2);
 street([[363.6,654],[383,660],[401.8,666]],2);
 street([[355,671],[381,678],[396.9,683]],2);
 street([[300.9,675],[320,672],[334.4,700]],2);
 street([[335,666],[341,671],[350,695]],2);
 street([[301,674],[300,688],[310,711]],2);
 street([[298,719],[321,706],[350,695],[370,696],[399,702],[410,708],[404,721],[400,735],[405,750],[403,765],[398,779]],0,9.1);
 street([[319,730],[332,720],[344,714],[362,710]],2,7.4,true);
 street([[335,749],[350,741],[363,731]],2,7.4,true);
 street([[342.5,758.3],[353,751],[366,746],[386,742],[400.65,738]],2);
 street([[404.7,720],[393,716],[379,713]],2,7.4,true);
 street([[401,742],[423.2,742]],2,7.4,true);
 street([[403,765],[423,765]],2,7.4,true);
 street([[349.1,764],[381,763],[404,761]],2);
 street([[353,779],[350,766],[342.5,758.3],[335,749],[319,730],[310,710.8]],1);
 // Complete the streets wrapping the courtyard blocks and place the
 // northwest intersections on the traced parkway and arterial endpoints.
 street([[244,410],[279,410],[318,410],[369,410],[391,409]],0,11.1);
 street([[245,779],[287,779],[333,779]],0,13);
 street([[279.5,440.7],[294,441.4],[320,441.4],[342,445.3],[365.6,444]],0,6.5);
 street([[295.1,582.4],[304.8,592.6],[311.6,587.8]],0,7.4);
 street([[310.9,578.1],[311.6,587.8]],0,7.4);
 // Index buildings and road segments by their bounding circles. Test
 // both pairs of local axes before placing a neighbour around a bend.
 function reserve(x,y,w,d,a){
  const c=cos(a),s=sin(a),radius=hypot(w,d);
  const box=[x,y,w,d,c,s];
  for(let i=Math.floor((x-radius)/48);i<=Math.floor((x+radius)/48);i++)
   for(let j=Math.floor((y-radius)/48);j<=Math.floor((y+radius)/48);j++){
    const k=i+1024*j;
    if(!zones.has(k))zones.set(k,[]);
    zones.get(k).push(box)
   }
 }
 function vacant(x,y,w,d,a){
  const c=cos(a),s=sin(a);
  const key=Math.floor(x/48)+1024*Math.floor(y/48);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const near=zones.get(key+i+1024*j);
   if(!near)continue;
   for(const [u,v,W,D,C,S] of near){
    const dx=x-u,dy=y-v,co=Math.abs(c*C+s*S),si=Math.abs(c*S-s*C);
    if(Math.abs(dx*c+dy*s)<w+W*co+D*si&&Math.abs(dy*c-dx*s)<d+D*co+W*si&&
       Math.abs(dx*C+dy*S)<W+w*co+d*si&&Math.abs(dy*C-dx*S)<D+d*co+w*si)return false
   }
  }
  return true
 }
 for(const {station,n,width,length} of roads){
  for(let i=0;i<n;i++){
   const [x,y,a]=station((i+.5)/n);reserve(x,y,length/(2*n)+.5,width*.5+1,a)
  }
 }
 const plantings=[];
 for(const {station,length,side,width} of roads){
  if(!side)continue;
  const count=Math.max(1,Math.round(length/19.4));
  for(const k of side===2?[-1,1]:[side]){
   for(let j=0;j<count;j++){
    const [x,y,a]=station((j+.46+.1*rnd())/count);
    const d=13.6+rnd()*2.9,w=13.3+rnd()*2.6,setback=16.6+rnd()*1.6;
    const [u,v]=axis(x,y,0,k*setback,a),r=hypot(w,d)*.5;
    if(u+r>X(424)||v+r>Y(775)||v-r<Y(416)||!vacant(u,v,w*.5+.7,d*.5+.9,a))continue;
    hip(u,v,w,d,a,(rnd()<.64?3.72:6.5)+rnd()*.64,choose(roofTiles),-k);
    // Match the randomized facade setback, including homes on bends.
    const front=setback-d/2,kerb=width/2-2;
    const [i,l]=axis(x,y,k*3.5,k*(front+kerb)/2,a);
    withFinish(3,()=>flat(i,l,3.6,front-kerb+.48,0xb3aa9b,a,.111));
    if(rnd()<.88)plantings.push(axis(x,y,-k*6.3,k*7.65,a));
   }
  }
 }
 for(const [x,y] of plantings){
  if(vacant(x,y,1.83,1.83,0))tree(x,y,.9+rnd()*.76)
 }
 // Larger trees along the park and in the spaces behind the apartments.
 for(const [l,t,r,b,n] of [
  [331,524,386,557,102],[365,729,393,743,23],[320,704,361,729,28],
  [287,418,361,515,105],[285,527,325,560,35],[247,610,289,690,35],
  [352,418,422,518,73],[297,610,404,700,87],[375,549,420,649,72]
 ]){
  for(let j=0;j<n;j++){
   const x=X(l+(r-l)*rnd()),y=Y(t+(b-t)*rnd());
   if(vacant(x,y,3.5,3.5,0))tree(x,y,1.06+rnd()*.83)
  }
 }
 for(let i=0;i<145;i++){
  const u=367+rnd()*52,v=316+rnd()*79;
  if(v<378-(u-407)*.51&&!(u<370&&v>378))tree(X(u),Y(v),1.15+rnd()*1.28);
 }
 // The wooded edge sweeps past the track to the creek. Taper the
 // planting where this part of the model blends back into the aerial.
 for(let i=0;i<20;i++)for(let j=0;j<15;j++){
  const u=546+(i+rnd())*5.18,v=801+(j+rnd())*4.96;
  const edge=801+76*((650-u)/105)**2.82;
  if(v<edge||u>633+rnd()*17)continue;
  tree(X(u),Y(v),1.84+rnd()*1.17);
 }
}
