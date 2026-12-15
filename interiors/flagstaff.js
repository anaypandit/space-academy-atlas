// Northern Arizona University. The two camera fits use the perpendicular
// wall vanishing points in the published drawings. Units are metres.
// Every fixture, instrument and workstation is a solid in room coordinates.
const {sin,cos,PI}=Math, tau=2*PI;
const graphite=0x242933, alloy=0xa6afbe, trim=0x4c505b, soot=0x14171c, ivory=0xedece6;
const az17='media/az/az17.webp', az18='media/az/az18.webp';

function workshop(api,src){
 const {quad,tri,rect,slab,axis,azBeam,withFinish,screenPanel,signage,disk,marks}=api;
 const [w,h]=src===az17?[1920,1090]:[1536,1024];
 const box=(x,y,dx,dy,z,dz,col,finish=9,a=0,top=col)=>withFinish(finish,()=>{
  slab(x,y,dx,dy,z,dz,col,a,top);
  if(dz>0&&z>0)quad(...rect(x,y,dx,dy,a,z),col);
 });
 const panel=(p,col,m=9)=>withFinish(m,()=>quad(...p,col));
 const rod=(a,b,r,c,m=9,n=5)=>withFinish(m,()=>azBeam(a,b,r,c,n));
 const cap=(x,y,z,r,d,c,m=9,n=12)=>withFinish(m,()=>disk(x,y,r,r,z,d,c,0,c,n));
 // A small frame maps a fixture's working side (+v) to world space.
 function frame(x,y,z=0,a=0){
  const p=(u,v,h)=>axis(x,y,u,v,a,z+h);
  const b=(u,v,dx,dy,h,dz,c,m=9,A=0,top=c)=>{const [X,Y,Z]=p(u,v,h);box(X,Y,dx,dy,Z,dz,c,m,a+A,top)};
  const line=(u,v,r,c,m=9,n=5)=>rod(p(...u),p(...v),r,c,m,n);
  const plate=(poly,c,m=9)=>panel(poly.map(q=>p(...q)),c,m);
  const circle=(u,v,h,r,d,c,m=9,n=12)=>cap(...p(u,v,h),r,d,c,m,n);
  const text=(s,u,v,h,dx,dy,c=ivory)=>signage(s,...p(u,v,h),dx,dy,a,c);
  const pic=(points,uv)=>screenPanel(src,points.map(q=>p(...q)),uv.map(([i,j])=>[i/w,j/h]));
  const face=(u,v,h,dx,dz,uv)=>pic([[u-dx/2,v,h+dz/2],[u+dx/2,v,h+dz/2],[u+dx/2,v,h-dz/2],[u-dx/2,v,h-dz/2]],uv);
  const sub=(u,v,h=0,A=0)=>frame(...p(u,v,h),a+A);
  const shadow=(u,v,rx,ry,power=.55)=>{const [X,Y]=p(u,v,0);marks.push([X,Y,rx,ry,power,a])};
  // Turned components whose spindle runs along the local y axis.
  const hub=(u,v,z,r,d,c,m=9,n=12)=>{
   const o=p(u,v+d,z);
   let prev;
   withFinish(m,()=>{for(let j=0;j<=n;j++){
    const t=j*tau/n,U=u+r*cos(t),H=z+r*sin(t),q=[p(U,v,H),p(U,v+d,H)];
    if(prev){quad(prev[0],q[0],q[1],prev[1],c);tri(prev[1],q[1],o,c)}
    prev=q;
   }});
  };
  const wire=(a,b,c,d,r,col,n=10)=>{
   let last=a;
   for(let j=1;j<=n;j++){
    const t=j/n,k=1-t;
    const next=a.map((num,i)=>num*k*k*k+3*b[i]*k*k*t+3*c[i]*k*t*t+d[i]*t*t*t);
    line(last,next,r,col,9,4);last=next;
   }
  };
  return {p,b,line,plate,circle,text,pic,face,sub,hub,wire,shadow};
 }
 // Upholstered swivel chair with five castors, adjustable arms and
 // a swept, segmented back. Seats in both rooms use the same proportions.
 function chair(f,near=true,tall=false){
  const {b,line,plate,circle,shadow}=f, h=tall?.615:.45;
  shadow(0,0,.58,.64,.55);
  circle(0,0,.069,.047,h-.065,trim,7,8);
  circle(0,0,.115,.057,h*.53,soot,9,8);
  for(let i=0;i<5;i++){
   const leg=f.sub(0,0,0,tau*i/5);
   leg.line([0,0,.137],[.284,0,.076],.022,graphite,9,4);
   leg.circle(.284,0,.009,.035,.055,soot,9,7);
   if(near)leg.hub(.283,-.026,.036,.035,.05,soot,9,8);
  }
  b(0,.007,.426,.432,h-.06,.064,soot);
  b(0,.005,.475,.458,h,.058,0x32353a);
  const spine=(t,u)=>[u*(.229+.022*t),.185+.153*t-.047*cos(5*t)-.049*u*u,h+.014+.597*t-.019*t*u*u];
  const rows=near?7:3,cols=near?5:2;
  for(let n=0;n<rows;n++)for(let j=0;j<cols;j++){
   const l=j*2/cols-1,r=l+2/cols,t=n/rows,T=(n+1)/rows;
   plate([spine(t,l),spine(t,r),spine(T,r),spine(T,l)],0x272932);
  }
  for(let k of [-1,1]){
   for(let i=0;i<rows;i++)line(spine(i/rows,k),spine((i+1)/rows,k),.016,0x38383b,9,4);
   line([.164*k,.07,h-.026],[.261*k,.078,h+.198],.019,soot,9,4);
   b(.262*k,.039,.058,.235,h+.198,.031,0x24242a);
   if(near)line([.114*k,.159,h-.045],[.134*k,.248,h+.213],.021,trim,9,4);
  }
  line(spine(1,-1),spine(1,1),.017,trim,9,5);
  b(0,.273,.416,.042,h+.16,.052,0x34353a);
  if(near){
   for(let u=-.9;u<.91;u+=.09)for(let n=0;n<4;n++){
    const q=t=>{const a=spine(t,u);a[1]+=.005;return a};
    line(q(n*.25),q((n+1)*.25),.00095,0x42444c,9,3);
   }
  }
 }
 return {box,panel,rod,cap,frame,chair};
}

