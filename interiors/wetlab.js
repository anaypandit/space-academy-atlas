// Penn State research laboratory. Geometry is in metres, including the
// public gallery in front of the glazing and the autumn hillside beyond.
const {PI:pi,cos,sin,atan2,hypot}=Math,tau=2*pi;
const porcelain=0xf1ede8,warmWhite=0xfff7e8,putty=0xcabcb4,steel=0xb1afae,
      honey=0xeab87e,smoke=0x554d49,ebony=0x29282b,blue=0x183565,cobalt=0x295895,
      celeste=0xb2e4ee,amber=0xffdab2,sapphire=0x3a81af;
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>[16,8,0].reduce((v,k)=>(v<<8)|Math.round(lerp(a>>k&255,b>>k&255,t)),0);
const glass=17,luminous=18,alloy=7,matte=9;
const src='media/pa/pa-brochure-32.webp';
const camera={eye:[0,0,1.7],target:[-10*sin(.75),-10*cos(.75),1.7],
 fov:360* Math.atan(704/1115)/pi,shift:176/206-1,fill:1.116};
const ceiling=4.442;
const rear=t=>[-6-11.2*cos(t),-7.45-7.12*sin(t)];
const facade=[[-17.2,-7.45],[-16.39,-7.13],[-15.32,-6.687],[-13.77,-6.01],[-12.51,-5.425],
  [-10.959,-4.883],[-9.274,-4.471],[-6.54,-4.11],[-4.197,-3.934],[-1.948,-3.872],[-1.902,-3.872],
  [.384,-3.868],[2.439,-3.863],[4.016,-4.368],[4.997,-5.527],[5.2,-7.45]];

function tools(api){
 const {withFinish:surf,quad,tri,connect,axis,azBeam,screenPanel,slab,signage,marks}=api;
 let seed=30984;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const pick=xs=>xs[Math.floor(random()*xs.length)];
 const beam=(p,q,r,c,m=alloy,n=5)=>surf(m,()=>azBeam(p,q,r,c,n));
 const face=(a,b,c,d,col,m=matte)=>surf(m,()=>quad(a,b,c,d,col));
 const shade=(x,y,w,d,a=0,s=.62)=>marks.push([x,y,w,d,s,a]);
 const lamp=(x,y,w,d,a=0,s=.44)=>marks.push([x,y,w,d,s,a,1]);
 function local(x=0,y=0,z=0,a=0){
   const p=(u,v,h)=>axis(x,y,u,v,a,z+h);
   function box(u,v,w,d,h,l,c,m=matte,angle=0){
     const [X,Y,Z]=p(u,v,h);
     surf(m,()=>{
       slab(X,Y,w,d,Z,l,c,a+angle);
       if(l>0&&Z>.02)quad(...api.rect(X,Y,w,d,a+angle,Z),c,.79)
     })
   }
   function tube(u,v,h,U,V,H,r,col,m=alloy,n=6){beam(p(u,v,h),p(U,V,H),r,col,m,n)}
   function loft(u,v,rows,c,m=matte,n=12){
     let prev;
     for(const [h,w,d=w,dx=0,dy=0] of rows){
       const ring=Array.from({length:n},(_,j)=>p(u+dx+w*cos(tau*j/n),v+dy+d*sin(tau*j/n),h));
       if(prev)surf(m,()=>connect(prev,ring,c));prev=ring
     }
   }
   function drum(u,v,h,r,H,c,m=alloy,n=12,d=r){
     const [X,Y,Z]=p(u,v,h);
     surf(m,()=>{
       api.disk(X,Y,r,d,Z,H,c,a,c,n);
       if(H>0&&Z>.02){
        const lo=api.oval(X,Y,r,d,Z,a,n);
        for(let i=0;i<n;i++)tri([X,Y,Z],lo[i],lo[(i+1)%n],c,.8)
       }
     })
   }
   const ball=(u,v,h,w,d,r,col,m=matte,n=10)=>loft(u,v,[-.5,-.28,0,.28,.5].map(t=>
        [h+r*sin(pi*t),w*cos(pi*t),d*cos(pi*t)]),col,m,n);
   const sign=(u,v,h,w,d,text,col=blue)=>signage(text,...p(u,v,h),w,d,a,col);
   const art=(u,v,h,w,d,uvs)=>screenPanel(src,
      [p(u-w/2,v,h+d/2),p(u+w/2,v,h+d/2),p(u+w/2,v,h-d/2),p(u-w/2,v,h-d/2)],
      uvs.map(([U,V])=>[U/1408,V/412]));
   const child=(u,v,h,t=0)=>local(...p(u,v,h),a+t);
   return {p,box,tube,loft,drum,ball,sign,art,child}
 }
 function segment([x,y],[X,Y]){
   const a=atan2(Y-y,X-x),w=hypot(X-x,Y-y),g=local((x+X)/2,(y+Y)/2,0,a);
   return {...g,w,a}
 }
 return {...local(),local,segment,face,tri,quad,beam,surf,pick,random,lamp,shade}
}

