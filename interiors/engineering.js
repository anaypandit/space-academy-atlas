// Penn State Southfield research interiors. All geometry and camera coordinates
// are estimates in local metres. Only instrument faces use crops of the art.
const {PI:pi,cos,sin,hypot,atan2}=Math, tau=pi*2;
const ink=0x191e27, carbon=0x292d35, iron=0x424955, nickel=0x989fa7, titanium=0xc7cbd0,
  ivory=0xf1eee7, white=0xfffefa, teal=0x5bd6da, amber=0xffb94f, yellow=0xe6a01d,
  navy=0x243247, leather=0x282934;
const plate={24:[1448,1086],26:[1626,967],27:[1670,942]};
const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);

function lab(api,source){
 const {tri,quad,axis,connect,slab,flat,disk,rnd,withFinish:finish,marks,azBeam,screenPanel,shrub}=api;
 const polar=(x,y,r,a,z)=>[x+r*cos(a),y+r*sin(a),z];
 const local=(x,y,a=0)=>(u,v,z)=>axis(x,y,u,v,a,z);
 const mat=(m,fn)=>finish(m,fn);
 const tube=(p,q,r,c,m=7,n=8)=>mat(m,()=>azBeam(p,q,r,c,n));
 const box=(x,y,w,d,z,h,c,a=0,m=9)=>mat(m,()=>{
   slab(x,y,w,d,z,h,c,a);
   if(z>.12&&h>0)quad(...api.rect(x,y,w,d,a,z),c,.75)
 });
 const round=(x,y,r,z,h,c,m=7,n=20)=>mat(m,()=>{
   disk(x,y,r,r,z,h,c,0,c,n);
   if(z>.12&&h>0)disk(x,y,r,r,z,0,c,0,c,n)
 });
 const ring=(x,y,r,w,z,h,c,m=7,a=0,b=tau,n=Math.max(40,Math.ceil(16*(b-a))))=>{
   mat(m,()=>{
     const slice=t=>[polar(x,y,r-w/2,t,z),polar(x,y,r+w/2,t,z),polar(x,y,r+w/2,t,z+h),polar(x,y,r-w/2,t,z+h)];
     let p=slice(a);
     for(let i=1;i<=n;i++){
       let q=slice(a+(b-a)*i/n);
       for(let j=0;j<(h?4:1);j++)quad(p[j],p[(j+1)%4],q[(j+1)%4],q[j],c);
       if(b-a<tau-.0001){if(i===1)quad(...p,c);if(i===n)quad(...q,c)}
       p=q
     }
   })
 };
 const pad=(x,y,w,d,z,c,a=0,m=9)=>mat(m,()=>flat(x,y,w,d,c,a,z));
 const face=(points,c,m=9)=>mat(m,()=>quad(...points,c));
 const beam=(p,q,w,h,c,m=9)=>box((p[0]+q[0])*.5,(p[1]+q[1])*.5,hypot(p[0]-q[0],p[1]-q[1]),w,p[2],h,c,atan2(q[1]-p[1],q[0]-p[0]),m);
 const pool=(x,y,rx,ry,amount=.48,a=0)=>marks.push([x,y,rx,ry,amount,a]);
 const wire=(path,r,col,m=7,n=6)=>{for(let i=1;i<path.length;i++)tube(path[i-1],path[i],r,col,m,n)};
 function ell(x,y,z,rx,ry,rz,c,m=9,a=0,n=10,steps=6){
   const p=local(x,y,a);
   let last;
   mat(m,()=>{for(let j=0;j<=steps;j++){
     const v=(j/steps-.5)*pi;
     let row=Array.from({length:n},(_,i)=>p(rx*cos(i*tau/n)*cos(v),ry*sin(i*tau/n)*cos(v),z+rz*sin(v)));
     if(j)connect(last,row,c);
     last=row
   }})
 }
 function crop(points,[x1,y1,x2,y2],id=source){
   const [w,h]=plate[id];
   const uv=Array.isArray(x1)?[x1,y1,x2,y2]:[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];
   screenPanel('plates/pa/origpa'+id+'.webp',points,uv.map(([x,y])=>[x/w,y/h]))
 }
 function screen(x,y,z,w,h,a,photo,stand=0,laptop=false,id=source){
   const p=local(x,y,a),base=z-h*.5;
   if(stand>0){
     box(x,y,.059,.042,base-stand,stand+.065,carbon,a,7);
     box(x,y,w*.45,.206,base-stand,.02,ink,a,7)
   }
   box(x,y,w+.029,.038,base-.017,h+.034,ink,a,9);
   const corners=[p(-w/2,.021,z+h/2),p(w/2,.021,z+h/2),p(w/2,.021,base),p(-w/2,.021,base)];
   if(photo)crop(corners,photo,id);
   else face(corners,0x4072a4,18);
   const [ex,ey]=p(.402*w,.023);
   box(ex,ey,.012,.003,base-.012,.004,teal,a,18);
   if(laptop){
     const [X,Y]=p(0,.104);
     box(X,Y,w+.025,.232,base-.023,.016,0x818893,a,7);
     pad(X,Y,w*.94,.119,base-.006,ink,a);
     const [u,v]=p(0,.198);
     pad(u,v,w*.35,.063,base-.006,0x5c616a,a);
     for(let k=1;k<5;k++){
       const [u,v]=p(0,.045+.024*k);
       pad(u,v,w*.92,.0022,base-.005,0x5a6268,a)
     }
   }
 }
 function desk(x,y,w,d,a=0,z=.8,drawers=true,top=0xd1d1d1,base=ivory,lit=false){
   const p=local(x,y,a);
   box(x,y,w,d,z-.057,.057,top,a,top===0xc69362?19:7);
   pool(x,y,w*.71,d*.86,.45,a);
   for(let s of [-1,1]){
     const [u,v]=p(s*(w/2-.09),0);
     box(u,v,.079,d*.9,.018,z-.075,nickel,a,7);
     if(!drawers)continue;
     const bw=Math.min(.51,w*.23),bx=s*(w/2-bw/2-.024),[X,Y]=p(bx,-.014);
     box(X,Y,bw,d-.11,.042,z-.11,base,a);
     box(X,Y,bw-.047,d-.145,.003,.055,iron,a);
     if(lit)box(X,Y,bw+.003,d-.1,.06,.02,amber,a,11);
     for(let j=0;j<4;j++){
       const [U,V]=p(bx,d/2-.054),[A,B]=p(bx,d/2-.026),zz=.084+j*(z-.164)/4;
       box(U,V,bw-.009,.025,zz,(z-.164)/4-.009,base,a);
       box(A,B,bw*.6,.027,zz+(z-.164)/4-.047,.015,iron,a,7)
     }
   }
   if(lit){
     const [u,v]=p(0,d*.5);
     box(u,v,w,.005,z-.056,.015,amber,a,11)
   }
   return p
 }
 function keyboard(x,y,z,a,w=.47,detail=false){
   const p=local(x,y,a);
   box(x,y,w,.168,z,.019,0x171a20,a);
   for(let j=0;j<5;j++){
     let n=detail?15:1;
     for(let i=0;i<n;i++){
       const [u,v]=p(((i+.5)/n-.5)*w*.95,(j-2)*.03);
       box(u,v,.92*w/n,.026,z+.019,.008,iron,a)
     }
   }
   const [u,v]=p(w*.73,0);
   ell(u,v,z+.015,.033,.059,.02,carbon,9,a,8,4)
 }
 function chair(x,y,a=0,color=leather,castors=true){
   const p=local(x,y,a),[X,Y]=p(0,.23);
   box(x,y,.471,.454,.431,.07,color,a);
   box(X,Y,.47,.061,.474,.457,color,a);
   const [xx,yy]=p(0,.268);
   box(xx,yy,.44,.025,.51,.392,color===leather?0x363943:nickel,a);
   if(castors){
     round(x,y,.042,.074,.358,iron,7,8);
     for(let i=0;i<5;i++){
       const [U,V]=p(.323*cos(i*tau/5),.323*sin(i*tau/5));
       tube([x,y,.114],[U,V,.069],.022,ink,7,5);
       ell(U,V,.046,.039,.037,.047,ink,9,0,6,3)
     }
     for(const s of [-1,1]){
       const [u,v]=p(s*.251,-.021);
       box(u,v,.025,.027,.439,.196,iron,a);
       box(u,v,.04,.213,.632,.025,color,a)
     }
   }else for(let i of [-1,1])for(let j of [-1,1])tube(p(i*.225,j*.225,0),p(i*.2,j*.2,.453),.014,carbon,7,5);
   pool(x,y,.43,.45,.48,a)
 }
 function grid(x0,x1,y0,y1,h,c,s=1.2,glazing=null){
   const edge=glazing??[[x0,y1],[x0,y0]];
   // Trim both surfaces and their joint lines to the actual glazed perimeter.
   for(let i=1;i<edge.length;i++){
     const a=edge[i-1],b=edge[i];
     for(let z of [0,h])face([[...a,z],[...b,z],[x1,b[1],z],[x1,a[1],z]],z?ivory:c)
   }
   function stripe(x,w,z,c){
     if(x<=edge[0][0])return;
     let y=y0;
     for(let i=1;i<edge.length;i++){
       const a=edge[i-1],b=edge[i];
       if(b[0]>x){y=mix(a,b,(x-a[0])/(b[0]-a[0]))[1];break}
     }
     if(y1>y)pad(x,(y1+y)/2,w,y1-y,z,c)
   }
   for(let x=x0+s;x<x1;x+=s)stripe(x,.005,.001,0x87868a);
   for(let y=y0+s;y<y1;y+=s){
     const i=edge.findIndex(p=>p[1]<=y),a=edge[i-1],b=edge[i];
     const x=mix(a,b,(y-a[1])/(b[1]-a[1]))[0];
     pad((x1+x)/2,y,x1-x,.005,.0015,0x87868a)
   }
   box((x1+x0)/2,y1,x1-x0,.25,0,h,0xc9c5be);
   for(let x=x0+1;x<x1;x+=1.4)box(x,y1-.142,.013,.041,.075,h-.075,nickel);
   box((x1+x0)/2,y1-.15,x1-x0,.1,.002,.084,iron);
   return stripe
 }
 function glassWall(A,B,base,top,count,fr=carbon,glass=true){
   for(let i=0;i<=count;i++){
     const p=mix(A,B,i/count),q=mix(A,B,(i+1)/count);
     const angle=atan2(B[1]-A[1],B[0]-A[0]);
     box(...p,.058,.075,base,top-base,fr,angle,7);
     if(i<count&&glass)face([[...p,base],[...q,base],[...q,top],[...p,top]],0xabc8d4,17)
   }
   for(let z of [base,top-.041])beam([...A,z],B,.066,.041,fr,7)
 }
 function railing(x,y,r,a,b,z=0,h=1.08){
   const n=Math.ceil((b-a)*r/1.22);
   for(let j=0;j<=n;j++){
     const t=a+(b-a)*j/n,[u,v]=polar(x,y,r,t,0);
     round(u,v,.022,z,h,nickel,7,6);
     round(u,v,.061,z,.05,iron,7,8)
   }
   for(const level of [.31,.69,1])ring(x,y,r,level===1?.055:.011,z+level*h,level===1?.04:.012,titanium,7,a,b,Math.max(24,n*3))
 }
 function pot(x,y,z=0,size=1){
   round(x,y,size*.205,z,.403*size,0xa9adaf,7,12);
   round(x,y,.216*size,z+.372*size,.04*size,0xe1dcd5,7,12);
   round(x,y,.192*size,z+.409*size,.012,0x473729,9,12);
   shrub(x,y,z+.414*size,.858*size,1.014*size,1)
 }
 function forest(x,y,n,step,a=0,colorful=false){
   const p=local(x,y,a);
   const autumn=[0x89903c,0xb29732,0xde9a39,0xba582e,0xc5972c,0x8b7733],summer=[0x34663b,0x496a2a,0x929832,0x6c7e33];
   for(let i=0;i<n;i++){
     const [X,Y]=p(i*step,rnd()*3.7),h=source===27?1.28+rnd()*.81:3+rnd()*6;
     tube([X,Y,-.2],[X,Y,h*.7],.11,0x5d493d,9,5);
     const leaves=colorful?autumn:summer;
     for(let j=0;j<3;j++){
       const u=rnd()*2-1,v=rnd()*2-1,z=h*.53+j*h*.157;
       const c=leaves[Math.floor(rnd()*leaves.length)];
       const scale=source===27?.46:1;
       ell(X+u,Y+v,z,(1.11+rnd())*scale,(1.069+rnd())*scale,(1.27+rnd()*1.17)*scale,c,2,0,6,3);
       if(source===24)for(let n=0;n<3;n++){
         const t=j+n*tau/3,dr=.637+rnd()*.989;
         const c1=rnd()<.4?leaves[Math.floor(rnd()*leaves.length)]:c;
         ell(X+u+dr*cos(t),Y+v+dr*sin(t),z+.55+rnd()*.554,.87,.81,.896,c1,2,0,7,3)
       }
     }
   }
 }
 function horizontalCylinder(p,q,r,c,m=7,n=24){
   const [x,y]=p,[a,b]=q,u=atan2(b-y,a-x)+pi/2;
   tube(p,q,r,c,m,n);
   for(let k of [p,q]){
     const edge=t=>[k[0]+cos(u)*r*cos(t),k[1]+sin(u)*r*cos(t),k[2]+r*sin(t)];
     mat(m,()=>{for(let i=0;i<n;i++)tri(k,edge(tau*i/n),edge(tau*(i+1)/n),c)})
   }
 }
 function cabinet(x,y,w,h,a=0,caseColor=0xb3b3b3,n=5){
   const p=local(x,y,a);
   box(x,y,w,.69,0,h,caseColor,a,7);
   const panel=(u,v,z,d,H,c,m=7)=>{const [X,Y]=p(u,v);box(X,Y,d,.025,z,H,c,a,m)};
   panel(0,.344,.07,w-.08,h-.121,carbon,9);
   for(let j=0;j<n;j++){
     const z=.1+j*(h-.182)/n,d=(h-.182)/n;
     panel(0,.36,z,w-.141,d-.025,j%2?iron:0x525d69,7);
     panel(-w*.165,.379,z+d*.17,w*.325,d*.59,0x183244,9);
     panel(-w*.167,.396,z+d*.22,w*.27,d*.46,j%2?0x3d87c5:0x1b4566,18);
     for(let k=0;k<4;k++)panel((.053+.08*k)*w,.383,z+d*.56,.027,.022,[teal,amber,0x5eae42,0xec5638][k],18);
     panel(.149*w,.383,z+d*.21,w*.238,.025,ink,9)
   }
   pool(x,y,w*.8,.64,.63,a)
 }
 // A return wall with cased doors, observation windows, a header light
 // and an aluminum kickplate. Its positive local Y faces the room.
 function door(x,y,a=0,w=1.89){
   const p=local(x,y,a),part=(u,v,W,d,z,h,c,m=7)=>{
     const [X,Y]=p(u,v);box(X,Y,W,d,z,h,c,a,m)
   };
   part(0,0,w+.135,.122,.006,2.396,iron);
   part(0,.092,w+.18,.092,2.371,.088,nickel);
   part(0,.111,w-.036,.102,2.391,.026,white,11);
   for(let s of [-1,1]){
     const u=w*.25*s;
     part(u,.081,.5*w-.033,.071,.032,2.272,0xb3b0a9);
     part(u,.12,.5*w-.108,.019,.952,1.154,ink);
     part(u,.136,.5*w-.146,.015,.972,1.113,0x263e4e,13);
     part(u,.137,.5*w-.037,.009,.054,.212,nickel);
     part(s*.083,.209,.028,.034,.749,.523,iron);
     for(let h of [.78,1.201])part(s*.083,.167,.022,.094,h,.031,iron)
   }
   part(w*.5+.211,.056,.138,.021,1.233,.177,carbon);
   part(w*.5+.211,.07,.084,.019,1.355,.022,teal,18)
 }
 function suspended(x,y,z,h,w,a=0){
   const p=local(x,y,a);
   for(let s of [-1,1])tube(p(s*w*.38,0,z),p(s*w*.38,0,h),.005,iron,7,4);
   box(x,y,w,.118,z,.061,nickel,a,7);
   box(x,y,w-.046,.099,z-.014,.018,white,a,11)
 }
 return {api,polar,local,mat,tube,box,round,ring,pad,face,beam,pool,wire,ell,crop,screen,desk,keyboard,chair,grid,glassWall,railing,pot,forest,horizontalCylinder,cabinet,door,suspended}
}


