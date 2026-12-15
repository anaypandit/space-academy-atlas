import {waterGarden} from './houston-garden.js?v=9';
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
 const zones=new Map(),waterline=[];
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
  const lagoon=closed&&width===8.4;
  const n=Math.ceil(len/(lagoon?2:isWater?10:road?14:8));
  let last;
  for(let i=0;i<=n;i++){
   const t=i/n, s=t*len,p=course.getPointAt(t),dir=course.getTangentAt(t);
   const normal=[-dir.y,dir.x];
   const swing=(isWater?1+.115*sin(s*.019)+.075*sin(s*.053)+.038*sin(s*.17):1);
   const r=(typeof width==="function"?width(p.y):width)*.5*swing;
   const axis=(off,z)=>[p.x+normal[0]*off,p.y+normal[1]*off,z];
   // The circular promenade also serves as an interchange. Keep its
   // surface uninterrupted and stop guard rails at each radial approach.
   const radius=hypot(p.x/(31.45*mx),p.y/((p.y>0?29.8:30.7)*my));
   const waterWalk=!isWater&&!road&&!lagoon&&wet(p.x,p.y,-3);
   const beam=waterWalk?.112:0,top=lagoon?.526:height+beam;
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
    if(lagoon){
     for(const j of [0,3]){
      const a=last.row[j],b=row[j];
      withFinish(15,()=>quad(a,b,[b[0],b[1],.078],[a[0],a[1],.078],0x927967))
     }
    }
    if((waterWalk||last.walk)&&radius>1.073&&last.radius>1.073){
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
   last={row,axis,x:p.x,y:p.y,top,walk:waterWalk,radius};
  }
 }
 // Flood plain runs right through the site. The marsh at the northern
 // boundary has two chains of wooded islands and several feeder channels.
 shape([[463,355],[478,278],[504,222],[558,170],[633,150],[818,148],[882,169],[891,372],
  [871,405],[816,476],[806,524],[806,630],[804,647],[800,662],[779,659],[521,659],[505,640],[504,455],[474,411]],grass,.077,2,false);
 shape([[475,350],[501,248],[563,178],[697,157],[830,161],[891,242],[879,349],[793,429],
  [748,409],[739,327],[689,305],[593,335],[550,386]],0x576b44,.088);
 shape([[509,423],[527,350],[581,321],[617,389],[642,473],[646,512],[621,566],[557,584],[512,541]],0x798452,.099);
 shape([[663,509],[790,528],[785,612],[743,647],[692,630],[654,636],[585,640],[515,613],[532,559],[633,532]],0x71804b,.101);
 shape([[727,462],[717,446],[754,355],[800,299],[846,287],[864,338],[849,398],[788,446]],0x75834d,.104);
 const river=(p,w)=>{
  trace(p,w,1);
  // A round terminal stays inside the stream, including at a bend, and
  // replaces the cut-off rectangular tongue where a tributary ends.
  for(const [u,v] of [p[0],p[p.length-1]]){
   const r=(typeof w==='function'?w(Y(v)):w)*.52;
   withFinish(5,()=>disk(X(u),Y(v),r,r,.187,0,water,0,water,28));
   mark(X(u),Y(v),r,true)
  }
 };
 // The two northern channels narrow between the classrooms and the hall.
 river([[461,403],[490,401],[512,398],[536,362],[576,331],[615,219],[675,196],[728,207],[779,248],[839,241],[870,251],[885,294],[885,380],[827,430],[799,468],[793,552],[793,625],[777,648],[723,647],[717,627],[704,608],[690,587],[681,568]],37);
 river([[523,396],[513,449],[512,492],[515,520],[510,559],[512,608],[530,641],[565,653],[595,649],[600,622],[611,608],[621,589],[640,565]],26);
 river([[509,507],[537,522],[566,529],[586,527],[607,528],[633,532]],16);
 river([[528,543],[523,542],[517,545],[510,538]],44);
 river([[541,366],[532,346],[538,327],[565,315],[579,307],[588,289],[594,248],[618,225],[653,211],[698,204],[728,212],[754,241]],49);
 river([[578,318],[574.5,351],[581,367],[591,388],[599,414],[615,440],[620,471],[627,488],[635.25,500],[640,509],[641,511]],y=>20-7*Math.max(0,Math.min(1,(y+240)/95)));
 river([[598,243],[629,238],[668,233],[705,224],[726,231],[745,250],[760,255],[810,244],[848,243],[866,277],[885,343]],53);
 river([[723,212],[747,239],[748,294],[744,326],[729,350],[724,389],[712,425],[696.5,461],[690,480],[682.5,500],[677.7,505],[673.1,509],[672.3,511]],y=>37-25*Math.max(0,Math.min(1,(y+345)/162)));
 river([[683,526],[697,527],[710,519.8],[728,509],[742,498],[758,494],[781,469],[807,443],[847,408],[886,388]],38);
 river([[715,515],[742,506],[763,498],[794,487]],55);
 // Bring the two branches together upstream of the bridge. Round the
 // point of the planted bar so its tip cannot form a thin grass sliver.
 river([[685,527],[711,525],[724,521],[731,520],[738,522],[756,519],[766,516],[792,516]],19);
 shape([[723,517],[733,513],[742,511],[740,514],[735,516],[733,518],
   [735,520],[739,521],[742,522],[735,523],[726,522]],water,.187,5);
 // The front inlet skirts the entrance frames and returns on the two
 // sides of the memorial island. Keep land under the full width of each rib.
 river([[595,628],[600,641],[615,652],[625,654],[635,655],[650,656]],17.3);
 river([[668,656],[683,655],[699,655],[712,650],[721,640],[714,626]],18.1);
 for(const s of [-1,1]){
  const cove=[[22,470],[34,456],[47,459],[59,456],[73,451],[86,455],[104,441],
   [118,426],[147,412],[177,390],[192,381],[221,403],[217,432],[193,445],
   [176,457],[148,466],[126,469],[98,467],[73,470],[59,475],[36,479],[22,474]];
  shape(cove.map(([a,b])=>[659+s*a/mx,534+b/my]),water,.187,5)
 }
 river([[682,568],[701,585],[711,602],[721,614],[725,630]],15.5);
 // Backwaters with irregular coves, widening at the bends.
 for(const [u,v,r] of [[541,335,46],[569,332,36],[598,251,38],[634,224,50],[703,207,56],
   [748,254,62],[739,305,38],[859,247,62],[788,494,91],[780,529,34],[784,642,49],[521,533,41]]){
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
 waterGarden(api,{mark,wet,clear});
 // Let each incoming path meet the same centreline. Its edge is tucked
 // under the promenade, never projecting over the lagoon on the far side.
 const trail=(p,w=5.2,z=.257,c=tan,close=false)=>{
  if(!close){
   p=p.slice();
   for(const i of [0,p.length-1]){
    const [u,v]=p[i],a=u-659,b=v-534;
    const t=hypot(a/31.45,b/(b>0?29.8:30.7));
    if(t>.765&&t<1.13)p[i]=[659+a/t,534+b/t]
   }
  }
  trace(p,w,0,c,z,close)
 };
 // Four leaf-shaped loops, the north lake circuit and the two main rings.
 trail([[628,531],[590,524],[560,519],[529,505],[517,482],[520,450],[536,418],[552,397],[569,390],[592,405],[616,454],[639,506]],6.3);
 trail([[629,543],[601,540],[564,543],[538,555],[522,577],[522,609],[544,627],[583,633],[613,617],[636,586],[647,561]],6.7);
 trail([[629,540],[610,547],[602,563],[615,576],[633,576],[646,564]],4.6);
 trail([[547,550],[535,564],[532,588],[544,610],[563,629],[583,638],[598,627.56]],4.2,.249);
 trail([[687,532],[728,526],[751,529],[772,544],[767,573],[749,603],[725,614],[708,612],[692,600],[677,563]],6.3);
 trail([[638,513],[614,453],[591,394],[570,321],[569,258],[587,216],[647,179],[713,189],[742,229],[744,295],[713,406],[677,508]],5.9);
 trail([[621,464],[597,398],[599,349],[624,311],[687,303],[716,334],[717,384],[688.81,475]],4.1);
 trail([[689,526],[754,493],[819,439],[866,387],[891,321],[883,253],[851,221],[808,230],[768,280],[728,351],[697,438],[676,511]],6.5);
 trail([[704.12,415.5],[743,340],[782,306],[820,291],[856,311],[874,348],[860,390],[807,450],[756,486],[697,523]],5.3);
 trail([[696,499],[712,456],[730,418],[750,410],[765,425],[772,462],[745.48,498.26]],4.8);
 trail([[718.4,389.31],[732,393],[754,354],[798,332],[826,355],[836,388],[812.49,430.5]],4.7);
 trail([[609,481],[588,436],[566,392],[547,373],[526,399],[519.88,410.97]],3.4);
 // Connections at and beyond the four sides of the occupied block.
 trail([[391,409],[464,409],[510,409],[522,412],[562,451]],7.5);
 trail([[506,502],[545,502],[572,512],[597,517],[628,528]],6.5);
 trail([[506,626],[528,625],[546.74,613.49]],5.1);
 trail([[749,603],[766,617],[776,627],[802.53,627]],6.2);
 trail([[842.19,414.26],[856,416],[893.81,407.32]],6.2);
 trail([[507,408.72],[507,532],[507,625],[510,651],[525,660],[539,660],[559,660],[640,660],[736,660],[751,660],[785,658],[799,645],[801,535],[804,471],[844,423],[895,406],[897,314],[897,143.45]],7.8,.285,0x9a9889);
 trail([[622,660],[624,644],[631,616],[620,601]],4.4);
 trail([[699,660],[694,642],[687,606],[678.3,595.5]],4.4);
 trail([[627,660],[637,638],[643.55,635]],4.3);
 trail([[691,660],[682,637],[677,626]],4.3);
 // Keep the central ring continuous across the lake but open at the
 // south court. The beveled piers sit outside the line of sight.
 for(let [start,end] of [[2.20,2*PI+.949]]){
  const pts=[];
  for(let i=0;i<=114;i++){
   const t=start+(end-start)*i/114;
   pts.push([659+74*cos(t),534+72*sin(t)])
  }
  // Carry the arc across the two narrow channels to the recessed
  // entrances. Its former ends hung over open water on each bank.
  const approach=(x,y)=>[659+x/mx,534+y/my];
  pts.unshift(approach(-132,230),approach(-142,226));
  pts.push(approach(141,228),approach(133,231));
  trail(pts,12.3,.304,0xc8b39b)
 }
 const ring=Array.from({length:56},(_,i)=>[659+31.45*cos(tau*i/56),534+(sin(tau*i/56)>0?29.8:30.7)*sin(tau*i/56)]);
 trail(ring,8.4,.312,0xd0c3ad,true);
 // Existing frontage. The outlying straight roads align with the USGS tile.
 trace([[391,409],[426,379],[450,335],[467,274],[495,218],[550,174],[600,150],[682,143],[858,143],[927,147],[965,166],[1013,216],[1076,281],[1140,364],[1198,398],[1258,407],[1303,407]],18,2,0x727470,.155);
 trace([[433,385],[433,472],[433,637],[433,776],[433,954]],15,2,0x686e69,.162);
 trace([[445,345],[445,458],[445,607],[445,782],[445,954]],15,2,0x686e69,.163);
 trace([[333,779],[427,779],[564,779],[652,779],[760,779],[890,779],[919,790],[970,850]],19,2,0x827e74,.166);
 // Junctions at the main drive.
 for(const side of [-1,1]){
  for(let i=0;i<28;i++){
   const v=665+i*3.8;
   if(Math.abs(v-716.7)<6||Math.abs(v-765.4)<2)continue;
   tree(side*19.8,Y(v),.97+.17*cos(v));if(i!==12)tree(side*26.2,Y(v)+6,1.18)
  }
 }
 return {mark,clear,wet,waterline,trail,shape};
}


