// The Texas Space Commission plan and the oblique over Clear Lake use the
// same five districts. The plan is not square-pixel in local coordinates.
// Match roads, bridgeheads and JSC rooftops on the 1700px working copy.
export const plan = {
 mx:3.445,my:3.788,m:3.445,
 x:u=>(u-659)*3.445, y:v=>(v-534)*3.788
};
const {x:X,y:Y,mx,my}=plan;
const {cos,sin,PI,atan2,hypot}=Math;
const tau=2*PI;
const water=0x435e62, curb=0xc9bda6, tan=0xbcad9a, grass=0x627745;

// Water, boardwalks and roads share the local projection. Index each
// ribbon so trees stop at its bank, even on the small footbridges.
export function landscape(api) {
 const {T,tri,quad,link,slab,disk,flat,tree,shrub,lampPool,withFinish}=api;
 const zones=new Map(),waterline=[],bridges=[];
 function mark(x,y,r,wet=false){
  for(let j=Math.floor((y-r-4)/48);j<=Math.floor((y+r+4)/48);j++)
   for(let i=Math.floor((x-r-4)/48);i<=Math.floor((x+r+4)/48);i++){
    const k=j*8192+i;
    if(!zones.has(k))zones.set(k,[]);
    zones.get(k).push([x,y,r,wet])
   }
 }
 const clear=(x,y,d=1)=>!(zones.get(Math.floor(y/48)*8192+Math.floor(x/48))||[]).some(
   ([u,v,r])=>(x-u)**2+(y-v)**2<(r+d)**2);
 const wet=(x,y,d=0)=>(zones.get(Math.floor(y/48)*8192+Math.floor(x/48))||[]).some(
   ([u,v,r,b])=>b&&(x-u)**2+(y-v)**2<(r+d)**2);
 function shape(path,col,z,material=2,smooth=true){
  const vertices=path.map(([x,y])=>new T.Vector3(X(x),Y(y),z));
  const points=(smooth?new T.CatmullRomCurve3(vertices,true).getSpacedPoints(path.length*5).slice(0,-1):vertices)
   .map(p=>p.toArray());
  const faces=T.ShapeUtils.triangulateShape(points.map(([x,y])=>new T.Vector2(x,y)),[]);
  withFinish(material,()=>{for(const [a,b,c] of faces)tri(points[a],points[b],points[c],col)})
 }
 function trace(path,width,mode=0,color=tan,height=.262,closed=false){
  const course=new T.CatmullRomCurve3(path.map(([a,b])=>new T.Vector3(X(a),Y(b),0)),closed);
  const len=course.getLength(),isWater=mode===1,road=mode===2;
  const n=Math.ceil(len/(isWater?11:road?14:8));
  let last;
  for(let i=0;i<=n;i++){
   const t=i/n, s=t*len,p=course.getPointAt(t),dir=course.getTangentAt(t);
   const normal=[-dir.y,dir.x];
   const swing=(isWater?1+.115*sin(s*.019)+.075*sin(s*.053)+.038*sin(s*.17):1);
   const r=width*.5*swing;
   const axis=(off,z)=>[p.x+normal[0]*off,p.y+normal[1]*off,z];
   const waterWalk=!isWater&&!road&&wet(p.x,p.y,-3);
   const beam=waterWalk?.112:0,top=height+beam;
   const rim=road?2.15:isWater?Math.max(3.6,r*.13):.58;
   const row=isWater?[axis(-r-rim,.122),axis(-r,.187),axis(r,.187),axis(r+rim,.122)]:
     [axis(-r-rim,top-.034),axis(-r,top),axis(r,top),axis(r+rim,top-.034)];
   mark(p.x,p.y,r+rim+1.1,isWater);
   if(isWater)waterline.push([p.x,p.y,r+rim,normal[0],normal[1]]);
   if(last){
    const edge=isWater?0x728052:road?0xaba794:0xcfc3af;
    for(let j=0;j<3;j++){
     const mat=j===1?(isWater?5:road?4:3):isWater?2:3;
     withFinish(mat,()=>quad(last.row[j],last.row[j+1],row[j+1],row[j],
       j===1?isWater?water:waterWalk?0xb99771:color:edge,1,false))
    }
    if(road){
     for(const side of [-1,1]){
      const pt=axis(side*(r-.63),top+.028);
      link(...pt.slice(0,2),...last.axis(side*(r-.63),top).slice(0,2),.22,0xe9e4d6,top+.028)
     }
     if(i%2)link(p.x,p.y,last.x,last.y,.2,0xe5cb8b,top+.041)
    }
    if(waterWalk||last.walk){
     for(const side of [-1,1]){
      const a=last.axis(side*(width*.5+.14),last.top),b=axis(side*(r+.14),top);
      const up=(p,z)=>[p[0],p[1],p[2]+z];
      withFinish(9,()=>quad(up(a,-.21),up(b,-.21),up(b,.11),up(a,.11),0x796856));
      withFinish(7,()=>quad(up(a,1.05),up(b,1.05),up(b,1.19),up(a,1.19),0xb7aba0));
      slab(b[0],b[1],.18,.18,b[2]-.11,1.29,0x756557);
      if(i%3===0){
       slab(b[0],b[1],.36,.36,b[2]+1.15,.115,0xf7d185);lampPool(b[0],b[1],3,.44)
      }
     }
    }
   }
   if(!road&&!isWater&&!waterWalk&&i%6===2&&width>5.8){
    const [x,y]=axis((i%12===2?-1:1)*(r+.93),top);
    if(hypot(x,y)>120&&!(Math.abs(x)<130&&y>155&&y<537)){
     slab(x,y,.44,.44,.17,1.31,0x635954);
     slab(x,y,.37,.37,1.48,.26,0xf7d185);lampPool(x,y,3.35,.5)
    }
   }
   if(!isWater&&width>=4.4&&i%3===1){
    const [x,y]=axis((r+.41)*(i%2?-1:1),top);
    api.marks.push([x,y,7.3,4.1,.162,atan2(dir.y,dir.x),1])
   }
   last={row,axis,x:p.x,y:p.y,top,walk:waterWalk};
  }
 }
 // Flood plain runs right through the site. The marsh at the northern
 // boundary has two chains of wooded islands and several feeder channels.
 shape([[463,355],[478,278],[504,222],[558,170],[633,150],[818,148],[882,169],[891,372],
  [871,405],[816,476],[801,524],[799,645],[779,659],[521,659],[505,640],[504,455],[474,411]],grass,.077,2,false);
 shape([[475,350],[501,248],[563,178],[697,157],[830,161],[891,242],[879,349],[793,429],
  [748,409],[739,327],[689,305],[593,335],[550,386]],0x576b44,.088);
 shape([[509,423],[527,350],[581,321],[617,389],[642,473],[646,512],[621,566],[557,584],[512,541]],0x798452,.099);
 shape([[663,509],[790,528],[785,612],[743,647],[692,630],[654,636],[585,640],[515,613],[532,559],[633,532]],0x71804b,.101);
 shape([[727,462],[717,446],[754,355],[800,299],[846,287],[864,338],[849,398],[788,446]],0x75834d,.104);
 const river=(p,w)=>trace(p,w,1);
 river([[461,403],[490,401],[512,398],[536,362],[576,331],[615,219],[675,196],[728,207],[779,248],[839,241],[870,251],[885,294],[885,380],[827,430],[799,468],[793,552],[793,625],[777,648],[717,648],[675,617],[650,580]],37);
 river([[523,396],[513,449],[512,492],[515,520],[510,559],[512,608],[530,641],[565,653],[595,649],[617,641],[638,609],[649,566]],26);
 river([[509,507],[538,521],[564,530],[601,535],[630,536]],27);
 river([[534,543],[527,542],[521,545],[510,538]],44);
 river([[541,366],[532,346],[538,327],[565,315],[579,307],[588,289],[594,248],[618,225],[653,211],[698,204],[728,212],[754,241]],49);
 river([[578,318],[586,349],[601,382],[608,408],[626,457],[638,503]],20);
 river([[598,243],[629,238],[668,233],[705,224],[726,231],[745,250],[760,255],[810,244],[848,243],[866,277],[885,343]],53);
 river([[723,212],[747,239],[747,293],[731,352],[703,425],[679,500]],37);
 river([[682,518],[714,508],[742,494],[781,469],[807,443],[847,408],[886,388]],38);
 river([[720,509],[763,498],[794,487]],55);
 river([[685,527],[711,525],[732,522],[766,515],[792,516]],19);
 river([[617,624],[641,642],[661,645],[690,642],[712,632]],28);
 river([[643,558],[669,566],[687,595],[712,637]],22);
 // Backwaters with irregular coves, widening at the bends.
 for(const [u,v,r] of [[541,335,46],[569,332,36],[598,251,38],[634,224,50],[703,207,56],
   [748,254,62],[739,305,38],[859,247,62],[788,494,91],[780,529,34],[784,642,49],[521,533,41],
   [651,524,74],[668,519,63],[660,535,67],[662,526,70]]){
  mark(X(u),Y(v),r,true);
  const shore=Array.from({length:45},(_,i)=>{
   const t=tau*i/45,rad=r*(1+.062*sin(t*5+u)+.052*cos(t*7+v)+.032*sin(t*12));
   return [X(u)+rad*cos(t),Y(v)+rad*sin(t),.187]
  });
  withFinish(5,()=>{for(let j=0;j<shore.length;j++)tri([X(u),Y(v),.187],shore[j],shore[(j+1)%45],water,1,false)})
 }
 for(const [u,v,w,d] of [[573,327,25,10],[625,219,27,15],[659,220,34,16],[708,203,23,10],[740,256,27,18],[762,246,37,17],
   [695,228,42,18],[874,251,21,14],[870,296,11,18],[544,343,21,14],[769,506,24,11]]){
  withFinish(2,()=>disk(X(u),Y(v),w,d,.12,.105,0x778155,u*.5,0x717f42,24));
  for(let j=0;j<7;j++)shrub(X(u)+cos(tau*j/7)*d*.68,Y(v)+sin(tau*j/7)*d*.53,.21,5.2,3.8,j%4)
 }
 const trail=(p,w=5.2,z=.257,c=tan,close=false)=>trace(p,w,0,c,z,close);
 // Four leaf-shaped loops, the north lake circuit and the two main rings.
 trail([[631,531],[590,524],[560,519],[529,505],[517,482],[520,450],[536,418],[552,397],[569,390],[592,405],[616,454],[639,506]],6.3);
 trail([[629,543],[601,540],[564,543],[538,555],[522,577],[522,609],[544,627],[583,633],[613,617],[636,586],[647,561]],6.7);
 trail([[629,540],[610,547],[602,563],[615,576],[633,576],[646,564]],4.6);
 trail([[547,550],[535,564],[532,588],[544,610],[563,629],[583,638],[598,635]],4.2,.249);
 trail([[687,532],[728,526],[751,529],[772,544],[767,573],[749,603],[725,614],[708,612],[692,600],[677,563]],6.3);
 trail([[638,514],[614,453],[591,394],[570,321],[569,258],[587,216],[647,179],[713,189],[742,229],[744,295],[713,406],[677,508]],5.9);
 trail([[621,464],[597,398],[599,349],[624,311],[687,303],[716,334],[717,384],[690,475]],4.1);
 trail([[687,527],[754,493],[819,439],[866,387],[891,321],[883,253],[851,221],[808,230],[768,280],[728,351],[697,438],[676,511]],6.5);
 trail([[706,416],[743,340],[782,306],[820,291],[856,311],[874,348],[860,390],[807,450],[756,486],[697,523]],5.3);
 trail([[696,499],[712,456],[730,418],[750,410],[765,425],[772,462],[746,499]],4.8);
 trail([[732,393],[754,354],[798,332],[826,355],[836,388],[815,431]],4.7);
 trail([[609,481],[588,436],[566,392],[547,373],[526,399]],3.4);
 // Connections at and beyond the four sides of the occupied block.
 trail([[405,409],[464,409],[510,409],[522,412],[562,451]],7.5);
 trail([[506,502],[545,502],[572,512],[597,517],[628,528]],6.5);
 trail([[506,626],[528,625],[546,614]],5.1);
 trail([[746,603],[766,617],[776,627],[800,627]],6.2);
 trail([[839,412],[856,416],[897,410]],6.2);
 trail([[507,414],[507,532],[507,625],[510,651],[525,660],[751,660],[785,658],[799,645],[801,535],[804,471],[844,423],[895,406],[897,314],[897,153]],7.8,.285,0x9a9889);
 trail([[622,658],[637,621],[648,560]],4.4);
 trail([[699,658],[687,616],[670,560]],4.4);
 trail([[627,658],[637,638],[643,635]],4.3);
 trail([[691,658],[682,637],[677,630]],4.3);
 // Keep the central ring continuous across the lake but open at the
 // south court. The beveled piers sit outside the line of sight.
 for(let [start,end] of [[.63,1.35],[1.78,4.65],[4.78,5.84],[-.39,.59]]){
  const pts=[];
  for(let i=0;i<=40;i++){
   const t=start+(end-start)*i/40;
   pts.push([659+74*cos(t),534+72*sin(t)])
  }
  trail(pts,12.3,.304,0xc8b39b)
 }
 const ring=Array.from({length:56},(_,i)=>[659+31.45*cos(tau*i/56),534+30.7*sin(tau*i/56)]);
 trail(ring,12.4,.312,0xd0c3ad,true);
 // Existing frontage. The outlying straight roads align with the USGS tile.
 trace([[391,409],[426,379],[450,335],[467,274],[495,218],[550,174],[600,150],[682,143],[858,143],[927,147],[965,166],[1013,216],[1076,281],[1140,364],[1198,398],[1258,407],[1303,407]],18,2,0x727470,.155);
 trace([[433,385],[433,472],[433,637],[433,776],[433,954]],15,2,0x686e69,.162);
 trace([[445,345],[445,458],[445,607],[445,782],[445,954]],15,2,0x686e69,.163);
 trace([[333,779],[427,779],[564,779],[652,779],[760,779],[890,779],[919,790],[970,850]],19,2,0x827e74,.166);
 trace([[646,779],[654,772],[659,749]],14,2,0x747069,.288);
 trace([[659,749],[664,772],[673,779]],14,2,0x747069,.288);
 // Junctions at the main drive.
 for(const side of [-1,1]){
  const x=side*8.5;
  flat(x,Y(755),7.4,168,0x77736b,0,.353);
  for(let i=0;i<28;i++){
   const v=665+i*3.8;
   if(Math.abs(v-716.7)<6||Math.abs(v-765.4)<2)continue;
   tree(side*19.8,Y(v),.97+.17*cos(v));tree(side*26.2,Y(v)+6,1.18)
  }
 }
 return {mark,clear,wet,waterline,trail,shape};
}


