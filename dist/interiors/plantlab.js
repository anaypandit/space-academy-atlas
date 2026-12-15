// Pittsburgh plant research lab. On the 702 × 340 plate the horizon falls
// near row 83. The curved bench and angled canopy fronts are fitted there.
export const rooms=[{
 site:'pittsburgh',photo:35,title:'Plant research lab',
 eye:[0,0,1.63],target:[0,-7,1.63],fov:58.2481,shift:-.51176,
 fill:1.14,floor:0,ceiling:2.87,bounds:[-5.78,-17.91,4.66,3.88],build:plantLab
}];

function plantLab(api){
 const {tri,quad,rect,axis,slab,oval,disk,connect,azBeam,signage,screenPanel,withFinish,rnd,marks}=api;
 const {cos,sin,PI}=Math,TAU=2*PI;
 const steel=0xb7afa2,chrome=0xe3d8c6,brushed=0x9e9487,tin=0x8e8174,
       edge=0x73675b,black=0x29282a,frame=0x413d39,white=0xf7f0df,
       led=0xffefd5,glass=0xeee4cd,soil=0x45331f;
 const pair=[-1,1],pick=colors=>colors[Math.floor(rnd()*colors.length)];
 const body=(material,draw)=>withFinish(material,draw);
 function beam(a,b,r,c=chrome,n=5,m=7){body(m,()=>azBeam(a,b,r,c,n))}
 function place(x=0,y=0,z=0,a=0){
  const p=(u,v,h)=>axis(x,y,u,v,a,z+h);
  function box(u,v,w,d,h,t,c=steel,m=7,A=0,top=c){
   const [X,Y,Z]=p(u,v,h);
   body(m,()=>{
    slab(X,Y,w,d,Z,t,c,a+A,top);
    if(t>0&&Z>0)quad(...rect(X,Y,w,d,a+A,Z),c);
   })
  }
  const face=(ps,c,m=7)=>body(m,()=>quad(...ps.map(q=>p(...q)),c));
  const line=(start,end,...style)=>beam(p(...start),p(...end),...style);
  const sub=(u,v,h=0,A=0)=>place(...p(u,v,h),a+A);
  const cap=(u,v,h,r,t,c=steel,m=7,n=12,top=c)=>body(m,()=>disk(...p(u,v,0).slice(0,2),r,r,z+h,t,c,0,top,n));
  const label=(s,u,v,h,w,r,c=white)=>signage(s,...p(u,v,h),w,r,a,c);
  const ring=(u,v,h,r,w,c=chrome,n=12)=>body(7,()=>{
   const [X,Y,Z]=p(u,v,h),loop=oval(X,Y,r,r,Z,0,n);
   connect(loop,oval(X,Y,r,r,Z+w,0,n),c);
  });
  const shade=(u,v,r,s,i=.58)=>{const [X,Y]=p(u,v,0);marks.push([X,Y,r,s,i,a])};
  function bent(nodes,r,c=steel,n=5,m=7){
   for(let i=1;i<nodes.length;i++)line(nodes[i-1],nodes[i],r,c,n,m);
  }
  return {p,sub,box,line,face,cap,label,ring,bent,shade}
 }
 const root=place(),H=3.03,table=.92;
 const between=([x,y],[X,Y])=>[place((x+X)/2,(y+Y)/2,0,Math.atan2(Y-y,X-x)),Math.hypot(X-x,Y-y)];
 // The inner glass wall follows the wooded courtyard. More bays extend
 // around the reverse side, with a solid service spine against the racks.
 const perimeter=[[-5.18,3.94],[-5.53,1.29],[-5.69,-1.63],[-5.58,-4.56],[-5.21,-7.91],
  [-4.421,-10.261],[-3.063,-12.961],[-1.777,-15.03],[-.674,-16.448],[.082,-17.185],
  [.531,-17.522],[.898,-17.762],[1.771,-17.95],[2.574,-18.06],[3.521,-17.92],
  [5.483,-12.964],[5.345,-8.72],[4.548,-8.01],[4.548,3.94]];
 for(let i=0;i<perimeter.length;i++){
  const a=perimeter[i],b=perimeter[(i+1)%perimeter.length];
  const [wall,L]=between(a,b);
  body(7,()=>tri([0,-5,0],[...a,0],[...b,0],0xbeb19f));
  body(9,()=>tri([0,-5,H],[...a,H],[...b,H],0xcebaa1));
  wall.box(0,0,L+.062,.137,0,.087,edge);
  wall.box(0,0,L+.062,.173,H-.129,.131,brushed);
  if(i<=12){
   wall.face([[-L/2,0,.06],[L/2,0,.06],[L/2,0,H],[-L/2,0,H]],0xe4dfc5,17);
   wall.box(-L/2,0,i>8?.059:.123,.142,.037,H-.068,0x322d28);
   wall.box(-L/2+.042,.08,.013,.025,.059,H-.089,0x858071);
   wall.box(0,.029,L+.091,.132,H-.231,.109,frame);
   wall.box(0,.114,L+.025,.037,H-.198,.016,led,18);
  }else{
   wall.box(0,-.104,L+.157,.228,0,H,0xb9a992,9);
   wall.box(0,.044,L+.078,.085,.107,.024,chrome);
   wall.box(0,.018,L+.096,.099,H-.302,.249,brushed);
   wall.box(0,.07,L+.03,.077,H-.241,.018,0xffd9a5,18);
  }
 }
 // Gentle variation in the polish and filtered pools of sunlight. The
 // floor joints, like the cabinet plinths, are drawn on the actual slab.
 for(let i=0;i<18;i++){
  const y=3.81-i*.932;
  const left=y< -11?-2.05:y< -8?-4.18:-5.12;
  root.box((left+4.5)/2,y,4.5-left,.004,.0006,0,0xa69a8a);
 }
 for(let i=0;i<120;i++){
  const x=.71+2.89*rnd(),y=-8.8+6.96*rnd(),s=.05+rnd()*.163;
  body(9,()=>{
   const verts=oval(x,y,s,s*(.12+.28*rnd()),.0012+i*.000003,.78,7);
   const col=pick([0xd2c6b4,0xe2d1ba,0xe6d9c1,0xc5baaa]);
   for(let j=0;j<7;j++)tri([x,y,.0012+i*.000003],verts[j],verts[(j+1)%7],col)
  })
 }
 // Hanging light rail and two parallel service conduits repeat the sweep
 // of the glass. The cove stays behind the fine brushed-metal pipework.
 function rail(points,h,r,c,m=7){
  for(let i=1;i<points.length;i++)beam([...points[i-1],h],[...points[i],h],r,c,6,m)
 }
 for(let [xoffset,z,d,c,m] of [[.43,2.853,.038,led,18],[1.37,2.784,.031,steel,7],[1.445,2.781,.027,chrome,7],[1.522,2.784,.031,steel,7]]){
  const pts=[];
  for(let i=0;i<=35;i++){
   const t=i/35*.978,R=9.31+xoffset;
   const x=-6.362+R*cos(t),y=-8.74-R*sin(t);
   pts.push([x,y]);
   if(i%8===1){
    beam([x,y,z],[x,y,H],.009,edge);
    root.box(x,y,.081,.077,H-.023,.026,steel)
   }
  }
  rail(pts,z,d,c,m);
 }
 for(let j=0;j<3;j++){
  const x=2.43+j*.446;
  root.box(x,-1.975,.106,12.46,2.758,.073,brushed);
  root.box(x,-1.975,.058,12.446,2.751,.011,white,18);
  for(let i=0;i<6;i++)beam([x,3.22-2.187*i,2.823],[x,3.22-2.187*i,H],.007,frame)
 }
 for(let i=0;i<9;i++){
  const y=3.66-i*1.953,x=y< -8?-2.69:-4.43;
  root.box((x+1.7)/2,y,1.7-x,.01,H-.012,.012,brushed);
  if(i%2===0){
   root.box(-.836,y-.65,2.003,.168,2.87,.095,brushed);
   root.box(-.836,y-.65,1.975,.15,2.864,.007,led,18);
   for(const k of pair)beam([-.836+k*.779,y-.65,2.959],[-.836+k*.779,y-.65,H],.008,edge)
  }
 }
 // Curved stainless island. Its footprint is a swept oval asymmetric
 // about the long axis. Each ring is a profile of the same solid.
 const island=place(0,0,0,-.546);
 const rim=(t,z,inset=0)=>island.p(.31+(3.13-inset)*sin(t),-2.757+(.914-inset)*cos(t)-.692*Math.max(sin(t),0)**2,z);
 const bands=[[0,.103],[.083,.103],[.094,.032],[.406,.032],[.412,.032],[.72,.032],[.725,.032],[.862,.032],[.866,.008],[.91,0],[.92,.007]];
 for(let i=0;i<112;i++){
  const t=i*TAU/112,T=(i+1)*TAU/112;
  const c=[0x706559,brushed,0xb4a48f,0x71665d,0xb5a592,0x776b5f,0xb8a894,0x736454,0xcdc1b0,chrome];
  body(7,()=>{
   for(let j=0;j<bands.length-1;j++){
    const a=bands[j],b=bands[j+1];
    quad(rim(t,...a),rim(T,...a),rim(T,...b),rim(t,...b),c[j],.94+.21*cos(t*8))
   }
   tri(island.p(.31,-2.903,table),rim(t,table,.007),rim(T,table,.007),0xcabbaa);
  });
  if(i%4===0)beam(rim(t,.102,.031),rim(t,.854,.031),.0034,0x72665a,4);
 }
 for(let j=0;j<4;j++){
  const t=.637+j*.018;
  const coords=[[.739,.047],[.739,-.013],[.725,-.041],[.702,-.056],[.675,-.06],[.119,-.06],[.094,-.036],[.085,.052]];
  for(let i=1;i<coords.length;i++)beam(rim(t,...coords[i-1]),rim(t,...coords[i]),.009,j===0?edge:chrome,7);
  beam(rim(t,.739,.039),rim(t,.739,.004),.018,edge,9)
 }
 // A bent blade consists of a central vein and two rolled surfaces. Scale
 // and the number of subdivisions vary from sprouts to mature broad leaves.
 function leaf(f,base,theta,len,width,rise,droop,c,segments,vein=false){
  const ca=cos(theta),sa=sin(theta),[x,y,z]=base;
  const pt=(t,k)=>{
   const across=width*(.85+.22*t)*Math.pow(Math.max(0,sin(PI*t)),.71)*k;
   const d=len*t;
   return f.p(x+ca*d-sa*across,y+sa*d+ca*across,z+rise*t-droop*t*t-Math.abs(across)*.31)
  };
  let last=[pt(0,-1),pt(0,0),pt(0,1)];
  body(9,()=>{
   for(let i=1;i<=segments;i++){
    const r=i/segments,row=[pt(r,-1),pt(r,0),pt(r,1)];
    quad(last[0],row[0],row[1],last[1],c);
    quad(last[1],row[1],row[2],last[2],c,.57);
    if(vein)beam(last[1],row[1],.00065,0xbdc047,3,9);
    last=row;
   }
  })
 }
 const greens=[0x9fba2e,0x779c17,0xc1c83e,0x7a9419,0xa2a526,0xccd452];
 function plant(f,u,v,z,size,age,near=true){
  const tall=size*(.75+.44*rnd()),th=TAU*rnd(),reach=.13*tall;
  const stem=t=>[u+t*reach*cos(th),v+t*reach*sin(th),z+t*tall];
  f.line(stem(0),stem(1),Math.min(.0026,.0009+size*.006),0x8e9e36,4,9);
  const count=near?[2,5,8,4][age]:4;
  for(let i=0;i<count;i++){
   const t=.42+i*.58/(count-1),theta=th+i*2.405+.39*rnd();
   const length=(age===3?.27:near?.49:.66)*tall*(.75+.4*rnd())*(1.3-.4*t);
   const width=length*(age===0?.79:.295+.203*rnd());
   leaf(f,stem(t),theta,length,width,length*(.62+rnd()*.45),length*(.49+.72*rnd()),pick(greens),
    near?[2,3,5,4][age]:2,near&&age===2&&i%2===0)
  }
 }
 // Reusable sample tubes with clear walls, meniscus and a rolled rim.
 function vial(f,x,y,z,r,h,level,c,detail=10){
  f.cap(x,y,z,r,h,glass,17,detail);
  f.ring(x,y,z+h-.002,r*1.073,.0027,chrome,detail);
  f.cap(x,y,z+.001,r*.91,h*level,c,9,detail);
 }
 // Four independent clear humidity chambers. The front and rear hoops
 // include the radiused corners; the covers have no opaque backing.
 function propagation(f,w,d,h,age){
  const W=w/2,D=d/2,R=.046;
  f.box(0,0,w+.012,d+.012,0,.012,edge);
  f.box(0,0,w,d,.012,.032,steel,7,0,chrome);
  f.box(0,0,w-.011,d-.014,.044,.009,black,9);
  const path=[[-W,.043]];
  for(let side of pair)for(let j=0;j<=6;j++){
   const t=(side<0?PI:PI/2)-j*PI/12;
   path.push([side*(W-R)+R*cos(t),h-R+R*sin(t)])
  }
  path.push([W,.043]);
  const arc=(i,v)=>[path[i][0],v,path[i][1]];
  for(let j=1;j<path.length;j++){
   f.face([arc(j-1,-D),arc(j,-D),arc(j,D),arc(j-1,D)],glass,17);
  }
  for(const k of pair){
   for(const v of [k*D,k*(D-.021)]){
    f.bent(path.map(([x,z])=>[x,v,z]),.0029,v===k*D?chrome:0xbdaf98,5);
   }
   const points=path.map(([x,z])=>f.p(x,k*D,z));
   body(17,()=>{
    const centre=f.p(0,k*D,.113);
    for(let i=0;i<points.length;i++)tri(centre,points[i],points[(i+1)%points.length],glass)
   });
   f.box(0,k*D,w,.007,.044,.009,chrome);
   f.box(k*W,0,.006,d,.052,.005,white);
   f.box(k*W,0,.005,d,h-R,.004,chrome);
   f.box(k*(W-.043),0,.008,d,h-.004,.007,brushed);
   f.box(k*(W-.037),0,.012,d*.319,h-.021,.014,steel);
   f.box(0,k*D*.496,w*.644,.044,h-.027,.012,brushed);
   f.box(0,k*D*.496,w*.574,.043,h-.033,.006,led,11);
  }
  for(const k of pair)for(const j of pair){
   f.box(k*(W-.025),j*D,.031,.011,.033,.022,chrome);
   f.box(k*(W-.025),j*D,.018,.013,.039,.009,brushed);
  }
  const nx=[7,6,4,5][age],ny=[5,4,3,2][age],sx=(w-.032)/nx,sy=(d-.03)/ny;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const u=(i-(nx-1)/2)*sx,v=(j-(ny-1)/2)*sy;
   if(age<3){
    f.box(u,v,sx-.002,sy-.002,.053,.024,i%2?0x625949:0x4c4436,9,0,tin);
    f.box(u,v,sx-.009,sy-.009,.077,.0008,soil,6);
    plant(f,u,v,.078,[.024,.107,.193][age],age);
   }else{
    f.cap(u,v,.054,.027,.169,glass,17,12);
    f.cap(u,v,.054,.026,.028,0x836244,9);
    f.cap(u,v,.081,.026,.115,0xd9bc69,17);
    for(let k=0;k<4;k++){
     const X=u+.017*cos(k*PI/2),Y=v+.017*sin(k*PI/2);
     f.bent([[u,v,.209],[X,Y,.166],[u+.012*cos(k),v+.012*sin(k),.115],[X,Y,.089]],.0016,0xdaae63,4,9);
    }
    f.ring(u,v,.202,.028,.007,0xd2b274);
    plant(f,u,v,.203,.154,3);
   }
  }
  if(age===3)for(const j of pair)f.box(0,j*(D-.046),w-.019,.003,.194,.009,chrome);
  // Individual supply and return lines turn down into the work surface.
  for(let i=0;i<2;i++){
   const v=.018+i*.069;
   f.line([W-.007,v,.023],[W+.015,v,.023],.012,edge,8);
   f.bent([[W+.004,v,.024],[W+.037,v,.024],[W+.052,v,.021],[W+.06,v,.013],[W+.066,v,.001]],
    .0068,i?0x488885:0xada178,6);
   f.cap(W+.066,v,0,.012,.005,chrome,7,8);
   f.line([W+.008,v,.023],[W+.022,v,.023],.009,chrome,7)
  }
 }
 propagation(island.sub(.406,-2.607,table),.417,.311,.346,0);
 propagation(island.sub(.998,-2.656,table,-.055),.486,.346,.334,1);
 propagation(island.sub(1.586,-2.862,table),.46,.364,.471,2);
 propagation(island.sub(2.19,-2.887,table,.029),.423,.296,.437,3);

 function bottle(f,x,y,r,h,c=white){
  f.cap(x,y,0,r,h*.74,c,9);
  body(9,()=>connect(oval(...f.p(x,y,0).slice(0,2),r,r,f.p(x,y,h*.74)[2],0,12),
     oval(...f.p(x,y,0).slice(0,2),r*.49,r*.49,f.p(x,y,h*.852)[2],0,12),c));
  f.cap(x,y,h*.85,r*.465,h*.15,0xf1eadb,9);
  f.cap(x,y,h,r*.472,.005,chrome,7,10);
  f.ring(x,y,h*.17,r+.0002,h*.289,0xdfd5c0)
 }
 function flask(f){
  const [x,y,z]=f.p(0,0,0);
  const part=(r,R,h,H,c,m)=>body(m,()=>{
   const row=(radius,t)=>oval(x,y,radius,radius,z+t,0,16);
   connect(row(r,h),row(R,H),c)
  });
  part(.038,.036,.002,.019,glass,17);
  part(.036,.014,.019,.098,glass,17);
  part(.014,.014,.098,.147,glass,17);
  f.ring(0,0,.146,.015,.003);
  part(.036,.025,.003,.055,0xd6bb62,9);
  f.cap(0,0,.054,.025,.002,0xe0ca65,9);
  f.ring(0,0,.001,.037,.003)
 }
 function rack(f){
  for(const k of pair){
   f.box(k*.095,0,.006,.071,0,.069,chrome);
   f.box(0,k*.035,.194,.004,.059,.005,chrome);
   f.box(0,k*.035,.194,.004,.016,.004,steel);
  }
  f.box(0,0,.198,.071,.001,.004,chrome);
  for(let k of [-1,0,1])f.box(0,.031*k,.192,.005,.062,.006,chrome);
  for(let i=0;i<7;i++){
   const u=-.078+.026*i;
   f.box(u-.013,0,.003,.069,.062,.004,white);
   for(const k of pair){
    vial(f,u,.016*k,.005,.009,.088,.43+rnd()*.34,pick([0xc5a87a,0x997954,0xc3c5b6,0xadd4ca]),8)
   }
  }
 }
 const notebook=island.sub(.505,-2.139,table,.024);
 notebook.box(0,0,.23,.166,0,.008,0x906b4b,19);
 notebook.box(-.004,0,.211,.154,.008,.009,0xe7d8be,9,0,0xfff5df);
 notebook.box(-.099,0,.025,.085,.017,.003,brushed);
 for(let j=0;j<8;j++)notebook.box(.002,-.049+.013*j,.15-.003*j,.0015,.0174,.0002,0xc4c2be,9);
 notebook.line([.082,-.056,.022],[.068,.081,.022],.0031,0x8c6b3e,7);
 const tools=island.sub(.9,-2.157,table);
 bottle(tools,0,0,.026,.122,0xe7dfd3);
 tools.bent([[0,0,.125],[0,0,.153],[.004,0,.161],[.024,0,.161]],.0032,white);
 flask(tools.sub(.103,.019));
 rack(tools.sub(.262,-.113,0,-.054));
 for(let i=0;i<5;i++){
  tools.cap(-.106,.044,.012*i,.041,.011,glass,17,18);
  tools.ring(-.106,.044,.012*i+.008,.041,.002,chrome,18);
 }
 // Supply deck at the other end of the island.
 const supplies=island.sub(-1.173,-2.655,table);
 supplies.box(0,0,1.264,.615,0,.027,tin);
 for(let i=0;i<8;i++)for(let j=0;j<3;j++){
  const x=(i-3.5)*.152,y=(j-1)*.182;
  supplies.box(x,y,.144,.156,.027,.1,0x4b4438,9,0,soil);
  plant(supplies,x,y,.128,.135+rnd()*.09,2,false)
 }
 // Seamless low stainless storage with individually inset doors.
 function cabinet(f,w,d,h=.907,doors=3){
  f.box(0,0,w-.036,d-.081,.015,h-.064,edge);
  f.box(0,0,w-.012,d-.015,.079,h-.11,steel);
  f.box(0,0,w+.019,d+.025,h-.041,.041,chrome,7,0,0xc3b4a2);
  const dw=w/doors;
  for(let i=0;i<doors;i++){
   const u=(i+.5)*dw-w*.5;
   f.box(u,d/2,dw-.006,.026,.087,h-.327,brushed);
   f.box(u,d/2,dw-.006,.027,h-.235,.184,steel);
   f.box(u,d/2+.021,dw*.48,.017,h-.094,.013,edge);
   f.box(u,d/2+.021,dw*.48,.019,h-.08,.011,chrome);
   f.box(u+(i%2?-.371:.371)*dw,d/2+.024,.017,.022,h-.491,.192,chrome)
  }
  return f.sub(0,0,h)
 }
 // Lighting tracks, black grow trays, short watering manifolds and
 // successive stages of foliage run the length of each active shelf.
 function crops(f,w,d,tall,count,thick=false){
  f.box(0,0,w,d,0,.037,brushed,7,0,black);
  f.box(0,d/2,w,.015,.009,.021,chrome);
  for(let j=0;j<count;j++){
   const x=w*((j+.5)/count-.5);
   f.box(x,.01,w/count-.028,d*.77,.03,.051,0x605846,9,0,soil);
   for(let i=0;i<(thick?4:2);i++){
    const u=x+((i%2)-.5)*w/count*.462,v=(i<2?1:-1)*d*.182;
    plant(f,u,v,.081,tall*(.67+.38*rnd()),1,false);
   }
   f.box(x,d/2+.01,w/count*.38,.005,.017,.016,j%3?white:0xe3b034,9);
  }
 }
 function growRack(f,w,h,tight=false){
  const d=.521,L=tight?.381:.397;
  for(let k of pair)for(let j of pair)f.box(k*(w/2-.036),j*d*.481,.041,.033,0,h+.025,brushed);
  for(let i=0;i<3;i++){
   const z=.047+i*L;
   const down=f.sub(0,0,z);
   crops(down,w-.087,d-.036,.153,6,tight);
   down.box(0,0,w-.034,d+.018,L-.042,.035,chrome);
   down.box(0,.165,w-.112,.086,L-.049,.014,led,11);
   down.box(0,-.18,w-.112,.067,L-.048,.013,led,11);
  }
  for(let k of pair)f.line([w*.47*k,-.138,h],[w*.47*k,-.138,h+.505],.009,frame)
 }
 function chamber(f,w,s){
  f.box(0,-.382,w,.823,.045,2.419,brushed);
  f.box(0,.004,w-.022,.059,.107,2.347,0x473f37);
  f.box(0,-.036,w-.046,.777,.012,.14,tin);
  f.box(0,-.009,w+.012,.739,2.144,.374,brushed,7,0,chrome);
  f.box(0,.317,w-.076,.074,2.112,.049,chrome);
  f.box(0,.337,w-.168,.046,2.11,.013,led,11);
  for(let i=0;i<3;i++){
   const z=.359+i*.566;
   crops(f.sub(0,.148,z),w-.156,.387,.26,6);
   f.box(0,.141,w-.152,.455,z+.49,.053,brushed);
   f.box(0,.172,w-.208,.265,z+.483,.009,led,11);
  }
  for(let j of pair){
   const x=j*(w/2-.061);
   f.box(x,.212,.121,.492,.124,2.35,brushed);
   f.box(x,.467,.014,.014,.16,2.211,chrome);
   f.box(w*.227*j,.39,w*.436,.107,.128,.212,steel);
   f.box(.029*j,.392,.04,.102,.331,1.819,brushed);
   f.box(.099*j,.468,.025,.044,.829,.524,chrome);
   f.face([[.042*j,.391,.287],[x,.391,.287],[x,.391,2.181],[.042*j,.391,2.181]],0xc4bdb4,17);
  }
  f.box(0,.412,.084,.035,.311,1.83,edge);
  f.box(-w*.384,.392,.278,.049,2.256,.153,black);
  f.label(s,-w*.384,.422,2.332,.195,.078,0xe9eee8);
  for(let j=0;j<7;j++)f.box(.358,.373,w*.427,.018,2.251+j*.024,.009,tin)
 }
 const [backwall,L]=between([3.12,-17.622],[4.971,-12.933]);
 for(let i=0;i<2;i++)chamber(backwall.sub((i-.5)*L*.5,0),L/2-.027,'0'+(i+1));
 backwall.box(0,.409,.178,.253,0,2.537,0x5e554c);
 backwall.box(0,.566,.17,.071,.926,.471,frame);
 for(let i=0;i<3;i++)backwall.box(-.04+.04*i,.609,.025,.013,1.263,.021,i?0x68bf90:0xfac560,18);
 // Bank to camera right. The first rack and hanging task light enter the
 // edge of the reference; the sink and supply side can be walked around.
 for(let i=0;i<5;i++){
  const s=place(4.051,-6.895+i*2.162,0,PI*.5);
  const work=cabinet(s,2.151,.862,.906,4);
  if(i===0||i===3){
   const shelves=work.sub(0,-.046,.244);
   growRack(shelves,2.112,1.208,true);
   for(const k of pair)for(let j of pair)work.box(k*1.02,-.046+j*.249,.04,.034,0,.253,brushed);
   for(let b=0;b<9;b++)bottle(work,-.905+b*.153,.139,.037,.117+.04*rnd(),b%2?0xb4af9d:0x80725f)
  }else{
   for(let j=0;j<3;j++){
    const B=work.sub(-.701+.701*j,-.266,.735);
    B.box(0,0,.697,.426,0,.864,edge);
    B.box(0,.221,.692,.022,.01,.844,brushed);
    B.box(.088,.254,.303,.036,.046,.022,chrome);
    B.box(0,0,.637,.119,-.017,.018,led,11);
   }
   if(i===2||i===4){
    work.box(0,0,.726,.552,0,.018,chrome);
    work.box(0,0,.672,.495,.018,.004,edge);
    work.box(0,0,.621,.443,.022,.003,0x54565a);
    work.cap(0,.024,.025,.033,.004,chrome);
    work.bent([[0,-.334,0],[0,-.334,.241],[0,-.326,.292],[0,-.277,.347],[0,-.164,.349],[0,-.111,.318],[0,-.084,.251]],.017,chrome,9);
    for(let k of pair){
     work.cap(.144*k,-.338,0,.035,.031,chrome);
     work.line([.144*k,-.337,.038],[.144*k,-.226,.057],.012,brushed);
     bottle(work,.66*k,.002,.055,.208)
    }
   }else{
    for(let j=0;j<5;j++){
     rack(work.sub(-.665+.324*j,.066));bottle(work,-.62+.317*j,-.176,.051,.197)
    }
   }
  }
 }
 const work=cabinet(place(4.485,-10.727,0,PI/2),1.697,.931,.91);
 for(let j=0;j<7;j++)bottle(work,-.654+j*.198,.029,.058,.238+.115*rnd(),j%3?0xbdb9ad:0x443a31);
 work.box(.48,.087,.574,.527,0,.31,brushed);
 work.box(.48,.365,.311,.032,.049,.193,black);
 work.box(.36,.387,.052,.022,.094,.007,0x76c8ce,18);
 // Secondary station with a binocular microscope beyond the island.
 function microscope(f){
  f.box(0,0,.221,.292,0,.032,white,9);
  f.cap(0,-.104,.03,.02,.314,edge);
  f.box(0,-.024,.066,.196,.243,.063,steel);
  f.box(0,.044,.148,.128,.289,.043,white,9);
  f.cap(0,.05,.162,.042,.094,black);
  f.cap(0,.05,.149,.032,.018,chrome);
  f.cap(0,.05,.031,.041,.009,white,18);
  for(const k of pair){
   f.line([k*.033,0,.282],[k*.033,.101,.415],.032,white,8);
   f.line([k*.033,.093,.399],[k*.033,.141,.457],.022,black,8);
   f.line([k*.095,-.044,.236],[k*.047,-.044,.236],.036,frame,9)
  }
 }
 function stool(f){
  f.shade(0,0,.526,.526);
  f.cap(0,0,.068,.037,.573,chrome);
  f.cap(0,0,.185,.048,.252,black);
  f.cap(0,0,.614,.189,.038,brushed,7,20);
  f.cap(0,0,.65,.196,.044,0x524943,9,20);
  for(let i=0;i<5;i++){
   const q=f.sub(0,0,0,TAU*i/5);
   q.line([0,0,.141],[.272,0,.063],.023,steel,4);
   q.cap(.277,0,.007,.034,.064,black,9,6)
  }
 }
 const lab=place(.318,-10.44,0,-.16);
 const counter=cabinet(lab,3.238,1.02,.925,6);
 microscope(counter.sub(.72,.062,0,2.514));
 microscope(counter.sub(-.715,-.072,0,.504));
 for(let i=0;i<3;i++){
  rack(counter.sub(-.304+.334*i,.136));
  bottle(counter,-.36+.271*i,-.178,.054,.173)
 }
 for(const k of pair)stool(lab.sub(.77*k,-.904*k));
 stool(island.sub(1.181,-4.013));
 const specimen=island.sub(1.195,-3.471,table);
 specimen.cap(0,0,0,.064,.014,0x80646f);
 specimen.cap(0,0,.014,.063,.023,glass,17);
 specimen.ring(0,0,.033,.063,.005);
 plant(specimen,0,0,.016,.097,1);
 // Return wall, paired sliding doors and recessed culture cabinet.
 const south=place(0,3.916,0,PI);
 south.box(0,.119,2.576,.181,0,2.541,frame);
 for(let k of pair){
  const door=south.sub(k*.615,.229);
  door.box(0,0,1.212,.091,.009,2.454,brushed);
  door.box(0,.046,1.039,.046,.112,2.206,0x777f80,13);
  door.box(0,.075,1.034,.009,.959,.113,0xe2ded1);
  door.line([-k*.493,.122,.904],[-k*.493,.122,1.356],.023,chrome,7);
  for(let z of [.93,1.33])door.line([-k*.493,.063,z],[-k*.493,.127,z],.023,chrome)
 }
 south.box(0,.148,.397,.088,2.615,.166,0x297355,18);
 south.label('EXIT',0,.199,2.698,.243,.103);
 south.box(1.843,.176,.859,.161,1.268,.384,0x54483e);
 south.label('PLANT RESEARCH',1.843,.268,1.508,.722,.097);
 south.label('LABORATORY',1.843,.268,1.366,.494,.081);
 chamber(south.sub(3.674,.854),2.212,'03');
 const wash=cabinet(south.sub(-2.477,.583),1.802,.832,.946,3);
 for(let j=0;j<4;j++)bottle(wash,-.523+j*.192,.123,.063,.291);
 microscope(wash.sub(.451,-.02));
 // The deep courtyard has its own sky, earth, paved path, exterior ring
 // and foliage. Only small, unobstructed woodland sections of the plate
 // are sampled on distant screens behind the modeled trees.
 root.box(0,-8,47,64,-.413,.15,0x715f41,6);
 root.box(0,-8,47,64,14,.09,0xf7ead3,18);
 for(let k of pair){
  root.box(23.4*k,-8,.06,64,-.31,14.42,0xf4e5c9,18);
  root.box(0,-8+31.92*k,47,.06,-.31,14.42,0xf4e5c9,18)
 }
 const far=([x,y])=>[x*1.62,(y+6)*1.62-6];
 const patch=[[4,71,4,177],[88,137,5,168],[8,72,4,173],[93,134,9,155]];
 for(let j=0;j<13;j++){
  const a=far(perimeter[j]),b=far(perimeter[j+1]);
  const [f,w]=between(a,b);
  const [i,I,y,Y]=patch[j%patch.length];
  const uv=j%2?[[I,y],[i,y],[i,Y],[I,Y]]:[[i,y],[I,y],[I,Y],[i,Y]];
  f.box(0,-.029,w+.031,.041,-.304,5.24,0x8b8143,9);
  screenPanel('media/pa/pa-brochure-35.webp',[[...a,4.917],[...b,4.917],[...b,-.277],[...a,-.277]],uv.map(([x,y])=>[x/702,y/340]))
 }
 // Upper gallery glimpsed through the autumn trees across the courtyard.
 const path=t=>[1.521-10.8*cos(t),-11.07-10.8*sin(t)];
 for(let i=0;i<17;i++){
  const [f,w]=between(path(.17+i*.089),path(.17+(i+1)*.089));
  f.box(0,-.26,w+.073,.512,.038,2.692,0x696353,13);
  f.box(0,0,w+.143,.691,2.703,.299,0xd9cfc1);
  f.box(0,.176,w+.083,.397,2.932,.151,0xf6ead6,18);
  f.box(-w/2,.034,.044,.302,.015,2.694,0x62523e);
  f.box(0,.014,w+.084,.086,1.683,.031,0x453e37);
  f.box(0,.014,w+.087,.089,.694,.089,edge);
  if(i%3===0)f.box(-w/2,.151,.151,.261,0,2.731,0xc9bda1);
 }
 const grove=[[-7.25,.12],[-6.4,-5.74],[-5.75,-10.839],[-5.074,-12.98],
   [-3.443,-14.681],[-2.49,-16.026],[-1.971,-17.863],[-.632,-19.25],[1,-18.946],[1.56,-20.312]];
 for(const [x,y] of grove){
  const c=pick([0x6e4e32,0x5a422e,0x55412d]);
  // A staggered outer canopy softens the distant tree line and creates
  // parallax as the visitor moves parallel to the glass.
  for(let i=0;i<4;i++){
   const scale=1.045+.31*rnd(),X=x*scale,Y=(y+6)*scale-6;
   api.tree(X+rnd()*.34,Y-rnd()*.74,.306+.201*rnd());
  }
  const apex=[x-.134+rnd()*.53,y+.171,3.42];
  beam([x,y,-.321],apex,.092,c,7,9);
  for(let j=0;j<6;j++){
   const t=j*2.4,d=1.1+rnd()*.738,z=1.25+rnd()*2.11;
   const start=apex.map((a,i)=>i===0?(x+a)/2:i===1?(y+a)/2:z*.79);
   const end=[x+cos(t)*d,y+sin(t)*d,z+.945];
   beam(start,end,.027,c,4,9);
   const palette=[0xa58821,0xada640,0x7d8335,0xe39635,0xd5ac2e,0x92672c];
   for(let k=0;k<21;k++){
    const base=[end[0]+rnd()*.75-.36,end[1]+rnd()*.75-.36,end[2]+rnd()*.92-.72];
    leaf(root,base,TAU*rnd(),.134,.072,.081,.159,pick(palette),2)
   }
  }
  for(let j=0;j<35;j++){
   const a=TAU*rnd(),r=rnd()*.817;
   leaf(root,[x+r*cos(a),y+r*sin(a),.3*rnd()],a,.517,.104,.697,.64,pick([0x677c28,0x4e6325,0x8f932d]),2)
  }
 }
}
