// Horizon Bay, Tempe. Roof, courtyard, garage and road axes follow the
// existing Novus property, with east along +X and south along +Y. Heights
// and bay spacing were fitted to the CBRE photos and Novus panoramas.
export function tempe(api,assets){
 const {T,axis,rect,tri,quad,slab,disk,link,tree,shrub,signage,lampPool,motorcar,
  atelier,marks,rnd,withFinish:finish}=api;
 const {cos,sin,PI,hypot,atan2}=Math,TAU=2*PI,pair=[-1,1];
 const beam=atelier(0,0).beam;
 const pale=0xe8e0cf,pewter=0x88929e,alum=0xc8d0d3,
  slate=0x525f71,rail=0x2f3540,iron=0x393c40,bronze=0x84735c,
  brick=0xd67948,brick2=0xc67444,brick3=0xd88754,ash=0xafa695,stone=0xc6b49a,
  road=0x626265,paver=0xbda98e,tan=0xc7b697,turf=0x80a441,dry=0xb8a582;
 const roof=15.449,returnRoof=15.22,grade=.32,front=10.385,bay=9.229;
 const mark=(x,y,w,d,k=.71,a=0)=>marks.push([x,y,w,d,k,a]);
 const box=(x,y,w,d,z,h,c,f=9,a=0,top=c)=>finish(f,()=>slab(x,y,w,d,z,h,c,a,top));
 const pad=(x,y,w,d,z,c,f=3,a=0)=>box(x,y,w,d,z,0,c,f,a);
 const line=(A,B,w,z,c,f=9)=>finish(f,()=>link(...A,...B,w,c,z));
 const post=(x,y,z,r,h,c,f=7,n=10)=>finish(f,()=>disk(x,y,r,r,z,h,c,0,c,n));
 const rod=(A,B,r,c,n=5,f=7)=>finish(f,()=>beam(A,B,r,c,n));
 const polygon=(P,z,c,f)=>{
  const V=P.map(([x,y])=>new T.Vector2(x,y));
  const points=P.map(t=>[...t,z]);
  finish(f,()=>{for(const [i,j,k] of T.ShapeUtils.triangulateShape(V,[]))tri(points[i],points[j],points[k],c)});
 };
 // A point on the facade is given by its run, outward distance and height.
 function wall(x,y,a=0){
  const p=(u,v,z)=>axis(x,y,u,v,a,z);
  const b=(u,v,w,d,z,h,c,f=9,top=c)=>{
   const [X,Y]=p(u,v,0);box(X,Y,w,d,z,h,c,f,a,top)
  };
  const panel=(u,v,w,z,H,c,f=9)=>{
   finish(f,()=>quad(p(u-w/2,v,z),p(u+w/2,v,z),p(u+w/2,v,z+H),p(u-w/2,v,z+H),c))
  };
  const shaft=(u,v,z,r,h,c,f,n)=>post(...p(u,v,z),r,h,c,f,n);
  const r=(A,B,d,c,n,f)=>rod(p(...A),p(...B),d,c,n,f);
  const shadow=(u,v,w,d,k)=>mark(...p(u,v,0).slice(0,2),w,d,k,a);
  const text=(s,u,v,z,w,h,c)=>signage(s,...p(u,v,z),w,h,a,c);
  return {p,b,panel,shaft,r,shadow,text}
 }
 // Dark framing, multiple setback depths and varied reflected sky colour
 // let the curtain wall turn the corner without a pasted-on photograph.
 function windows(W,L,R,z,Z,n,offset=0,light=false,unit=0,clear=false){
  const {panel,b}=W,d=(R-L)/n;
  const tints=z<2?[0x465553,0x57635e,0x43515b,0x414e52,0x505858]:
   light?[0x496972,0x477484,0x557d89,0x4b737e,0x446a74]:
    [0x123e8a,0x173f7c,0x153575,0x194772,0x204d89];
  for(let j=0;j<n;j++){
   const m=L+d*(j+.5);
   panel(m,offset,d,z,Z-z,tints[(j*11+Math.floor(j*.39))%5],clear?17:13);
   if(!clear&&z<=2&&Z<5){
    // Transparent outer pane and the darker glass return sit on separate
    // planes. Their reflections change as the camera passes the corner.
    panel(m,offset+.017,d-.045,z+.065,Z-z-.16,light?0x618181:0x496171,17);
    if(j%5===2||j%8===4)panel(m,offset+.009,d-.126,z+.611,.026,0x62716a,9);
   }
   if(z>2){
    if(!clear&&unit>=0)panel(m,offset+.008,d-.036,Z-.396,.383,light?0x374655:0x202e43,13)
   }else{
    // Discrete kick plates and internal blinds in the foot glass.
    panel(m,offset+.006,d-.022,z+.01,.079,rail,7);
    if(unit&&j%6===2)panel(m,offset+.008,d-.081,Z-.573,.555,0x53606c,13)
   }
  }
  const frame=light?0x98a6ab:z<2?0x30383b:0x536477;
  for(let j=0;j<=n;j++){
   const u=L+j*d;
   b(u,offset+.033,.05,.085,z,Z-z,frame,7);
   if(z>2&&j%3===0){
    b(u,offset+.092,.102,.114,z,Z-z,light?alum:pewter,7);
    b(u,offset+.145,.034,.026,z,Z-z,light?0xecf1f0:0xb2bbc3,7);
   }
  }
  b((L+R)/2,offset+.033,R-L,.103,z,.054,rail,7);
  b((L+R)/2,offset+.033,R-L,.103,Z-.057,.057,rail,7);
  if(z>2)for(let j=1;j<=(unit||3);j++){
   const h=Z-j*.536;
   if(h<=z+.219)continue;
   b((L+R)/2,offset+.059,R-L,.051,h,.034,light?alum:pewter,7)
  }
 }
 function fascia(W,L,R,v,d,z,h,c,n=0){
  const {b,panel}=W,m=(L+R)/2;
  b(m,v-d/2,R-L,d,z,h,c,7);
  for(let j=1;j<n;j++)panel(m,v+.003,R-L-.018,z+h*j/n,.022,rail,9);
  panel(m,v+.005,R-L,z,.033,rail,7);
  b(m,v-.084,R-L,.171,z+h-.044,.052,alum,7)
 }
 function pillar(W,u,w,z,Z,v,d,c=brick,light=true){
  W.b(u,v-d/2,w,d,z,Z-z,c,8);
  if(z<=grade){
   W.b(u,v-d/2,w+.025,d+.035,z,.065,stone);
   W.shadow(u,v-.41,w*1.27,d*1.25,.76);
  }
  if(light){
   W.b(u,v+.076,.334,.16,2.58,.253,iron,7);
   W.b(u,v+.115,.283,.091,2.557,.032,0xffdfae,18);
   lampPool(...W.p(u,v+.478,0).slice(0,2),2.47,.36);
  }
 }
 function canopy(W,u,w,d,z,f=slate,slatted=false){
  const {p,b,r}=W;
  if(slatted){
   const pitch=d/24;
   for(let j=0;j<24;j++){
    b(u,(j+.5)*pitch,w,pitch*.734,z+.024,.088,0x66717b,7);
    finish(7,()=>quad(p(u-w/2,j*pitch,z+.024),p(u+w/2,j*pitch,z+.024),
      p(u+w/2,(j+.768)*pitch,z+.024),p(u-w/2,(j+.768)*pitch,z+.024),rail));
   }
   b(u,.051,w,.118,z-.033,.189,rail,7);
  }else{
   b(u,d/2,w,d,z,.137,rail,7);
   finish(7,()=>quad(p(u-w/2,0,z),p(u+w/2,0,z),p(u+w/2,d,z),p(u-w/2,d,z),f));
  }
  const segments=slatted?3:Math.max(4,Math.round(w/1.32));
  for(let i=0;i<=segments;i++){
   const x=u-w/2+.052+(w-.104)*i/segments;
   b(x,d*.51,.098,d*1.015,z-.112,.229,slatted?pewter:alum,7);
   if(slatted||!i||i===segments){
    const height=slatted?2.837:2.338;
    r([x,.017,z+height],[x,d-.211,z+.132],.022,pewter);
    b(x,.063,.156,.117,z+height-.064,.132,iron,7)
   }
  }
  b(u,d+.012,w+.08,.122,z-.021,.198,f,7);
 }
 function entrance(W,u,w,z,zTop,outdoor=true){
  const {b,panel,r}=W;
  const edge=.934;
  for(const k of pair){
   const x=u+k*.487;
   panel(x,.041,edge,z,2.593,0x1a3446,13);
   b(x,.081,edge,.094,z,.169,pewter,7);
   b(x,.081,edge,.082,z+2.53,.091,pewter,7);
   for(let s of pair)b(x+s*.458,.092,.051,.106,z,2.61,alum,7);
   r([u+.131*k,.214,z+.781],[u+.131*k,.214,z+1.614],.019,alum,7);
   for(let h of [.826,1.57])r([u+.131*k,.101,z+h],[u+.131*k,.214,z+h],.014,alum);
   b(u+.488*k,.122,.686,.009,z+1.43,.032,0xb6c8cc,7)
  }
  panel(u,.035,2.063,z+2.594,zTop-z-2.594,0x334e67,13);
  b(u,.061,w,.094,zTop-.079,.081,iron,7);
  if(outdoor)canopy(W,u,w,3.32,zTop+.082);
 }
 // The lower roof steps in around the through-lobby. The two broad
 // roof planes have different datums and share only a short party edge.
 const westRoof=[[-59.65,-29.49],[14.358,-29.49],[14.358,12.38],[-59.65,12.38]];
 const eastRoof=[[14.358,-22.369],[19.609,-22.369],[19.609,-25.819],
  [59.397,-25.819],[59.397,30.25],[17.278,30.25],[17.278,5.437],[14.358,5.437]];
 function eave(points,z){
  polygon(points,z,0xe5e3dc,7);
  polygon(points,z-.504,0xcfab7b,9);
  for(let j=0;j<points.length;j++){
   const [x,y]=points[j],[a,b]=points[(j+1)%points.length];
   const F=wall(x,y,atan2(b-y,a-x)),w=hypot(a-x,b-y);
   F.panel(w*.5,0,w,z-.504,.504,slate,7);
   F.b(w*.5,.029,w+.065,.091,z-.542,.068,rail,7);
   F.b(w*.5,.031,w+.063,.102,z-.045,.062,pewter,7);
   if(w>9)F.b(w*.5,.381,w-.692,.146,z,.114,alum,7);
   for(let i=1;i<Math.ceil(w/3.89);i++)
    F.panel(w*i/Math.ceil(w/3.89),-.004,.015,z-.473,.408,rail,7);
  }
 }
 function floor(x,X,y,Y,z,h,under,top=slate){
  box((x+X)/2,(y+Y)/2,X-x,Y-y,z,h,slate,7,0,top);
  pad((x+X)/2,(y+Y)/2,X-x,Y-y,z-.002,under,9)
 }
 function westWing(){
  const S=wall(0,front),W=wall(-57.62,0,PI/2),N=wall(0,-26.712,PI);
  const north=-26.712,step=-3.526,end=12.873,pier0=-52.379;
  const piers=Array.from({length:8},(_,j)=>pier0+bay*j);
  // A narrower footprint below each storey leaves the plinth, glazed
  // box and upper return legible even from the ends of the building.
  const gx=-53.04,gy=8.825,tx=-56.279,ty=9.189;
  eave(westRoof,roof);
  floor(gx,end,-26.114,gy,.292,.036,ash,0x746e64);
  floor(-52.83,end,-26.571,10.123,3.377,1.497,0x736755);
  floor(-57.127,-52.836,-26.153,10.046,3.971,.777,0xbe9564);
  floor(-57.608,-43.367,-26.697,10.367,4.759,.297,slate,0x47535a);
  floor(-57.603,end,-26.69,10.345,9.746,.339,0x45515a,0x434a53);
  floor(-57.592,end,-26.672,10.29,14.497,.431,0x252b2f,rail);
  // Columns and an interior core are visible beyond the clear portions
  // of the curtain wall, particularly beneath the projecting corner.
  box(-19.286,-8.654,48.768,23.631,.33,14.165,0x142333,13);
  for(const x of piers)for(const y of [-24.358,6.452]){
   box(x,y,.349,.349,.317,14.186,0x495052,7);
   box(x,y,.479,.479,3.189,.198,rail,7);
  }
  for(const y of [-17.179,-8.561,.925])box(-49.917,y,.283,.283,.317,14.179,0x29343b,7);

  // The brick piers stop at three different heights on the garden side.
  // The lower projecting box turns the corner towards the western walk.
  windows(S,gx,end,grade,3.387,43,gy-front,false,0,true);
  windows(S,-57.62,piers[1]-.585,5.079,8.194,9,-.064,false,5,true);
  windows(S,-57.62,piers[1]-.585,8.394,9.742,9,-.064,false,-1);
  windows(S,piers[1],end,5.192,8.28,36,-.947,false,5);
  windows(S,tx,end,10.058,14.501,45,ty-front,false,4);
  fascia(S,-57.619,piers[1],.008,.317,4.719,.393,slate);
  fascia(S,-57.619,piers[1],.006,.323,9.736,.39,slate);
  fascia(S,pier0,end,-.097,.891,3.365,1.851,slate,5);
  fascia(S,piers[1],end,-.101,.871,8.237,1.804,slate,5);
  S.b((-57.61+piers[1])*.5,.133,piers[1]+57.61,.514,8.178,.189,rail,7);
  S.b(-50.32,.173,14.601,.569,8.333,.048,pewter,7);
  S.b(-21.741,-.849,69.063,.912,12.195,.114,rail,7);
  S.b(-22.41,-.233,70.567,.591,14.448,.401,rail,7);
  for(let j=1;j<piers.length;j++){
   const x=piers[j],short=j<4;
   pillar(S,x,1.166,.287,short?9.801:roof-.501,.037,short?1.866:2.13,[brick2,brick,brick3][j%3]);
   if(short){
    S.b(x,-.813,.131,.776,10.033,4.507,pewter,7);
    S.b(x,-.438,.073,.062,10.037,4.482,alum,7)
   }
   const m=x-bay/2;
   S.b(m,-.804,.116,.741,10.079,4.491,pewter,7);
   S.b(m,-.396,.075,.143,10.078,4.498,rail,7);
   if(j>1){
    S.b(m,-.799,.109,.342,5.215,3.011,slate,7);
    S.b(m,-1.391,.142,.483,.322,3.04,rail,7)
   }
  }
  // Deep reveals at both ends of the first-floor west glass.
  pillar(S,pier0,1.341,grade,4.756,.052,1.642,brick,false);
  S.b(pier0+.183,.131,.365,.154,3.328,.331,rail,7);
  S.b(-54.956,-.339,4.413,.373,3.944,.668,slate,7);
  S.text('1337',-56.058,-.134,4.296,1.037,.328,0xfffff3);
  S.b(pier0,-.852,.196,.642,10.086,4.437,pewter,7);
  S.b(pier0,-.52,.226,.062,10.086,4.429,rail,7);
  // A glazed return closes the end of the cantilever at the second pier.
  windows(wall(piers[1],0,-PI/2),-10.333,-9.411,5.179,9.748,1,0,false,4);
  const lowW=wall(gx,0,PI/2);
  windows(lowW,-26.107,gy,grade,3.964,23,0,false,0,true);
  entrance(lowW,-6.087,2.817,grade,3.779,false);
  pillar(W,-26.008,1.471,.29,3.965,-57.612-gx,1.686,brick2,false);
  fascia(W,-26.152,10.038,-.472,.325,3.958,.691,slate);
  W.text('1337',-25.312,-.446,4.286,1.038,.332,0xfffff3);
  // The Novus end-on panorama shows eight screen bays below and five
  // cross-braced bays above. The last three upper bays turn in twice.
  windows(W,north,front,5.079,8.199,24,-.058,false,5,true);
  windows(W,north,front,8.396,9.749,24,-.058,false,-1,true);
  windows(W,north,step,10.075,14.537,15,-.061,false,4,true);
  windows(W,step,ty,10.075,14.537,8,-1.341,false,4);
  windows(wall(0,step),-57.578,tx,10.075,14.537,1,0,false,4,true);
  fascia(W,north,front,.001,.369,4.719,.393,slate);
  fascia(W,north,front,.003,.371,9.727,.399,slate);
  W.b(-8.163,.114,37.192,.522,8.177,.204,rail,7);
  W.b(-8.166,.144,37.172,.573,8.342,.056,pewter,7);
  W.b(-8.164,-.158,37.18,.388,14.45,.436,rail,7);
  W.b(2.841,-1.054,12.807,.731,12.195,.114,rail,7);
  W.b(step,-.59,.377,1.824,12.195,.114,rail,7);
  for(let j=1;j<=7;j++){
   const y=north+(step-north)*j/5,top=j>5?9.822:14.929;
   W.b(y,.145,.099,.516,4.675,top-4.675,rail,7);
   W.b(y,.414,.042,.04,4.695,top-4.71,pewter,7);
   if(j<=5)for(const s of pair){
    W.r([y-2.319+s*2.212,.052,10.16],[y-2.319-s*2.212,.052,14.447],.019,alum);
    W.b(y-2.319+s*2.212,.073,.106,.136,10.129,.091,alum,7)
   }
  }
  // North frontage and the narrow return facing the glazed link.
  windows(N,-end,-gx,grade,3.403,43,-.606,true,0,true);
  windows(N,-end,43.178,5.189,8.262,36,-.779,true,5);
  windows(N,-end,43.178,10.054,14.516,36,-.811,true,5);
  fascia(N,-end,43.194,-.069,.854,3.365,1.854,pewter,5);
  fascia(N,-end,43.194,-.068,.852,8.233,1.836,pewter,5);
  windows(N,43.178,57.619,5.066,9.742,9,-.041,false,5,true);
  windows(N,43.178,57.619,10.069,14.519,9,-.043,false,4,true);
  for(const h of [4.713,9.731])fascia(N,43.178,57.624,.017,.364,h,.403,slate);
  for(let j=1;j<piers.length;j++)pillar(N,-piers[j],1.166,.29,roof-.52,.292,1.167,brick2);
  N.b(22.356,-.168,70.469,.408,14.486,.401,rail,7);
  const E=wall(end,0,-PI/2);
  for(const [L,R] of [[-10.329,-5.342],[21.762,26.663]]){
   windows(E,L,R,grade,14.532,3,0,true,4);
   for(const h of [3.358,8.244])fascia(E,L,R,.171,.348,h,1.834,slate,5);
   E.b((L+R)/2,0,R-L,.395,14.437,.463,rail,7)
  }
 }
 function eastWing(){
  const wx=19.854,ex=57.17,north=-23.47,south=28.205;
  const W=wall(wx,0,PI/2),S=wall(0,south),N=wall(0,north,PI),E=wall(ex,0,-PI/2);
  const z1=3.362,z2=5.192,z3=8.228,z4=10.02,head=14.683;
  const split=4.668,corner=25.438,outer=59.132,back=50.824;
  eave(eastRoof,returnRoof);
  // The end glass is recessed behind both bands of silver cladding.
  // Side fins and slotted returns cast separate shadows below the eave.
  floor(wx,ex,north+.71,south-.859,.284,.044,ash,0x7b7469);
  for(const [z,h,c] of [[z1,.303,0x705236],[z3,.267,0x4b555b]]){
   floor(wx,back,north,south,z,h,c,pewter);
   floor(back,ex,-split,south,z,h,c,pewter)
  }
  floor(wx,ex,north,south,head-.19,.215,rail,rail);
  box(38.316,1.327,26.428,37.391,.315,14.286,0x283c45,13);
  for(const x of [21.83,55.434])for(let j=0;j<6;j++)
   box(x,22.814-bay*j,.379,.379,.321,head-.31,0x484e50,7);
  const surround=(F,l,r,groundL,groundR,offset=0)=>{
   const count=Math.round((r-l)/1.523);
   windows(F,groundL,groundR,grade,z1,Math.round((groundR-groundL)/1.514),offset,true,0,true);
   windows(F,l,r,z2,z3,count,-.122,true,4);
   windows(F,l,r,z4,head,count,-.122,true,6);
   fascia(F,l-.063,r+.056,.057,.457,z1,1.846,0x9da9ae,5);
   fascia(F,l-.063,r+.056,.059,.453,z3,1.817,0xa9b3b7,5);
   F.b((l+r)/2,-.096,r-l,.523,head-.165,.241,rail,7)
  };
  surround(W,5.398,south,5.401,south-.859,-.172);
  surround(W,north,-21.927,north+.71,-21.927,-.169);
  for(const u of [13.583,13.583+bay])pillar(W,u,1.223,.297,head,.232,1.279,brick3);
  windows(S,wx,ex,grade,z1,24,-.859,true,0,true);
  windows(S,wx,ex,z2,z3,24,-.636,true,4);
  windows(S,wx,ex,z4,head,24,-.16,true,6);
  fascia(S,wx+.081,ex+.062,.057,.944,z1,1.859,0x756555,5);
  fascia(S,wx+.081,ex+.062,.057,.746,z3,1.814,0xa5b0bb,5);
  S.b((wx+ex)/2,-.076,ex-wx,.457,head-.165,.235,rail,7);
  for(let j=0;j<4;j++){
   const u=26.116+bay*j;
   S.b(u,-.293,.176,.783,z2+.021,z3-z2-.023,0xe0e8e8,7);
   S.b(u,-.081,.086,.351,z4,head-z4,slate,7);
   // Each folded screen has a narrow return and three horizontal rails.
   for(let k=0;k<3;k++){
    const x=u-.856+k*.839;
    S.b(x,-.328,.089,.773,z2+.03,z3-z2-.05,alum,7);
    S.panel(x,-.016,.764,z2+.049,z3-z2-.074,0xb6cbce,17);
   }
   for(let k=1;k<4;k++)S.b(u,.046,2.499,.113,z2+k*.736,.041,alum,7)
  }
  for(let j=1;j<25;j++){
   const u=wx+(ex-wx)*j/25;
   S.b(u,-.011,.055,.391,z4+.095,head-z4-.198,pewter,7)
  }
  for(const u of [35.054,44.282,53.508])pillar(S,u,1.251,grade,z1,-.589,1.467,brick,false);
  surround(N,-ex,-wx,-ex,-wx,-.699);
  for(let k=0;k<4;k++)pillar(N,-(23.717+k*bay),1.211,.293,head,.245,1.581,brick2);

  // The short end of the eastern frontage has a two-storey projecting
  // bay. Its long, uninterrupted panes and X rods differ from the
  // closely spaced sun screens on the courtyard end.
  surround(E,-south,split,-south+.859,split,-.13);
  for(const u of [split,split-bay,split-2*bay,split-3*bay])pillar(E,u,1.156,.304,head,.288,1.656,brick2);
  const F=wall(outer,0,-PI/2),A=wall(0,-corner,PI);
  const upper=(P,l,r,count)=>{
   for(const z of [4.808,9.729]){
    windows(P,l,r,z+.389,z+4.915,count,-.053,true,-1,true);
    fascia(P,l,r,.063,.326,z,.441,slate);
    P.b((l+r)*.5,.044,r-l,.158,z+2.648,.071,pewter,7)
   }
   P.b((l+r)/2,.063,r-l,.215,14.275,.399,slate,7)
  };
  for(const [z,h] of [[4.804,.363],[9.728,.431]]){
   floor(back,ex,north,-split,z,h,slate,0x687677);
   floor(ex,outer,-corner,-split,z,h,slate,0x687677);
  }
  floor(ex,outer,-corner,-split,14.49,.227,rail,rail);
  upper(F,split,corner,14);
  upper(A,-outer,-ex,2);
  upper(wall(ex,0,PI/2),-corner,north,2);
  upper(wall(0,-split),ex,outer,2);
  for(const u of [split+6.81,split+16.039])F.b(u,.018,.344,.388,4.802,9.814,slate,7);
  for(const z of [5.278,10.195])for(const k of pair)
   F.r([split+11.425+4.363*k,.151,z],[split+11.425-4.363*k,.151,z+4.061],.027,pewter);
  floor(ex-.294,outer-.151,-21.92,-split,4.28,.517,0x68605b,slate);
  E.b(13.53,-.289,17.684,.815,4.23,.581,rail,7);
  windows(E,split,21.345,grade,4.263,11,-.087,true,0,true);
  pillar(E,21.918,1.158,grade,4.286,.148,1.463,brick,false);
  windows(E,22.462,23.431,grade,4.915,1,-.087,true,0,true);
  F.text('1337',21.004,-.119,4.521,1.021,.313,pale);
  entrance(E,-2.41,4.413,grade,3.033);

  // Double-height glazed link. Its glass sits behind the brick returns.
  // Three slatted bays and four slender stays shelter the garden doors.
  const left=12.873,mid=(wx+left)/2,w=wx-left;
  const L=wall(0,5.344),R=wall(0,-21.93,PI);
  floor(left,wx,-21.941,5.361,.292,.036,stone,stone);
  floor(left,wx,-21.943,5.359,9.728,.381,rail,slate);
  floor(left,wx,-21.94,5.357,14.481,.223,rail,rail);
  for(const [F,x] of [[L,mid],[R,-mid]]){
   windows(F,x-w/2,x+w/2,grade,9.743,6,.005,false,0,true);
   windows(F,x-w/2,x+w/2,10.045,14.523,6,.003,false,-1,true);
   for(const h of [2.935,4.78,7.212,9.72,12.231]){
    F.b(x,.075,w,.121,h,h===9.72?.323:.078,rail,7)
   }
   for(let j=-2;j<=2;j++)F.r([x+j*w/6,.076,8.121],[x+(j+.693)*w/6,.076,9.737],.011,pewter,4);
   entrance(F,x,5.571,grade,3.178,false);
   for(const k of pair){
    F.b(x+3.343*k,.193,.318,.494,.322,14.298,brick2,8);
    F.b(x+2.811*k,.106,.104,.194,grade,9.404,slate,7);
    F.b(x+1.414*k,.729,.121,.147,.31,1.108,rail,7)
   }
   canopy(F,x,5.571,F===L?5.586:3.844,4.664,slate,true);
  }
 }
 function rooftops(){
  // The external parapet follows the small jogs around both lobby ends.
  for(let j=1;j<=21;j++)pad(-59.65+j*3.334,-8.555,.021,41.002,roof+.004,0xc7c7bf,9);
  for(let j=1;j<=11;j++)pad(19.609+j*3.334,2.219,.023,55.118,returnRoof+.004,0xc7c7bf,9);
  for(let j=0;j<5;j++){
   box(-58.571,-24.611+j*8.047,.291,.337,roof,.119,pewter,7);
   box(58.277,-21.576+j*11.536,.289,.331,returnRoof,.117,pewter,7)
  }
  // The high orange screen is one L, with a separate return around the
  // small southern unit. Its horizontal ribs are visible from the lawn.
  const edge=[[-17.399,-22.477],[45.463,-22.477],[45.463,16.046],
    [31.514,16.046],[31.514,5.478],[-17.399,5.478]];
  for(let i=0;i<edge.length;i++){
   const [x,y]=edge[i],[X,Y]=edge[(i+1)%edge.length];
   const W=wall(x,y,atan2(Y-y,X-x)),w=hypot(X-x,Y-y);
   W.b(w/2,0,w+.112,.224,15.164,3.791,0xcb7343,9);
   W.b(w/2,0,w+.176,.296,18.939,.088,brick2,7);
   for(let j=0;j<22;j++){
    const h=15.43+j*.158;
    W.b(w/2,-.116,w+.048,.066,h,.041,0xa75430,9)
   }
   for(let j=0;j<Math.ceil(w/3.11);j++)W.b(.053+j*3.107,.153,.087,.113,15.293,3.636,slate,7)
  }
  box(38.521,5.462,13.735,.189,returnRoof,3.59,0xb7613c);
  box(38.516,5.462,13.887,.251,18.774,.07,brick2,7);
  box(14.01,-8.555,62.565,27.635,returnRoof,.287,0x918e83,7,0,0xe1ded6);
  // Unit footprints, fan banks and the squared-off service run follow
  // the built-property aerial. Individual service lines are estimates.
  const curb=(x,y,w,d,z,h)=>{
   box(x,y,w+.228,d+.228,z,.178,rail,7);
   box(x,y,w,d,z+.165,h,pewter,7,0,alum);
   for(const s of pair)for(let j=0;j<4;j++)
    box(x+s*(w*.5+.014),y,.087,d*.893,z+.35+j*.201,.06,slate,7);
   return z+.165+h
  };
  for(const [x,y,w,d,h,rows] of [[16.479,-8.337,8.191,9.139,1.741,3],[30.539,-8.296,10.609,8.468,1.681,1]]){
   const top=curb(x,y,w,d,15.517,h);
   for(let j=0;j<rows;j++)for(let k of pair){
    const u=x+k*1.991,v=y+(j-1)*2.871;
    post(u,v,top,1.267,.073,rail,7,16);
    post(u,v,top+.072,.255,.091,pewter,7,8);
    for(let n=0;n<5;n++)box(u,v,2.482,.044,top+.081,.044,pewter,7,n*PI/5);
   }
   if(rows===1){
    box(x,y+1.49,8.428,4.542,top,.165,0xbbbebd,7,0,0xd8d9d5);
    for(let j=-3;j<=3;j++)box(x+j*1.077,y+1.49,.045,4.53,top+.161,.053,pewter,7)
   }
  }
  const south=curb(38.629,10.692,10.413,8.024,returnRoof,2.178);
  box(38.645,10.694,9.946,7.55,south,.136,0xbbbdbd,7,0,0xe5e6e1);
  for(let j=0;j<4;j++)box(34.914+j*2.522,10.692,.071,7.792,south+.125,.052,pewter,7);
  curb(-7.181,-10.685,7.336,7.874,15.518,1.415);
  curb(3.218,-5.745,6.116,4.754,15.515,1.274);
  for(const [x,y,w,d] of [[-10.453,-7.069,1.324,11.356],[-7.154,-1.939,7.746,1.181],
    [-.005,-3.036,6.799,.862],[7.118,-9.193,.918,13.314],[5.451,-15.449,4.128,1.133],
    [-6.438,-13.97,8.831,1.562]]){
   box(x,y,w,d,15.518,1.487,pewter,7,0,alum);
   for(let j=-1;j<=1;j++){
    if(w>d)box(x+j*w*.339,y,.083,d+.051,15.52,1.531,slate,7);
    else box(x,y+j*d*.339,w+.051,.083,15.523,1.532,slate,7)
   }
  }
 }
 // The walks flank the building datum. The lawn and its surrounding
 // landings sit lower, so that all three risers remain visible.
 function grounds(){
  polygon([[-91,5],[-88,-33],[-80,-73],[-73,-94],[0,-93],[86,-88],[154,-85],[154,95],
   [139,111],[91,111],[79,118],[65,113],[65,43],[-90,43]],.037,dry,6);
  // Run the west boundary walk along the garden and meet all four
  // crosswalks at the gravel edge instead of ending on the aerial tile.
  ribbon([[-76.7,-89],[-77.81,-72],[-84,-42],[-87.18,-6],[-87.18,37.397],
    [-83.12,37.397]],2.41,.273,stone,3);
  box(-21.436,-8.682,73.487,40.812,.035,.275,ash,3);
  box(38.455,2.311,40.66,55.79,.036,.277,stone,3);
  box(16.429,-2.014,8.839,62.424,.035,.267,stone,3);
  pad(-39.5,14.51,96,5.84,.235,stone,3);
  pad(-73,-6.096,28.5,2.45,.238,paver,3);
  pad(-58.914,-9.3,7.114,42.045,.269,stone,3);
  pad(-22.845,-30.875,76.617,5.273,.285,stone);
  pad(16.531,-39.236,6.04,30.83,.286,paver);
  pad(39,-27.954,44,5.459,.289,stone);
  pad(60.06,2.68,3.491,63.677,.285,paver);
  pad(66.34,2.304,10.24,5.612,.271,stone);
  pad(62.44,34.411,20.143,7.01,.273,stone);
  pad(40.36,32.308,46.83,5.69,.266,paver);
  pad(-11.872,37.397,152.634,5.496,.193,paver);
  // On the west side the walk forks either side of the glazed door and
  // reconnects with the garden path and the northern parking apron.
  const walk=[[-60.549,-30.596],[-66.467,-30.596],[-61.996,-7.623],
    [-62.516,-5.612],[-68.857,12.977],[-59.111,12.977]];
  for(const pts of [walk,[[-71.821,-6.096],[-52.817,-6.096]],
    [[-61.595,-8.628],[-58.67,-16.322]],[[-61.97,-5.807],[-58.8,6.711]]]){
   ribbon(pts,2.136,.281,0xc5b49d,3)
  }
  for(const [x,y] of [[-63.741,-7.491],[-63.869,-4.732],[-63.156,-12.383],
    [-64.657,-19.667],[-65.635,-25.034],[-63.818,.544],[-65.916,6.631]]){
   bollard(x,y,.24)
  }
  pad(-55.104,-6.113,5.212,2.471,.313,0xc8b8a0,3);
  // Staggered triangular planting beds on the west fork.
  for(const points of [[[-65.264,-26.877],[-62.789,-8.214],[-70.83,-9.341]],
    [[-71.097,-3.441],[-63.943,-3.916],[-68.869,9.163]]]){
   polygon(points,.181,0xa9967e,6);
   for(let j=0;j<23;j++){
    const p=(j*.2253)%1,q=(j*.5912)%1*(1-p);
    const xy=i=>points[0][i]*p+points[1][i]*q+points[2][i]*(1-p-q);
    shrub(xy(0),xy(1),.184,.377+(j%5)*.073,.288+(j%4)*.074,j%5?0:3)
   }
  }
  // The low benches curl around the gravel between the bike stands and
  // the through-lobby. The raised rim follows the same radii as the seat.
  function seat(start,end){
   const n=Math.ceil((end-start)*17),P=(j,r,z)=>{
    const a=start+(end-start)*j/n;
    return [15.731+cos(a)*r,28.71+sin(a)*r,z]
   };
   finish(9,()=>{
    for(let j=0;j<n;j++){
     quad(P(j,7.41,.719),P(j+1,7.41,.719),P(j+1,8.096,.719),P(j,8.096,.719),stone);
     for(const s of pair)quad(P(j,7.754+s*.342,.718),P(j+1,7.754+s*.342,.718),
       P(j+1,7.754+s*.218,.267),P(j,7.754+s*.218,.267),ash)
    }
    for(const j of [0,n])quad(P(j,7.412,.718),P(j,8.096,.718),P(j,7.972,.267),P(j,7.536,.267),ash)
   })
  }
  pad(9.017,23.924,9.277,12.128,.274,0x998675,6);
  seat(PI-.171,PI+.308);
  seat(PI+.432,PI+1.163);
  box(10.827,18.752,5.314,.352,.263,.971,stone,9,0,0xe0ceb5);
  box(10.839,19.19,5.327,.629,.346,.412,0xb59f84,9,0,stone);
  box(10.827,19.054,5.105,.395,.264,.133,bronze);
  box(17.962,17.573,.497,6.416,.266,.887,stone,9,0,pale);
  for(let j=1;j<=4;j++)box(17.705,14.374+1.275*j,.022,.019,.278,.861,ash);
  for(const [x,y,d] of [[12.972,10.447,.927],[18.29,11.791,1.217],[18.271,9.765,1.197]]){
   box(x,y,.888,d,.267,.488,0xbca688,9,0,stone);
   box(x,y,.791,d-.094,.756,.027,0x6b5849,6);
   for(const s of pair)shrub(x+.092*s,y+s*d*.211,.775,.639,.665,1)
  }
  for(const [x,y] of [[13.161,24.998],[14.058,15.944],[18.899,12.385]])bollard(x,y,.265);
  // Southern promenade, garden trails, paving headers and lawn.
  pad(-61.901,26.217,51.388,16.588,.137,turf,2);
  pad(-72.612,34.71,30.768,1.557,.274,turf,2);
  pad(-73.61,15.576,27.684,4.741,.244,0xaa987b,6);
  line([-88,8.51],[-52.32,15.77],1.91,.277,stone,3);
  line([-76.259,36.557],[-69.872,15.613],1.987,.276,stone,3);
  line([-64.481,16.196],[-54.613,35.341],2.153,.251,paver,3);
  line([-36.813,13.96],[-36.795,35.375],3.459,.228,stone,3);
  pad(-69.918,17.619,36.189,1.648,.27,paver);
  pad(-46.972,17.391,22.267,1.648,.272,paver);
  // This offset bend in the path meets the bollards at the two corners.
  ribbon([[-62.62,19.737],[-49.92,32.998],[-36.19,35.062]],1.438,.246,0xad9c80,3);
  pad(-23.796,26.116,22.891,16.74,.174,0x998b77,6);
  pad(-15.46,26.426,31.887,13.421,.184,0xc7b397,3);
  pad(-15.41,26.717,25.732,9.97,.192,turf,2);
  pad(-15.5,27.452,25.548,8.516,.196,0x91ab48,2);
  pad(-15.401,26.945,27.586,11.941,.186,0xccb490,3);
  pad(7.855,24.077,20.467,20.411,.259,paver,3);
  pad(16.239,32.336,6.73,7.035,.298,stone,3);
  for(const x of [-29.967,-2.151]){
   box(x,26.496,.248,13.685,.15,.393,ash,9,0,pale);
   box(x+Math.sign(x+15)*.221,26.488,.202,14.064,.157,.196,stone);
   for(let j=0;j<6;j++)pad(x,20.85+j*2.329,.254,.014,.545,bronze);
  }
  for(const [y,d,h] of [[33.199,.32,.389],[33.401,.118,.209],[31.832,.263,.102]]){
   box(-16.051,y,27.966,d,.148,h,stone,9,0,0xe0cfb4);
   for(let i=0;i<10;i++)pad(-29.78+i*3.079,y,.01,d+.003,.15+h,bronze);
  }
  box(-28.422,27.456,.23,8.982,.147,.111,stone,9,0,pale);
  // Terraced cast-stone seating interrupted by two short stairways.
  pad(-14.663,17.536,31.426,4.668,.535,stone,3);
  box(-14.591,16.149,31.299,2.357,.201,.33,ash,3,0,stone);
  for(const [l,r] of [[-30.091,-21.064],[-16.721,-9.898],[-5.166,-1.938]]){
   const x=(l+r)/2,w=r-l;
   for(let j=0;j<3;j++){
    const height=.538-j*.132;
    box(x,20.198+1.109*j,w,1.12,.133,height-.133,ash,3,0,0xd1b893);
    box(x,20.719+1.109*j,w,.145,height-.14,.152,stone,9,0,pale);
    mark(x,20.844+1.109*j,w*.61,.217,.55)
   }
  }
  for(const [l,r] of [[-21.064,-16.721],[-9.898,-5.166]]){
   const m=(l+r)/2;
   pad(m,20.615,r-l,1.955,.538,stone);
   for(let j=0;j<3;j++){
    const z=.527-j*.112;
    box(m,21.706+.418*j,r-l,.427,.135,z-.135,ash,3,0,pale);
    pad(m,21.866+.418*j,r-l,.057,z+.003,pewter,7);
   }
   for(const v of [l+.138,r-.138]){
    box(v,21.657,.264,2.621,.146,.722,pale,9);
    for(const j of [0,1,2])post(v,20.819+1.008*j,.842,.019,.71-.167*j,alum,7,7);
    rod([v,20.509,1.552],[v,20.824,1.552],.024,alum,6);
    rod([v,20.824,1.552],[v,22.857,1.217],.024,alum,6);
    rod([v,22.857,1.217],[v,23.129,1.217],.024,alum,6);
   }
  }
  // Round irrigation access covers sit flush with the lower lawn.
  for(let x of [-22.739,-19.678]){
   post(x,30.857,.192,.464,.029,stone,9,24);
   post(x,30.857,.221,.392,.009,iron,7,24);
   post(x,30.857,.23,.361,.006,bronze,7,24);
   for(let j=-4;j<=4;j++)pad(x,30.857+.064*j,.65*Math.sqrt(1-j*j/25),.009,.237,iron,7)
  }
  // Short walls behind the garden are both seats and planter curbs.
  for(const [x,y,w,h,a] of [[-26.843,17.4,4.15,.946,0],[-26.142,18.24,5.29,.468,0],
   [-12.617,16.953,4.893,.741,0],[2.525,22.185,5.112,.971,PI/2],
   [3.397,23.104,6.72,.469,PI/2],[2.803,29.664,5.65,.957,PI/2],
   [2.033,30.496,5.613,.478,PI/2],[5.514,16.923,5.073,.735,0]]){
   const z=x<0?.531:.255;
   box(x,y,w,.679,z,h-.069,stone,9,a,0xeedbbf);
   box(x,y,w+.055,.708,z+h-.069,.069,pale,9,a);
   mark(x,y,w*.61,.722,.559,a)
  }
 }
 // White edge stripes are individual ribbons. A polyline ribbon has
 // mitered joins so the median and the dropped kerbs can turn together.
 function ribbon(path,width,z,c,f=4,of=0){
  const n=path.length;
  const normals=path.slice(1).map(([x,y],i)=>{
   const dx=x-path[i][0],dy=y-path[i][1],d=hypot(dx,dy);
   return [-dy/d,dx/d]
  });
  const pathL=path.map(([x,y],i)=>{
   const [u,v]=normals[Math.max(0,i-1)],[s,t]=normals[Math.min(i,n-2)];
   const k=1/(1+u*s+v*t);
   return pair.map(h=>[x+(u+s)*k*(of+width*h/2),y+(v+t)*k*(of+width*h/2),z])
  });
  finish(f,()=>{
   for(let i=1;i<n;i++)
    quad(pathL[i-1][0],pathL[i][0],pathL[i][1],pathL[i-1][1],c)
  });
 }
 function arcPts(x,y,r,start,end,n=9){
  return Array.from({length:n+1},(_,i)=>{
   const a=start+(end-start)*i/n;
   return [x+r*cos(a),y+r*sin(a)]
  })
 }
 function hedge(path,width,z,height,c=stone,f=9,extra=.006){
  for(let i=1;i<path.length;i++){
   const [x,y]=path[i-1],[u,v]=path[i];
   box((x+u)/2,(y+v)/2,hypot(x-u,y-v)+extra,width,z,height,c,f,atan2(v-y,u-x))
  }
 }
 const paint=0xeee9d8;
 function stripe(x,y,run,width=.1,z=.139,a=0,c=paint){
  pad(x,y,run,width,z,c,9,a)
 }
 function arrow(x,y,a,z,c=paint,size=1){
  const p=pts=>pts.map(([u,v])=>axis(x,y,u*size,v*size,a,0).slice(0,2));
  polygon(p([[-.14,-1.95],[.14,-1.95],[.14,.25],[.64,.08],[0,1.88],[-.64,.08],[-.14,.25]]),z,c,9)
 }
 // Three open storeys and a roof deck. Retain the three stepped corners
 // and two openings along the west side of the Horizon Bay site plan.
 function garage(){
  const L=73.37,R=130.116,T=-15.24,B=87.49,X=101.743,Y=36.125;
  const concrete=0xaea99f,cap=0xc9c9bb,deep=0x787e7a,deck=.213,pitch=3.237;
  const rampA=-3.37,rampB=75.63,innerL=92.576,innerR=110.91;
  const cageX=80.324,cageEnd=-7.779,midT=30.785,midB=42.966;
  const drop=82.513,westStep=79.433,eastStep=126.429,cornerX=125.16,cornerY=-9.518;
  const west=[[cageX,T],[innerL,T],[innerL,B],[westStep,B],[westStep,drop],[L,drop],
   [L,midB],[cageX,midB],[cageX,midT],[L,midT],[L,cageEnd],[cageX,cageEnd]];
  const east=[[innerR,T],[cornerX,T],[cornerX,cornerY],[R,cornerY],[R,drop],
   [eastStep,drop],[eastStep,B],[innerR,B]];
  function deckPlate(points,z,h,color){
   polygon(points,z,color,9);
   polygon(points,z-h,0x646a6a,9);
   finish(9,()=>points.forEach(([x,y],i)=>{
    const [a,b]=points[(i+1)%points.length];
    quad([x,y,z-h],[a,b,z-h],[a,b,z],[x,y,z],deep)
   }));
  }
  // Both long decks stop at the stair wells. The centre bays slope
  // between end landings, leaving a narrower slot at the roof level.
  const edges=[[cageX,T],[cornerX,T],[cornerX,cornerY],[R,cornerY],[R,drop],
    [eastStep,drop],[eastStep,B],[westStep,B],[westStep,drop],[L,drop],[L,midB]];
  const supports=[cageEnd,1.875,11.415,20.949,midT,midB,52.857,62.749,72.642,drop];
  const row=(x,z)=>{
   for(let i=0;i<=28;i++){
    const y=-2.446+i*2.743;
    if(x<81&&y>midT-1&&y<midB+1)continue;
    stripe(x,y,5.366,.089,z+.009)
   }
  };
  for(let l=0;l<=3;l++){
   const z=deck+pitch*l;
   if(!l){
    polygon([[L,T],...east.slice(1,7),[westStep,B],[westStep,drop],[L,drop]],z,deep,3);
   }else{
    for(const points of [west,east])deckPlate(points,z,.223,l===3?0xc7c5bc:0x949690);
    for(const [a,b] of [[T,l===3?12.431:rampA],[rampB,B]]){
     const q=(innerR+innerL)*.5;
     box(q,(a+b)/2,innerR-innerL,b-a,z-.218,.218,deep,9,0,l===3?cap:0x91928e);
     pad(q,(a+b)/2,innerR-innerL,b-a,z-.218,0x676965,9);
    }
    const parapet=([x,y],[a,b])=>{
     const w=hypot(a-x,b-y),F=wall(x,y,atan2(b-y,a-x));
     F.b(w/2,0,w+.207,.318,z-.626,1.76,concrete,9,cap);
     F.b(w/2,0,w+.252,.367,z+1.122,.083,cap,9);
     F.b(w/2,.102,w-.049,.177,z-.649,.089,deep,9);
    };
    edges.slice(1).forEach((p,i)=>parapet(edges[i],p));
    parapet([L,midT],[L,cageEnd]);
    for(let j=0;j<supports.length;j++){
     const y=supports[j];
     for(const [a,b] of [[L,innerL],[innerR,R]]){
      box((a+b)/2,y,b-a-.217,.362,z-.563,.359,0x777b79,9);
      if(!j||j===5&&a===L)continue;
      const v=(y+supports[j-1])/2,x=a===L?L+.277:R-.277;
      box(x,v,.244,y-supports[j-1]-.692,z-.695,.121,deep);
      if(j%2===0)box(a===L?x+.726:x-.726,v,.124,1.143,z-.638,.104,0xebe7d2,18);
     }
    }
   }
   if(l!==3){
    for(let s of pair){
     const x=X+s*8.738;
     const ramp=(u,v,h=0)=>[x+u,v,z+(v-rampA)/(rampB-rampA)*pitch+h];
     finish(9,()=>{
      quad(ramp(-.143,rampA,.975),ramp(.143,rampA,.975),ramp(.143,rampB,.975),ramp(-.143,rampB,.975),cap);
      for(const k of pair)quad(ramp(k*.143,rampA,-.19),ramp(k*.143,rampB,-.19),ramp(k*.143,rampB,.975),ramp(k*.143,rampA,.975),concrete)
     });
     for(let j=0;j<27;j++){
      const v=rampA+1.09+j*2.827;
      finish(9,()=>quad(ramp(-s*.41,v,.019),ramp(-s*.41,v+.092,.019),ramp(-s*5.68,v+.092,.019),ramp(-s*5.68,v,.019),paint))
     }
    }
    for(const h of [0,-.182]){
     const low=z+h,high=low+pitch;
     finish(9,()=>quad([X-8.608,rampA,low],[X+8.608,rampA,low],[X+8.608,rampB,high],[X-8.608,rampB,high],h<0?deep:l===2?0xbcbdb6:0x8e908a));
    }
   }else{
    box(X,12.375,18.265,.259,z-.129,1.181,concrete);
    for(let j=0;j<6;j++)stripe(94.66+j*2.827,9.281,5.515,.093,z+.018,PI/2)
   }
   for(const s of pair){
    const G=X+s*18.61;
    row(X+s*25.27,z);
    row(X+s*12.389,z);
    for(const j of [0,1,2,3])arrow(G,7.28+j*18.07,s<0?0:PI,z+.023,paint,.84);
    // Shorten each row before the stepped corners of the upper decks.
    for(let j=0;j<17;j++){
     const x=80.734+j*2.743;
     if(x<(s<0?cornerX:eastStep)-.35)stripe(x,Y+s*48.479,5.481,.099,z+.016,PI/2)
    }
    if(l===3){
     box(X+s*9.19,43.985,.184,63.31,z-.131,1.096,concrete);
     for(const j of [0,1,2,3,4]){
      const y=-2.104+j*19.112;
      box(X+s*9.557,y,.249,.267,z,.484,concrete);
      box(X+s*9.553,y,.102,.111,z+.411,3.179,iron,7);
      box(X+s*9.608,y,.759,.303,z+3.527,.146,rail,7)
     }
    }
   }
  }
  for(const x of [L+.146,innerL-.161,innerR+.161,R-.146]){
   for(const y of supports){
    box(x,y,.534,.506,deck,3*pitch+1.041,concrete);
    if(x<L+1||x>R-1){
     box(x+(x<X?-.238:.238),y,.293,.441,deck,pitch*3+1.06,deep);
     mark(x,y,.871,.907,.671)
    }
   }
  }
  for(const [x,y] of edges.slice(0,9))box(x,y,.495,.489,deck,3*pitch+1.035,concrete);
  for(const x of [innerL,innerR]){
   for(const y of [T,B])box(x,y,.497,.462,deck,3*pitch+1.069,concrete)
  }
  // Two open stair frames under thin overhanging canopies. The taller
  // brick lift shaft adjoins the southern edge of the courtyard stair.
  function stairs(a,b,lift=false){
   const x=(L+cageX)/2,d=cageX-L,u0=a+(lift?1.217:.337),u1=b-(lift?3.769:.315);
   const cy=(u0+u1)*.5,w=u1-u0;
   const {b:block,panel,r}=wall(x,cy,PI/2);
   const top=13.65,rise=pitch/2,run=3.214,landing=(w-run)/2;
   if(lift){
    box(x,(a+u0)/2,d-.211,u0-a,deck,10.768,brick2,8);
    box(x,(b+u1)/2,d-.089,b-u1,deck,top-deck-.272,brick2,8,0,brick);
    for(let j=0;j<4;j++){
     const z=deck+pitch*j;
     // Lift doors face the parking aisle behind the open stair flights.
     panel(w/2+1.924,-d/2+.025,1.836,z,2.334,slate,7);
     block(w/2+1.924,-d/2,1.921,.115,z+2.277,.119,rail,7);
     block(w/2+1.924,-d/2,.036,.109,z,2.34,rail,7);
    }
   }else{
    box(x,a+.113,d-.257,.38,deck,top-deck-.302,brick2,8);
   }
   box(x,(a+b)/2,d+.485,b-a+.512,top-.266,.265,slate,7,0,0xe0e1d9);
   pad(x,(a+b)/2,d+.485,b-a+.512,top-.268,rail,7);
   for(const s of pair){
    block(0,s*2.755,w+.364,.184,top-.436,.22,rail,7);
    for(const k of pair)block(k*(w/2-.312),s*2.738,.164,.188,deck,top-deck-.385,rail,7)
   }
   // Facing flights share an intermediate landing. Both the risers and
   // steel stringers remain visible through the cutouts in each floor.
   for(let j=0;j<=3;j++){
    const z=deck+pitch*j,h=w/2-landing/2;
    // The lowest landing sits on the continuous asphalt floor.
    // Lift its cap above the floor and leave upper levels flush.
    block(-h,-.291,landing,d-.572,z-.184,j===0?.198:.184,deep,9,cap);
    block(-h,2.755,landing,.073,z+.981,.057,pewter,7);
    if(j===3)continue;
    block(h,-.291,landing,d-.572,z+rise-.19,.19,deep,9,cap);
    block(h,2.755,landing,.073,z+rise+.975,.057,pewter,7);
    for(let s of pair){
     const low=z+(s===1?0:rise),v=s*1.297;
     for(let k=0;k<10;k++){
      const t=(k+.5)/10,u=s*(t-.5)*run,height=low+(k+1)*rise/10;
      block(u,v,run/10,2.37,height-.168,.168,deep,9,cap);
      if(!(k%3))block(u,v+s*1.145,.044,.051,height,.976,pewter,7)
     }
     for(const q of pair)r([-s*run/2,v+q*1.13,low-.042],[s*run/2,v+q*1.13,low+rise-.042],.108,rail,4);
     r([-s*run/2,v+s*1.145,low+1.126],[s*run/2,v+s*1.145,low+rise+1.126],.032,pewter);
    }
   }
  }
  stairs(T,cageEnd);
  stairs(midT,midB,true);
  for(const x of [L+.645,R-.645]){
   for(const j of [1,3,8])for(const l of [0,1,2])for(const s of pair){
    const a=supports[j],b=supports[j+1],y=(a+b)*.5;
    rod([x,y+(a-b)*.48*s,deck+l*pitch+.242],[x,y-(a-b)*.48*s,deck+l*pitch+2.567],.051,pewter)
   }
  }
  for(const [x,y,l,a,c] of [[76.47,21.094,0,-1.57,0xc5c4bf],[76.47,29.31,1,-1.58,0x2d393d],
    [76.47,10.137,2,1.57,0x8b8680],[76.47,12.88,2,1.57,0xbcc4c8],[127.007,45.569,3,1.57,0x888d98]]){
   motorcar(x,y,deck+l*pitch,a,c)
  }
 }
 function arrival(){
  const white=0xd9ded6,kerb=0xd0c7b3,shoulder=0xa6977a,
   stonework=0xb5aa96,asphalt=0x60615f,bitumen=0x555755;
  // The curved drive joins Rio Salado on two approaches. An independent
  // rear lane turns around the garage and ends by the service court.
  const apron=[[21.37,-74.17],[90.112,-74.17],[111.331,-74.201],[117.777,-74.201],
    [122.753,-62.401],[122.753,-29.266],[136.042,-29.266],[136.042,-24.717],
    [128.317,-13.627],[73.373,-13.627],[70.305,-19.818],[70.305,-37.443],
    [36.225,-37.443],[34.173,-40.766],[-49.003,-40.766],
    ...arcPts(-44.313,-55.496,14.545,1.91,PI,7),
    ...arcPts(-52.425,-59.06,6.433,PI,PI*1.5),[-45.047,-65.493],
    [-42.218,-69.877],[-38.803,-69.877],[-37.033,-74.17]];
  polygon(apron,.123,asphalt,4);
  ribbon([...apron,apron[0]],.369,.136,kerb,9);
  const west=[[37.988,-98.56],[37.988,-78.83],[37.907,-70.178]];
  const east=[[146.581,-92.539],[146.622,-61.794],[146.802,-34.679],
    [144.351,-21.431],[143.949,-12.214],[143.935,90.239],
    ...arcPts(135.469,90.239,8.466,.287,PI/2),[99.247,98.705],[94.129,99.836],[82.946,106.498],
    ...arcPts(79.616,100.529,6.838,1.2,2*PI+.06,19)];
  ribbon(west,8.728,.142,bitumen);
  ribbon(east,8.623,.141,bitumen);
  ribbon([[116.848,-25.326],[146.638,-25.326]],8.047,.138,asphalt);
  ribbon([[111.671,-21.765],[137.727,-21.765],[145.184,-20.04]],8.122,.145,asphalt);
  // Keep the planted turn-around intact, with a closed kerb on the inside.
  const round=arcPts(79.616,100.529,2.371,0,TAU,32);
  polygon(round,.198,shoulder,6);
  ribbon(round,.269,.213,kerb,9);
  post(79.616,100.529,.198,.845,.053,0x958963,6);
  for(const s of pair){
   ribbon(west,.231,.166,kerb,9,s*4.266);
   ribbon(east.slice(0,18),.211,.167,kerb,9,s*4.174);
   // The old corner polygons crossed their own arcs, leaving dark
   // slivers outside the pavement. Each return now meets the tangent.
   for(const [y,k] of [[-74.07,-1],[-94.34,1]]){
    const r=3.39,u=37.988+4.266*s;
    const p=Array.from({length:11},(_,j)=>{
     const a=j*PI/20;
     return [u+s*r*(1-cos(a)),y+k*r*(1-sin(a))]
    });
    polygon([...p,[u-s*.42,y],[u-s*.42,y+k*r]],.173,bitumen,4);
    ribbon(p,.212,.183,kerb,9)
   }
  }
  stripe(37.973,-84.586,15.067,.14,.161,PI/2,0xf1cd61);
  stripe(146.53,-62.216,49.878,.14,.159,PI/2,0xf3d475);
  for(const x of [35.969,40.043,144.517,148.49])arrow(x,-83.644,x<37||x===144.517?0:PI,.168,paint,.704);
  // Irregular islands separate the rows. Stripes and accessible loading
  // zones are individual geometry and remain legible from the entrance.
  function island(x,y,w,d,foliage=true){
   const r=Math.min(w,d)*.46;
   const pts=[];
   for(const [a,b,k] of [[1,-1,-1],[1,1,0],[-1,1,1],[-1,-1,2]])
    pts.push(...arcPts(x+a*(w/2-r),y+b*(d/2-r),r,k*PI/2,(k+1)*PI/2,4));
   polygon(pts,.224,shoulder,6);pts.push(pts[0]);
   ribbon(pts,.311,.245,kerb,9);
   if(foliage){
    const q=Math.max(1,Math.round(d/1.84));
    for(let j=0;j<q;j++)shrub(x+(rnd()-.5)*w*.418,y+(j-(q-1)/2)*d/q,.221,1.15,.542+rnd()*.33,j%3===0?1:0)
   }
  }
  for(const x of [-12.885,42.949,62.277,79.489,119.323])island(x,-71.571,3.124,5.401);
  for(const [x,y,w,d] of [[-46.721,-55.416,5.938,13.33],[-12.711,-55.17,3.21,13.005],
    [32.066,-55.386,3.185,12.671],[45.618,-55.386,4.925,12.752],[78.551,-55.386,3.05,12.629],
    [103.435,-55.38,2.941,12.719],[119.506,-55.447,4.26,13.517],
    [-12.785,-43.323,3.051,4.756],[71.434,-41.087,3.748,5.312],
    [85.497,-30.54,4.827,11.384],[96.431,-30.582,3.627,11.41],
    [109.112,-30.608,3.642,11.462],[120.212,-30.625,3.669,11.364]])island(x,y,w,d);
  for(const [l,r] of [[-44.045,-14.247],[-11.236,13.606],[19.609,30.613],[48.133,77.076],[79.946,102.035],[104.913,117.931]]){
   box((l+r)/2,-55.395,r-l,.844,.133,.084,kerb,9,0,stonework);
   stripe((l+r)/2,-55.396,r-l,.314,.223,0,shoulder);
  }
  function row(l,r,y){
   const n=Math.round((r-l)/2.764);
   for(let j=0;j<=n;j++)stripe(l+(r-l)*j/n,y,5.534,.098,.148,PI/2,white)
  }
  for(const [l,r] of [[-36.04,-14.73],[-10.74,12.618],[20.775,31.813],[46.006,60.186],[64.269,77.352],[81.593,117.321]])row(l,r,-71.048);
  for(const y of [-58.628,-52.189]){
   for(const [l,r] of [[-43.398,-14.672],[-10.702,12.612],[20.779,30.297],[48.721,76.672],[80.367,101.871],[104.972,116.826]])row(l,r,y);
  }
  row(-43.176,-14.607,-43.851);row(-10.663,-5.085,-43.851);row(38.423,68.495,-40.567);
  for(const [l,r] of [[73.354,82.939],[88.168,94.33],[98.385,107.168],[111.121,118.257]]){
   for(const y of [-33.341,-27.873])row(l,r,y)
  }
  for(const x of [-3.61,1.611,6.831,22.879,28.099,33.319]){
   stripe(x,-43.741,5.761,.111,.148,PI/2,0x6fbbdc);
   stripe(x+3.138,-43.741,5.761,.111,.149,PI/2,0x6fbbdc);
   for(let i=0;i<7;i++)stripe(x+4.193,-45.883+i*.728,2.002,.103,.147,-.33,white);
   pad(x+1.568,-43.81,1.12,1.13,.159,0x4d8ca8,9);
   // Cross-hatched transfer zone beside each marked space.
   for(let s of pair)stripe(x+1.566+s*.37,-43.81,.76,.088,.163,PI/2,white);
   stripe(x+1.568,-43.44,.82,.088,.164,0,white);
   post(x+1.567,-40.413,.17,.034,1.671,rail,7,6);
   box(x+1.567,-40.458,.407,.036,1.498,.463,0x5084a5,9)
  }
  // Raised walk and crossing between the lobby and the parkway.
  pad(16.607,-65.747,5.706,57.181,.193,stone,3);
  for(const y of [-64.763,-47.441]){
   pad(16.583,y,6.061,6.227,.242,stonework,3);
   for(let j=-3;j<=3;j++)stripe(16.583,y+.818*j,4.679,.333,.251,0,paint)
  }
  for(const x of [-36.718,-4.188,49.663,93.518]){
   for(let j=0;j<2;j++)arrow(x,-65.433+j*18.083,j===0?PI/2:-PI/2,.168,white,.633)
  }
  for(const [x,y,a,c,van] of [[-23.147,-52.113,PI,0x894d3a],[-26.039,-58.627,0,0xc4c7c4],
    [7.451,-71.115,PI,0x515962],[51.437,-71.152,PI,0xc9c8c8],
    [93.704,-52.178,PI,0x384857],[96.598,-52.179,PI,0xbcbdb9],[83.611,-58.544,0,0x7e8e9a],
    [57.137,-40.579,0,0xeae8d9,true],[-32.526,-43.729,0,0x434a53]]){
   motorcar(x,y,.125,a,c,van)
  }
  // Cut-through north of the garage. Planters and curbs continue south
  // beside the ground-level entrance to the eastern wing.
  pad(67.36,29.333,4.429,124.579,.186,stonework,3);
  ribbon([[67.36,88],[67.36,93.1],[72.8,96.23]],4.429,.192,stonework,3);
  pad(69.734,-29.437,12.757,9.812,.172,stonework);
  pad(68.583,37.04,11.027,5.681,.224,stone);
  pad(62.994,42.971,4.03,96.681,.082,0xb29c78,6);
  pad(132.95,36.225,4.238,97.336,.085,0xa99172,6);
  for(const x of [63.102,133.227]){
   for(let j=0;j<19;j++){
    const y=-9.942+j*5.034;
    if(x<80&&(Math.abs(y-2.133)<4.317||y>27.64&&y<42.27))continue;
    for(let k=0;k<4;k++)shrub(x+(rnd()-.5)*2.838,y+.887*(k-2),.087,.744+.676*rnd(),.458+.411*rnd(),k===0?1:0);
    if(j%2===0)tree(x,y,x<80&&y<0?.178:.383+rnd()*.138)
   }
  }
  for(let k=0;k<3;k++){
   const [x,y]=[[72.004,-21.538],[68.521,1.618],[68.561,35.814]][k];
   for(const s of pair)bollard(x,y+1.793*s,.222)
  }
  for(const [x,y,a] of [[-52.725,-62.783,1.289],[-12.797,-55.452,-.76],[45.161,-55.221,.67],[79.491,-71.784,-.342],
    [119.152,-55.472,2.67],[109.141,-29.271,.622],[151.53,14.481,PI],[149.507,64.717,PI],
    [124.778,103.884,-PI/2],[66.912,72.981,-.514],[68.675,24.94,1.184]])streetLamp(x,y,.153,6.439,a);
  // Red gravel beds, low shrubs and staked trees around the road edge.
  for(let j=0;j<150;j++){
   const x=-64.681+j*1.367;
   if(Math.abs(x-37.969)<5.682||Math.abs(x-16.531)<3.887||Math.abs(x-125.904)<9.346)continue;
   const y=-83.812+rnd()*7.731;
   shrub(x,y,.04,1.134+rnd()*.967,.286+rnd()*.489,j%3===0?1:0);
   if(j%8===1)tree(x,y,.372+.227*rnd());
  }
  for(let j=0;j<65;j++){
   const x=-59.02+j*1.809;
   if(Math.abs(x-16.61)<4.215)continue;
   const y=-35.838+rnd()*1.227;
   shrub(x,y,.043,.782+rnd()*.671,.342+rnd()*.398,j%4===0?1:0);
   if(j%7===4)mesquite(x,y,.047,3.04+.793*rnd())
  }
  for(let j=0;j<77;j++){
   const x=-90.34+j*2.031;
   shrub(x,41.261+.775*rnd(),.042,.702+.971*rnd(),.299+rnd()*.241,j%3===0?1:0)
  }
 }
 function bollard(x,y,z=.241){
  post(x,y,z,.114,.705,rail,7);
  post(x,y,z+.705,.104,.113,iron,7);
  post(x,y,z+.818,.105,.046,0xffe6a6,18);
  post(x,y,z+.864,.115,.058,rail,7);
  post(x,y,z+.922,.094,.017,pewter,7);
  post(x,y,z,.156,.027,bronze);
  lampPool(x,y,1.76,.389);
  mark(x,y,.32,.32,.736)
 }
 function streetLamp(x,y,z,h=5.4,a=0){
  const {b,shaft}=wall(x,y,a);
  shaft(0,0,z,.293,.386,stone,9,10);
  b(0,0,.102,.102,z+.318,h-.318,rail,7);
  b(.258,0,.561,.086,z+h-.219,.061,rail,7);
  b(.486,0,.518,.191,z+h-.268,.129,iron,7);
  b(.486,0,.433,.155,z+h-.283,.031,0xfff3c7,18);
  lampPool(x,y,h*.839,.573);
  mark(x,y,.47,.495)
 }
 // Multi-stemmed desert trees with young crowns and pairs of guy stakes.
 function mesquite(x,y,z,h,staked=true){
  const base=rnd()*TAU,c=0x8b6745;
  const pt=(angle,f,d)=>[x+d*h*cos(angle),y+d*h*sin(angle),z+h*f];
  for(let j=0;j<4;j++){
   const a=base+j*1.674;
   const mid=pt(a,.294+.096*rnd(),.038+.031*rnd()),end=pt(a,.64+.121*rnd(),.168+.064*rnd());
   rod(pt(a,0,.019),mid,.033,c,5,9);
   rod(mid,end,.019,0x7e6045,5,9);
   for(let s of pair){
    const b=pt(a+s*.417,.72+.23*rnd(),.183+.11*rnd());
    rod(end,b,.0099,0x7a553a,4,9);
    shrub(b[0],b[1],b[2]-.163*h,h*(.178+.142*rnd()),h*(.188+.132*rnd()),3)
   }
   shrub(end[0],end[1],end[2]-.13*h,.454*h,.284*h,3)
  }
  shrub(x,y,z+.69*h,.438*h,.345*h,3);
  if(staked)for(let s of pair){
   post(x+.317*s,y,z,.025,1.633,c,9,6);
   rod([x+.317*s,y,z+1.32],[x,y,z+1.259],.01,iron,4,9);
   post(x+.317*s,y,z+1.283,.033,.088,iron,9,6)
  }
  mark(x,y,.747,.748,.609)
 }
 // Tussocks along the near edge have separate arching blades. Beyond the
 // landing the same planting rhythm is drawn with instanced garden sprites.
 function grass(x,y,z,h){
  finish(9,()=>{
   for(let i=0;i<42;i++){
    const a=rnd()*TAU,dx=cos(a),dy=sin(a),r=.09+.48*rnd();
    const len=(1.21-r*.87)*(.73+.57*rnd()),w=.007+.009*rnd();
    const pt=(u,t,v)=>[x+(u*dx-v*dy)*h,y+(u*dy+v*dx)*h,z+t*h];
    const c=[0x92864e,0xb7a758,0xd1bb71,0xb8b454,0xb6b263][i%5];
    const a0=pt(r*.23,0,-w),a1=pt(r*.23,0,w),b0=pt(r*.55,len*.566,-w*.63),b1=pt(r*.55,len*.566,w*.63);
    quad(a0,a1,b1,b0,c,.79,false);
    tri(b0,b1,pt(r,len,0),c,1,false);
   }
  });
  mark(x,y,h*.69,h*.71,.785);
 }
 function planting(){
  for(const [x,y,z] of [[-59.18,-34.47,.185],[-58.99,-30.17,.243],[-58.71,-4.355,.215],[-57.837,-7.843,.222],
   [-63.461,10.138,.206],[-64.31,15.89,.242],[-57.817,17.551,.27],[-51.814,17.932,.27],
   [-58.27,24.69,.219],[-46.76,18.625,.135],[-48.084,25.532,.132],[-43.07,19.656,.126],
   [-45.835,15.914,.232],[-33.43,17.342,.222],[-27.736,18.571,.531],[-20.482,16.439,.532],
   [-7.517,16.438,.527],[4.967,17.306,.256],[6.991,27.418,.253],[.842,30.708,.252],
   [1.029,20.717,.252],[15.141,33.776,.29],[29.982,30.412,.263],[47.276,30.338,.263],
   [16.017,-29.725,.286],[18.635,-29.725,.286],[14.056,-29.725,.286]])bollard(x,y,z);
  streetLamp(-54.595,34.865,.192,2.961,1.1);
  streetLamp(-11.49,35.443,.192,3.582,-.75);
  streetLamp(37.476,35.414,.192,3.768,.74);
  pad(-32.103,13.803,35.146,1.764,.254,0xb09a79,6);
  pad(-9.219,13.65,8.395,1.696,.255,0xb9a47b,6);
  pad(2.294,13.65,11.87,1.735,.253,dry,6);
  for(const [x,y,z,h] of [
   [-67.992,4.803,.053,1.942],[-70.016,14.74,.241,1.811],[-62.643,-18.48,.269,2.173],
   [-44.014,13.837,.249,3.028],[-39.209,13.714,.257,2.797],[-34.547,23.985,.178,5.156],
   [-29.074,13.282,.252,3.017],[-25.772,13.592,.252,3.219],[-19.999,13.576,.252,3.046],
   [-14.892,13.492,.249,2.957],[-9.086,13.64,.253,3.163],[-3.725,13.576,.251,3.106],
   [.084,13.689,.253,2.983],[4.912,13.624,.25,3.287],[8.11,16.459,.253,2.877],
   [12.289,12.644,.253,2.213],[-36.687,13.811,.248,3.109],
   [-42.594,23.868,.136,2.983],[-45.521,28.815,.136,3.333],[-48.821,30.148,.141,3.12]
  ])mesquite(x,y,z,h);
  for(const [x,y,h] of [[-34.32,26.23,.437],[-33.393,21.887,.548],[-33.044,17.08,.31],
   [-34.41,30.68,.713],[-32.27,26.15,.313],[-32.42,30.26,.382],[-32.12,28.36,.34],
   [-31.83,32.79,.731],[-34.43,29.14,.536],[-32.38,21.61,.349],[-31.72,24.12,.416],
   [-31.33,21.02,.33],[-33.881,23.661,.457],[-32.757,19.219,.398],[-30.672,31.12,.298],
   [-30.812,29.379,.317],[-30.719,26.858,.317],[-30.696,24.337,.318],[-30.745,21.915,.33]
  ])grass(x,y,.172,h);
  // Small stones near the courtyard and in the planting beds.
  finish(9,()=>{
   for(let i=0;i<3440;i++){
    const x=-34.824+4.451*rnd(),y=23.798+10.663*rnd(),z=.177;
    const c=[0x7e6c57,0xab9882,0x96866d,0x4f524d,0x776959,0xcac1af][i%6];
    const r=.013+.038*rnd(),a=rnd()*PI;
    quad(...rect(x,y,r*1.67,r*1.23,a,z+.004*rnd()),c,.91,false)
   }
  });
  for(let j=0;j<53;j++){
   const x=-49.39+j*1.077,y=13.68+.985*(rnd()-.5);
   shrub(x,y,.246,.52+rnd()*.357,.223+.208*rnd(),j%5===0?1:0);
  }
  for(let j=0;j<31;j++)shrub(-61.97+rnd()*.66,-26+j*1.197,.062,.67+rnd()*.48,.309+.371*rnd(),j%4===0?1:0);
  for(let j=0;j<38;j++)shrub(-87.189+j*.659,14.387+rnd()*2.25,.234,.533+.506*rnd(),.273+.217*rnd(),j%7===0?3:0);
  for(let j=0;j<27;j++)shrub(-29.837+1.078*j,15.55+.28*rnd(),.528,.454,.264+.185*rnd(),j%7===0?1:0);
  for(let j=0;j<41;j++)shrub(-52.635+.422*j,19.224+.071*j,.128,.426+.274*rnd(),.247+.117*rnd(),j%5===4?1:0);
  for(let i=0;i<8;i++){
   const y=21.237+.998*i;
   for(const s of pair){
    post(5.813+.354*s,y,.252,.026,.681,rail,7,7);
    rod([5.813+s*.354,y,.933],[5.813+s*.251,y,1.057],.026,rail,6);
    post(5.813+.354*s,y,.255,.059,.033,pewter,7,8);
   }
   rod([5.562,y,1.057],[6.064,y,1.057],.026,rail,6);
   mark(5.813,y,.69,.226,.722)
  }
 }
 // Site context from the north-up USGS image. Vertices on the shoreline,
 // roads and block footprints are transcribed in image pixels and converted
 // once into local metres. This keeps the lake fixed to the real bridges.
 const mapPt=(i,j)=>[(i-640)*3.125,(j-640)*3.125];
 const trace=points=>points.map(([x,y])=>mapPt(x,y));
 function parkway(){
  const route=trace([[61,598],[92,601],[118,609],[143,619],[174,626],[204,626],[244,621],[280,622],
   [316,626],[340,622],[365,612],[393,607],[425,607],[529,608],[581,608],[611,607],
   [639,605.96],[667,605.51],[705,607.76],[738,610.18],[762,610.17],[782,608],[897,606],[1038,604]]);
  const park=0x626568,stripe=0xd7d8c8;
  ribbon(route,32.59,.061,0xbba68b,6);
  ribbon(route,23.381,.093,park,4);
  ribbon(route,5.846,.114,0xb19776,6);
  ribbon(route.slice(10,21),3.217,.135,0x989167,6);
  for(const s of pair){
   ribbon(route,.207,.164,stripe,9,3.007*s);
   ribbon(route,.183,.152,stripe,9,11.347*s);
   ribbon(route,2.051,.131,stone,3,14.592*s)
  }
  // A dashed stripe separates the two travel lanes on either side.
  for(let i=1;i<route.length;i++){
   const [x,y]=route[i-1],[X,Y]=route[i],d=hypot(X-x,Y-y),a=atan2(Y-y,X-x);
   for(let j=4.821;j<d-1.912;j+=12.082){
    for(const s of pair){
     const [u,v]=axis(x,y,j,7.224*s,a,0);
     pad(u,v,3.52,.141,.139,paint,9,a)
    }
   }
   for(let j=23.731;j<d-1;j+=43.561){
    const [u,v]=axis(x,y,j,.437,a,0);
    if(Math.abs(u-132)<19.62||Math.abs(u+1110)<39.79||Math.abs(u-446)<37.225||
     (u>34&&u<148)||u< -1600)continue;
    tree(u,v,.48+.362*rnd());
    for(let k=-3;k<=3;k++)shrub(u+2.033*k,v+(rnd()-.5)*2.18,.122,1.428,.501+rnd()*.291,0);
    if(Math.abs(u)<236)streetLamp(u+5.617,v,.128,8.278,a+PI*.5);
   }
  }
  // Turn pockets and flush crossover immediately north of the parcel.
  const turn=[[37.65,-109.54],[51.257,-107.686],[97.392,-105.113],[117.493,-103.166],[139.17,-101.299]];
  ribbon(turn,3.114,.169,park);
  ribbon(turn,.194,.19,stripe,9,-1.365);
  arrow(106.802,-104.304,-PI/2,.203);
  pad(145.366,-101.162,17.448,9.76,.194,park,4,.073);
  for(const [x,y,j,c] of [[-155.762,-95.571,1,0x89857f],[-72.572,-110.414,-1,0xd1d5d3],
   [61.392,-114.696,-1,0x404149],[78.432,-102.178,1,0x8a8c8b],[241.931,-87.42,1,0x9d938a]]){
   motorcar(x,y,.101,j===1?-PI/2:PI/2,c)
  }
  for(const [x,y,w,d] of [[-1110.622,352.61,30.23,1170.2],[465.01,284.671,29.977,1542.87],
    [-496.012,707.573,2726.197,29.336],[-937.631,484.287,287.265,12.476],
    [-562.231,513.873,524.142,11.118],[-297.535,427.173,10.678,511.659],
    [-790.334,622.943,11.445,152.576],[288.182,378.575,13.275,602.777]]){
   pad(x,y,w,d,.108,0x626468,4);
   if(w>d){
    pad(x,y,w,.439,.123,0xd5b777,9);
    for(let s of pair)pad(x,y+s*(d/2-.41),w,.583,.136,whiteEdge,9);
   }else{
    pad(x,y,.397,d,.125,0xd5b777,9);
    for(let s of pair)pad(x+s*(w/2-.388),y,.592,d,.137,whiteEdge,9);
   }
  }
  const spur=trace([[372,608],[404,629],[411,649],[423,668],[430,697],[458,725],[513,725]]);
  ribbon(spur,10.55,.109,0x676569);
  // Long-span decks across both arms. Girders and individual concrete
  // bents are visible below the parapets at lake level.
  function bridge(A,B,w,groups=10){
   const x=(A[0]+B[0])/2,y=(A[1]+B[1])/2,a=atan2(B[1]-A[1],B[0]-A[0]);
   const F=wall(x,y,a),len=hypot(B[0]-A[0],B[1]-A[1]);
   F.b(0,0,len,w,4.091,1.574,0x84919a,9,0x6c757f);
   F.b(0,0,len,.637,5.661,.657,ash,9);
   for(const s of pair){
    F.b(0,s*(w/2-.55),len,.739,5.664,1.167,0xbcbdb5,9);
    F.b(0,s*(w/2-1.997),len,.234,5.675,.033,pale);
    for(const j of [1,2])F.b(0,s*(w/2-2.119)*j/3,len,.143,5.671,.029,0xadb0a7);
    for(let j=1;j<groups;j++){
     const u=len*(j/groups-.5);
     F.b(u,w*.276*s,1.628,2.031,.112,3.738,0x888c89);
     F.b(u,w*.255*s,2.031,w*.451,3.203,1.114,ash)
    }
    // Ramps return to surface grade before the adjacent intersection.
    const p=(u,v,z)=>F.p(s*u,v,z);
    finish(4,()=>quad(p(len/2,-w/2,5.66),p(len/2,w/2,5.66),p(len/2+72,w/2,.163),p(len/2+72,-w/2,.163),0x62656a));
    for(let k of pair)F.r([len*s/2,(w/2-.51)*k,6.117],[(len/2+72)*s,(w/2-.51)*k,.29],.418,ash,4,9)
   }
  }
  bridge(mapPt(284.9,481.13),mapPt(284.39,581.24),30.195,10);
  bridge(mapPt(781.811,368.092),mapPt(787.42,480.641),27.927,12);
  const freeway=trace([[31,399],[94,388],[141,377],[171,368],[218,363],[266,362],[301,363],
   [399,364],[478,365],[669,366],[794,367],[882,368],[1053,369],[1112,375],[1187,395]]);
  ribbon(freeway,65.77,.193,0x757577);
  ribbon(freeway,5.13,.213,ash,9);
  for(const s of pair){
   ribbon(freeway,2.376,.221,0xb7b8b1,9,s*30.891);
   for(let k=1;k<6;k++)ribbon(freeway,.206,.229,0xabadab,9,s*(1.28+k*4.6));
  }
  const clover=trace([[300,375],[291,381],[289,398],[289,448],[286,463],[283,478]]);
  ribbon(clover,14.939,.195,road);
  for(const s of pair)ribbon(clover,.544,.235,ash,9,s*6.978);
 }
 const whiteEdge=0xbfbeb1;
 function lakefront(){
  // Continue the lake to the edge of the aerial. Trace the small inlet
  // by the west quay and terminate both banks on the dam centerline.
  const damX=j=>752.48+(j-379)*(758.665-752.48)/(469.19-379);
  const north=trace([[3.4,425.56],[18,428],[38,434],[65,440],[78.6,443],[80.4,432.3],[82.3,426.7],
    [86.2,423.2],[91.7,421.83],[98.4,423.4],[102.1,427.6],[103.7,433.15],[102.97,439.6],
    [86.5,435.52],[84.62,444.38],[113,452.7],[132,458.42],[141,462],[172,473],[226,485],[254,488],[285,489],
   [318,487],[345,481],[372,472],[396,461],[422,445],[436,434],[454,411],[472,399],[487,389],
   [493,377],[554,377],[558,383],[551,396],[554,404],[563,405],[589,400],[623,395],[687,395],
   [709,390],[726,384],[750,383],[damX(384.3),384.3]]);
  const south=trace([[damX(465),465],[741,471],[695,475],[651,482],[606,493],[574,501],[537,515],[503,531],
   [468,544],[425,558],[389,567],[350,573],[312,576],[273,576],[237,573],[194,567],[147,551],[98,536],[72,526.6],[54,521],[44,519],[38,517],[20,511],[3.4,507.35]]);
  polygon([...north,...south],.146,0x487a8e,5);
  // Stabilised banks and multi-use pedestrian path on either shore.
  for(const pts of [north,south]){
   ribbon(pts,4.779,.178,0xb2b0a3,9,-1.398);
   ribbon(pts,2.991,.186,0xc1aa85,3,-5.317);
   if(pts===south){
    ribbon(pts,7.21,.152,0x9a9e70,2,-11.637);
    for(let j=1;j<pts.length;j++){
     const [x,y]=pts[j-1],[X,Y]=pts[j],d=hypot(X-x,Y-y);
     for(let v=12.473;v<d;v+=17.195+.839*rnd()){
      const [u,w]=axis(x,y,v,-12.83+2.728*rnd(),atan2(Y-y,X-x),0);
      if(Math.abs(u+1111)>21&&u<358.2&&u> -1987)tree(u,w,.627+.483*rnd())
     }
    }
   }
  }
  const earth=trace([[409,607],[422,561],[463,547],[505,531],[541,515],[577,502],[607,494],
   [654,483],[696,476],[744,472],[760,469],[784,468],[784,607],[761,607],[705,606],[660,604],
   [613,604],[542,605],[462,605]]);
  polygon(earth,.073,0xc7b391,6);
  // The graded shore shows winding footpaths and a fork on the levee.
  for(const pts of [
   [[573,603.55],[567,586],[591,549],[613,532],[632,523],[654,496],[668,481.67]],
   [[599,603.36],[615,578],[629,547],[664,531],[679,525],[690,511],[729,487],[752,480],[758.71,467.92]],
   [[519,603.52],[545,583],[553,565],[563,543],[592,508],[599,496.51]],
   [[409,602.5],[421,588],[485,560],[504,559],[548,534],[575,517],[634,495],[645,485.5]],
   [[711,603.56],[684,579],[651,572],[622,571],[594,579],[568,589]]
  ])ribbon(trace(pts),2.493,.089,0xe0c8a4,6);
  for(let j=0;j<181;j++){
   const x=-348.123+760*rnd(),y=-127.471-rnd()*80.363;
   shrub(x,y,.083,.861+2.291*rnd(),.625+1.227*rnd(),j%3===0?1:0)
  }
  // Both paths terminate on the abutments above the lake. Keep the
  // rowing buoys west of the gate, within the open-water polygon.
  const dam=trace([[752.48,379],[758.665,469.19]]);
  hedge(dam,4.387,.12,2.18,0x8c8b7c,9);
  for(const j of [381.52,467.58]){
   const [x,y]=mapPt(damX(j),j);
   box(x,y,14.87,18.4,.058,.147,0xbbab91,3,-.066);
   box(x+4.34,y,4.117,7.2,.194,1.074,ash,9,-.066,pale);
  }
  ribbon(trace([[759.56,467.55],[772,466.75],[789,464.92],[801,460]]),3.12,.185,0xc1aa85,3);
  for(let j=0;j<5;j++){
   const [x,y]=mapPt(575.468+j*2.971,427.246+j*13.092);
   post(x,y,.146,.711,.567,0xf0e3c8,9,8)
  }
 }
 // The stadiums, fields and arena occupy the foreground in the published
 // eastward flight. Model the playing surfaces separately from the stands.
 function athletics(){
  const paleGreen=0x669754,midGreen=0x4d854b,blueGreen=0x39785e;
  function field(i,j,w,d,grid=false){
   const [x,y]=mapPt(i,j),margin=.915;
   pad(x,y,w+9.712,d+8.413,.162,0x537649,2);
   pad(x,y,w,d,.188,grid?blueGreen:paleGreen,2);
   for(let n=1;n<12;n+=2)pad(x,y+(n-5.5)*d/12,w,d/12,.193,grid?0x347553:midGreen,2);
   for(let k of pair){
    stripe(x,y+k*d/2,w,.308,.217);
    stripe(x+k*w/2,y,d,.317,.22,PI/2);
    if(grid){
     pad(x,y+k*d*11/24,w-.34,d/12,.209,0x3e634e,2);
     for(let s of pair){
      post(x+2.82*s,y+k*(d/2+1.145),3.325,.09,6.681,0xf4c763,7,6)
     }
     post(x,y+k*(d/2+1.145),.191,.153,3.128,0xeab457,7,8);
     box(x,y+k*(d/2+1.145),5.947,.151,3.23,.215,0xffc24b,7);
    }else{
     const Y=y+k*(d/2-8.212);
     for(let s of pair)stripe(x+s*19.201,Y,16.315,.271,.219,PI/2);
     stripe(x,Y-k*8.126,38.36,.25,.219);
     for(let s of pair)post(x+3.6*s,y+k*d/2,.18,.076,2.431,paint,9,5);
     box(x,y+k*d/2,7.32,.141,2.549,.124,paint)
    }
   }
   stripe(x,y,w,.263,.222);
   if(grid){
    for(let n=-5;n<=5;n++){
     if(n!==0)stripe(x,y+n*d/12,w,.257,.226);
     for(let k of pair)for(let j=-2;j<=2;j++)stripe(x+5.417*k,y+n*d/12+j*.993,.731,.135,.231)
    }
   }else ribbon(arcPts(x,y,9.794,0,TAU,28),.287,.228,paint,9);
  }
  function stadiumLamp(x,y,z=21){
   post(x,y,.182,.26,z,pewter,7,7);
   box(x,y,4.413,.582,z-.94,1.065,iron,7);
   box(x,y+.286,4.186,.133,z-.822,.781,0xfff2d1,18)
  }
  for(const [x,y,w,d] of [[506.137,772.591,63.473,107.453],[320.027,721.103,68.417,112.557]])field(x,y,w,d,true);
  for(const [x,y] of [[414.19,774.513],[446.745,772.272],[477.243,772.183],
    [488.668,709.814],[510.518,709.814],[255.54,704.16]])field(x,y,60.842,109.337);
  for(let j=0;j<9;j++)for(let s of pair)stadiumLamp(...mapPt(405.697+j*14.477,773.724+s*21.451),17.418);
  const [x,y]=mapPt(320.342,721.012);
  for(let s of pair){
   for(let j=0;j<8;j++)box(x+(42.477+j*1.928)*s,y,1.989,117.416,.196,1.258+1.31*j,ash,9,0,j%3===0?0xa4906c:0xb7b19d);
   for(let j of [-1,0,1])stadiumLamp(x+61.48*s,y+j*48.66);
   for(let j=0;j<4;j++)box(x,y+s*(58.882+j*1.832),81.476,1.911,.199,1.273+j*1.108,ash);
  }
  // Arched white fabric over the indoor practice field.
  const [u,v]=mapPt(320.449,757.612);
  const rib=(i,s,d=0)=>[u+68.141*s,v+(30.046+d)*cos(i*PI/16),2.087+(19.437+d)*sin(i*PI/16)];
  box(u,v,136.282,60.092,.265,1.822,pale);
  finish(9,()=>{
   for(let j=0;j<16;j++){
    quad(rib(j,-1),rib(j,1),rib(j+1,1),rib(j+1,-1),0xe8e9e0);
    for(const s of pair)tri([u+68.141*s,v,2.087],rib(j,s),rib(j+1,s),pale)
   }
   for(let i=-3;i<=3;i++)for(let j=0;j<16;j++)quad(rib(j,i*.237,.079),rib(j,i*.237+.01,.079),rib(j+1,i*.237+.01,.079),rib(j+1,i*.237,.079),0xc3cbd0)
  });
  // Baseball infield, warning track and fencing at the edge of the diamond.
  const [X,Y]=mapPt(379.661,745.977),start=PI*1.033,end=PI*1.481;
  polygon([[X,Y],...arcPts(X,Y,71.16,start,end,20)],.241,0x597945,2);
  polygon([[X,Y],...arcPts(X,Y,34.729,start,end,17)],.245,0xb47c55,6);
  ribbon(arcPts(X,Y,69.816,start,end,20),2.362,.258,0xb78b65,6);
  for(let a of [start,end])line([X,Y],[X+71.16*cos(a),Y+71.16*sin(a)],.311,.263,paint);
  hedge(arcPts(X,Y,71.53,start,end,18),.179,.249,2.938,0x395547);
  for(let j=0;j<3;j++)box(X+1.211+j*1.235,Y-17,1.347,26,.237,j+1.641,stone);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const [a,b]=mapPt(248.611+5.731*i,752.648+10.34*j);
   pad(a,b,16.61,29.856,.207,0x4d8358,2);
   pad(a,b,11.533,24.594,.229,0x4d8286,9);
   for(let k of pair){
    stripe(a+k*5.747,b,24.694,.193,.242,PI/2);
    stripe(a,b+k*12.212,11.684,.167,.245)
   }
   box(a,b,12.241,.095,.247,1.092,slate)
  }
 }
 // Mid-rise neighbours are simplified volumes. Façade bands, setbacks,
 // patios and roof equipment preserve the different building silhouettes.
 function neighbourhood(){
  const warm=[0xbca993,0xd3c5b0,0xc7beb1,0xe0d8cf,0xafa697,0xa99780],cool=[0x496374,0x456778,0x627f8c,0x587883,0x7f8c97];
  function block(i,j,w,d,f=4,a=0,b=1){
   const [x,y]=mapPt(i,j),W=w*3.125,D=d*3.125,F=wall(x,y,a),v=3.683*f+.972,
    c=warm[Math.abs(Math.round(i+j))%warm.length],g=cool[Math.abs(Math.round(i*.515))%cool.length];
   F.b(0,0,W,D,.099,v,g,13);
   F.b(0,0,W+.817,D+.737,.121,.749,0x797d7e);
   for(let n=1;n<f;n++)F.b(0,0,W+.414,D+.482,n*3.683,.919,c);
   F.b(0,0,W+1.414,D+1.394,v,.868,c,9,0xb7b7ae);
   if(b===2)for(let s of pair){
    const wings=Math.round(W/9.907);
    for(let n=0;n<=wings;n++)F.b((W-.453)*(n/wings-.5),s*(D/2+.104),1.317,1.151,.098,v+.711,c);
    F.b(W*s*.5,0,1.376,D*.637,.198,v+.691,c)
   }
   if(b)for(let k=0;k<Math.max(1,Math.floor(W/34));k++){
    const p=9.36*(k-Math.floor(W/34)*.5+.5);
    F.b(p,D*.128,7.77,Math.min(8.592,D*.45),v+.896,1.884,pewter,7,alum);
    F.b(p,D*.128,4.411,Math.min(6.572,D*.34),v+2.784,.131,slate)
   }
  }
  function depot(i,j,w,d,h=7.21,a=0){
   const [x,y]=mapPt(i,j),W=w*3.125,D=d*3.125,F=wall(x,y,a);
   const c=warm[Math.round(i+j)%warm.length];
   F.b(0,0,W,D,.088,h,c,9,0xc4c1b7);
   F.b(0,0,W+.642,D+.673,h+.09,.486,ash,9,Math.floor(i)%3===1?0x98a6b1:0xe4e2da);
   F.b(0,D*.5+.129,W*.828,.39,.329,h*.423,0x636d71);
   if(w>15)for(let j=-1;j<=1;j++)F.b(W*.237*j,-D*.135,4.128,6.039,h+.576,1.206,pewter,7,alum);
  }
  function parking(i,j,w,d,shade=false,a=0){
   const [x,y]=mapPt(i,j),W=w*3.125,D=d*3.125,F=wall(x,y,a);
   F.b(0,0,W,D,.09,0,0x686968,4);
   const n=Math.floor(D/14.17);
   for(let k=0;k<n;k++){
    const v=D*((k+.5)/n-.5);
    if(shade){
     F.b(0,v,W-4.697,8.036,3.734,.314,0x455366,7,0x293e55);
     for(let u=10.481-W/2;u<W/2;u+=17.81)F.b(u,v,.367,.478,.114,3.645,pewter);
     for(let u=6.477-W/2;u<W/2-2.765;u+=5.166)F.b(u,v,.178,8.027,4.065,0,0x788191);
    }else{
     for(let u=4.686-W/2;u<W/2-2.786;u+=3.117){
      if(rnd()<.39)continue;
      const body=[0xe3ded3,0xbcb9b1,0x465158,0x797b7c,0x787069,0x353f48,0xb7b9bb][Math.floor(7*rnd())];
      F.b(u,v,1.919,4.531,.157,1.018,body,9,0x54616b);
      F.b(u,v-.273,1.647,2.568,1.159,.416,0x3d464b,9,body);
     }
    }
   }
  }
  // Apartments by the north shore and the office towers opposite.
  for(const args of [[177,417,8,27,4,0,2],[168,440,13,7,4],[201,441,10,8,4],
    [218,415,12,5,5],[247,428,17,6,5],[258,454,7,20,5,0,2],[227,465,17,6,5],
    [306,460,7,18,4,.09],[326,462,8,16,4,-.222],[350,452,7,15,4,-.321],
    [371,444,22,7,4,-.433,2],[379,417,15,7,4],[396,431,8,10,4,-.31],
    [501,555,8,12,8,-.3,2],[492,550,7,7,7,-.28],[508,562,12,7,5,-.321],
    [97,558,26,10,8,.321],[152,577,16,7,9,.15],[170,589,12,13,11,.21,2],
    [190,586,8,11,14,.189,2],[146,601,11,11,5,.199],[70,547,19,13,9,.3],
    [169,657,18,10,12,.006,2],[210,650,18,10,11,-.06,2],
    [191,677,37,13,6,0,1],[213,706,23,11,6,0,2],[226,732,7,18,12,0,2],
    [215,750,12,17,8,0,2],[251,827,10,14,6,0,2],[217,812,21,10,7,.72,2],
    [233,833,19,11,6,.72,2],[267,847,12,9,7,0,2],[143,817,25,10,7,.797,2],
    [146,845,25,8,6],[106,796,12,17,8,0,2],[91,836,14,14,10,0,2],
    [305,809,8,21,8,0,2],[324,800,29,8,5,0,2],[341,818,8,22,7,0,2],
    [323,825,22,8,6,0,2],[315,848,25,9,7,0,2],[290,802,7,21,5],
    [195,735,7,34,6,0,2],[243,787,24,8,7,0,2],
    [299,900,8,19,5],[317,896,8,19,5],[336,907,6,25,5],[354,922,8,22,6],
    [364,954,8,31,4,.423],[398,927,7,21,4],[457,943,33,11,4,-.08],
    [450,822,20,8,3,.788,2],[460,822,20,8,3,-.791,2],[451,842,18,9,4],
    [468,848,16,5,4],[839,453,18,7,4,-.321],[922,476,14,6,4,-.312]])block(...args);
  // Multi-wing building on the south-west corner of the primary junction.
  const J=trace([[231,881],[273,881],[249,923],[214,918],[214,902]]),E=trace([[229,895],[252,894],[240,910],[225,909]]);
  function border(P,w,z,h,c){hedge([...P,P[0]],w,z,h,c,9,w>13.5?.09:.006)}
  border(J,13.277,4.033,16.849,0x6e7c84);
  for(let j=0;j<5;j++)border(J,13.778,5.222+3.927*j,1.128,0xcdc7b6);
  for(let j=0;j<J.length;j++){
   const [x,y]=J[j],[X,Y]=J[(j+1)%J.length];
   const n=Math.max(2,Math.round(hypot(x-X,y-Y)/7.379));
   for(let k=0;k<n;k++)box(x+(X-x)*k/n,y+(Y-y)*k/n,.81,.787,.111,4.373,pale)
  }
  border(E,2.918,4.021,17.426,slate);
  // Low industrial and commercial blocks frame the southern fields.
  for(const args of [[349,776,23,8,9.8],[370,778,12,8,9.6],
    [357,716,14,7,8.732],[380,703,17,6],[361,758,12,5],[374,761,6,8],
    [359,826,9,22],[375,831,7,24],[397,819,10,13],[413,850,15,6],
    [505,830,14,8],[492,830,9,17],[516,829,6,26],[529,831,5,33],
    [399,891,21,6],[408,905,24,8],[414,929,21,10],[452,891,18,9],
    [497,880,15,8],[517,889,12,23],[541,921,15,6],[577,931,34,8],
    [606,779,15,8],[614,796,22,6],[626,813,17,16],[603,823,8,22],
    [661,843,10,15],[710,802,18,11],[698,756,11,8],[699,719,10,17],
    [703,672,9,4],[704,679,9,4],[704,687,9,4],[702,777,9,7],
    [841,579,24,14],[887,583,44,18],[971,582,54,19],[1024,577,23,16],
    [821,540,9,26],[826,493,11,9],[900,494,15,10,8.4,-.338],[958,497,21,10,9.812,-.226]])depot(...args);
  for(let j=0;j<5;j++)for(let k=0;k<7;k++){
   depot(814+j*39.871,633+k*29.889,16+6*rnd(),9+5.714*rnd(),6.214+rnd()*4.794)
  }
  for(const args of [[364,800,41,7,true],[495,836,64,42,true],[331,916,29,22,true,.118],
     [394,882,40,13],[371,843,33,21,true],[348,864,28,5,true],[632,840,30,22,false],
     [237,650,24,21],[314,783,41,12],[828,524,15,56,true],[939,542,189,36,true]])parking(...args);
  for(let j=0;j<102;j++){
   const x=-1732.017+17.791*j;
   for(let s of pair){
    const y=707.557+s*19.815;
    if(Math.abs(x+1110)>24.79&&Math.abs(x+790)>9.8&&rnd()<.79)tree(x,y,.639+.59*rnd())
   }
  }
  for(let j=0;j<50;j++){
   const y=-51.603+j*14.807;
   if(y< -21)continue;
   for(let s of pair)if(s<0||y<468||y>540)tree(-1110.91+22.677*s,y,.81+.39*rnd())
  }
 }
 westWing();eastWing();rooftops();
 grounds();planting();garage();arrival();lakefront();parkway();athletics();neighbourhood();
}