// Centers and roof radii of the round buildings on the lake island.
// The five roof openings and individual courtyards can be seen in the
// arrival view. Heights and the entries on the far side are estimated.
export const labRoofs=[
 [623.6,555.3,14.05,15.5,5],
 [579.9,555.7,8.95,12,1],[607.9,597.3,9.05,13.6,1],
 [596.7,544.9,5.84,10.3,1],[581.8,572.2,5.04,10,0],
 [567.6,583.6,5.71,11.6,0],[570.2,610.8,5.88,9.8,1],
 [593.6,590.2,5.03,10.8,0],[618.1,581.3,4.58,9,0],
 [530,561.5,3.4,8.3,0],[539.1,559.9,2.52,7,0],
 [534.8,569,2.28,7,0],[561.1,553.9,2.44,7.2,0],
 [593.9,575.2,3.29,8.8,0],[554.9,583.7,3.33,8.6,0],
 [537.8,587.6,2.99,7.6,0],[532.3,592.9,3.3,8.4,0],
 [560.6,593.4,4.01,9.8,0],[580.7,601.6,3.87,8.4,1],
 [595.9,605.9,3.27,7.9,0],[582.1,617.4,2.17,6.1,0],
 [578.9,631.3,2.81,7,0],[569.6,635.6,1.91,6.1,0],
 [544.4,618.1,1.89,6,0]
];
// Each short row follows the adjacent curved path. The two small sports
// surfaces form the ends of the two housing courts on opposite banks.
const west=[
 [528.1,386.4,4,3,36],[529.3,391.4,4.9,4,39],[527.3,394.9,4.1,3.6,42],
 [537,398.7,5.4,4.5,48],[549,409,6.4,4.2,45],[553.3,415,6.4,4.2,44],
 [558.7,420.7,6.3,4.25,46],[566.2,397.9,9.3,4.9,53],[574.1,414,4.2,3.6,65],
 [571.5,419.3,3.1,2.7,66],[559.9,389.8,3,2.8,-16],[568.4,388.9,4,3.2,-12],
 [521.4,415.1,3.9,3.6,45],[524.2,419.2,3.8,4,45],[521.3,421.7,3.8,4.1,45],
 [534.1,424.9,4.4,3,33],[530.8,430,4.5,3.4,36],[536.8,430.8,4.5,3.5,32],
 [540.1,430.5,3.2,3.4,41],[517.2,445.5,3.5,2.5,28],[518.3,450.5,3.6,3.1,29],
 [521.9,453.5,4,3.25,35],[522.1,473.1,4.4,3.8,14],[518.9,479.6,4.2,3.2,16],
 [521.9,488.9,4.3,3.2,23],[532.3,495.7,5.1,3.6,16],[536.4,463.4,6.7,4.5,22],
 [586.5,436.5,17.6,4.7,57,3],[556.6,449.3,18.2,4.9,40,3],
 [582.2,459.4,22.1,5.4,43,3],[610.9,461.8,21.4,5.6,57,3],
 [598.5,490.3,14.5,5.4,28,3],[611.7,503.8,13.6,4.7,28,3],
 [621.8,489.1,20.7,5.2,55,3],[632.1,504.3,13.1,5.2,54,3],
 [545.6,474.6,12.5,5.2,26,3],[556.2,475.3,10.5,4.9,25,3],
 [575.8,490,17,5.7,25,3],[548,510.6,10.4,4.7,19,3],[571.1,512.3,21.3,6.2,14,3],
 [592.7,524.4,9.1,5,16],[613.6,525.2,20.9,5.7,15,3]
];
const east=[
 [704,544,23.6,6.5,11,3],[696.4,551.7,16.7,6.1,-56,3],
 [692.4,566.6,20.6,7.2,46,3],[706.1,558.4,9.3,6.2,-62,3],
 [737.7,535.8,12.6,5.4,10,3],[732.8,540.6,5,5,14,3],[736.7,547.6,10.5,5,12,3],
 [748.4,544.6,4.2,7.1,18],[766.7,546.5,8.3,4.9,11],[775.5,544.4,5.3,4.4,17],
 [776.5,553.4,5.9,4.6,14],[766.8,563.2,7.7,5.3,21],[759.9,566.5,5.5,5.4,20],
 [763.6,573.6,7.5,5.3,19],[737.2,569.7,14.4,6.5,29,3],
 [727.5,571.4,6.2,6,-58,3],[732.6,583.5,9,6.4,28,3],
 [704.6,591.4,10.7,5.3,-37,3],[708.6,601.1,7.8,5.4,52],
 [718.3,595.4,7.9,5.6,53],[720.6,614.4,12.3,5.3,51],
 [729.8,611.5,7.8,4.6,-37],[735.7,612.3,4.2,3.9,-37],
 [744.2,607.1,7,5.3,45],[754.2,611.6,8.2,6.1,44],[750,619.6,4.5,4.8,42],
 [764.1,590.5,6.1,5.3,27],[771.2,591.9,5.9,5.5,25],[771.7,601.1,6.4,4,27],
 [728.2,627.6,6.4,6.6,48],[735.1,625.1,7.7,4.4,-29],[736.3,632.6,8.1,4.8,56]
];
const north=[
 [628,274.2,17.5,22,0,2],[644.8,273.4,6.9,6.5,0],[716.1,308.3,6.8,10.9,0],
 [602.9,347,10.1,12.1,0,2],[635.7,354.3,9.4,10.6,0,2],[667.2,346.1,6,12.8,0],
 [695.1,356.3,18.4,9,0,2],[651.7,375.6,9.4,8.4,0],[617.9,389.8,8,17.8,0,2],
 [697.4,385.6,9.8,9.6,0],[645.1,403.8,7.5,11.2,0],[670.8,403.4,18.6,12.5,0,3]
];
export const campusRoofs={west,east,north};
export function neighborhoods(api,land) {
 const {tri,quad,axis,rect,connect,slab,link,flat,oval,disk,arc,tree,shrub,withFinish,protect,
   signage,pipe,pavilion,roundLab,lampPool}=api;
 const {trail,clear}=land;
 const limestone=0xe3ded2, fascia=0xbfcad0;
 // Roof gardens, fluted perimeter canopies and shaded pedestrian entries.
 for(const [u,v,r,h,lights] of labRoofs){
  const x=X(u),y=Y(v),radius=r*3.53;
  const holes=lights===5?[[6,0,11],[-18,-11,6.9],[0,-26,7.7],[-11,14,7],[15,20,6.5]]:
    lights?[[r>7?5:1,-2,radius*.344]]:[];
  roundLab(x,y,radius,holes,h);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   api.marks.push([x+(radius+1.8)*cos(a),y+(radius+1.8)*sin(a),7,7,.41,a,1])
  }
  disk(x,y,radius+4.7,radius+4.7,.208,0,0xb6b1a1,0,0xb6b1a1,48);
  arc(x,y,radius+1.22,1.25,h+.3,.24,0x83888b);
  if(r>4)arc(x,y,radius+1.2,.29,h+.18,.17,0xf7d185);
  const door=atan2(566-v,596-u),count=r>6?2:1;
  for(let j=0;j<count;j++){
   const t=door+PI*j,p=(d,l,h)=>axis(x,y,d,l,t,h);
   const [a,b]=p(radius+1.4,0);
   const w=Math.min(12,radius*.85);
   slab(a,b,5.4,w,3.46,.51,0x996949,t,limestone);
   for(let k of [-1,1]){
    const [c,d]=p(radius+3.47,k*(w/2-.49));
    slab(c,d,.29,.29,.22,3.32,0x70665f,t);
    const q=p(radius+.33,k*.96,.33);
    withFinish(14,()=>slab(q[0],q[1],.28,1.77,.32,3.09,0x364954,t));
    shrub(c+k*1.2,d,.21,2.7,1.6,j%2)
   }
   lampPool(a,b,4,.86)
  }
  if(r>=4){
   const n=Math.ceil(radius*.91);
   for(let j=0;j<n;j++){
    const a=tau*(j+.5)/n;
    const [xx,yy]=axis(x,y,radius+.37,0,a);
    slab(xx,yy,.73,.32,.21,h-.2,j%3?fascia:0xc19b77,a);
    const a0=axis(x,y,radius+1.38,0,a,h+1.35),a1=axis(x,y,radius+1.38,0,a+tau/n,h+1.35);
    link(a0[0],a0[1],a1[0],a1[1],.43,0x9aa3aa,h+1.37)
   }
   for(let j=1;j<h/4.6;j++)arc(x,y,radius-.18,.78,j*4.55,.34,0xc4cad1)
  }
 }
 // Low stepped cylinder at the tip of the island, visible through the trees.
 const x=X(535.4),y=Y(610.4);
 protect(x,y,68,69);
 for(let i=0;i<7;i++)disk(x,y,32-i*3.05,32-i*3.05,.19+i*.52,.53,0x948774,0,i%2?0xb6ae96:0xa99c8a,48);
 arc(x,y,26.45,.41,1.8,.16,0xe1d6be);
 for(const pts of [
   [[548,611],[565,605],[573,597],[589,582],[603,563]],
   [[524,591],[545,588],[550,601],[555,622]],
   [[547,550],[564,562],[578,565],[589,570],[602,579],[607,588]],
   [[570,633],[572,622],[563,601],[549,586],[539,570],[536,556]],
   [[583,555],[593,556],[606,552]],[[627,567],[616,575],[604,583],[596,597],[598,629]],
   [[569,621],[578,613],[589,611],[602,615],[617,602]]
 ])trail(pts,3.25,.241,0xb2a28b);

 for(const [u,v,w,d,degrees,f=2] of [...west,...east,...north]){
  const x=X(u),y=Y(v),a=degrees*PI/180,wide=w*mx,deep=d*my;
  const height=f*4.3+1.65;
  flat(x,y,wide+7.2,deep+6.5,0xc2bcad,a,.216);
  pavilion(x,y,wide,deep,f,a,height);
  const [ex,ey]=axis(x,y,0,-deep/2-1,a);
  if(w>=7){
   slab(ex,ey,Math.min(11.5,wide*.35),3.7,3.7,.57,0xc6c4b7,a,0xc9d3d9);
   for(const k of [-1,1]){
    const [ax,ay]=axis(x,y,k*Math.min(4.32,wide*.124),-deep/2-2.4,a);
    slab(ax,ay,.32,.32,.22,3.5,0xa69a8c,a)
   }
   lampPool(ex,ey,3.5,.72)
  }
  if(w>=14.4){
   const [ax,ay]=axis(x,y,-wide*.23,0,a);
   slab(ax,ay,.55,deep+1.96,height+1.15,.13,0xb1b5b2,a);
   for(const k of [-1,1]) {
    const [tx,ty]=axis(x,y,k*(wide*.5+5),0,a);
    if(clear(tx,ty,2.1))shrub(tx,ty,.19,5.1,2.5,1)
   }
  }
 }
 // The north spine is a tree-lined path and watercourse between the long
 // classroom buildings. It ends at a wetland crossing on the horizon.
 for(const k of [-1,1]){
  trail([[659+4.5*k,418],[659+4.5*k,335],[659+4.5*k,251],[659+4.5*k,198]],5.6,.285);
  for(let i=0;i<27;i++){
   const u=659+8.5*k,v=418-i*6.3;
   if(clear(X(u),Y(v),2.5)&&!(u>664&&v>338&&v<357)&&!(u<658&&v>369&&v<385)&&v<395)tree(X(u),Y(v),1.07)
  }
 }
 trail([[637,148],[637,206],[637,273],[643,299],[655,302]],6.7,.271);
 trail([[615,275],[637,275],[659,279]],4.3);
 trail([[583,345],[613,344],[648,349],[657,351],[686,345],[712,354]],4.1,.267);
 trail([[601,378],[629,379],[652,380],[679,380],[694,389],[720,390]],5,.268);
 trail([[636,429],[634,399],[629,370],[622,340],[607,317]],4.2);
 trail([[677,428],[681,406],[682,357],[696,315],[716,307]],3.8);
 // Walks between the rows of housing and the two shared courts.
 for(const path of [
  [[642,514],[629,488],[622,466],[610,445],[602,438]],
  [[620,524],[606,513],[578,502],[554,495],[535,485],[522,477]],
  [[610,517],[618,506],[606,493],[584,479],[554,460],[531,435]],
  [[549,400],[563,415],[580,437],[596,459],[607,483],[624,507]],
  [[688,540],[710,548],[733,557],[753,560],[772,555]],
  [[683,557],[707,568],[728,581],[752,588],[771,595]],
  [[692,581],[703,591],[723,607],[744,619],[760,626]],
  [[762,536],[757,561],[745,580],[730,596],[725,612],[734,628]]
 ])trail(path,3.75,.242);
 for(const [u,v,a] of [[549,421,.82],[761,617,.74]]){
  const x=X(u),y=Y(v);
  protect(x,y,64,41,a);
  flat(x,y,64,41,0x808f78,a,.232);
  const stamp=(u,v,w,d,z,h,c)=>{
   const [X,Y]=axis(x,y,u,v,a);slab(X,Y,w,d,z,h,c,a)
  };
  for(const side of [-1,1]){
   stamp(14*side,0,25.5,32,.237,.013,0x54756f);
   for(const k of [-1,1]){
    stamp(14*side,12*k,18,.17,.251,.009,0xeee8d9);
    stamp(14*side+9*k,0,.17,24,.251,.009,0xeee8d9);
    stamp(14*side+9*k,0,.24,.24,.24,1.14,0x626563)
   }
   stamp(14*side,0,18,.1,.27,1,0x737a77);
   for(let j=0;j<10;j++)stamp(-28+j*6,19*side,.21,.21,.22,3,0x515955);
   stamp(0,19*side,59,.13,3.21,.15,0x82857e)
  }
 }
}


