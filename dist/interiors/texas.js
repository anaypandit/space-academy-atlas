// Interior studies of the Texas Space Commission's plates 8 and 10.
// X across a room, Y toward the back, Z up. Dimensions are in metres.
const {cos,sin,PI,hypot,atan2}=Math, turn=2*PI, rad=PI/180;
const cream=0xf7e7cd, pewter=0xa4a5ad, ink=0x171521;
const amber=0xffce75, graphite=0x34303a;
const lunarArt='plates/tx/tx8.webp', hallArt='plates/tx/tx10.webp';
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const blend=(from,to,k)=>([16,8,0].reduce((c,n)=>c|(Math.round(((from>>>n)&255)*(1-k)+((to>>>n)&255)*k)<<n),0));
const noise=i=>{const n=sin(i*133.387+49)*42317;return n-Math.floor(n)};

function studio(api) {
 const {withFinish,slab,quad,tri,azBeam,screenPanel,connect,disk}=api;
 const face=(a,b,c,d,color,m=9)=>withFinish(m,()=>quad(a,b,c,d,color));
 const triangle=(a,b,c,color,m=9)=>withFinish(m,()=>tri(a,b,c,color));
 const beam=(a,b,r,color,m=9,n=5)=>withFinish(m,()=>azBeam(a,b,r,color,n));
 const cap=(x,y,r,z,h,c,m=9,n=24)=>withFinish(m,()=>disk(x,y,r,r,z,h,c,0,c,n));
 function box(x,y,w,d,z,h,color,m=9,a=0) {
  withFinish(m,()=>{
   slab(x,y,w,d,z,h,color,a);
   if(z>.035&&h>0)quad(...api.rect(x,y,w,d,a,z),color,.68);
  });
 }
 function frame(x,y,z,angle=0){
  const p=(u,v,h)=>[x+u*cos(angle)-v*sin(angle),y+v*cos(angle)+u*sin(angle),z+h];
  const b=(u,v,w,d,h,t,c,m=9)=>{const [X,Y]=p(u,v,0);box(X,Y,w,d,z+h,t,c,m,angle)};
  const q=(a,b,c,d,color,m=9)=>face(p(...a),p(...b),p(...c),p(...d),color,m);
  const line=(a,b,r,color,m=9,n=5)=>beam(p(...a),p(...b),r,color,m,n);
  return {p,b,q,line};
 }
 // Variable elliptical sections for padded upholstery and equipment.
 function form(p,sections,color,n=8,m=9,seal=true) {
  let prev;
  withFinish(m,()=>{
   for(let i=0;i<sections.length;i++){
    const [x,y,z,a,b]=sections[i],row=[];
    for(let j=0;j<n;j++)row.push(p(x+cos(j*turn/n)*a,y+sin(j*turn/n)*b,z));
    if(prev)connect(prev,row,color);
    if(seal&&(i===0||i===sections.length-1))for(let j=1;j<n-1;j++)tri(row[0],row[j],row[j+1],color);
    prev=row;
   }
  });
 }
 function globe(p,x,y,z,w,d,h,c,n=8,m=9){
  form(p,[-1,-.66,0,.62,1].map(t=>[x,y,z+t*h,w*Math.sqrt(Math.max(.03,1-t*t)),d*Math.sqrt(Math.max(.03,1-t*t))]),c,n,m);
 }
 function crop(file,points,rect){
  const [x1,y1,x2,y2]=rect;
  screenPanel(file,points,[[x1,y1],[x2,y1],[x2,y2],[x1,y2]].map(([u,v])=>[u/2554,v/1436]));
 }
 return {face,box,cap,triangle,beam,frame,form,globe,crop};
}


const classroomEye=[2.91821209696*1.17,8.83970803574*1.17,1.60];
const aim=(eye,a)=>[eye[0]-sin(a)*10,eye[1]-cos(a)*10,eye[2]];
const FOV=f=>2*Math.atan(1277/f)/rad;