function operations(api){
 const {box,frame,chair}=workshop(api,az17);
 const north=frame(0,-20.5), east=frame(21.62,0,0,PI/2);
 const height=6.42;
 // A plenum above the acoustic ceiling, inset floor tiles and corridor.
 // Cut the last tile row at the observation booth floor.
 const boothEdge=21.74;
 box((boothEdge-2.51)/2,-8.53,boothEdge+2.51,24.04,-.09,.088,0x363a44);
 for(let j=0;j<20;j++)for(let i=0;i<21;i++){
  const left=-2.488+i*1.2,w=Math.min(1.196,boothEdge-left);
  box(left+w*.5,-19.9+j*1.2,w,1.196,-.002,.002,[0x514f56,0x545257,0x525058,0x555359][(i*3+j*7+i*j)%4]);
 }
 box(9.5,-8.5,24.6,24.24,height,.13,0x151a22);
 box(9.53,-20.638,24.4,.19,0,height,0x2b2b33);
 box(-2.61,-8.5,.22,24.21,0,height,graphite);
 box(9.6,3.625,24.24,.25,0,height,0x2f3544);
 for(const [f,left,right] of [[frame(-2.5,0,0,-PI/2),-3.5,20.5],[frame(0,3.5,0,PI),-21.62,2.5]]){
  for(let i=left;i<right-1.43;i+=1.44){
   f.b(i+.72,.03,1.419,.07,.1,height-.15,0x383942);
   f.b(i+.72,.074,1.42,.035,4.84,.052,0xfdb474,18);
  }
  f.b((left+right)/2,.1,right-left,.21,0,.127,soot);
  for(const x of [left+2.5,right-2.1]){
   f.b(x,.134,2.05,.13,0,2.603,0x161820);
   for(let s of [-1,1]){
    f.b(x+s*.475,.209,.937,.068,.02,2.47,0x555760);
    f.b(x+s*.475,.25,.745,.021,1.25,.979,0x304359,13);
    f.line([x+s*.129,.292,.92],[x+s*.129,.292,1.32],.019,alloy,7);
   }
   f.b(x,.14,.49,.08,2.71,.185,0x007451,18);
   f.text('EXIT',x,.185,2.803,.29,.118);
  }
 }
 // Fluted walnut fins and wall lettering around the 14-module screen.
 north.b(9.56,-.01,24.14,.137,0,height,0x42414a);
 north.b(9.56,.081,24.14,.084,0,.13,soot);
 north.b(9.56,.081,24.14,.086,5.46,.94,0x464959);
 north.b(10.32,.144,13.93,.22,.05,5.61,0x242834);
 north.b(10.32,.264,13.91,.058,4.664,.039,0x131620);
 north.text('A N A L Y Z E   ·   S O L V E   ·   L A U N C H',10.39,.312,5.108,10.72,.459,0xe5f3ff);
 for(let [x,w] of [[1.864,1.681],[19.044,1.945]]){
  north.b(x,.13,w,.21,0,5.445,0x5d311f,19);
  for(let i=0;i<26;i++)north.b(x+w*((i+.5)/26-.5),.247,w/26-.012,.071,0,5.435,[0x85502d,0x804727,0x77452a][i%3],19);
  north.b(x,.265,w,.084,5.349,.054,0xffae67,18);
  for(let i=0;i<10;i++)north.b(x,.284,w,.002,5.29-i*.044,.045,0xcc804d-i*0x070407,19);
  // Relief insignia: silver rim with a recessed, three-sided core.
  const q=north.sub(x,.298,2.625),s=.511;
  api.withFinish(9,()=>{
   const apex=q.p(0,.019,.66);
   for(let k of [-1,1]){
    const left=q.p(k*s,.019,-.47),mid=q.p(0,.08,-.177);
    api.tri(left,apex,mid,k<0?0x435975:0x0a1929);
    q.line([k*s,.015,-.47],[0,.015,.66],.022,ivory,7);
    q.line([k*s,.019,-.47],[0,.071,-.177],.018,ivory,7);
    api.tri(q.p(k*.254,.081,-.271),q.p(0,.086,.492),q.p(0,.094,-.168),alloy);
   }
  });
 }
 const badge=north.sub(.014,.117,2.648);
 badge.hub(0,0,0,.651,.074,0x145499,9,48);
 badge.text('NASA',0,.111,0,1.052,.315);
 for(let j=0;j<31;j++){
  const th=j*2.4, r=.624*Math.sqrt((j+1)/32);
  badge.hub(r*cos(th),.076,r*sin(th),.009,.024,ivory,18,4);
 }
 for(let j=0;j<42;j++){
  const pt=t=>[.37*cos(t)-.281*sin(t),.102,.431*sin(t)-.161*cos(t)];
  badge.line(pt(tau*j/42),pt(tau*(j+1)/42),.006,ivory,18,4);
 }
 badge.wire([-.695,.09,-.39],[-.124,.12,.07],[.403,.093,.137],[.781,.082,.526],.013,0xe34c37);
 // The individual display tiles each sample the corresponding area in
 // the rendering. Framing the bottom crops above the operators avoids
 // embedding human silhouettes in the LED wall.
 const cuts=[382,500,622,746,850,955,1073,1145];
 const bx=u=>3.34+(u-380)*.018146;
 for(let j=0;j<7;j++){
  const u=cuts[j]+1,U=cuts[j+1]-1,l=bx(u),r=bx(U),x=(r+l)/2;
  const top=a=>363+.078*(a-380), mid=a=>509+.025*(a-380);
  for(let k=0;k<2;k++){
   const z=k?1.15:2.594,H=k?1.44:2.076;
   // Sample a clear telemetry tile in each lower section.
   const ranges=[[384,491],[541,612],[541,653],[707,782],[396,484],[960,1045],[1077,1143]];
   const [a,b]=ranges[j];
   const uv=k?[[a,mid(a)+3],[b,mid(b)+3],[b,596],[a,596]]:[[u,top(u)],[U,top(U)],[U,mid(U)-1],[u,mid(u)-1]];
   north.b(x,.293,r-l+.034,.069,z,H,soot);
   north.face(x,.333,z+H*.5,r-l,H-.027,uv);
  }
 }
 // Side observation booth. An actual second room is visible through
 // the glazed wall, with its own mullions, worktops, and light baffles.
 east.b(-19.825,0,1.35,.19,0,height,0x302f35);
 east.b(-5.414,0,17.848,.15,0,height,0x313343);
 east.b(-8.5,0,24,.23,4.114,2.3,0x494957);
 east.b(-8.5,.142,24,.183,4.125,.664,0x77462c,19);
 east.b(-8.5,.226,24,.022,4.81,.041,0xfbb776,18);
 for(let j=0;j<94;j++)east.b(-20.4+j*.253,.243,.019,.017,4.13,.65,0x4c2f24);
 east.b(-10.2,.092,8.38,.135,.15,3.916,0x222738);
 east.b(-10.2,.17,8.38,.018,2.918,.036,0x34394b);
 east.text('U.S. SPACE ACADEMY',-11.51,.191,3.342,5.276,.37);
 east.text('OPERATIONS LAB',-11.51,.191,2.284,4.709,.378);
 east.b(-16.772,-3.78,4.82,7.32,-.113,.113,0x6f7887);
 east.b(-16.772,-3.78,4.82,7.32,4.159,.091,0x465969);
 east.b(-16.772,-7.466,4.945,.124,0,4.159,0xd4e6ec,18);
 for(let i=0;i<4;i++){
  east.b(-18.59+i*1.205,-7.297,1.097,.029,.693,2.632,0xcfdee5,18);
  east.b(-18.59+i*1.205,-7.243,1.107,.067,2.607,.047,0x798993);
 }
 for(let k of [-1,1])east.b(-16.772+k*2.473,-3.7,.207,7.4,0,4.159,0x506375);
 for(let i=0;i<=4;i++){
  east.b(-19.19+i*1.205,-.038,.071,.124,0,4.127,graphite);
  east.b(-19.19+i*1.205,-7.35,.12,.192,0,4.127,0x354451);
 }
 east.b(-16.772,.032,4.836,.093,2.926,.073,trim);
 east.b(-16.772,-.038,4.806,.009,.052,4.05,0x9dbeda,17);
 for(let j=0;j<2;j++){
  east.b(-16.772,-2.05-j*2.025,4.62,.726,.748,.089,0xadb9c8);
  east.b(-16.772,-2.05-j*2.025,3.846,.16,3.901,.062,ivory,10);
  for(let k of [-1,0,1]){
   east.b(-16.772+k*2.119,-2.05-j*2.025,.079,.592,0,.748,trim,7);
  }
  for(let k of [-1,0,1]){
   east.b(-16.772+k*1.372,-2.05-j*2.025,.92,.112,.964,.563,graphite);
   east.b(-16.772+k*1.372,-2.05-j*2.025,.11,.094,.82,.269,trim);
   if(j===1||k===0)chair(east.sub(-16.772+k*1.372,-1.439-j*2.025,0),false);
  }
 }
 // Ceiling acoustic rafts, services, inset light panels and the continuous cove.
 for(let j=0;j<19;j++)for(let i=0;i<19;i++){
  const X=-1.798+i*1.26,Y=-19.843+j*1.259;
  box(X,Y,1.233,1.23,6.351,.069,[0x242e40,0x303a48,0x333746,0x283042][(i+j*j)%4]);
  if(i%3===1&&j%2===1){
   box(X,Y,.977,.14,6.315,.041,0x161c25);
   box(X,Y,.883,.07,6.309,.007,0xc1e6ff,18);
  }else if(i%5===2&&j%3===1){
   for(let k=-4;k<=4;k++)box(X,Y+.059*k,.783,.034,6.337,.016,0x151d28);
  }
 }
 for(let i=0;i<5;i++)box(-1.48+i*5.1,-8.5,.305,24,6.213,.151,0x232938);
 for(let i=0;i<5;i++)box(9.53,-18.76+i*5.107,24.09,.27,6.207,.149,0x202937);
 function cove(x,y,L,D){
  box(x,y,L,D,5.432,.939,0x525564);
  box(x,y,L+.127,D+.127,5.471,.092,0xffefe0,11);
  box(x,y,L+.184,D+.184,5.557,.029,0xbfb6aa);
  box(x,y,L+.085,D+.085,5.594,.062,0xa19e9c);
  const n=Math.floor(Math.max(L,D)/1.35);
  for(let j=0;j<n;j++){
   const px=x+(L>D?1:0)*L*((j+.5)/n-.5),py=y+(D>L?1:0)*D*((j+.5)/n-.5);
   box(px,py,.204,.204,5.403,.037,trim);
   box(px,py,.124,.124,5.394,.013,ivory,10);
  }
 }
 cove(7.451,-12.75,14.052,.897);
 cove(14.493,-5.002,.918,16.393);
 cove(.42,-5.002,.883,16.393);
 cove(7.451,2.776,13.99,.897);
 // Monitor shell, neck, feet and glass. Each station can be seen from behind.
 const images=[
  [[83,753],[321,738],[321,858],[83,907]],
  [[348,733],[560,721],[560,833],[348,851]],
  [[737,727],[907,722],[907,827],[737,829]],
  [[1411,691],[1497,685],[1497,757],[1411,761]],
  [[1288,696],[1393,690],[1393,759],[1288,772]],
  [[856,421],[948,426],[948,506],[856,505]],
  [[508,382],[736,395],[736,506],[508,499]]
 ];
 function display(f,width,img,near){
  const {b,face,wire}=f;
  b(0,0,.21,.154,0,.017,graphite);
  b(0,-.024,.073,.044,.015,.277,trim);
  b(0,-.023,.249,.119,.164,.228,0x242732);
  b(0,.049,width,.057,.096,.372,0x10151d);
  b(0,.079,width-.02,.008,.11,.343,0x15334f,18);
  face(0,.084,.282,width-.023,.34,images[img]);
  if(near){
   b(.422*width,.082,.009,.008,.101,.0039,0x81cbdd,10);
   b(.354*width,.0815,.045,.009,.101,.0028,0x394147);
   for(let i=-7;i<=7;i++)b(.019*i,-.005,.01,.061,.418,.022,0x364050);
   wire([-.065,-.086,.166],[-.104,-.106,.025],[.082,-.204,.08],[.009,-.194,0],.005,0x161921,8);
  }
 }
 function input(f,near){
  f.b(-.015,0,.46,.145,0,.012,0x323745);
  if(near){
   for(let j=0;j<5;j++)for(let i=0;i<16;i++){
    if(j===4&&i>2&&i<9)continue;
    f.b(-.218+i*.0268+(i===2&&j===4?.08:0),.026*j-.052,i===2&&j===4?.184:.023,.021,.012,.0035,i>12?0x282a35:0x20242a);
   }
  }
  f.b(.304,0,.167,.187,.001,.003,0x404552);
  f.b(.311,-.006,.053,.095,.004,.02,0x20252d);
  if(near)f.b(.31,-.032,.006,.021,.024,.003,0x969dac);
 }
 function bank(x,y,w,index,near=false,pair=false){
  const f=frame(x,y),desk=.765;
  f.b(0,0,w,1.039,.684,.081,0x79787a,9,0,index%2===0?0xc0b8b0:0xb4b1b0);
  f.b(0,-.477,w-.019,.067,.082,.589,0x464750);
  f.b(0,-.458,w-.048,.012,.655,.118,0x292d38);
  for(let k of [-1,1]){
   const u=k*(w/2-.237);
   f.b(u,.044,.361,.849,.028,.657,trim);
   f.b(u,.044,.313,.8,0,.055,soot);
   for(let j=0;j<3;j++){
    f.b(u,.473,.329,.021,.081+j*.193,.18,0x383a42);
    if(near)f.b(u,.492,.131,.026,.211+j*.193,.013,0x989799,7);
   }
   f.shadow(u,.027,.397,.861);
  }
  const ds=pair?[[ -1.41,-.133,-.467,.534,2],[-.758,-.276,-.04,.709,4],[-.079,-.279,0,.626,3],[.626,-.275,.022,.743,0],[1.305,-.23,.231,.616,2]]:
    [[-.891,-.174,-.386,.675,index%2?5:0],[0,-.309,0,1.081,[1,4,3,6][index%4]],[.887,-.175,.365,.667,(index+2)%5]];
  for(const [u,v,a,dx,img] of ds)display(f.sub(u,v,desk,a),dx,img,near);
  for(let seat of pair?[-.654,.882]:[0]){
   input(f.sub(seat,.218,desk,.019*(index%3-1)),near);
   const X=seat+.018,Y=.842+index%3*.09,angle=.106*(index%4-1.5);
   chair(f.sub(X,Y,0,angle),near);
  }
  if(index%2===0){
   f.circle(w*.5-.18,.106,desk,.053,.122,0xbdb8ad,9,10);
   f.circle(w*.5-.18,.106,desk+.122,.046,.002,0x3c271a,9,10);
  }
  if(near){
   f.b(-.406,.238,.077,.151,desk,.012,graphite,9,.11);
   f.b(-.406,.238,.071,.142,desk+.012,.003,0x152639,13,.11);
   f.b(w*.5-.4,-.42,.147,.168,desk,.294,0x56585f,7);
   for(let j=0;j<5;j++)f.b(w*.5-.4,-.332,.089,.008,desk+.043+j*.017,.006,graphite);
  }
 }
 bank(.845,-3.645,3.16,0,true);
 bank(5.062,-3.677,3.819,3,true,true);
 box(2.787,-4.027,.5,1.244,.003,1.054,0x3c404b,9,0,0x575962);
 box(2.787,-4.027,.462,1.16,1.06,.025,graphite);
 // Clear cross aisles separate the banks of consoles. Starts are offset
 // between rows, preserving the visual cone to the front of the lab.
 let id=1;
 for(const [y,centers] of [[-7.19,[1.65,5.41,9.8,13.2,17.83]],[-10.824,[.09,3.81,7.91,11.58,15.54,19.7]],[-14.656,[1.4,4.95,8.77,12.32,16.19,19.6]],[-17.806,[.1,3.86,8.42,12.39,16.92]]]){
  for(const x of centers)bank(x,y,3.08,id++);
 }
 // The side wall carries the secondary data panels and return-air grilles.
 for(const [f,spans] of [[frame(-2.5,0,0,-PI/2),[2.2,9.3,15.04]],[frame(0,3.5,0,PI),[-14.34,-7.77,-2.84]]]){
  for(const [j,x] of spans.entries()){
   const wall=f.sub(x,.104,0);
   wall.b(0,.055,3.803,.124,.132,3.407,0x232933);
   wall.b(0,.121,3.764,.015,3.277,.017,0x9acef1,18);
   wall.text(j===0?'MISSION OPERATIONS':j===1?'ORBITAL TRACKING':'TELEMETRY',0,.149,2.989,2.019,.159);
   for(let d=0;d<2;d++){
    wall.b((d-.5)*1.685,.142,1.678,.071,1.273,1.092,0x0e131b);
    wall.face((d-.5)*1.685,.183,1.817,1.611,1.027,images[[[0,1],[4,6],[5,0]][j][d]]);
   }
   for(let k=-6;k<=6;k++)wall.b(0,.124,2.576,.023,.653+.043*k,.026,0x424651);
   for(let side of [-1,1]){
    wall.b(1.879*side,.117,.108,.093,.139,3.412,0x76553b,19);
    wall.b(1.802*side,.149,.012,.026,.143,3.39,0xd0996a,18);
   }
  }
 }
 for(let i=0;i<3;i++){
  const f=frame(11.2+i*3.26,1.486);
  f.b(0,0,3.051,.704,0,.1,graphite);
  f.b(0,0,3.15,.787,.096,.81,0x4a4c55);
  f.b(0,0,3.192,.835,.91,.06,0xc4bfb3);
  display(f.sub(0,-.086,.97),.818,i,false);
  chair(f.sub(-.027,.733,0,.1),false);
 }
}