// Stadium satellites and the chain of silver-roofed oval pavilions.
// The composite plan resolves their footprints best. The lakeside
// perspective supplies the copper structure and the colors of the court.
export function sports(api,land){
 const {quad,tri,connect,disk,oval,slab,flat,axis,link,parking,tree,shrub,withFinish,protect,lampPool}=api;
 const angle=.74;
 function capsule(u,v,w,d,h){
  const x=X(u),y=Y(v),r=w*mx/2,s=d*my/2,a=angle,n=48;
  protect(x,y,2*r,2*s,a);
  const rim=(z,k)=>Array.from({length:n},(_,i)=>{
   const t=tau*i/n;
   const signed=t=>Math.sign(t)*Math.abs(t)**.745;
   return axis(x,y,r*k*signed(cos(t)),s*k*signed(sin(t)),a,z)
  });
  const base=rim(.15,1),eave=rim(h,1);
  withFinish(14,()=>connect(base,eave,0x496374));
  for(let j=0;j<n;j+=w<9?3:1){
   const q=base[j];
   slab(q[0],q[1],.35,.57,.31,h,j%3?0xc69e75:0xb5a38a,a)
  }
  for(let z=4.36;z<h;z+=4.4)connect(rim(z,1.017),rim(z+.38,1.017),0xb3b7b8);
  connect(rim(h-.28,1.04),rim(h+.65,1.04),0xebebdd);
  connect(rim(h-.49,1.035),rim(h-.28,1.035),0xf7d185);
  const top=rim(h+.65,1.04);
  for(let j=0;j<n;j++)tri(top[j],top[(j+1)%n],[x,y,h+1.13],0xd4d8df,.99+.025*cos(j));
  const [dx,dy]=axis(x,y,0,s+1.4,a);
  slab(dx,dy,Math.min(r,10),5.4,3.2,.64,0xdacdb6,a);
  lampPool(dx,dy,6,.7);
 }
 for(const unit of [[726,418.5,7.8,13.9,9.2],[760.4,444.7,8.4,12.7,8.8],
  [751.4,472.7,19.5,31,14],[714,470.6,8.9,14.6,8],[708,457,5.2,7.7,6],
  [728.1,431,5.2,8.8,6],[803.5,299.2,13.2,20.6,11.5],[835.6,285.3,10.8,16.3,9.6],
  [832.1,300.8,6.1,7.5,6.6],[820.5,286.1,4.9,7.4,6.7],[814.9,405,6.85,11,9.5],[830,402,5.7,9,7.2],[827.1,410.3,4.4,6.8,6.5]])capsule(...unit);
 // The round clay court has inset planting wells and stepped benches.
 const cx=X(737),cy=Y(450);
 protect(cx,cy,128,133);
 disk(cx,cy,60,66,.18,.148,0xb76c50,0,0xbb654a,72);
 for(let j=0;j<4;j++){
  const u=j*PI*.5+.36,pt=(l,d,z)=>axis(cx,cy,l,d,u,z);
  for(let i=0;i<3;i++){
   const [x,y]=pt(50+i*2,0);
   slab(x,y,1.92,19,.3,.34+i*.34,0xa45f44,u,0xd6865c);
  }
  const [tx,ty]=pt(20,5,.4);
  disk(tx,ty,6.9,6.9,.33,.17,0x775a46,0,0x728046,18);
  for(let i=0;i<9;i++)shrub(tx+cos(tau*i/9)*5,ty+sin(tau*i/9)*5,.51,2.62,1.48,i%3);
  tree(tx,ty,1.09)
 }
 const ax=X(834.3),ay=Y(339.6);
 protect(ax,ay,111,187,.746);
 parking(ax,ay,108,177,.746);
 for(const side of [-1,1]){
  for(let j=0;j<13;j++){
   const [x,y]=axis(ax,ay,side*59,j*13-79,.746);
   if(j%4)tree(x,y,.87);else{
    slab(x,y,.31,.31,.22,5.87,0x424c4c);
    slab(x,y,.42,2.9,6,.29,0xf7d185,.74);lampPool(x,y,11,.8)
   }
  }
 }
 const {trail}=land;
 trail([[684,513],[718,472],[735,453],[753,431],[772,409],[802,378],[834,341],[864,313],[883,276]],5.9,.312,0xbaac9d);
 trail([[747,398],[762,409],[778,409],[794,401],[808,387],[818,363],[810,342],[789,333],[771,340]],7.6,.264);
 trail([[790,307],[807,315],[825,319],[856,326]],5.5);
 trail([[730,475],[745,485],[780,478],[805,452],[817,415],[828,394],[856,366]],4.7);
}