function lunar(api){
 const {face,box,triangle,beam,cap,frame,crop,form,globe}=studio(api);
 const {signage,screenPanel,marks,lampPool}=api;
 const [cx,cy,h]=classroomEye, s=sin(.472),c=cos(.472);
 const width=y=>4.05+.77*Math.sin(Math.min(1,y/8)*PI/2);
 const curve=(i,y,bias=0)=>{
  const a=clamp((i-1)/66,0,1)*PI;
  return [-(width(y)+bias)*cos(a),y,i===0||i===68?0:.67+(5.08+bias)*sin(a)];
 };
 // Reproject the illuminated Mars and Moon displays onto the arch and
 // subdivided end wall. The desks and floor are separate meshes.
 function imagePoint([x,y,z],back,terrain){
  const d=(cx-x)*s+(cy-y)*c;
  let u=1277+1440*((x-cx)*c-(y-cy)*s)/Math.max(d,.2);
  let v=954+1440*(h-z)/Math.max(d,.2);
  if(!back&&v<0){
   // Taller screens see a strip above the plate. Carry the edge of
   // each hoop tangentially into the crown, keeping the lettering upright.
   u+=Math.max(v,-141)*(1.74*clamp(1-u/654,0,1)-.174*clamp((u-1730)/599,0,1));
   v=1+32*(1-Math.exp(v/1234));
  }
  if(back){
   u=1584+(u-1584)*.971;
   v=745+(v-745)*.955;
   const limit=u>1850?891:951;
   if(v>845)v=845+Math.min(limit-845,(v-845)*.629);
   u=clamp(u,1070,2093);v=Math.max(v,401);
  }else if(terrain==='left'){
   u=2138+342*(1-y/4.05);
   v=1087+86*(1.867-z);
  }else if(terrain==='rock'){
   // Below the sight line the original display is partly hidden by desks.
   // Wrap an unobstructed patch of the same rock field along the lower LEDs.
   u=5+277*(1-(y-4.05)/4.19);
   v=893+124*(1.867-z);
  }else if(terrain==='right'){
   u=2169+299*y/6.448;
   v=1177+111*(.671-z);
  }else if(u>2128){
   if(u>2552)u=2552-31*(1-Math.exp((2552-u)/409));
   const limit=clamp(1252+(u-2128)*.223,1252,1354);
   if(v>limit)v=limit-(v-limit)*.543;
  }else{
   if(u<2)u=2+187*(1-Math.exp((u-2)/268));
   const limit=u<290?1141:921;
   if(v>limit-26)v=limit-26+Math.min(25,(v-(limit-26))*.221);
  }
  return [clamp(u,1,2553)/2554,clamp(v,1,1435)/1436];
 }
 function led(points,back=false){
  const [x,y,z]=points[0];
  const terrain=back?null:x<0&&z<1.89?(y<4.05?'left':'rock'):x>0&&z<.67?'right':null;
  const uv=points.map(p=>imagePoint(p,back,terrain));
  screenPanel(lunarArt,points,uv);
 }
 // Narrow, blackened seams between the curved emissive display tiles.
 const ribs=[0,2.05,4.05,6.08,8.24,10.29,12.35,14.35];
 for(let i=0;i<68;i++){
  for(let k=0;k<ribs.length-1;k++){
   const v=ribs[k],V=ribs[k+1];
   const subdivisions=k<4?7:1;
   for(let j=0;j<subdivisions;j++){
    const y=v+(V-v)*j/subdivisions,Y=v+(V-v)*(j+1)/subdivisions;
    face(curve(i,y,.018),curve(i+1,y,.018),curve(i+1,Y,.018),curve(i,Y,.018),
     [0xc45633,0xcf5b30,0xd96236,0xd65d32,0xb9502f,0xad4729,0x9d3d24][k],18);
    if(k<4)led([curve(i+1,y),curve(i+1,Y),curve(i,Y),curve(i,y)]);
   }
   if(k===0||k>=4)beam(curve(i,v,-.019),curve(i+1,v,-.019),.013,0x271a24,9,4);
   if(k>4)beam(curve(i,v+.037,-.012),curve(i+1,v+.037,-.012),.006,0xffdaa0,18,4);
  }
 }
 for(const side of [-1,1]){
  for(let j=1;j<ribs.length;j++){
   const a=ribs[j-1],b=ribs[j];
   beam([side*(width(a)-.012),a,.039],[side*(width(b)-.012),b,.039],.035,0x3b2020);
   if(side<0&&j<=4)for(let l=0;l<7;l++){
    const v=a+(b-a)*l/7,V=a+(b-a)*(l+1)/7;
    beam(curve(6,v,-.016),curve(6,V,-.016),.013,0x5d2927,7,4);
   }
  }
 }
 // A second bank of mission data runs over the returns of the LED tunnel.
 // All graphics here follow the elliptical profile of the wall.
 for(const side of [-1,1])for(let bay=side>0?3:4;bay<7;bay++){
  const start=bay===3?6.402:ribs[bay],end=ribs[bay+1],Y=(start+end)/2;
  const at=(u,h,t=.049)=>{
   const y=Y+side*u,z=bay===3&&h>.59?.59+.528*(h-.59):h;
   return [side*(width(y)*Math.sqrt(1-(Math.max(0,z-.67)/5.08)**2)-t),y,z];
  };
  function patch(x,X,z,Z,color,m=18,offset=.049){
   const count=Math.ceil((Z-z)/.168);
   for(let i=0;i<count;i++){
    const a=z+(Z-z)*i/count,b=z+(Z-z)*(i+1)/count;
    face(at(x,a,offset),at(X,a,offset),at(X,b,offset),at(x,b,offset),color,m);
   }
  }
  function chart(x,X,z,Z,rect){
   const [left,top,right,bottom]=rect;
   const count=14;
   for(let i=0;i<count;i++){
    const a=z+(Z-z)*i/count,b=z+(Z-z)*(i+1)/count;
    crop(lunarArt,[at(x,b,.069),at(X,b,.069),at(X,a,.069),at(x,a,.069)],
     [left,bottom+(top-bottom)*(i+1)/count,right,bottom+(top-bottom)*i/count]);
   }
  }
  function draw(from,to,color=0xf9ba80,r=.005){
   beam(at(...from,.092),at(...to,.092),r,color,18,4);
  }
  const text=(word,u,h,w,t,c=0xffdfae)=>signage(word,...at(u,h,.102),w,bay===3?t*.58:t,side*PI/2,c);
  const hx=(end-start)*.5;
  // Recessed skirting with a louvred return, reading light and access cover.
  patch(-hx,hx,.007,.592,0x432633,9,.035);
  patch(-hx,hx,.505,.539,0xeb9351,18,.057);
  patch(-.831,.831,.132,.394,0x201623,9,.047);
  for(let j=0;j<7;j++)patch(-.815,.815,.156+j*.034,.167+j*.034,0x664350,7,.059);
  patch(-hx+.036,hx-.036,.59,3.51,0x943d29,18,.017);
  patch(-.882,.882,.783,3.247,0x572426,18);
  patch(-.866,.866,.796,.813,0xf8a473,18,.062);
  patch(-.866,.866,3.216,3.232,0xf8a473,18,.062);
  for(let j=0;j<2;j++){
   const x=j?.863:-.869;
   patch(x,x+.006,.797,3.227,0xe49468,18,.058);
  }
  const mode=bay===3?3:side>0?bay-4:6-bay;
  text(['MISSION TELEMETRY','LUNAR SURFACE','FLIGHT DYNAMICS','LANDER STATUS'][mode],-.198,3.071,1.206,.089);
  draw([-.806,2.924],[.806,2.924]);
  for(let j=0;j<3;j++)patch(.562+j*.078,.607+j*.078,3.046,3.102,j===2?0xffbd66:0xc45b30,18,.064);
  if(mode===0){
   patch(-.797,.795,1.54,2.857,0x371d26,18,.057);
   for(let j=0;j<=8;j++){
    const x=-.72+.18*j;
    draw([x,1.801],[x,2.686],0x8e4f3d,.003);
    for(let k=0;k<7;k++){
     const v=1.84+k*.126;
     draw([x-.019,v],[x+.018,v],0xd56d4d,.002);
    }
   }
   for(let j=0;j<8;j++)draw([-.72,1.802+.126*j],[.72,1.802+.126*j],0x89443a,.003);
   const spectrum=(j,i)=>[-.719+1.437*j/64,2.183+.231*sin(j*.117+.721*i)+.102*sin(j*.217+i)+.097*i];
   for(let j=0;j<64;j++)for(let i=0;i<2;i++){
    draw(spectrum(j,i),spectrum(j+1,i),i===0?0xffbe68:0xcf6448,i===0?.007:.003);
   }
   draw([.126,1.803],[.126,2.692],0xff9950,.004);
   text('ORBIT',-.602,1.671,.213,.047);
   text('VELOCITY',.544,1.671,.324,.047);
  }else if(mode===1){
   chart(-.797,.799,1.551,2.853,[1252,613,1642,833]);
  }else if(mode===3){
   chart(-.797,.799,1.551,2.853,[2176,399,2382,553]);
  }else{
   chart(-.797,.799,1.551,2.853,[2128,666,2448,844]);
  }
  text('SENSORS',-.564,1.389,.416,.059);
  for(let j=0;j<34;j++){
   const x=-.769+j*.046;
   patch(x,x+.031,.906,.959+.235*noise(7*j+bay)*(.765+.233*cos(j*.167)),j%4?0xee7640:0xfcac55,18,.079);
  }
  for(let j=0;j<3;j++){
   const h=3.494+j*.196;
   patch(-.787,.79,h,h+.007,j===0?0xf5a86f:0xb1613f,18,.043);
  }
 }
 // Illuminated traces continue overhead between the last three hoops.
 const vault=(x,y,bias=.049)=>[x,y,.67+5.08*Math.sqrt(1-(x/4.82)**2)-bias];
 const halo=(x,y,r,c)=>{
  const pole=vault(x,y,.072),P=frame(...pole).p;
  form(P,[[0,0,.023,r*.45,r*.45],[0,0,0,r,r],[0,0,-r*.44,r*.77,r*.77],[0,0,-r*.668,r*.3,r*.3]],c,r>.12?20:9,18);
 };
 for(let i=0;i<208;i++){
  const x=-3.66+7.32*noise(i+51),y=8.3+5.92*noise(135+i);
  const r=.006+.021*noise(i+628)**3;
  face(vault(x-r,y),vault(x,y+r),vault(x+r,y),vault(x,y-r),i%5?0xf1a366:0xffdeac,18);
 }
 for(let i=1;i<=5;i++){
  const trace=t=>vault(.69*i*cos(t),11.285+.49*i*sin(t),.039);
  for(let j=0;j<86;j++){
   beam(trace(j*turn/86),trace((j+1)*turn/86),.009,i%2?0xf9bd80:0xe88658,18,4);
  }
  const [x,y]=trace(i*2.48);
  halo(x,y,.047+.134*noise(i+6),[0,0xffd198,0xf9bf59,0x77abbf,0xa93c2a,0xb47142][i]);
 }
 halo(0,11.285,.394,0xffcb7a);
 // Radial cap projected in vertical strips, separated by thin illuminated rails.
 box(0,-.11,8.59,.119,-.157,6.052,0x211a27);
 for(let i=0;i<66;i++){
  const start=curve(i+1,0),end=curve(i+2,0);
  const strip=([x,,z],v,offset=0)=>[x,offset,z*v];
  face(strip(start,0,-.03),strip(start,1,-.03),strip(end,1,-.03),strip(end,0,-.03),0x171932,9);
  for(let k=0;k<8;k++)led([strip(start,(k+1)/8),strip(end,(k+1)/8),strip(end,k/8),strip(start,k/8)],true);
 }
 for(const X of [-2.97,-1.35,.835,2.74]){
  const top=.67+5.08*Math.sqrt(1-(X/4.05)**2);
  beam([X,.015,0],[X,.015,top],.007,0x494052,7);
 }
 box(0,.045,8.15,.117,.001,.596,0x352833);
 box(0,.112,8.12,.029,.592,.021,0xffddbe,18);
 // Back-of-room door assembly, compression seals and two real wall displays.
 const backY=14.32;
 box(0,14.399,10.22,.094,-.15,5.98,0x2a2029);
 for(let i=0;i<68;i++)triangle([0,backY,.7],curve(i,backY),curve(i+1,backY),0x2a2029);
 triangle([0,backY,.7],curve(0,backY),curve(68,backY),0x2a2029);
 box(0,14.164,2.55,.29,0,2.64,0x372936);
 for(const k of [-1,1]){
  box(k*.56,14.003,1.10,.11,0,2.41,0x8b7472,7);
  box(k*.62,13.928,.79,.05,.85,1.29,0x1b1c2a,13);
  box(k*.122,13.865,.044,.069,.83,.52,0xcebcb9,7);
  box(k*2.72,14.24,2.24,.11,1.08,1.38,0x100e1a);
  crop(lunarArt,[[k*2.72+1.02,14.17,2.375],[k*2.72-1.02,14.17,2.375],[k*2.72-1.02,14.17,1.161],[k*2.72+1.02,14.17,1.161]],
    k<0?[2147,406,2388,546]:[1626,619,1917,826]);
  box(k*1.191,13.97,.019,.085,.03,2.46,amber,18);
 }
 signage('MISSION SIMULATION',0,13.939,2.516,1.85,.107,PI,cream);
 // An orbit display spans the upper part of the entry wall.
 for(let i=0;i<260;i++){
  const x=-4.8+9.6*noise(i+913), z=.82+4.85*noise(213+7*i);
  if((x/4.773)**2+((z-.68)/4.98)**2>1)continue;
  const size=.005+.026*noise(77+i)**3;
  face([x-size,14.292,z],[x,14.292,z+size],[x+size,14.292,z],[x,14.292,z-size],i%5?0x9d7e87:0xffdaac,18);
 }
 const map=frame(0,14.217,3.878,PI);
 for(let i=0;i<4;i++){
  const at=t=>map.p((1.081+.667*i)*sin(t),.019,(.314+.151*i)*cos(t)+(.152+i*.058)*sin(t));
  for(let j=0;j<88;j++){
   beam(at(j*turn/88),at((j+1)*turn/88),i===2?.011:.006,i===2?0xffa970:0xa3746b,18,4);
  }
  const [x,y,z]=at(1.926+i*2.32);
  form(frame(x,y,z).p,[[0,0,-.061,.018,.019],[0,0,.002,.066,.064],[0,0,.06,.014,.015]],0xffdb87,10,18);
 }
 form(map.p,Array.from({length:19},(_,i)=>{
  const t=PI*(i/18-.5),r=.634*Math.max(.001,cos(t));
  return [0,.027,.634*sin(t),r,r*.479];
 }),0xb85334,36);
 for(let j=1;j<9;j++){
  const t=-PI/2+j*PI/9,z=.634*sin(t),R=.646*cos(t);
  const lat=a=>map.p(R*cos(a),.032+R*.479*sin(a),z);
  for(let i=0;i<20;i++)beam(lat(PI*i/20),lat(PI*(i+1)/20),.004,0xe89b6e,18,3);
 }
 for(let j=1;j<10;j++){
  const a=PI*j/10;
  const lon=t=>map.p(.643*cos(t)*cos(a),.031+.311*cos(t)*sin(a),.638*sin(t));
  for(let i=0;i<22;i++)beam(lon(PI*(i/22-.5)),lon(PI*((i+1)/22-.5)),.004,0xe89164,18,3);
 }
 box(0,7.15,9.67,14.4,-.13,.13,0x522e30);
 // Small-scale speckled stone of the exposed floor between tiers.
 for(let j=0;j<29;j++)for(let i=0;i<20;i++){
  const x=(i-9.5)*.48,y=.25+j*.5;
  if(Math.abs(x)+.24>width(y))continue;
  const colors=[0x6f3d34,0x703c34,0x6e3935,0x693334,0x723934];
  box(x,y,.479,.499,.001,0,colors[(i*7+j*3+(i^j))%5],7);
 }
 // Burnished red terrazzo in the presentation area with an inset rim.
 for(let n=0;n<54;n++){
  const ellipse=(r,t)=>[2.963+.656*r*cos(t),4.53+r*sin(t),.0034];
  const a=n*turn/54,b=(n+1)*turn/54;
  triangle(ellipse(0,0),ellipse(1.856,a),ellipse(1.856,b),0x9d462e,6);
  face(ellipse(1.857,a),ellipse(1.857,b),ellipse(1.874,b),ellipse(1.874,a),0xcd9166,7);
 }
 // Semi-circular teaching terraces drum around a common demonstration area.
 const centerX=3.13,centerY=3.62;
 const at=(r,t,z)=>[centerX-r*cos(t),centerY+r*sin(t),z];
 function ribbon(r,R,t0,t1,z,Z,color,m=9){
  const n=Math.ceil((t1-t0)*r/.27);
  for(let j=0;j<n;j++){
   const a=t0+(t1-t0)*j/n,b=t0+(t1-t0)*(j+1)/n;
   face(at(r,a,z),at(r,b,z),at(R,b,Z),at(R,a,Z),color,m);
  }
 }
 // Folded metal aprons. The high-polish edge catches a thin band of
 // light along the base of each worktop and the two exposed returns.
 function apron(z,draw){
  const stops=[0,.046,.086,.111,.141,.163,.19,.231,.299,.427,.566,.634,.682,.712,.744];
  const finish=[0x3c282d,0x603c37,0x87513f,0xc6865b,0xbb724d,0x9a5843,0x824a3c,
   0x74413b,0x66403d,0x58373a,0x613b3b,0x764744,0x986256,0x694649];
  for(let j=0;j<finish.length;j++){
   const mid=.5*(stops[j]+stops[j+1]);
   draw(z+stops[j],z+mid,blend(finish[j],finish[Math.max(0,j-1)],.246));
   draw(z+mid,z+stops[j+1],blend(finish[j],finish[Math.min(finish.length-1,j+1)],.257));
  }
 }
 function laptop(o,a,i,z){
  const {p,b,q}=frame(o[0],o[1],z,a);
  const panel=(x,y,v=0)=>p(x,-.087-.194*y+v,.012+.973*y);
  b(0,0,.365,.214,0,.014,0x514753,7);
  b(0,-.016,.332,.121,.014,.002,ink);
  b(0,.064,.126,.039,.014,.002,0x8c7778,7);
  for(let j=0;j<5;j++)b(0,-.068+j*.024,.308,.003,.016,.001,0x8e7c84);
  face(panel(-.184,0),panel(.184,0),panel(.184,.224),panel(-.184,.224),0x211c2c);
  face(panel(.18,0,-.012),panel(-.18,0,-.012),panel(-.18,.222,-.012),panel(.18,.222,-.012),0x493947,7);
  for(const k of [-1,1])face(panel(k*.184,0),panel(k*.18,0,-.012),panel(k*.18,.222,-.012),panel(k*.184,.224),ink);
  crop(lunarArt,[panel(-.17,.212,.005),panel(.17,.212,.005),panel(.17,.013,.005),panel(-.17,.013,.005)],
   [[1294,589,1602,834],[1716,629,1872,809],[2163,685,2424,819],[2224,410,2359,512]][i%4]);
  if(i%3===2){
   const [x,y]=p(.33,.023,0);
   cap(x,y,.041,z,.179,0x847b84,7,12);cap(x,y,.034,z+.179,.042,ink,9,9);
   cap(x,y,.044,z+.087,.008,0xa09ba9,7,12);
  }else{
   b(-.301,.046,.162,.177,.006,.003,0xe2cabe);
   b(-.32,.066,.012,.127,.01,.009,ink);
  }
 }
 function chair(x,y,z,a){
  const f=frame(x,y,z,a), {b,p,q,line}=f;
  cap(x,y,.045,z+.082,.354,graphite,7,8);
  for(let j=0;j<5;j++){
   const t=turn*j/5;
   line([0,0,.135],[.291*cos(t),.291*sin(t),.084],.025,0x75626c,7,5);
   const [X,Y]=p(.291*cos(t),.291*sin(t),.046);
   const wheel=frame(X,Y,z,0);
   globe(wheel.p,0,0,.046,.032,.046,.046,0x19171e,6);
  }
  b(0,0,.513,.446,.403,.046,0x908189,7);
  b(0,0,.495,.459,.449,.05,0x342936);
  for(const k of [-1,1]){
   line([k*.244,.181,.425],[k*.226,.313,.984],.019,0xc5aba0,7);
   line([k*.244,.168,.462],[k*.278,.127,.652],.017,0xae9396,7);
   line([k*.278,.127,.652],[k*.278,-.181,.671],.022,ink);
  }
  q([-.244,.191,.467],[.244,.191,.467],[.224,.32,.989],[-.224,.32,.989],0x1b1824);
  q([-.244,.139,.467],[.244,.139,.467],[.224,.276,.989],[-.224,.276,.989],0x2e2130);
  for(const k of [-1,1])q([k*.244,.139,.467],[k*.244,.191,.467],[k*.224,.32,.989],[k*.224,.276,.989],0x4b3437);
  q([-.224,.276,.989],[.224,.276,.989],[.224,.32,.989],[-.224,.32,.989],0x534047);
  line([-.223,.311,.986],[.223,.311,.986],.014,0x917779,7);
  marks.push([x,y,.52,.48,.72,a]);
 }
 let id=0;
 const lectures=[
  [2.96,-56,82,[-47,-19,9,34,65]],
  [4.22,-35,77,[-27,-7,14,38,71]],
  [5.48,-26,49,[-20,-3,10,27]],
  [6.74,-19,24,[-14,1,18]]
 ];
 for(const [row,[r,start,end,seats]] of lectures.entries()){
  const t0=start*rad,t1=end*rad,z=[.013,.098,.147,.323][row];
  const r0=r-.304,r1=r+.312,outer=r+.946;
  ribbon(r0,outer,t0,t1,z,z,0x533339,7);
  ribbon(r0,r0,t0,t1,.001,z,0x826060);
  ribbon(outer,outer,t0,t1,.001,z,0x5b3938);
  apron(z,(u,v,c)=>ribbon(r0,r0,t0,t1,u,v,c,7));
  ribbon(r0-.005,r0-.005,t0,t1,z+.12,z+.149,0xffce80,18);
  ribbon(r0,r1,t0,t1,z+.77,z+.77,0x946666,7);
  ribbon(r0,r1,t0,t1,z+.714,z+.714,0x725f68);
  ribbon(r1,r1,t0,t1,z+.714,z+.77,0x775453,7);
  ribbon(r0,r0,t0,t1,z+.744,z+.77,0xa76f62,7);
  ribbon(r1-.028,r1-.028,t0,t1,z+.686,z+.715,amber,18);
  for(const a of [t0,t1]){
   const v=t0===a?.006:-.006;
   face(at(r0,a,.001),at(outer,a,.001),at(outer,a,z),at(r0,a,z),0x704b40);
   apron(z,(u,V,c)=>face(at(r0,a,u),at(r1,a,u),at(r1,a,V),at(r0,a,V),c,7));
   face(at(r0,a,z+.744),at(r1,a,z+.744),at(r1,a,z+.77),at(r0,a,z+.77),0xa16f5e,7);
   face(at(r0,a+v,z),at(r1,a+v,z),at(r1,a+v,z+.77),at(r0,a+v,z+.77),0x724b43,7);
  }
  for(const angle of seats){
   const t=angle*rad,a=PI/2-t;
   const [x,y]=at(r+.612,t,z);
   chair(x,y,z,a);
   laptop(at(r+.062,t,z),a,++id,z+.774);
   const [X,Y]=at(r-.367,t,z);
   lampPool(X,Y,.86,.35);
  }
  ribbon(outer-.037,outer-.025,t0,t1,z+.002,z+.002,0xf7ca9d,18);
  for(const a of [t0,t1]){
   const offset=t0===a?-.001:.001;
   face(at(r0,a+offset,z+.109),at(r1,a+offset,z+.109),at(r1,a+offset,z+.123),at(r0,a+offset,z+.123),0xfdd298,18);
  }
 }
 // Short return overlooks the central teaching floor.
 box(2.645,.83,2.708,1.66,.009,.134,0x80696c);
 box(2.734,1.303,2.48,.076,.145,.731,0x805456,7);
 box(2.734,1.114,2.48,.462,.844,.067,0x8e625f,7);
 box(2.734,1.347,2.48,.022,.251,.026,0xffc885,18);
 for(let i=0;i<3;i++){
  const x=1.935+i*.813;
  chair(x,.576,.144,PI);
  laptop([x,1.064],PI,++id,.915);
 }
 box(1.977,2.508,2.12,.456,.742,.054,0x916468,7);
 box(1.977,2.716,2.12,.083,.008,.734,0x724846,7);
 apron(.005,(u,v,c)=>face([.917,2.761,u],[3.037,2.761,u],[3.037,2.761,v],[.917,2.761,v],c,7));
 box(1.977,2.769,2.12,.016,.147,.029,0xffcb82,18);
 for(const k of [-1,1]){
  box(1.977+k*1.018,2.493,.082,.426,.004,.739,0x734948,7);
  const X=1.977+k*.467;
  chair(X,1.959,.004,PI);
  laptop([X,2.514],PI,++id,.797);
 }
}