function structure(w){
 const {box,drum,beam,segment,face,lamp,shade}=w;
 // A warm timber gallery floor outside the glass, pale stone inside it.
 box(-8.84,.47,34.43,15.829,-.184,.176,0xb2866a,19);
 box(-8.84,.47,34.43,15.829,ceiling,.36,0xeddfcf);
 for(let i=0;i<66;i++){
   const y=-7.7+i*.246;
   box(-8.84,y,34.42,.005,-.007,0,0x8a644d);
   for(let j=0;j<7;j++)box(-25.8+4.63*j+(i%4)*1.232,y+.123,.005,.24,-.007,0,0x977056)
 }
 const back=Array.from({length:22},(_,i)=>rear(pi*i/21));
 const footprint=[...back,...facade.slice(1,-1).reverse()];
 const origin=[-5.57,-8.278];
 for(let i=0;i<footprint.length;i++){
   const a=footprint[i],b=footprint[(i+1)%footprint.length];
   w.surf(alloy,()=>w.tri([...origin,0],[...a,0],[...b,0],0xdad1ca));
   w.tri([...origin,ceiling-.112],[...a,ceiling-.112],[...b,ceiling-.112],0xf6efeb);
 }
 for(let i=0;i<back.length-1;i++){
   const {box,w:span,p}=segment(back[i],back[i+1]);
   if(i!==9){
    box(-span/2,0,.092,.151,.008,ceiling,0x554f4c,alloy);
    box(-span/2+.037,.083,.023,.019,.052,ceiling-.094,0xc0ae95,alloy)
   }
   for(const h of [.012,ceiling-.177])box(0,0,span+.005,.163,h,.109,smoke,alloy);
   box(0,0,span,.207,.01,.103,putty);
   box(0,.057,span,.046,1.022,.054,0x796d61,alloy);
   face(p(-span/2,0,.03),p(span/2,0,.03),p(span/2,0,ceiling),p(-span/2,0,ceiling),0xc2d4e6,glass)
 }
 // Curved public-facing storefront. Its base strip follows the floor
 // continuously, apart from the sliding doors near the right-hand end.
 for(let i=0;i<facade.length-1;i++){
   const {box,p,w:span,a}=segment(facade[i],facade[i+1]);
   const door=i===11;
   if(!door){
    box(0,0,span+.009,.136,0,.124,0xae9c90,alloy);
    box(0,.078,span+.011,.028,.007,.026,amber,11);
    box(0,.071,span+.018,.035,.103,.024,steel,alloy);
    lamp(...p(0,.126,0).slice(0,2),span*.53,.403,a)
   }
   box(-span/2,0,.016,.014,.065,ceiling-.12,0x332d2c,alloy);
   box(-span/2+.009,.008,.003,.005,.123,ceiling-.112,0xccbbb2,alloy);
   box(0,0,span+.01,.184,ceiling-.127,.139,smoke,alloy);
   box(0,.12,span+.016,.129,ceiling-.106,.039,amber,11);
   if(i<10){
     box(0,-.267,span+.05,.064,ceiling-.169,.058,smoke,alloy);
     box(0,-.267,span+.024,.037,ceiling-.186,.031,amber,11)
   }
   if(door){
     box(0,0,span,.102,2.42,.144,smoke,alloy);
     box(0,0,span,.131,2.56,.266,ebony,alloy);
     w.segment(facade[i],facade[i+1]).sign(0,.071,2.682,1.195,.116,'RESEARCH LAB',porcelain);
     box(0,.014,span-.024,.093,2.396,.026,warmWhite,10);
     for(let j of [-1,1]){
       box(j*(span*.5-.038),0,.071,.091,.014,2.447,smoke,alloy);
       box(j*.771,.042,.025,.04,0,2.458,steel,alloy);
       box(j*.791,.102,.026,.039,.825,.713,smoke,alloy)
     }
     face(p(-span/2,0,2.5),p(span/2,0,2.5),p(span/2,0,ceiling),p(-span/2,0,ceiling),0xb4d2d9,glass)
   }else face(p(-span/2,0,.115),p(span/2,0,.115),p(span/2,0,ceiling-.053),p(-span/2,0,ceiling-.053),0xd9e6ed,glass)
 }
 // Suspended oval of light, with separate inset, diffuser and bronze edge.
 const oval=t=>[-5.825-6.041*cos(t),-9.711-2.646*sin(t)];
 for(let i=0;i<84;i++){
   const {box,p,w:span}=segment(oval(tau*i/84),oval(tau*(i+1)/84));
   box(0,0,span+.024,.414,ceiling-.186,.086,0xb09579,alloy);
   box(0,0,span+.022,.354,ceiling-.201,.045,warmWhite,11);
   if(i%6===0)beam(p(0,0,ceiling-.19),p(0,0,ceiling+.037),.017,steel)
 }
 for(let j=0;j<5;j++)for(let k=0;k<3;k++){
   const x=-13.64+3.413*j,y=-11.514+2.495*k;
   drum(x,y,ceiling-.148,.119,.039,steel,alloy,9);
   drum(x,y,ceiling-.154,.083,.011,warmWhite,10,9)
 }
 for(const [x,y,r] of [[-15.99,-8.176,.432],[-3.179,-14.112,.361],[-17.56,-5.01,.824],[4.781,-5.554,.519],[3.775,4.485,.751],[-14.2,4.11,.56]]){
   drum(x,y,-.012,r,ceiling+.123,0xe4d6ca,matte,32);
   drum(x,y,0,r+.025,.133,0xbba28f,alloy,32);
   drum(x,y,.116,r+.046,.034,amber,11,32);
   shade(x,y,r*1.57,r*1.57)
 }
 // The public side curves into reading areas on both ends.
 const walls=[[[-26.06,-7.45],[8.28,-7.45]],[[8.28,-7.45],[8.28,8.34]],
   [[8.28,8.34],[-26.06,8.34]],[[-26.06,8.34],[-26.06,-7.45]]];
 for(let j=0;j<walls.length;j++){
   const {box,p,w:span}=segment(...walls[j]);
   if(j===0)continue;
   box(0,0,span,.236,-.09,ceiling+.45,0xc7b9ad);
   box(0,.112,span,.1,.011,.186,0x9e8673,alloy);
   box(0,.195,span,.255,ceiling-.397,.121,honey,19);
   box(0,.203,span,.201,ceiling-.427,.041,amber,11);
   const n=Math.floor(span/1.67);
   for(let i=0;i<n;i++){
    const u=span*((i+.5)/n-.5);
    box(u,.142,span/n-.026,.071,.195,ceiling-.622,i%4===0?0xd9c5ad:0xe5d4c8,19)
   }
 }
 for(let s of [-1,1]){
   const a=s<0?-26.06:5.2,b=s<0?-17.2:8.28;
   const n=s<0?6:2;
   for(let i=0;i<n;i++){
     const x=lerp(a,b,i/n),X=lerp(a,b,(i+1)/n);
     box(x,-7.462,.08,.14,0,ceiling,smoke,alloy);
     face([x,-7.462,0],[X,-7.462,0],[X,-7.462,ceiling],[x,-7.462,ceiling],0xa9bdc8,glass)
   }
   for(let h of [.009,2.915,ceiling-.159])box((a+b)/2,-7.462,b-a,.156,h,.112,smoke,alloy)
 }
}


