import {terminal} from './airfield-terminal.js?v=9';
import {apron} from './airfield-apron.js?v=9';
import {aircraft} from './airfield-aircraft.js?v=9';
import {gardens} from './airfield-gardens.js?v=9';
import {parking} from './airfield-parking.js?v=9';
import {east} from './airfield-east.js?v=9';
import {west} from './airfield-west.js?v=9';
import {perimeter} from './airfield-perimeter.js?v=9';

// Plate 6 gives a common plan, plate 7 an independent view of the volumes.
// Tie the drawing to the north–south strip and the southern taxiway using
// the same reference point as the aerial and the tour cameras.
const draft = .58;
const metresPerPixel = .9;
const scale = metresPerPixel / draft;
const xy = (x, y) => [(x - 1237) * draft, (y - 779) * draft];
const rad = Math.PI / 180;
function pavement({T, tri, slab, link, withFinish, disk, marks, rnd}) {
 const pavement = 0xc8c1b9, grey = 0xbebbb2, gold = 0xf2bd53;
 const base = .14;
 // Warm spill from the hangar openings softens the outer light boundary.
 for(const [x,y,turn] of [[1238,655,-90],[1117,797,171],[1139,694,221]]){
  const angle=turn*rad;
  const [a,b]=xy(x,y);
  marks.push([a+Math.cos(angle)*3,b+Math.sin(angle)*3,27,20,.49,angle,1]);
  marks.push([a+Math.cos(angle)*6,b+Math.sin(angle)*6,44,34,.21,angle,1]);
 }
 function patch(path, material, color, z) {
  const points = path.map(([x,y]) => [...xy(x,y),z]);
  const faces = T.ShapeUtils.triangulateShape(points.map(([x,y])=>new T.Vector2(x,y)),[]);
  withFinish(material,()=> {
   for (const [i,j,k] of faces) tri(points[i],points[j],points[k],color);
  });
 }
 function bend(p1,p2,p3,n=12){
  return Array.from({length:n+1},(_,j)=>{
   const t=j/n,s=1-t;
   return p1.map((a,i)=>a*s*s+2*s*t*p2[i]+t*t*p3[i])
  });
 }
 function strip(path,width,z,color,material=4) {
  withFinish(material,()=>{
   for(let i=1;i<path.length;i++)link(...xy(...path[i-1]),...xy(...path[i]),width*draft,color,z)
  });
 }
 // All taxi curves share the same outline with the adjoining turf. The
 // western strip and its connecting pavement are completed in west().
 patch([[845,554],[964,434],[1102,471],[1318,251],[1546,472],[1496,527],[1462,588],[1448,665],[1448,1250],[846,1250]],2,0x778454,.106);
 patch([[849,987],[1204,915],[1448,908],[1448,1246],[956,1246],[905,1233],[850,1233]],2,0x73804c,.12);
 patch([
  [848,974],[964,974],...bend([972,974],[1026,974],[1026,920]),[1026,603],
  ...bend([1026,603],[1026,566],[1000,536]),[932,467],[956,438],
  ...bend([980,464],[1056,574],[1094,522]),[1277,323],
  ...bend([1277,323],[1301,298],[1263,272]),
  // The crossing sits north of its position on the architectural plate.
  // Carry the corner out to the actual diagonal and its intersecting strip.
  ...bend([1224,235.5],[1191.6,205.4],[1173,224]),[1221,161],[1261,201],
  [1330,268],[1546,472],[1496,527],[1462,588],[1448,665],[1448,944],
  [1326,948],[1204,920],[1180,890],[1150,951],[1147,1048],
  ...bend([1147,1048],[1134,1016],[1103,1014]),[848,1014]
 ],3,pavement,base);
 // Mown median between the diagonal taxiway and the apron.
 patch([[915,437],[1130,226],[1179,193],[1213,175],[1311,279],
  [1274,322],[1098,511],[1054,554],[978,492]],2,0x7f854e,.078);
 patch([[969,448],[1198,220],[1272,293],[1075,500],[1046,525],
   ...bend([1046,525],[1031,534],[1010,513])],2,0x778244,.125);
 // Measured runway axes in the source image.
 const diagonal=[[819.5,549],[966,401.8],[1120,246.9],[1227,139.2],[1296,69.9]];
 const eastCross=[[1168,83.5],[1227,139.2],[1305,217.8],[1360,273]];
 strip([[819.5,994],[985,994]],40,.131,grey,3);
 strip(diagonal,43,.129,grey,3);
 strip(eastCross,42,.132,grey,3);
 // Radius returns where the taxi route joins the active pavement.
 for(const side of [-1,1]){
  const a=side>0?1014:974;
  patch([[842,a],[842,a+side*43],...bend([842,a+side*43],[842,a],[886,a])],3,grey,.135);
  strip([[862,a+side*.05],[971,a+side*.05]],.55,.151,0xe3d4ae,9);
 }
 // One continuous shoulder from the apron to the west strip, including the
 // short straight section between the two rounded returns.
 patch([[842,547],[945,451],[984,492],
  ...bend([987,522.81],[932,467],[888,510.8],18),
  ...bend([872,526.9],[844,555.1],[844,584])],3,grey,.137);
 // Start at the measured diagonal shoulder and finish tangent to the
 // rounded tip of the median, keeping the two pavement edges coincident.
 patch([[945,418],[986,380],
  ...bend([981,416.8],[961.25,436.87],[980,464]),[951,448]],3,grey,.135);
 strip(diagonal,.54,.164,gold,9);
 strip(eastCross,.46,.165,gold,9);
 const junction=[1062,566], hangarTurn=[1104,524];
 strip([[825,994],...bend([982,994],[1047,994],[1047,930],24),[1047,590],
   ...bend([1047,590],[1047,581],junction,13),hangarTurn,
   ...bend([1291,317],[1310,299],[1291,278]),[1236,219]],.38,.163,gold,9);
 strip([[948,447],...bend([1008,524],[1035,556],junction)],.38,.163,gold,9);
 strip([hangarTurn,...bend([1140,486],[1229,476],[1238,501])],.38,.164,gold,9);
 for(const x of [842,867,952]){
  for(const dir of [-1,1])strip([[x,979+dir*2],[x,1008+dir*2]],.55,.162,0xe7deba,9)
 }
 // Keep the old strip on the aerial from showing through the new grass.
 // The far end of the north–south taxiway crosses the drainage channel.
 patch([[845,582],...bend([845,582],[845,555],[872,527]),
   ...bend([888,511],[932,467],[987,523],18),[1000,536],
   ...bend([1000,536],[1026,566],[1026,603]),
   ...bend([1026,920],[1026,974],[972,974]),
   ...bend([886,974],[845,974],[845,933])],2,0x77834a,.169);
 patch([[845,1057],...bend([845,1057],[845,1014],[886,1014]),
   [1101,1014],[1107,1213],[845,1213]],2,0x788448,.169);
 patch([[845,1207],[1106,1207],[1116,1216],[1431,1217],
   [1431,1247],[956,1247],[905,1234],[845,1234]],2,0x768246,.17);
 // The two tall, curved returns appear white in plan. Keep a dark
 // narrow expansion joint between each stripe and the grass.
 for(const path of [
   [[845,607],[845,931],...bend([845,933],[845,974],[886,974]),[972,974],
    ...bend([972,974],[1026,974],[1026,920]),[1026,603],
    ...bend([1026,603],[1026,566],[1000,536]),[987,523],
    ...bend([987,523],[932,467],[888,511],18),[872,527],
    ...bend([872,527],[845,555],[845,582]),[845,607]],
   [[845,1057],...bend([845,1057],[845,1014],[886,1014]),[1103,1014],
    ...bend([1103,1014],[1134,1016],[1147,1048])]]){
   strip(path,1.86,.174,0x89806e,9);
   strip(path,.84,.177,0xe5d7b4,9);
 }
 for(let n=0;n<17;n++) {
  const [x,y]=xy(1028,595+n*21.5);
  withFinish(9,()=>disk(x,y,.23,.23,base,.17,0x3e4850,0,0x8d8f88,8));
  withFinish(10,()=>disk(x,y,.115,.115,.31,.11,0xc8ddfe,0,0xc8ddfe,8));
 }

 for(let j=0;j<126;j++){
  const x=863+rnd()*200,y=1037+rnd()*160,dx=rnd()*11,dy=rnd()*1.18;
  withFinish(2,()=>slab(...xy(x,y),dx,dy,j%2?.173:.177,0,j%2?0x82905a:0x697842,rnd()*.1))
 }
 // Roadside planting and the return from the passenger drop-off.
 strip([[1348,790],[1459,790]],39,.151,0xc2ac99,3);
 for(let s of [-1,1]){
  strip([[1370,790+18.9*s],[1449,790+18.9*s]],.64,.173,0xddd6c6,9);
  for(let i=0;i<10;i++) {
   const [x,y]=xy(1377+i*7,790+16.4*s);
   withFinish(7,()=>slab(x,y,.23,.23,.155,.59,0x474547,0));
   withFinish(11,()=>slab(x,y,.221,.221,.745,.23,0xf7d185));
   marks.push([x,y,1.35,1.35,.29,0,1]);
  }
 }
}

