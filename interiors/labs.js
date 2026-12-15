// Two different teaching environments reconstructed from the published art.
// All equipment is solid geometry. Local +X is right and Z is elevation.
const pi=Math.PI, tau=2*pi, {cos,sin}=Math;
const steel=0xaeb8bd, dark=0x30343a, ink=0x1a1e24, white=0xf5f3ea;
const brass=0xba9051, ice=0xf6fcff, amber=0xffe1a5;
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>[16,8,0].reduce((c,i)=>(c<<8)|Math.round(lerp(a>>i&255,b>>i&255,t)),0);
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));

function workshop(api,seed){
 const {withFinish:surf,quad,tri,connect,slab,azBeam,marks,signage}=api;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 // Preserve the seeded furniture and surface details after clearing the rooms.
 const advanceLayout=count=>{for(let i=0;i<count;i++)rand()};
 const pick=a=>a[Math.floor(rand()*a.length)];
 const beam=(p,q,r,c,m=7,n=5)=>surf(m,()=>azBeam(p,q,r,c,n));
 const face=(a,b,c,d,t,m=9)=>surf(m,()=>quad(a,b,c,d,t));
 const shade=(x,y,w,d,a=0,p=.66)=>marks.push([x,y,w,d,p,a]);
 const glow=(x,y,w,d,a=0,p=.44)=>marks.push([x,y,w,d,p,a,1]);
 function frame(x=0,y=0,z=0,a=0){
  const p=(u,v,h)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z+h];
  function box(u,v,w,d,l,h,c,m=9,t=0,under=false){
   const [X,Y,Z]=p(u,v,l);
   surf(m,()=>{
    slab(X,Y,w,d,Z,h,c,a+t);
    if(under&&h>0)slab(X,Y,w,d,Z,0,c,a+t)
   })
  }
  function tube(u,v,h,U,V,H,r,col,m=7,n=5){beam(p(u,v,h),p(U,V,H),r,col,m,n)}
  function drum(u,v,l,w,d,h,col,m=7,n=10){
   const [X,Y,Z]=p(u,v,l);
   surf(m,()=>api.disk(X,Y,w,d,Z,h,col,a,col,n))
  }
  function label(u,v,h,width,height,text,col=white){
   const [X,Y,Z]=p(u,v,h);signage(text,X,Y,Z,width,height,a,col)
  }
  function loft(u,v,profile,col,m=9,n=10){
   let prior;
   for(let [h,w,d=w,dx=0,dy=0] of profile){
    const row=Array.from({length:n},(_,j)=>p(u+dx+w*cos(tau*j/n),v+dy+d*sin(tau*j/n),h));
    if(prior)surf(m,()=>connect(prior,row,col));prior=row
   }
  }
  function ball(u,v,h,w,d,r,c,m=9,n=8){
   loft(u,v,[-.5,-.28,0,.28,.5].map(t=>[h+r*sin(t*pi),w*cos(t*pi),d*cos(t*pi)]),c,m,n)
  }
  return {p,box,tube,drum,label,loft,ball}
 }
 const local=frame();
 // Angular stones have independent uneven shoulders, sloped faces and a shadow footprint.
 function rock(x,y,z,w,d,h,c,n=6){
  let a=rand()*tau,tip=[x+w*(rand()-.5)*.7,y+d*(rand()-.5)*.7,z+h];
  const coords=Array.from({length:n},(_,i)=>{
   const t=tau*(i+.35*rand())/n+a,l=.72+rand()*.35;
   return [x+w*l*cos(t),y+d*l*sin(t),z-h*.18]
  });
  const crowns=coords.map(([X,Y])=>[lerp(X,tip[0],.13+rand()*.53),lerp(Y,tip[1],.21+rand()*.27),z+h*(.34+rand()*.58)]);
  surf(6,()=>{for(let j=0;j<n;j++){
   const k=(j+1)%n;
   const b=mix(c,0x1b1213,.1+.26*rand());
   tri(coords[j],coords[k],crowns[j],b);
   tri(crowns[j],coords[k],crowns[k],mix(c,b,rand()));
   tri(tip,crowns[j],crowns[k],mix(c,0xf7dbb3,.08*rand()))
  }});
  if(w>.09)shade(x,y,w*1.52,d*1.55,0,.53)
 }
 // Six-wheel rocker suspension with independently pivoted bogies and mast cameras.
 function rover(x,y,z,a,s,moon){
  const l=frame(x,y,z,a),p=(u,v,h)=>l.p(u*s,v*s,h*s);
  const b=(u,v,w,d,h,j,c,m=9,t=0)=>l.box(u*s,v*s,w*s,d*s,h*s,j*s,c,m,t,true);
  const t=(u,v,h,U,V,H,r,c,m=7)=>beam(p(u,v,h),p(U,V,H),r*s,c,m,6);
  const tire=moon?0x675c4e:0x25201d;
  const ch=moon?0xddd6c4:0xd8c8ac;
  shade(x,y,s*1.67,s*1.04,a,.86);
  for(const j of [-1,1]){
   const axle=.71*j;
   for(let i=-1;i<=1;i++){
    const cx=i*.91;
    const wheel=(v,r,k)=>p(cx+r*cos(k),v,.319+r*sin(k));
    function rim(v,d,r,c,m=7){
      const ring=h=>Array.from({length:22},(_,k)=>wheel(v+h*j,r,k*tau/22));
      surf(m,()=>{let lo=ring(0),hi=ring(d);connect(lo,hi,c);
       for(let k=0;k<22;k++){
        tri(p(cx,v+d*j,.319),hi[k],hi[(k+1)%22],c);
        if(r>.3)tri(p(cx,v,.319),lo[(k+1)%22],lo[k],c)
       }
      })
    }
    rim(axle-.13*j,.255,.313,tire,9);rim(axle+.126*j,.012,.261,ch);
    rim(axle+.139*j,.014,.192,moon?0xafa496:ink);rim(axle+.157*j,.035,.072,steel);
    for(let k=0;k<17;k++){
     const r=k*tau/17;
     beam(wheel(axle-.115*j,.315,r-.06),wheel(axle+.119*j,.315,r+.06),s*.014,tire,9,4);
     if(k%2===0)beam(wheel(axle+.157*j,.206,r),wheel(axle+.157*j,.068,r),s*.01,steel,7,4)
    }
    const [X,Y]=p(cx,axle,0);shade(X,Y,.45*s,.32*s,a);
    t(cx,axle,.32,cx,.41*j,.36,.078,steel);
    t(cx,.58*j,.32,i===-1?-.52:.39,.58*j,.76,.046,ch)
   }
   t(-.52,.58*j,.76,.39,.58*j,.76,.045,steel);
   t(.33,.58*j,.76,0,.49*j,.93,.053,ch);
   b(-.13,.495*j,.92,.047,.76,.24,0xb98a49,7);
   for(let i=0;i<6;i++)b(-.49+.15*i,.52*j,.086,.023,.82,.061,dark)
  }
  b(0,0,1.48,.94,.612,.095,dark,7);
  b(.025,0,1.31,1,.71,.314,ch,7);
  b(.015,0,1.55,1.075,1.03,.053,steel,7);
  for(let i=0;i<5;i++)b(-.62+i*.2,0,.174,.83,1.09,.013,0x24384c,13);
  t(.374,0,1.08,.374,0,1.98,.064,ch);
  for(let h of [1.18,1.63,1.87])b(.374,0,.21,.225,h,.077,dark,7);
  b(.375,0,.27,.76,1.975,.204,ch,7);
  for(let j of [-1,1]){
    t(.48,.212*j,2.064,.59,.212*j,2.064,.084,ink,9);
    t(.59,.212*j,2.064,.596,.212*j,2.064,.056,0x2c5183,13);
    b(.375,j*.384,.141,.022,2.029,.084,ink);
    t(-.62,.354*j,1.07,-.62,.354*j,1.69,.019,steel);
    t(-.62,.354*j,1.68,-.62,.354*j,1.79,.036,dark)
  }
  t(-.65,.29,.86,-1.08,.38,1.42,.068,ch);
  t(-1.08,.38,1.42,-.68,.26,1.58,.073,steel);
  b(-.61,.23,.21,.26,1.48,.19,ink);
  t(-1.09,.27,1.42,-1.09,.48,1.42,.109,dark)
 }
 function shelving(x,y,z,a,w=2.3){
  const {box}=frame(x,y,z,a);
  box(0,0,w,.48,0,2.4,0x887d70);
  for(let i=0;i<5;i++){
   box(0,.27,w-.019,.07,.08+i*.46,.395,0x4f453d);
   box(0,.31,w+.004,.11,.05+i*.46,.04,steel,7);
   let t=.16;
   while(t<w-.3){
    const b=.11+rand()*.18;
    box(t-w/2+b/2,.34,b,.143,.088+i*.46,.2+rand()*.167,pick([white,0x607484,0x9a674b,0x7d868c,0xb79762,0x463e39]),9,0,true);t+=b+.035
   }
  }
 }
 function stool(x,y,z,a,full=false){
  const {tube,box,drum}=frame(x,y,z,a);
  shade(x,y,.52,.48,a);
  drum(0,0,.085,.039,.039,.35,steel,7,8);
  for(let i=0;i<5;i++){
   const A=i*tau/5,r=.31;
   tube(0,0,.14,r*cos(A),r*sin(A),.074,.024,dark);
   drum(r*cos(A),r*sin(A),0,.043,.043,.075,ink,9,6)
  }
  box(0,0,.48,.445,.42,.086,0x242830,9,0,true);
  if(full){
   tube(0,.085,.44,0,.27,.51,.026,steel);
   tube(0,.27,.51,0,.33,1.164,.032,dark);
   for(let j of [-1,1]){
    tube(j*.24,0,.45,j*.24,0,.692,.017,ink);
    box(j*.24,-.031,.046,.228,.67,.037,dark,9,0,true)
   }
   for(let i=0;i<8;i++){
    const width=.493-.09*sin(i*.39);
    box(0,.238+.011*i,width,.055,.59+.072*i,.069,dark);
    for(let j of [-1,1])box(j*width/2,.238+.011*i,.023,.09,.582+.072*i,.08,ink)
   }
  }
 }
 // Workbench, wheeled parts cabinets, terminal display and trays.
 function bench(x,y,z,a,width=2.5,detail=false,wood=true){
  const {box,tube,drum,p}=frame(x,y,z,a),w=width/2;
  box(0,0,width,.84,.77,.065,wood?0xdfb17a:0xc9c6b9,wood?19:7,0,true);
  for(let j of [-1,1]){
   const u=j*(w-.37);
   if(detail||j<0){
    box(u,-.025,.641,.701,.102,.665,dark,7,0,true);
    for(let i=0;i<5;i++){
     box(u,.337,.602,.037,.128+i*.121,.103,0x363d46);
     box(u,.359,.546,.026,.204+i*.12,.016,steel,7)
    }
    for(let k of [-1,1])for(let b of [-1,1])drum(u+k*.26,.239*b,0,.039,.039,.115,ink,9,6)
   }else{
    for(let k of [-1,1])box(j*(w-.086),k*.32,.047,.053,.015,.763,dark,7)
   }
   box(u,.002,.31,.24,.835,.105,pick([ink,0xb28151,0x546773,steel]),7);
   if(detail){
    for(let b=0;b<6;b++){
     const h=.081+rand()*.19,v=-.29+rand()*.51;
     drum(u+(rand()-.5)*.51,v,.84,.026,.026,h,pick([steel,brass,white,dark,0xa14230]),7,6)
    }
    box(u,.235,.361,.154,.838,.036,0x38574e);
    for(let i=0;i<7;i++)box(u-.14+.045*i,.23,.026,.037,.876,.016,i%2?ink:brass)
   }
  }
  const [X,Y]=p(0,0,0);
  if(z<.01)shade(X,Y,w*1.16,.69,a,.54);
  box(.015,-.105,.47,.29,.84,.026,0x414853,7);
  box(.021,-.238,.493,.023,.85,.302,0x242932);
  box(.021,-.223,.464,.008,.865,.272,0x375272,18);
  box(-.098,-.216,.171,.009,.956,.131,0x9dc5d5,18);
  for(let i=0;i<6;i++)box(.116,-.217,.064+.089*rand(),.008,.901+.034*i,.008,i%3?0x87acbe:0xf5da82,18);
  box(0,.08,.42,.16,.838,.018,ink);
  if(detail){
   for(let i=0;i<4;i++)box(0,.036+i*.033,.406,.024,.858,.005,0x465567);
   for(let i=0;i<2;i++){
    const u=rand()*width-width*.5;
    tube(u,.22,.852,u-.28,.3,.849,.006,0x912614,9)
   }
   drum(-.319,.176,.835,.041,.041,.215,0x253445,7);
   drum(-.319,.176,1.05,.031,.031,.029,ink,9)
  }
 }
 // Sliding door assembly. The glazing is inset inside deep reveals on the
 // room side, leaving the end elevations legible on the return walk.
 function portal(x,y,a,title,w=2.85,h=2.43){
  const {box,tube,label}=frame(x,y,0,a);
  box(0,0,w+.317,.199,0,h+.492,0x414145,7,0,true);
  box(0,.133,w+.159,.091,h+.105,.27,0x292c31,7);
  if(title)label(0,.186,h+.216,w*.65,.132,title);
  box(0,.25,w+.221,.178,h+.371,.087,steel,7,0,true);
  box(0,.242,w+.16,.116,h+.356,.013,ice,10,0,true);
  for(let j of [-1,1]){
   const u=w*.252*j;
   box(u,.104,w*.489,.064,0,h,0xbdbcb8,7);
   box(u,.149,w*.442,.031,.52,h-.647,ink,7);
   box(u,.169,w*.423,.033,.57,h-.746,0x778c94,13);
   box(u,.185,w*.425,.02,1.17,.115,0xd0c9c2);
   tube(j*.122,.247,.853,j*.122,.247,1.37,.017,steel);
   for(const z of [.877,1.352])tube(j*.122,.161,z,j*.122,.257,z,.014,steel)
  }
  box(w*.5+.277,.139,.154,.064,1.077,.222,ink);
  box(w*.5+.277,.178,.105,.033,1.207,.05,0x5ec2a7,18)
 }
 function telemetry(x,y,z,a,w,h,isMoon=false){
  const {box,label,p}=frame(x,y,z,a);
  const board=isMoon?0x1a3449:0x422c2d,tone=isMoon?0x90c6d4:0xe5a467;
  box(0,0,w+.112,.097,0,h+.089,0x474349,7,0,true);
  box(0,.057,w,.036,.048,h-.012,board,9,0,true);
  const path=(f,g,u,v,color,r=.0042)=>beam(p(w*f,.093,h*g),p(w*u,.093,h*v),r,color,18,4);
  for(let j=0;j<17;j++){
    const X=-.457+.0378*j;
    path(X,.1,X,.806,mix(tone,board,.771))
  }
  for(let j=0;j<8;j++)path(-.457,.113+.098*j,.148,.113+.098*j,mix(tone,board,.768));
  for(let j=0;j<2;j++)for(let k=0;k<66;k++){
    const graph=t=>[-.154+.252*cos(t),.456+(.123+.126*j)*sin(t)+.125*cos(t+1.571*j)];
    const t0=tau*k/66,t1=tau*(k+1)/66;
    path(...graph(t0),...graph(t1),j?tone:white,.0075)
  }
  for(let j=0;j<13;j++){
   const Y=.156+.049*j;
   path(.21,Y,.27+.154*rand(),Y,j%3===0?tone:steel,.008)
  }
  label(-.154*w,.096,.916*h,.585*w,.069*h,isMoon?'LUNAR TERRAIN':'PLANETARY TERRAIN');
  label(.32*w,.096,.913*h,.2*w,.054*h,'SURVEY')
 }
 function staircase(x,y,a,height,n){
  const {box,tube}=frame(x,y,.009,a),run=n*.279;
  for(let i=0;i<n;i++){
   box(0,-.279*i,1.72,.296,height*(i+1)/n-.08,.08,0xcfcbc2,9,0,true);
   box(0,-.279*i+.135,1.705,.033,height*(i+1)/n-.065,.041,0x766953,7)
  }
  for(let i of [-1,1]){
   tube(.796*i,.073,.043,.796*i,-run,height-.09,.091,0x47494c,7,5);
   tube(.796*i,.128,1.16,.796*i,-run,height+1.129,.033,steel);
   for(let j=0;j<n;j+=2)box(.796*i,-.279*j,.027,.027,height*(j+1)/n-.05,1.084,0x44494a,7)
  }
 }
 return {surf,quad,tri,connect,signage,beam,face,shade,glow,frame,rand,advanceLayout,pick,rock,rover,bench,stool,shelving,portal,telemetry,staircase,...local}
}