function hillside(w){
 const {box,local,face,pick,random,beam,tri}=w;
 // A low horizon behind the river valley. The ridgeline and leaf clusters
 // stand at different depths so the view moves with the visitor.
 for(let i=0;i<56;i++){
   const c=mix(0xffe3ce,0x81b5ec,Math.min(1,i/27));
   box(0,-66,151,.28,-.91+i*.886,.889,c,luminous);
   for(const side of [-1,1])box(66*side,-19,.22,96,-.91+i*.886,.889,c,luminous)
 }
 box(0,-19,138,96,48,.183,0x81b5ec,luminous);
 box(0,-19,138,96,-.87,.126,0x84694f,6);
 const cam=local(0,0,0,-.75);
 // Distant folded ridges close the sightline between the nearer trees.
 for(let j=0;j<3;j++){
   let last;
   for(let i=0;i<115;i++){
     const u=-37.7+i*.631,d=53.1-j*7.82+.67*cos(u*.52);
     const h=4.442+1.145*cos(u*.145+2.529+j*.226)+.457*sin(.449*u)+.154*sin(2.231*u)-.054*u;
     const top=cam.p(u,-d,h+1.431-.711*j+.334*sin(3.152*i));
     const base=cam.p(u+.545,-d+1.943,-1.66);
     if(last)face(last[0],top,base,last[1],mix([0xb99676,0xc38648,0xa25928][j],0xce996b,.241*sin(i*2.433)+.244),6);
     if(u>-27&&u<28){
       const r=.399+.123*cos(2.41*i+1.832*j),H=top[2]-.014;
       const t=i*2.293+j*.933;
       const edge=k=>cam.p(u+r*cos(t+tau*k/6),-d+.154*sin(t*.72)+.488,H+r*.691*sin(t+tau*k/6));
       const tip=cam.p(u+.116*cos(t),-d+.812,H+.061);
       const hue=mix(0xad602e,0xffc467,.489+.377*cos(t*1.828));
       for(let k=0;k<6;k++)tri(tip,edge(k),edge(k+1),mix(hue,0x72412b,.178+.123*sin(t+k)))
     }
     last=[top,base]
   }
 }
 const relief=(u,d)=>-1.092+5.24*Math.min(1,(d-22)/32)
  +.67*cos(u*.193+d*.042)-1.47*sin(u*.112+1.94)+.487*sin(.106*d+.53*u);
 let prev;
 for(let j=0;j<10;j++){
   const d=23.2+3.718*j;
   const row=Array.from({length:52},(_,k)=>{
     const u=1.867*k-47;
     return cam.p(u,-d,relief(u,d)+.48*random())
   });
   if(prev)for(let i=0;i<row.length-1;i++){
     face(prev[i],row[i],row[i+1],prev[i+1],pick([0xb77d47,0xa0592b,0x805942,0xd59a53,0x944325,0xb7643b]),6)
   }
   prev=row
 }
 function tree(x,y,z,r,c,fore){
   const g=local(x,y,z);
   g.tube(0,0,0,.07,0,2.41*r,.083*r,0x684435,matte,5);
   const n=fore?9:5;
   for(let i=0;i<n;i++){
     const t=i*2.409+random()*.192,l=1-.812*(i/n);
     const u=cos(t)*r*l,v=sin(t)*r*l,h=r*(1.715+i*1.097/n);
     const col=mix(c,pick([0xffd974,0x954929,0xd18a38,0x552d22]),.274*random());
     if(fore)g.tube(0,0,r*.931+i*r*.095,u,v,h,.024*r,0x655045,matte,4);
     g.loft(u,v,[[h-.48*r,0],[h,.679*r,.62*r],[h+.42*r,.49*r,.398*r],[h+.68*r,0]],col,matte,fore?6:4)
   }
 }
 const foliage=[0x9a512c,0xd68730,0xd69845,0xb85322,0xa94d23,0x784d31,0xedaf53,0xd37639,0xa17534];
 for(let j=0;j<4;j++)for(let i=0;i<28;i++){
   const u=(i-14)*1.872+random()*1.571,d=25+7.7*j+4.371*random();
   const [X,Y]=cam.p(u,-d,0);
   tree(X,Y,relief(u,d)-.776-1.28*sin(u*.089),.593+random()*.724,pick(foliage),j===0&&i%3===0)
 }
 for(let i=0;i<13;i++)tree(-32.02+i*3.18,-17.821-2.132*random(),-.65,.778+random()*.672,pick(foliage),i%4===0);
 // A suspended campus shuttle, on angled guide rails behind the glass.
 const at=(u,v,z)=>cam.p(u,-24+u*.443+v,z+.108*u);
 for(let i=0;i<3;i++){
   const z=3.476+.146*i;
   const end=u=>at(u,0,z);
   beam(end(-19),end(15),.109,i===0?0x735c49:0xe0cbb8,alloy,6)
 }
 beam(at(-19,.12,3.427),at(15,.12,3.427),.018,amber,11);
 for(const u of [-11,.21,12.81]){
   beam(at(u,0,-.108*u-.81),at(u,0,3.531),.094,smoke,alloy,7);
   beam(at(u,0,2.189),at(u+1.41,0,3.61),.065,steel)
 }
 const G=cam.child(5.135,-21.725,3.049,.415);
 const shell=[[ -.842,.71,.424],[-.708,.952,.548],[-.432,1.107,.647],[.195,1.112,.622],[.511,.986,.544],[.71,.659,.481]];
 G.loft(0,0,[[ -.86,0],...shell.slice(0,3)],0x987455,alloy,22);
 G.loft(0,0,shell.slice(2,5),0x9fbfcf,glass,22);
 G.loft(0,0,[...shell.slice(4),[.77,0]],0xd2b99d,alloy,22);
 for(let i=0;i<22;i++){
   const t=tau*i/22;
   const point=(k,a=t)=>{const [z,w,d]=shell[k];return G.p(w*cos(a),d*sin(a),z)};
   for(let j of [1,2,4,5])beam(point(j),point(j,t+tau/22),.021,0x38302e);
   if(i%3===0)for(let j=1;j<5;j++)beam(point(j),point(j+1),.017,0x282323)
 }
 G.box(0,0,1.713,.672,-.536,.135,smoke);
 G.box(0,0,.192,.237,.672,.321,ebony,alloy);
 G.box(0,0,.52,.323,.961,.114,0xa98c72,alloy);
 // Keep the original seed offset for the samples and equipment below.
 for(let i=0;i<5;i++)random();
}


