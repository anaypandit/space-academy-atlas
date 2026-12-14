import {terminal} from './airfield-terminal.js?v=6';
import {apron} from './airfield-apron.js?v=6';
import {aircraft} from './airfield-aircraft.js?v=6';
import {gardens} from './airfield-gardens.js?v=6';
import {parking} from './airfield-parking.js?v=6';
import {east} from './airfield-east.js?v=6';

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
 // The existing USGS strips remain visible outside the new flight line.
 // These softly rounded junctions close onto the diagonal and western strips.
 patch([[845,554],[964,434],[1102,471],[1318,251],[1546,472],[1496,527],[1462,588],[1448,665],[1448,1250],[846,1250]],2,0x778454,.106);
 patch([[849,987],[1204,915],[1448,908],[1448,1246],[850,1246]],2,0x73804c,.12);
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
 // Measured runway axes in the source image. Leave the runway itself
 // with its original markings, then blend at the taxiway thresholds.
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
 // A few fine dark arcs below the turning aircraft.
 for(let j=0;j<3;j++){
  const track=bend([1040+j*4,869],[1040+j*4,803],[1079,783+j*4],30);
  strip(track,.51,.155,0x938a80,9);
  strip(bend([1053+j*4,589],[1073+j*4,524],[1153+j*3,503],23),.64,.158,0x8c847f,9);
  strip(bend([1042+j*4,702],[1045+j*3,603],[1068+j*4,573],29),.49,.158,0x99948e,9);
 }
 for(let n=0;n<17;n++) {
  const [x,y]=xy(1028,595+n*21.5);
  withFinish(9,()=>disk(x,y,.23,.23,base,.17,0x3e4850,0,0x8d8f88,8));
  withFinish(10,()=>disk(x,y,.115,.115,.31,.11,0xc8ddfe,0,0xc8ddfe,8));
 }
 strip([[846,1217],[1103,1217],[1133,1226],[1145,1252]],6,.134,0x9f9b84);
 strip([[845,1260],[1395,1262],[1905,1262]],27,.109,0x535c38,2);
 strip([[845,1260],[1395,1262],[1905,1262]],18,.12,0x344f4e,5);
 for(let j=0;j<126;j++){
  const x=863+rnd()*200,y=1037+rnd()*160,dx=rnd()*11,dy=rnd()*1.18;
  withFinish(2,()=>slab(...xy(x,y),dx,dy,.124,0,j%2?0x82905a:0x697842,rnd()*.1))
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
export function airfield(api, {positions, panes, trees, gardens:plants, signs}) {
 pavement(api);
 east(api);
 terminal(api);
 apron(api);
 aircraft(api);
 gardens(api);
 parking(api);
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