function ohio(api){
 const w=workshop(api,6182);
 const {beam,box,surf,face,tri,frame,rock,shade,glow,rover,bench,shelving,rand,pick}=w;
 const paper=0xe9ded1, slate=0x403632, sand=0xb75e3c;
 // The gallery axis points 17.31° east of the view axis. A tapered end wall
 // links the end of the observation deck with the far edge of the Mars yard.
 const north=x=>-118.5+1.035*(x+48);
 const left=-48,right=-2.39,corner=north(right),end=21;
 const bay=[-118.5,-98,-78,-60,-46.5,-31.5,-15,.5,16,21];
 const inside=()=> {
  box(.953,-25.12,6.678,92.25,-.18,.18,0xc8beb4,7);
  for(let i=-70;i<=20;i+=2.4)box(.946,i,6.633,.01,.004,0,0x8c8380);
  for(let x=-2.38;x<4.32;x+=1.655)box(x,-25.1,.012,92.1,.005,0,0x9a928e);
  for(const x of [right+.056,4.206]){
   box(x,-25.03,.115,92.03,.005,.042,0x93897a,7);
   box(x,-25.03,.049,92.03,.055,0,ice,11);
   for(let y=-69;y<21;y+=2.4)glow(x,y,.8,2.87,0,.24)
  }
  // The laboratory drawing fans the ribs from the high left wall to a
  // shorter gallery header. The shoulder tightens under the sloping end
  // of the roof. Interpolate the panels, roof lights and tracks together.
  box(-14,21.25,68,.5,-.2,24.42,paper);
  box(9.25,-71.53,23.53,.38,-.1,24.32,paper);
  box(19.86,-25.27,.48,92.45,-.2,24.42,paper);
  const land=[corner,-67,-54.2,-34.6,-23,-9.4,2.9,13.4,19.85,end];
  const spring=[17.15,17.17,17.34,18.25,19.32,19.14,18.4,18.25,18.25,18.25];
  const radius=[2.98,3.30,3.70,4.68,5.45,5.48,5.84,5.84,5.84,5.84];
  const crown=[19.75,20.24,23.38,24.05,24.09,24.09,24.09,24.09,24.09,24.09];
  const curve=n=>pi*.5*Math.min(n/8,1);
  const vault=(i,n,drop=0,side=0)=>{
   const a=curve(n),run=Math.max(0,(n-8)/11),r=radius[i];
   const x=left+r*(1-cos(a))+(right-left-r)*run;
   const y=lerp(bay[i],land[i],(x-left)/(right-left));
   const z=spring[i]+r*sin(a)+(crown[i]-spring[i]-r)*run;
   return [x+drop*cos(a),y+side,z-drop*sin(a)]
  };
  const mixPoint=(a,b,f)=>a.map((v,j)=>lerp(v,b[j],f));
  const seam=(a,b)=>beam([a[0],a[1],a[2]-.012],[b[0],b[1],b[2]-.012],.012,0xada397,9,3);
  for(let i=0;i<bay.length-1;i++){
   const floor=j=>[left,bay[j],-.36];
   face(floor(i),floor(i+1),vault(i+1,0),vault(i,0),paper);
   beam(vault(i,0,.083),vault(i+1,0,.083),.076,amber,11,5);
   const station=(n,t)=>mixPoint(vault(i,n),vault(i+1,n),t);
   // The slots in the two rear bays start at a point above the yard
   // and widen towards the gallery. Deep splays support the glazing.
   const slot=(n,side)=>{
    const f=clamp((n-8)/11);
    return .15+(.28+.165*side)*f
   };
   for(let n=0;n<19;n++){
    const panel=(a,b,c,d)=>{
     surf(9,()=>{tri(a,b,d,i%2?0xe3d9cd:0xe5dbd0);tri(d,b,c,0xe0d5c8)});
     if(n>=7)seam(b,d)
    };
    const a=vault(i,n),b=vault(i,n+1),c=vault(i+1,n+1),d=vault(i+1,n);
    if(n>=8&&(i===1||i===2)){
     const point=(k,s)=>station(k,slot(k,s));
     const A=point(n,-1),B=point(n+1,-1),C=point(n+1,1),D=point(n,1);
     panel(a,b,B,A);panel(D,C,c,d);
     const lift=([x,y,z])=>[x,y,z+.46];
     const [u,v,V,U]=[A,B,C,D].map(lift);
     face(A,B,v,u,paper);face(C,D,U,V,paper);
     if(n===8)surf(18,()=>tri(u,v,V,0xa5ccef));
     else face(u,v,V,U,0xa5ccef,18);
     beam(u,v,.054,steel);beam(U,V,.054,steel);
     beam(v,V,.046,steel);beam(u,V,.042,steel);
    }else panel(a,b,c,d);
    if(n===8||n>8&&n%3===2)seam(a,d);
   }
  }
  // Tracks follow the inward normal through each bend, landing flush
  // on the header. The end-wall arch closes the last bay.
  for(const [i,y] of bay.entries()){
   box(-47.88,y,.22,.54,.005,spring[i],slate,7);
   box(-47.75,y,.036,.062,0,spring[i],amber,11);
   for(let n=0;n<19;n++){
    const point=(k,d,s=0)=>vault(i,k,d,s);
    if(i===0){
     beam(point(n,.084,.13),point(n+1,.084,.13),.082,amber,11);
     continue;
    }
    beam(point(n,.19),point(n+1,.19),.284,slate,9,6);
    for(let j of [-1,1])beam(point(n,.282,.233*j),point(n+1,.282,.233*j),.053,0x9b8b76);
    if(n%3!==2){
     const count=n<8?1:4;
     for(let k=0;k<count;k++){
      const [x,Y,z]=mixPoint(point(n,.48),point(n+1,.48),(k+.52)/count);
      box(x,Y,.212,.241,z-.048,.096,amber,18,0,true);
     }
    }
   }
  }
  // Slogan and planet graphic on one of the left wall's inset acoustic bays.
  const text=(word,y,z,len,h)=>api.signage(word,-47.94,y,z,len,h,-pi/2,0x342b27);
  text('H U M A N I T Y',-68.59,13.38,9.74,1.23);
  text('F U R T H E R',-68.59,11.5,9.74,1.23);
  box(-47.94,-68.59,.039,10.53,9.68,.175,0xba7244,7);
  for(let [i,t] of ['EXPLORE','TEST','LEARN','BELONG'].entries())
   text(t,-103.16+t.length*-.44,12.85-i*1.46,t.length*.89,.987);
  // The printed planet is cropped along its elliptical outline. The wall is
  // free to receive light behind the print, with no visible image border.
  for(let i=0;i<23;i++){
   const arc=j=>{const a=pi*((j+.035)/23.07-.5);return [cos(a),sin(a)]};
   const [a,b]=arc(i),[c,d]=arc(i+1),quad=[[-a,b],[a,b],[c,d],[-c,d]];
   api.screenPanel('media/oh/lab.webp',
     quad.map(([u,v])=>[-47.956,-87.48-6.18*u,9.87-4.27*v]),
     quad.map(([u,v])=>[(458.6+28.1*u)/1280,(490.2+38.3*v+9.2*u)/828]))
  }
  // Light beyond the far glazing, a skyline and foreground trees. Sloped
  // louvers are set separately from the windows for parallax along the hall.
  const along=Math.atan(1.035),length=(right-left)/cos(along);
  const g=frame(left,north(left),0,along);
  for(let i=0;i<23;i++){
   const t=i/23;
   g.box(length*.5,-22,length+147,.2,i*1.5,1.5,mix(0xffbf60,0xa09bb6,Math.sqrt(t)),18)
  }
  for(let j=0;j<68;j++){
   const t=length*rand();
   g.box(t,-17+rand()*5,1.24+rand()*1.14,1.54,0,1.29+rand()*1.34,0x8c7361);
   if(j%3===1){
     // Keep the low sun visible between the two groups of street trees.
     const [x,y]=g.p(t,-6,0),scale=.285+rand()*.226;
     api.tree(x,y,t>38&&t<48?scale*.35:scale)
   }
  }
  // The gabled campus tower and brick wing break the skyline to the
  // left of the sun. Build the belfry as an open frame under a hipped roof.
  const brick=0x955f43,u=30.9,v=-14.04;
  g.box(25,v,8.66,2.62,0,3.39,brick,8);
  g.box(25,v,8.81,2.75,3.39,.21,0xcd9670);
  for(let j=0;j<8;j++)for(let z of [1.42,2.58]){
    const x=21.23+j*1.07;
    g.box(x,v+1.323,.54,.05,z,.62,0x583f3d,13);
    g.box(x,v+1.341,.67,.071,z-.03,.084,0xc39d7e)
  }
  g.box(u,v,1.17,1.17,0,4.06,brick,8);
  g.box(u,v,1.29,1.29,4.06,.13,0xb6865e);
  for(const a of [-1,1])for(const b of [-1,1])
   g.box(u+.495*a,v+.495*b,.165,.165,4.19,.74,brick,8);
  for(let j=0;j<4;j++){
   const a=(j+.5)*pi/2,b=a+pi/2;
   tri(g.p(u+.97*cos(a),v+.97*sin(a),4.93),g.p(u+.97*cos(b),v+.97*sin(b),4.93),g.p(u,v,5.78),0x7d493a)
  }
  for(let j=0;j<8;j++){
   const t=[19,24,31,35.3,37.8,49.5,52,54][j],[x,y]=g.p(t,-4.8,0);
   api.tree(x,y,.31+.12*cos(t))
  }
  const sunPoint=[38.6,-11,4.93];
  for(let i=0;i<5;i++)g.ball(sunPoint[0],sunPoint[1]+.1*i,sunPoint[2],2.04-.33*i,.36,2.04-.33*i,mix(0xffb54c,0xfffbcf,i/4),18,20);
  // Follow the first arch exactly. The top of the glass rises towards
  // the observation deck, leaving the brick tower visible at sunset.
  for(let n=0;n<19;n++){
   const a=vault(0,n),b=vault(0,n+1);
   face([a[0],a[1],16.9],[b[0],b[1],16.9],b,a,0xeadbc9);
  }
  const head=j=>g.p(length*j/13,0,lerp(4.72,8.22,j/13));
  for(let j=0;j<=13;j++){
   const t=length*j/13,x=left+t*cos(along);
   let n=0;
   while(n<18&&vault(0,n+1)[0]<x)n++;
   const a=vault(0,n),b=vault(0,n+1);
   g.box(t,0,.146,.21,0,lerp(a[2],b[2],(x-a[0])/(b[0]-a[0])),0xa99e90,7);
   if(j<13){
    const u=length*(j+1)/13,A=head(j),B=head(j+1);
    face(A,B,g.p(u,0,16.9),g.p(t,0,16.9),0xeadbc9);
    face(g.p(t,0,0),g.p(u,0,0),B,A,0xe6ded8,17);
    beam(A,B,.066,steel);
   }
  }
  g.box(length*.5,.56,length,1.2,0,.22,steel,7);
  g.box(length*.5,-11,length+97,22.14,-.271,.303,0x77583d,6);
  g.box(length*.5,-22,length+147,.22,-1.244,1.286,0x886943,6);
  g.box(length*.5,1.83,length,2.46,-.123,.208,0xc5ab8e);
 };
 function yard(){
  function ground(x,y){
   const r=Math.hypot((x+34.5)/15,(y+34)/11);
   const level=.62*clamp(1.7-r)*clamp((-x-19.84)/4.12);
   const crag=clamp((-x-39)/9)*(.49+.19*sin(.28*y)+.07*sin(.57*y))*(2.9+4.82*clamp((y+100)/66));
   const ripple=.064*sin(.666*x+.37*y)*sin(.322*y)+.026*sin(.69*x-2*y);
   const track=clamp((Math.hypot(x+17.8,y+35.8)-2.22)*.56);
   return Math.max(-.105,-.035+level+crag+ripple*clamp((-x-2.4)*.88)*track)
  }
  const sample=(i,j)=>{
   const x=lerp(left,right,i/46),y=lerp(north(x),end,j/79);
   return [x,y,ground(x,y)]
  };
  for(let i=0;i<46;i++)for(let j=0;j<79;j++){
    const a=sample(i,j),b=sample(i+1,j),c=sample(i+1,j+1),d=sample(i,j+1);
    face(a,b,c,d,mix(0xbc6347,0xb95f38,rand()),6)
  }
  for(let i=0;i<1460;i++){
   let x=lerp(left+.04,right-.18,rand()),y=lerp(north(x)+.5,end,rand());
   if(i>780){x=-2.67-rand()*18;y=-1-rand()*32}
   if(Math.hypot(x+34,y+34)<5.1||Math.hypot(x+17.7,y+35.7)<2.4)continue;
   const r=.034+Math.pow(rand(),4)*.238;
   rock(x,y,ground(x,y)-.005,r*1.13,r*(.54+rand()),r*(.29+.67*rand()),pick([0xaa5433,0x833627,0x773c26,0x9e4c2b,0xb9734a,0x69302a,0xd97744]),4)
  }
  for(let j=0;j<88;j++){
   const x=-47+rand()*5,y=-113+rand()*128,fade=clamp((y+95)/59);
   const width=2.77+rand()*1.93;
   const h=(.91+rand()*.24)*(3.55+8.05*fade);
   const c=pick([0x8d3928,0xa24b31,0x622d22,0x74402a]);
   let last;
   // Rough ledges, detached scree and alternating sandstone/silt bands.
   for(let i=0;i<7;i++){
    const r=i===6?0:([1,.799,.741,.773,.612,.566][i])*width*(.84+rand()*.221);
    const row=Array.from({length:9},(_,k)=>{
     const a=tau*k/9,b=1+.173*sin(k*2.378+i*3.84+j*5.18);
     const z=[0,.22,.465,.514,.686,.912,1][i]+(i===6?0:.047*b*sin(.82*k+i));
     return [x+r*.71*b*cos(a)-.128*i,y+b*r*sin(a),-.63+h*z]
    });
    if(last)surf(6,()=>w.connect(last,row,mix(c,0xd48348,.36*rand())));
    last=row
   }
  }
  for(const [x,y,w,d,h] of [[-4.52,-5.24,1.04,.67,.67],[-3.29,-9.6,.61,.55,.37],
   [-5.26,-16.71,.57,.44,.42],[-8.95,-10,.43,.44,.2],[-7.23,-13.3,.44,.62,.28],[-10.85,-8.4,.86,.61,.37]])
   rock(x,y,ground(x,y),w,d,h,0x703624,10);
  for(let j=0;j<88;j++){
   const x=rand()>.34?-2.7-rand()*18:-23-rand()*12,y=-8-rand()*24;
   const r=.021+.023*rand();
   rock(x,y,ground(x,y),r,r*.71,r*.5,sand,4)
  }
  rover(-17.8,-35.8,-.018,.12,1.37,false);
  // Freestanding pressure habitat on an elevated patch of compacted fill.
  const hab=frame(-34,-34.5,.574,-.29);
  const {p,box:b,drum:c,tube:t,loft:l,ball}=hab;
  shade(-34,-34.5,6.03,5.03,-.29,.78);
  c(0,0,.11,3.94,3.94,6.28,0xe6dfcc,9,46);
  l(0,0,[[6.39,3.94],[6.83,3.82],[7.3,3.37],[7.62,2.57],[7.83,1.33],[7.91,.05]],0xf6e9cf,9,46);
  for(let h of [.19,.37,3.85,6.39])c(0,0,h,4,4,.078,h===6.39?0xa29c91:slate,7,46);
  for(let i=0;i<18;i++){
   const a=tau*i/18;
   const seam=(r,z)=>p(r*cos(a),r*sin(a),z);
   beam(seam(3.946,.12),seam(3.946,6.35),.015,0xafa593,9,4);
   for(let z of [.66,3.47,4.19,6.07])beam(seam(3.93,z),seam(3.966,z),.047,slate,9,5);
   if(i%3!==0){
    beam(seam(3.978,.29),seam(3.978,3.84),.031,slate,7,6);
    beam(seam(3.941,.48),seam(4.039,.48),.096,slate,7,7);
    beam(seam(3.941,3.29),seam(4.039,3.29),.096,slate,7,7)
   }
  }
  for(let [width,height,z0,d,c] of [[3.05,3.4,.42,4.05,slate],[2.933,3.25,.47,4.18,white],
    [2.16,2.41,.72,4.27,dark],[2.09,2.32,.768,4.32,0xb4b2ad],[1.82,1.91,.98,4.4,0x787269],
    [.986,.654,1.69,4.464,ink],[.861,.522,1.75,4.51,0x62727a]]){
     b(0,d,width,.218,z0,height,c,c===0x62727a?13:7,0,true)
  }
  for(let j of [-1,1]){
   for(let i=0;i<4;i++){
    b(j*1.197,4.326,.238,.14,.8+i*.72,.246,dark,7);
    b(j*1.184,4.409,.134,.036,.84+i*.72,.138,steel,7)
   }
   t(1.53*j,3.823,.61,1.53*j,3.823,3.08,.057,steel);
   for(let i=0;i<3;i++)b(2.6*j,2.855,.09,.372,.58+i*1.18,.126,slate)
  }
  // Printed agency insignia and the fabric patch around the pressure drum.
  for(let [u,v,r,uv] of [[2.12,3.391,.635,[162,450,195,482]],[3.455,2.009,.566,[216,468,244,492]]]){
   const yaw=-Math.atan2(u,v),[X,Y]=p(u,v,0),art=frame(X,Y,.574,-.29+yaw);
   const h=u<3?5.166:4.694;
   const [x1,y1,x2,y2]=uv;
   art.box(0,0,2*r,.055,h-r,2*r,white,9,0,true);
   api.screenPanel('media/oh/lab.webp',[
     art.p(-r,.036,h+r),art.p(r,.036,h+r),art.p(r,.036,h-r),art.p(-r,.036,h-r)],
     [[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(([x,y])=>[x/1280,y/828]))
  }
  for(let s of [-1,1]){
   const end=s*9.17;
   t(3.48*s,.02,1.57,end,.02,1.57,1.49,0xddd7c8,9,28);
   for(let d of [3.93,4.2,8.66,9.12]){
    t(s*d,.02,1.57,s*(d+.064),.02,1.57,1.53,d===4.2?white:steel,7,24)
   }
   b(end,.02,.25,2.5,.07,2.77,0xc6c6bf,7,0,true);
   b(end+s*.162,.02,.201,1.46,.13,2.13,slate);
   for(let j of [-1,1])b(6.37*s,j*.717,.41,.178,-.14,.65,steel,7)
  }
  b(-5.39,1.82,2.07,1.29,.87,.131,steel,7,0,true);
  for(let i=0;i<5;i++){
    b(-5.39,2.64+i*.244,1.96,.261,.66-i*.201,.142,steel,7,0,true);
    for(let j of [-1,1])t(-5.39+j*.944,2.64+i*.244,.68-i*.201,-5.39+j*.944,2.64+i*.244,1.66-i*.201,.029,brass)
  }
  for(let j of [-1,1])t(-5.39+j*.944,2.585,1.84,-5.39+j*.944,3.78,.878,.041,0xebbd42);
  for(let i=0;i<10;i++){
    const x=-38+rand()*3.7,y=-36-i*5.75,z=ground(x,y);
    box(x,y,.085,.085,z,4.39,steel,7);
    box(x,y,.417,.34,z+4.34,.167,amber,11,0,true);
    glow(x,y,3,3)
  }
  // Triangulated surface of the lightweight geodesic field station.
  const dome=frame(-27,-70,.02),r=2.76;
  const node=(i,j)=>dome.p(r*cos(i*pi/8)*cos(tau*(j+(i%2)*.5)/12),
    r*cos(i*pi/8)*sin(tau*(j+(i%2)*.5)/12),r*sin(i*pi/8));
  for(let i=0;i<4;i++)for(let j=0;j<12;j++){
   const a=node(i,j),b=node(i,j+1),c=node(i+1,j+1),d=node(i+1,j);
   face(a,b,c,d,pick([paper,0xdbc8b2,white]));
   for(let [u,v] of [[a,b],[a,d],[d,b]])beam(u,v,.034,0x8c7a6f)
  }
  dome.box(.05,2.55,1.06,.52,0,1.45,slate);
  // Angular fragments surround the larger foreground boulders.
  for(const [x,y,r] of [[-4.52,-5.24,1.07],[-3.29,-9.6,.633],[-8.95,-10,.43],[-10.85,-8.4,.82]]){
   for(let i=0;i<22;i++){
    const a=i*2.3516,s=r*(.163*rand()+.144);
    const X=x+r*cos(a)*.85,Y=y+r*sin(a)*.54;
    rock(X,Y,ground(X,Y),s,s*(.49+.63*rand()),s*(.22+.988*rand()),pick([0x853e27,0x893824,0x783125,0x5c2f25]),8)
   }
  }
  for(let i=0;i<257;i++){
    const x=-2.67-rand()*7,y=-5.51-rand()*11.44,s=.031+.084*rand();
    rock(x,y,ground(x,y),s,s*.711,s*.662,0x86412d,4)
  }
 }

 function gallery(){
  const chalk=0xe4dfda;
  // Windowed engineering rooms are set behind two levels of public balconies.
  box(12.03,-25.16,15.64,92.4,-.17,.171,0xb3aaa1);
  box(8.63,-25.06,22.4,92.22,23.85,.377,0xefe5d9,9,0,true);
  box(-1.46,-25.05,2.52,92.23,13.76,10.29,0xd5cabe,9,0,true);
  // Both observation decks land on real gallery floors. Each guard has
  // a corresponding opening, with the side rails meeting its end posts.
  const decks=[null,[-5.82,-39.5,2.92],[.12,-22.7,2.20]];
  const level=4.643;
  for(let tier=0;tier<3;tier++){
    const z=tier*level,edge=4.29+(.25*tier),section=8.58;
    box((19.63+edge)/2,-25.03,19.63-edge,92.05,z+4.14,.5,chalk,9,0,true);
    box(edge+.17,-25.03,.344,92.05,z+4.092,.58,paper,9,0,true);
    box(edge+.37,-25.03,.065,92.05,z+4.039,.084,amber,11,0,true);
    box(13.5,-25.02,11.75,92.01,z+4.061,.081,0xc5b5a6,9,0,true);
    for(let k=0;k<4;k++)box(8.2+2.22*k,-25.05,.077,91.91,z+4.028,.039,ice,10,0,true);
    const glassX=tier===0?4.34:7.86;
    for(let j=0;j<11;j++){
      const y=-71.22+section*j,nextY=Math.min(y+section,21);
      box(glassX+.26,y,.575,.51,z,4.19,0xccc0b6,9);
      box(glassX-.042,y+.22,.055,.046,z+.004,4.08,amber,11);
      if(tier===0)glow(glassX-.19,y,.84,1.51);
      for(let k=0;k<4;k++){
        const v=lerp(y,nextY,k/4),v2=lerp(y,nextY,(k+1)/4);
        box(glassX,v,.061,.081,z,4.173,0x716c65,7);
        if((j+k)%4!==0)face([glassX,v,z+.043],[glassX,v2,z+.043],[glassX,v2,z+4.089],[glassX,v,z+4.089],0xa9b9be,17)
      }
      box(glassX-.045,(y+nextY)/2,.08,nextY-y,z+3.058,.075,0x766e62,7);
      if(tier){
       w.advanceLayout(j%3===0?6:2);
       const [,center,width]=decks[tier],x=edge+.12;
       for(const [a,b] of [[y,Math.min(nextY,center-width/2+.09)],[Math.max(y,center+width/2-.09),nextY]]){
        if(b<=a)continue;
        box(x,(a+b)*.5,.05,b-a,z,.106,dark,7);
        box(x,(a+b)*.5,.06,b-a,z+1.077,.052,dark,7);
        const spans=Math.ceil((b-a)/1.72);
        for(let k=0;k<=spans;k++)box(x,lerp(a,b,k/spans),.038,.044,z,1.115,dark,7);
        face([x,a,z+.08],[x,b,z+.08],[x,b,z+1.05],[x,a,z+1.05],0xb8c5cb,17)
       }
      }
      if(j%2===0)box(14.05,y,11.45,.16,z,4.1,0xd9c9b9);
      if(tier<2){
       box(15.23,y+3.04,.15,3.21,z+.57,2.512,0x282c32);
       box(15.13,y+3.04,.073,3.06,z+.671,2.315,0x457999,18);
       if(j%3===0||j===6)shelving(11.19,y+.36,z+.01,0,3.04);
       if(tier===0&&j>=3&&j<=9){
        bench(8.11,y+3.08,.017,0,3.115,false,false);
        if(j===6||j===7){
         w.stool(7.71,y+3.877,.02,-.07,true);
         w.stool(7.47,y+2.315,.02,pi,true);
        }else w.stool(8.226,y+3.848,.015,.18)
       }else{
        box(12.25,y+3,4.421,.9,z+.827,.093,0xc8b198,19);
        for(let m of [-1,1])box(12.25+1.82*m,y+3,.117,.61,z,.897,dark)
       }
      }
    }
  }
  // Upper-level timber strips, two cantilevered observation decks and pier.
  box(5.06,-25.11,10.32,92.1,13.88,.37,paper,9,0,true);
  for(let j=0;j<31;j++)box(-.012+j*.197,-25.11,.169,92,13.832,.073,
       j===5||j===19?amber:pick([0x8f634b,0xa07253,0x86573c]),j===5||j===19?11:19,0,true);
  box(-1.45,-25.1,.31,92,13.701,.122,0x302e2e,7,0,true);
  box(-.55,-25.1,.044,92,13.71,.085,amber,11,0,true);
  for(let y=-70;y<21;y+=2.13)box(-1.45,y,.12,.19,13.647,.049,ice,10,0,true);
  function bridge(x0,x1,y,z,l){
   const mid=(x0+x1)/2,width=x1-x0;
   box(mid,y,width,l,z-.54,.541,chalk,9,0,true);
   box(mid,y,width-.3,l-.13,z-.62,.067,0x946746,19,0,true);
   for(let side of [-1,1]){
    const v=y+side*(l*.5-.09);
    box(mid,v,width,.053,z+1.01,.048,dark,7);
    box(mid,v,width,.036,z-.545,.047,amber,11,0,true);
    const n=Math.ceil(width/1.37);
    for(let i=0;i<=n;i++)box(x0+width*i/n,v,.035,.04,z,1.02,dark,7);
    face([x0,v,z],[x1,v,z],[x1,v,z+1.01],[x0,v,z+1.01],steel,17)
   }
   box(x0+.026,y,.053,l,z+1.015,.048,dark,7);
  }
  for(let tier=1;tier<=2;tier++){
   const [x0,y,width]=decks[tier],z=tier*level;
   bridge(x0,4.41+tier*.25,y,z,width);
   face([x0,y-width/2+.09,z],[x0,y+width/2-.09,z],
        [x0,y+width/2-.09,z+1.01],[x0,y-width/2+.09,z+1.01],steel,17)
  }
  const pierY=decks[1][1];
  box(-2.53,pierY,.86,1.21,-.17,level-.39,0x978f86,7);
  beam([-2.53,pierY,2.26],[-5.48,pierY,level-.57],.21,0x98897c);
  w.advanceLayout(93); // Resume the lighting and display layout past the bridges.
  for(let y=-68.44;y<1;y+=3.8)glow(-1.62+rand()*.26,y,1.44,5.86,0,.45);
  // Finish the return view and give each room a recognisable display.
  w.portal(.97,20.88,pi,'MAIN GALLERY',3.68,2.89);
  w.portal(.97,-71.19,0,'OBSERVATION DECK',3.6,2.8);
  w.portal(10.93,20.881,pi,'STUDIO');
  w.telemetry(-8.74,20.817,3.44,pi,7.82,3.915);
  for(let j=0;j<8;j++){
   const y=-70.94+(j+2)*8.58;
   if(j===6||j===7)w.telemetry(15.029,y+2.779,.67,pi/2,3.075,2.127,true);
   else{
    for(let k=0;k<9;k++){
     const d=.39+1.913*rand();
     box(15.04,y+1.942+d*.5,.047,d,.819+.201*k,.038,k%3===0?0xeab65e:0xc7dce2,18)
    }
   }
   for(let k=0;k<6;k++)box(16.539+k*.462,y+.186,.041,.029,.107,3.45,0xab9e8a)
  }
  box(2.06,15.631,1.91,1.632,4.235,.411,chalk,9,0,true);
  box(3.611,15.631,1.819,1.632,4.235,.411,chalk,9,0,true);
  w.staircase(2.274,7.943,pi,4.632,25);
  box(2.763,16.419,3.298,.067,5.703,.061,slate,7);
  for(let i=0;i<6;i++)box(1.158+i*.627,16.419,.044,.041,4.632,1.105,slate,7);
  box(1.158,15.616,.062,1.65,5.703,.061,slate,7);
  for(let i=0;i<3;i++)box(1.158,14.872+i*.508,.044,.041,4.632,1.105,slate,7);
  for(let j=0;j<6;j++){
    const x=-3.11+1.264*j;
    box(x,20.943,.041,.097,3.718,9.685,0xaaa094)
  }
  box(.054,20.751,7.47,.464,3.669,.14,0xb7a087,7,0,true);
  box(.054,20.693,7.26,.213,3.637,.041,amber,11,0,true);
  box(-.087,20.742,7.02,.515,13.287,.118,0xb7a087,7,0,true);
  box(-.087,20.67,6.791,.217,13.248,.061,amber,11,0,true);
  for(let i=0;i<4;i++){
   const x=-15.11-8.74*i;
   box(x,20.78,7.49,.247,0,6.33,0x595253,7);
   for(let k=0;k<19;k++)box(x,20.605,7.11,.157,.083+k*.305,.282,k%5===2?0x6a6564:0x827d79,7);
   box(x,20.221,6.815,.39,6.323,.18,0x514947,7,0,true);
   box(x,20.232,6.308,.21,6.28,.045,amber,11,0,true);
   box(x+3.897,20.614,.239,.344,0,17.86,0x8b7b75,7);
   for(let j=0;j<3;j++){
    const h=1.1+rand()*.33,u=x-2.296+j*1.45;
    box(u,18.83,1.287,1.136,.142,h,0xad8a62,19);
    box(u,18.83,1.323,1.199,h+.119,.072,0x9d835d,19);
    for(let s of [-1,1])box(u+s*.471,18.83,.077,1.225,.094,h+.136,0x60534a,7)
   }
  }
  for(let i=0;i<8;i++){
   const x=-42+i*5.415;
   box(x,20.53,.194,.363,8.745,14.6,0xb9a89a);
   box(x,20.398,.07,.211,10.764,10.815,amber,11)
  }
  box(-22.785,20.704,40.63,.195,8.453,.256,slate,7);
  for(let k=0;k<49;k++){
    const X=right-1.106-30.76*rand(),Y=.59+rand()*15.82;
    rock(X,Y,0,.18+rand()*.59,.29+rand()*.62,.15+rand()*.36,0x8f462e)
  }
 }
 surf(9,()=>{inside();yard();gallery()})
}

export const rooms = [
 {site:'oh',photo:3,title:'Planetary surface laboratory',eye:[0,0,1.7],target:[-2.82,-9.05,1.7],fov:70.535,shift:.36715,fill:1.13,bounds:[-39,-66,18,19],ceiling:12.3,build:ohio},
 {site:'springs',photo:8,title:'Lunar engineering laboratory',eye:[0,0,1.7],target:[6.71,-11,1.7],fov:51.957,shift:-.03776,fill:1.096,bounds:[-3.87,-22.02,24.22,6.96],ceiling:8.2,build:colorado}
];

// The Colorado rendering is a two-point projection. Above the broad window,
// the structural grid continues over the room and out of the primary view.
function colorado(api){
 const w=workshop(api,847136);
 const {box,beam,drum,frame,face,surf,rock,shade,rover,bench,shelving,rand,pick,tri}=w;
 const west=-4.3,east=24.7,south=7.4,north=-22.5,sill=1.045,soffit=8.7;
 const frameColor=0x454644, cement=0xcdbfae,al=0x919496;
 const home=(u,v,d)=>[d*((u-536)*.85370361/1100+.5207592),d*((u-536)*.5207592/1100-.85370361),1.7+d*(344-v)/1100];
 // Outside the glass, lower foothills overlap the higher summit. At the
 // matching camera position its crest falls between the seventh and eighth posts.
 function mountain(){
   const col=(i,c)=>mix(0xffebcd,c,clamp((i-.91)/17.6));
   for(let i=0;i<128;i++){
    const z=.3275*i-3.14;
    box(22,-61,182.5,.21,z,.3281,col(i/4,0x3f80d4),18)
   }
   for(let i of [-1,1]){
    box(10.4+i*73,-40.92,.38,40.36,0,38.24,0x94bbde,18);
    box(10.4+i*73,-40.92,.892,40.33,-.1,3.79,0x7488a8)
   }
   box(10.4,-41.2,146.26,40.72,38.01,.32,0x3f80d4,18,0,true);
   box(15.6,-42.6,159.1,40.3,-.16,.12,0xa68a63,6);
   const peak=[[0,245],[88,247],[125,232],[149,236],[173,228],[227,232],[266,224],[304,218],[337,210],[370,203],[411,217],[442,225],[474,232],[525,246],[570,247],[611,248],[687,251],[1124,268]];
   const ridge=(u)=>{
     const k=Math.max(1,peak.findIndex(v=>v[0]>=u));
     const [x0,y0]=peak[k-1],[x1,y1]=peak[k];
     return lerp(y0,y1,clamp((u-x0)/(x1-x0)))
   };
   for(let j=0;j<3;j++){
    let prev;
    for(let i=0;i<147;i++){
      const u=i*8-66;
      const y=ridge(u)+j*31+(j===2?16:0)+rand()*2.39+(j?7*sin(u*.037+j)+3.6*sin(u*.081):0);
      const d=51-j*7+rand()*.34;
      const curr=Array.from({length:10},(_,m)=>{
        const t=m/9;
        return home(u+Math.min(21,m*4.88)*sin(.019*u+1.415*j)+rand()*5,
         lerp(y,369,t)+(m?8.25*rand():0),d-.698*m-rand()*.21)
      });
      if(prev)for(let m=0;m<9;m++){
       const hue=[0x6887aa,0x566979,0x77765d][j],spice=[0x9aaec1,0x909198,0xc0956d][j];
       const snow=j===0&&m<2&&y+rand()*17+m*8<219;
       tri(prev[m],curr[m],curr[m+1],snow?0xc6cbd0:mix(hue,spice,.78*rand()));
       tri(prev[m],prev[m+1],curr[m+1],mix(hue,spice,.14+rand()*.57))
      }
      prev=curr
    }
   }
   for(let i=0;i<36;i++){
     const u=rand()*75+313,y=ridge(u)+2+rand()*18;
     const x=u-(372-u)*.103-rand()*7;
     tri(home(u,y,49.861),home(x-1.742,y+4.65,49.47),home(x-4.164,y+7.56,49.229),0xcfced0)
   }
   // Broad branches alternate in projection, with small blocks at the base.
   for(let j=0;j<46;j++){
    const x=rand()*25-1,y=north-3.3-rand()*7;
    // A low campus skyline and its deciduous planting sit below the
    // modeled mountain ridges. Only the two spruces cross the skyline.
    const width=1.14+rand(),height=.79+rand()*1.37;
    box(x,y,width,1.43,0,height,pick([cement,0xe1ccb3,0xb8957c]));
    box(x,y,width+.065,1.5,height,.083,0xc6c3b6);
    for(let k=-1;k<=1;k++)box(x+k*.296*width,y+.716,.21*width,.018,height-.34,.216,0x485b70,13);
    if(j%2===1)api.tree(x+.58,y+.76,.109+rand()*.083)
   }
   function spruce(x,y,h){
    drum(x,y,0,.064,.064,h*.8,0x6a4932,9,7);
    for(let i=0;i<20;i++){
     const c=pick([0x334a3b,0x465736,0x283f34,0x596149]),z=h*(.23+i*.0342);
     const r=.251*h*(1-i/21);
     for(let k=0;k<7;k++){
      const A=k*tau/7+i*2.356;
      const limb=t=>[x+r*cos(A+t)*(.83+rand()*.36),y+r*sin(A+t)*(.88+rand()*.29),z-.22*rand()];
      const tip=[x,y,z+.13*h];
      tri(tip,limb(.041),limb(.65),c);tri(tip,limb(.64),limb(1.03),mix(c,0xb7ba6c,.23))
     }
    }
   }
   spruce(6.32,-26,3.68);spruce(18.74,-28.3,5.23);spruce(14.7,-27.7,2.17)
 }
 function shell(){
  const midX=(west+east)/2,midY=(north+south)/2,W=east-west,D=south-north;
  box(midX,midY,W,D,-.17,.17,0xa09994,7);
  for(let i=0;i<20;i++){
   const x=west+i*1.51;
   box(x,midY,.009,D,.002,0,0x665f55);
   box(midX,north+i*1.526,W,.012,.003,0,0x6d665d)
  }
  // Floor joins and rectangular pools of cool daylight from the tall mullions.
  for(let j=0;j<8;j++){
   const x=4.95+2*j;
   const at=(x,y)=>[x-.095*(y-north),y,.005];
   for(let i=0;i<12;i++){
    const y=north+i*1.773;
    face(at(x-.923,y+.04),at(x+.952,y+.04),at(x+.952,y+1.734),at(x-.923,y+1.734),mix(0xd3c0a5,0xa09994,i/11),7)
   }
  }
  box(west-.19,midY,.38,D,0,9.59,0xd8ccbc);
  box(east+.12,midY,.25,D,0,9.59,cement);
  box(midX,south+.15,W,.32,0,9.59,0xe0dbd5);
  box(midX,midY,W,D,9.53,.26,0x716a60,9,0,true);
  box(midX,north-.14,W,.28,0,sill,0xada598);
  box(midX,north-.12,W,.24,soffit,.96,0x9d9a93);
  // Thick corner cores have stone joints at the formwork division.
  for(let x of [west+.384,3.56,18.54,24.2]){
   box(x,north+.061,.794,1.008,0,9.47,cement);
   for(let z=1.233;z<8.9;z+=1.22)box(x,north+.061,.798,1.017,z,.014,0x94887c);
   if(x!==18.54){
    box(x,north+1.2,.766,.438,8.37,.546,cement,9,0,true);
    box(x,north+.609,.143,.102,4.589,.51,ice,10)
   }
  }
  for(let [a,b,N] of [[-3.6,3.21,4],[3.94,18.22,7],[18.9,23.89,3]]){
    for(let j=0;j<=N;j++){
     const x=lerp(a,b,j/N);
     box(x,north+.104,.109,.188,sill,soffit-sill,frameColor,7);
     box(x-.04,north+.198,.023,.032,sill,soffit-sill,0x918984,7);
     if(j<N){
      const X=lerp(a,b,(j+1)/N);
      face([x,north,sill],[X,north,sill],[X,north,soffit],[x,north,soffit],0xa5c8df,17)
     }
    }
    for(let z of [1.029,3.565,6.025,8.645])box((a+b)*.5,north+.107,b-a,.163,z,.082,frameColor,7,0,true)
  }
  // Exposed roof structure, utility runs and suspended work lighting.
  for(let x=-4.1;x<24.6;x+=3.56){
    box(x,midY,.221,D,8.852,.598,0x948f88,7,0,true);
    box(x,midY,.48,D,8.813,.082,0xb6b0a6,7,0,true);
    for(let j=0;j<4;j++)beam([x+.49+j*.22,north,8.665],[x+.49+j*.22,south,8.665],
        j===2?.086:.037,[0xadaba6,0x3d505d,0x48708d,0xad7458][j],7,6)
  }
  for(let y=north+1.51;y<south;y+=3.1){
    box(midX,y,W,.329,8.323,.395,0xb1aba1,7,0,true);
    box(midX,y,W,.14,8.903,.362,0xaaa9a5,7,0,true);
    for(let i=0;i<3;i++)beam([west,y+.41+.19*i,8.445],[east,y+.41+.19*i,8.445],.039,0x474e53);
    for(let i=0;i<7;i++){
      const x=-3.02+4.04*i;
      beam([x,y,8.309],[x-.685,y+.64,7.915],.022,0x555960);
      beam([x,y,8.309],[x+.685,y+.64,7.915],.022,0x555960);
      box(x,y+.64,2.837,.093,7.844,.074,al,7,0,true);
      box(x,y+.64,2.817,.079,7.821,.035,ice,10,0,true)
    }
  }
  // Cantilevered walkway with light against the room beyond the railing.
  box(21.84,midY,5.72,D,4.393,.49,0xdbd4ca,9,0,true);
  box(18.985,midY,.158,D,4.354,.59,0xdad4ce,9,0,true);
  for(let i=0;i<17;i++){
   const y=lerp(north,south,i/17),Y=lerp(north,south,(i+1)/17);
   box(19.109,y,.076,.044,4.918,1.118,frameColor,7);
   if(i===13)continue;
   for(const z of [4.999,5.986])box(19.109,(y+Y)/2,.058,Y-y,z,.053,frameColor,7);
   face([19.121,y,4.99],[19.121,Y,4.99],[19.121,Y,5.962],[19.121,y,5.962],0xc5d9d9,17)
  }
  for(let y=north+.21;y<south;y+=4.676){
    box(19.514,y,.59,.685,.006,9.27,0xbcb4a8);
    box(22.131,y,.148,.053,0,9.35,dark,7);
    const span=Math.min(4.676,south-y);
    box(22.131,y+span/2,.067,span,4.98,2.97,0x93b2bc,17);
    box(22.131,y+span/2,.048,span,7.77,.121,dark,7);
    if(span>3.5){
      box(20.932,y+2,2.272,.818,5.725,.085,0x726553,19,0,true);
      for(const j of [-1,1])box(20.932+j*.916,y+2,.057,.643,4.814,.919,0x66625b,7);
      box(23.06,y+2.01,.06,3.238,5.956,1.51,0xc2bcb1,9);
      box(23.015,y+2.066,.084,3.122,5.991,1.432,0x879896,18);
    }
  }
  for(let i=0;i<6;i++){
    box(19.6+i*.78,midY,.093,D,4.259,.11,i%2?ice:0x6a615d,i%2?10:7,0,true)
  }
  for(let i=0;i<3;i++){
    const h=i===0?3.63:5.24,x=14.43+i*1.74;
    box(x,-13.63,.093,10.71,h,.105,al,7,0,true);
    box(x,-13.63,.089,10.68,h-.037,.05,ice,10,0,true);
    for(let j=0;j<3;j++)box(x,-18.55+j*4.879,.018,.018,h,8.44-h,frameColor,7)
  }
 }

 function entry(){
   // Stair to the glazed research deck. The landing meets the opening in
   // the thirteenth bay of the balustrade and wraps around the stair head.
   w.staircase(17.331,-6.781,pi,4.874,26);
   box(17.843,1.202,2.764,1.85,4.673,.211,cement,9,0,true);
   for(let i=0;i<5;i++){
     box(16.52,.324+i*.447,.04,.04,4.883,1.155,dark,7);
     box(16.52+i*.64,2.08,.04,.04,4.883,1.155,dark,7)
   }
   for(const z of [4.979,5.986]){
      box(16.52,1.204,.048,1.816,z,.041,dark,7);
      box(17.815,2.08,2.596,.055,z,.041,dark,7)
   }
   // Continuous metal skirting, recessed wall panels and luminous slot.
   const wall=(x,y,a,L)=>{
    const {box}=frame(x,y,0,a);
    box(0,.039,L,.077,0,.139,0x646261,7);
    for(let z of [3.244,6.097,8.105]){
     box(0,.029,L-.034,.077,z,.118,0x5e5a51,7);
     box(0,.169,L,.313,z+.08,.054,steel,7,0,true);
     box(0,.16,L-.212,.194,z+.032,.057,ice,10,0,true)
    }
    let n=Math.round(L/2.81);
    for(let i=0;i<n;i++){
     const u=-.5*L+L*i/n;
     box(u,.019,.023,.037,.131,8.005,0xada698);
     box(u+L*.5/n,.073,L/n-.068,.107,3.581,2.25,i%3?0xbeafa0:0xccbcaa);
     box(u+L*.5/n,.073,L/n-.068,.107,6.347,1.614,0xd0c5b5)
    }
   };
   wall(west,(north+south)/2,-pi/2,south-north);
   wall((east+west)/2,south,pi,east-west);
   wall(east,(south+north)/2,pi/2,south-north);
   w.portal(-4.151,1.652,-pi/2,'ENGINEERING LAB',2.61,2.372);
   w.telemetry(-4.173,-2.36,1.142,-pi/2,2.86,1.74,true);
   w.telemetry(-1.997,7.25,1.2,pi,3.134,1.82,true);
   w.portal(21.936,7.269,pi,'ASSEMBLY',3.07,2.714);
   w.portal(24.548,-6.38,pi/2,'STORAGE',3.58,2.652);
   for(let j=0;j<2;j++){
    const g=j?frame(-3.935,-2.36,0,-pi/2):frame(-2.012,7.012,0,pi);
    const width=j?2.857:3.224;
    g.box(0,.03,width,.506,.12,.768,dark,7);
    g.box(0,.03,width+.051,.567,.891,.06,0xd4a478,19,0,true);
    for(let i=0;i<5;i++){
     const u=width*(i-2)/5;
     g.box(u,.301,width/5-.017,.05,.147,.716,0x64686d,7);
     g.box(u+.146,.354,.031,.041,.603,.167,steel,7);
     g.box(u-.039,.126,.288,.198,.957,.023+i*.009,i%2?white:0x394148)
    }
   }
   const g=frame(-3.985,5.039,0,-pi/2);
   g.box(0,0,3.118,.529,.077,2.549,0x464b4e,7);
   for(let j=0;j<7;j++){
    const u=(j-3)*.442;
    g.box(u,.291,.428,.067,.114,2.483,j%2?0x94948e:0xa0a09a,7);
    g.box(u+.123,.33,.066,.038,1.166,.159,0x554e49,7);
    g.box(u+.12,.363,.036,.028,1.194,.088,steel,7);
    g.box(u,.339,.192,.027,1.91,.105,0xfff1d6);
    for(let k=0;k<5;k++)g.box(u,.336,.297,.017,2.121+.043*k,.017,0x555d60,7)
   }
   for(let j=0;j<3;j++){
     const y=-6-j*4.52;
     const {box}=frame(-4.118,y,0,-pi/2);
     box(0,0,2.626,.173,.848,1.934,0x434c56,7);
     box(0,.111,2.525,.064,.912,1.81,0x82969e,13);
     for(let k=0;k<3;k++)box(-.638+.637*k,.171,.062,.068,.86,1.916,dark,7)
   }
 }

 function moon(){
  const left=3.275,right=13.384,top=-16.78,bottom=-9.23,cx=(left+right)*.5,cy=(top+bottom)*.5;
  // The soil rests behind four separate stainless retaining panels.
  for(let j=0;j<2;j++){
   const y=j?top:bottom;
   box(cx,y,right-left+.081,.112,.006,.347,0x9c9282,7);
   box(cx,y,right-left+.137,.157,.354,.025,0xddd4cb,7);
   const x=j?left:right;
   box(x,cy,.114,bottom-top+.062,0,.345,0x968c81,7);
   box(x,cy,.162,bottom-top+.127,.349,.03,0xd8d1c7,7);
   for(let m=1;m<5;m++){
    box(lerp(left,right,m/5),y,.009,.119,0,.348,0x595552);
    box(x,lerp(top,bottom,m/5),.121,.009,0,.348,0x716d65)
   }
  }
  const ground=(x,y)=>.247+.023*sin(x*4.65+.82*y)*sin(5.3*y)+.014*sin(11*x-4*y)+.012*cos(y*13.8);
  const at=(i,j)=>{
   const x=lerp(left+.019,right-.019,i/39),y=lerp(top+.016,bottom-.016,j/32);
   return [x,y,ground(x,y)]
  };
  for(let i=0;i<39;i++)for(let j=0;j<32;j++){
   face(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),mix(0xc6a375,0xe3c498,.21+.62*rand()),6)
  }
  for(let k=0;k<392;k++){
    let x=lerp(left+.13,right-.135,rand()),y=lerp(top+.13,bottom-.135,rand());
    const r=.013+.073*Math.pow(rand(),3.3);
    rock(x,y,ground(x,y)-.008,r*1.23,r,r*.74,pick([0xa98d69,0xb39c7d,0xab8f71,0xd2b796]),4)
  }
  for(let [x,y,r,h] of [[6.27,-10.29,.394,.334],[9.73,-11.91,.652,.476],[8.49,-12.49,.349,.296],
    [9.002,-14.37,.346,.294],[4.21,-10.08,.257,.22],[5.645,-9.79,.168,.134],[7.24,-11.37,.128,.087],
    [6.43,-15.77,.54,.448],[11.38,-15.42,.59,.31],[12.3,-12.09,.58,.46],[8.2,-14.1,.18,.163]]){
     rock(x,y,ground(x,y),r*1.163,r,h,0x9f8567,11);
     for(let j=1;j<6;j++){
      const theta=j*2.349,X=x+.75*r*cos(theta),Y=y+.62*r*sin(theta);
      rock(X,Y,ground(X,Y)-.03,r*.52,r*.37,h*(.4+rand()*.44),0xb79975,7)
     }
  }
  // Ruts register the separation of the wheel centers. They follow the two
  // uneven tracks left by the demonstrator on the powder bed.
  for(let j of [-1,1])for(let i=0;i<37;i++){
   const x=5.86+.079*i,y=-12.36+.324*j-.26*sin(i*.062);
   const z=ground(x,y)+.008;
   box(x,y,.022,.124,z,.004,0xb29878,6,.208*sin(i*.064))
  }
  rover(5.31,-12.32,.252,-.36,.527,true);
  // Rugged console mounted on a low equipment case.
  const g=frame(6.102,-11.88,.253,-.812);
  g.box(0,0,.601,.474,.003,.441,0x25282b,7);
  g.box(0,0,.61,.482,.435,.073,0x554e49,7);
  g.box(0,.044,.51,.282,.505,.025,0x495362,7);
  g.box(0,-.108,.512,.044,.517,.319,0x2b3033,7);
  g.box(0,-.084,.479,.014,.544,.268,0x657989,18);
  for(let i=0;i<5;i++){
    g.box(-.06,-.071,.19+.114*rand(),.012,.579+.041*i,.014,i%2?white:0xffdc81,18);
    g.box(.166,-.071,.078,.012,.579+.041*i,.014,0xa2d6d5,18)
  }
  for(const i of [-1,1])g.box(i*.252,.249,.057,.041,.305,.145,steel,7);
  const frameColor=0xdddcd6;
  for(const u of [-1,1])for(let j of [-1,1]){
   const x=5.3+.313*u,y=-12.32+.24*j;
   box(x,y,.024,.028,.819,.571,frameColor,7);
   beam([x,y,.845],[5.3-.313*u,y,1.35],.014,steel)
  }
  box(5.3,-12.32,.66,.517,1.35,.033,frameColor,7,0,true);
  box(5.3,-12.32,.36,.319,1.378,.244,0xe8e2d5,9);
  box(5.28,-12.153,.168,.032,1.447,.112,ink,9);
  box(5.34,-12.131,.045,.014,1.51,.018,0xf49952,18)
 }
 function capsule(){
  const l=frame(16.302,-15.893,0,.644),{p,drum,box,loft}=l;
  const rings=[[.29,1.38],[.42,1.413],[.532,1.398],[.765,1.302],[1.363,1.049],[2.063,.759],[2.393,.568],[2.535,.46]];
  shade(16.302,-15.893,2.14,1.66,.644,.92);
  drum(0,0,0,1.33,1.33,.31,ink,7,28);
  loft(0,0,rings,0xdcd5c7,7,38);
  drum(0,0,2.536,.448,.448,.089,dark,7,29);
  drum(0,0,2.618,.382,.382,.048,steel,7,24);
  for(let i=0;i<30;i++){
   const a=tau*i/30;
   const q=(h,r)=>p(r*cos(a),r*sin(a),h);
   beam(q(2.441,.553),q(2.634,.416),.019,i%2===0?dark:steel,7,5);
   if(i%3===0){
    for(let j=1;j<rings.length;j++){
     const [h1,r1]=rings[j-1],[h2,r2]=rings[j];
     beam(q(h1,r1+.004),q(h2,r2+.004),.007,0x968976,7,4)
    }
   }
   beam(q(.459,1.419),q(.485,1.424),.041,steel,7);
   if(i%2===0)beam(q(.108,1.284),q(.316,1.366),.043,steel,7)
  }
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   const panel=(u,h,r)=>p(u*cos(a)-r*sin(a),u*sin(a)+r*cos(a),h);
   for(const z of [1.215,1.664]){
     const r=1.142-(z-1.215)*.428;
     face(panel(-.176,z,r),panel(.176,z,r),panel(.166,z+.207,r-.087),panel(-.166,z+.207,r-.087),0x252d33);
     face(panel(-.134,z+.026,r-.004),panel(.134,z+.026,r-.004),panel(.124,z+.177,r-.066),panel(-.124,z+.177,r-.066),0x1a2733,13)
   }
  }
  for(let j of [-1,1]){
    box(j*1.11,-.055,.097,.56,.123,.598,0x868477,7);
    box(j*1.34,-.071,.17,.344,.167,.165,ink)
  }
 }
 // Adjustable slotted mounts, optical cage and bearings on a wheeled cart.
 function rig(x,y,z,a,l=1){
   const {p,box,drum,tube}=frame(x,y,z,a),w=.34*l,d=.275*l;
   box(0,0,2*w+.08,2*d+.08,0,.051,0x655856,7,0,true);
   box(0,0,2*w+.038,2*d+.038,.048,.026,0x9ea19b,7);
   for(let j of [-1,1])for(let i of [-1,1]){
    box(j*w,i*d,.024,.028,.064,.494*l,0xc6c9c8,7);
    for(let k of [0,.26,.487]){
     box(0,i*d,w*2,.026,.064+k*l,.018,steel,7);
     box(j*w,0,.025,d*2,.064+k*l,.019,steel,7)
    }
    tube(j*w,i*d,.113,-j*w,i*d,.478*l,.008,steel);
    tube(j*w,-i*d,.085,j*w,i*d,.518*l,.009,0xbdc8c5)
   }
   drum(0,0,.08,.22*l,.22*l,.079,ink,7,11);
   drum(0,0,.159,.14,.14,.063,steel,7,13);
   box(-.08,.05,.171,.257,.222,.147,0x3e4f57,7);
   box(.079,.048,.073,.089,.219,.054,brass,7);
   for(let j=0;j<3;j++)tube(-w*.81,j*.073,.095,-.085,j*.051,.263,.008,j===0?0xb89448:dark,9)
 }
 function labs(){
   // Nearby student stations. Width is measured along the long tabletop edge.
   bench(4.41,-3.738,0,pi/2,2.856,true);
   w.stool(3.616,-3.832,0,pi*.5,true);
   bench(5.364,-3.733,0,-pi/2,2.844,true);
   w.stool(6.164,-3.88,0,-pi/2,true);
   const pc=frame(4.41,-3.738,0,pi*.5);
   api.screenPanel('media/co/lab.webp',[pc.p(-.211,-.209,1.13),pc.p(.245,-.209,1.13),pc.p(.245,-.209,.866),pc.p(-.211,-.209,.866)],
     [[911,463],[966,470],[954,507],[898,501]].map(([u,v])=>[u/1072,v/715]));
   // Optical components, connectors, a circuit card and test instruments
   // occupy separate positions along the nearest worktop.
   pc.box(.412,.021,.375,.321,.837,.011,0x425f57);
   pc.box(.415,.041,.248,.119,.849,.061,0xe4a53a,7);
   for(let k=0;k<8;k++){
     const u=.29+.035*k;
     pc.box(u,.126,.013,.057,.851,.022,brass,7);
     pc.box(u,-.089,.018,.042,.851,.029,k%3===1?0xb14426:0x252931,7)
   }
   for(let j=0;j<3;j++){
    const u=.667+.175*j;
    pc.drum(u,.232,.836,.061,.063,.021,ink,7,12);
    pc.drum(u,.232,.856,.046,.046,.03,steel,7,12);
    pc.drum(u,.232,.887,.039,.039,.008,0x3d5173,13,12);
    for(let i=0;i<11;i++)pc.box(u+.051*cos(i*tau/11),.232+.051*sin(i*tau/11),.009,.009,.855,.024,ink)
   }
   pc.drum(.245,.312,.84,.043,.043,.206,0x222834,7,14);
   pc.drum(.245,.312,1.047,.038,.038,.047,ink,7,14);
   pc.drum(.245,.312,1.083,.032,.032,.038,steel,7,14);
   pc.box(.862,-.276,.35,.185,.84,.163,0x53565d,7);
   pc.box(.862,-.171,.316,.029,.867,.104,ink);
   pc.box(.799,-.153,.152,.013,.891,.071,0x83b7cd,18);
   for(let i=0;i<4;i++)pc.box(.923+.047*(i%2),-.147,.025,.021,.885+.037*Math.floor(i/2),.027,i===2?0xef9e42:steel,7);
   for(let i=0;i<2;i++){
     const path=t=>[.923+.041*i-.248*t+.147*sin(t*pi),-.13+.331*t,.889+.167*sin(pi*t)-.031*t];
     for(let k=0;k<18;k++)pc.tube(...path(k/18),...path((k+1)/18),.006,i?0x9d3826:ink)
   }
   pc.box(-1.562,.086,.239,.484,.092,.658,0x21242b,7);
   pc.box(-1.562,.34,.213,.034,.115,.609,0x363837,7);
   for(let i=0;i<13;i++)pc.box(-1.562,.361,.181,.022,.226+i*.032,.008,ink);
   for(let j of [-1,1])for(let k of [-1,1])pc.drum(-1.562+j*.073,.084+.165*k,.017,.036,.036,.087,0x21242b,7,7);
   box(4.831,-3.64,.036,2.681,.838,.041,steel,7);
   for(let j of [-1,1]){
    box(4.823,-3.77+j*1.21,.026,.027,.84,1.757,steel,7);
    box(4.823,-3.77+j*1.21,.009,.009,2.595,5.9,dark)
   }
   box(4.823,-3.72,.094,2.669,2.523,.071,steel,7,0,true);
   box(4.823,-3.72,.076,2.647,2.496,.037,ice,10,0,true);
   for(let j=0;j<2;j++){
    const x=1.04-j*1.391,y=-5.89;
    box(x,y,1.15,1.038,.695,.103,0xa89d8d,7,0,true);
    box(x,y,1.048,.952,.23,.041,steel,7,0,true);
    for(let i of [-1,1])for(let k of [-1,1]){
     box(x+i*.515,y+k*.461,.05,.047,.087,.645,steel,7);
     drum(x+i*.515,y+k*.461,.02,.053,.053,.091,ink,9,7)
    }
    rig(x,y,.804,.012,1.03);
    box(x,y,.43,.381,.281,.309,dark,7);
    box(x,y+.193,.301,.022,.313,.175,steel,7)
   }
   for(let i=0;i<7;i++){
    const x=.179+i*2.662;
    bench(x,-20.48,0,0,2.54,false,false);
    if(i!==3&&i!==5)rig(x-.633,-20.5,.838,-.12,.732);
    if(i%2===0)w.stool(x,-19.713,0,.32*i,false);
    w.advanceLayout(1);
   }
   for(let j=0;j<4;j++){
    const x=2.34+j*3.15;
    bench(x,-18.376,0,pi,2.72,false,false);
    box(x,-17.916,.94,.04,1.06,.593,dark,7);
    box(x,-17.881,.884,.034,1.096,.51,0x435465,18);
    for(let i=0;i<8;i++)box(x+.088,-17.859,.33+rand()*.261,.027,1.12+i*.056,.014,0x96c2e0,18)
   }
   w.stool(7.993,-17.688,0,-.618,true);
   for(let i=0;i<5;i++){
     const y=-13.033+i*3.08;
     bench(15.07,y,0,pi/2,2.77,i===1,false);
     if(i!==2)rig(15.05,y+.71,.84,.098,.865);
     shelving(i>=2?19.978:19.009,y,0,-pi/2,2.45);
     box(14.786,y,.029,2.719,1.88,.043,steel,7);
     for(let j of [-1,1])box(14.786,y+1.34,.031,.031,.83,1.074,steel,7);
   }
   bench(7.946,-7.74,0,.089,3.347,true);
   w.stool(8.713,-6.892,0,-.173,true);
   bench(10.051,-4.9,0,pi*.5,2.65,false,false);
   rig(10.05,-4.74,.84,.01,1.07);
   for(let i=0;i<4;i++){
     const y=-16.65+i*4.405;
     bench(-2.31,y,0,-pi/2,2.79);
     if(i%2===0)shelving(-3.92,y,0,-pi/2,2.164);
   }
   for(let k=0;k<5;k++){
     const x=1.19+k*4.115;
     bench(x,4.84,0,pi,3.116);
     if(k%2===0)rig(x+.937,4.73,.84,.41,.864);
     shelving(x,7,0,pi,3.116);
     w.stool(x,3.96,0,pi+.24,false)
   }
   box(5.67,1.527,3.71,1.128,.77,.08,0xe1b377,19,0,true);
   for(let j of [-1,1])for(let k of [-1,1])box(5.67+j*1.76,1.527+k*.526,.05,.05,0,.79,steel,7);
   rig(5.624,1.546,.85,.059,1.06)
 }
 surf(9,()=>{mountain();shell();moon();capsule();labs();entry()})
}