// Rotorcraft at the range and in the aeronautics atrium. The silhouettes
// have separate glazing, fuselage sections, booms and undercarriages.
function quadcopter(k,x,y,z,s=1,a=0){
 const {local,round,ell,box,tube,mat,api:{quad}}=k;
 const p=(u,v,w)=>local(x,y,a)(s*u,s*v,z+s*w);
 function oval(u,v,w,X,Y,Z,c,m=7){const [x,y,z]=p(u,v,w);ell(x,y,z,X*s,Y*s,Z*s,c,m,a,10,4)}
 oval(0,0,.035,.151,.095,.048,ivory);oval(0,0,.005,.102,.072,.063,ink);
 oval(0,.036,-.061,.047,.035,.034,iron);oval(0,.067,-.061,.026,.016,.027,0x132c40,13);
 for(let i of [-1,1]){
   tube(p(i*.074,0,-.027),p(i*.119,0,-.157),s*.008,carbon,7,5);
   tube(p(i*.119,-.066,-.157),p(i*.119,.078,-.157),s*.009,carbon,7,5);
   for(let j of [-1,1]){
     const u=i*.197,v=j*.14,[U,V,Z]=p(u,v,0);
     tube(p(i*.05,j*.04,.022),p(u,v,.039),s*.022,ivory,7,6);
     round(U,V,s*.031,Z-.004*s,.074*s,carbon,7,10);
     round(U,V,s*.026,Z-.024*s,.019*s,i<0?0x20edbe:0xf23528,18,10);
     round(U,V,s*.015,Z+.067*s,.018*s,ink,7,8);
     for(let m of [-1,1]){
       const t=i*j*.42,pt=(q,l)=>p(u+m*(q*cos(t)-l*sin(t)),v+m*(q*sin(t)+l*cos(t)),.075);
       mat(9,()=>quad(pt(0,-.005),pt(.128,-.018),pt(.135,.005),pt(.01,.009),carbon))
     }
   }
 }
}

function airTaxi(k,x,y,a=0,s=1){
 const {api:{tri,quad},local,mat,tube,pool,round,horizontalCylinder}=k;
 const p=(u,v,z)=>local(x,y,a)(s*u,s*v,s*z);
 const sec=[[-1.68,.036,.98,1.38],[-.94,.302,.592,1.57],[-.53,.535,.492,1.85],[.49,.607,.458,1.85],[.95,.516,.502,1.71],[1.26,.351,.615,1.402],[1.42,.151,.797,1.08],[1.47,.029,.87,1]];
 let prev;
 for(let j=0;j<sec.length;j++){
   const [v,r,b,t]=sec[j],row=Array.from({length:18},(_,i)=>p(r*cos(tau*i/18),v,(b+t)*.5+sin(tau*i/18)*(t-b)*.5));
   if(prev)for(let i=0;i<18;i++){
     const q=(i+1)%18,window=j>=3&&j<=5&&((i<4||i>=5&&i<10||i===17));
     mat(window?13:7,()=>quad(prev[i],row[i],row[q],prev[q],window?0x1c2d3b:ivory));
     if(i===0||i===9||i===17)tube(prev[i],row[i],.023*s,iron)
   }
   if(j===0||j===sec.length-1)for(let i=0;i<18;i++)tri(p(0,v,.5*(b+t)),row[i],row[(i+1)%18],ivory);
   if(j===2||j===3||j===4)for(let i=0;i<18;i++)tube(row[i],row[(i+1)%18],.017*s,ivory,7,4);
   prev=row
 }
 for(let i of [-1,1]){
   tube(p(i*.385,-.75,.17),p(i*.385,.832,.17),.04*s,ink);
   tube(p(i*.385,.832,.17),p(i*.385,1.009,.28),.039*s,ink);
   for(let j of [-1,1]){
     tube(p(i*.358,j*.49,.69),p(i*.385,j*.61,.17),.048*s,carbon);
     horizontalCylinder(p(i*.338,j*.61,.087),p(i*.432,j*.61,.087),.087*s,ink,9,12);
     horizontalCylinder(p(i*.332,j*.61,.087),p(i*.438,j*.61,.087),.041*s,nickel,7,10);
     const u=i*1.56,v=j*.971;
     tube(p(0,j*.51,1.689),p(u,v,1.91),.101*s,ivory);
     tube(p(i*.25,j*.44,1.62),p(u,v,1.86),.046*s,iron);
     const [U,V,Z]=p(u,v,1.789);
     round(U,V,.178*s,Z,.243*s,ivory,7,12);
     round(U,V,.149*s,Z+.243*s,.082*s,ink,7,10);
     round(U,V,.07*s,Z+.322*s,.07*s,carbon,7,12);
     for(let n=0;n<3;n++){
       const t=n*tau/3+j*.25,pt=(q,l,w)=>p(u+q*cos(t)-l*sin(t),v+q*sin(t)+l*cos(t),2.137+w);
       mat(9,()=>quad(pt(.039,.048,.02),pt(.042,-.036,-.02),pt(.88,-.11,-.011),pt(.892,-.029,.018),ink));
       tube(pt(.04,0,.005),pt(.87,-.059,.005),.012*s,ink,9,4)
     }
   }
 }
 pool(x,y,1.22*s,1.94*s,.56,a)
}