export const rooms=[
 {site:'flagstaff',photo:2,title:'Mission operations room',eye:[0,0,1.68],target:[5.343,-8.453,1.68],
  fov:70.1,shift:.0569,fill:1,floor:0,ceiling:5.33,bounds:[-2.48,-20.5,21.62,3.49],build:operations},
 {site:'flagstaff',photo:3,title:'CubeSat engineering laboratory',eye:[0,0,1.565],target:[7.28152,-6.85415,1.565],
  fov:52.6226,shift:-.30273,fill:1,floor:0,ceiling:3.41,bounds:[-3.39,-8.29,7.92,3.89],build:cubesats}
];

// CubeSat laboratory. A transparent clean bench, vacuum vessel and static-
// dissipative work mats sit on the far and near sides of the service aisle.
function cubesats(api){
 const {box,frame,chair,cap,rod}=workshop(api,az18);
 const north=frame(0,-8.30),east=frame(7.96,0,0,PI/2);
 const west=frame(-3.40,0,0,-PI/2),south=frame(0,3.90,0,PI);
 const white=0xe5e6e4,steel=0x8c9299,blue=0x3979c1,black=0x24272f,gold=0xe7b75c;
 const hide=0x555961,veneer=0xc99157;
 const H=3.79,top=.795;
 // Suspended CLT roof between powder-coated steel I beams.
 box(2.28,-2.2,11.57,12.44,-.076,.075,0x787877);
 box(2.28,-2.2,11.57,12.44,H,.12,veneer,19);
 for(let j=0;j<13;j++)for(let i=0;i<12;i++){
  box(-2.96+i*.956,-7.825+j*.946,.953,.943,-.001,.001,[0xa2a1a2,0xaaa7a4,0xa8a59e][(i+j*j)%3]);
 }
 for(let j=0;j<65;j++)box(-3.3+j*.174,-2.2,.004,12.23,3.779,.012,0x976b42,19);
 for(let j=0;j<5;j++){
  const y=-8.125+j*2.91;
  box(2.29,y,11.33,.106,3.462,.324,black);
  box(2.29,y,11.33,.303,3.457,.038,0x2f2f31);
  box(2.29,y,11.33,.303,3.744,.04,0x2b2928);
  for(let i=0;i<5;i++){
   const x=-2.457+i*2.192;
   box(x,y+.515,1.866,.122,3.078,.087,0x626367,7);
   box(x,y+.515,1.835,.105,3.072,.008,0xfffedb,18);
   for(let k of [-1,1])rod([x+.721*k,y+.515,3.152],[x+.721*k,y+.515,3.789],.009,alloy,7);
  }
 }
 for(const [f,u0,u1] of [[north,-3.4,7.96],[west,-3.9,8.3],[south,-7.96,3.4]]){
  f.b((u0+u1)*.5,-.077,u1-u0,.152,0,H,0xb4b1a7);
  const n=Math.round((u1-u0)/1.2),dx=(u1-u0)/n;
  for(let i=0;i<n;i++){
   f.b(u0+(i+.5)*dx,.009,dx-.008,.02,.067,H-.068,0xe0ded5);
   if(i%3===0){
    f.b(u0+(i+.5)*dx,.09,.301,.167,0,3.5,0x383438);
    f.b(u0+(i+.5)*dx,.194,.361,.073,0,3.5,0x3c3c40,7);
    for(let side of [-1,1])f.b(u0+(i+.5)*dx+side*.204,.063,.027,.049,0,3.521,steel,7);
   }
   if(i%3===1){
    f.b(u0+(i+.55)*dx,.035,.021,.022,1.093,2.67,steel,7);
    f.b(u0+(i+.55)*dx,.043,.111,.058,1.047,.143,hide);
    for(let s of [-1,1])f.hub(u0+(i+.55)*dx+s*.022,.075,1.12,.018,.014,black,9,6);
   }
  }
  f.b((u0+u1)*.5,.057,u1-u0,.12,0,.092,0x60606a);
 }
 // Frosted sidelights and storage on the walls behind the initial view.
 for(const f of [west.sub(-1.46,.31,0),south.sub(-4.76,.31,0)]){
  f.b(0,0,2.14,.152,0,2.726,graphite);
  for(let k of [-1,1]){
   f.b(.5*k,.094,.984,.059,.013,2.634,0x90999b,7);
   f.b(.5*k,.142,.806,.037,.889,1.621,0x8ba0b2,18);
   f.b(.5*k,.171,.808,.023,1.421,.099,white);
   f.line([.091*k,.19,.995],[.091*k,.19,1.32],.016,alloy,7);
  }
  f.b(0,.031,.422,.122,2.831,.17,0x167054,18);
  f.text('EXIT',0,.106,2.915,.238,.109);
 }
 // Workstation status boards next to each entrance.
 for(const f of [west.sub(.224,.29,0),south.sub(-2.854,.29,0)]){
  f.b(0,0,.694,.056,1.074,.923,graphite);
  f.b(0,.039,.658,.024,1.092,.887,ivory);
  f.b(0,.056,.638,.019,1.823,.142,0x19385a);
  f.text('CUBESAT LAB',0,.069,1.893,.482,.069);
  f.b(0,.054,.548,.015,1.386,.357,0xb9cde3);
  f.face(0,.065,1.562,.535,.344,[[741,210],[866,202],[866,264],[741,269]]);
  f.b(0,.056,.611,.022,1.259,.031,0xca9535);
  for(let j=0;j<5;j++)f.b(0,.057,.483-.024*j,.019,1.204-j*.015,.004,trim);
  f.b(.526,.039,.116,.103,1.017,.238,black);
  f.b(.526,.095,.067,.009,1.209,.018,0x3fc5a9,18);
  for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)f.b(.526+k*.028,.094,.019,.009,1.104-j*.024,.014,hide);
 }
 // East window fins, recessed sill and the San Francisco Peaks.
 east.b(-2.20,-.071,12.43,.138,0,1.235,white);
 east.b(-2.20,.076,12.43,.272,1.221,.075,0xced0d4);
 east.b(-2.20,.052,12.43,.166,0,.083,hide);
 east.b(-2.20,-.046,12.43,.234,3.238,.525,0x363438);
 east.b(-2.20,.095,12.43,.141,3.247,.056,0x57575f,7);
 east.b(-6.925,-.043,2.751,.149,1.235,2.124,white);
 east.b(2.818,-.043,2.193,.149,1.235,2.124,white);
 for(let i=0;i<=5;i++){
  const u=-5.54+i*1.454;
  east.b(u,.027,.066,.136,1.266,1.993,0x20252c);
  east.b(u+.018,.106,.021,.019,1.273,1.96,0x626876,7);
  if(i<5)east.b(u+.727,-.022,1.406,.007,1.268,1.983,0x9eaeb6,17);
 }
 // Distant mountain skyline sits behind closer, dimensional pine crowns.
 // Only the landscape portion of NAU's window view is sampled.
 east.b(-7,-16.08,48,.102,-.87,17,0x9dc1e7,9);
 east.b(-7,-16.003,48,.051,-.95,3.772,0x779177,9);
 east.b(-7,-7.88,48,15.76,-.773,.571,0x57675d);
 // Texture islands stop at the window mullions in the source drawing.
 // This avoids baking a duplicate set of mullions into the skyline.
 for(let k=-1;k<=2;k++){
  const start=-16.415+k*9.73;
  east.b(start+4.865,-15.97,9.73,.027,2.462,3.948,0xaac8ee,9);
  for(const [a,b,left,right,t,T] of [[0,.38,1013,1198,99,81],[.38,.86,1224,1464,80,54],[.86,1,1494,1533,53,48]]){
   const middle=(a+b)*.5;
   const u=k%2?1-middle:middle;
   const top0=[left,t],top1=[right,T],bottom0=[left,283],bottom1=[right,283];
   east.face(start+9.73*u,-15.948,4.436,(b-a)*9.73,3.942,k%2?[top1,top0,bottom0,bottom1]:[top0,top1,bottom1,bottom0]);
  }
  // Use only the unobscured forest, omitting the people in front.
  for(const [l,r,x1,x2,y1,y2] of [[0,.172,1017,1097,283,379],[.172,.292,1533,1495,280,358],[.292,.493,1039,1102,283,376],[.493,.687,1098,1017,283,378],[.687,.86,1023,1095,283,356],[.86,1,1495,1533,283,383]]){
   const u=start+9.73*(k%2?1-(l+r)/2:(l+r)/2), dx=9.73*(r-l);
   east.b(u,-15.97,dx,.027,.016,2.446,0x778b64,9);
   const a=[x1,y1],b=[x2,y1],c=[x2,y2],d=[x1,y2];
   east.face(u,-15.948,1.24,dx,2.448,k%2?[b,a,d,c]:[a,b,c,d]);
  }
 }
 let seed=2016;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // The atlas's textured ponderosas occupy three staggered depth bands.
 for(let i=0;i<67;i++){
  const u=-14.8+random()*22.6,v=-4.36-random()*10;
  const [x,y]=east.p(u,v,0);
  api.tree(x,y,.128+.062*random());
 }
 // Annotated system drawing over the test bench.
 const diagram=east.sub(-6.82,.104,1.64);
 diagram.b(0,0,1.897,.115,0,1.105,0x20242d);
 diagram.b(0,.061,1.818,.02,.044,1.016,0xc1d7f3,18);
 diagram.face(0,.075,.826,1.792,.463,[[741,207],[941,194],[941,248],[741,258]]);
 diagram.face(0,.075,.318,1.792,.55,[[741,220],[941,211],[941,257],[741,264]]);
 for(let i=0;i<6;i++){
  const u=-.733+i*.274;
  diagram.b(u,.081,.21,.003,.142,.178,0x95abc8,18);
  diagram.b(u,.087,.199,.003,.152,.157,0xc1d3f0,18);
  diagram.b(u,.09,.008,.003,.319,.115,0x8096bc,18);
  diagram.b(u,.09,.104,.003,.222,.013,0x91abc3,18);
 }
 diagram.b(-.046,.088,1.395,.003,.428,.009,0x8096bc,18);
 // White benches have rolled edges and independently supported frames.
 function bench(x,y,w,d,angle=0,z=top){
  const f=frame(x,y,0,angle);
  f.b(0,0,w,d,z-.061,.061,0xb9babb,9,0,0xebe9e4);
  for(let k of [-1,1]){
   f.b(0,k*(d/2-.069),w-.173,.041,z-.122,.061,0xaeb1b4,7);
   f.b(k*(w/2-.095),0,.048,d-.139,.19,.058,0x848890,7);
   for(let j of [-1,1]){
    const a=k*(w/2-.095),b=j*(d/2-.074);
    f.b(a,b,.054,.055,.058,z-.116,0xa7afb4,7);
    f.b(a,b,.044,.047,.035,.041,black);
    f.hub(a,b-.022,.035,.034,.044,graphite,9,8);
    f.shadow(a,b,.145,.144);
    f.hub(a,b+j*.017,z-.089,.009,.026,trim,9,6);
   }
  }
  return f.sub(0,0,z);
 }
 function mat(f,w,d){
  f.b(0,0,w,d,-.002,.007,0x2a5b95,9,0,blue);
  return f.sub(0,0,.005);
 }
 // Separate double rails, photovoltaic strips, circuit layers and captive
 // corner screws give each nanosatellite a readable profile from any side.
 function cells(f,w,h,nx,ny){
  f.b(0,.001,w,.006,0,h,0x888778,7);
  const dx=(w-.012)/nx,dz=(h-.016)/ny;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const x=-w/2+.006+dx*(i+.5),z=.008+j*dz;
   f.b(x,.005,dx-.003,.004,z,dz-.003,(i+j)%2?0x12253d:0x182438);
   f.b(x,.0075,.0014,.001,z,dz-.002,0x747b99,7);
  }
 }
 function satellite(f,S=1,open=true){
  const w=.202*S,h=.312*S;
  for(let k of [-1,1])for(let j of [-1,1]){
   f.b(k*w/2,j*w/2,.014*S,.014*S,.001,h+.009*S,open?0xbfc1c3:gold,7);
   for(let z of [.002,h-.007])f.circle(k*w/2,j*w/2,z,.009,.009,trim,7,8);
  }
  for(let k=0;k<4;k++){
   const side=f.sub(0,0,0,k*PI/2);
   for(const t of [0,.333,.667,1]){
    side.b(0,w/2+.002,w+.009,.011,t*h,.009,open?0xa2a9b6:gold,7);
    for(let s of [-1,1])side.hub(s*w*.455,w/2+.008,.004+t*h,.003,.002,graphite,9,5);
   }
   if(k!==0||!open)cells(side.sub(0,w/2,.009),w-.015,h-.017,2,6);
  }
  for(let i=0;i<6;i++){
   const z=.013+h*i/6;
   f.b(0,0,w*.926,w*.941,z,.004,0x2c7e55,9,0,0x377454);
   for(let j=-2;j<=2;j++)f.b(.034*j,-.035+.025*sin(i+j),.025,.052,z+.004,.019,(j+i)%3===0?alloy:0x282d31);
   f.b(.025,0,w*.421,w*.51,z+.003,h*.076,0x464543,7);
   if(open)f.wire([-.079,.069,z+.01],[-.047,.116,z+.069],[.065,.101,z+.01],[.078,.074,z+.049],.0026,[0x966131,0x2d3f65,0xaeb4b4][i%3],8);
  }
  f.b(0,0,w,w,h,.011,hide,7);
  for(let i=-1;i<=1;i++)f.b(i*w*.287,0,w*.257,w*.887,h+.012,.003,0x1d2d45);
  f.circle(.003,0,h+.015,.016,.017,gold,7);
  f.circle(.003,0,h+.031,.005,.023,alloy,7);
 }
 function solarTile(f){
  f.b(0,0,.241,.119,0,.007,steel,7);
  for(let i=-1;i<=1;i++)for(let k of [-1,1]){
   f.b(i*.077,k*.027,.075,.052,.007,.002,0x182639);
   f.b(i*.077,k*.027,.071,.00092,.009,.001,0x737080,7);
  }
 }
 // A solderless test board. Individual traces run to two rows of pin headers.
 function board(f,s=1){
  const w=.275*s,d=.171*s;
  f.b(0,0,w,d,0,.005,0x377a59,9,0,0x458f68);
  for(let i=0;i<17;i++){
   const u=(i-8)*.014*s;
   f.b(u,0,.0012,.148*s,.005,.0009,0x76b07b);
   f.b(u,-.06*s,.006,.012,.006,.008,i%3===0?alloy:graphite);
   f.b(u,.06*s,.007,.006,.006,.002,gold,7);
   if(i%2===0)f.b(u,.036*s,.008,.006,.006,.004,0xc9b899,7);
  }
  for(let j=0;j<4;j++){
   const u=(j-1.5)*.059*s;
   f.b(u,-.016*s,.043*s,.043*s,.006,.008,0x1f2731);
   for(let k=0;k<6;k++)f.b(u+(k-2.5)*.005*s,.008*s,.002,.008,.006,.002,0xd0c9b8,7);
   f.b(u,-.013*s,.02*s,.006,.014,.001,0x7d7d79);
  }
  for(let k of [-1,1]){
   f.b(k*.13*s,.013*s,.021,.038,.006,.014,alloy,7);
   for(let j of [-1,1])f.circle(k*.125*s,j*.071*s,.005,.004,.006,0xd0b165,7,6);
  }
 }
 // Digital test instruments use the trace areas of the corresponding
 // rendering, inset behind tactile keys and machined rotary dials.
 const traces=[
  [[970,570],[1086,584],[1084,644],[971,632]],
  [[1252,605],[1391,620],[1392,699],[1253,676]],
  [[500,477],[573,475],[573,523],[500,524]],
  [[410,475],[456,473],[456,496],[410,497]]
 ];
 function scope(f,i=0,detail=true){
  const c=i===1?0x2a2e36:0xd8d9d6;
  const key=i===1?0x45484b:0xadaba7;
  const bw=.514,h=.215;
  for(let k of [-1,1])for(let l of [-1,1])f.b(k*.205,l*.091,.054,.046,.001,.017,black);
  f.b(0,0,bw,.234,.015,h,i===1?0x32343a:0xb2b5b9,9,0,c);
  f.b(0,.121,bw-.005,.031,.019,h-.009,c);
  f.b(-.092,.141,.289,.017,.052,.156,graphite);
  f.face(-.092,.151,.13,.271,.141,traces[i]);
  f.b(-.185,.143,.092,.009,.031,.005,0x50555e);
  for(let j=0;j<7;j++)f.b(-.171+.032*j,.143,.02,.012,.027,.012,key);
  for(let k=0;k<5;k++)for(let j=0;j<5;j++){
   if(k>2&&j<3)continue;
   f.b(.079+.032*k,.142,.02,.016,.081+.027*j,.017,j===0&&k===0?0xb66c47:key);
   if(detail)f.b(.079+.032*k,.151,.007,.002,.087+.027*j,.002,trim);
  }
  f.hub(.198,.14,.115,.029,.031,trim,9,16);
  f.hub(.198,.167,.115,.026,.007,c,7,16);
  f.b(.198,.176,.003,.002,.12,.015,soot);
  for(let j=0;j<4;j++){
   f.hub(.071+.046*j,.141,.048,.012,.018,graphite,9,10);
   f.hub(.071+.046*j,.16,.048,.007,.009,j===3?0xc3aa54:alloy,7,8);
  }
  if(detail)for(let k of [-1,1])for(let j=0;j<14;j++)f.b(k*.257,0,.003,.132,.045+.011*j,.004,hide);
  f.b(0,-.118,.161,.016,.06,.062,black);
 }
 function microscope(f){
  f.b(0,0,.227,.268,.002,.037,0xbfc4c7,7,0,0xe7e8e4);
  f.b(0,-.096,.085,.079,.039,.072,black);
  f.circle(0,-.101,.105,.02,.304,0x8d969f,7);
  f.circle(0,-.101,.404,.022,.013,graphite);
  f.b(0,-.035,.088,.184,.214,.076,white);
  f.b(0,.02,.162,.101,.247,.073,white);
  f.b(0,.043,.12,.106,.321,.041,white);
  f.circle(0,.048,.167,.042,.052,black);
  f.circle(0,.048,.146,.036,.024,alloy,7);
  f.circle(0,.048,.136,.041,.01,white,10);
  f.circle(0,.048,.043,.054,.011,alloy,7);
  f.circle(0,.048,.056,.044,.009,white,10);
  for(let k of [-1,1]){
   const wheel=f.sub(0,-.064,.242,-k*PI/2);
   wheel.hub(0,.035,0,.034,.059,trim,9,16);
   wheel.hub(0,.086,0,.043,.025,soot,9,16);
   wheel.hub(0,.114,0,.033,.004,hide,9,16);
   f.line([.032*k,.012,.335],[.035*k,.112,.401],.032,white,9,12);
   f.line([.035*k,.085,.381],[.035*k,.166,.455],.021,black,9,12);
   f.line([.035*k,.157,.448],[.035*k,.174,.462],.024,soot,9,12);
   f.line([.035*k,.175,.463],[.035*k,.177,.465],.018,0x22374a,13,12);
  }
  f.wire([.009,-.111,.279],[.011,-.259,.191],[.235,-.211,.002],[.214,-.279,.004],.004,black);
 }
 function multimeter(f){
  for(let k=0;k<4;k++)f.b(0,-.022*k,.113,.066,.032*k,.039,0xe6b43b);
  f.plate([[-.05,.035,.01],[.05,.035,.01],[.05,-.031,.14],[-.05,-.031,.14]],black);
  f.plate([[-.034,-.016,.112],[.034,-.016,.112],[.034,-.026,.132],[-.034,-.026,.132]],0x819c85);
  f.hub(0,.009,.064,.018,.019,trim,9,12);
  f.wire([-.018,.041,.021],[-.07,.214,.005],[-.091,.148,.004],[-.244,.136,.011],.003,0xa5251e);
 }
 // Foreground inspection bench, microscope and soldering stand.
 const left=bench(1.43,-2.81,1.452,1.922);
 const inspection=mat(left.sub(0,.061,0),1.167,1.702);
 microscope(inspection.sub(-.218,.709,0,PI*.34));
 scope(inspection.sub(-.305,.009,0,.858),3);
 board(inspection.sub(.006,.564,0,-.276),.714);
 const stand=inspection.sub(.429,.423,0,.732);
 stand.b(0,0,.184,.222,0,.097,0x30333a);
 stand.b(0,.038,.148,.117,.099,.006,0x4974a1);
 stand.circle(0,.057,.105,.046,.013,0xb88638,7);
 stand.hub(0,-.031,.145,.044,.047,black);
 stand.line([.005,-.012,.136],[.011,-.157,.227],.015,alloy,7,8);
 stand.line([.009,-.123,.208],[.011,-.217,.283],.021,0x14273c,9,8);
 stand.wire([.011,-.217,.28],[.115,-.456,.246],[-.242,-.263,.03],[-.323,-.275,.005],.004,graphite);
 chair(frame(.625,-1.558,0,.844),true);
 // Test leads from the adjacent bench terminate at individual header pins.
 const right=bench(2.954,-1.442,2.493,1.231,PI/2);
 const electronics=mat(right.sub(0,-.087,0),2.162,.874);
 const probes=electronics.sub(-.29,.17,0,-.07);
 board(probes,1.05);
 for(let i=0;i<2;i++){
  const x=-.603+.578*i;
  const face=electronics.sub(x,-.201,0,-.078);
  scope(face,i);
  for(let j=0;j<3;j++){
   const spot=face.p(.071+.046*j,.168,.048);
   const end=probes.p(-.1+.042*(j+3*i),-.048,.014);
   const start=spot;
   const mid=[spot[0]-.276-.027*j,spot[1]+.011*j,.818+.004*j];
   const col=[0x16181e,0x40282b,0x263344][j];
   const world=frame(0,0);
   world.wire(start,[start[0]-.072,start[1],start[2]],[mid[0]+.065,mid[1]+.023,.809],mid,.004,col);
   world.wire(mid,[mid[0]-.124,mid[1]-.012,.806],[end[0]-.007,end[1]-.1,.81],end,.004,col);
   cap(end[0],end[1],end[2]-.008,.008,.023,soot,9,6);
  }
 }
 chair(frame(1.751,-.996,0,PI/2-.046),true);
 // Mid-distance work islands.
 const middle=bench(3.932,-4.467,3.003,1.378,PI/2);
 const bluePad=mat(middle.sub(0,-.013,0),2.534,1.067);
 scope(bluePad.sub(-.636,-.048,0,-.752),2);
 scope(bluePad.sub(-1.048,.311,0,-.812),3,false);
 microscope(bluePad.sub(.883,-.346,0,-.96));
 multimeter(bluePad.sub(.595,-.033,0,-.456));
 board(bluePad.sub(.052,-.247,0,-.13),.98);
 for(let j=0;j<4;j++)bluePad.wire([-.279,.066,.054],[-.13,.311+.043*j,.026],[.012,.063,.007],[.076-.036*j,-.215,.027],.0041,[0x322e36,0x862e28,0x343a35,0x263843][j]);
 for(const i of [-1,1]){
  const y=-4.767+i*.469,a=-PI/2+.354*i;
  chair(frame(4.987,y,0,a),false);
 }
 const remote=bench(5.988,-2.484,2.296,1.141,PI/2);
 const satellitePad=mat(remote,1.986,.886);
 satellite(satellitePad.sub(-.1,.083,0,-.983),1.16);
 for(let i of [-2,-1,1,2])solarTile(satellitePad.sub(.362*i-.046,.234,0,.089*i));
 chair(frame(5.061,-2.932,0,1.981),false);
 chair(frame(6.872,-2.453,0,-1.588),false);
 // Clean hood, stainless-steel pump chamber and storage behind glass.
 const clean=bench(3.58,-7.633,1.845,1.097,0,1.108);
 clean.b(0,-.496,1.823,.068,0,1.356,0xb6c3c9,7);
 clean.b(0,0,1.893,1.11,1.184,.328,0xc2c4c8,7);
 clean.b(0,.539,1.725,.076,1.106,.083,0xabb1b8,7);
 clean.b(0,.484,1.546,.084,1.096,.013,ivory,10);
 clean.b(.741,.573,.153,.019,1.222,.112,0x283647);
 clean.text('ISO  5',.741,.591,1.285,.103,.056);
 for(let i of [-1,1]){
  clean.b(i*.907,0,.021,1.012,0,1.187,0x8ba6b1,17);
  for(let j of [-1,1])clean.b(i*.903,j*.507,.064,.047,0,1.189,alloy,7);
 }
 clean.b(0,.506,1.733,.009,.281,.84,0xd6e7ef,17);
 clean.b(0,.51,1.733,.022,.273,.013,0x9ca2af,7);
 clean.b(-.314,.048,.594,.433,.001,.034,black);
 clean.circle(-.314,.048,.035,.043,.164,steel,7);
 clean.b(-.314,.048,.308,.291,.197,.013,gold,7);
 satellite(clean.sub(-.314,.048,.21,.42),.863,false);
 board(clean.sub(.352,.193,.006,-.04),1.041);
 const chamber=bench(5.101,-7.683,1.048,.973,0,1.145);
 for(let k of [-1,1])chamber.b(k*.331,.012,.061,.576,0,.208,steel,7);
 chamber.b(0,0,.841,.806,.157,.763,0xa4aab1,7);
 chamber.b(0,.421,.824,.048,.179,.713,0xc4c8d1,7);
 chamber.hub(.016,.448,.529,.209,.054,0x5f666d,7,28);
 chamber.hub(.016,.494,.529,.175,.034,alloy,7,28);
 chamber.hub(.016,.532,.529,.139,.011,0x14242c,13,28);
 for(let j=0;j<12;j++)chamber.hub(.016+.181*sin(j*tau/12),.511,.529+.181*cos(j*tau/12),.012,.026,0x494c54,7,6);
 for(let k of [-1,1])for(let j of [-1,1])chamber.b(.373*k,.452,.068,.109,.479+j*.274,.086,0x7f858a,7);
 chamber.circle(0,-.065,.919,.081,.121,steel,7);
 chamber.b(0,.023,.577,.424,-.912,.427,hide);
 chamber.b(0,-.14,.917,.51,-.964,.056,alloy,7);
 for(const k of [-1,1]){
  chamber.b(.157*k,.241,.199,.043,-.789,.089,0x161f24);
  chamber.hub(.158*k,.266,-.646,.039,.025,steel,7);
  chamber.wire([.22*k,-.24,-.6],[.643*k,-.409,-.517],[.534*k,-.365,.011],[.348*k,-.332,.34],.014,0x354458);
 }
 // Resin reels and individually labeled supply cassettes.
 function storage(f,wide){
  f.b(0,-.216,wide-.026,.09,.032,2.418,0x49505a);
  f.b(0,0,wide,.55,.015,.673,0xb7b9bc,7);
  for(let i=0;i<=4;i++){
   f.b(0,.004,wide,.557,.676+i*.432,.04,alloy,7);
   if(i<4)for(let j=0;j<6;j++){
    const u=wide*((j+.5)/6-.5);
    f.b(u,.006,wide*.144,.316,.72+i*.432,.282,0x46505e);
    f.b(u,.166,wide*.117,.015,.767+i*.432,.082,0xc7cfb8);
    f.b(u,.177,wide*.072,.005,.801+i*.432,.013,0x828057);
    f.b(u,.178,wide*.057,.005,.944+i*.432,.035,black);
    for(let q=0;q<6;q++)f.b(u+wide*(q-2.5)*.012,.177,.005,.004,.773+i*.432,.014+.012*((i+j+q)%2),trim);
   }
  }
  for(let i=0;i<4;i++)f.b(wide*(i/3-.5),.044,.045,.532,.648,1.776,0xa9b1bb,7);
  for(let i=-1;i<=1;i++){
   const u=wide*i/3;
   f.b(u,.283,wide/3-.042,.008,.718,1.696,0x8eacbf,17);
   f.b(u,.29,wide/3-.029,.023,.043,.574,0xafb5b9,7);
   f.b(u,.326,.155,.044,.494,.027,hide);
  }
 }
 storage(frame(6.647,-7.923),1.721);
 storage(west.sub(3.105,.541,0),2.118);
 storage(south.sub(.479,.499,0),2.025);
 const testPad=mat(bench(7.315,-6.42,2.047,.84,PI/2,1.042),1.827,.661);
 scope(testPad.sub(.556,-.083,0,-.057),3,false);
 board(testPad.sub(-.08,.17,0,.065),.812);
 solarTile(testPad.sub(-.586,.064,0,.03));
 for(let j=0;j<2;j++){
  testPad.wire([.628+.046*j,.053,.048],[.58,.42,.035],[.325,.131+.067*j,.007],[.02,.175,.018],.0038,j?black:0x912f29);
 }
 for(let i=0;i<2;i++){
  const benchBack=bench(-2.362,-7.11+i*1.884,1.776,1.041,-PI/2);
  scope(benchBack.sub(0,-.154,0),2,false);
  const work=mat(benchBack.sub(0,.184,0),1.224,.378);
  board(work.sub(-.28,0,0,.13));
  for(let j=0;j<2;j++)solarTile(work.sub(.127+.278*j,0,0));
  chair(frame(-1.385,-7.027+i*1.883,0,-PI/2),false);
 }
 const sideBench=bench(7.193,-.015,2.252,.905,PI/2,1.085);
 mat(sideBench,1.881,.672);
 scope(sideBench.sub(-.496,-.105,.006),2,false);
 board(sideBench.sub(.267,.052,.006),1);
 chair(frame(6.356,-.159,0,PI/2+.1),false,true);
}