// The clerestory units are separate from the islands. Rails, fittings and
// each sliding sash sit at their own depth in front of a warm back panel.
function benches(w){
 const {local,shade,random,pick}=w;
 function island(x0,x1,y,d=.974,h=.914,a=0,n=5){
   const L=x1-x0,x=(x0+x1)/2,g=local(x,y-d/2,0,a);
   shade(x,y-d/2,L*.597,d*.786,a);
   // The metal nosing sits below the porcelain work surface.
   g.box(0,0,L,d,h-.066,.039,0xe4ddda,alloy);
   g.box(0,0,L-.02,d-.012,h-.031,.031,0xf6ede7);
   g.box(0,0,L-.143,d-.126,.027,.068,steel,alloy);
   g.box(0,0,L-.094,d-.12,.094,h-.16,0xcdc5be);
   for(let i=0;i<n;i++){
     const u=(i+.5)*L/n-L/2,width=L/n-.04;
     const k=i%3===1||i===n-1?4:2;
     g.box(u,d/2-.051,width,.04,.09,h-.168,0xe4ded8);
     for(let j=0;j<k;j++){
       const H=j>0?.147:h-.193-.147*(k-1),z=h-.084-(j>0?.147*j:(h-.182));
       g.box(u,d/2-.026,width-.007,.021,z,H-.008,j===k-1?0xeae3df:0xd4cbc4);
       g.box(u,d/2-.012,width*.619,.021,z+H-.044,.012,0x8f8780,alloy)
     }
     g.box(u,-d/2+.05,width-.002,.025,.096,h-.19,0xdad4ce);
     g.box(u,-d/2+.028,width*.413,.027,h-.176,.017,steel,alloy)
   }
   return g
 }
 island(-9.365,-5.045,-4.535,.957,.847,0,6);
 island(-2.827,1.194,-4.538,1.119,.847,0,5);
 island(-10.751,-6.609,-7.944,.99,.916,0,6);
 island(-6.287,-3.934,-8.784,1.027,.922,0,4);
 // The open return leaves space for a chair under the counter.
 const ret=local(-4.362,-8.185);
 ret.box(0,0,1.152,1.162,.857,.065,porcelain,alloy);
 for(const j of [-1,1])ret.box(.401,j*.529,.055,.057,0,.86,steel,alloy);
 ret.box(.39,0,.343,1.073,.116,.718,0xe9e2da);
 ret.box(.389,0,.281,.994,.036,.086,0xbdb8b2,alloy);
 for(let i=0;i<4;i++){
   ret.box(.389,.546,.317,.021,.137+i*.171,.16,0xe3d9d1);
   ret.box(.389,.564,.202,.015,.259+i*.171,.023,steel,alloy)
 }
 island(-3.531,-.241,-8.766,1.232,.922,0,5);
 island(-12.769,-11.42,-6.079,1.211,.918,.314,2);
 island(-1.048,2.119,-7.236,1.22,.913,-.173,4);
 function hood(x0,x1,y,a=0,h=2.363){
   const L=x1-x0,g=island(x0,x1,y,1.154,.916,a,Math.max(3,Math.round(L/.752)));
   g.box(0,-.52,L,.102,.913,h-.94,0xc2b6ad,alloy);
   g.box(0,-.454,L-.088,.027,1.011,.735,0xfbe0b6,luminous);
   g.box(0,.034,L,.993,1.759,h-1.759,0xd5cdc6,alloy);
   g.box(0,.541,L-.032,.071,1.784,h-1.812,0xe6ded6);
   g.box(0,.298,L-.097,.307,1.734,.077,0x9b9284,alloy);
   g.box(0,.337,L-.153,.32,1.714,.026,amber,11);
   g.box(0,.54,L-.014,.036,1.749,.044,steel,alloy);
   for(let i of [-1,1]){
     const u=(L/2-.051)*i;
     g.box(u,0,.076,1.034,.913,.89,0xc9bdb4,alloy);
     g.box(u,.363,.101,.157,.922,.837,0xede7df);
     g.box(u,.453,.046,.027,1.034,.411,0x373235,alloy);
     for(let j=0;j<4;j++)g.box(u,.471,.031,.019,1.07+j*.089,.022,j===2?0x58aea1:steel);
     g.sign(i*L*.325,.583,1.948,.391,.107,'USSA',blue)
   }
   for(let j=0;j<3;j++){
     g.box(0,-.284,L-.188,.318,.935+j*.243,.016,steel,alloy);
     g.box(0,-.117,L-.165,.016,.961+j*.243,.028,0x9d8d7a,alloy);
     for(let i=0;i<11;i++){
       const u=lerp(.248-L*.5,L*.5-.262,i/10);
       const z=.957+.243*j,H=.068+.094*random();
       g.drum(u,-.217,z,.046,H,pick([0xbbb8af,0xdfb78c,0xbc9f7a,porcelain,0x9caeb5]),matte,7);
       g.drum(u,-.217,z+H,.034,.026,i%4===0?blue:steel,alloy,7)
     }
   }
   g.box(0,.42,L-.203,.022,1.257,.431,0xc5dbe0,glass);
   g.box(0,.42,L-.207,.034,1.254,.032,steel,alloy)
 }
 hood(-12.973,-7.668,-9.728,.022);
 hood(-14.613,-12.23,-9.095,.676,2.154);
 hood(-8.978,-6.941,-11.923,-.083,2.07);
 hood(-.098,2.912,-10.918,-.554,2.139);
 function cabinet(x,y,a,L=2.097,windows=false,h=2.29){
    const g=local(x,y,0,a);
    g.box(0,0,L,1.065,.078,h-.087,0x9b9490,alloy);
    g.box(0,.56,L-.02,.081,h-.353,.352,0xd4cac0,alloy);
    g.box(0,.587,L-.03,.052,h-.367,.041,smoke,alloy);
    g.box(.298*L,.609,.352,.036,h-.292,.079,ebony,alloy);
    for(let j=0;j<4;j++)g.box(.26*L+.026*j,.632,.017,.012,h-.28,.023,j===2?0x78ddc1:celeste,luminous);
    for(let i of [-1,1]){
      const u=L*.251*i;
      g.box(u,.567,L*.483,.076,.083,h-.456,0xafa7a2,alloy);
      if(windows){
        g.box(u,.616,L*.408,.013,.207,h-.689,0x96cbff,luminous);
        for(let j=0;j<4;j++){
         const z=.285+j*(h-.782)/4;
         g.box(u,.749,L*.403,.242,z,.03,porcelain,alloy);
         for(let k=0;k<5;k++){
          const X=u+(k-2)*L*.071;
          g.box(X,.743,L*.051,.118,z+.039,.115+.145*random(),pick([0xcadbef,0x8f9dae,0xb5b8b9,0xa7aaaf]));
          g.box(X,.809,.068,.023,z+.076,.045,porcelain)
         }
        }
        g.box(u,.877,L*.427,.027,.172,h-.612,0xa8c9f1,glass)
      }
      g.box(i*.064,windows?.916:.644,.038,.069,.574,.963,0x3a3430,alloy);
      for(let j of [0,1])g.box(i*.064,windows?.757:.637,.045,windows?.332:.09,.593+j*.916,.036,steel,alloy)
    }
    for(let i of [-1,1])g.box(i*L*.402,.064,.069,.874,0,.131,ebony,alloy)
 }
 cabinet(-4.181,-12.175,-.072,2.076);
 cabinet(-2.027,-12.179,-.072,2.146,true);
 cabinet(-14.603,-8.61,.736,1.779,false,2.268);
 cabinet(3.13,-8.215,-1.249,1.644,true,2.18)
}