function flightRange(api){
 const k=lab(api,24);
 const {local,polar,box,tube,mat,ring,round,face,beam,wire,pad,ell,pool,desk,chair,screen,grid,glassWall,forest,cabinet,horizontalCylinder}=k;
 const {lampPool,quad,rnd}=api;
 mat(9,()=>{
   const H=5.85;
   const glazing=[[-17,6],[-17,-8],[-11,-14],[-5.8,-19.15],[-1.4,-23.3],[-1.4,-27]];
   grid(-17,13,-27,6,H,0xaaa59e,3.2,glazing);
   box(13,-10.5,.29,33,0,H,0xcec8be);
   box(5.8,-27,14.4,.226,0,H,0xd5ccc0);
   // Tall glazing follows the bend in the range gallery. Plantings beyond
   // the façade remain visible when viewed from the far side of the net.
   for(let i=1;i<glazing.length;i++){
     const A=glazing[i-1],B=glazing[i];
     glassWall(A,B,0,H,Math.ceil(hypot(B[0]-A[0],B[1]-A[1])/1.47),0x38393b);
     beam([...A,1.18],B,.063,.04,iron,7)
   }
   pad(-23,-19,51,52,-.07,0x86864e);
   // Leave room for the full crown at the bend in the glass wall.
   forest(-27,-5,15,1.78,-.88,true);
   forest(-21,-13,14,1.67,-.88,true);
   forest(-30.68,-1,20,1.85,-.82,true);
   forest(-23.361,13.31,11,2.124,-pi/2,true);
   pad(-33,1.523,31,28,-.06,0x788440);
   for(let i=0;i<8;i++)api.tree(-22.39-rnd()*2.47,6.62-2.141*i,.7+rnd()*.48);
   for(let i=0;i<25;i++){
     const x=-27+i*1.02,y=-22-i*.65;
     api.tree(x,y,1.12+rnd()*.42)
   }
   // A pair of curved, stepped ceiling fascias with a warm recessed line.
   const cx=8.37,cy=-18.49,r=13.91;
   for(const [R,w,z,h,c,m] of [[r,1.14,4.82,.825,0xeee1ce,9],[r+.591,.064,5.152,.057,0xffdc99,11],[r-.54,.061,4.823,.071,0xa39684,7],[r+2.82,.084,5.79,.056,iron,7]]){
     ring(cx,cy,R,w,z,h,c,m,1.31,3.40,66)
   }
   for(let j=0;j<6;j++){
     const y=-7.2-j*2.54;
     box(-6.2,y,5.27,.131,5.737,.066,0x605955,.21,7);
     box(-6.2,y,5.186,.074,5.731,.012,white,.21,11)
   }
   // The testing range is a real cylindrical net with a fine wire grid,
   // separate steel uprights and a double perimeter track.
   const x=-4.93,y=-9.08,R=3.785,h=5.625;
   const at=(a,z,r=R)=>polar(x,y,r,a,z);
   round(x,y,R,.003,.011,0xb6afa3,9,80);
   for(const [r,w,c] of [[1.25,.093,ivory],[.37,.057,ivory],[R-.15,.024,0xe8e3d8]])ring(x,y,r,w,.016,0,c,9);
   pad(x,y,.39,.088,.018,white);
   for(let n of [-1,1])pad(x+n*.18,y,.078,.493,.018,white);
   for(let z of [.019,.086,h-.02])ring(x,y,R,.058,z,.048,ink,7);
   for(let j=0;j<14;j++){
     const a=tau*j/14,[u,v]=at(a,0);
     round(u,v,.025,.004,h+.209,carbon,7,8);
     round(u,v,.054,.014,.117,yellow,7,8);
     if(j<7)tube(at(a,h),at(a+pi,h),.018,carbon,7,5);
     if(j>5){
       const [X,Y]=at(a,.04,R-.13);
       box(X,Y,.253,.092,.023,.115,iron,a+pi/2,7);
       box(X,Y,.249,.104,.043,.084,0xffc66b,a+pi/2,11);
       lampPool(X,Y,.51,.93)
     }
   }
   for(let j=0;j<364;j++){
     const t=tau*j/364,f=.00155/R;
     quad(at(t-f,.092),at(t+f,.092),at(t+f,h),at(t-f,h),0x303139)
   }
   for(let z=.155;z<h;z+=.068)for(let j=0;j<70;j++){
     const a=j*tau/70,b=(j+1)*tau/70;
     quad(at(a,z),at(b,z),at(b,z+.003),at(a,z+.003),0x393839)
   }
   for(let t=-R+.025;t<R;t+=.081){
     const d=2*Math.sqrt(R*R-t*t);
     pad(x+t,y,.0038,d,h-.006,iron);pad(x,y+t,d,.0038,h-.004,iron)
   }
   for(let j=0;j<3;j++)beam([[x+R-.23,y+1.3],[x+R+.79,y+1.4],[x+R+.81,y-3.6]][j].concat(.004),[[x+R+.79,y+1.4],[x+R+.81,y-3.6],[x-2,y-4.36]][j],.048,0,ivory);
   quadcopter(k,-4.91,-9.34,3.04,2.24,.17);
   pool(-4.91,-9.34,1.17,.976,.16);
   // The testing bay holds a small electric aircraft, maintenance carts and
   // service hoists. All equipment stands clear of the gallery walkway.
   const colA=[-.38,-17.58],colB=[3.97,-12.19];
   for(let [u,v] of [colA,colB]){
     box(u,v,.485,.548,0,H,0xd2c8b8,.28);
     box(u,v,.5,.56,.002,.132,nickel,.28,7)
   }
   for(let j=0;j<6;j++){
     const Y=-13.5-2.18*j;
     box(5.81,Y,13.87,.178,4.687,.287,iron,0,7);
     for(let i=0;i<3;i++){
       const x=1.123+i*3.721;
       box(x,Y+.421,1.93,.118,3.989,.068,nickel,.18,7);
       box(x,Y+.421,1.887,.086,3.978,.014,white,.18,11);
       for(let s of [-.69,.69])tube([x+s,Y+.421+s*.186,4.045],[x+s,Y+.421+s*.186,H],.007,nickel,7,4)
     }
   }
   for(let i=0;i<12;i++){
     const x=-.46+i*1.06;
     tube([x,-26.68,4.582],[x,-12.1,4.582],i%3===0?.068:.032,i%3===0?nickel:iron);
     for(let j=0;j<4;j++){
       const t=-24.283+j*3.341;
       horizontalCylinder([x,t,4.582],[x,t+.058,4.582],i%3===0?.085:.048,iron,7,7)
     }
     const path=Array.from({length:8},(_,n)=>[x,-12.1+.271*sin(n*pi/14),4.582+.271*(1-cos(n*pi/14))]);
     wire(path,i%3===0?.068:.032,nickel,7,7);
     round(x,-11.829,i%3===0?.068:.032,4.851,.978,nickel,7,7)
   }
   for(let i=0;i<3;i++){
     const X=2.66+3.41*i,Y=-18.28-2.84*i;
     box(X,-20.1,.147,11.764,4.027,.192,0x9a7533,0,7);
     box(X,Y,.242,.47,3.838,.192,yellow,0,7);
     tube([X,Y,3.852],[X,Y,2.968],.014,ink);
     round(X,Y,.057,2.865,.165,carbon,7,8);
     const p=Array.from({length:11},(_,i)=>[X+.063*cos(i*pi*.16+pi*.65),Y,2.786+.063*sin(i*pi*.16+pi*.65)]);
     wire(p,.013,0x74511a)
   }
   for(let x of [.02,6.9,8.49,10.5])cabinet(x,-26.43,1.17,2.14,0,0xbfc2c0,4);
   for(let [x,y] of [[.41,-18.63],[5.4,-17.3],[8.94,-18.6],[3.6,-25.2]]){
     for(let i of [-1,1])for(let j of [-1,1]){
       round(x+i*.472,y+j*.218,.051,.002,.113,ink,7,7);
       round(x+i*.472,y+j*.218,.021,.12,1.463,nickel,7,6)
     }
     for(let n=0;n<4;n++){
       box(x,y,.99,.475,.114+n*.47,.057,nickel,0,7);
       for(let j=0;j<3;j++)box(x+(j-1)*.285,y,.232,.294,.172+n*.47,.129+rnd()*.15,[0x42678b,yellow,0x787d84,iron][(j+n)%4])
     }
   }
   for(let i of [1.41,4.47]){
     for(let s of [-1,1])tube([i+s*.557,-21.7,.026],[i+s*.557,-21.7,1.286],.027,yellow);
     for(let z of [.157,.545,.954,1.286])tube([i-.557,-21.7,z],[i+.557,-21.7,z],.037,yellow);
     box(i,-21.7,1.32,.66,.044,.091,yellow)
   }
   pad(3.961,-17.187,7.106,.054,.004,yellow);
   pad(6.97,-19.187,.055,4.005,.004,yellow);
   airTaxi(k,2.78,-19.25,-.62,1.089);
   // Observation window and test duct, recessed into an equipment gallery.
   const a=.843,p=local(3.958,-12.159,a),L=15.56;
   const piece=(u,v,w,d,z,h,c,m=9)=>{let [X,Y]=p(u,v);box(X,Y,w,d,z,h,c,a,m)};
   piece(L/2,0,L,.35,0,.938,0xb9b1a4);
   piece(L/2,0,L,.35,3.211,H-3.211,0xb9b1a4);
   for(let i of [.378,10.48])piece(i,0,i===.378?.738:10.16,.37,.93,2.292,0xb9b1a4);
   for(let u of [.756,5.39])piece(u,.05,.076,.35,.93,2.274,carbon,7);
   for(let z of [.924,3.183])piece(3.074,.053,4.688,.341,z,.067,carbon,7);
   glassWall(p(.794,.104).slice(0,2),p(5.351,.104).slice(0,2),.979,3.174,4,iron);
   piece(3.08,-3.861,6,.096,.003,H,0x6e716d);
   for(let i=0;i<6;i++){
     piece(1.022+i*.819,-3.758,.749,.186,.027,2.898,0x959e9b);
     piece(1.021+i*.819,-3.639,.677,.046,.119,2.641,0x858f8f);
     piece(1.017+i*.819,-3.596,.557,.052,1.121,.337,iron);
     for(let n=0;n<5;n++)piece(.841+i*.819+n*.081,-3.552,.034,.066,1.286,.046,[amber,teal,0x9dadb4,0xdf8c45,0xe2d5b6][n],18)
   }
   for(let i of [.2,5.99])piece(i,-1.98,.071,3.712,.002,H,iron);
   horizontalCylinder(p(.35,-1.43,2.146),p(6.02,-1.43,2.146),.518,nickel);
   for(let i=1;i<=5;i++){
     horizontalCylinder(p(i-.054,-1.43,2.146),p(i+.026,-1.43,2.146),.562,titanium);
     horizontalCylinder(p(i-.068,-1.43,2.146),p(i-.046,-1.43,2.146),.558,iron);
     horizontalCylinder(p(i+.024,-1.43,2.146),p(i+.041,-1.43,2.146),.552,nickel);
     for(let j=0;j<16;j++){
       const v=-1.43+.552*cos(j*tau/16),z=2.146+.552*sin(j*tau/16);
       horizontalCylinder(p(i-.08,v,z),p(i+.052,v,z),.016,0x636a69,7,6)
     }
     piece(i,-1.432,.122,.391,.027,1.634,iron);
     piece(i,-1.432,.061,.047,2.691,1.219,nickel)
   }
   for(let j=0;j<5;j++){
     const v=-2.061-j*.247,z=3.191+j*.043;
     horizontalCylinder(p(.27,v,z),p(5.982,v,z),.059,j%2?yellow:nickel)
   }
   piece(2.997,-.881,1.199,.203,1.787,.818,titanium,7);
   piece(2.997,-.755,1.055,.068,1.864,.659,ink);
   const [X,Y]=p(2.997,-.704);screen(X,Y,2.186,.981,.521,a,[1291,452,1385,500]);
   piece(3.14,.42,5.65,.567,.743,.063,0xc69362,19);
   piece(3.14,.26,5.655,.076,0,.753,0x6a6663);
   for(let u of [1.17,2.543,3.969,5.13]){
     const [x,y]=p(u,.942);chair(x,y,a,carbon,false)
   }
   const [mx,my]=p(3.024,.211);
   api.signage('AERODYNAMICS',mx,my,3.537,1.748,.136,a,0x4d4941);
   const lap=p(2.614,.451);screen(lap[0],lap[1],.935,.336,.21,a,[1300,558,1325,577],0,true);
   for(let u of [6.61,9.04,12.57]){
     piece(u,.197,1.84,.062,0,2.384,iron);
     for(let s of [-1,1]){
       piece(u+s*.451,.243,.87,.055,.034,2.303,0xb5babc,7);
       piece(u+s*.451,.28,.659,.023,1.019,1.094,0x34475d,13);
       piece(u+s*.116,.306,.03,.076,.8,.363,titanium,7)
     }
   }
   const [bx,by]=p(4.419,1.741);
   pad(bx,by,8.786,.04,.004,ivory,a);
   // Operator kiosk. The desk, laptop, rugged case and controller have
   // individual feet, handles, sticks and hinged screens.
   const ya=-.627,d=desk(-1.763,-2.123,1.694,.827,ya,.864,true,0xc69362,0x545456);
   const [lx,ly]=d(.316,-.135);
   screen(lx,ly,.991,.348,.205,-.154,[[79,743],[138,735],[155,789],[96,805]],0,true);
   const [rx,ry]=d(.65,.091);
   box(rx,ry,.241,.163,.865,.081,carbon,ya);
   for(let i of [-1,1]){
     const [X,Y]=d(.65+i*.062,.092);round(X,Y,.024,.944,.014,iron);
     round(X,Y,.005,.955,.04,ink);round(X,Y,.01,.992,.008,ink);
     const [u,v]=d(.65+i*.067,.017);round(u,v,.007,.939,.157,carbon)
   }
   const [qx,qy]=d(-.012,.059);
   box(qx,qy,.315,.259,.864,.175,ink,ya);
   for(let j=-2;j<=2;j++){const [u,v]=d(-.012+j*.059,.059);box(u,v,.015,.267,.87,.172,carbon,ya)}
   // Secondary flight stations continue around the room behind the start.
   for(let j=0;j<4;j++){
     const xx=-10+j*5.7;
     desk(xx,5.22,3.04,.876,pi,.814,true,0xc69362,iron);
     screen(xx,5.36,1.103,.617,.369,pi,[1299,558,1324,578],.1);
     k.keyboard(xx,4.936,.818,pi,.425);
     chair(xx,4.43,pi);k.suspended(xx,4.851,2.845,H,2.168);
     api.signage('FLIGHT   '+String(j+1).padStart(2,'0'),xx,5.643,3.311,1.257,.118,pi,iron);
     box(xx,5.766,2.684,.127,1.606,1.537,0x2f3b48,0,7);
     screen(xx,5.674,2.378,2.216,1.274,pi,j%2?[[83,745],[137,734],[153,787],[96,800]]:[1291,452,1386,500]);
     for(let n=0;n<6;n++){
       box(xx+(n-2.5)*.406,5.667,.354,.16,.017,.221,n%2?iron:0x464c52);
       box(xx+(n-2.5)*.406,5.579,.189,.03,.141,.018,nickel)
     }
   }
   k.door(-13.913,5.799,pi);k.door(10.224,5.799,pi);
   k.door(12.778,2.751,pi/2);
   for(let x of [-13.485,-8.318,3.833,9.312]){
     k.suspended(x,.55,4.268,H,2.648,.081);
     k.pot(x,4.986,.006,1.37)
   }
   for(let i=0;i<3;i++){
     const y=-3.821+1.822*i;
     desk(11.981,y,1.754,.865,pi/2,.921,true,0xbcc1c7,iron);
     if(i===1)quadcopter(k,11.924,y,1.109,1.134,.287);
     else screen(12.104,y,1.253,.713,.397,pi/2,[1293,453,1382,499],.115);
     box(12.762,y,.081,1.641,1.678,.873,0x657079,0,7);
     for(let t=0;t<5;t++)box(12.708,y,.034,1.51,1.786+t*.166,.021,nickel);
   }
   for(let i=0;i<3;i++){
     const x=-13.073,y=.387-2.273*i;
     desk(x,y,1.92,.785,-pi/2,.798,true,0xc69362,iron);
     k.suspended(x,y,2.713,H,1.912,-pi/2);
     quadcopter(k,x,y,.798+.166*(1.066+i*.11),1.066+i*.11,.116*i);
     chair(x+.725,y,-pi/2,carbon,false)
   }
 })
}


