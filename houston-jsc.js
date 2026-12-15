// Existing eastern context in the Clear Lake views. Plan coordinates follow
// plate 1, checked against the rotated ground image. The stepped silhouettes,
// storey counts, cladding and roof relief are estimates from plate 2.
export function johnsonCenter(api,plan){
 const {axis,quad,tri,slab,flat,disk,oval,connect,withFinish,tree}=api;
 const {x:X,y:Y,mx,my}=plan;
 const {sin,cos,PI,min,max,hypot,abs}=Math;
 const deg=PI/180;
 const concrete=0xc6c2b7, ivory=0xe7e6db, warm=0xb39f88, blue=0x495967,
  mortar=0x969089, alum=0xadb4b5, zinc=0x8e989b, dark=0x454b50, pane=0x405667,
  pearl=0xe4e4df, steel=0x777c81, gray=0x98999b, cool=0xb7b8bb, copper=0x957d68;
 const sides=[-1,1];
 const occupied=[];
 // Local metres for architectural features. Correct the two plan scales
 // separately along the long and short axes of rotated buildings.
 function frame(u,v,w,d,heading=0){
  const x=X(u),y=Y(v),t=heading*deg,c=cos(t),s=sin(t);
  const W=w*hypot(mx*c,my*s),D=d*hypot(mx*s,my*c),a=Math.atan2(my*s,mx*c);
  const P=(dx,dy,z=0)=>axis(x,y,dx,dy,a,z);
  const panel=(x0,y0,x1,y1,z,h,color,mat=15)=>withFinish(mat,()=>
   quad(P(x0,y0,z),P(x1,y1,z),P(x1,y1,z+h),P(x0,y0,z+h),color));
  const box=(i,j,w,d,z,h,col,top=col,mat=0)=>{
   const [a0,b0]=P(i,j);
   withFinish(mat,()=>slab(a0,b0,w,d,z,h,col,a,top));
  };
  const patch=(i,j,w,d,z,col,mat=0)=>{
   const [a0,b0]=P(i,j);
   withFinish(mat,()=>flat(a0,b0,w,d,col,a,z));
  };
  const wall=(i,j,w,d,z,h,col,mat=15)=>{
   const X0=i-w/2,X1=i+w/2,Y0=j-d/2,Y1=j+d/2;
   panel(X0,Y0,X1,Y0,z,h,col,mat); panel(X1,Y0,X1,Y1,z,h,col,mat);
   panel(X1,Y1,X0,Y1,z,h,col,mat); panel(X0,Y1,X0,Y0,z,h,col,mat);
  };
  const vent=(i,j,w,d,z,h=1.36,shade=alum)=>{
   box(i,j,w,d,z,h,steel,shade);
   for(const k of sides)patch(i+k*w*.223,j,w*.31,d*.66,z+h+.055,dark,4)
  };
  occupied.push([x,y,W/2,D/2,cos(a),sin(a)]);
  return {x,y,W,D,a,P,panel,box,patch,wall,vent}
 }
 // Low laboratory and service wings. Only the larger roofs have penthouses,
 // service wells and ducts. The roof texture supplies fine standing seams.
 function wing(u,v,w,d,h,top=cool,facade=concrete,rows=0,heading=0,plant=1){
  const g=frame(u,v,w,d,heading),{W,D,wall,panel,patch,vent,box}=g;
  const lip=W+D>75?.84:.54;
  wall(0,0,W,D,.03,h-.03,facade,facade===warm?8:15);
  patch(0,0,W,D,h,ivory);
  patch(0,0,W-2*lip,D-2*lip,h+.12,top);
  if(rows){
   const storey=min(4.21,(h-.85)/rows);
   for(let j=0;j<rows;j++)for(const k of sides){
    const z=.94+j*storey,l=k*(D/2+.136),i=k*(W/2+.136);
    panel(-W*.467,l,W*.467,l,z,storey*.55,pane,1);
    if(D>26)panel(i,-D*.429,i,D*.429,z,storey*.55,blue,14)
   }
  }
  if(plant&&W>17&&D>13){
   const z=h+.124;
   const orient=Math.floor(u*.71+v*.26)%4;
   const k=orient%2?-1:1;
   vent(-.19*W*k,-.136*D,min(9,W*.29),min(6,D*.25),z,1.11+.21*orient,orient<2?alum:concrete);
   if(W>40&&D>24){
    if(orient===1||orient===2){
     for(let j=-1;j<2;j++)box(.185*W*k,j*.138*D,min(12,W*.23),min(3,D*.098),z,.55,zinc,cool)
    }else box(.18*W*k,.06*D,min(17,W*.26),min(9,D*.3),z,1.82,zinc,orient?pearl:gray);
    patch(0,-.14*D,W*.26,1.65,z+.14,mortar);
    patch(.137*W*k,-.065*D,1.65,D*.18,z+.14,mortar)
   }
   if(plant>1)for(let j=0;j<4;j++){
    vent((j-1.5)*.201*W,.32*D,min(7,W*.15),min(4.1,D*.12),z,1.12,j%2?concrete:cool)
   }
  }
  return g
 }
 // The long office blocks have deep spandrels, continuous horizontal strips
 // of glass and recessed ground floors. Stack wall strips without end caps.
 function office(u,v,w,d,f,top,heading=0,piers=false){
  const {W,D,wall,panel,patch,vent,box}=frame(u,v,w,d,heading);
  const h=4.22*f+.8;
  for(let j=0;j<f;j++){
   const z=.04+j*4.22;
   wall(0,0,W,D,z,2.76,j===0?blue:pane,1);
   wall(0,0,W+.35,D+.35,z+2.76,1.46,j%3?concrete:ivory,15)
  }
  wall(0,0,W+.35,D+.35,h-.76,.76,ivory);
  patch(0,0,W+.35,D+.35,h,concrete);
  patch(0,0,W-1.23,D-1.23,h+.12,top);
  for(const k of sides){
   const n=Math.max(3,Math.round(W/6.9));
   for(let i=0;i<=n;i++){
    if(!piers&&i!==0&&i!==n)continue;
    const x=(i/n-.5)*(W-1.17),y=k*(D/2+.29);
    panel(x-.57,y,x+.57,y,.14,h-.14,ivory);
   }
   for(let i of sides){
    const a=k*(W/2+.28),b=i*D*.365;
    panel(a,b-1.3,a,b+1.3,.12,h-.12,concrete);
   }
  }
  const cap=min(W*.47,28),depth=min(D*.39,12);
  box(.06*W,0,cap,depth,h+.124,3.78,mortar,cool);
  patch(.06*W,0,cap-1.12,depth-.93,h+4,alum);
  for(const k of sides){
   const y=k*D*.32;
   vent(-.235*W,y,min(W*.22,10),min(D*.16,6),h+.125,1.72);
   vent(.288*W,y,min(W*.12,7),min(D*.13,4),h+.125,1.56)
  }
  box(0,D/2+1.73,min(15,.38*W),4.2,3.04,.49,mortar,cool);
 }
 // Raised sections of the great halls. A clerestory spans the low entrance
 // wall. The taller bays have a pale metal skin over a darker concrete base.
 function hall(u,v,w,d,h,top=pearl){
  const {W,D,wall,panel,box,patch,vent}=frame(u,v,w,d);
  wall(0,0,W,D,.035,4.1,mortar);
  wall(0,0,W,D,4.135,h-4.135,ivory,0);
  patch(0,0,W,D,h,concrete);
  patch(0,0,W-1.53,D-1.53,h+.137,top);
  const n=Math.max(2,Math.round(W/12));
  for(const k of sides){
   const y=k*(D/2+.23);
   panel(-W*.48,y,W*.48,y,h-4.2,2.2,blue,14);
   for(let j=0;j<=n;j++){
    const x=(j/n-.5)*(W-1.46);
    panel(x-.52,y+k*.22,x+.52,y+k*.22,.1,h-.1,concrete,7)
   }
   const x=k*(W/2+.25);
   panel(x,-D*.28,x,D*.28,.04,h*.714,zinc,7);
   panel(x+.1*k,-D*.29,x+.1*k,D*.29,.35*h,1.41,blue,14)
  }
  for(let j=0;j<Math.floor(n*.5);j++){
   const x=((j+.5)/Math.floor(n*.5)-.5)*W;
   vent(x,-D*.296,min(6.5,W*.12),min(3.45,D*.18),h+.15,1.34);
   patch(x,D*.264,min(8,W*.17),1.57,h+.275,alum)
  }
  box(0,D*.5+1.1,W*.38,2.68,4.46,.58,zinc,concrete);
 }
 // The narrow mirrored courtyards frame the wooded lawn. The high office
 // roofs at the far end and the south side are distinctive from Clear Lake.
 office(1012.5,633.45,24.5,7.52,9,gray);
 office(1046.36,601.68,24.1,12.69,7,0x878682);
 office(1046.34,583.72,24.4,12.11,5,cool);
 office(915.6,582.64,18.65,6.68,6,cool,0,true);
 office(916.24,554.54,21.4,7.51,4,pearl,0,true);
 wing(915.93,568.03,13.4,7.4,7.78,gray,warm,1);
 wing(917.1,561.78,17.41,7.3,4.23,zinc,concrete,1);
 wing(910.12,541.82,8.95,9.6,9.34,gray,concrete,2);
 wing(925.49,544.1,7.52,10.55,7.43,cool,concrete,1);
 wing(937.49,546.13,9.35,15.3,12.46,cool,concrete,2);
 wing(952.32,558.38,15.94,20.45,18.47,0xa4a298,concrete,2,0,2);
 wing(937.57,567.21,13.67,9.66,24.95,pearl,ivory,1,0,2);
 wing(963.49,563.71,6.73,7.06,8.81,mortar,concrete,1);
 wing(973.74,557.64,12.98,22.73,14.02,cool,concrete,2,0,2);
 wing(977.97,584.1,21.42,11.45,9.36,0x76746b,warm,1);
 wing(1035.58,555.86,9.34,18.49,15.32,cool,concrete,3);
 wing(1048.97,559.51,16.42,19.66,16.71,gray,concrete,3,0,2);
 wing(1069.9,544.25,13.15,5.82,12.24,gray,concrete,1);
 wing(1080.1,555.76,7.98,9.51,10,gray,concrete,1);
 // The broad round roof and crossed seams are visible in the aerial tile.
 {
  const x=X(1070.29),y=Y(555.12),r=23.85;
  occupied.push([x,y,r,r,1,0]);
  withFinish(15,()=>disk(x,y,r,r,.08,12.9,concrete,0,ivory,24));
  const ring=oval(x,y,r,r,13,0,24),c=[x,y,15.33];
  withFinish(0,()=>{
   for(let i=0;i<24;i++){
    const p=ring[i],q=ring[(i+1)%24];
    tri(c,p,q,i%6===0?cool:pearl);
    if(i%6===2)quad([x,y,15.39],[p[0],p[1],13.1],[p[0]+1.16,p[1],13.1],[x+1.16,y,15.39],zinc)
   }
  })
 }
 wing(1079.92,575.41,22.34,7.38,13.76,pearl,ivory,2);
 wing(1077.46,586.27,17.46,8.44,17.86,pearl,ivory,2);
 wing(1077.06,580.51,13.5,4.86,8.4,cool,ivory,1);
 wing(1041.83,619.62,9.1,12.76,11.97,cool,concrete,2);
 wing(1115.62,474.03,18.16,9.7,11.91,pearl,concrete,2);
 wing(1122.64,495.26,11.8,5.49,8.03,gray,concrete,1,-33);
 wing(1111.43,508.8,10.23,9,7.74,0xae9f99,warm,1);
 // Low wings and the long two-part spine on the south edge of the quadrangle.
 wing(953.87,610.57,11.71,21.96,14.24,gray,concrete,2,0,2);
 wing(965.88,612.42,12.53,12.26,12.47,gray,concrete,1);
 wing(953.53,628.02,26.15,11.78,10.56,0x828485,concrete,2,0,2);
 wing(919.49,627.44,27.22,13.85,10.78,gray,warm,2,0,2);
 wing(933.23,656.77,22.84,9.95,12.93,pearl,warm,2,0,2);
 wing(927.68,666.69,9.48,9.8,11.72,pearl,concrete,1);
 wing(961.57,656.51,16.4,10.05,13,pearl,warm,2);
 wing(955.44,667.33,19.19,9.04,10.87,0x9a9698,warm,2);
 wing(986.63,635.45,12.29,12.07,14.86,cool,concrete,2);
 wing(986.58,651.85,12.33,20.52,17.73,gray,concrete,3);
 // The main high-bay complex lies north of the east-west service drive.
 // A long clerestory links two end blocks. The forward wing has a lower
 // roof and a row of skylights along the centre of its wide span.
 hall(1014.28,463.92,51.93,11.92,28.72);
 hall(1031.81,444.01,8.99,12.18,21.88);
 wing(1035.31,470.91,12.88,5.15,13.28,pearl,concrete,1);
 wing(1036.17,439.07,8.96,15.92,8.35,cool,concrete,1);
 const loft=wing(1012.74,481.41,14.01,24.24,13.44,cool,ivory,1,0,0);
 for(let k=0;k<5;k++){
  const y=loft.D*(k-2)*.181;
  loft.box(0,y,loft.W*.56,2.49,13.55,.82,zinc,pearl);
 }
 wing(1012.52,512.17,48.73,10.58,14.95,gray,concrete,2,0,2);
 wing(1012.28,511.78,11.43,11.23,19.76,cool,concrete,1);
 wing(1012.52,530.44,18.33,12.98,12.96,pearl,concrete,2,0,2);
 wing(991.21,529.96,20.58,7.09,7.46,0x676c68,warm,1);
 wing(1030.38,531.2,16.57,5.86,8.64,gray,concrete,1);
 wing(1072.89,434.67,22.46,17.84,12.21,0xb8b6af,concrete,1,0,2);
 wing(1066.48,426.02,10.64,4.72,13.13,cool,concrete,1);
 wing(1068.12,444.29,10.61,5.01,10.71,cool,concrete,1);
 wing(1079.02,475.63,9.85,16.09,16.8,gray,concrete,2);
 wing(1065.53,480.05,15.31,10.06,8.16,cool,concrete,1);
 wing(1078.83,466.78,10.32,4.11,7.62,cool,concrete,0);
 // Stacked volumes along the west engineering road. The taller light
 // volumes are set back behind the dark lower workshops and service bays.
 wing(939.43,459.26,19.75,9.2,17.96,pearl,concrete,2);
 wing(939.79,450.11,11.31,9.21,16.42,pearl,ivory,1);
 wing(939.67,467.99,18.07,8.86,12.41,0x9b7764,warm,2);
 wing(927.88,486.05,12.72,13.63,12.07,0x989196,warm,2);
 wing(936,489.28,20.12,7.34,12.68,gray,concrete,2);
 wing(931.62,477.54,9.02,11.88,32.72,pearl,ivory,0);
 hall(939.68,478.66,8.12,9.22,33.42);
 wing(912.91,486.85,11.85,12.14,9.33,gray,concrete,1);
 wing(967.54,489.47,6.91,9.13,8.73,gray,concrete,1);
 wing(952.25,478.47,8.64,3.5,9.17,pearl);
 wing(964.28,465.18,6.27,8.03,8.98,gray,concrete,1);
 wing(955.09,441.37,8.74,8.9,5.67,gray);
 wing(883.8,473.83,8.81,20.91,10.28,0xa99c8e,warm,2);
 wing(867.77,494.45,8.63,4.19,5.39,pearl);
 wing(880.01,494.6,13.1,4.32,4.44,gray);
 wing(924.36,421,7.71,5.12,13.19,pearl,ivory,1);
 wing(918.69,428.39,12.36,6.66,9.28,gray,concrete,1);
 wing(931.2,430.89,8.94,4.55,12.06,cool,concrete,2);
 // Two angled bars and a low L-shaped block bordering the western lots.
 wing(826.24,520.54,21.25,8.53,11.14,cool,concrete,2);
 wing(830.63,527.69,16.33,5.73,7.33,0xb89f8c,warm,1);
 wing(827.61,533.09,8.43,4.81,6.42,gray,concrete,1);
 office(870.32,534.43,21.54,9.14,4,pearl,-21.8);
 wing(885.1,530.51,8.42,7.13,12.43,cool,ivory,2,-17.5);
 wing(866.17,584.11,21.47,9.26,10.39,cool,warm,1);
 office(877.78,599.56,25.72,8.08,3,cool,-21.9);
 wing(884.11,586.89,13.18,4.46,10.98,cool,concrete,2,65.69);
 wing(878.81,643.04,6.14,14.54,10.66,gray,concrete,1);
 hall(865.24,639.91,14.93,7.68,16.88,cool);
 wing(864.36,633.18,9.69,4.56,11.26,gray);
 wing(861.43,655.38,4.46,23.12,5.16,cool,ivory,1);
 // A long, pale gabled roof stands apart in the foreground of plate 2.
 {
  const {P,W,D,wall,panel,box}=frame(872.27,729.26,8.86,35.31);
  const z=13.9;
  wall(0,0,W,D,.035,z-.035,ivory,0);
  for(const k of sides){
   const x=k*(W/2+.48),l=D/2+.77;
   withFinish(0,()=>quad(P(0,-l,z+1.99),P(x,-l,z),P(x,l,z),P(0,l,z+1.99),k<0?pearl:concrete));
   tri(P(-W/2,k*D/2,z),P(W/2,k*D/2,z),P(0,k*D/2,z+1.99),ivory);
   for(let j=0;j<9;j++){
    const y=D*(j-4)/9,edge=k*(W/2+.16);
    if(j===5||j===7)panel(edge,y-3.3,edge,y+3.3,.14,6.81,steel,7);
    else for(let b of [2,8.1])panel(edge,y-4.87,edge,y+4.87,b,1.86,blue,14);
    box(edge,y+6.47,.56,.47,.08,13.8,concrete);
   }
  }
  box(0,0,.92,D+1.64,z+1.82,.34,ivory);
 }
 wing(917.07,755.07,18.46,9.36,7.86,gray,concrete,1);
 wing(918.63,745.39,14.3,4.61,6.65,copper,concrete,1);
 wing(886.03,754.16,8.63,7.9,5.84,gray,concrete,1);
 // Small water towers adjacent to the plant and the western paved yard.
 function tower(u,v,r,h){
  const x=X(u),y=Y(v),n=14;
  let prev;
  withFinish(0,()=>{
   for(const [s,z] of [[.69,.04],[.62,1.9],[.41,4],[.41,h*.7],[1,h*.79],[1,h*.94],[.6,h*.991],[.055,h]]){
    const row=oval(x,y,s*r,s*r,z,0,n);
    if(prev)connect(prev,row,z<h*.7?concrete:ivory);
    prev=row
   }
  });
 }
 tower(862.72,476.41,5.51,26.32);
 tower(1004.71,394.37,7.7,40.58);
 // North field workshops and roof wells, where the service drive bends.
 wing(913.18,225.92,11.54,13.35,13.44,pearl,concrete,2);
 wing(927.94,225.95,17.46,6.94,8.78,pearl,ivory,1);
 wing(931.6,208.71,4.3,10.2,5.54,cool);
 wing(914.53,335.36,15.83,8.74,5.37,cool);
 wing(947.75,389.15,5.13,17.03,13.45,pearl,ivory,1);
 wing(961.98,376.32,16.85,4.26,5.49,concrete);
 wing(978.12,390.22,33.65,21.97,8.53,0xc4ad94,concrete,1,0,0);
 for(let i=0;i<4;i++){
  const u=965.61+8.33*i;
  for(const k of sides){
   const y=Y(390.18+k*5.16),x=X(u);
   slab(x,y,24.19,29.89,8.67,3.96,0xb4aba0,0,0xb6a48e);
   withFinish(4,()=>disk(x,y,8.67,8.67,12.71,0,mortar,0,mortar,10));
  }
 }
 wing(1007.39,361.19,10.04,10.54,8.88,concrete);
 wing(1018.38,361.27,10.65,4.85,6.44,pearl);
 wing(994.78,373.92,5.18,3.49,6.17,pearl);
 wing(1064.29,310.29,9.7,2.93,3.81,ivory,concrete,0,68.2);
 wing(1079.08,325.67,9.37,8.24,5.66,gray);
 wing(1104.19,368.07,4.2,10.04,7.62,pearl);
 wing(1115.13,382.65,13.57,3.25,6.52,gray);
 wing(1128.65,370.57,13.72,7.76,17.92,pearl,ivory,1);
 wing(1132.86,353.91,5.77,4.69,6.66,pearl);
 wing(1158.35,396.2,9.37,10.03,8.14,cool,concrete,1);
 wing(1268.68,366.8,5.38,10.75,8.39,pearl);
 wing(1283.28,359.14,10.96,5.08,6.27,concrete);
 // Two strips of small pale roofs and parking courts next to the shore.
 for(const [u,v,w,d,a=0] of [
  [1157,430.34,5.78,11.48],[1157,443.42,5.78,11.9],[1168.23,426.52,12.72,5.49],
  [1175.57,440.55,11.96,5.03,-28],[1182.36,423.71,5.64,11.41],
  [1248.13,421.76,5.47,10.36],[1259.96,419.57,12.64,5.41],[1282.81,421.55,5.81,10.42],
  [1259.37,451.91,6.05,9.88],[1268.12,459.85,11.42,4.96],[1282.53,452.26,5.91,10.42]
 ])wing(u,v,w,d,7.94,pearl,concrete,1,a,0);
 for(const v of [420.59,427.43]){
  for(const [u,w] of [[1202.92,10.17],[1213.36,4.54],[1225.29,4.35],[1236.14,10.67]]){
   wing(u,v,w,5.36,6.82,pearl,ivory,1,0,0)
  }
 }
 // Commercial roofs along the diagonal road, kept in the same projection
 // as the underlying angled lots. The two courts have open central wells.
 for(const [u,v,w,d,a,h,col] of [
  [1180.09,643.13,14.27,10.97,40,14.77,pearl],[1173.85,657.79,14.65,10.9,40,12.04,pearl],
  [1164.72,675.89,19.26,14.96,40,13.74,cool],[1152.15,665.42,11.34,9.77,40,11.2,gray],
  [1144,679.64,11.65,6.41,40,9.12,gray],[1155.64,689.37,14.08,6.69,40,8.74,concrete],
  [1130.58,690.59,19.92,14.4,40,9.14,cool],[1176.65,733.33,21.5,8.47,-40.1,10.44,gray],
  [1188.12,743.38,19.73,6.49,-66.1,10.52,pearl],[1158.79,720.61,8.69,9.8,40,9.14,mortar],
  [1119.94,714.47,10.12,7.11,40,10.94,concrete],[1114.38,721.56,14.14,8.71,-41,11.57,cool],
  [1134.7,752,16.14,6.57,40,12.17,cool],[1146.65,762.96,14.14,7.32,40,9.27,cool],
  [1128.51,769.3,18.14,14.16,-41,15.46,pearl],[1158.98,774.26,9.14,9.41,40,10.41,pearl],
  [1074.61,752.84,13.44,12.68,40,14.74,pearl],[1040.78,758.68,15.49,11.86,-42.6,11.24,cool],
  [1017.63,781.07,9.14,6.74,-41,8.58,gray],[1188.51,781.84,11.11,9.38,40,12.3,pearl]
 ])wing(u,v,w,d,h,col,concrete,1,a,1);
 for(const [u,v] of [[1167.46,703.27],[1185.72,719.09]]){
  const offset=(i,j)=>[u+i*.778-j*.629,v+i*.629+j*.778];
  for(const k of sides){
   wing(...offset(0,k*4.09),18.63,3.69,11.98,pearl,concrete,2,39,0);
   wing(...offset(7.36*k,0),3.31,5.35,11.94,pearl,concrete,1,39,0)
  }
 }
 // Hip roofs over the shoreline neighborhood. Individual short bars
 // follow the turns in the two gridded developments beyond the center.
 let seed=83921;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const red=[0xa46b54,0xb88061,0x915f50,0x956450,0x805b4f];
 const slate=[0x70675f,0x686d72,0x9a8f83,0x575f68,0x93908b,0x636669];
 function hip(u,v,w,d,a,tile=false){
  const {P,W,D,panel,wall}=frame(u,v,w,d,a);
  const list=tile?red:slate;
  const roof=list[Math.floor(random()*list.length)],z=(tile?7.42:4.73)+random()*1.74;
  wall(0,0,W,D,.02,z-.02,tile?0xd8b599:[ivory,0xb8b1a7,0xb7aa95,0xa78f7a][Math.floor(u+v*7)%4]);
  const x=W*.5+.59,y=D*.5+.59;
  const apex=k=>P(k*(x-min(x*.81,y*.726)),0,z+min(y*.52,4.04));
  for(const k of sides){
   withFinish(0,()=>{
    quad(P(-x,k*y,z),P(x,k*y,z),apex(1),apex(-1),roof);
    tri(P(k*x,-y,z),P(k*x,y,z),apex(k),roof)
   });
   const b=k*(D*.5+.15);
   if(tile)panel(-W*.445,b,W*.445,b,3.69,1.93,pane,14);
   else panel(-W*.28,b,W*.17,b,1.62,1.66,blue,14)
  }
 }
 for(const [u,v,w,d,a] of [
  [1122.21,249.07,24.87,4.09,-31],[1132.89,250.27,24.15,4.6,-31],
  [1107.84,267.25,11.03,5.02,47],[1125.93,265.76,17.11,4.35,-32],
  [1131.74,277.41,16.14,4.41,-33],[1144.44,267.68,12.77,5.1,-33],
  [1128.66,295.28,12.62,5.76,46],[1137.01,293.91,14.87,5.34,46],
  [1152.44,275.53,13.44,5.7,-33],[1154.88,285.16,12.21,4.39,-33],
  [1158.26,245.43,16.75,5.32,90],[1171.62,249.22,14.18,5.22,0],
  [1188.71,246.1,17.65,5.12,90],[1195.26,245.04,13.18,4.98,90],
  [1209.34,251.21,11.23,4.28,0],[1230.81,243.38,24.69,5.12,-64],
  [1240.59,245.83,19.36,4.2,-70],[1243.53,287.45,26.01,4.94,76],
  [1238.01,288.03,20.64,3.51,78],[1170.68,272.48,16.24,4.92,0],
  [1173.24,281.96,14.59,4.17,5],[1184.33,279.09,14.31,4.29,89],
  [1192.76,274.88,9.61,5.12,90],[1192.06,288.52,12.91,4.2,90],
  [1198.03,302.71,11.84,5.61,90],[1209.59,288.09,33.47,4.16,90],
  [1212.33,314.29,9.88,3.87,-10],[1238.91,312.15,20.38,4.78,0]
 ])hip(u,v,w,d,a,true);
 for(let i=0;i<6;i++)hip(1153.54+14.45*i,230.04,13.72,5.93,0,true);
 for(const y of [261.37,271.53,282.02,296.33]){
  const n=y===261.37?4:2;
  for(let i=0;i<n;i++)hip((y>=282?1229.15:1230.5)-i*11.71,y,10.31,4.69,0,true)
 }
 for(const y of [296.43,306.04])for(let i=0;i<2;i++)hip(1152.79+21.44*i,y,15.8,4.64,0,true);
 // Low angled stores south of the terracotta development.
 for(const [u,v,w,d,a] of [[1169.83,329,21.2,4.25,-45],[1179.82,329.16,16.97,4.65,46],
  [1196.31,330.44,10.51,4.21,-35],[1170.44,345.79,12.11,5,45],
  [1181.05,350.47,11.46,5.47,45],[1189.43,345.94,14.99,4.94,45],
  [1196.49,341.01,9.37,4.44,45]]){
  wing(u,v,w,d,7.39,gray,concrete,1,a,0)
 }
 // Run each row between the roof centers at the ends of a block. Short
 // gaps are breaks in the rows, including those at the canal entrances.
 function houses(a,b,c,d,n,angle){
  for(let j=0;j<n;j++){
   const t=j/(n-1),x=a+(c-a)*t+(random()-.5)*1.21,y=b+(d-b)*t+(random()-.5)*1.31;
   hip(x,y,5.06+random()*2.21,3.06+random()*1.33,angle)
  }
 }
 for(const args of [
  [1189,615,1226,582,8,40],[1239,575,1266,552,6,40],[1274,545,1285,532,3,40],
  [1293,529,1300,520,3,40],[1198,623,1220,604,5,40],[1228,600,1243,592,4,40],
  [1249,582,1269,561,5,40],[1277,552,1285,546,2,40],[1293,555,1300.4,548,3,40],
  [1285,565,1301.1,580,4,-41],[1270,578,1301,603,7,-41],[1263,585,1290,607,6,-41],
  [1202,631,1223,613,5,40],[1231,609,1240,605,2,40],
  [1190,637,1201,647,3,-41],[1206,641,1230,621,5,40],[1249,602,1260,594,3,40],
  [1216,649,1232,638,4,40],[1236,635,1247,627,3,40],[1246,616,1258,626,3,-41],
  [1259,611,1267,604,2,40],[1267,620,1277,611,3,40],[1275,626,1289,617,3,40],
  [1276,634,1285,651,4,-34],[1210,665,1248,639,7,40],[1255,637,1260,633,2,40],
  [1218,674,1259,646,8,40],[1192,678,1204,668,3,40],[1202,688,1212,680,3,40],
  [1207,696,1221,685,4,40],[1212,703,1228,690,4,40],[1228,679,1250,664,5,40],
  [1230,699,1250,684,5,40],[1265,660,1279,657,3,66],[1250,677,1260,670,3,42],
  [1202,719,1213,711,3,40],[1217,718,1241,700,5,40],[1248,695,1262,685,4,40],
  [1269,679,1280,668,3,40]
 ])houses(...args);
 // The service strip drawn on the eastern meadow is absent from the base
 // photo. Only there do the broad hardstands need a separate surface.
 function surface(u,v,w,d,z=.151,col=0x908f89,mat=4){
  withFinish(mat,()=>flat(X(u),Y(v),w*mx,d*my,col,0,z));
 }
 surface(1169.87,435.65,32.3,28.48);
 surface(1240.51,424.86,103.57,14.38);
 surface(1271.94,453.25,39.82,17.94);
 for(const [u,v,w,d] of [[1166.91,416.34,3.32,11],[1187.18,425,5.44,3.31],[1242.89,415.19,3.61,6],
  [1270.06,438.07,3.22,13.12],[1295.32,451.44,10.37,3.7],[1294.08,423.56,9.12,3.24]]){
  surface(u,v,w,d,.158)
 }
 for(const u of [1191.39,1218.83,1244.5,1271.4,1288.85]){
  for(let j=0;j<8;j++)surface(u,419.81+j*1.43,2.01,.092,.218,concrete,3)
 }
 // The walk network under the oaks. The original service roads and parking
 // remain visible between buildings. Narrow crossings structure the lawn.
 const footways=[];
 const paths=[
  [[983,637],[984,626],[985.1,611],[992.2,594],[1002.1,581],[1009.55,569],[1012.6,548],[1013.4,536.69]],
  [[1011.97,629.99],[1012.31,618],[1016.6,606],[1010.44,593],[1002.1,581],[993.36,572],[988.81,551],[982.4,543],[978.9,543],[978.9,547.1]],
  [[972.04,608.54],[977.3,608.54],[986.5,607.3],[995.15,601],[1007.34,602.81],[1016.6,606],[1024.81,603.96],[1034.85,601.93]],
  [[987.65,583.7],[1002.1,581],[1017,584],[1034,584]],
  [[1027.41,530.98],[1024.4,540.52],[1023.51,551.92],[1017.16,565.74],[1009.55,569],[997.56,566.2],[980.31,567]],
  [[986.5,607.3],[997.31,617.56],[1012.31,618],[1026,615.73],[1034.81,607.33]]
 ];
 // Adjacent spans share an edge at each turn. Separate rectangular
 // slabs leave a triangular opening on the outside of every bend.
 for(const nodes of paths){
  const line=nodes.map(([u,v])=>[X(u),Y(v)]);
  const normals=line.slice(1).map(([x,y],i)=>{
   const dx=x-line[i][0],dy=y-line[i][1],length=hypot(dx,dy);
   footways.push([...line[i],dx,dy]);
   return [-dy/length,dx/length]
  });
  const edges=line.map(([x,y],i)=>{
   const a=normals[i-1]||normals[0],b=normals[i]||a;
   const w=1.63/(1+a[0]*b[0]+a[1]*b[1]);
   return sides.map(k=>[x+k*w*(a[0]+b[0]),y+k*w*(a[1]+b[1]),.163])
  });
  withFinish(3,()=>{
   for(let i=1;i<edges.length;i++){
    const a=edges[i-1],b=edges[i];
    quad(a[0],b[0],b[1],a[1],0xc1b5a1)
   }
  })
 }
 // Use a spatial grid so canopy placement remains inexpensive even when
 // adding small buildings. Trees stay clear of roofs at all orientations.
 const mask=new Map();
 for(const block of occupied){
  const [x,y,w,d]=block,r=hypot(w,d)+14;
  for(let i=Math.floor((x-r)/96);i<=Math.floor((x+r)/96);i++){
   for(let j=Math.floor((y-r)/96);j<=Math.floor((y+r)/96);j++){
    const key=i+j*1024;
    if(!mask.has(key))mask.set(key,[]);
    mask.get(key).push(block)
   }
  }
 }
 function oak(u,v,k=1.36){
  const x=X(u),y=Y(v),s=k*(.73+.49*random());
  if(u>965&&u<1044&&v>524&&v<640&&footways.some(([a,b,i,j])=>{
   const t=max(0,min(1,((x-a)*i+(y-b)*j)/(i*i+j*j)));
   return (x-a-t*i)**2+(y-b-t*j)**2<8.51
  }))return;
  if(v>412&&v<415.8&&[983.7,1043.85,1099.16,1166.9,1242.89].some(a=>abs(u-a)<2.65))return;
  if(v>433&&v<445&&abs(u-1270.06)<2.5)return;
  const local=mask.get(Math.floor(x/96)+1024*Math.floor(y/96));
  if(local?.some(([a,b,w,d,c,t])=>abs((x-a)*c+(y-b)*t)<w+4.55*s&&abs((y-b)*c-(x-a)*t)<d+4.55*s))return;
  tree(x,y,s)
 }
 function row(u,v,p,q,n,s=1.21,noise=1.46){
  n=max(2,Math.round(n*.731));
  for(let j=0;j<n;j++){
   const t=(j+.21+.53*random())/n;
   oak(u+(p-u)*t+(random()-.5)*noise,v+(q-v)*t+(random()-.5)*noise,s)
  }
 }
 function grove(u,v,w,d,n,k=1.55){
  n=Math.round(n*.83);
  for(let i=0;i<n;i++){
   const a=random()*2*PI,r=Math.sqrt(random());
   oak(u+cos(a)*w*r,v+sin(a)*d*r,k)
  }
 }
 for(const args of [
  [1000,561,18,23,44,1.62],[1021,563,12,25,28,1.67],[1001,585,15,20,31,1.68],
  [1022,591,12,22,23],[987,615,17,22,36],[1018,616,19,15,31,1.56],
  [1033,627,9,9,9],[910,651,11,15,19],[948,641,44,5,23],[1010,657,12,14,18],
  [1071,447,12,5,10],[1130,488,6,12,8],[921,763,16,8,10],
  [946,759,14,16,36,1.68],[886,651,6,12,14],[879,693,6,5,7],
  [943,281,25,17,47,1.82],[950,318,19,16,29,1.73],[977,257,5,27,12,1.25],
  [1187,369,15,9,14],[1218,341,10,15,13],[1236,369,8,17,11],
  [1072,245,13,10,12],[1060,200,31,14,20,1.8],[1144,198,46,17,34,1.85],
  [1211,209,21,9,17,1.66],[1254,485,29,15,27,1.16]
 ])grove(...args);
 // Short rows rather than continuous belts keep all curb cuts open.
 for(const args of [
  [901.63,420,902.17,444,6],[901.85,448,902.24,494,9],[902.66,505,902.54,618,22],
  [902.47,621,902.71,672,9],[903,681,903.24,727,9],[902.28,742,902.25,776,7],
  [893.15,420,893.09,440,5],[893.55,456,893.65,492,6],[893.71,506,893.64,540,6],
  [893.57,545,893.72,615,13],[893.83,622,893.47,674,10],[893.65,694,893.82,763,11],
  [805.61,534,805.52,639,22,1.42],[811.12,561,810.31,646,15,1.28,3.4],
  [817.57,537,865.55,541.02,10,1.13],[842.93,512,852.49,540,8,1.01],
  [854.69,614,862.27,626,4],[857.44,627,893.23,627.13,7],[870,624,892.79,624,4],
  [864.44,577.27,888.13,576.44,6],[828.68,551.66,828.71,601.73,12],
  [884.83,705,885.02,741,6],[864.72,710.16,864.52,750.24,9,1.48],
  [888.19,746.71,888.11,769.97,5],[861.46,767.17,884.46,769.01,6],
  [907.86,437,935,437,6],[944.62,426.68,973.34,426.6,6],[949.93,470.1,983.44,470.34,7],
  [970.46,413.63,1037.14,413.66,13],[1047.84,414.74,1092.52,414.47,9],
  [1049.68,422,1049.13,488.27,12],[1049.49,493,1049.52,527.16,7],
  [1091.85,417,1091.75,485.66,13],[1091.69,494,1091.65,529,6],
  [1091.63,556.16,1091.91,588.63,6],[1091.73,593.44,1091.51,631.65,8],
  [1102.73,421.61,1102.2,485.78,12],[1103.22,518.28,1103.61,557.55,8],
  [906.26,505.75,971.66,505.29,16],[910,496.85,971.71,496.52,11,1.02],
  [985.05,530,985.42,546.45,5],[978.44,507.2,978.4,530.36,6],
  [918,535.9,946,535.85,6],[948.17,541.7,970.68,541.22,5],
  [910.37,591.23,935.89,591.16,6],[937.29,597.93,938.09,617.16,5],
  [968.29,567.71,981.47,567.1,5],[961.48,593.46,979.13,593.52,4],
  [960.29,570.12,960.35,589.17,5],[1017,520.95,1042.55,521.66,5],
  [1058,539.51,1058.65,588.29,11],[1059.92,598,1059.32,631,6],
  [1070.38,568.3,1088.97,567.54,4],[1078.36,531,1090.09,531.58,3],
  [912,673.57,1021.92,673.13,22],[905.3,682.14,1028.55,682.11,22],
  [914,716.9,945.79,716.93,8],[952.67,685.41,952.57,713.78,6],
  [963.11,687.64,963.17,711.75,5],[1005.7,686.28,1005.67,712.33,5],
  [1017.11,686.08,1016.77,709.64,5],[906.42,733.43,983.18,732.74,24,1.18],
  [982.7,732.73,1010.34,718.33,9,1.18],[1030.75,704.91,1081.87,655.32,15,1.34],
  [1087.04,662.19,1042.61,702.62,15,1.07],[1132,640.37,1199.9,579.19,22,1.13],
  [1140.25,515.75,1140.78,475.86,11,1.23],[1142.53,475,1172.12,453.24,8,1.12],
  [1187.43,451.97,1217.24,442.29,13,1.37],[1218,441.96,1284.68,437.52,16,1.14],
  [1119,414.45,1287.98,413.78,36,1.05],[1156.14,451.55,1184.72,451.67,11],
  [1208.08,434.07,1253.02,433.90,9],[1126.31,311.61,1200.17,311.93,16,1.16],
  [1136,286,1203.27,288.54,16],[1152,264.63,1242.39,265.63,21],
  [1147,234.35,1235.59,234.56,18],[1116,272,1137.75,304.11,10],
  [1178.14,614.72,1229.03,570.52,15],[1194.63,638.07,1230.51,603.27,12],
  [1198,676.15,1251.13,632.51,17],[1201.33,713.48,1268.17,664.42,19],
  [1220.32,706.08,1265.71,674.31,14],[1256.38,565.29,1282.53,539.87,10],
  [1254.75,585.34,1281.83,603.3,9],[1160.69,708.74,1119.15,674.37,12],
  [1147.48,731.79,1190.31,766.08,12],[1122.53,680.55,1036.43,757.66,24]
 ])row(...args);
 // Continue the woodland south of the approach. The treeline tapers at
 // the diagonal edge of the adjacent parking courts, leaving the highway
 // and the curving drainage channel visible across the western grove.
 for(let i=0;i<20;i++)for(let j=0;j<14;j++){
  const u=650+(i+random())*5.09,v=799+(j+random())*5;
  const edge=752-max(0,v-817)*.543;
  if(u>edge-1.53*random())continue;
  tree(X(u),Y(v),1.84+random()*1.17)
 }
}