// The bands of rubber on plate 7 distinguish the routes into the three
// open bays. Their coordinates are projected onto the shared ground plane.
// Offset each side of a rake of tracks independently, fading at both ends.
function apronTracks({T,quad,withFinish},{offset}) {
 const color=(a,b,t)=>{
  let n=0;
  for(const k of [0,8,16])n|=Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)<<k;
  return n;
 };
 function track(points,depth,width=.56,dark=0x615d62){
  const bend=new T.CubicBezierCurve(...points.map(p=>new T.Vector2(...p)));
  const n=Math.max(14,Math.ceil(bend.getLength()/3.5));
  const path=bend.getSpacedPoints(n).map(p=>[p.x,p.y]);
  for(const [d,w,intensity] of [[-3.2,.76,.79],[-2.08,1,.95],[1.47,.93,.84],[2.32,.62,.58]]) {
   const a=offset(path,d-w*width/2),b=offset(path,d+w*width/2);
   const point=p=>[...xy(...p),depth];
   for(let i=0;i<n;i++){
    const f=(i+.5)/n;
    const weight=Math.min(1,f*5,(1-f)*5)*intensity*(.76+.07*Math.cos(i*2.17));
    quad(point(a[i]),point(b[i]),point(b[i+1]),point(a[i+1]),color(0xb4ada7,dark,weight));
   }
  }
 }
 withFinish(4,()=>{
  track([[1127,502],[1196,430],[1229,501],[1238,551]],.149,1.04,0x443e45);
  track([[1253,479],[1221,502],[1210,426],[1177,455]],.15,.75);
  track([[1048,719],[1048,654],[1105,648],[1137,692]],.151,.61);
  track([[1032,666],[1057,669],[1102,657],[1120,685]],.152,.51);
  track([[1043,738],[1039,795],[1059,793],[1109,796]],.153,.91,0x575253);
  track([[1047,849],[1046,782],[1051,785],[1100,794]],.154,.64);
  track([[1038,865],[1043,966],[1040,987],[1127,1009]],.155,.52);
  track([[1055,602],[1076,538],[1139,496],[1184,459]],.156,.64);
 });
}
export function airfield(api, {positions, panes, trees, gardens:plants, signs}) {
 pavement(api);
 const land=east(api);
 // The two culvert mouths share a centerline. Miter both shores at each
 // bend, following the brief offset visible on the south side of plate 6.
 const canal=[[845.25,1249],[907,1249],[967,1262],[1905,1262]];
 land.ribbon(canal,-13.5,13.5,.111,0x535c38,2);
 land.ribbon(canal,-9,9,.12,0x344f4e,5);
 land.ribbon([[845.25,1216],[1103,1216],[1133,1226],[1143,1246]],-3,3,.18,0xa69d85);
 apronTracks(api,land);
 terminal(api);
 apron(api);
 aircraft(api);
 gardens(api);
 parking(api);
 west(api,land);
 perimeter(api,land);
 land.trim(trees);
 land.trim(plants);
 // The modeling draft and the georeferenced survey estimate have different
 // units. Convert all mesh channels together.
 for(const [a,stride] of [[positions,3],[panes,7]]){
  for(let i=0;i<a.length;i+=stride) {
   a[i]*=scale;a[i+1]*=scale;a[i+2]*=scale;
  }
 }
 for(const [rows,fields] of [[trees,3],[plants,5],[api.marks,4]]){
  for(const row of rows)for(let i=0;i<fields;i++)row[i]*=scale
 }
 for(const sign of signs)for(const name of ['x','y','z','width','height'])sign[name]*=scale;
}