// Curved experimental hall behind the visitor rail. Large ductwork has actual
// flanges and bolts. The exposed chamber tapers through annular sections.
function aeronautics(api){
 const k=lab(api,26);
 const {polar,local,mat,tube,box,round,ring,pad,beam,wire,ell,face,pool,crop,screen,desk,keyboard,chair,grid,glassWall,railing,pot,forest,horizontalCylinder,cabinet}=k;
 const {tri,quad,connect,rnd,lampPool}=api;
 mat(9,()=>{
   const H=7.83,cx=-3.986,cy=-11.425,R=6.602,level=3.55;
   grid(-15,22,-36,8,H,0xc5c9d1,1.121);
   box(-15,-14,.31,44,0,H,ivory);
   box(22,1.5,.25,13,0,H,0xe3e3df);
   glassWall([-15,-36],[22,-36],0,H,24);
   glassWall([22,-36],[22,-5],0,H,18);
   pad(7,-48,93,22,-.027,0x75824b);
   pad(32,-14,25,61,-.024,0x738348);
   forest(-20,-45,38,1.85,-.064);
   forest(28,-40,23,1.843,pi/2);
   for(let i=0;i<19;i++)api.tree(-12+i*1.88,-41-rnd()*3.58,1.217+rnd()*.628);
   for(let i=0;i<12;i++)api.tree(29.5+rnd()*4.97,-35+i*2.42,1.33+rnd()*.69);
   // Clear cylindrical curtain wall with a walk-through opening on the side.
   const lo=-.438,hi=tau-.895;
   const at=(a,z,r=R)=>polar(cx,cy,r,a,z);
   const sections=41;
   for(let j=0;j<sections;j++){
     const a=lo+(hi-lo)*j/sections,b=lo+(hi-lo)*(j+1)/sections;
     const [x,y]=at(a,0);
     round(x,y,.018,0,level-.432,iron,7,7);
     face([at(a,.047),at(b,.047),at(b,level-.44),at(a,level-.44)],0xa5c7de,17)
   }
   for(let [r,w,z,h,c,m] of [[R,.064,.015,.041,nickel,7],[R+.168,.067,.007,.001,ivory,11],[R+.39,.018,.006,.001,0x777f8b,7],[R+.78,.019,.007,.001,0x8893a2,7]]){
     ring(cx,cy,r,w,z,h,c,m,lo,hi)
   }
   round(cx,cy,R+.115,level-.491,.491,0xeff0f7,9,108);
   for(let [r,w,z,h,c,m] of [[R+.123,.019,level-.429,.025,white,11],[R+.092,.122,level-.498,.033,iron,7],[R-.33,.113,level-.51,.025,white,11],[R-1.23,.118,level-.513,.017,white,11],[R-2.84,.055,level-.517,.022,white,11]]){
     ring(cx,cy,r,w,z,h,c,m)
   }
   for(let j=0;j<58;j++){
     const a=j*tau/58,[X,Y]=at(a,level,R+.117);
     box(X,Y,.009,.009,level-.422,.414,0xb8bccc,a)
   }
   railing(cx,cy,R-.088,0,tau,level,.998);
   for(let i=0;i<10;i++){
     const t=i*tau/10,[x,y]=at(t,0,R-1.0),[u,v]=at(t,0,R-1.5);
     box(x,y,1.754,.65,level+.672,.081,ivory,t+pi/2);
     for(let j of [-1,1]){
       const [X,Y]=at(t+.138*j,0,R-1.0);
       box(X,Y,.101,.59,level,.686,0xc4cad4,t+pi/2)
     }
     box(u,v,.484,.46,level+.413,.07,iron,t+pi/2);
     round(u,v,.039,level,.423,nickel,7,7);
     const [X,Y]=at(t,0,R-1.14);
     screen(X,Y,level+1.016,.506,.305,t+pi/2,i%2?[251,622,329,657]:[509,608,610,644],.095);
     const [P,Q]=at(t+.261,0,R-.704);
     pot(P,Q,level,.778);
   }
   // Curved ceiling soffits. The central oculus consists of overlapping
   // helicoidal blades around a clear sky opening.
   const ox=8.28,oy=-16.826;
   const rad=[3.717,6.234,6.403,6.56,7.093,7.644,8.126,8.79,9.217];
   for(let [i,r] of rad.entries()){
     const dark=i===2||i===5;
     ring(ox,oy,r,dark?.068:i===0?.035:.097,i===0?H-.11:H-.381-i*.006,i===0?.018:.064,dark?iron:white,dark?7:11)
   }
   round(ox,oy,3.74,H-.055,.033,0x379fe8,18,84);
   // The opening shows the sky crop from the original skylight only. The
   // tapered, overlapping metal blades surrounding it are individual lofts.
   const edge=(t,r)=>polar(ox,oy,r*3.686,t,H-.06);
   const uv=(t,r)=>[1353+174*cos(t)*r,71+59*sin(t)*r];
   for(let i=0;i<72;i++){
     let a=i*tau/72,b=(i+1)*tau/72;
     crop([edge(a,.001),edge(a,1),edge(b,1),edge(b,.001)],[uv(a,.001),uv(a,1),uv(b,1),uv(b,.001)])
   }
   for(let i=0;i<16;i++){
     const color=i%2?0x4b4e55:0x94969c;
     const pt=(s,u)=>polar(ox,oy,3.672+2.481*s,(i+u)*tau/16+.707*(1-s),H-.083-.279*s+.143*Math.sin(pi*u)*Math.sin(pi*s));
     for(let j=0;j<8;j++){
       const t=j/8,v=(j+1)/8;
       for(let n=0;n<6;n++)face([pt(t,n/6),pt(t,(n+1)/6),pt(v,(n+1)/6),pt(v,n/6)],n===0?0x454957:color,7);
       tube(pt(t,.017),pt(v,.017),.012,0xc4b396,7,4)
     }
   }
   for(let i=0;i<24;i++){
     const [X,Y]=polar(ox,oy,9.595,tau*i/24,0);
     round(X,Y,.1,H-.213,.178,0xe6e6f1,9,10);
     round(X,Y,.079,H-.235,.023,ivory,11,10)
   }
   // Withdrawn light cassettes and recessed acoustic seams over workstations.
   for(let i=0;i<8;i++){
     const y=cy+(i-3.5)*1.33;
     for(let j=0;j<6;j++){
       const x=cx+(j-2.5)*1.824;
       if(hypot(x-cx,y-cy)>R-1.15)continue;
       box(x,y,.923,.084,level-.548,.032,white,.05,11);
       box(x+.411,y+.18,.097,.351,level-.549,.033,white,.05,11)
     }
   }
   // Instrument tunnel, flange rings, mounting frames and cable trays.
   const by=-10.34,az=1.595;
   const axis=(u,v=0,z=az)=>[u,by+v,z];
   const barrel=(x1,x2,r,c,m=7,n=24)=>horizontalCylinder(axis(x1),axis(x2),r,c,m,n);
   barrel(-1.367,1.203,.427,0xb5bbc1);
   barrel(-1.498,-.688,.472,0x8e99a2);
   barrel(-1.59,-1.389,.519,0xb2b3b5);
   barrel(-1.723,-1.552,.333,iron);
   for(let j=0;j<10;j++){
     const x=-1.273+j*.254,r=j%4===0?.475:.443;
     barrel(x,x+.032,r,j%4===0?yellow:0x646b75);
     if(j%2===0)for(let i=0;i<10;i++){
       const a=tau*i/10,y=r*cos(a),z=az+r*sin(a);
       horizontalCylinder(axis(x-.017,y,z),axis(x+.054,y,z),.017,iron,7,6)
     }
   }
   const pipe=(u,r,n=30)=>Array.from({length:n},(_,i)=>axis(u,r*cos(tau*i/n),az+r*sin(tau*i/n)));
   let end=pipe(-1.61,.319);
   const taper=[[-1.859,.304],[-2.091,.313],[-2.24,.287],[-2.78,.213],[-3.34,.138],[-3.826,.061],[-4.09,.018]];
   for(let j=0;j<taper.length;j++){
     const [u,r]=taper[j],row=pipe(u,r);
     mat(7,()=>connect(end,row,j%2?0x8796ab:0xa3b4c5));
     barrel(u-.019,u+.014,r+.009,j>4?0xeff3fe:iron);
     end=row
   }
   // Low-energy visualization on the demonstration bench.
   const glow=[0xff9a29,0xffb357,0xff6c40,0xffc671,0xe86cff];
   for(let j=0;j<34;j++){
     const t=tau*j/34,reach=1.077+rnd()*1.011,w=.082+.58*rnd();
     let prev=axis(-4.10,.01*cos(t),az+.01*sin(t));
     for(let n=1;n<=9;n++){
       const q=n/9,r=(q**.788)*w*(.71+.4*rnd()),wobble=.166*rnd();
       const next=axis(-4.1-q*reach,r*cos(t+wobble),az+r*sin(t+wobble));
       tube(prev,next,(.016-.013*q)*(j%2?.6:1),j%6?glow[j%5]:white,j%6?18:11,4);prev=next
     }
   }
   for(let s of [-1,1]){
     let previous=axis(-4.12,.014*s,az);
     for(const [x,r] of [...taper].reverse()){
       const next=axis(x,.057,az+s*(r+.013));
       tube(previous,next,.018,s>0?0xec63ff:0xff702c,18,5);previous=next
     }
     tube(axis(-4.12,.015*s,az),axis(-2.239,s*.309,az),.012,0xed5aff,18,5)
   }
   // The luminous core of the exhibit continues into the fine branching
   // streamers. Each strand is a separate filament inside the glass bay.
   const plume=[0xff7029,0xffae2a,0xf45129,0xffd147,0xff5621,0xff9931];
   for(let i=0;i<48;i++){
     const a=i*2.39996,r=.08+.48*(i%11)/10,reach=.94+.82*(i%7)/6;
     let start=axis(-4.084,.008*cos(a),az+.008*sin(a));
     for(let j=1;j<=10;j++){
       const t=j*.1,radius=r*t**.89*(.89+.18*cos(a+j*1.723));
       const end=axis(-4.09-t*reach,radius*cos(a+.17*sin(j)),az+radius*sin(a+.18*cos(j))+.028*t*sin(i+j*4.83));
       tube(start,end,.0175-.012*t,plume[i%6],18,4);
       start=end
     }
   }
   lampPool(-4.615,by,2.092,.99);
   for(let j=0;j<3;j++){
     const y=by-.37-j*.511,z=2.766-j*.129;
     horizontalCylinder([-8.641,y,z],[.265,y,z],.113,titanium);
     for(let u=-8;u<.29;u+=.651)horizontalCylinder([u,y,z],[u+.048,y,z],.142,j===0?yellow:iron,7,12);
     for(let x of [-8.641,.265]){
       const d=x<0?-1:1;
       const path=Array.from({length:8},(_,i)=>[x+.209*d*sin(i*pi/14),y,z-.209*(1-cos(i*pi/14))]);
       wire(path,.113,nickel,7,10);
       round(x+d*.209,y,.114,.293,z-.502,nickel,7,12);
       for(let n=0;n<4;n++)round(x+d*.209,y,.139,.713+n*.466,.034,iron,7,10)
     }
   }
   for(let x of [-7.94,-5.643,-3.372,-1.011,.569]){
     for(let s of [-1,1]){
       box(x,by+s*.501,.091,.094,.024,.949,iron,0,7);
       box(x,by+s*.501,.248,.224,.016,.072,titanium,0,7)
     }
     box(x,by,.084,1.117,.916,.194,nickel,0,7);
     box(x,by+.595,.095,.067,.368,.561,yellow,0,7)
   }
   box(-3.64,by,9.643,1.061,.807,.121,0xb4b4b4,0,7);
   for(let z of [.158,.843])tube([-8.488,by+.547,z],[.874,by+.547,z],.022,yellow);
   for(let i=0;i<6;i++)cabinet(-8.69+i*1.461,-13.71,.926,1.851,0,0x8a94a1,5);
   cabinet(-5.764,-9.273,.794,1.609,-.091,ivory,4);
   // The demonstration rig's return lines turn down across the back of
   // the chamber, with a thinner bypass around the cylindrical manifold.
   for(const [x,color,r] of [[-7.28,nickel,.075],[-6.99,iron,.054],[-6.74,yellow,.05]]){
     const y=by-.32;
     const bend=Array.from({length:9},(_,j)=>[x-.14*(1-cos(j*pi/16)),y,2.59+.14*sin(j*pi/16)]);
     wire([[x,y,.9],...bend,[x-1.3,y,2.73]],r,color,7,9);
     for(let j=0;j<4;j++)round(x,y,r+.027,1.13+j*.392,.035,j===2?yellow:iron,7,12)
   }
   horizontalCylinder(axis(-8.21,0,.149),axis(-8.21,0,2.484),.276,nickel,7,18);
   for(const height of [.364,1.21,1.927,2.411])round(-8.21,by,.317,height,.083,titanium,7,16);
   wire([axis(-8.21,.01,1.795),axis(-8.03,0,1.881),axis(-7.701,0,1.881),axis(-7.62,0,1.793),axis(-7.62,0,.918)],.075,nickel);
   for(let side of [-1,1]){
     const top=2.167;
     const line=(x,h)=>axis(x,.255*side,h);
     wire([line(-1.472,1.943),line(-1.472,top-.063),line(-1.409,top),line(.912,top),line(.975,top-.063),line(.975,1.903)],.019,yellow,7,6);
     for(let x of [-1.195,-.722,.458,.911])tube(line(x,1.89),line(x,top),.017,nickel,7,5);
     for(let h of [.523,.724])tube(axis(-1.448,.542*side,h),axis(1.167,.542*side,h),.021,yellow,7,6);
     for(let x of [-1.448,-.147,1.167])tube(axis(x,.542*side,.147),axis(x,.542*side,.871),.022,yellow,7,6)
   }
   // Five separate monitors use the corresponding instrument graphics.
   const yaw=-.108,p=desk(-2.844,-6.765,3.746,.968,yaw,.812,true,ivory,0xf0eeeb,true);
   const displays=[
     [[195,626],[241,623],[241,665],[195,670]],
     [[249,620],[330,615],[330,658],[249,665]],
     [[389,609],[433,607],[433,634],[389,631]],
     [[439,607],[494,606],[494,651],[439,650]],
     [[506,603],[618,599],[618,646],[506,649]]
   ];
   for(let [i,[u,w]] of [[-1.388,.323],[-.799,.779],[-.147,.418],[.356,.485],[1.104,.902]].entries()){
     const [X,Y]=p(u,-.108);
     screen(X,Y,1.137,w,.345,yaw,displays[i],.151)
   }
   for(let j of [-1,1]){
     const [X,Y]=p(j*.648,.271),[cx,cy]=p(.627*j,.747);
     keyboard(X,Y,.814,yaw,.454,true);chair(cx,cy,yaw,0x94979e);
   }
   for(let j=0;j<4;j++){
     const x=1.172-j*.911,y=-12.19-j;
     desk(x,y,.841,.61,.163,.833,false,ivory);
     screen(x,y,1.157,.532,.327,.163,[510,608,614,641],.156)
   }
   // Adjacent testing bays and a second gallery.
   const gx=7.28,gy=-28.7;
   box(gx,gy,15.912,.39,0,4.192,0xe4dfd7);
   box(gx,gy-.892,16.154,4.46,3.917,.453,ivory);
   box(gx,gy+1.388,16.148,.076,3.941,.049,white,0,11);
   glassWall([-.657,gy+1.357],[15.205,gy+1.357],4.377,5.291,14,nickel);
   for(let j=0;j<3;j++){
     const x=4.313+j*4.021;
     screen(x,gy-.892,6.126,2.914,1.413,0,[[1113,251],[1194,265],[1194,302],[1113,289]]);
     desk(x,gy+.563,2.465,.591,0,5.126,false,white);
     pot(x-1.312,gy+.618,4.372,.872)
   }
   const mx=5.826,z=1.91;
   horizontalCylinder([mx,gy+.275,z],[mx,gy+.921,z],1.674,0xbcbec4,7,42);
   horizontalCylinder([mx,gy+.921,z],[mx,gy+.959,z],1.531,ink,9,42);
   for(let j=0;j<24;j++){
     const a=j*tau/24,pt=(r,t,y)=>[mx+r*cos(a+t),gy+y,z+r*sin(a+t)];
     face([pt(.196,0,1.051),pt(.196,.25,.993),pt(1.499,.45,.989),pt(1.499,.276,1.071)],j%2?0x606473:0x7d828d,7)
   }
   ell(mx,gy+1.052,z,.282,.26,.282,nickel,7,0,12,7);
   box(11.241,gy+.24,6.479,.131,.114,3.374,0x194972,0,18);
   for(let j=0;j<8;j++){
     const X=8.464+j*.799;
     box(X,gy+.319,.022,.018,.089,3.401,0x3897cc,0,18);
     box(X,gy+.438,.112,.343,3.243,.081,0xa0edff,0,10);
     box(X,gy+.379,.571,.124,.142,.051,0x78cbf9,0,10)
   }
   for(let j=0;j<6;j++){
     const zz=.536+j*.485;
     box(11.247,gy+.31,6.483,.022,zz,.016,0x3176a2,0,18)
   }
   for(let i=0;i<2;i++){
     const x=5.81+i*5.437;
     api.signage(i?'FLIGHT DYNAMICS':'AERODYNAMICS',x,gy+.234,3.738,2.42,.156,0,0x495471)
   }
   for(let u of [-1,1]){
     box(11.241+u*3.229,gy+.43,.051,.081,.131,3.367,0x76deff,0,10);
     box(11.241,gy+.43,6.461,.081,1.797+u*1.668,.055,0x76deff,0,10)
   }
   // Small civil research glider in the blue display niche.
   ell(11.241,gy+1.511,1.861,.195,1.179,.172,white,7,.371,14,6);
   ell(11.063,gy+1.954,1.951,.124,.393,.122,0x13283b,13,.371,12,5);
   const airplane=local(11.241,gy+1.511,.371);
   for(let s of [-1,1]){
     const surface=[airplane(0,.375,1.905),airplane(s*2.216,.197,2.036),airplane(s*2.191,-.019,2.041),airplane(0,-.311,1.918)];
     const lower=surface.map(([x,y,z])=>[x,y,z-.057]);
     face(surface,white,7);face(lower,ivory,7);connect(surface,lower,0xbcc6d1);
     tube(airplane(s*2.216,.197,2.035),airplane(s*2.281,.157,2.231),.051,0x2c63b7);
     tube(airplane(s*1.357,.185,1.973),airplane(s*1.357,.185,3.795),.007,0x7cb1cf);
     face([airplane(0,-.578,1.982),airplane(s*.642,-.883,2.161),airplane(s*.621,-1.019,2.161),airplane(0,-1.021,1.875)],ivory,7);
     tube(airplane(s*.101,.311,1.753),airplane(s*.279,.391,1.492),.018,iron);
     const [X,Y,Z]=airplane(s*.279,.391,1.492);
     ell(X,Y,Z,.043,.084,.084,ink,9,.371,8,4)
   }
   face([airplane(0,-.401,1.946),airplane(0,-.878,2.462),airplane(0,-1.021,2.462),airplane(0,-1.041,1.882)],0x4079bc,7);
   for(let i=0;i<4;i++){
     const x=7.318+i*2.145;
     desk(x,gy+2.751,1.665,.612,0,.841,false,ivory);
     screen(x,gy+2.677,1.133,.513,.311,0,[511,603,610,644],.132);
   }
   for(let [r,w,c,m] of [[6.4,.081,white,11],[6.114,.067,iron,7],[5.19,.04,white,11],[3.335,.076,white,11],[3.083,.021,iron,7],[2.013,.048,amber,11]]){
     ring(12.445,-16.381,r,w,.007,0,c,m)
   }
   airTaxi(k,11.682,-16.952,-.896,1.243);
   quadcopter(k,14.072,-20.646,3.75,1.479,.244);
   quadcopter(k,16.55,-24.911,4.915,1.87,-.17);
   // Back wall: an exhibit sequence with alternating cases, technical
   // monitors, access doors and benches, visible when turning from the rail.
   for(let i=0;i<8;i++){
     const x=-9.6+i*3.044;
     if(i===1||i===6){k.door(x,7.748,pi);continue}
     box(x,7.533,2.871,.219,.002,3.424,0x344352,0,7);
     box(x,7.259,2.807,.516,.028,.422,0xc9c8c6,0,7);
     box(x,7.254,2.811,.51,3.246,.148,ivory);
     box(x,7.258,2.707,.521,3.189,.062,white,0,11);
     for(let s of [-1,1])box(x+s*1.383,7.257,.052,.491,.421,2.877,iron,0,7);
     if(i%2){
       screen(x,7.296,1.904,2.15,1.188,pi,[[1113,251],[1194,266],[1194,302],[1113,289]]);
       box(x,7.026,2.18,.077,1.089,.023,amber,0,11)
     }else{
       for(let j=0;j<2;j++){
         box(x,7.182,2.687,.527,.862+j*1.195,.046,nickel);
         for(let s of [-1,1])quadcopter(k,x+s*.621,7.149,1.135+j*1.195,1.377,s*.076)
       }
       glassWall([x-1.39,6.996],[x+1.39,6.996],.454,3.228,2,iron)
     }
   }
   for(let i=0;i<3;i++){
     const x=-8.853+i*6.41;
     box(x,4.162,3.082,.531,.402,.096,0x8b6750,0,19);
     for(let s of [-1,1])box(x+s*1.254,4.162,.091,.507,.013,.398,nickel,0,7);
     k.suspended(x,5.517,3.974,H,3.102);
     pot(x+2.113,4.237,0,1.481)
   }
   for(let side of [-1,1]){
     const x=side>0?21.774:-14.766,a=side>0?pi/2:-pi/2;
     k.door(x,3.524,a);
     for(let j=0;j<3;j++){
       const Y=.092-j*2.495;
       box(x,Y,.192,2.393,.014,2.75,0x687b8e);
       screen(x-side*.123,Y,1.695,1.748,.907,a,j===1?[509,605,611,645]:[249,622,325,659]);
       desk(x-side*.596,Y,2.22,.674,a,.796,false,titanium,iron,true);
       keyboard(x-side*.742,Y,.801,a,.523);
       chair(x-side*1.257,Y,a,0x737884,false)
     }
   }
   // Visitor rail curves toward the foreground computer station.
   railing(-7.02,-11.893,11.789,.501,2.751,.002,1.007);
   const [tx,ty]=[1.326,-2.401];
   round(tx,ty,.334,.002,.062,nickel);
   round(tx,ty,.107,.065,.685,titanium);
   round(tx,ty,.626,.728,.066,ivory,9,54);
   pool(tx,ty,.734,.78,.534);
   screen(tx+.012,ty-.134,.961,.326,.229,.161,[[1354,759],[1453,746],[1480,826],[1383,845]],0,true);
   round(tx-.216,ty+.166,.042,.799,.123,ink);
   round(tx-.216,ty+.166,.045,.921,.015,nickel);
   box(tx-.195,ty+.28,.157,.118,.798,.023,navy,.03);
   chair(1.961,-2.663,-1.943,0xb7a79d);
   chair(.883,-1.857,-.206,0xb7a79d);
   // Low planting at the visitor rail keeps the laptop and flight
   // demonstration in view. The taller planters flank the lab itself.
   for(let [x,y,s] of [[1.764,-2.956,.826],[-5.223,-6.617,1.18],[.191,-1.222,.716],[6.541,-22.774,1.18]])pot(x,y,0,s)
 })
}


