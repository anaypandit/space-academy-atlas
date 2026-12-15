// The greenhouse on spread 18 of the Penn State brochure. Coordinates are
// estimated in metres from the tangent rays and cap ellipses of the front pod.
const pi=Math.PI,tau=2*pi,{sin,cos,atan2,hypot}=Math;
const graphite=0x292431,black=0x151525,seal=0x40313a,rim=0x796464,
 pewter=0x92818a,alloy=0xc4abb1,porcelain=0xffe8db,cream=0xfff3ea,
 amber=0xffb653,pink=0xff8cbc,mint=0x62ebcf;
const trim=[0xb29593,0xb69887,0x967875,0xab9191,0xd1aca0];
function greenhouse(api){
 const {tri,quad,connect,rect,axis,slab,flat,disk,signage,withFinish:mat,marks,rnd,azBeam,screenPanel}=api;
 const random=(a,b)=>a+(b-a)*rnd();
 const pick=colors=>colors[Math.floor(colors.length*rnd())];
 const local=(x,y,a=0)=>(u,v,z)=>axis(x,y,u,v,a,z);
 const bar=(p,q,r,c,m=7,n=6)=>mat(m,()=>azBeam(p,q,r,c,n));
 const route=(points,w,c,m=7,n=6)=>{for(let i=1;i<points.length;i++)bar(points[i-1],points[i],w,c,m,n)};
 const plate=(x,y,w,d,z,c,a=0,m=9)=>mat(m,()=>flat(x,y,w,d,c,a,z));
 const box=(x,y,w,d,z,h,c,a=0,m=7)=>mat(m,()=>{
   slab(x,y,w,d,z,h,c,a);
   if(z>.15)quad(...rect(x,y,w,d,a,z),c,.74)
 });
 const cylinder=(x,y,r,z,h,c,m=7,n=16)=>mat(m,()=>{
   disk(x,y,r,r,z,h,c,0,c,n);
   if(z>.15&&h>0)disk(x,y,r,r,z,0,c,0,c,n)
 });
 const contact=(x,y,w,d,intensity=.48,a=0)=>marks.push([x,y,w,d,intensity,a]);
 function ovoid(x,y,z,rx,ry,rz,c,m=9,a=0,n=9,l=5){
   const p=local(x,y,a);
   let prev;
   mat(m,()=>{for(let i=0;i<=l;i++){
     const t=(i/l-.5)*pi;
     const row=Array.from({length:n},(_,j)=>p(rx*cos(t)*cos(tau*j/n),ry*cos(t)*sin(tau*j/n),z+rz*sin(t)));
     if(prev)connect(prev,row,c);prev=row
   }})
 }
 // Angular profile swept clockwise around a vertical axis. Rounded shells,
 // light bands, window gaskets and shelves use independent facing strips.
 const around=(x,y)=>(angle,r,z)=>[x+sin(angle)*r,y+cos(angle)*r,z];
 function lathe(p,path,c,m=7,a=0,b=tau,n=Math.ceil((b-a)*12)){
   let prev=path.map(([r,z])=>p(a,r,z));
   mat(m,()=>{
     for(let i=1;i<=n;i++){
       const row=path.map(([r,z])=>p(a+(b-a)*i/n,r,z));
       for(let j=1;j<row.length;j++)quad(prev[j-1],prev[j],row[j],row[j-1],c);
       prev=row
     }
   })
 }
 const band=(p,r,z,h,c,m=7,a=0,b=tau,n)=>lathe(p,[[r,z],[r,z+h]],c,m,a,b,n);
 const ring=(p,r,w,z,c,m=7,a=0,b=tau,n)=>lathe(p,[[r-w*.5,z],[r+w*.5,z]],c,m,a,b,n);

 // A vertical control terminal with an inclined, chamfered housing, stand,
 // scanner slot and status lamp. Only the screen uses original artwork.
 function terminal(x,y,a,scale=1,near=false){
   const s=scale,p=local(x,y,a);
   const part=(u,v,w,d,z,h,c,m=7)=>{
     const [U,V]=p(u*s,v*s);box(U,V,w*s,d*s,z*s,h*s,c,a,m)
   };
   part(0,0,.391,.268,0,.054,seal);
   part(0,0,.344,.241,.054,.986,0xb3998b);
   part(0,.127,.265,.027,.056,.961,0xcaa69a);
   part(0,.146,.148,.025,.912,.063,graphite);
   part(0,.161,.106,.011,.927,.014,black);
   part(.054,.162,.01,.008,.962,.01,mint,18);
   for(let side of [-1,1]){
     part(side*.154,.121,.013,.012,.077,.955,amber,11);
     if(near)part(side*.156,-.121,.012,.018,.06,1,seal)
   }
   part(0,-.071,.222,.067,.997,.25,pewter);
   const tilt=.457,h=1.282;
   const q=(u,v,z)=>p(u*s,(v*cos(tilt)-z*sin(tilt))*s,(h+v*sin(tilt)+z*cos(tilt))*s);
   const poly=(w,d,v,r=.018)=>[
     q(-w+r,v,d),q(w-r,v,d),q(w,v,d-r),q(w,v,-d+r),
     q(w-r,v,-d),q(-w+r,v,-d),q(-w,v,-d+r),q(-w,v,d-r)
   ];
   const sealFace=(points,v,c,m)=>mat(m,()=>points.forEach((pt,i)=>tri(q(0,v,0),pt,points[(i+1)%points.length],c)));
   const bottom=poly(.221,.181,-.064),skirt=poly(.248,.21,-.036),top=poly(.248,.21,.017),lip=poly(.237,.201,.033);
   sealFace(bottom,-.064,rim,7);connect(bottom,skirt,alloy);connect(skirt,top,porcelain);connect(top,lip,alloy);
   sealFace(lip,.033,alloy,7);sealFace(poly(.232,.198,.035),.035,black,9);
   const crop=[[397,181],[443,182],[461,232],[414,233]].map(([u,v])=>[u/701,v/340]);
   const window=(u,z)=>q(u,.037,z);
   screenPanel('plates/pa/pa-brochure-34.png',[window(-.212,.173),window(.212,.173),window(.212,-.173),window(-.212,-.173)],crop);
   contact(x,y,.441*s,.276*s,.54,a)
 }

 // Folded leaf blades are distinct on each plant. Taller specimens grow
 // from exposed stems and the seedlings form nested whorls on their trays.
 function rosette(x,y,z,r,h,count,detail=1,colors=[0x588b23,0x7d9a20,0x9aad26,0x4f791c,0x95ad2a]){
   const offset=rnd()*tau;
   for(let i=0;i<count;i++){
     const k=i/count,t=offset+2.39996*i+random(-.19,.19);
     const p=local(x,y,t),w=r*random(.18,.42)*(1-.21*k),d=r*(1-.68*k)*random(.72,1.17),height=h*random(.76,1.16)*(.496+.57*k);
     const root=p(0,0,z),tip=p(d,w*.071,z+height*(.718+.413*k)),ridge=p(d*.55,0,z+height*.763);
     const c=pick(colors);
     for(let s of [-1,1]){
       const edge=p(d*.56,w*s,z+height*.686);
       if(detail){
         const start=p(d*.28,w*.401*s,z+height*.43),end=p(.868*d,w*.675*s,z+height*(.728+.288*k));
         quad(root,start,edge,ridge,c,s===1?1.07:.917);
         quad(ridge,edge,end,tip,c,s===1?1.147:.81);
       }else quad(root,edge,tip,ridge,c,s===1?1:.877)
     }
   }
 }
 function sapling(x,y,z,h,near=false){
   const n=near?7:4;
   let last=[x,y,z];
   for(let i=0;i<n;i++){
     const a=i*2.236+z,r=.053*h;
     const node=[x+.042*h*cos(a*.29),y+.046*h*sin(a*.29),z+h*(i+1)/n];
     bar(last,node,.007*h,0x887031,9,4);
     if(i>0){
       const tip=[node[0]+r*1.769*cos(a),node[1]+r*1.769*sin(a),node[2]+r*.85];
       bar(node,tip,.004*h,0x7a913b,9,4);
       rosette(...tip,.123*h,.121*h,near?5:3,false)
     }
     last=node
   }
   rosette(...last,.117*h,.162*h,6,near)
 }
 function jar(x,y,z,r,h,liquid=0x97724e){
   cylinder(x,y,r*.932,z+.003,h*.689,liquid,7,12);
   cylinder(x,y,r,z,h,0xe2d6bf,17,14);
   ring(around(x,y),r,.007,z+h,porcelain,7,0,tau,14);
   bar([x-r*.39,y+r*.942,z+.013],[x-r*.39,y+r*.942,z+h-.005],.0022,porcelain,7,4)
 }
 function bench(){
   const y=-5.437;
   // A swivel stool fits inside the curved bench.
   const seatX=-.756,seatY=-5.483;
   cylinder(seatX,seatY,.227,.019,.044,graphite);
   cylinder(seatX,seatY,.042,.063,.622,pewter);
   cylinder(seatX,seatY,.221,.68,.082,graphite);
   ring(around(seatX,seatY),.203,.023,.313,pewter,7,0,tau,22);
   for(let [x,Y,w,d] of [[-1.471,y,.561,.956],[-.011,y,.856,.956],[-.815,-5.017,.751,.112]]){
     box(x,Y,w,d,.779,.068,0xc9b4a2);
     box(x,Y,w+.013,d+.013,.845,.018,porcelain)
   }
   for(let side of [-1,1])box(-.691+side*.941,y,.078,.884,.023,.767,pewter);
   box(-.21,-5.422,.534,.356,.868,.052,graphite);
   box(-.21,-5.416,.509,.335,.92,.028,porcelain);
   // Optical microscope with paired eyepieces, turret, objectives and stage.
   const u=-.122,v=-5.434;
   box(u+.128,v,.092,.177,.942,.453,porcelain);
   box(u+.116,v,.074,.183,1.02,.269,trim[0]);
   box(u-.036,v,.324,.217,1.161,.022,graphite);
   box(u-.027,v,.144,.101,1.186,.008,0x799c8f,17);
   cylinder(u-.035,v,.077,.94,.037,pewter);
   cylinder(u-.035,v,.059,.977,.018,cream,10);
   cylinder(u-.008,v,.072,1.243,.071,black);
   for(let side of [-1,1]){
     bar([u+.124,v,1.103],[u+.124,v+side*.124,1.103],.047,black,7,12);
     bar([u+.124,v+side*.125,1.103],[u+.124,v+side*.153,1.103],.026,rim,7,10);
     bar([u+.002,v+side*.026,1.266],[u-.037,v+side*.041,1.197],.018,graphite);
     const end=[u-.139,v+side*.042,1.408];
     bar([u-.019,v+side*.042,1.354],end,.029,black,7,10);
     bar(end,[u-.175,v+side*.042,1.426],.037,graphite,9,10)
   }
   box(u+.021,v,.202,.147,1.297,.107,porcelain);
   cylinder(u+.048,v,.04,1.407,.146,graphite,7,10);
   cylinder(u+.048,v,.052,1.546,.03,black,7,10);
   cylinder(u+.048,v,.044,1.409,.038,pewter,7,10);
   for(let j=0;j<6;j++){
     const yy=-5.314-j*.052;
     cylinder(-.463,yy,.014,.868,.089,0x53799c,7,8);cylinder(-.463,yy,.016,.957,.017,j%2?amber:pink,7,8)
   }
   // Front counter follows the cylinder and holds transparent culture dishes.
   const p=around(-.889,-5.847);
   lathe(p,[[1.723,.722],[1.723,.813],[1.263,.813],[1.263,.79]],0xcdb9af,7,-.921,1.188,34);
   for(let [x,y,n,r] of [[-.923,-4.378,4,.119],[-.711,-4.331,1,.085],[-.516,-4.343,1,.079],[-.273,-4.366,1,.105]]){
     for(let i=0;i<n;i++){
       const z=.817+i*.034;
       jar(x,y,z,r,.036,i%2?0xc67831:0xe0af62);
       cylinder(x,y,r*.947,z+.026,.004,0xeae2cf,17,18)
     }
   }
   for(let i=0;i<5;i++){
     const x=-.394+i*.046;
     jar(x,-4.619,.817,.019,.146,.5<rnd()?0xceb79f:0xc29967);
     if(i%2===0)cylinder(x,-4.619,.021,.968,.013,cream,7,8)
   }
   for(let i=0;i<3;i++){
     const x=-1.19-.109*i;
     jar(x,-4.492,.814,.064,.264);
     sapling(x,-4.492,.875,.479+rnd()*.145,true)
   }
   for(let i=0;i<5;i++)jar(.163+.037*i,-4.803,.82,.019,.189,0x95663b)
 }
 function rack(x,y,a,w,tiers,near){
   const p=local(x,y,a);
   const part=(u,v,w,d,z,h,c,m=7)=>{const [X,Y]=p(u,v);box(X,Y,w,d,z,h,c,a,m)};
   const sides=[-1,1];
   for(let s of sides){
     part(s*(w/2-.05),0,.042,.307,.064,.754,pewter);
     part(s*(w/2-.05),0,.082,.416,.064,.034,seal)
   }
   for(let s of sides)for(let j of sides){
     const [X,Y]=p(s*(w/2-.029),j*.198);
     cylinder(X,Y,.013,.809,1.577,alloy,7,6);
     if(near){
       cylinder(X,Y,.024,.846,.027,seal,7,6);
       cylinder(X,Y,.019,2.346,.028,seal,7,6)
     }
   }
   for(let i=0;i<tiers;i++){
     const zz=.813+i*.428,n=Math.ceil(w/(near?.137:.263));
     part(0,0,w,.428,zz,.054,alloy);part(0,.208,w,.031,zz+.009,.069,0xcfb6b0);
     if(near)part(0,.226,w,.015,zz+.011,.014,porcelain);
     if(i)part(0,-.011,w-.099,.263,zz-.015,.017,pink,18);
     for(let j=0;j<n;j++){
       const u=((j+.5)/n-.5)*w;
       if(near){
         part(u,.047,w/n-.018,.201,zz+.05,.063,graphite,9);
         part(u,.228,.024,.007,zz+.034,.023,j%3?rim:amber);
         if(j%3===0)part(u,.234,.014,.007,zz+.04,.007,mint,18)
       }
       const [X,Y]=p(u,.061+rnd()*.059);
       rosette(X,Y,zz+(near?.114:.057),near?.146:.181,random(.145,.209)+.044*i,near?9:5,near);
       if(near&&i===1&&j%2){
         for(let n=0;n<4;n++){
           const [A,B]=p(u+.083*rnd(),.139+.049*rnd());
           ovoid(A,B,zz+.224+.056*rnd(),.02,.019,.02,0xcf4933,9,0,5,3)
         }
       }
     }
   }
   part(0,0,w+.048,.431,2.303,.049,alloy);
   for(let j=-1;j<=1;j++)part(0,.114*j,w,.073,2.284,.019,j?pink:cream,j?18:10);
   if(near)for(let i=0;i<31;i++){
     const u=((i+.5)/31-.5)*w;
     part(u,.167,.028,.069,2.273,.012,i%3===0?cream:pink,18)
   }
 }

 function pod(x,y,r,near=false,rotation=0){
   const p=around(x,y),a=rotation,b=rotation+tau,n=near?76:18;
   const bright=near?porcelain:0xe8c3a4;
   const shell=(path,color,m=7)=>lathe(p,path,color,m,a,b,n);
   const strip=(R,z,h,c,m=7)=>band(p,R,z,h,c,m,a,b,n);
   const wall=(path,c,m=7)=>{
     if(!near)return shell(path,c,m);
     // The main pod has a walk-through service opening at its back. The
     // threshold and the air return remain continuous below and above.
     lathe(p,path,c,m,angle(193),angle(509),70)
   };
   const siding=(r,z,h,c,m=7)=>wall([[r,z],[r,z+h]],c,m);
   const disc=(R,w,z,c,m=7)=>ring(p,R,w,z,c,m,a,b,n);
   const angle=degrees=>degrees*pi/180+rotation;
   const post=(t,radius,w,d,z,h,c,m=7)=>{
     const [X,Y]=p(t,radius,z);
     box(X,Y,w,d,z,h,c,-t,m)
   };
   contact(x,y,r*1.31,r*1.31,.61);
   cylinder(x,y,r-.104,.008,.056,seal,7,n);
   strip(r-.081,.042,.051,amber,11);
   wall([[r-.058,.083],[r,.134],[r,.667],[r-.019,.701],[r-.081,.719],[r-.151,.719],[r-.151,.102]],0xb59787);
   siding(r+.002,.645,.006,rim);
   siding(r-.04,.701,.018,seal);
   wall([[r-.14,.723],[r-.038,.723]],bright);
   siding(r-.058,.716,.035,0x6c5961);
   // Curved full-height panels sit inside metal studs and rubber gaskets.
   siding(r-.062,.75,1.674,0xc5afa5,17);
   strip(r-.052,2.406,.054,rim);
   shell([[r-.112,2.427],[r,2.437],[r+.007,2.476],[r-.016,2.529],[r-.103,2.617],[r-.244,2.697],[r-.47,2.776],[r-.618,2.797]],0xb3968b);
   shell([[r-.115,2.428],[r-.38,2.479],[r-.785,2.513],[0,2.513]],0xceada2);
   cylinder(x,y,r-.584,2.777,.029,seal,7,n);
   strip(r-.463,2.774,.016,pewter);
   strip(r+.004,2.445,.014,graphite);
   // Segmented clerestory above the growth lamps. Narrow ribs separate
   // the dark glazed panels, which sit proud of the convex metal roof.
   const panes=near?12:9;
   for(let j=0;j<panes;j++){
     const t=rotation+tau*j/panes;
     lathe(p,[[r-.074,2.624],[r-.208,2.725],[r-.389,2.811]],0x3f3a4a,13,t+.047,t+tau/panes-.047,near?5:3);
     bar(p(t,r-.065,2.619),p(t,r-.411,2.831),.022,alloy,7,4)
   }
   strip(r-.418,2.782,.054,alloy);
   disc(r-.523,.217,2.807,rim);
   strip(r-.411,2.824,.016,amber,11);
   if(near){
     // Segmented base, inspection fasteners, status lamps and vents.
     for(let j=0;j<16;j++){
       const t=angle(-15+j*22.5);
       if(t>angle(148)&&t<angle(195))continue;
       post(t,r+.002,.007,.008,.115,.542,rim);
       post(t+.006,r+.002,.005,.009,.134,.533,alloy);
       for(let z of [.184,.608])post(t+.018,r+.003,.009,.011,z,.009,graphite);
       if(j%3===1)post(t-.478,r+.006,.014,.012,.135,.502,amber,11);
       route([[r+.009,2.469],[r-.018,2.527],[r-.106,2.619],[r-.249,2.698],[r-.472,2.781]].map(([R,z])=>p(t,R,z)),.0043,rim,7,4)
     }
     for(let side of [-1,1])for(let i=0;i<11;i++){
       band(p,r+.002,.329+.022*i,.009,rim,7,angle(side*42-4),angle(side*42+4),3)
     }
     for(let t of [3,63,123,243,303]){
       band(p,r+.018,.66,.028,amber,11,angle(t-16),angle(t+16),12);
       band(p,r+.024,2.502,.023,amber,11,angle(t-9),angle(t+9),9)
     }
     post(angle(-14),r+.005,.206,.009,.58,.035,rim);
     for(let j=0;j<5;j++)post(angle(-16+j*.85),r+.017,.018,.004,.598,.009,j%2?mint:cream,18)
   }else strip(r+.01,.684,.016,amber,11);
   const studs=near?[-71,-52,-43,-25.7,-21.4,33,53,68,89,120,149,193,221,257]:[-27,29,77,121,181,245,301];
   for(let t of studs){
     const A=angle(t);
     const wide=near?t===-25.7||t===53||t===120||t===221:t===-27||t===77||t===181;
     const thickness=wide?(near?.184:.132):.043;
     post(A,r-.053,thickness,.096,.73,1.714,wide?alloy:rim);
     post(A,r+.001,wide?.039:.011,.014,.769,1.617,wide?pewter:bright);
     if(wide)post(A,r+.013,.019,.012,.994,1.212,amber,11);
     if(near){
       for(let side of [-1,1])post(A+side*thickness*.536/r,r-.021,.012,.027,.733,1.69,graphite);
       if(wide)for(let sign of [-1,1]){
         const z=sign>0?2.432:.731;
         for(let s of [-1,1]){
           const curve=Array.from({length:9},(_,i)=>{
             const tt=pi*i/16;
             return p(A+s*(.084+.175*(1-cos(tt)))/r,r-.012,z-sign*.178*(1-sin(tt)))
           });
           route(curve,.023,alloy,7,6)
         }
       }
     }
   }
   if(near){
     // Rounded rectangular rain seal, following the curvature of the glass.
     for(let [left,right] of [[-70,-52],[-50,-43],[-42,-29],[-21.5,32.85],[33.4,50],[56.25,67.5]]){
       const radius=Math.min(.15,(right-left)*pi/180*r*.28);
       for(let sign of [-1,1]){
         const z=sign>0?2.413:.754;
         const stop=[];
         for(let side of [-1,1]){
           const A=angle(side<0?left:right),u=A-side*radius/r;
           stop.push(u);
           const arc=Array.from({length:7},(_,i)=>p(u+side*radius/r*cos(i*pi/12),r-.022,z-sign*radius*(1-sin(i*pi/12))));
           route(arc,.012,seal,7,6);
           if(sign===1)bar(arc[0],p(A,r-.022,.754+radius),.012,seal)
         }
         band(p,r-.022,z-.007,.014,seal,7,stop[0],stop[1],12)
       }
     }
     // Interlocking grille, annular pink light and center fan.
     const cx=-.658,cy=-5.231,cp=around(cx,cy);
     cylinder(cx,cy,.695,2.452,.067,pewter,7,44);
     lathe(cp,[[.695,2.512],[.7,2.466],[.659,2.426],[.586,2.414],[.579,2.471]],alloy,7,0,tau,48);
     lathe(cp,[[.612,2.434],[.604,2.401],[.477,2.401],[.477,2.43]],pink,18,0,tau,44);
     ring(cp,.553,.07,2.396,cream,10,0,tau,44);
     cylinder(cx,cy,.433,2.407,.05,rim,7,32);
     cylinder(cx,cy,.388,2.387,.064,graphite,7,28);
     for(let j=0;j<22;j++)bar(cp(j*tau/22,.097,2.371),cp(j*tau/22+.082,.393,2.381),.0064,alloy,7,4);
     cylinder(cx,cy,.096,2.355,.046,pewter,7,16);
     for(let i=0;i<3;i++)ring(cp,.172+i*.086,.009,2.374,pewter,7,0,tau,30);
     rack(-1.605,-5.807,-.167,1.144,3,true);
     rack(-1.689,-6.842,-.438,1.001,3,false);
     rack(.377,-6.155,-.755,.733,3,true);
     box(.379,-5.627,.886,.318,.684,.045,alloy,1.067);
     box(.379,-5.627,.073,.297,.067,.626,pewter,1.067);
     for(let n=0;n<4;n++){
       const u=.25+.086*n,v=-5.861+.156*n;
       cylinder(u,v,.079,.729,.191,trim[n],7,12);
       sapling(u,v,.884,.623+rnd()*.536,true)
     }
     for(let t of [149,193]){
       post(angle(t),r-.084,.068,.189,.08,2.349,alloy);
       post(angle(t),r-.193,.027,.012,.173,2.17,amber,11);
       post(angle(t),r+.026,.036,.027,.673,1.011,pewter)
     }
     band(p,r-.064,2.206,.233,alloy,7,angle(149),angle(193),12);
     band(p,r-.045,2.211,.023,amber,11,angle(149),angle(193),12);
     for(let j=0;j<6;j++){
       const t=angle(123+4.06*j),[u,v]=p(t,r-.165,0);
       cylinder(u,v,j%2?.023:.018,.845,1.531,j%2?alloy:pewter,7,7);
       for(let i=0;i<4;i++)cylinder(u,v,.029,.897+i*.436,.029,seal,7,7)
     }
     bench();
     terminal(.463,-3.527,-.723)
   }else{
     disc(.497,.131,2.373,pink,18);
     strip(.536,2.36,.059,pink,18);
     cylinder(x,y,.346,2.376,.144,seal,7,16);
     const q=local(x,y,-rotation);
     for(let sign of [-1,1]){
       const u=sign*.5*r,[X,Y]=q(u,-.236);
       rack(X,Y,-rotation+sign*.427,r*.722,3,false)
     }
     const [X,Y]=p(angle(7),r+.331,0);
     terminal(X,Y,-rotation-.407,.998)
   }
 }

 // The raised loop and radial spurs keep each satellite chamber accessible.
 const pathTint=0xc99d80;
 function path(x,y,X,Y,w){
   const a=atan2(Y-y,X-x),d=hypot(X-x,Y-y),u=(x+X)/2,v=(y+Y)/2;
   const p=local(u,v,a);
   box(u,v,d,w,-.098,.092,pathTint,a,9);
   for(let j of [-1,1]){
     const [U,V]=p(0,j*w*.499);
     box(U,V,d,.036,-.089,.086,0xb28164,a,7);
     for(let i=0;(i+.5)*3<d-.245;i++){
       const [tx,ty]=p((i+.5)*3-d*.5,j*(w*.5-.1));
       plate(tx,ty,.489,.027,.001,amber,a,11)
     }
   }
 }
 function island(x,y,r){
   cylinder(x,y,r,-.119,.119,pathTint,9,36);
   ring(around(x,y),r-.027,.048,.002,alloy,7,0,tau,36);
   for(let j=0;j<10;j++){
     const a=j*pi/5;
     ring(around(x,y),r-.117,.018,.004,j%2?rim:amber,j%2?7:11,a,a+.391,6)
   }
 }
 function lamp(x,y,s=1){
   cylinder(x,y,.071*s,-.12,.088*s,graphite,7,8);
   cylinder(x,y,.044*s,-.069,.487*s,seal,7,8);
   cylinder(x,y,.073*s,.279*s,.119*s,graphite,7,10);
   cylinder(x,y,.056*s,.396*s,.154*s,cream,11,10);
   cylinder(x,y,.064*s,.551*s,.033*s,seal,7,10)
 }
 function stone(x,y,r,h,n=6){
   const p=around(x,y),jitter=rnd()*tau;
   const row=(z,k,offset)=>Array.from({length:n},(_,j)=>p(j*tau/n+jitter+offset,r*k*random(.85,1.15),-.092+h*random(.85,1.067)*z));
   const a=row(-.27,.829,.031),b=row(.244,.982,.148),c=row(.826,.599,.241);
   const top=[x+.122*r,y-.126*r,h-.092],color=pick([0x8e4c31,0x8d4332,0x9f5a3d,0xbf7b54,0xbb805c,0x8a5345,0x9b5741]);
   mat(6,()=>{
     for(let i=0;i<n;i++){
       const j=(i+1)%n;
       quad(a[i],b[i],b[j],a[j],color,random(.63,.894));
       quad(b[i],c[i],c[j],b[j],color,random(.716,1.08));
       tri(c[i],top,c[j],color,random(.91,1.31))
     }
   })
 }
 function grasses(x,y,r,h,n=32){
   const colors=[0x748328,0x9e8c34,0xc18733,0x5b6427,0xd9ad58,0x97913a,0x78701c];
   for(let j=0;j<n;j++){
     const t=rnd()*tau,p=local(x,y,t),w=random(.008,.027)*h/.46;
     const d=random(.37,1.19)*r,H=random(.411,1.117)*h;
     const start=p(d*.16,-w,-.136),elbow=p(d*.488,w,H*.773-.109),end=p(d,0,H*.766-.107);
     const c=pick(colors);
     quad(start,p(d*.15,w,-.133),elbow,p(d*.488,-w*.74,H*.773-.109),c);
     tri(elbow,end,p(d*.488,-w*.74,H*.773-.109),c)
   }
 }
 function tree(x,y,z,h,detail=1){
   const p=local(x,y,rnd()*tau);
   const top=p(.013*h,.04*h,z+.716*h);
   bar([x,y,z],top,.023*h,0x583d29,9,5);
   for(let j=0;j<(detail?8:3);j++){
     const t=j*2.32+z,r=h*(.167-.09*j/(detail?8:3));
     const branch=p(r*cos(t),r*sin(t),z+h*(.621+(detail?.051:.123)*j));
     bar(p(0,0,z+.514*h),branch,h*.009,0x624434,9,3);
     ovoid(...branch,h*.127,h*.11,h*random(.104,.177),pick([0x657025,0x7c8321,0x897d23,0x455119,0xad7930]),2,0,detail?7:5,3)
   }
 }
 function conservatory(){
   // Geodesic roof. Successive triangular courses are staggered and bolted
   // together. Warm sky colors are behind the trusses and glass.
   const cx=0,cy=-9,roof=around(cx,cy),H=2.824,R=29.5;
   const angle=j=>j<4?j*.108:.432+(pi/2-.432)*(j-4)/5;
   const dome=(t,j,r=R)=>roof(t,r*cos(angle(j)),H+r*sin(angle(j))*.676);
   const sunset=[0xf6aa83,0xffc2a2,0xffd5c8,0xf4cdc3,0xeecad1,0xd2b8c8,0xc5b2cb,0xb8adce,0xb3a9cd,0xb1a5c9,0xa2a4c8,0x9ca5cd];
   const count=53;
   for(let j=0;j<9;j++){
     for(let i=0;i<count;i++){
       const a=tau*(i+j*.5)/count,b=tau*(i+1+j*.5)/count;
       const left=dome(a,j),right=dome(b,j),peak=dome(.5*(a+b),j+1);
       mat(18,()=>{
         // Set the membrane behind the structural bars, including the pole.
         const edge=(t,k)=>dome(t,k,R+.104),mid=.5*(a+b);
         tri(edge(a,j),edge(b,j),edge(mid,j+1),sunset[j],random(.876,1.11));
         tri(edge(mid,j+1),edge(mid+tau/count,j+1),edge(b,j),sunset[j+1],random(.904,1.1))
       });
       for(let [u,v] of [[left,right],[left,peak],[right,peak]])bar(u,v,.039,0xc0938e,7,3);
       if(j<3){
         const [u,v,w]=left;
         bar([u*.997,v*.997,w],[u*1.001,v*1.001,w],.117,0xa27c71,7,3)
       }
     }
   }
   band(roof,R+.104,-1,H+1,0xffc083,18,0,tau,count);
   for(let j=0;j<2;j++)band(roof,R-.074,H*j-.037,.131,alloy,7,0,tau,count);
   for(let j=0;j<count;j++){
     const a=tau*j/count;
     bar(roof(a,R,.003),dome(a,0),.086,alloy,7,5);
     if(j%2)bar(roof(a,R,0),dome(a+tau/count,0),.041,pewter,7,4)
   }
   for(let i=0;i<37;i++){
     let t=i*tau/37;
     const nearest=Math.round((t-.437)/(tau/5))*tau/5+.437;
     if(Math.abs(nearest-t)<.104)t=nearest+(t<nearest?-.107:.107);
     const [x,y]=roof(t,random(25.915,28.2),0);
     tree(x,y,-.16,random(2.11,5.29),0)
   }
   // Upper circulation gallery with a glass guard, inset lights and planters.
   const walk=(t,r,off)=>roof(t,r,4.128-1.071*sin(2*t+.82)+off);
   const segments=53;
   for(let j=0;j<segments;j++){
     const a=j*tau/segments,b=(j+1)*tau/segments;
     const strip=(r1,z1,r2,z2,c,m)=>mat(m,()=>quad(walk(a,r1,z1),walk(b,r1,z1),walk(b,r2,z2),walk(a,r2,z2),c));
     strip(15.52,-.487,18.637,-.487,0xb68366,7);
     strip(15.52,-.487,15.52,.081,0xc5927b,7);
     strip(18.637,-.487,18.637,.081,0xc29a85,7);
     strip(15.52,.081,18.637,.081,pathTint,9);
     strip(15.509,-.431,15.509,-.392,amber,11);
     strip(16.416,-.493,16.589,-.493,cream,11);
     strip(18.218,-.493,18.389,-.493,cream,11);
     for(let r of [15.582,18.589]){
       strip(r,.118,r,.944,0xccbab0,17);
       bar(walk(a,r,.08),walk(a,r,1),.031,pewter,7,4);
       bar(walk(a,r,1),walk(b,r,1),.034,alloy,7,4)
     }
     if(j%4===1){
       const [x,y,z]=walk(a,17.268,-.489);
       cylinder(x,y,.214,-.127,z+.127,0xb98e7d,7,10);
       cylinder(x,y,.299,-.107,.341,pewter,7,10);
       for(let r of [16,18.25])bar([x,y,z-.948],walk(a,r,-.487),.117,alloy,7,6)
     }
     if(j%3===0||j===22||j===23||j===26){
       const [x,y,z]=walk(a,16.643,.081);
       cylinder(x,y,.504,z,.485,0xa78875,7,10);
       tree(x,y,z+.462,random(1.411,2.256),0);
       for(let s of [-1,1])rosette(x+s*.227,y+s*.195,z+.447,.64,.514,8,0)
     }
   }
   // Entrance vestibules on the outer rim.
   for(let j=0;j<5;j++){
     const a=j*tau/5+.437,[x,y]=roof(a,R-.311,0),p=local(x,y,pi-a);
     const part=(u,v,w,d,z,h,c,m=7)=>{const [X,Y]=p(u,v);box(X,Y,w,d,z,h,c,pi-a,m)};
     part(0,0,4.973,.317,-.16,3.114,pewter);
     part(0,.177,4.385,.139,0,2.594,rim);
     for(let s of [-1,1]){
       part(s*1.024,.287,2.017,.113,.022,2.533,alloy);
       part(s*1.024,.346,1.709,.056,.464,1.911,0x454362,13);
       part(s*.177,.414,.069,.092,.841,.713,cream);
       part(s*2.293,.259,.051,.07,.219,2.491,amber,11)
     }
     part(0,.349,3.94,.109,2.619,.056,cream,11);
     const [sx,sy]=p(0,.191);
     signage('EXIT  '+String(j+1).padStart(2,'0'),sx,sy,2.798,1.245,.15,pi-a,graphite)
   }
 }

 mat(9,()=>{
   cylinder(0,-9,29.68,-.54,.425,0xab5b39,6,86);
   conservatory();
   const stations=[
     [-.889,-5.847,1.82,0],[5.131,-16.449,1.585,.023],[12.481,-24.539,1.241,-.312],
     [4.532,-24.262,1.296,.129],[-12.658,-24.015,1.415,.087],[-10.908,-9.278,1.523,.612],
     [9.737,-4.211,1.468,-1.49],[3.583,6.51,1.401,2.93],[-6.612,5.133,1.432,2.051]
   ];
   const paving=[];
   const lane=(x,y,u,v,width)=>{
     path(x,y,u,v,width);
     paving.push([x,y,u-x,v-y,width*.5])
   };
   const onPath=(a,b,margin)=>paving.some(([x,y,dx,dy,r])=>{
     const k=Math.min(1,Math.max(0,((a-x)*dx+(b-y)*dy)/(dx*dx+dy*dy)));
     return hypot(a-x-k*dx,b-y-k*dy)<r+margin
   });
   const road=(i,j,width=2.05)=>{
     const [x,y]=stations[i],[u,v]=stations[j];lane(x,y,u,v,width)
   };
   lane(-.892,5.181,-.892,-6.029,3.394);
   lane(-.815,1.45,.435,-7.482,2.297);
   lane(.435,-7.482,5.131,-16.449,2.297);
   lane(-.561,-7.537,-.561,-9.194,1.462);
   lane(-.569,-8.528,1.156,-8.528,1.338);
   for(let [i,j] of [[0,1],[1,2],[1,3],[3,4],[4,5],[0,5],[1,6],[6,7],[7,8],[8,5]])road(i,j);
   // Five spokes join the pod paths to the airlocks at the edge of the dome.
   const routeToDoor=around(0,-9);
   for(let i=0;i<5;i++){
     const t=.437+tau*i/5,[u,v]=routeToDoor(t,28.89,0),[x,y]=stations[[7,6,2,4,5][i]];
     lane(x,y,u,v,1.873)
   }
   lathe(routeToDoor,[[21.214,-.121],[21.214,-.01],[22.942,-.01],[22.942,-.121]],pathTint,9,0,tau,82);
   for(let [x,y,r] of stations)island(x,y,r+.832);
   for(let j=0;j<stations.length;j++){
     const [x,y,r,a]=stations[j];
     pod(x,y,r,j===0,a)
   }
   for(let [x,y,s] of [[1.971,-7.29,1],[5.892,-10.733,.891],[6.512,-15.25,1.1],[-3.342,-4.614,.871],[-4.553,-10.137,.976],[2.861,-1.672,1.056],[-2.82,2.31,.932],[-8.041,1.065,.92],[5.293,2.388,1.12],[7.228,-6.774,.963]])lamp(x,y,s);
   for(let [x,y,r,h] of [[2.394,-6.661,.447,.47],[2.134,-6.468,.257,.291],[2.18,-6.539,.326,.259],[2.877,-5.706,.167,.156],[3.269,-6.336,.362,.244],[2.835,-5.24,.379,.338],[5.18,-11.856,.456,.433],[4.95,-11.68,.321,.221],[-3.767,-6.441,.492,.42],[-4.419,-9.574,.439,.512]])stone(x,y,r,h,9);
   for(let i=0;i<57;i++){
     const t=rnd()*tau,r=random(5.284,15.131);
     const x=sin(t)*r,y=-9+cos(t)*r;
     if(stations.some(([a,b,h])=>hypot(a-x,b-y)<h+1.186))continue;
     if(onPath(x,y,.632)||x>-2.934&&x<4.028&&y>-13||y<-10&&x>1.237&&x<7.027)continue;
     for(let j=0;j<4;j++)stone(x+random(-.441,.461),y+random(-.448,.412),random(.058,.296),random(.15,.43));
     grasses(x,y,.479,random(.26,.651),23);
     if(i%4===0)tree(x,y,-.141,random(1.31,3.722),0)
   }
   for(let [x,y] of [[2.658,-5.767],[2.774,-5.699],[3.036,-6.761],[3.539,-7.679],[3.793,-8.324],[4.099,-8.721],[4.746,-9.518],[5.298,-10.622],[5.104,-11.182],[-4.284,-7.827],[-4.721,-10.237],[-3.831,-5.287],[-4.161,-5.451],[-4.174,-5.889]]){
     for(let i=0;i<3;i++)grasses(x+rnd()*.367,y+rnd()*.419,.383,random(.321,.572),26)
   }
   tree(-4.806,-8.166,-.108,4.567);
   for(let i=0;i<66;i++){
     const x=random(1.596,3.682),y=random(-6.714,-4.914);
     if(hypot(x+.889,y+5.847)>2.693)stone(x,y,random(.024,.102),random(.024,.074),5)
   }
   // Low planting beds on the far side of the circulation loop.
   for(let j=0;j<5;j++){
     const a=.437+tau*j/5+.107,b=a+tau/5-.214;
     lathe(routeToDoor,[[23.286,-.149],[23.286,.348],[23.479,.388],[23.479,.293],[25.618,.293],[25.618,-.149]],0xb18a73,9,a,b,12);
     ring(routeToDoor,24.529,2.059,.303,0x74472c,6,a,b,12);
     band(routeToDoor,23.274,.261,.026,amber,11,a,b,12);
     for(let k=0;k<14;k++){
       const t=a+(b-a)*(k+.5)/14,[x,y]=routeToDoor(t,24.467,0);
       rosette(x,y,.302,random(.73,1.086),random(.572,1.222),7,0,[0x4a6725,0x787e29,0x648126,0x7a982e])
     }
     for(let t of [a,b]){
       const [x,y]=routeToDoor(t,24.481,0);
       box(x,y,.241,2.351,-.118,.552,alloy,-t,7)
     }
   }
 })
}

export const rooms=[
 {site:'pittsburgh',photo:34,title:'Plant growth chamber',eye:[0,0,1.58],target:[0,-9,1.58],fov:58.17868,shift:-.070588,fill:1.1,floor:0,ceiling:9,circle:[0,-9,28.67],build:greenhouse}
];