// Round labs on the western island. The plan and the arrival rendering
// disagree on distances to the lake. Preserve the grouping and the
// silhouettes seen from the entrance. Local centres and sizes in metres.
export const labRoofs=[
 // x, y, outer radius, wall height, circular wells, wedge direction
 [-187,54,66,14.9,[[9,-8,15.5],[-36,-6,10],[-4,-41,9.6],[-20,25,10],[13,27,9.7]]],
 [-397,68,39.5,10.1,[[9,-7,12.8]]],[-282,226,47.2,13.1,[[7,-6,18.6]]],
 [-304,38,24.5,10.8,[],2.36],[-225,154,23.9,12.2],
 [-402,139,24.7,9.45,[],2.32],[-339,143,17.6,8.9],
 [-358,197,24.6,9.3],[-202,208,14.6,8.7],
 [-450,103,11,7.8],[-423,176,8.3,6.8],[-446,147,8.2,6.9],
 [-340,57,8.2,6.9],[-295,125,11.8,8.1],[-348,239,11,8.3],
 [-422,204,10.6,7.7],[-437,225,10.2,8.3],
 [-343,281,14.7,9.8],[-256,288,13.8,8.6,[[1,0,4.4]]],
 [-228,266,11.3,7.8],[-268,324,19.5,8.6,[],4.57],
 [-279,369,10.2,6.8],[-308,385,7.1,6.1],[-395,319,6.9,6.2]
];
// House rows follow the island paths. Each entry records the centre,
// dimensions in metres, bearing and successive floor counts.
const west=[
 [-434,-559.1,13.8,11.4,36],[-426.8,-541.2,16.9,15.2,39],[-440.7,-521.9,14.1,13.6,42],
 [-420.3,-512.5,18.6,17,48],[-362.9,-486.5,22,15.9,45],[-348.1,-463.8,22,15.9,44],
 [-329.5,-442.2,21.7,16.1,46],[-319.7,-515.5,32,18.6,53],[-292.5,-454.6,14.5,13.6,65],
 [-301.4,-434.5,10.7,10.2,66],[-341.4,-546.2,10.3,10.6,-16],[-312.1,-549.6,13.8,12.1,-12],
 [-458,-450.4,13.4,13.6,45],[-448.4,-434.9,13.1,15.2,45],[-460.4,-419.4,13.1,15.5,45],
 [-430.3,-413.3,15.2,11.4,33],[-441.6,-394,15.5,12.9,36],[-421,-390.9,15.5,13.3,32],
 [-398.6,-392.1,11,12.9,41],[-479.5,-335.2,12.1,9.5,28],[-484.7,-316.3,12.4,11.7,29],
 [-472.3,-304.9,13.8,12.3,35],[-471.6,-230.7,15.2,14.4,14],[-482.6,-206.1,14.5,12.1,16],
 [-472.3,-170.8,14.8,12.1,23],[-436.5,-159.1,17.6,13.6,16],[-422.4,-267.4,23.1,17,22],
 [-250,-369,65,18,57,[2,2,3,3]],[-352,-322,76,19,40,[2,2,3,4]],
 [-275,-300,64,19,42,[2,3,3,4]],[-215,-238,70,22,31,[3,4,5]],
 [-375,-218,76,21,26,[2,2,3,4]],[-321,-270,58,23,34,[2,3,5]],
 [-284,-183,70,22,24,[2,3,2,3]],[-245,-131,53,21,21,[2,3,4]],
 [-377,-164,63,22,18,[2,3,4]],[-417,-109,108,26,14,[2,3,4,5,6]],
 [-325,-71,49,26,15,[2,3]],[-231,-63,84,24,12,[3,4,5]]
];
const east=[
 [241,17,93,31,10,[4,4,3]], [221,77,26,42,24,[4]],
 [247,75,15,23,24,[3]],
 [390,31,56,22,7,[3,3,2]], [388,57,59,19,8,[3,3,2]],
 [427,78,20,17,19], [367,122,27,34,28,[3]],
 [402,98,24,28,28,[3]],[407,146,28,19,24,[3,2]],
 [375,171,24,20,13],
 [239,222,63,23,-39,[2,3]], [258,267,56,24,43,[3,2]],
 [321,243,61,23,44,[3,2,1]],
 [355,212,21,20,27], [387,219,20,21,25], [388,254,22,15,27],
 [246,312,33,21,51], [259,345,39,18,-29,[2,3]],
 [266,373,27,17,56],[295,285,22,17,44],
 [314,324,17,18,42],[300,363,22,18,47]
];
// In the view over the canal, some roofs turn up at their ends and
// others stay flat. Each courtyard has its own position and dimensions.
const north=[
 // x, y, width, depth, eave height at centre, rise, courtyard(s)
 [-107,-984,60,83,9,0,[]],[-49,-987,24,25,9,0,[]],
 [244,-801,44,37,13,0,[[-6,8,14,12]]],
 [-245,-679,43,42,14,0,[[-3,9,14,11]]],
 [-105,-684,48,41,14,0,[[7,-5,14,13]]],
 [34,-677,28,41,14,0,[[0,-6,14,11]]],
 [155,-636,84,35,14,0,[[-15,5,14,11],[26,-5,14,11]]],
 [-34,-600,39,30,11,1.2,[[0,1,12,10]]],
 [-181,-524,40,68,13,2.6,[[7,13,16,19]]],
 [180,-547,30,28,12,.2,[[-2,4,10,9]]]
];
export const campusRoofs={west,east,north};
export function neighborhoods(api,land) {
 const {tri,quad,axis,slab,link,flat,disk,arc,tree,shrub,withFinish,protect,roundLab,lampPool}=api;
 const {trail,clear}=land;
 const limestone=0xe3ded2, fascia=0xbfcad0;
 // Roof gardens, fluted perimeter canopies and shaded pedestrian entries.
 for(const [x,y,radius,h,holes=[],cut] of labRoofs){
  roundLab(x,y,radius,holes,h,cut);
  const door=cut||atan2(Y(566)-y,X(596)-x),count=cut?0:radius>25?2:1;
  if(!cut&&holes.length!==5)disk(x,y,radius+2.4,radius+2.4,.205,0,0xaaa28f,0,0xaaa28f,32);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   api.marks.push([x+(radius+1.8)*cos(a),y+(radius+1.8)*sin(a),7,7,.41,a,1])
  }
  for(let j=0;j<count;j++){
   const t=door+PI*j,p=(d,l,h)=>axis(x,y,d,l,t,h);
   const [a,b]=p(radius+1,0);
   const w=Math.min(11,radius*.8);
   slab(a,b,5,w,3.4,.42,0x996949,t,limestone);
   for(const k of [-1,1]){
    const [c,d]=p(radius+3,k*(w/2-.49));
    slab(c,d,.28,.28,.22,3.3,0x70665f,t);
    const q=p(radius-.9,k*.96,.33);
    withFinish(14,()=>slab(q[0],q[1],.28,1.77,.32,3.09,0x364954,t));
    shrub(c+k*1.2,d,.21,2.7,1.6,j%2)
   }
   lampPool(a,b,4,.86)
  }
 }
 // Low stepped cylinder at the tip of the island, visible through the trees.
 const x=X(535.4),y=Y(610.4);
 protect(x,y,68,69);
 for(let i=0;i<7;i++)disk(x,y,32-i*3.05,32-i*3.05,.19+i*.52,.53,0x948774,0,i%2?0xb6ae96:0xa99c8a,48);
 arc(x,y,26.45,.41,1.8,.16,0xe1d6be);
 for(const pts of [
   [[545.87,612.41],[565,605],[573,597],[589,582],[603,563]],
   [[519.4,590.77],[545,588],[550,601],[555,622]],
   [[547,550],[564,562],[578,565],[589,570],[602,579],[608.51,586.62]],
   [[570,633],[572,622],[563,601],[549,586],[539,570],[536,556]],
   [[587.86,553.79],[593,556],[606,552]],[[637,555],[630,563],[625.5,567],[616,575],[604,583],[596,597],[598,627.56]],
   [[571.75,620.47],[578,613],[589,611],[602,615],[615,602.8],[620,601]]
 ])trail(pts,3.25,.241,0xb2a28b);

 // Each floor band follows the actual outer edge, including the curved
 // glass on the two taller buildings beside the memorial.
 const metal=0xd8d9d4,crown=0xc9d8e6;
 const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const curve=(p,c,q,n)=>Array.from({length:n+1},(_,i)=>{
  const t=i/n;
  return blend(blend(p,c,t),blend(c,q,t),t)
 });
 function cap(points,z,col=crown){
  const P=points.map(([x,y])=>[x,y,z]),V=P.map(([x,y])=>new api.T.Vector2(x,y));
  withFinish(0,()=>{for(const [a,b,c] of api.T.ShapeUtils.triangulateShape(V,[]))tri(P[a],P[b],P[c],col)})
 }
 function wall(a,b,lo,hi,f,side=1,detail=false){
  if(hi<=lo)return;
  const dx=b[0]-a[0],dy=b[1]-a[1],L=hypot(dx,dy);
  const p=(t,z,d=0)=>[a[0]+dx*t+side*dy*d/L,a[1]+dy*t-side*dx*d/L,z];
  const face=(l,r,z,h,d,col)=>quad(p(l,z,d),p(r,z,d),p(r,h,d),p(l,h,d),col);
  withFinish(14,()=>face(0,1,lo,hi,0,detail?0x967d69:0x777778));
  const tall=detail&&(hi-lo)/f>5.3;
  if(detail)withFinish(17,()=>face(0,1,lo+.12,hi-.29,.09,tall?0x89a0ae:0x718797));
  const bays=Math.max(1,Math.round(L/(detail?2.12:3.8)));
  for(let j=0;j<bays;j++){
   const t=j/bays,w=(tall&&j%3===0?.24:detail?.115:.155)/L;
   face(t-w,t+w,lo,hi,.19,metal)
  }
  for(let j=1;j<=f;j++){
   const z=lo+(hi-lo)*j/f+.041,thickness=tall?.92:j===f?.62:.46,depth=tall?.8:detail?.49:.28;
   face(0,1,z-thickness,z,depth,metal);
   quad(p(0,z),p(1,z),p(1,z,depth),p(0,z,depth),fascia);
   if(detail)quad(p(0,z-thickness),p(1,z-thickness),p(1,z-thickness,depth),p(0,z-thickness,depth),0x918475)
  }
 }
 const floor=k=>.3+4.22*k;
 for(const [x,y,w,d,bearing,levels=[2]] of [...west,...east]){
  const a=bearing*PI/180,p=(u,v,z)=>axis(x,y,u,v,a,z);
  protect(x,y,w,d,a);
  flat(x,y,w+4.6,d+4.6,0xbeb5a3,a,.216);
  const m=levels.length;
  for(let i=0;i<m;i++){
   const u=w*(i/m-.5),v=w*((i+1)/m-.5);
   const f=levels[i],h=floor(f);
   const A=p(u,-d/2),B=p(v,-d/2),C=p(v,d/2),D=p(u,d/2);
   withFinish(0,()=>quad(p(u,-d/2,h),p(v,-d/2,h),p(v,d/2,h),p(u,d/2,h),crown));
   wall(A,B,.3,h,f);wall(C,D,.3,h,f);
   const left=levels[i-1]||0,right=levels[i+1]||0;
   if(left<f)wall(D,A,floor(left),h,f-left);
   if(right<f)wall(B,C,floor(right),h,f-right);
   if(m>1){
    for(const j of [-1,1]){
     const [u0,v0]=p(u+.2,d*j/2);
     withFinish(0,()=>slab(u0,v0,.28,.6,.24,h-.24,0xb1b9bd,a,crown))
    }
   }
  }
  if(w>=27){
   const [u,v]=p(-w*.23,-d/2-1.5);
   slab(u,v,7,3.3,3.4,.39,0xa7937e,a,metal);
   for(const k of [-1,1]){
    const [U,V]=p(-w*.23+k*3,-d/2-2.92);
    slab(U,V,.27,.27,.21,3.2,0xbab1a8,a)
   }
   lampPool(u,v,3.2,.67)
  }
 }

 // West bank. A stepped, concave gallery ties three transverse wings
 // together. Its two upper floors open on a recessed terrace.
 {
  const A=[-167.5,-31],B=[-140,-81],C=[-92,-114];
  const D=[-191,-37],E=[-158,-97],F=[-104,-130];
  const front=curve(A,[-157,-61],B,12).concat(curve(B,[-120,-100],C,12).slice(1));
  const back=curve(D,[-179,-76],E,12).concat(curve(E,[-135,-116],F,12).slice(1));
  const strip=(i,j,t=1)=>front.slice(i,j+1).concat(back.slice(i,j+1).map((p,k)=>blend(front[i+k],p,t)).reverse());
  const H=floor(8),h=floor(7),deck=floor(5);
  cap(strip(0,12),H);cap(strip(12,24),h);
  cap(strip(12,19,.71),deck,0xc0ac94);
  for(let i=0;i<24;i++){
   const high=i<12,top=high?H:h,f=high?8:7;
   const a=front[i],b=front[i+1];
   if(i%2===1)link(...a,...back[i],.11,0x8a99a5,top+.054);
   if(i>=12&&i<19){
    wall(a,b,.3,deck,5,-1,true);
    const r=blend(a,back[i],.71),s=blend(b,back[i+1],.71);
    wall(r,s,deck,h,2,-1,true);
    if(i%2===0)withFinish(0,()=>slab(a[0],a[1],.54,.54,deck,h-deck,limestone,0,crown));
    const [cx,cy]=blend(a,r,.6);
    if(i===13||i===17){
     slab(cx,cy,4.14,1.06,deck,.57,0xa59b8e,-.71);
     shrub(cx,cy,deck+.55,2.38,1.08,0)
    }
    const point=(p,z)=>[p[0],p[1],z];
    quad(point(a,h-.62),point(b,h-.62),point(b,h),point(a,h),metal);
    quad(point(a,h-.62),point(b,h-.62),point(s,h-.62),point(r,h-.62),0x8c7056);
    const l=blend(a,r,.96),m=blend(b,s,.96);
    withFinish(18,()=>quad(point(l,deck+3.6),point(m,deck+3.6),point(m,deck+3.94),point(l,deck+3.94),0xffd086));
    withFinish(17,()=>quad(point(a,deck),point(b,deck),point(b,deck+1.07),point(a,deck+1.07),0x7e9aa4));
    quad(point(a,deck+1),point(b,deck+1),point(b,deck+1.09),point(a,deck+1.09),metal)
   }else wall(a,b,.3,top,f,-1,true);
   wall(back[i],back[i+1],.3,top,f,1,true);
   if(i>=2&&i<22){
    const p=blend(a,back[i],-.24),q=blend(b,back[i+1],-.24);
    link(...p,...q,2.8,0xb4977c,.312);
    const [u,v]=blend(a,back[i],-.43);
    if(clear(u,v,1.3)){
     shrub(u,v,.23,3.77,1.27,i%2);
     if(i%4===2)tree(u,v,.86)
    }
   }
   if(i%4===0){
    const [x,y]=blend(a,back[i],.5);
    protect(x,y,32,32)
   }
  }
  wall(D,A,.3,H,8,-1,true);wall(B,E,h,H,1,-1,true);wall(C,F,.3,h,7,-1,true);
  wall(B,blend(B,E,.71),deck,h,2,1,true);
  wall(blend(front[19],back[19],.71),front[19],deck,h,2,1,true);
  for(const [i,j,p,q,f] of [[5,9,[-213.5,-169.7],[-197,-175],5],
   [11,15,[-189.5,-160],[-174,-170.5],6],[18,24,[-162.6,-148.6],[-138,-159],7]]){
   const k=floor(f),left=back[i],right=back[j];
   cap([p,q,...back.slice(i,j+1).reverse()],k);
   for(let t=1;t<=3;t++)link(...blend(p,q,t/4),...back[Math.round(i+(j-i)*t/4)],.11,0x8f9faa,k+.054);
   wall(p,q,.3,k,f,1,true);wall(q,right,.3,k,f,1,true);wall(left,p,.3,k,f,1,true);
   const P=blend(p,q,.5),Q=blend(left,right,.5),[x,y]=blend(P,Q,.5);
   protect(x,y,hypot(P[0]-Q[0],P[1]-Q[1]),30,atan2(Q[1]-P[1],Q[0]-P[0]))
  }
 }

 // East bank. The roof curves back toward the vaulted hall. Its cross
 // wing steps down twice and overhangs the lowest floors at the water.
 {
  const A=[91.8,112],B=[119,93],C=[126,95],D=[137,63],E=[176,69],F=[155,119];
  const G=[162,126],H=[138,147],I=[184,140],J=[160,161],K=[207,161],L=[180,180];
  const left=curve(C,[142,79],D,10),right=curve(E,[176,99],F,11);
  const top=[A,B,...left,...right,G,H],height=f=>.3+6.44*f;
  protect(148,95,48,60,.33);protect(128,119,68,42,.64);
  protect(171,152,64,37,.76);
  cap(top,height(5),0xcddce8);cap([H,G,I,J],height(4),0xd5e1e8);cap([J,I,K,L],height(2));
  // Panel seams follow the curve behind the straight terrace.
  for(let i=1;i<9;i++)link(...blend(A,H,i/9),...blend(B,G,i/9),.115,0x95a4ad,height(5)+.054);
  for(let i=1;i<6;i++){
   const t=i/6;
   let a=blend(left[0],right[11],t);
   for(let j=1;j<=10;j++){
    const b=blend(left[j],right[Math.round(11*(1-j/10))],t);
    link(...a,...b,.145,0x8297ac,height(5)+.06);a=b
   }
  }
  for(let i=1;i<top.length-2;i++)wall(top[i],top[i+1],.3,height(5),5,1,true);
  wall(G,H,height(4),height(5),1,1,true);
  for(const [a,b] of [[G,I],[J,H]])wall(a,b,.3,height(4),4,1,true);
  wall(I,J,height(2),height(4),2,1,true);
  for(const [a,b] of [[I,K],[K,L],[L,J]])wall(a,b,.3,height(2),2,1,true);
  const M=blend(A,H,.58),N=blend(B,G,.58),U=blend(A,M,.48),V=blend(B,N,.48);
  wall(H,M,.3,height(5),5,1,true);
  wall(M,A,height(3),height(5),2,1,true);wall(A,B,height(3),height(5),2,1,true);
  wall(M,U,.3,height(3),3,1,true);wall(U,V,.3,height(3),3,1,true);
  wall(V,B,.3,height(3),3,1,true);
  cap([A,B,V,U],height(3),0xc8bfac);
  withFinish(3,()=>quad(...[A,B,V,U].map(([x,y])=>[x,y,.33]),0xb6a99b));
  for(const [a,b] of [[U,A],[A,B],[B,V]]){
   const face=(p,h)=>[p[0],p[1],height(3)+h-.42];
   quad(face(a,-.42),face(b,-.42),face(b,.42),face(a,.42),metal)
  }
  for(let i=0;i<12;i++){
   const p=blend(U,H,(i+.5)/12),u=p[0]-1.83,v=p[1]+2.84;
   if(clear(u,v,1.4))shrub(u,v,.23,3.77,1.94,i%2)
  }
  for(const p of [blend(A,U,.17),blend(B,V,.17),blend(blend(A,U,.17),blend(B,V,.17),.5)])
   slab(p[0],p[1],.76,.76,.25,height(3)-.25,metal,.59,0xc8bfac);
  for(let j=0;j<7;j++){
   const [x,y]=blend(blend(H,J,.22),blend(H,J,.87),j/6);
   slab(x+1.5,y-1.5,2.64,1.21,height(4),.42,0x786957,.59);
   shrub(x+1.5,y-1.5,height(4)+.38,2.61,1.05,j%2)
  }
 }

 // North courts. Split the curved plate at each opening so all four
 // returns remain vertical and the light wells stay open to the ground.
 for(const [x,y,w,d,h,rise,holes] of north){
  protect(x,y+22,w+20,d+50);
  const cut=[-w/2,w/2],f=Math.round((h-.8)/4.2);
  for(const [a,b,u,v] of holes){
   cut.push(a-u/2,a+u/2);
   flat(x+a,y+b,u,v,0x686d54,0,.315)
  }
  if(rise)for(let i=1;i<16;i++)cut.push(w*(i/16-.5));
  const spans=[...new Set(cut)].sort((a,b)=>a-b);
  const point=(u,v,t=0)=>[x+u,y+v,h+rise*(2*u/w)**2+t];
  function returnEdge(u,v,U,V,inward=false){
   const a=point(u,v),b=point(U,V),c=point(U,V,-.55),e=point(u,v,-.55);
   const A=[x+u,y+v,.3],B=[x+U,y+V,.3];
   withFinish(14,()=>quad(A,B,c,e,inward?0x544337:0x667482));
   quad(a,b,c,e,inward?0xb0a69c:metal);
   const dx=U-u,dy=V-v,L=hypot(dx,dy);
   const p=(t,z,d=.16)=>[x+u+dx*t+d*dy/L,y+v+dy*t-d*dx/L,z];
   for(let i=1;i<f;i++){
    const z=h*i/f;
    quad(p(0,z),p(1,z),p(1,z+.36),p(0,z+.36),fascia)
   }
   const n=Math.max(1,Math.round(L/4.25));
   for(let i=0;i<n;i++){
    const t=(i+.5)/n,z=a[2]*(1-t)+b[2]*t-.55,q=.12/L;
    quad(p(t-q,.3,.19),p(t+q,.3,.19),p(t+q,z,.19),p(t-q,z,.19),metal)
   }
  }
  for(let i=1;i<spans.length;i++){
   const u=spans[i-1],v=spans[i],m=(u+v)/2;
   const opening=holes.find(([a,b,W])=>Math.abs(a-m)<W/2);
   const cover=(l,r)=>withFinish(0,()=>quad(point(u,l),point(v,l),point(v,r),point(u,r),crown));
   if(opening){
    const [a,b,W,D]=opening,lo=b-D/2,hi=b+D/2;
    cover(-d/2,lo);cover(hi,d/2);
    returnEdge(v,lo,u,lo,true);returnEdge(u,hi,v,hi,true)
   }else cover(-d/2,d/2);
   returnEdge(u,-d/2,v,-d/2);returnEdge(v,d/2,u,d/2)
  }
  for(const [a,b,W,D] of holes){
   returnEdge(a-W/2,b-D/2,a-W/2,b+D/2,true);
   returnEdge(a+W/2,b+D/2,a+W/2,b-D/2,true)
  }
  returnEdge(-w/2,d/2,-w/2,-d/2);returnEdge(w/2,-d/2,w/2,d/2)
 }
 // The north spine is a tree-lined path and watercourse between the long
 // classroom buildings. It ends at a wetland crossing on the horizon.
 for(const k of [-1,1]){
  trail([[659+4.5*k,416.26],[659+4.5*k,335],[659+4.5*k,251],[659+4.5*k,k<0?177.92:177.5]],5.6,.285);
  for(let i=0;i<27;i++){
   const u=659+8.5*k,v=418-i*6.3;
   if(clear(X(u),Y(v),2.5)&&!(u>664&&v>338&&v<357)&&!(u<658&&v>369&&v<385)&&v<395)tree(X(u),Y(v),1.07)
  }
 }
 trail([[637,144.68],[637,206],[637,273],[643,299],[655,302]],6.7,.271);
 trail([[620.1,275],[637,275],[654.5,279]],4.3);
 trail([[575.67,346.69],[613,344],[648,349],[657,351],[686,345],[719.63,353.85]],4.1,.267);
 trail([[595.16,378.11],[629,379],[652,380],[679,380],[694,389],[718.17,390]],5,.268);
 trail([[636,429],[634,399],[629,370],[622,340],[612.94,320.99]],4.2);
 trail([[677,423],[681,406],[682,357],[696,315],[704.59,315.58]],3.8);
 // Walks between the rows of housing and the two shared courts.
 for(const path of [
  [[640.8,510],[629,488],[622,466],[610,445],[607.27,436.22]],
  [[620,524],[606,513],[578,502],[554,495],[535,485],[516.39,477.33]],
  [[610,517],[618,506],[606,493],[584,479],[554,460],[527.07,433.26]],
  [[549,400],[563,415],[580,437],[596,459],[607,483],[624,507]],
  [[688,540],[710,548],[733,557],[753,560],[772,555]],
  [[682,556],[707,568],[728,581],[752,588],[771,595]],
  [[683,554],[689,566],[692,581],[703,591],[723,607],[744,619],[759,624],[768.81,620.15]],
  [[762.89,534.84],[757,561],[745,580],[730,596],[725,612],[734,628]]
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
 const {quad,tri,connect,disk,slab,flat,axis,parking,tree,shrub,withFinish,protect,lampPool}=api;
 const angle=.74;
 function capsule(u,v,w,d,h){
  const x=X(u),y=Y(v),r=w*mx/2,s=d*my/2,a=angle;
  const broad=w>18,n=broad?13:5,short=broad?4:1,long=broad?14:4;
  const radius=r*(broad?.82:.88);
  protect(x,y,2*r,2*s,a);
  // Rounded end walls and flat side bays follow the plan. The silver
  // plate sits slightly inboard, above a fine shadow line at the eave.
  function rim(z,k=0){
   const out=[];
   const p=(u,v)=>axis(x,y,u,v,a,z);
   for(let j=0;j<4;j++){
    const A=j===0||j===3?1:-1,B=j<2?1:-1;
    for(let i=0;i<n;i++){
     const t=PI*.5*(j+i/n);
     out.push(p(A*(r-radius)+(radius+k)*cos(t),B*(s-radius)+(radius+k)*sin(t)))
    }
    const total=j%2?long:short;
    for(let i=0;i<total;i++){
     const f=1-2*i/total;
     out.push(j%2?p(A*(r+k),B*(s-radius)*f):p(A*(r-radius)*f,B*(s+k)))
    }
   }
   return out
  }
  const wrap=(z,k,t,q,c,m=7)=>withFinish(m,()=>connect(rim(z,k),rim(t,q),c));
  const eave=h-(broad?2.87:1.45),topInset=broad?-2.3:-1.1;
  const glass=0x7695ab;
  if(broad){
   // A planted apron follows the irregular water's edge below the
   // curved end of the fieldhouse. Keep the path clear beside it.
   wrap(.11,1.09,.57,1.09,0x8b8175);
   wrap(.57,1.09,.57,-.53,0xc5b698,3);
   wrap(.24,6.81,.32,1.12,0x758b4d,2);
   const hedge=rim(.31,4.1),[dx,dy]=axis(x,y,0,s,a);
   for(let i=0;i<hedge.length;i++){
    const m=hedge[i][0]+1.18*cos(i*1.63),n=hedge[i][1]+.87*sin(i*1.91);
    if(hypot(m-dx,n-dy)>9)shrub(m,n,.28,4.13+.72*sin(i*2.11),1.39+.67*cos(i*2.9),i%3)
   }
   wrap(.27,-2.26,eave,-2.26,0xed9e55,18);
   for(let z of [1.16,7.85]){
    wrap(z,-2.12,z+2.9,-2.12,0x795338,14);
    wrap(z+3.06,-2.16,z+3.72,-2.16,0xffcf7b,18)
   }
  }else wrap(.25,-1.85,eave,-1.85,0x97654a,14);
  wrap(.26,-.42,eave,-.42,glass,17);
  wrap(.26,.02,.76,.02,0x988f83);
  for(let z of broad?[6.8,13.28]:[eave*.56]){
   wrap(z-.24,-1.74,z-.24,.11,0x93745c);
   wrap(z-.24,.11,z+.24,.11,0xbdc3ca);
   wrap(z+.27,-1.39,z+.56,-1.39,0xffc983,18)
  }
  const base=rim(.64,-.41),edge=rim(.64,.19);
  for(let i=0;i<base.length;i++){
   const [u,v]=base[i],[e,f]=edge[i];
   const col=i%3===0?0xe3c699:0xa5a4a0;
   if(broad){
    const [x1,y1]=base[(i+1)%base.length];
    const m=(u+x1)*.5,l=(v+y1)*.5,p=(x1-u)*.023,t=(y1-v)*.023;
    quad([m-p,l-t,.6],[m+p,l+t,.6],[m+p,l+t,eave],[m-p,l-t,eave],0xd0b88e);
    const a0=atan2(f-v,e-u),q=(l,k,t)=>axis(u,v,l,k,a0,t);
    quad(q(0,-.09,.67),q(.73,-.09,.67),q(.73,-.09,eave),q(0,-.09,eave),0x867462);
    quad(q(.73,-.09,.67),q(.73,.09,.67),q(.73,.09,eave),q(.73,-.09,eave),col);
    quad(q(.73,.09,.67),q(0,.09,.67),q(0,.09,eave),q(.73,.09,eave),0xad926e)
   }else if(i%2===0)slab(u,v,.32,.35,.48,eave-.49,col,a)
  }
  wrap(eave,-1.91,eave,.18,0xf2bc77,18);
  wrap(eave,.18,h-.94,topInset*.24,0xced8df);
  wrap(h-.94,topInset*.24,h-.69,topInset,0xf2f5f3);
  wrap(h-.69,topInset,h-.27,topInset,0x4c5860);
  wrap(h-.27,topInset,h,topInset-.19,0xb4bcc2);
  const cap=rim(h,topInset-.19);
  withFinish(0,()=>{
   for(let i=0;i<cap.length;i++)tri(cap[i],cap[(i+1)%cap.length],[x,y,h+.16],0xc3d7ef)
  });
  const [dx,dy]=axis(x,y,0,s+.56,a);
  slab(dx,dy,Math.min(r,10),4.1,3.2,.34,0xdacdb6,a);
  lampPool(dx,dy,6,.7)
 }
 for(const unit of [[752,428.1,7.2,11.8,8.9],[760.4,444.7,8.4,12.7,8.8],
  [751.4,472.7,20.2,31,18.35],[714,470.6,8.9,14.6,8],[708,457,5.2,7.7,6],
  [728.1,431,5.2,8.8,6],[803.5,299.2,13.2,20.6,11.5],[835.6,285.3,10.8,16.3,9.6],
  [832.1,300.8,6.1,7.5,6.6],[820.5,286.1,4.9,7.4,6.7],[814.9,405,6.85,11,9.5],[830,402,5.7,9,7.2],[827.1,410.3,4.4,6.8,6.5]])capsule(...unit);
 // TX1 and TX2 show the clay roundel, four planting islands and pale
 // court markings. TX12 supplies the stepped brick edge and low nets.
 const cx=X(737),cy=Y(450);
 protect(cx,cy,128,133);
 disk(cx,cy,60,66,.18,.214,0xa96146,0,0xc57452,72);
 for(const [u,v,r] of [[-28,-35,8.9],[12,-23,5.8],[-2,4,9.7],[0,25,6.2]]){
  const x=cx+u,y=cy+v;
  disk(x,y,r,r,.4,.43,0x874329,0,0x718046,24);
  for(let i=0;i<14;i++)shrub(x+cos(tau*i/14)*(r-1.41),y+sin(tau*i/14)*(r-1.41),.81,3.31,1.63,i%3);
  tree(x,y,r*.093)
 }
 for(const [u,v] of [[-1,-48],[32,-31],[42,6],[19,42],[-22,35],[-40,0]]){
  const x=cx+u,y=cy+v;
  const pt=(l,d,z)=>axis(x,y,l,d,.69,z);
  const line=(u,v,w,d)=>{const q=pt(u,v);flat(q[0],q[1],w,d,0xecc7a3,.69,.436)};
  disk(x,y,13.69,13.69,.41,0,0xb65b3c,0,0xb65b3c,36);
  for(const side of [-1,1]){
   line(side*5.4,0,.13,23.78);
   line(0,side*11.82,10.81,.13);
   line(0,side*6.4,8.22,.12);
   line(side*4.08,0,.12,23.71)
  }
  line(0,0,.11,12.8);
  quad(pt(-6.1,0,.46),pt(6.1,0,.46),pt(6.1,0,1.23),pt(-6.1,0,1.23),0x704634);
  quad(pt(-6.1,0,1.23),pt(6.1,0,1.23),pt(6.1,0,1.34),pt(-6.1,0,1.34),0xeac7a8);
  const front=atan2(v,u);
  const ledge=(r,z,t)=>axis(x,y,r,0,t,z);
  for(let j=0;j<3;j++){
   const r=13.77+j*.94,z=.41+j*.37;
   for(let i=0;i<20;i++){
    const t=front-1.31+i*.131,m=t+.131;
    quad(ledge(r,z,t),ledge(r,z,m),ledge(r,z+.37,m),ledge(r,z+.37,t),0x924029);
    quad(ledge(r,z+.37,t),ledge(r,z+.37,m),ledge(r+.94,z+.37,m),ledge(r+.94,z+.37,t),0xd68b5f)
   }
  }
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
 trail([[719,491],[722,474],[726,464],[743,451],[755,436],[762,425],[772,409],[802,378],[834,341],[864,313],[889.81,274.93]],5.45,.312,0xbaac9d);
 trail([[747,398],[762,409],[778,409],[794,401],[808,387],[818,363],[810,342],[789,333],[771.61,340.82]],7.6,.264);
 trail([[787.07,302.94],[807,315],[825,319],[853.64,323.76]],5.5);
 trail([[722.21,473.23],[730,475],[745,485],[780,478],[805,452],[817,415],[828,394],[856,366],[869.75,370.54]],4.7);
}

// The wooded belt and small islands surround the northern water garden.
// Deterministic local seeds avoid shifts in the detailed entrance planting.
export function groves(api,land,canopy){
 const {tree,shrub}=api;
 // Low, warm spill at the entry and along the reflecting channel.
 for(const side of [-1,1]){
  for(let i=0;i<9;i++)api.marks.push([side*27,355+13*i,9,6,.31,0,1]);
  for(let i=0;i<62;i++)api.marks.push([side*9.8,223-i*23,6.9,9,.31,0,1]);
  for(let i=0;i<9;i++)api.marks.push([side*49,81+i*18,6.5,6.5,.21,0,1])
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