// Solar array fabrication. The wheeled carrier and the array inside the
// chamber use the same hinged, framed panel construction at two scales.
function photovoltaics(k,x,y,z,w,d,a,tilt){
 const {local,face,tube}=k;
 const p=(u,v,h=0)=>local(x,y,a)(u,v*cos(tilt)+h*sin(tilt),z-v*sin(tilt)+h*cos(tilt));
 const q=(x1,y1,x2,y2,h,c,m)=>face([p(x1,y1,h),p(x2,y1,h),p(x2,y2,h),p(x1,y2,h)],c,m);
 q(-w/2,-d/2,w/2,d/2,-.035,0xc7cacc,7);
 q(-w/2,-d/2,w/2,d/2,0,0xd7d4c9,7);
 for(let i=0;i<10;i++)for(let j=0;j<8;j++){
   const u=w*(i/10-.5),v=d*(j/8-.5);
   q(u+.003,v+.003,u+w/10-.003,v+d/8-.003,.004,[0x101f41,0x192b50,0x122449,0x162748][(i*7+j*3)%4],13);
   if(w>1)q(u+w/20-.001,v+.003,u+w/20+.001,v+d/8-.003,.006,0x616f99,7)
 }
 for(let s of [-1,1]){
   tube(p(-w/2,s*d/2),p(w/2,s*d/2),.021,ivory,7,5);
   tube(p(s*w/2,-d/2),p(s*w/2,d/2),.021,ivory,7,5);
   tube(p(-w/2,s*d/4,-.04),p(w/2,s*d/4,-.04),.019,titanium,7,5)
 }
 tube(p(0,-d/2),p(0,d/2),.011,ivory,7,4)
}

