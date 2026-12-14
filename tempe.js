// Horizon Bay, Tempe. Roof, courtyard, garage and road axes follow the
// existing Novus property, with east along +X and south along +Y. Heights
// and bay spacing were estimated from the two CBRE architectural views.
export function tempe(api,assets){
 const {T,axis,rect,tri,quad,slab,disk,link,tree,shrub,signage,lampPool,motorcar,
  atelier,marks,rnd,withFinish:finish}=api;
 const {cos,sin,PI,hypot,atan2}=Math,TAU=2*PI,pair=[-1,1];
 const beam=atelier(0,0).beam;
 const pale=0xe8e0cf,pewter=0x88929e,alum=0xc8d0d3,
  slate=0x525f71,rail=0x2f3540,iron=0x393c40,bronze=0x84735c,
  brick=0xd67948,brick2=0xc67444,brick3=0xd88754,ash=0xafa695,stone=0xc6b49a,
  road=0x626265,paver=0xbda98e,tan=0xc7b697,turf=0x80a441,dry=0xb8a582;
 const roof=15.48,returnRoof=14.57,grade=.32,front=10.29,bay=9.398;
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
 function windows(W,L,R,z,Z,n,offset=0,light=false,unit=0){
  const {panel,b}=W,d=(R-L)/n;
  const tints=z<2?[0x465553,0x57635e,0x43515b,0x414e52,0x505858]:
   light?[0x496972,0x477484,0x557d89,0x4b737e,0x446a74]:
    [0x123e8a,0x173f7c,0x153575,0x194772,0x204d89];
  for(let j=0;j<n;j++){
   const m=L+d*(j+.5);
   panel(m,offset,d,z,Z-z,tints[(j*11+Math.floor(j*.39))%5],13);
   if(z<=2&&Z<5){
    // Transparent outer pane and the darker glass return sit on separate
    // planes. Their reflections change as the camera passes the corner.
    panel(m,offset+.017,d-.045,z+.065,Z-z-.16,light?0x618181:0x496171,17);
    if(j%5===2||j%8===4)panel(m,offset+.009,d-.126,z+.611,.026,0x62716a,9);
   }
   if(z>2){
    panel(m,offset+.008,d-.036,Z-.396,.383,light?0x374655:0x202e43,13)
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
 function canopy(W,u,w,d,z,f=slate){
  const {p,b,r}=W;
  b(u,d/2,w,d,z,.137,rail,7);
  finish(7,()=>quad(p(u-w/2,0,z),p(u+w/2,0,z),p(u+w/2,d,z),p(u-w/2,d,z),f));
  for(let s of pair){
   const X=u+s*(w/2-.366);
   r([X,.017,z+2.338],[X,d-.359,z+.132],.029,pewter);
   b(X,.063,.219,.173,z+2.205,.265,iron,7)
  }
  const segments=Math.max(4,Math.round(w/1.32));
  for(let i=0;i<=segments;i++){
   const x=u-w/2+.025+(w-.05)*i/segments;
   b(x,d*.51,.089,d*1.015,z-.112,.189,alum,7)
  }
  b(u,d+.012,w+.08,.122,z-.021,.244,f,7);
 }
 function entrance(W,u,w,z,zTop,outdoor=true){
  const {b,p,panel,r,text}=W;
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
  if(outdoor){
   canopy(W,u,w,3.32,zTop+.082);
   text('1337',u,.057,z+3.127,.779,.289,0xf4f0e5)
  }
 }
 function eave(x,y,w,d,z){
  // A buff soffit sits behind the folded blue-grey drip edge.
  box(x,y,w,d,z-.484,.476,slate,7,0,0xdfddd5);
  finish(9,()=>quad(...rect(x,y,w,d,0,z-.485),0xd5ab7c));
  for(let s of pair){
   box(x,y+s*(d*.5-.052),w,.113,z-.556,.094,rail,7);
   box(x+s*(w*.5-.049),y,.102,d-.142,z-.555,.075,rail,7);
   box(x,y+s*(d*.5-.05),w,.106,z-.072,.072,pewter,7);
   box(x+s*(w*.5-.046),y,.098,d-.128,z-.072,.072,pewter,7)
  }
 }

 function westWing(){
  const S=wall(0,front),W=wall(-57.47,0,PI/2),N=wall(0,-27.336,PI);
  // The long volume is a two-storey glazed cantilever above a narrower
  // entrance floor. Form the exposed soffit separately on its west end.
  box(-21.202,-8.866,66.203,36.699,grade,3.641,0x243233,13);
  box(-21.943,-8.614,69.532,36.964,3.89,10.862,0x232d38,13);
  box(-21.863,-8.611,70.228,37.101,14.17,.87,rail,7);
  finish(9,()=>quad(...rect(-22.289,-8.611,69.454,36.351,0,3.891),0xb08e6a));
  eave(-22.884,-8.555,73.532,41.87,roof);

  // South front. Above the three shorter brick piers the louvres run
  // through, then the last four piers reach the underside of the eave.
  const piers=Array.from({length:7},(_,j)=>-43.05+bay*j);
  windows(S,-54.425,13.153,grade,4.08,43,-.527,false,1);
  windows(S,-57.412,-43.087,4.38,9.731,9,-.152,false,7);
  windows(S,-43.05,13.237,5.57,8.283,36,-.226,false,4);
  windows(S,-57.024,13.203,9.614,14.778,45,-.163,false,4);
  fascia(S,-57.429,-43.04,.198,.443,4.231,.408,slate);
  fascia(S,-57.429,-42.9,.198,.443,9.458,.425,slate);
  fascia(S,-51.982,13.257,.216,.491,3.983,1.655,slate,5);
  fascia(S,-43.098,13.257,.225,.527,8.257,1.395,slate,4);
  for(let i=0;i<piers.length;i++){
   const x=piers[i];
   pillar(S,x,1.166,.287,i<3?9.602:roof-.486,i<3?.543:.797,i<3?1.255:2.092,[brick2,brick,brick3][i%3]);
   if(i<3){
    S.b(x,.042,.14,.412,9.643,5.101,pewter,7);
    S.b(x,.177,.067,.284,9.643,5.101,alum,7);
   }
   if(i>0){
    const m=x-bay/2;
    S.b(m,.031,.132,.502,9.617,5.112,pewter,7);
    S.b(m,.251,.097,.209,9.617,5.112,rail,7);
    S.b(m,.119,.11,.308,5.585,2.658,alum,7);
    S.b(m,-.218,.141,.593,.322,3.696,rail,7);
   }
  }
  // Recessed lantern, illuminated address and two intersecting sun shelves.
  pillar(S,-52.335,1.46,grade,4.331,.392,1.805,brick,false);
  S.b(-52.875,.566,.365,.365,2.92,.339,rail,7);
  S.b(-54.905,.073,4.71,.924,3.86,.51,rail,7);
  S.b(-54.905,.073,4.886,.992,4.296,.09,pewter,7);
  S.text('1337',-55.836,.546,4.109,1.005,.317,0xfffff3);
  S.b(-52.393,.211,.19,.471,9.714,5.185,pewter,7);
  S.b(-52.393,.568,.229,.062,9.714,5.185,rail,7);
  S.b(-22.327,.165,69.475,.724,11.627,.107,rail,7);
  S.b(-49.886,.346,14.887,.524,7.814,.114,rail,7);
  S.b(-21.936,.031,70.304,.738,14.198,.464,rail,7);
  for(let j=0;j<15;j++){
   const u=-56.98+4.665*j;
   S.b(u,.072,.077,.398,11.653,2.628,alum,7);
   S.b(u,.095,.058,.232,9.742,1.883,pewter,7);
  }

  // Shallow west-facing bay. Structural bracing is visible through the
  // screens, including the returned corner where the upper glazing steps.
  windows(W,-27.18,9.86,grade,3.94,24,-2.771,false,1);
  windows(W,-27.176,10.216,4.516,9.698,24,-.16,false,8);
  windows(W,-27.176,-4.059,9.802,14.638,15,-.16,false,8);
  windows(W,-4.059,10.131,9.802,14.638,9,-.506,false,4);
  fascia(W,-27.234,10.329,.127,.48,4.187,.46,slate);
  fascia(W,-27.234,10.329,.124,.466,9.392,.487,slate);
  fascia(W,-26.49,10.585,-.227,1.41,3.851,.45,slate);
  W.b(-8.48,.176,37.39,.679,7.741,.124,pewter,7);
  W.b(-15.55,.211,23.166,.709,11.631,.11,rail,7);
  W.b(-8.47,-.024,37.571,.678,14.209,.486,rail,7);
  for(let i=1;i<=7;i++){
   const y=-27.159+4.661*i;
   const z=i>5?9.581:15.004;
   W.b(y,.151,.122,.552,4.395,z-4.395,slate,7);
   W.b(y,.431,.063,.043,4.398,z-4.398,alum,7);
   if(i>5)continue;
   for(const s of pair){
    W.r([y-2.326+s*2.123,.067,9.985],[y-2.326-s*2.123,.067,14.55],.023,alum);
    W.b(y-2.326+s*2.111,.062,.126,.141,10.017,.115,alum,7)
   }
  }
  for(let x of [-27.06,-4.061])W.b(x,-.16,.093,.855,9.786,4.494,pewter,7);
  W.b(3.072,-.218,14.316,.59,11.636,.108,rail,7);
  pillar(W,-25.544,1.276,.29,3.902,-2.554,1.827,brick2,false);
  // A pair of glazed doors is set into the returning ground-floor wall.
  entrance(wall(-54.699,0,PI/2),-5.147,3.092,grade,3.741,false);
  function serviceFront(W,L,R){
   const w=R-L;
   windows(W,L,R,grade,4.278,Math.round(w/1.55),-.082,true,1);
   windows(W,L,R,5.373,8.553,Math.round(w/1.55),.031,true,4);
   windows(W,L,R,9.863,14.235,Math.round(w/1.55),.031,true,5);
   fascia(W,L,R,.214,.39,4.136,1.281,pewter,4);
   fascia(W,L,R,.214,.39,8.491,1.427,pewter,4);
   W.b((L+R)/2,.131,w,.485,14.199,.484,rail,7);
   const count=Math.round(w/9.64);
   for(let j=0;j<count;j++){
    const X=L+w*(j+.59)/count;
    pillar(W,X,1.04,.272,j%3===1?9.924:roof-.49,.53,1.17,brick);
   }
  }
  serviceFront(N,-13.245,57.131);
  const E=wall(13.16,0,-PI/2);
  windows(E,-9.927,27.18,grade,14.258,23,0,true,4);
  for(const h of [3.921,8.76])fascia(E,-9.926,27.184,.193,.357,h,.931,slate);
 }

 function eastWing(){
  const W=wall(20.12,0,PI/2),S=wall(0,28.258),N=wall(0,-23.391,PI),E=wall(56.959,0,-PI/2);
  box(38.568,2.114,35.941,50.274,grade,13.799,0x273849,13);
  eave(38.531,2.367,41.644,56.376,returnRoof);
  for(const [F,L,R,k] of [[W,-23.3,28.329,0],[S,20.131,56.883,1],
    [N,-56.883,-20.131,2],[E,-28.188,23.278,3]]){
   const w=R-L,n=Math.round(w/1.504);
   windows(F,L,R,grade,3.998,n,.018,true,1);
   windows(F,L,R,5.18,8.526,n,.037,true,4);
   windows(F,L,R,9.594,13.982,n,.037,true,6);
   fascia(F,L-.12,R+.123,.204,.416,3.907,1.358,pewter,4);
   fascia(F,L-.12,R+.123,.204,.416,8.444,1.225,pewter,4);
   F.b((L+R)/2,.064,w,.53,13.856,.274,rail,7);
   if(k===0)for(let j=0;j<5;j++)pillar(F,13.53+bay*(1-j),1.253,.291,14.084,.547,1.078,brick3,j<2);
   else if(k===1){
    for(let j=1;j<11;j++){
     F.b(L+j*w/11,.312,.073,.479,5.265,3.167,alum,7);
     F.b(L+j*w/11,.233,.063,.422,9.727,4.226,pewter,7)
    }
    for(const u of [24.167,51.866])pillar(F,u,1.303,.284,3.907,.222,1.32,brick,false);
   }else for(let j=1;j<5;j++)pillar(F,L+j*w/5,1.229,.275,j%3?9.659:14.033,.62,1.17,brick2);
  }
  // The glazed link ties the two wings together at a through-lobby.
  const L=wall(0,6.129),R=wall(0,-21.674,PI);
  box(16.432,-7.774,7.421,27.557,grade,13.662,0x223242,13);
  box(16.432,-7.774,7.612,28.49,13.978,.372,slate,7,0,pale);
  for(const [F,x] of [[L,16.658],[R,-16.658]]){
   windows(F,x-3.632,x+3.632,grade,13.917,6,.018,true,8);
   F.b(x,.149,7.361,.294,8.687,.32,pewter,7);
   entrance(F,x,6.07,grade,4.068);
   for(let k of pair){
    const U=x+2.91*k;
    F.b(U,.216,.094,.144,grade,4.01,alum,7);
    F.b(U,.154,.091,.141,4.562,8.94,alum,7)
   }
  }
  entrance(E,-2.41,4.413,grade,3.836);
 }

 function rooftops(){
  for(const [x,y,w,d,z] of [[-22.884,-8.555,73.532,41.87,roof],[38.531,2.367,41.644,56.376,returnRoof]]){
   for(let i=1;i<Math.floor(w/3.31);i++)pad(x-w/2+i*3.32,y,.024,d-.43,z+.003,0xbebbb4,9);
   for(let k of pair){
    box(x,y+k*(d/2-.503),w-.839,.155,z,.239,alum,7);
    box(x+k*(w/2-.479),y,.159,d-1.097,z,.226,alum,7);
    for(let i=-2;i<3;i++)box(x+k*(w/2-1.131),y+i*d*.17,.301,.311,z,.146,pewter,7);
   }
  }
  // The narrow L-shaped mechanical screen spans the two roofs.
  const edge=[[-17.33,-23.83],[44.283,-23.83],[44.283,14.79],[31.642,14.79],[31.642,4.89],[-17.33,4.89]];
  for(let i=0;i<edge.length;i++){
   const [x,y]=edge[i],[X,Y]=edge[(i+1)%edge.length];
   const f=wall(x,y,atan2(Y-y,X-x)),w=hypot(X-x,Y-y);
   f.b(w*.5,0,w+.086,.226,14.33,3.15,0xc86b40,8);
   f.b(w*.5,0,w+.126,.277,17.45,.079,brick2,7);
   for(let j=0;j<Math.ceil(w/3.12);j++)f.b(.049+j*3.106,0,.103,.278,14.53,2.897,slate,7)
  }
  box(10,-8.951,53.511,25.975,14.398,1.201,0xd4d0cb,7);
  for(const [x,y,l,w,h] of [[-7.24,-10.28,8.676,10.31,1.23],[16.36,-8.366,9.184,8.768,1.46],
    [30.45,-8.232,8.28,8.247,1.716],[37.737,7.943,7.861,7.753,2.4]]){
   const z=y>0?returnRoof:15.574;
   box(x,y,w+.369,l+.269,z,.189,rail,7);
   box(x,y,w,l,z+.121,h,pewter,7,0,alum);
   for(let j=0;j<3;j++)for(let k of pair){
    const u=x+k*w*.213,v=y+l*(j-1)/3.224;
    post(u,v,z+.121+h,.987,.071,rail,7,14);
    post(u,v,z+.192+h,.239,.094,pewter,7,8);
    for(let n=0;n<4;n++)box(u,v,1.957,.032,z+h+.195,.066,pewter,7,n*PI/4);
   }
   for(let k of pair){
    box(x+w*k*.569,y,.684,l*.78,z+.21,h*.72,slate,7);
    for(let j=0;j<4;j++)box(x+w*k*.569,y,.732,.088,z+.284+(.124*j),.081,slate,7)
   }
  }
  for(let k of pair) {
   box(4.432,-7.192+k*4.58,13.496,.589,15.646,.682,pewter,7);
   for(let i=-1;i<3;i++)box(3.614+i*3.004,-7.192+k*4.58,.181,.694,15.645,.739,rail,7)
  }
 }
 // The walks flank the building datum. The lawn and its surrounding
 // landings sit lower, so that all three risers remain visible.
 function grounds(){
  polygon([[-87,10],[-77,-35],[-65,-73],[-46,-89],[139,-89],[154,-79],[154,95],[139,111],[91,111],[79,118],[65,113],[65,43],[-88,43]],.037,dry,6);
  box(-21.436,-8.682,73.487,40.812,.035,.275,ash,3);
  box(38.455,2.311,40.66,55.79,.036,.277,stone,3);
  box(16.429,-2.014,8.839,62.424,.035,.267,stone,3);
  pad(-39.5,14.51,96,5.84,.235,stone,3);
  pad(-73,-8.047,28.5,2.45,.238,paver,3);
  pad(-58.914,-9.3,7.114,42.045,.269,stone,3);
  pad(-22.845,-30.875,76.617,5.273,.285,stone);
  pad(16.531,-39.236,6.04,30.83,.286,paver);
  pad(39,-27.954,44,5.459,.289,stone);
  pad(60.06,2.68,3.491,63.677,.285,paver);
  pad(66.34,2.304,10.24,5.612,.271,stone);
  pad(62.44,34.411,20.143,7.01,.273,stone);
  pad(40.36,32.308,46.83,5.69,.266,paver);
  pad(-11.872,37.397,152.634,5.496,.193,paver);
  // Southern promenade, garden trails, paving headers and lawn.
  pad(-61.901,26.217,51.388,16.588,.137,turf,2);
  pad(-72.612,34.71,30.768,1.557,.274,turf,2);
  pad(-73.61,15.576,27.684,4.741,.244,0xaa987b,6);
  line([-88,8.51],[-52.32,15.77],1.91,.277,stone,3);
  line([-75.77,34.949],[-69.872,15.613],1.987,.276,stone,3);
  line([-64.481,16.196],[-54.613,35.341],2.153,.251,paver,3);
  line([-36.813,13.96],[-36.795,35.375],3.459,.228,stone,3);
  pad(-69.918,17.619,36.189,1.648,.27,paver);
  pad(-46.972,17.391,22.267,1.648,.272,paver);
  // This offset bend in the path meets the bollards at the two corners.
  line([-62.62,19.737],[-49.92,32.998],1.418,.246,0xad9c80,3);
  line([-49.92,32.998],[-35.98,35.062],1.456,.245,0xad9c80,3);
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
   [2.033,30.496,5.613,.478,PI/2],[10.965,25.985,5.346,.875,PI/2]]){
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
 function hedge(path,width,z,height,c=stone,f=9){
  for(let i=1;i<path.length;i++){
   const [x,y]=path[i-1],[u,v]=path[i];
   box((x+u)/2,(y+v)/2,hypot(x-u,y-v)+.006,width,z,height,c,f,atan2(v-y,u-x))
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
 // Three open storeys and a roof deck. The central parking aisle ramps
 // between the two level modules, with landings inside the end bays.
 function garage(){
  const L=73.37,R=130.116,T=-15.24,B=87.49,X=101.743,Y=36.125;
  const concrete=0xa9aaa1,cap=0xc9c9bb,deep=0x7c807d,deck=.213,pitch=3.237;
  const rampA=-3.37,rampB=75.63;
  const innerL=92.576,innerR=110.927;
  const row=(x,z,N=28,base=-2.446)=>{
   for(let i=0;i<=N;i++)stripe(x,base+i*2.743,5.366,.089,z+.009);
  };
  box(X,Y,R-L,B-T,.076,.137,deep,3);
  for(let l=0;l<=3;l++){
   const z=deck+pitch*l;
   if(l){
    // The parking bays face outwards, flanking two light wells.
    for(const [a,b] of [[L,innerL],[innerR,R]]){
     box((a+b)/2,Y,b-a,B-T,z-.223,.223,deep,9,0,l===3?0xc7c5bc:0x949690);
     for(let j=0;j<12;j++){
      const y=T+.26+j*9.292;
      box((a+b)/2,y,b-a-.165,.422,z-.563,.359,0x777b79,9)
     }
    }
    for(const [a,b] of [[T,rampA],[rampB,B]]){
     box(X,(a+b)/2,innerR-innerL,b-a,z-.219,.219,deep,9,0,l===3?cap:0x91928e);
    }
    for(const s of pair){
     const x=X+s*(R-L)*.5;
     box(x,Y,.318,B-T,z-.497,1.544,concrete,9,0,cap);
     box(x,Y,.363,B-T+.29,z+1.031,.075,cap);
     box(X,Y+s*(B-T)*.5,R-L,.329,z-.486,1.535,concrete,9,0,cap);
     box(X,Y+s*(B-T)*.5,R-L,.366,z+1.036,.073,cap);
     for(let j=0;j<11;j++){
      const v=T+4.74+j*9.305;
      box(x-s*.286,v,.248,8.575,z-.604,.133,deep);
      if(j%2===0)box(x-s*.922,v,.13,1.143,z-.559,.104,0xebe7d2,18);
     }
    }
   }
   if(l!==3){
    const ground=rampA,top=rampB;
    // The inclined slab is a single continuous surface. Two actual
    // concrete barriers follow its grade and connect to the roof.
    for(let s of pair){
     const x=X+s*8.738;
     const ramp=(u,v,h=0)=>[x+u,v,z+(v-ground)/(top-ground)*pitch+h];
     finish(9,()=>{
      for(let h of [0,.964]){
       const u=h===0?.145:.107;
       quad(ramp(-u,ground,h),ramp(u,ground,h),ramp(u,top,h),ramp(-u,top,h),cap)
      }
      for(const k of pair)quad(ramp(k*.143,ground,-.19),ramp(k*.143,top,-.19),ramp(k*.143,top,.975),ramp(k*.143,ground,.975),concrete)
     });
     for(let j=0;j<27;j++){
      const v=ground+1.09+j*2.827;
      finish(9,()=>quad(ramp(-s*.41,v,.019),ramp(-s*.41,v+.092,.019),ramp(-s*5.68,v+.092,.019),ramp(-s*5.68,v,.019),paint))
     }
    }
    finish(9,()=>quad([X-8.608,ground,z],[X+8.608,ground,z],[X+8.608,top,z+pitch],[X-8.608,top,z+pitch],l===2?0xbcbdb6:0x8e908a));
   }
   if(l===3){
    box(X,3.01,18.351,12.76,z-.207,.207,deep,9,0,cap);
    box(X,9.459,18.445,.259,z-.129,1.181,concrete);
    for(let j=0;j<6;j++)stripe(94.66+j*2.827,5.227,5.515,.093,z+.018,PI/2)
   }
   for(const s of pair){
    const G=X+s*18.61;
    row(X+s*25.27,z);
    row(X+s*12.389,z);
    for(const j of [0,1,2,3])arrow(G,7.28+j*18.07,s<0?0:PI,z+.023,paint,.84);
    for(let j=0;j<20;j++)stripe(X-26.04+j*2.743,Y+s*48.479,5.481,.099,z+.016,PI/2);
    if(l===3){
     box(X+s*9.198,Y,.184,79.91,z-.131,1.096,concrete);
     for(const j of [0,1,2,3,4]){
      const y=-2.104+j*19.112;
      box(X+s*9.557,y,.249,.267,z,.484,concrete);
      box(X+s*9.553,y,.102,.111,z+.411,3.179,iron,7);
      box(X+s*9.608,y,.759,.303,z+3.527,.146,rail,7)
     }
    }
   }
  }
  // The doubled edge columns carry the split-floor beams and wind bracing.
  for(const x of [L+.146,innerL-.161,innerR+.161,R-.146]){
   for(let j=0;j<=11;j++){
    const y=T+.269+j*9.289;
    box(x,y,.534,.506,deck,3*pitch+1.041,concrete);
    if(x<L+1||x>R-1){
     box(x+(x<X?-.238:.238),y,.293,.441,deck,pitch*3+1.06,deep);
     mark(x,y,.871,.907,.671)
    }
   }
  }
  // Open steel stair cage beside the brick lift shaft. Its oversailing
  // blue-grey canopy and diagonal flights are visible from the courtyard.
  function stairs(x,y,opposite=false){
   const {b,r,panel}=wall(x,y,opposite?-PI/2:PI/2);
   b(3.963,0,3.474,6.203,.188,12.689,brick2,8,brick);
   b(3.963,0,3.542,6.301,12.855,.135,slate,7);
   b(-1.424,0,8.085,5.618,12.836,.221,slate,7);
   for(const s of pair){
    b(-1.467,s*2.692,8.337,.201,12.713,.158,rail,7);
    for(const u of [-4.969,1.982])b(u,s*2.358,.179,.182,.187,12.608,rail,7);
    for(const j of [0,1,2,3]){
     const z=deck+pitch*j;
     if(s===1)b(-3.948,.033,2.194,4.995,z-.184,.183,deep);
     b(-4.979,s*1.914,.089,.085,z,1.069,iron,7);
     b(-3.915,s*2.354,2.067,.078,z+1.04,.059,pewter,7);
     if(j===3)continue;
     const h=pitch/2;
     if(s===1)b(1.163,.033,1.79,4.995,z+h-.206,.206,concrete);
     for(let k=0;k<10;k++){
      const u=s===1?-2.827+k*.324:.254-k*.324;
      const a=z+(s===1?0:h)+(k+1)*h/10;
      b(u,s*1.081,.328,1.924,a-.136,.137,deep,9);
      if(k%3===0)b(u,s*2.008,.048,.051,a,1.063,pewter,7);
     }
     if(s===1)r([-2.967,s*2.008,z+1.068],[.417,s*2.008,z+1.068+h],.031,pewter,5);
     if(s===-1)r([.417,s*2.008,z+h+1.068],[-2.967,s*2.008,z+pitch+1.068],.031,pewter,5)
    }
   }
   for(const l of [0,1,2,3]){
    const z=deck+pitch*l;
    panel(4,3.108,1.824,z,2.324,slate,7);
    b(4,3.143,1.887,.056,z+2.266,.11,rail,7);
    b(4,3.166,.041,.071,z,2.312,rail,7)
   }
  }
  stairs(75.142,42.169);
  stairs(127.547,-9.496,true);
  for(const x of [L+.645,R-.645]){
   for(const [a,b] of [[-14.79,-5.59],[23.001,32.302],[69.266,78.545]]){
    for(const j of [0,1,2])for(const s of pair){
     const y=(a+b)*.5;
     rod([x,y+(a-b)*.48*s,deck+j*pitch+.242],[x,y-(a-b)*.48*s,deck+j*pitch+2.846],.055,pewter)
    }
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
  ribbon(apron,.369,.136,kerb,9);
  const west=[[37.988,-96.41],[37.988,-78.83],[37.907,-70.178]];
  const east=[[146.581,-92.539],[146.622,-61.794],[146.802,-34.679],
    [144.351,-21.431],[143.949,-12.214],[143.935,90.239],
    ...arcPts(135.469,90.239,8.466,.287,PI/2),[99.247,98.705],[94.129,99.836],[82.946,106.498],
    ...arcPts(79.616,100.529,6.838,1.2,2*PI+.06,19)];
  ribbon(west,8.728,.142,bitumen);
  ribbon(east,8.623,.141,bitumen);
  ribbon([[116.848,-25.326],[146.638,-25.326]],8.047,.138,asphalt);
  ribbon([[111.671,-21.765],[137.727,-21.765],[145.184,-20.04]],8.122,.13,asphalt);
  for(const s of pair){
   ribbon(west,.231,.166,kerb,9,s*4.266);
   ribbon(east.slice(0,18),.211,.167,kerb,9,s*4.174);
   const v=37.988+s*5.361;
   for(const [y,k] of [[-73.623,-1],[-94.213,1]]){
    const p=arcPts(v+2.543*s,y+3.349*k,3.55,s===1?PI:0,s===1?PI-.5*k*PI:-.5*k*PI,8);
    polygon([...p,[v-2.67*s,y+5.492*k],[v+3.348*s,y-.248*k]],.152,bitumen,4);
    ribbon(p,.211,.172,kerb,9);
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
  for(const [l,r] of [[-44.045,-14.247],[-11.236,30.613],[48.133,77.076],[79.946,102.035],[104.913,117.931]]){
   box((l+r)/2,-55.395,r-l,.844,.133,.084,kerb,9,0,stonework);
   stripe((l+r)/2,-55.396,r-l,.314,.223,shoulder);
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
  for(const x of [-3.61,1.611,6.831,12.05,22.879,28.099,33.319]){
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
  pad(69.734,-29.437,12.757,9.812,.172,stonework);
  pad(68.583,37.04,11.027,5.681,.224,stone);
  pad(62.994,42.971,4.03,96.681,.082,0xb29c78,6);
  pad(132.95,36.225,4.238,97.336,.085,0xa99172,6);
  for(const x of [63.102,133.227]){
   for(let j=0;j<19;j++){
    const y=-9.942+j*5.034;
    if(x<80&&(Math.abs(y-2.133)<4.317||Math.abs(y-36.93)<4.961))continue;
    for(let k=0;k<4;k++)shrub(x+(rnd()-.5)*2.838,y+.887*(k-2),.087,.744+.676*rnd(),.458+.411*rnd(),k===0?1:0);
    if(j%2===0)tree(x,y,.383+rnd()*.138)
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
  for(const [x,y,z] of [[-59.18,-34.47,.185],[-58.99,-30.17,.243],[-62.31,-4.03,.215],[-60.86,-3.98,.222],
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
   [-67.16,4.803,.053,2.975],[-69.624,14.74,.241,3.581],[-61.2,-18.48,.269,3.668],
   [-44.014,13.837,.249,3.028],[-39.209,13.714,.257,2.797],[-34.547,23.985,.178,5.156],
   [-29.074,13.282,.252,3.017],[-25.772,13.592,.252,3.219],[-19.999,13.576,.252,3.046],
   [-14.892,13.492,.249,2.957],[-9.086,13.64,.253,3.163],[-3.725,13.576,.251,3.106],
   [.084,13.689,.253,2.983],[4.912,13.624,.25,3.287],[8.623,18.551,.253,3.44],
   [11.451,29.687,.253,3.612],[-36.687,13.811,.248,3.109],
   [-42.594,23.868,.136,2.983],[-45.521,28.815,.136,3.333],[-49.936,32.102,.141,3.12]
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
   const y=22.751+.998*i;
   for(const s of pair){
    post(7.93+.354*s,y,.252,.026,.681,rail,7,7);
    rod([7.93+s*.354,y,.933],[7.93+s*.251,y,1.057],.026,rail,6);
    post(7.93+.354*s,y,.255,.059,.033,pewter,7,8);
   }
   rod([7.679,y,1.057],[8.181,y,1.057],.026,rail,6);
   mark(7.93,y,.69,.226,.722)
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
    if(Math.abs(u-132)<19.62||Math.abs(u+1110)<39.79||Math.abs(u-446)<37.225)continue;
    tree(u,v,.48+.362*rnd());
    for(let k=-3;k<=3;k++)shrub(u+2.033*k,v+(rnd()-.5)*2.18,.122,1.428,.501+rnd()*.291,0);
    if(Math.abs(u)<236)streetLamp(u+5.617,v,.128,8.278,a+PI*.5);
   }
  }
  // Turn pockets and flush crossover immediately north of the parcel.
  const turn=[[38.11,-107.875],[97.392,-105.113],[117.493,-103.166],[131.244,-100.891]];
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
  const north=trace([[38,434],[79,446],[87,443],[103,451],[141,462],[172,473],[226,485],[254,488],[285,489],
   [318,487],[345,481],[372,472],[396,461],[422,445],[436,434],[454,411],[472,399],[487,389],
   [493,377],[554,377],[558,383],[551,396],[554,404],[563,405],[589,400],[623,395],[687,395],
   [709,390],[726,384],[750,383],[757,385]]);
  const south=trace([[761,465],[741,471],[695,475],[651,482],[606,493],[574,501],[537,515],[503,531],
   [468,544],[425,558],[389,567],[350,573],[312,576],[273,576],[237,573],[194,567],[147,551],[98,536],[44,519],[38,517]]);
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
      if(Math.abs(u+1111)>21)tree(u,w,.627+.483*rnd())
     }
    }
   }
  }
  const earth=trace([[409,611],[422,572],[463,557],[509,542],[565,514],[634,490],[692,480],[760,477],
   [777,488],[778,598],[771,603],[719,603],[675,598],[613,599],[543,601],[450,602]]);
  polygon(earth,.073,0xc7b391,6);
  // The graded shore shows winding footpaths and a fork on the levee.
  for(const pts of [
   [[573,602],[567,586],[591,549],[613,532],[632,523],[654,496],[668,487]],
   [[599,600],[615,578],[629,547],[664,531],[679,525],[690,511],[729,487],[752,480]],
   [[519,601],[545,583],[553,565],[563,543],[592,508]],
   [[409,599],[421,588],[485,560],[504,559],[548,534],[575,517],[634,495]],
   [[711,600],[684,579],[651,572],[622,571],[594,579],[568,589]]
  ])ribbon(trace(pts),2.493,.089,0xe0c8a4,6);
  for(let j=0;j<181;j++){
   const x=-348.123+760*rnd(),y=-127.471-rnd()*80.363;
   shrub(x,y,.083,.861+2.291*rnd(),.625+1.227*rnd(),j%3===0?1:0)
  }
  // The detached edge of the eastern dam and buoys at the rowing course.
  const dam=trace([[752.48,379],[758.665,469.19]]);
  hedge(dam,4.387,.147,2.18,0x8c8b7c,9);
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
  function border(P,w,z,h,c){hedge([...P,P[0]],w,z,h,c)}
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
    if(Math.abs(x+1110)>24.79&&rnd()<.79)tree(x,y,.639+.59*rnd())
   }
  }
  for(let j=0;j<50;j++){
   const y=-51.603+j*14.807;
   for(let s of pair)tree(-1110.91+22.677*s,y,.81+.39*rnd())
  }
 }
 westWing();eastWing();rooftops();
 grounds();planting();garage();arrival();lakefront();parkway();athletics();neighbourhood();
}