export const rooms=[{
 site:'tx',photo:7,title:'Lunar mission classroom',
 eye:classroomEye,target:aim(classroomEye,.472),fov:FOV(1440),shift:236/718,
 fill:1.15,floor:0,ceiling:5.55,bounds:[-3.88,.36,3.85,13.49],build:lunar
}];


// Fan-shaped auditorium with a widening laminated timber vault. Its glazed
// lower bays frame planted slopes on either side of the audience bowl.
const hallEye=[3.41510291,23,2.05];
function auditorium(api){
 const {box,face,beam,frame}=studio(api);
 const {signage,screenPanel,shrub,lampPool}=api;
 const span=y=>7.035+.28*y, spring=.87;
 // TX10 pinches in at the proscenium while keeping the full height of
 // the crown. Carry that change into the returns and the blue surround.
 const inset=v=>.40*clamp(1-v/6.5,0,1);
 const ar=(r,v,t)=>[(r-inset(v)*clamp((r-6.03)/1.04,0,1))*sin(t),v,spring+.887*r*cos(t)];
 const ribs=20, pitch=1.37;
 const taper=t=>.65+.35*cos(t)**2;
 const hoop=(v,w,r,tint,lit=false)=>{
  for(let j=0;j<54;j++){
   const a=-PI/2+j*PI/54,b=-PI/2+(j+1)*PI/54;
   const outer=r+.43;
   // The exposed edges of the timber get narrower towards the sill.
   const point=(r,u,t)=>ar(r,v+u*taper(t),t);
   face(point(r,0,a),point(r,0,b),point(r,w*.81,b),point(r,w*.81,a),tint,19);
   face(point(r,w*.81,a),point(r,w*.81,b),point(r,w,b),point(r,w,a),blend(tint,0xffbc6a,.27),19);
   face(point(outer,0,a),point(outer,0,b),point(outer,w,b),point(outer,w,a),0xc09772,19);
   for(const z of [0,w]){
    face(point(r,z,a),point(r,z,b),point(r+.048,z,b),point(r+.048,z,a),0xffb858,18);
    face(point(r+.048,z,a),point(r+.048,z,b),point(outer,z,b),point(outer,z,a),blend(tint,0x894732,.28),19);
   }
   if(lit){
    face(point(r-.012,w-.049,a),point(r-.012,w-.049,b),
         point(r-.012,w-.011,b),point(r-.012,w-.011,a),0xffc45e,18);
    face(point(r+.051,w+.009,a),point(r+.051,w+.009,b),
         point(r+.067,w+.009,b),point(r+.067,w+.009,a),0x9f6e47,19);
   }
  }
 };
 for(let i=0;i<=ribs;i++){
  const y=.19+pitch*i, R=span(y),w=.805*taper(PI/2);
  hoop(y,.805,R,[0xbc8258,0xb97e52,0xbf845a,0xb67c50][i%4],true);
  for(const k of [-1,1]){
   const [base]=ar(R,y,k*PI/2);
   box(base+k*.218,y+w/2,.436,w,-1.51,spring+1.51,0xd6a16c,19);
   box(base+k*.205,y+w/2,.476,w+.022,-.35,.907,0x935f3f,19);
   box(base+k*.205,y+w/2,.486,w+.025,.558,.036,0xf6d591,7);
   if(i===ribs)continue;
   const join=(x,u,h)=>[k*(span(y+u)-inset(y+u)+x),y+u,h];
   face(join(.07,0,-1.53),join(.07,pitch,-1.53),join(.07,pitch,1.53),join(.07,0,1.53),0xd19a63,19);
   face(join(.049,0,1.5),join(.049,pitch,1.5),join(.049,pitch,1.61),join(.049,0,1.61),0x72482f);
   face(join(.04,0,1.61),join(.04,pitch,1.61),join(.36,pitch,1.61),join(.36,0,1.61),0xffdc9e,19);
   beam(join(.034,0,1.48),join(.034,pitch,1.48),.022,0xfed29c,18);
  }
  if(i===ribs)continue;
  for(let j=0;j<54;j++){
   const a=-PI/2+j*PI/54,b=a+PI/54;
   // The glazed side bays climb well into the haunch of the vault.
   // Seat the outer skin between both faces of the tapered glulam.
   const pane=(d,t)=>ar(span(y+d)+.165,y+d,t);
   // The openings close to a point on the garden side, while the far
   // side of the photographed crown has a continuous timber soffit.
   const head=t=>{
    const height=t<0?Math.min(22,15+.87*i):Math.min(17,10+.57*i);
    const f=clamp((height-27+Math.abs(t)*54/PI)/6,0,1);
    return .805*taper(t)*(1-f)+pitch*f;
   };
   const A=head(a),B=head(b);
   face(pane(0,a),pane(0,b),pane(B,b),pane(A,a),0xc1c4b9,17);
   if(A<pitch||B<pitch){
    face(pane(A,a),pane(B,b),pane(pitch,b),pane(pitch,a),[0xaf744b,0xb57a51,0xbd8459][i%3],19);
   }
  }
 }
 // Glowing sky through the skylights, a depth of trees and a garden walk.
 const contour=(k,v,u,z)=>[k*(span(v)+u),v,z];
 // Foliage seen through two narrow panes of the original view. These
 // texture the distant tree line only, beyond the modeled garden walk.
 const leaves=[
  [4,381,472,667,731],[102,312,404,573,635],[203,255,351,501,548],
  [312,206,293,432,488],[413,167,253,382,437],[544,124,208,340,393],[659,91,182,307,365]
 ];
 function canopy(edge,j){
  const which=j%4<2?1:3;
  const point=(n,top,offset=0)=>edge(n,14.88-13.71*top/659,offset);
  for(let i=1;i<leaves.length;i++){
   const a=leaves[i-1],b=leaves[i];
   const rect=off=>[point(0,a[0],off),point(1,a[0],off),point(1,b[0],off),point(0,b[0],off)];
   const uv=(row,n)=>[row[which+((j+n)%2)]/2554,row[0]/1436];
   face(...rect(.064),0xbebd82);
   screenPanel(hallArt,rect(0),[uv(a,0),uv(a,1),uv(b,1),uv(b,0)]);
  }
 }
 for(const k of [-1,1]){
  const q=(y,u,z)=>contour(k,y,u,z);
  for(let j=0;j<13;j++)canopy((t,z,off)=>q(-3.46+2.68*(j+t),8.774+off,z),j);
  for(let j=0;j<4;j++)canopy((t,z,off)=>[k*(6.336+2.41*(j+t)),-3.473-off,z],j);
  for(let j=0;j<4;j++)canopy((t,z,off)=>[k*(14.931+2.58*(j+t)),31.364+off,z],j);
  for(let n=0;n<31;n++){
   const y=n-1;
   const grass=(u,v)=>1.34+Math.min(1.97,.176*u)+.155*cos(v*.54);
   for(const [u,U,color] of [[0,2.75,0x9caa62],[2.75,4.35,0xe2be93],[4.35,12.6,0x748448]]){
    const p=(u,y)=>q(y,u,grass(u,y));
    face(p(u,y),p(U,y),p(U,y+1),p(u,y+1),color,u===2.75?3:2);
   }
   const y1=y+noise(n+3),z=grass(7,y1);
   if(n%3===0){
    const p=q(y1,5.55+.36*(n%4),z);
    beam([p[0],p[1],z-.47],[p[0]+.18,p[1]-.06,z+5.48],.093,0x7c6b50);
    for(let j=0;j<3;j++){
     const off=(j%2?1:-1)*(.42+noise(j+n));
     beam([p[0],p[1],z+1.96+j*.56],[p[0]+off,p[1]-1.48+j,z+5.6+j*.65],.052,0x847151);
    }
   }
   for(let j=0;j<7;j++){
    const u=(j<4?1.3:5.23)+noise(n+j+1)*1.45;
    const [x,t]=q(y+j/7,u,0);
    shrub(x,t,grass(u,t)-.1,.81+.61*noise(n*j+9),.36+noise(j*j+6*n)*.77,j===2?2:j%2);
   }
   face(q(y,11.89,1.3),q(y+1,11.89,1.3),q(y+1,11.89,20),q(y,11.89,20),0xe5efff,9);
   beam(q(y,2.72,grass(2.72,y)+.92),q(y+1,2.72,grass(2.72,y+1)+.92),.019,cream,7);
   if(n%2===0)beam(q(y,2.72,grass(2.72,y)),q(y,2.72,grass(2.72,y)+.92),.022,pewter,7);
  }
 }
 box(0,13.8,62,36,15.9,.1,0xf5f8ff);
 box(0,-3.81,62,.08,-1.8,18.15,0xe5efff);
 box(0,31.72,62,.08,-1.8,18.15,0xe5efff);
 for(const k of [-1,1])box(k*30.9,13.8,.08,36,-1.8,18.15,0xe5efff);
 // Radial blue acoustic baffles frame a slightly concave LED video wall.
 const screenRadius=6.03;
 for(let i=0;i<94;i++){
  const a=-PI/2+PI*i/94,b=a+PI/94;
  for(const [r,R,y,Y,tint] of [[6.03,6.51,-.17,.04,0x203263],[6.51,7.181,.036,.39,0x29376a]]){
   face(ar(r,y,a),ar(r,y,b),ar(R,Y,b),ar(R,Y,a),tint);
   face(ar(r,y-.03,a),ar(r,y-.03,b),ar(r,Y+.006,b),ar(r,Y+.006,a),0x182347);
   face(ar(r+.033,y+.016,a),ar(r+.033,y+.016,b),ar(r+.093,y+.033,b),ar(r+.093,y+.033,a),0x456ab8,18);
  }
 }
 const screen=(t,k,offset=0)=>[screenRadius*sin(t),-.173-.108*cos(t)+offset,spring+.887*screenRadius*cos(t)*k];
 // The left and right portions of the original projection carry the Earth
 // and the lander. A narrow star field joins them.
 function panelUV([u,v,h]){
  const x=(u-hallEye[0])*cos(.482)+(hallEye[1]-v)*sin(.482);
  const z=(hallEye[0]-u)*sin(.482)+(hallEye[1]-v)*cos(.482);
  const x0=clamp(1277+1780*x/z,1443,2481);
  const X=1969+(x0-1969)*.972;
  let Y=clamp(890+1780*(hallEye[2]-h)/z,556,994);
  Y=763+(Y-763)*.967;
  Y=Math.min(Y,962+clamp((X-2019)*.048,0,22));
  if(X>1707&&X<2008&&Y>793){
   const d=hypot(X-1577,Y-988),theta=atan2(988-Y,X-1577);
   // Continue the illuminated limb of Earth behind the lectern by
   // sampling an adjacent part of the same arc at the same radius.
   const f=clamp((X-1707)/44,0,1)*clamp((Y-793)/39,0,1);
   const u=theta+Math.max(0,.665-theta)*f*1.23;
   return [(1577+d*cos(u))/2554,(988-d*sin(u))/1436];
  }
  return [X/2554,Y/1436];
 }
 const angle=PI-.00068;
 for(let j=0;j<64;j++){
  const a=-angle/2+j*angle/64,b=a+angle/64;
  face(screen(a,0,-.019),screen(b,0,-.019),screen(b,1,-.019),screen(a,1,-.019),0x8193c3,18);
  for(let n=0;n<12;n++){
   const pts=[screen(a,(n+1)/12),screen(b,(n+1)/12),screen(b,n/12),screen(a,n/12)];
   screenPanel(hallArt,pts,pts.map(panelUV));
  }
 }
 for(let j=0;j<64;j++){
  const left=ar(7.14,-.49,PI*(j/64-.5)),right=ar(7.14,-.49,PI*((j+1)/64-.5));
  face(left,right,[right[0],-.49,-1.46],[left[0],-.49,-1.46],0x222c4a);
 }
 // Projecting stage with four continuous curved nosings and a shadow reveal.
 const platform=.91,yr=2.3;
 for(let i=0;i<5;i++){
  const t=1+.034*(4-i),Y=yr-.12*(4-i),Z=platform-.159*(4-i);
  const edge=(a,z)=>[6.79*t*sin(a),Y+5.25*t*cos(a),z];
  for(let j=0;j<98;j++){
   const a=-PI*.65+1.30*PI*j/98,b=a+1.30*PI/98;
   face(edge(a,Z-.16),edge(b,Z-.16),edge(b,Z-.027),edge(a,Z-.027),0xcd935e,19);
   if(i===0)face(edge(a,-1.441),edge(b,-1.441),edge(b,Z-.16),edge(a,Z-.16),0x875838,19);
   face(edge(a,Z-.027),edge(b,Z-.027),edge(b,Z),edge(a,Z),0xffda97,18);
   api.withFinish(7,()=>api.tri([0,Y,Z],edge(a,Z),edge(b,Z),i===4?0xb98c6a:0xca9863));
  }
 }
 box(0,1.106,11.98,2.30,.06,.849,0xe8bf92,19);
 for(const k of [-1,1]){
  for(let n=0;n<8;n++){
   const h=.7-.177*n;
   box(k*6.457,3.065+.383*n,1.18,.387,-1.4,h+1.406,0xb68557,19);
   box(k*6.456,3.258+.383*n,1.176,.023,h,.011,amber,18);
  }
  for(let i=0;i<3;i++){
   const y=2.955+i*1.16;
   beam([k*7.02,y,.75-i*.537],[k*7.02,y,1.66-i*.537],.029,pewter,7);
  }
  beam([k*7.02,2.894,1.693],[k*7.02,5.56,.45],.034,pewter,7);
 }
 // Curved clear lectern and two gooseneck microphones.
 const px=-.43,py=4.19;
 box(px,py,.545,.484,platform,.032,0x605b65,7);
 box(px,py,.764,.409,platform+1.041,.034,0xddeeff,17);
 box(px,py+.201,.768,.019,platform+1.031,.064,0xd3e0ef,7);
 for(const k of [-1,1]){
  const f=(i,v)=>[px+k*(.093+.475*(i-.43)**2),py+v,platform+.035+i];
  for(let j=0;j<17;j++){
   const a=j/17,b=(j+1)/17;
   face(f(a,-.133),f(a,.131),f(b,.131),f(b,-.133),0xe5e4f4,17);
   for(const v of [-.133,.131])beam(f(a,v),f(b,v),.013,0xd4d4e1,7,4);
  }
  const q=[px+.215*k,py+.074,platform+1.074];
  beam(q,[q[0],q[1],q[2]+.166],.006,ink);
  beam([q[0],q[1],q[2]+.166],[px+.122*k,py+.021,platform+1.333],.007,ink);
 }

 // Carpeted raked bowl. The seating arcs and aisle steps share the same
 // focal point under the stage.
 box(0,13.7,31.2,28.7,-1.67,.227,0x826352);
 const centerY=2.55, pitchR=.868, first=7.93, count=13;
 const T=(r,t,z)=>[r*sin(t),centerY+r*cos(t),z];
 const phi=(r,clear)=>Math.min(1.19,Math.atan(.28)+Math.asin(Math.min(.99,(span(centerY)-clear)/(r*hypot(1,.28)))));
 for(let row=0;row<count;row++){
  const r=first+row*pitchR,r0=r-pitchR*.5,r1=r+pitchR*.5;
  const z=-.536+.0745*row, a=phi(r0,.016),A=phi(r1,.016);
  const n=Math.ceil(2*r*a/.48),step=(t,v)=>T(r0,t,v);
  for(let j=0;j<n;j++){
   const t=2*j/n-1,u=2*(j+1)/n-1;
   face(T(r0,t*a,z),T(r0,u*a,z),T(r1,u*A,z),T(r1,t*A,z),[0x91776d,0x947a70,0x947971][row%3]);
   face(step(t*a,z),step(u*a,z),step(u*a,z-(row?.081:.913)),step(t*a,z-(row?.081:.913)),0x765245);
  }
  for(const k of [-1,1]){
   face(T(r0,k*a,z),T(r1,k*A,z),T(r1,k*A,-1.45),T(r0,k*a,-1.45),0x694d44);
   for(const aisle of [.351*k,(a-.587/r)*k]){
    const th=.412/r;
    const lip=(s,d)=>T(r0+d,aisle+s*th,z+.006);
    face(lip(-1,0),lip(1,0),lip(1,.046),lip(-1,.046),0xd8a06d,19);
    face(lip(-1,.068),lip(-.65,.068),lip(-.65,.092),lip(-1,.092),0xffde9a,18);
    face(lip(.65,.068),lip(1,.068),lip(1,.092),lip(.65,.092),0xffde9a,18);
   }
  }
  const alpha=phi(r,1.145),nSeats=Math.floor(2*r*alpha/.586);
  for(let i=0;i<nSeats;i++){
   const t=alpha*((i+.5)*2/nSeats-1);
   if(Math.abs(Math.abs(t)-.351)*r<.676)continue;
   const [x,y]=T(r,t,z), near=hypot(x-hallEye[0],y-hallEye[1]);
   const {b,q}=frame(x,y,z,-t);
   const shell=[0xcba371,0xc49062,0xcc9d66,0xcda47b,0xb88b5d][(row*7+i)%5];
   const c=0x785038;
   b(0,.018,.496,.458,.367,.079,0x997456);
   b(0,.196,.518,.077,.429,.626,shell,19);
   q([-.086,.059,0],[.086,.059,0],[.086,.059,.39],[-.086,.059,.39],c,7);
   if(near<7.19){
    b(0,.01,.132,.196,.015,.355,c,7);
    b(0,-.019,.285,.332,.006,.021,0x573c33,7);
    b(0,.15,.474,.055,.484,.537,0x976143);
    b(0,.242,.454,.033,.469,.566,0xd8b68a);
    for(const k of [-1,1]){
     b(k*.25,-.008,.045,.417,.598,.05,0xc09061,19);
     b(k*.245,.063,.031,.059,.365,.266,c,7);
     b(k*.239,.214,.041,.074,.429,.621,0xb6794a,19);
    }
   }
  }
 }
 // The rear crossover follows the fan of the back row.
 const outer=first+(count-.5)*pitchR,theta=phi(outer,.016),rear=.36;
 for(let j=0;j<100;j++){
  const a=theta*(j/50-1),b=theta*((j+1)/50-1);
  const start=T(outer,a,rear),end=T(outer,b,rear);
  face(start,end,[end[0],27.86,rear],[start[0],27.86,rear],0x977f72);
  face(start,end,T(outer,b,rear-.069),T(outer,a,rear-.069),0x715649);
 }
 for(const k of [-1,1]){
  const [x,y]=T(outer,theta*k,rear);
  face([x,y,rear],[x,27.87,rear],[k*15.5,27.87,rear],[k*15.5,y,rear],0x977f72);
 }
 // The control room sits between two pairs of acoustic doors.
 box(0,27.92,31.6,.24,-1.52,16.19,0x26344a);
 box(0,27.76,29.6,.18,.34,3.43,0xa56f4a,19);
 box(0,27.53,29.4,.47,3.745,.092,0x684935,19);
 box(0,27.292,29.34,.021,3.759,.05,0xffdd98,18);
 for(let i=-63;i<=63;i++){
  const x=i*.229;
  const top=spring+.875*Math.sqrt(14.79**2-x*x);
  if(top>3.94)box(x,27.682,.081,.128,3.84,top-3.84,0x875739,19);
 }
 for(const k of [-1,1]){
  for(const X of [5.016,11.17]){
   const x=k*X;
   box(x,27.492,2.46,.38,.35,2.57,0x513b36);
   for(const side of [-1,1]){
    box(x+side*.543,27.305,1.066,.127,.363,2.397,0xd9a26d,19);
    box(x+side*.546,27.22,.689,.064,1.614,.863,0x212431,13);
    box(x+side*.546,27.16,.861,.108,1.36,.061,pewter,7);
   }
   box(x,27.266,.679,.051,3.077,.276,0x235a48);
   signage('EXIT',x,27.234,3.214,.403,.129,PI,0xf5ffdf);
   lampPool(x,26.851,1.569,.286);
  }
  for(let i=0;i<3;i++){
   const X=k*(7.1+.835*i);
   box(X,27.547,.816,.294,.454,3.169,0x77533e,19);
   box(X,27.381,.685,.035,.597,2.884,0x544344);
  }
 }
 box(0,27.514,6.52,.366,1.161,2.15,0x32262a);
 for(let i=-2;i<=2;i++)box(i*1.247,27.301,1.197,.099,1.247,1.948,0x313441,13);
 box(0,27.19,6.515,.337,1.142,.118,0xc39463,19);
 box(0,27.117,6.426,.061,1.095,.054,amber,18);
 for(const k of [-1,1]){
  box(k*3.246,27.299,.057,.063,1.182,2.087,0xefd48e,18);
 }
}
rooms.push({
 site:'tx',photo:9,title:'Main auditorium',
 eye:hallEye,target:aim(hallEye,.482),fov:FOV(1780),shift:172/718,
 floor:.36,ceiling:8.4,bounds:[-12.9,.7,12.9,26.56],fill:1.18,build:auditorium
});