function spacePower(api){
 const k=lab(api,27);
 const {local,polar,mat,tube,box,round,ring,pad,face,beam,wire,ell,pool,screen,desk,keyboard,chair,grid,glassWall,forest,horizontalCylinder,cabinet}=k;
 const {tri,quad,connect,rnd,shrub,lampPool,signage}=api;
 mat(9,()=>{
   const H=4.388;
   const line=[[-9.91,6],[-8.846,-3.78],[-6.082,-9.873],[-3.468,-15.534],[-.951,-20]];
   const stripe=grid(-10,8.305,-20,6,H,0xa79e96,2.423,line);
   box(8.305,-7,.179,26,.002,H,0x6e6661);
   box(3.685,-20,9.315,.194,.002,H,0x675c55);
   // The exterior follows a continuous glazed arc, with a second, low
   // guardrail at the workbench edge and the chapel visible across campus.
   for(let i=1;i<line.length;i++){
     const A=line[i-1],B=line[i];
     glassWall(A,B,.002,H,Math.ceil(hypot(A[0]-B[0],A[1]-B[1])/1.351),0x302f36);
     beam([...A,H-.176],B,.166,.176,0x51493e,7)
   }
   pad(-31,-16,57,64,-.149,0x758751);
   pad(-18,-19.72,19,3.581,-.112,0xc9b89c,.217);
   forest(-27,-10,16,1.941,-1.214,true);
   forest(-16.03,9.646,11,1.884,-1.422,true);
   pad(-22,7,26,28,-.126,0x8a8957);
   for(let j=0;j<8;j++)api.tree(-17.611+rnd()*3.892,6.212-j*1.803,.523+rnd()*.42);
   forest(-7,-30,18,1.689,2.221);
   // PA27 looks across low planting to the two sweeps of blade piers
   // seen from outside in PA14. Both banks sit on one glazed drum.
   const ax=-22.238,ay=-40.61;
   const chapel=local(ax,ay,-.509);
   round(ax,ay,4.93,-.15,2.72,0x465065,13,52);
   round(ax,ay,5.48,2.57,.307,0xd5c8b5,9,58);
   for(const side of [-1,1])for(let i=0;i<=18;i++){
     const t=i/18,u=side*(.24+(side<0?4.16:4.72)*t);
     const v=.33+1.43*sin(pi*t)+.317*side*t;
     const h=1.04+(side<0?7.28:7.04)*(1-t)**1.81;
     const section=f=>{
       const w=.191-.081*f,d=.504-.299*f;
       return [[-.5,-.47],[.5,-.47],[.45,.59],[0,.86],[-.45,.59]]
         .map(([x,y])=>chapel(u+w*x,v+d*y,2.861+h*f));
     };
     const bottom=section(0),top=section(1);
     mat(7,()=>{
       connect(bottom,top,side<0?0x4c505e:0x736572);
       for(let k=1;k<top.length-1;k++)tri(top[0],top[k],top[k+1],ivory);
     });
     tube(bottom[4],top[4],.016,0xffcb80,18,4);
   }
   // The single-storey glass bridge appears at the left edge of PA27.
   const wx=-28.08,wy=-31.7;
   ring(wx,wy,7.55,.22,2.49,1.82,0x53677b,13,-2.056,.49);
   for(const z of [2.27,4.31]){
     ring(wx,wy,7.59,.69,z,.24,ivory,7,-2.056,.49);
     ring(wx,wy,7.94,.02,z+.175,.044,0xffc878,18,-2.056,.49);
   }
   for(let i=0;i<=24;i++){
     const [x,y]=polar(wx,wy,7.69,-2.056+2.546*i/24,0);
     round(x,y,.042,2.48,1.88,0xb5a48b,7,5);
     if(i%4===0)round(x,y,.108,-.15,2.44,ivory,9,8);
   }
   for(let i=0;i<12;i++)api.tree(-18+rnd()*5,-18.548-i*1.192,.184+.075*rnd());
   // Ceiling slats, curved built-in edge lighting and suspended annular lamps.
   for(let u=-9.88;u<8.305;u+=.316)stripe(u,.011,H-.006,0xad9990);
   ring(-1.94,-4.706,10.083,.958,H-.258,.256,0xe6d3bd,7,-1.831,.475);
   ring(-1.94,-4.706,9.942,.099,H-.27,.093,white,11,-1.829,.473);
   ring(-1.94,-4.706,9.51,.053,H-.099,.095,iron,7,-1.831,.475);
   for(let [x,y,r,z] of [[.839,-7.183,1.559,3.554],[.314,-16.82,1.069,3.784],[-2.648,2.101,1.723,3.616]]){
     ring(x,y,r,.097,z,.128,0x9a8371,7);
     ring(x,y,r,.076,z-.008,.026,white,11);
     ring(x,y,r-.048,.014,z+.007,.026,0xffca68,11);
     for(let i=0;i<6;i++){
       const [U,V]=polar(x,y,r,i*tau/6,0);
       tube([U,V,z+.11],[U,V,H],.006,0x827468,7,4)
     }
     lampPool(x,y,r*1.44,.676)
   }
   // Insulated thermal chamber with removable door frame and glowing test bed.
   const ya=-.557,cp=local(-3.094,-13.679,ya);
   const panel=(u,v,w,d,z,h,c,m=7)=>{const [X,Y]=cp(u,v);box(X,Y,w,d,z,h,c,ya,m)};
   panel(0,-.613,4.485,2.43,.152,3.062,0xaaa8a6);
   panel(0,-.529,4.6,2.529,.094,.146,0x292932);
   panel(0,-.52,4.62,2.562,.161,.018,amber,11);
   panel(.257,.662,2.137,.551,.571,2.145,0x875a35);
   panel(.257,.958,1.778,.079,.801,1.693,0xfdb461,18);
   for(let s of [-1,1]){
     panel(.26+s*1.561,1.137,1.146,1.098,.239,2.976,0xc1bab0);
     panel(.258,1.173,2.12,1.117,1.656+s*1.214-.303,.639,0xbbb3a9);
     panel(.26+s*.871,1.318,.056,.633,.897,1.562,0xffd693,11);
     panel(.257,1.324,1.74,.65,1.65+s*.75,.029,white,11)
   }
   for(let s of [-1,1]){
     const pt=(u,z)=>cp(u,1.788,z);
     tube(pt(.26+s*1.018,.726),pt(.26+s*1.018,2.697),.064,iron);
     tube(pt(.26+s*1.018,.726),pt(.26+s*1.018,2.697),.05,titanium);
     tube(pt(-.758,1.711+s*.984),pt(1.278,1.711+s*.984),.057,iron);
     for(let j=0;j<=8;j++){
       const z=.772+1.857*j/8;
       panel(.26+s*1.012,1.858,.054,.061,z,.048,0xcac8c7)
     }
     for(let z of [1.093,2.192])panel(.26+s*1.103,1.829,.233,.177,z,.13,nickel)
   }
   // Dual compression seals, rounded corners and a segmented threshold
   // give the chamber opening depth rather than a flat painted outline.
   for(let i of [-1,1])for(let j of [-1,1]){
     const rect=(w,r,z,v)=>Array.from({length:7},(_,n)=>{
       const a=n*pi/12;
       return cp(.26+i*(w+r*cos(a)),v,1.691+j*(z+r*sin(a)))
     });
     const outer=rect(.762,.256,.731,1.843),inner=rect(.762,.141,.731,1.851);
     for(let n=0;n<6;n++)face([outer[n],outer[n+1],inner[n+1],inner[n]],titanium,7);
     wire(inner,.023,iron,7,7);
     wire(outer,.021,nickel,7,7);
     const edge=cp(.26+i*.925,1.852,1.691+j*.886);
     for(let n=0;n<6;n++)tri(inner[n],inner[n+1],edge,nickel)
   }
   for(let i of [-1,1]){
     tube(cp(.26+i*.902,1.867,.957),cp(.26+i*.902,1.867,2.422),.023,0x353438);
     tube(cp(-.501,1.867,1.691+i*.868),cp(1.02,1.867,1.691+i*.868),.023,0x353438);
     const path=[cp(.26+i*1.116,1.819,.75),cp(.26+i*1.188,1.884,.75),cp(.26+i*1.188,1.884,2.63),cp(.26+i*1.116,1.819,2.677)];
     wire(path,.022,iron);
     for(let z of [.769,1.184,1.698,2.173,2.596]){
       panel(.26+i*1.193,1.89,.081,.047,z,.041,0xc3c8ce)
     }
   }
   const [ax1,ay1]=cp(.264,1.407);
   photovoltaics(k,ax1,ay1,1.613,.947,.834,ya,.981);
   panel(.258,1.343,.233,.288,.972,.498,iron);
   for(let i=0;i<5;i++)panel(-.411+i*.339,1.623,.293,.103,.939,.044,titanium);
   const [tx1,ty1]=cp(.264,1.748);
   signage('THERMAL TEST CHAMBER',tx1,ty1,2.901,1.172,.064,ya,0x394350);
   for(let j=0;j<4;j++){
     const h=1.731+j*.213;
     panel(1.833,1.722,.344,.046,h,.115,0x504f55);
     panel(1.83,1.751,.214,.022,h+.017,.076,j%2?0x4eaeca:0x63564f,18);
     panel(2.067,1.728,.034,.044,h+.022,.051,j%2?amber:teal,18)
   }
   panel(-1.681,1.924,1.104,.731,.196,2.201,0xb1aaa1);
   const [ax2,ay2]=cp(-1.703,2.325);
   screen(ax2,ay2,1.735,.521,.332,ya,[512,429,542,452]);
   for(let i=0;i<3;i++)panel(-1.943+.209*i,2.316,.075,.036,1.17,.076,[0xff4b37,teal,amber][i],18);
   for(let i=0;i<12;i++)panel(-1.693,2.294,.593,.02,.443+i*.036,.011,0x555458);
   for(let i of [-1,1]){
     const [X,Y]=cp(i*1.461,.412);
     round(X,Y,.168,3.062,.596,nickel,7,18);
     const elbow=Array.from({length:9},(_,j)=>cp(i*(1.461-.346*(1-cos(j*pi/16))),.412,3.618+.346*sin(j*pi/16)));
     wire(elbow,.166,titanium,7,14);
     horizontalCylinder(cp(i*1.128,.412,3.959),cp(0,.412,3.959),.168,titanium,7,20);
     for(let j=0;j<3;j++){
       const u=(.278+.377*j)*i;
       horizontalCylinder(cp(u-.018,.412,3.959),cp(u+.018,.412,3.959),.188,iron,7,14)
     }
     round(X,Y,.189,3.321,.048,iron,7,12);
     round(X,Y,.181,3.364,.023,titanium,7,12)
   }
   const [ux,uy]=cp(0,.412);
   round(ux,uy,.258,3.208,H-3.214,nickel,7,24);
   for(let z of [3.213,3.609,4.091,4.292])round(ux,uy,.286,z,.044,iron,7,20);
   panel(0,.412,.828,.781,H-.055,.051,carbon);
   for(let j=0;j<9;j++)panel(-1.992+j*.51,.794,.024,.024,3.192,.295,yellow);
   panel(.04,.794,4.127,.032,3.468,.026,yellow);
   for(let j=0;j<4;j++)cabinet(-.631+j*.592,-14.641,.611,2.788,-.151,0xdfd6c3,7);
   // Movable PV carrier inside a black and yellow floor boundary.
   const x=.272,y=-8.893,a=.092,p=local(x,y,a);
   for(let i of [-1,1]){
     for(let j=0;j<26;j++){
       const [X,Y]=p((j-12.5)*.132,i*1.315);
       pad(X,Y,.132,.068,.007,j%2?yellow:ink,a)
     }
     for(let j=0;j<20;j++){
       const [X,Y]=p(i*1.682,(j-9.5)*.1281);
       pad(X,Y,.068,.1281,.007,j%2?ink:yellow,a)
     }
     for(let j of [-1,1]){
       const [X,Y]=p(i*.756,j*.485);
       horizontalCylinder([X-.041,Y,.078],[X+.041,Y,.078],.077,ink,9,10);
       horizontalCylinder([X-.052,Y,.078],[X+.052,Y,.078],.042,yellow,7,8);
       box(X,Y,.071,.079,.107,.092,nickel,a,7)
     }
   }
   box(x,y,1.711,1.111,.171,.073,nickel,a,7);
   box(x,y,1.614,1.011,.244,.044,iron,a,7);
   pool(x,y,1.269,.88,.63,a);
   round(x,y,.211,.287,.109,carbon,7);
   round(x,y,.096,.396,.893,0xb1ac9e,7);
   for(let i of [-1,1]){
     tube(p(0,0,.575),p(i*.482,-.103,1.289),.043,iron);
     tube(p(i*.681,.46,.417),p(i*.681,-.46,.417),.019,yellow);
     for(let j of [-1,1]){
       const [X,Y]=p(i*.653,j*.421);
       box(X,Y,.187,.147,.283,.154,titanium,a,7);
       box(X,Y,.123,.109,.437,.023,ink,a);
       round(X,Y,.019,.459,.014,amber,18,7)
     }
   }
   photovoltaics(k,x,y,1.479,1.374,1.422,-.526,.589);
   for(let i=0;i<3;i++){
     const xo=(i-1)*.079;
     const path=[p(.263+xo,.029,1.211),p(.232+xo,.096,.81),p(.34+xo,.127,.448),p(.398+xo,.29,.314),p(.672,.382,.389+xo*.29)];
     wire(path,.013,[yellow,ink,0xd25a39][i],9,5)
   }
   for(let i of [-1,1]){
     const [X,Y]=p(i*.591,.517);
     box(X,Y,.192,.081,.347,.089,0x9c9b99,a,7);
     for(let n=0;n<3;n++){
       const [u,v]=p(i*.591+(n-1)*.039,.571);
       box(u,v,.017,.021,.379,.026,n===1?teal:yellow,a,18)
     }
   }
   // Bench aisle, full-height instrumentation racks and copper jumpers.
   const rx=8.006;
   for(let i=0;i<9;i++){
     const Y=4.922-i*2.639;
     box(rx,Y,.114,2.713,.002,H,0x38343a,0,7);
     for(let c of [-1,1])box(rx-.324,Y+c*1.318,.671,.052,0,H,0x625959,0,7);
     for(let j=0;j<5;j++){
       const zz=.664+j*.753;
       box(rx-.368,Y,.721,2.61,zz,.041,titanium,0,7);
       box(rx-.714,Y,.064,2.623,zz-.024,.019,0xffc279,0,11);
       for(let n=0;n<3;n++){
         const y=Y+(n-1)*.832,bh=.278+rnd()*.247;
         box(rx-.378,y,.527,.729,zz+.042,bh,[nickel,titanium,0x84818a][(i+j+n)%3],0,7);
         box(rx-.657,y,.038,.369,zz+.026+bh*.5,.064,carbon,0);
         box(rx-.682,y-.28,.019,.05,zz+bh*.69,.046,yellow,0,18);
         if(j%2)wire([[rx-.329,y-.158,zz+bh+.044],[rx-.35,y-.133,zz+bh+.155],[rx-.355,y+.132,zz+bh+.149],[rx-.34,y+.163,zz+bh+.043]],.023,n%2?yellow:0xc9492e,9,4)
       }
     }
   }
   for(let i=0;i<2;i++){
     const X=4.432+i*.911,Y=-10.351+i*.064;
     cabinet(X,Y,.891,2.812,.063,i===0?titanium:0x535760,6);
     for(let n=0;n<3;n++){
       const zz=.466+n*.736;
       if(n===1||i===1)screen(X-.091,Y+.416,zz-.11,.337,.197,.063,i?[1132,337,1198,373]:[1335,423,1371,455]);
       for(let j=0;j<4;j++){
         box(X+.173+j*.047,Y+.426,.016,.014,zz+.112,.015,[teal,amber,yellow,0xf03837][j],.063,18)
       }
       wire([[X-.154,Y+.434,zz],[X-.19,Y+.561,zz+.197],[X+.073,Y+.591,zz+.291],[X+.113,Y+.465,zz+.387]],.012,n===0?0xe34c2c:n===1?yellow:teal,9,5)
     }
   }
   for(let i=0;i<3;i++){
     const Y=-12.4-i*2.29;
     desk(5.971,Y,2.14,.877,pi/2,.89,true,nickel,iron,true);
     screen(5.94,Y,1.213,.518,.314,pi/2,[1133,393,1198,419],.143)
   }
   // Rear visualization wall. Image crops are bounded by the physical
   // bezels, so the plots continue to read correctly on approach.
   screen(4.467,-19.741,2.719,4.929,2.014,0,[[961,336],[1207,329],[1207,429],[961,431]]);
   desk(4.349,-18.774,5.731,.912,0,.809,true,ivory,0xc9c4be,true);
   for(let j=0;j<4;j++){
     const X=2.816+j*1.055;
     screen(X,-18.939,1.186,.971,.474,0,j%2?[1088,444,1124,466]:[1129,334,1201,375],.125);
     keyboard(X,-18.476,.811,0);
     if(j===1||j===2)chair(X,-18.017);
   }
   // Left foreground desk with two individually framed display images.
   const da=-.543,dp=desk(-1.127,-2.581,2.376,.881,da,.798,true,0xc3b8af,0x716c6b);
   const graphics=[
     [[96,600],[302,572],[302,729],[103,780]],
     [[319,572],[456,559],[455,693],[319,713]]
   ];
   for(let i=0;i<2;i++){
     const [X,Y]=dp((i-.5)*.559,-.104);
     screen(X,Y,1.075,.528,.389,da,graphics[i],.064)
   }
   const [kx,ky]=dp(.107,.208);
   keyboard(kx,ky,.802,da,.434,true);
   const [qx,qy]=dp(-.37,.227);
   round(qx,qy,.044,.804,.119,0xe3ddd2,7,12);
   round(qx,qy,.038,.925,.002,0x291608,9,12);
   signage('USSA',qx,qy+.045,.871,.064,.019,0,navy);
   const [bx,by]=dp(-.623,.285);
   box(bx,by,.293,.192,.799,.016,carbon,da+.105);
   box(bx,by,.282,.18,.816,.009,ivory,da+.105);
   const [cupX,cupY]=dp(-.9,.179);
   round(cupX,cupY,.043,.801,.093,iron,7,11);
   round(cupX,cupY,.036,.895,.004,ink,9,11);
   for(let j=0;j<5;j++){
     const t=j*tau/5;
     tube([cupX+.016*cos(t),cupY+.016*sin(t),.877],[cupX+.047*cos(t),cupY+.047*sin(t),.988+rnd()*.043],.0045,j%2?0xf1a943:ink,7,5)
   }
   wire([dp(-.348,.263,.899),dp(-.333,.28,.912),dp(-.313,.278,.898),dp(-.313,.278,.851),dp(-.331,.279,.846),dp(-.349,.267,.85)],.007,0xddd8d3);
   const [ux2,uy2]=dp(.724,-.191);
   box(ux2,uy2,.352,.28,.801,.06,0x929ba2,da,7);
   for(let j=0;j<4;j++){
     const [X,Y]=dp(.617+j*.071,-.051);
     box(X,Y,.024,.011,.824,.014,j%2?amber:teal,da,18)
   }
   for(let j=0;j<6;j++){
     const [u,v]=dp(-.657,.237+.017*j);
     box(u,v,.122,.003,.8255,.002,0xb5abab,da+.105)
   }
   const [sx,sy]=dp(.089,.847);
   chair(sx,sy,da);
   const [mx,my]=dp(-.121,-.593);
   box(mx,my,2.21,.036,0,1.23,0xc1d1de,da,17);
   box(mx,my,2.236,.047,1.231,.023,nickel,da,7);
   for(let i of [-1,0,1]){
     const [X,Y]=dp(-.121+i*1.092,-.593);
     round(X,Y,.016,.002,1.241,nickel,7,9);
     round(X,Y,.035,.002,.062,iron,7,9)
   }
   for(let i of [-1,1]){
     const [X,Y]=dp(-.397+i*.194,-.258);
     round(X,Y,.006,.798,.565,iron,7,7)
   }
   const [fx,fy]=dp(-.397,-.258);
   box(fx,fy,.489,.036,1.341,.037,nickel,da,7);
   box(fx,fy,.476,.041,1.328,.02,amber,da,11);
   // Electronics bench on the right. Front equipment includes individually
   // modeled cells, a clear test cabinet, status indicators and controls.
   const ra=1.573;
   const bench=desk(1.951,-2.628,4.577,.937,ra,.833,true,titanium,iron,true);
   const [lx,ly]=bench(-.437,-.177);
   screen(lx,ly,1.147,.425,.319,1.014,[[1400,542],[1467,549],[1448,612],[1384,601]],.139);
   const [vx,vy]=bench(.041,.769);
   chair(vx,vy,1.48);
   const [ax3,ay3]=bench(.085,-.021);
   box(ax3,ay3,.511,.409,.835,.425,0xc2cfd2,ra,17);
   box(ax3,ay3,.542,.434,1.257,.024,nickel,ra,7);
   box(ax3,ay3,.502,.409,1.248,.017,amber,ra,11);
   for(let i of [-1,1])for(let j of [-1,1]){
     const [X,Y]=bench(.085+.256*i,-.021+j*.2);
     round(X,Y,.01,.832,.446,titanium,7,6)
   }
   for(let i=0;i<7;i++)for(let j=0;j<4;j++){
     const [X,Y]=bench(-.121+.064*i,-.118+.064*j);
     if(!j)wire([bench(-.121+.064*i,-.132,1.131),bench(-.122+.064*i,-.18,1.164),bench(-.123+.064*i,-.211,1.176),bench(-.132+.064*i,-.238,.943)],.0056,i%2?0xdb6039:yellow,7,4);
     round(X,Y,.027,.839,.039,0xff651f,18,8);
     round(X,Y,.026,.879,.211,i%2?0x6f5256:0x493338,7,8);
     round(X,Y,.026,1.091,.019,0xff7a35,18,8);
     round(X,Y,.017,1.112,.013,ink,7,8);
     const [u,v]=bench(.491+i*.073,.101+j*.071);
     box(u,v,.064,.066,.837,.193,nickel,ra,7);
     box(u,v,.053,.049,1.032,.008,carbon,ra);
     round(u,v,.011,1.041,.008,yellow,18,6)
   }
   for(let i=0;i<2;i++){
     const xx=-6.569+i*2.759,yy=.832;
     desk(xx,yy,2.312,.795,0,.857,false,ivory,nickel,true);
     const p=local(xx,yy,0);
     round(xx,yy,.13,.86,.045,nickel);
     round(xx,yy,.042,.898,.521,nickel);
     photovoltaics(k,xx,yy,1.512,1.124,.761,0,.517);
     box(xx,yy,.911,.832,2.06,.061,iron,0,7);
     box(xx,yy,.803,.715,2.034,.031,white,0,11);
     for(let s of [-1,1])tube(p(s*.394,0,2.109),p(s*.394,0,H),.009,iron);
     chair(xx,yy+.784,0,carbon,false)
   }
   const [tx,ty]=bench(-.469,.153);
   box(tx,ty,.222,.154,.839,.012,0x296354,ra);
   for(let j=0;j<19;j++){
     const [u,v]=bench(-.567+rnd()*.172,.097+rnd()*.104);
     box(u,v,.022,.013,.851,.01+rnd()*.017,j%4?ink:yellow,ra)
   }
   const q=bench(-.509,.304);
   keyboard(q[0],q[1],.834,ra,.316);
   for(let i=0;i<5;i++){
     const x=-6.6+i*3.11;
     cabinet(x,5.357,.945,2.31,pi,nickel,5);
     k.door(x+1.429,5.755,pi,1.32);
     k.suspended(x,4.554,2.978,H,1.624)
   }
 })
}

export const rooms=[
 {site:'pittsburgh',photo:19,title:'Drone range and flight laboratory',eye:[0,0,1.68],target:[0,-10,1.68],fov:77.5,shift:-.102,fill:1,bounds:[-16.76,-26.74,12.72,5.76],floor:0,ceiling:5.67,build:flightRange},
 {site:'pittsburgh',photo:20,title:'Aeronautics research laboratory',eye:[0,0,1.58],target:[0,-10,1.58],fov:75,shift:.08,fill:1,bounds:[-14.75,-35.75,21.75,7.75],floor:0,ceiling:7.56,build:aeronautics},
 {site:'pittsburgh',photo:21,title:'Space power research',eye:[0,0,1.56],target:[0,-10,1.56],fov:75,shift:-.058,fill:1,bounds:[-9.7,-19.76,8.02,5.76],floor:0,ceiling:4.09,build:spacePower}
];