// The wooded belt and small islands surround the northern water garden.
// Deterministic local seeds avoid shifts in the detailed entrance planting.
export function groves(api,land,canopy){
 const {tree,shrub}=api;
 // Low, warm spill at the entry and along the reflecting channel.
 for(const side of [-1,1]){
  for(let i=0;i<9;i++)api.marks.push([side*27,355+13*i,13,9,.70,0,1]);
  for(let i=0;i<62;i++)api.marks.push([side*9.8,223-i*23,6.9,9,.31,0,1]);
  for(let i=0;i<9;i++)api.marks.push([side*49,81+i*18,12,12,.47,0,1])
 }
 let seed=77727;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const woods=(l,t,r,b,n,scale=1.3,test=()=>true)=>{
  for(let j=0;j<n;j++){
   const u=l+rand()*(r-l),v=t+rand()*(b-t);
   if(test(u,v))canopy(X(u),Y(v),scale*(.66+.62*rand()))
  }
 };
 woods(457,149,894,403,6750,1.83,(x,y)=>x>462&&Math.hypot((x-650)/198,(y-384)/231)<1.01||x>645&&x<889&&y>152&&y<289);
 woods(510,367,805,656,6850,1.26,(x,y)=>x<794&&y>392&&(x<616||x>699||y>509)&&!(x>724&&y<483));
 woods(451,407,506,638,1580,1.48,(x,y)=>x>482||y<445||y>608);
 woods(579,337,731,514,1250,1.54,(x,y)=>Math.abs(x-659)>12);
 woods(555,151,872,224,2020,1.94,(x,y)=>y>158&&(y<193||x>724));
 woods(712,263,895,459,1780,1.36,(x,y)=>y<404||x<834);
 woods(541,399,615,544,760,1.42);
 woods(515,537,629,646,1330,1.24);
 woods(641,521,683,552,198,.83,(x,y)=>y<544&&x<662);
 for(let j=0;j<land.waterline.length;j++){
  const [x,y,r,a,b]=land.waterline[j];
  for(const k of [-1,1]){
   for(let n=0;n<2;n++){
    const delta=k*(r+3+rand()*19);
    canopy(x+a*delta+(rand()-.5)*8,y+b*delta+(rand()-.5)*8,.8+rand()*.97)
   }
   if(j%2===0){
    const X=x+a*k*r,Y=y+b*k*r;
    if(!land.wet(X,Y,-1))shrub(X,Y,.18,3.2+rand()*3,.82+rand()*1.36,j%3)
   }
  }
 }
}