function build(api){
 const w=tools(api);
 w.surf(matte,()=>{
   structure(w);hillside(w);benches(w);instruments(w);labChairs(w);gallery(w)
 })
}

export const rooms = [
 {site:'pittsburgh',photo:32,title:'Windowed research laboratory',...camera,
  ceiling:3.974,bounds:[-24.7,-14.07,7.7,7.7],build}
];

// Individually framed optical stands, countertop instruments and displays.
function instruments(w){
 const {local,pick,random,box}=w;
 function panel(g,u,v,z,W,H){
   g.box(u,v,W,.034,z,H,ebony,alloy);
   g.box(u,v+.019,W*.938,.012,z+.012,H*.811,0x214050,luminous);
   for(let i=0;i<3;i++){
    const x=u+(i-1)*W*.284;
    g.box(x,v+.029,W*.211,.006,z+H*.473,H*.233,i===2?amber:celeste,luminous);
    g.box(x,v+.029,W*.193,.006,z+H*.182,H*.097,i===1?0x79c9b7:0x9da8a6,luminous)
   }
 }
 function monitor(x,y,z,a,wide){
   const g=local(x,y,z,a);
   g.box(0,0,.297,.181,0,.026,0x27272c,alloy);
   g.box(0,-.027,.095,.065,.021,.289,ebony,alloy);
   g.box(0,-.008,.489,.054,.186,.291,ebony,alloy);
   g.box(0,-.046,.296,.037,.215,.192,smoke,alloy);
   g.box(0,.023,.466,.016,.196,.267,0x394358,luminous);
   g.art(0,.036,.3295,.464,.264,wide?
    [[1288,276],[1394,281],[1386,345],[1278,337]]:
    [[987,202],[1026,203],[1023,232],[987,230]]);
   g.box(.116,.097,.425,.144,.012,.011,0x434349,alloy);
   for(let i=0;i<4;i++)g.box(.116,.045+i*.031,.408,.023,.024,.006,0xd9d0c7)
 }
 function carousel(x,y,z,a=0){
   const g=local(x,y,z,a);
   g.box(0,0,.293,.196,0,.028,steel,alloy);
   g.drum(0,0,.024,.015,.418,smoke,alloy,9);
   g.box(0,0,.248,.085,.392,.031,steel,alloy);
   for(let i=0;i<4;i++){
    const u=(i-1.5)*.058;
    g.drum(u,.047,.061,.006,.232,steel,alloy,6);
    g.drum(u,.047,.261,.015,.126,porcelain,matte,7);
    g.drum(u,.047,.303,.0157,.034,cobalt,matte,7);
    g.drum(u,.047,.391,.019,.052,cobalt,matte,7)
   }
 }
 function rack(x,y,z,a=0,n=7){
   const g=local(x,y,z,a);
   const L=.035*n+.025;
   for(const h of [.007,.062])g.box(0,0,L,.111,h,.014,0x7ca6c7,alloy);
   for(const j of [-1,1])g.box(j*L*.478,0,.016,.103,0,.075,0x9dcee6);
   for(let i=0;i<n;i++){
    const u=.035*(i-(n-1)/2);
    g.drum(u,0,.017,.012,.142,0xc9dfe6,glass,7);
    g.drum(u,0,.019,.009,.034+.031*random(),pick([0x3176ad,0x66708d,0xd0bbaa]),matte,7);
    g.drum(u,0,.156,.014,.024,i%4===2?porcelain:blue,matte,7)
   }
 }
 for(let [j,x] of [-8.563,-7.971,-7.281,-6.629].entries()){
   const g=local(x,-4.903,.847,-.049);
   g.box(0,0,.563,.458,0,.027,0x554a47,alloy);
   g.box(0,0,.569,.447,.025,.128,0xefebe4,alloy);
   g.box(0,0,.525,.442,.147,.037,0xb1a79e,alloy);
   panel(g,0,.233,.044,.306,.098);
   g.tube(.21,.23,.061,.21,.277,.061,.027,ebony);
   g.tube(.21,.265,.061,.21,.282,.061,.019,j%2?0xeb826e:celeste,luminous);
   for(let k of [-1,1]){
    const u=.126*k;
    g.drum(u,0,.171,.119,.393,0xc9e1e5,glass,18);
    g.drum(u,0,.177,.107,.079+j*.013,j%2?0xdc5724:0xff7b35,luminous,18);
    g.drum(u,0,.234+j*.013,.108,.029,0xffb051,luminous,18);
    g.drum(u,0,.523,.122,.029,steel,alloy,17);
    g.drum(u,0,.556,.092,.022,porcelain,alloy,13);
    g.drum(u,0,.577,.036,.044,ebony,alloy,9);
    g.drum(u,0,.226,.009,.391,smoke,alloy,6);
    g.drum(u,-.154,.184,.013,.461,steel,alloy,7);
    g.tube(u,-.154,.638,u,0,.648,.011,steel);
    g.tube(u,0,.648,u,0,.608,.012,steel);
    for(let i=0;i<5;i++)g.box(u+.031,.115,.039,.007,.282+.043*i,.003,0xded6ca)
   }
   g.tube(-.126,-.154,.639,.126,-.154,.639,.012,steel);
   if(j%2===0){
    g.tube(0,-.164,.646,0,-.164,.814,.019,steel);
    g.tube(0,-.164,.807,.261,-.164,.807,.02,steel);
    g.tube(.261,-.164,.807,.261,-.164,.69,.018,steel)
   }
 }
 carousel(-9.088,-4.835,.847);
 rack(-5.847,-4.674,.847,0,9);
 const spinner=local(-5.364,-4.997,.847,0);
 spinner.box(0,0,.372,.329,.005,.102,porcelain,alloy);
 spinner.drum(0,0,.085,.181,.058,ebony,alloy,18);
 for(let j=0;j<9;j++){
   const t=tau*j/9,u=.136*cos(t),v=.136*sin(t);
   spinner.drum(u,v,.133,.021,.235,0xd0dee4,glass,7);
   spinner.drum(u,v,.141,.012,.103,0x946849,matte,7);
   spinner.drum(u,v,.366,.024,.03,j%3?blue:steel,matte,7)
 }
 spinner.drum(0,0,.136,.012,.364,steel,alloy,8);
 spinner.drum(0,0,.497,.144,.015,steel,alloy,16);
 box(-6.419,-4.647,.331,.147,.848,.022,ebony,alloy,.052);
 // Cased apparatus with four softly illuminated glass stations.
 const g=local(-1.771,-4.997,.847,-.193);
 g.box(0,0,.609,.441,0,.04,ebony,alloy);
 g.box(0,0,.624,.464,.036,.039,0xbcb7b3,alloy);
 g.box(0,-.217,.612,.032,.051,.325,0xb1aaa4,alloy);
 g.box(0,-.197,.556,.022,.069,.281,0xe2bbef,luminous);
 g.box(0,0,.635,.459,.357,.031,steel,alloy);
 for(let i of [-1,1])for(let j of [-1,1]){
   g.box(i*.299,j*.209,.025,.023,.064,.299,steel,alloy)
 }
 for(let i=0;i<4;i++){
   const x=-.197+i*.129;
   g.loft(x,0,[[.066,.035],[.078,.047],[.136,.049],[.187,.031],[.211,.021],[.277,.022]],0xe7e2f9,glass,12);
   g.loft(x,0,[[.075,.027],[.104,.042],[.143,.044],[.157,.04],[.157,0]],i%2?0xc477db:0xaa86e0,luminous,12);
   g.drum(x,0,.27,.024,.03,cobalt,matte,9);
   g.drum(x,0,.304,.011,.071,steel,alloy,7);
   g.drum(x,0,.066,.058,.019,0xb081c4,luminous,9)
 }
 g.box(0,.211,.582,.019,.062,.291,0xc5dce5,glass);
 g.box(0,.19,.591,.042,.298,.021,0x909ca8,alloy);
 for(let j=0;j<6;j++)g.drum((j-2.5)*.097,.144,.289,.021,.096,cobalt,matte,7);
 const instrument=(x,y,z,a=0)=>{
   const p=local(x,y,z,a);
   p.box(0,0,.303,.427,.008,.257,porcelain,alloy);
   p.box(0,0,.289,.392,.256,.017,steel,alloy);
   p.box(0,0,.164,.217,.275,.009,smoke,alloy);
   panel(p,0,.221,.154,.219,.088);
   p.box(.043,.223,.11,.034,.043,.093,0x443d3a);
   for(let i=0;i<3;i++)p.box(-.089,.227,.052,.016,.04+i*.034,.013,i===1?0x78ae8c:steel)
 };
 instrument(-2.284,-5.047,.847,-.217);
 instrument(-3.424,-8.941,.925,-.425);
 instrument(-1.207,-9.133,.925,-.297);
 carousel(-2.58,-5.015,.847,-.441);
 rack(-2.387,-4.742,.847,-.24,6);
 rack(-2.831,-8.926,.924,-.12,10);
 monitor(-1.205,-5.067,.847,-.39,true);
 monitor(-4.789,-9.117,.924,-.27,false);
 monitor(.301,-7.791,.914,-.918,true);
 for(let i=0;i<4;i++)rack(-9.19+i*.486,-8.287,.917,.046,6);
 for(let i=0;i<3;i++)carousel(-12.221+i*.667,-6.768,.919,.141);
 for(const [x,y] of [[-7.714,-8.498],[-9.787,-8.114],[-2.091,-9.084],[.813,-7.522]]){
   const p=local(x,y,.921,-.08);
   p.box(0,0,.593,.322,.008,.032,steel,alloy);
   p.box(0,0,.52,.254,.039,.011,0xe8e2cd);
   for(let j=0;j<4;j++)p.drum(-.211+.137*j,.011,.054,.046,.026,0xdbcab1,alloy,8)
 }
 // C-shaped microscope with angled binocular and a separate sample plate.
 const scope=local(-4.69,-8.289,.923,-.23);
 scope.box(0,0,.311,.242,.003,.033,ebony,alloy);
 scope.box(.094,0,.098,.206,.028,.152,porcelain);
 scope.tube(.096,0,.119,.091,0,.349,.056,porcelain,alloy,10);
 scope.tube(.091,0,.351,-.081,0,.438,.048,porcelain,alloy,10);
 scope.box(-.077,.031,.214,.164,.171,.023,ebony,alloy);
 scope.drum(-.075,.016,.308,.061,.073,smoke,alloy,10);
 for(let j of [-1,1]){
    scope.tube(-.057,j*.04,.424,-.159,j*.043,.531,.027,ebony,alloy,8);
    scope.tube(-.139,j*.041,.513,-.172,j*.043,.543,.032,smoke,alloy,8);
    scope.tube(-.076,.016,.323,-.073+j*.031,.017,.229,.018,steel,alloy,7)
 }
 scope.tube(.084,0,.241,.084,.087,.241,.035,ebony,alloy,10);
 scope.drum(-.076,.013,.055,.037,.029,celeste,10,9)
}


function labChairs(w){
 const {local}=w;
 function chair(x,y,a){
   const g=local(x,y,0,a);
   for(let i=0;i<5;i++){
    const t=tau*i/5;
    g.tube(0,0,.162,.352*cos(t),.352*sin(t),.084,.021,steel);
    g.drum(.352*cos(t),.352*sin(t),.006,.038,.087,ebony,matte,7)
   }
   g.drum(0,0,.116,.034,.478,steel,alloy,8);
   g.drum(0,0,.214,.047,.183,ebony,alloy,8);
   g.loft(0,0,[[.526,0],[.55,.245,.203],[.607,.269,.239],[.633,.247,.227],[.644,0]],0x47403d,matte,15);
   for(const j of [-1,1])g.tube(j*.172,-.055,.561,.184*j,-.242,.933,.02,ebony);
   g.loft(0,0,[[.719,.164,.051,0,-.238],[.773,.235,.053,0,-.244],
      [1.136,.227,.051,0,-.294],[1.189,.201,.048,0,-.298],[1.203,0,0,0,-.298]],0x3b3634,matte,12)
 }
 chair(-5.336,-8.109,-1.949);
 chair(-6.856,-8.966,-1.423);
 chair(-2.614,-8.187,-2.975)
}


// Continuation of the visitor gallery outside the comparison frame.
function gallery(w){
 const {local,box,face,beam,shade,lamp,drum,random,pick,tri}=w;
 function planter(x,y,s,high=false){
   const g=local(x,y,0,random()*tau);
   const h=.659*s;
   g.loft(0,0,[[0,.272*s],[.041*s,.312*s],[h-.076*s,.407*s],[h,.418*s],[h,.372*s],[h-.064*s,.363*s]],0xe8dfd9,matte,21);
   g.drum(0,0,h-.073*s,.367*s,.017*s,0x4b3428,matte,19);
   shade(x,y,.576*s,.531*s);
   const c=high?[0xaf7933,0xac9636,0x777f2e,0x907023]:[0x496124,0x224925,0x5f722c,0x284924];
   for(let j=0;j<13;j++){
     const t=j*2.386,stem=.141+.639*random(),r=stem*s;
     const H=(high?1.77:.572)*s+(.976-.602*stem)*s*random();
     const pt=k=>g.p(cos(t)*r*k,sin(t)*r*k,h-.081*s+H*k);
     beam(pt(0),pt(1),.013*s,high?0x6c4727:0x384723,matte,4);
     for(let k=0;k<9;k++){
       const a=t+(k%2?1:-1)*(.823+random()*.807),b=pick(c),l=s*(.151+random()*.192);
       const [X,Y,Z]=pt(.346+.074*k);
       const leaf=(d,f,z)=>[X+l*(d*cos(a)-f*sin(a)),Y+l*(d*sin(a)+f*cos(a)),Z+l*z];
       const base=leaf(0,0,0),tip=leaf(1,0,.142-.247*random()),ridge=leaf(.5,0,.331);
       for(let j of [-1,1]){
          const p=leaf(.491,.241*j,.147);
          tri(base,p,ridge,b);tri(p,tip,ridge,mix(b,0xacab4b,.218))
       }
     }
   }
 }
 function chair(x,y,a,col=0xd6bdb2){
   const g=local(x,y,0,a);
   shade(x,y,.713,.663,a);
   g.drum(0,0,.04,.309,.258,0x5a4943,alloy,13);
   g.drum(0,0,.016,.365,.044,0x957a57,alloy,13);
   g.loft(0,0,[[.208,0],[.247,.446,.427],[.343,.479,.453],[.447,.454,.427],[.47,.401,.398],[.483,0]],col,matte,18);
   const ring=t=>{
     const h=.608+.268*Math.max(0,-sin(t));
     return [[.43,.313],[.515,.368],[.525,h-.071],[.483,h],[.401,h-.029],[.371,.393]]
      .map(([r,z])=>g.p(r*cos(t),r*sin(t),z))
   };
   let prev;
   for(let i=0;i<=21;i++){
    const t=pi-.423+(pi+.846)*i/21,now=ring(t);
    if(prev)for(let k=0;k<6;k++)face(prev[k],prev[(k+1)%6],now[(k+1)%6],now[k],k===3?mix(col,porcelain,.39):col);
    if(i===0||i===21){
     face(now[0],now[1],now[2],now[5],col);
     face(now[2],now[3],now[4],now[5],col)
    }
    prev=now
   }
   g.ball(0,-.281,.588,.319,.093,.172,mix(col,porcelain,.248),matte,10)
 }
 function table(x,y,s=1){
   const g=local(x,y,0,.27);
   shade(x,y,.744*s,.704*s);
   g.drum(0,0,.015,.307*s,.024,0x45372c,alloy,14);
   g.drum(0,0,.033,.074,.424,0x745338,alloy,11);
   g.drum(0,0,.439,.521*s,.057,0xbd8e5c,19,23);
   g.drum(0,0,.494,.506*s,.019,0xe6c6a3,19,23);
   for(let j=0;j<3;j++)g.box(.171*s,.038*s,.191,.26,.512+j*.019,.018,j===1?blue:porcelain,matte,j*.109);
   g.loft(-.154,0,[[.517,.062],[.604,.089],[.69,.041],[.728,.036]],0xc8926c,alloy,9);
   for(let i=0;i<14;i++){
     const t=i*2.478,u=-.154+.152*cos(t),v=.165*sin(t),z=.77+.167*random();
     g.tube(-.154,0,.677,u,v,z,.004,0x7f5e27,matte,4);
     g.ball(u,v,z,.022,.021,.028,0xc68037,matte,4)
   }
 }
 function group(x,y,a){
   const g=local(x,y,0,a);
   g.drum(0,0,-.006,2.213,.011,0xb4a69b,matte,26,1.693);
   for(let j=0;j<3;j++){
      const t=tau*j/3+.483;
      chair(...g.p(1.199*cos(t),1.117*sin(t),0).slice(0,2),a+t+pi/2,j===1?0x9b7562:0xe0cabf)
   }
   table(x,y)
 }
 planter(-7.779,-2.195,.96);
 chair(-4.688,-1.593,1.031);
 table(-4.091,-1.761,.871);
 drum(-5.245,-1.178,-.006,1.916,.012,0x918983,matte,28,1.395);
 planter(-16.166,-5.879,1.056,true);
 chair(-17.743,-6.892,.035);
 chair(-18.916,-6.907,.183);
 table(-18.217,-6.046,.778);
 planter(-23.73,-6.824,1.128,true);
 planter(-1.989,-10.742,.89,true);
 group(-21.502,-.959,.756);
 group(-13.634,2.04,-.439);
 group(-5.217,4.734,.122);
 group(1.124,4.788,1.335);
 planter(-8.842,5.968,1.209,true);
 planter(4.891,3.051,.97);
 planter(6.531,-3.058,.962);
 function door(x,y,a,text){
   const g=local(x,y,0,a);
   g.box(0,0,3.074,.251,.009,3.075,smoke,alloy);
   g.box(0,.13,2.941,.053,.018,2.577,0x6e7c83,13);
   g.box(0,.173,2.832,.05,2.708,.294,ebony,alloy);
   g.sign(0,.21,2.831,1.898,.131,text,porcelain);
   g.box(0,.312,3.142,.273,3.056,.084,steel,alloy);
   g.box(0,.33,3.037,.166,3.029,.031,amber,11);
   g.box(0,.176,2.976,.023,1.139,.101,0xb6b8b9);
   for(let j of [-1,1]){
    g.box(.017*j,.188,.028,.061,.019,2.624,0x463f3c,alloy);
    g.tube(.142*j,.244,.781,.142*j,.244,1.403,.021,steel);
    for(let h of [.813,1.378])g.tube(.142*j,.161,h,.142*j,.246,h,.014,steel)
   }
 }
 door(7.974,-1.174,pi/2,'RESEARCH GALLERY');
 door(-1.009,8.081,pi,'ATRIUM');
 door(-20.49,8.072,pi,'STUDENT LOUNGE');
 door(-25.681,1.944,-pi/2,'COFFEE BAR');
 function wallArt(x,y,a,i){
   const g=local(x,y,0,a);
   const L=4.592,base=[0x142942,0x6c4240,0x27415c,0x153e40,0x3c3554][i];
   g.box(0,0,L,.127,.714,2.226,0x99794b,alloy);
   g.box(0,.079,L-.061,.074,.748,2.151,base);
   g.sign(-1.383,.13,2.271,.861,.239,'USSA',porcelain);
   g.sign(-1.125,.13,1.884,1.374,.105,'PITTSBURGH',amber);
   for(let k=0;k<6;k++)g.box(-1.271,.128,.418+.564*random(),.011,1.249+.061*k,.009,0x6c7b85);
   for(let j=0;j<42;j++){
     const t=tau*j/42,T=tau*(j+1)/42;
     for(let k of [-1,0,1]){
      const a=.297*i+k*(.388-.117*i),r=k?1.033:.654,b=k?.188+.036*i:r;
      const path=(v,m)=>g.p(.803+(r+m)*cos(a)*cos(v)-(b+m)*sin(a)*sin(v),.143+k*.002,
          1.766+(r+m)*sin(a)*cos(v)+(b+m)*cos(a)*sin(v));
      face(path(t,0),path(t,.018),path(T,.018),path(T,0),k===1?0xa2b2c7:honey,luminous)
     }
   }
   g.box(0,.052,L,.211,3.046,.053,smoke,alloy);
   g.box(0,.091,L-.17,.126,3.021,.041,amber,11)
 }
 for(let [i,x] of [-15.341,-9.835,-4.978,4.446].entries())wallArt(x,8.057,pi,i);
 wallArt(7.967,4.468,pi/2,4);
 // Timber ceiling follows the gallery through both seating bays.
 for(let i=0;i<47;i++){
   const y=-3.713+.257*i;
   box(-8.84,y,33.89,.238,ceiling-.034,.039,i%4===1?0xb58b65:0xb68860,19)
 }
 for(let j=0;j<4;j++)for(let i=0;i<7;i++){
   const x=-23.216+i*4.81,y=-2.466+j*3.122;
   drum(x,y,ceiling-.094,.136,.068,steel,alloy,12);
   drum(x,y,ceiling-.11,.113,.027,warmWhite,11,12);
   lamp(x,y,1.17,1.184,0,.26)
 }
 for(let y of [-3.129,.918,6.941]){
    box(-8.927,y,33.429,.116,ceiling-.091,.074,0x8b785f,alloy);
    box(-8.927,y,33.209,.074,ceiling-.103,.039,amber,11)
 }
}

