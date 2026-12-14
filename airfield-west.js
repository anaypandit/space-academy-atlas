// Buildings, service aprons and open channels on the west side of TX plate 6.
// Footprints are taken from the drawing. Roof pitch, floor heights, window
// rhythm and equipment are estimates, as this area has no perspective view.
export function west(api, land) {
  const {axis, flat, slab, disk, quad, tri, tree, shrub, atelier, withFinish, rnd} = api;
  const {unit:u, rad, xy, area, ribbon, offset, row, avenue, rounded, car, hedge} = land;
  const asphalt=0x948d86, tar=0x716f6d, concrete=0xbab3a7, paint=0xe2d9c0, turf=0x7b844a;
  const strip=(path,width,z,color,finish=4)=>ribbon(path,-width/2,width/2,z,color,finish);
  const pad=(x,y,w,d,z,color,a=0,finish=4)=>
    withFinish(finish,()=>flat(...xy(x,y),w*u,d*u,color,a*rad,z));
  const line=(path,width=4,z=.221)=>strip(rounded(path,11),width,z,0xc3b6a1,3);
  function drive(path,width){
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[X,Y]=path[i];
      land.reserve(...xy((x+X)/2,(y+Y)/2),Math.hypot(X-x,Y-y)*u+1,
        width*u+1,Math.atan2(Y-y,X-x));
    }
  }

  // The wide N-S strip and the diagonal follow the surveyed aerial axes
  // rather than the slightly shifted intersection in the proposal drawing.
  area([[-45,803],[512,1475],[-45,1475]],.169,0x748146);
  area([[399,1248],[516,1054],[806,1007],[801,1280],[845,1280],[845,1272],
    [1442,1272],[1442,1477],[479,1475]],.169,0x778249);
  area([[843,484],[843,-41],[1059,-40],[1224,136],[853,508]],.169,0x758247);
  area([[1060,-43],[1408,-43],[1226,146]],.169,0x7a8148);
  area([[1231,136],[1408,-43],[1664,-43],[1355,266]],.169,0x7e8549);
  area([[-17,-20],[431,-20],[431,364],[441,386],[414,801],[439,846],
    [426,939],[276,954],[278,1032],[232,1068],[-19,815]],.173,asphalt,4);
  area([[0,188],[18,218],[62,253],[207,262],[207,446],[169,443],[167,548],
    [120,550],[120,611],[202,625],[205,690],[-16,690],[-16,239]],.181,0x667b42);
  area([[-18,792],[60,769],[168,779],[196,736],[210,700],[210,885],
    [194,908],[177,942],[143,973]],.181,0x636f39);
  area([[216,143],[272,143],[272,212],[307,223],[298,327],[234,328]],.18,0x6c7945);
  area([[266,940],[318,944],[365,1016],[411,1030],[441,1106],[450,1153],
    [427,1201],[365,1261],[211,1059]],.17,0xaaa49b,3);
  area([[410,760],[490,684],[560,680],[579,751],[582,981],[652,1011],
    [639,1057],[608,1086],[589,1085],[563,1053],[351,1029],[286,949],
    [429,944],[429,837],[418,812]],.17,0x707f4d);
  area([[275,950],[343,1026],[566,1060],[618,1239],[386,1269],[449,1169],
    [444,1126],[424,1080],[290,1046]],.171,0x74804a);
  const median=rounded([[602,-46],[599,641],[605,674],[646,691],[798,538],[798,-30]],38);
  area(median,.171,0x758044);
  area(rounded([[604,743],[666,737],[774,638],[798,635],[798,948],[776,970],[607,970]],36),.171,0x7a864c);
  area(rounded([[620,1058],[796,1058],[797,1207],[631,1207],[631,1103]],24),.171,0x75814a);
  // Flared apron junction and three rounded turf islands between taxi lanes.
  const neck=rounded([[366,-20],[593,-20],[593,672],[632,708],[574,729],
    [571,684],[509,684],[505,736],[460,756],[435,837],[420,837],[416,582],[392,570]],17);
  area(neck,.177,0xbcb3a6,3);
  area([[366,259],[400,259],[400,555],[438,584],[423,825],[388,825],
    [360,654],[276,656],[283,593],[366,532]],.179,0xaba095,4);
  for (const [top,bottom] of [[12,170],[196,357],[382,510]]) {
    const xs=bottom===510?[[441,475],[468,475],[470,510]]:[[441,bottom]];
    const path=rounded([[441,top+33],[441,top],[506,top],[506,bottom],...xs.reverse(),[441,top+33]],20);
    path.pop();
    area(path,.187,turf);
    strip([...path,path[0]],1.8,.192,0xd5be91,9);
    if(bottom!==510)strip([[475,bottom],[475,bottom+26]],.8,.193,0xe5b768,9);
  }
  const south=rounded([[556,673],[588,700],[588,994],[841,994]],56);
  const bypass=rounded([[556,641],[555,714],[654,714],[819.5,549]],41);
  // Carry the two wide western bends into the strip without leaving
  // uncovered slivers between the circular returns and the straight turf.
  area([[586,-31],[608,-31],[670,688],[634,711],[582,684]],.17,0x788046);
  area([[598,732],[662,717],[796,594],[806,643],[653,769],[596,822]],.17,0x77834c);
  strip(bypass,49,.174,concrete,3);
  strip(south,32,.175,concrete,3);
  strip([[819.5,-56],[819.5,1350]],51.5,.172,0xc2bbb1,3);
  strip([[819.5,549],[966,401.8],[1120,246.9],[1227,139.2],[1398,-32]],48,.173,0xbfb8ac,3);
  strip([[1052,-33],[1168,83.5],[1227,139.2],[1305,217.8],[1360,273]],42,.175,0xbcb6ab,3);
  area([[798,549],[842,503],[842,597],[819,568]],.176,0xbeb7ab,3);
  area([[795,948],[795,1010],[846,1010],[846,974],[854,974],[854,1014],[765,1014],
    [765,980]],.17,concrete,3);
  area([[601,973],[627,970],[801,970],[801,1023],[626,1023],[601,994]],.174,concrete,3);
  area([[429,1082],[527,1091],[528,1194],[439,1192],[449,1145]],.17,0x777e43);
  // Rounded shoulders between the western apron and the grass islands.
  const returns=[
    [[793.75,510],[793.75,540],[771,563]],
    [[793.75,656],[793.75,609.25],[761,642]],
    [[845.25,437],[845.25,488.8],[880,454]],
    [[794,936],[794,970],[755,970]],
    [[604,936],[604,970],[642,970]]
  ];
  for(const [a,b,c] of returns){
    const arc=[];
    for(let i=0;i<=18;i++){
      const t=i/18,s=1-t;
      arc.push(a.map((value,j)=>s*s*value+2*s*t*b[j]+t*t*c[j]));
    }
    area([b,...arc],.178,concrete,3);
  }
  for(const path of [[[819.5,549],[966,401.8],[1120,246.9],[1227,139.2],[1398,-32]],
      [[1052,-33],[1168,83.5],[1227,139.2],[1305,217.8],[1360,273]]])
    strip(path,.83,.19,0xf2bd53,9);
  for(const [a,b] of [[-44,507],[606,933],[1061,1350]]){
    for(const x of [796.6,842.4])strip([[x,a],[x,b]],.75,.181,0xd1c7ac,9);
    strip([[819.5,a],[819.5,b]],.87,.18,0xe5c089,9);
  }
  strip([[556,-22],[556,641]],.93,.193,paint,9);
  strip(bypass,.87,.193,0xf2c57f,9);
  strip(south,.74,.194,0xe2b06a,9);
  for(const path of [bypass,south])for(const k of [-1,1])
    strip(offset(path,k*10),.36,.188,0xa3998e,9);
  for(const side of [-1,1]){
    const Y=994+side*19;
    area([[761,Y],[801,Y],[801,Y+side*47],...rounded([[798,Y+side*23],
      [797,Y],[770,Y]],18)],.179,concrete,3);
  }
  pad(710,1035,177,42,.177,0xb2a89a,0,3);
  for(const path of [[[627,1058],[797,1058]],[[850,1013],[1100,1013],[1126,1023],[1135,1051],[1148,1046]],
     [[572,740],[572,959],[582,986],[607,1009]],[[849,1071],[849,1244]]]){
    const fence=rounded(path,22);
    row(fence,14,(x,y,a)=>slab(...xy(x,y),.26,.26,.12,1.74,0x4d4c44,a));
    for(const z of [.69,1.78])strip(fence,.23,z,0x57554a,9);
  }
  // A taxi strip to the northeast corner of the drawing, parallel to the
  // NW side of the commercial plots. Follow the two existing strip axes.
  const upper=[[1349,284],[1591,41],[1638,-4]];
  strip(upper,40,.176,concrete,3);
  strip(upper,.75,.192,0xe1b675,9);
  // Each rounded return at the crossing starts and finishes parallel
  // to one of the two measured center lines.
  for(const quadrant of [0,1,2,3]){
    const angle=(quadrant+.5)*Math.PI/2, c=Math.cos(angle),s=Math.sin(angle);
    const turn=(x,y)=>[1227+c*x-s*y,139.2+s*x+c*y];
    const end=quadrant%2===0?20:23,side=quadrant%2===0?23:20;
    const corner=[turn(side,end),turn(side+32,end)];
    for(let j=1;j<=13;j++){
      const t=j*Math.PI/26;
      corner.push(turn(side+32-32*Math.sin(t),end+32-32*Math.cos(t)));
    }
    area(corner,.1755,0xbeb7aa,3);
  }

  // Vehicle roads, sidewalk cut-throughs and service yards under the sheds.
  for(const path of [
    [[8,-20],[8,172],[47,235],[103,251],[213,251]],
    [[120,-22],[120,245]],[[213,-21],[213,1012]],[[271,831],[271,960]],
    [[207,348],[364,348]],[[201,436],[392,436]],[[205,555],[391,556]],
    [[203,650],[394,650]],[[213,833],[372,833]],[[202,689],[-21,689]],
    [[260,555],[260,650]],[[264,715],[264,821]],[[358,-16],[358,346]],
    [[211,927],[212,1002],[179,1031]],[[170,439],[170,556],[139,563]]]){
    const curve=rounded(path,23);
    const width=[260,264].includes(path[0][0])?7.5:10;
    drive(curve,width);
    strip(curve,width,.19,tar);
    for(const d of [-1,1])strip(offset(curve,d*width*.5),1.12,.202,0xbfb5a2,3);
  }
  for(const path of [[[-16,354],[213,354]],[[126,354],[126,620],[211,620]],
     [[-12,442],[210,442]],[[210,476],[191,459],[191,606],[208,611]],[[337,850],[337,936]],
     [[294,333],[294,278],[345,278]],[[22,754],[164,754],[200,686]]])line(path,3.8);
  pad(373,889,91,93,.189,0xaa9d8f);
  pad(374,873,53,55,.19,0x918d84);
  line([[326,907],[326,847],[346,847],[346,876],[412,876],[412,924],[326,924],[326,907]],2.1);
  for(let j=0;j<3;j++)pad(348+21*j,901,1.3,29,.226,paint);
  for(const [x,y,w,d] of [[155,587,54,46],[297,878,30,77],[307,320,44,30],[198,922,22,67]]){
    pad(x,y,w,d,.198,0xa59f94);
    for(const k of [-1,1]){
      pad(x+k*w*.49,y,1,d,.217,0xd9d2c0);
      pad(x,y+k*d*.49,w,1,.217,0xd9d2c0);
    }
  }
  for(const [x,y,n,rate] of [[37,43,32,.54],[94,32,34,.66],[137,94,25,.38],[193,35,43,.39],
    [266,47,16,.37],[388,49,43,.37],[375,415,34,.42],[395,427,39,.58],[260,476,14,.51],
    [301,460,15,.42],[271,571,19,.52],[370,579,17,.64],[393,583,26,.53],[401,708,17,.59],
    [273,742,22,.41],[225,850,18,.26],[378,750,15,.43],[375,5,8,.45]]){
    for(let i=0;i<n;i++){
      const yy=y+i*3.9;
      const occupied=rnd()<rate;
      if((yy>426&&yy<442)||(yy>641&&yy<657)) continue;
      pad(x,yy+1.95,9.8,3.9,.204,0x766f67);
      pad(x,yy,7.2,.22,.217,0xc1bba8);
      if(occupied)car(...xy(x,yy+1.95),Math.PI/2);
    }
  }

  // Long machine sheds, sectional hangar doors and the office blocks in
  // between. Keep the low pitch and ventilators legible in plan as well.
  function hangar(x,y,width,depth,h,angle=0,style=0){
    land.reserve(...xy(x,y),u*width+2.5,u*depth+2.5,angle*rad);
    const {box,p,pad}=atelier(...xy(x,y),angle*rad);
    const a=width*u/2,b=depth*u/2,rise=style===1?.12:Math.min(1.25,a*.094);
    const top=h+.18, paint=[0xddd3bf,0xbcb6a9,0xd9c7b3,0xb3a490][style];
    withFinish(15,()=>box(0,0,2*a,2*b,.18,h,style===3?0xab947c:0xc4b8a8));
    withFinish(0,()=>{
      for(const k of [-1,1]){
        tri(p(-a,b*k,top),p(a,b*k,top),p(0,b*k,top+rise),paint);
        quad(p(0,-b-.27,top+rise),p(k*(a+.25),-b-.27,top),
          p(k*(a+.25),b+.27,top),p(0,b+.27,top+rise),paint);
        const count=Math.max(2,Math.round(depth/(style===1?6:16)));
        for(let i=0;i<count;i++){
          const v=2*b*(i/count-.5)+.44,w=2*b*((i+1)/count-.5)-.44;
          const low=style===1?h*.26:.23,high=style===1?h*.68:h*.83;
          const end=(s,z)=>p(k*(a+.087),s,z);
          withFinish(style===1?13:9,()=>quad(end(v,low),end(w,low),end(w,high),end(v,high),
            style===1?0x536675:i%4?0xb3a99a:0x797870));
          if(style!==1)withFinish(13,()=>quad(end(v,high+.12),end(w,high+.12),
            end(w,high+.55),end(v,high+.55),0x51616a));
        }
        for(let j=0;j<3;j++){
          const left=a*(j*2/3-1)+.39,right=left+2*a/3-.78;
          const end=(s,z)=>p(s,k*(b+.044),z);
          withFinish(13,()=>quad(end(left,h*.34),end(right,h*.34),end(right,h*.69),end(left,h*.69),0x4d636a));
        }
      }
    });
    withFinish(9,()=>{
      pad(0,0,.28,2*b+.5,top+rise+.02,0xaea491);
      for(let j=0;j<Math.floor(depth/15);j++){
        const v=j*8.7-b+4;
        if(style===1 || style===3){
          const s=j%2?.35:-.35;
          box(a*s,v,Math.min(3,a*.56),1.79,top+rise*.29,.83,0x918c81,0xcecec4);
          pad(a*s,v,Math.min(2,a*.48),1.2,top+rise*.29+.85,0x5c6264);
        } else box(0,v,.72,1.6,top+rise,.31,0x8c8a82,0xcec6b6);
      }
    });
  }
  for(const building of [
    [66,107,34,161,6,0,0],[168,135,32,180,5.6,0,0],[245,86,33,69,5,0,2],
    [312,85,63,73,5.1,0,1],[311,174,75,83,5.4,0,1],[302,6,92,26,4.4,0,3],
    [332,387,46,66,5.1,0,0],[281,381,28,18,3.5,0,2],[242,510,27,50,4,0,0],
    [278,509,28,52,4.4,0,2],[277,471,27,17,3.1],[340,483,38,65,5.8,0,2],
    [241,608,25,48,4.1,0,2],[328,606,66,71,6.2,0,2],[262,682,65,48,5.9,0,2],
    [243,752,29,49,4.9,0,3],[318,767,77,68,6.1,0,1],[300,813,40,24,4,0,1],
    [381,713,27,41,4.1,0,2],[401,850,37,32,3.5,0,1],[246,958,33,51,4.4,0,0],
    [370,672,16,30,3.2,0,3]
  ])hangar(...building);
  // Grouped rooftop equipment and outdoor stacks indicated in the north.
  for(const [x,y,rows,cols,rotation] of [[293,74,3,2,0],[324,69,4,3,0],[317,111,1,5,0],
    [286,170,8,2,0],[323,188,5,4,0],[309,147,1,6,0],[288,765,3,2,0]]){
    const m=atelier(...xy(x,y),rotation);
    const h=y<120?5.65:y<250?5.96:6.68;
    withFinish(9,()=>{
      for(let k=0;k<rows;k++)for(let j=0;j<cols;j++){
        const a=(j+.5-cols/2)*3.22,b=(k+.5-rows/2)*3.59;
        m.box(a,b,2.67,2.92,h,.77,0x797975,0x6d7071);
        m.pad(a,b,1.94,2.2,h+.789,0xa5a396);
      }
    });
  }
  for(const [x,y,angle] of [[403,396,0],[411,536,0],[353,679,0],[249,452,0],[264,544,0],
    [390,767,0],[284,856,0],[297,411,0],[168,235,0],[96,190,0],[261,135,0],[394,30,0]]){
    land.reserve(...xy(x,y),8.4,6,angle);
    withFinish(9,()=>{
      for(let j=-1;j<=1;j++)slab(...xy(x+4.2*j,y),2,5.3,.218,1.57,0x7a7168,angle,0xbfb6a6);
    });
  }
  for(const [x,y] of [[91,658],[104,656],[117,658]]){
    const [cx,cy]=xy(x,y);
    withFinish(9,()=>{
      disk(cx,cy,3.61,3.61,.192,.47,0x7e8077,0,0xb9b6a9,14);
      disk(cx,cy,2.92,2.92,.662,4.1,0xbab9af,0xd9d4c9,14);
      disk(cx,cy,.42,.42,4.762,.37,0x686961,0,0x888d88,8);
    });
  }

  // Drainage swale by the service hangars and across the southern field.
  const branch=rounded([[292,948],[361,1027],[553,1065],[626,1257],[746,1249],[802,1249]],32);
  const canal=rounded([[298,1366],[398,1269],[610,1269],[647,1256]],25);
  for(const path of [branch,canal]){
    strip(path,29,.18,0x5c663d,2);
    strip(path,13,.195,0x475857,5);
    for(const k of [-1,1])strip(offset(path,k*10),1.23,.198,0x867c54,2);
  }
  for(const path of [
    [[420,839],[444,841],[457,786],[488,757],[510,691],[555,682]],
    [[439,841],[463,904],[619,1118],[638,1216]],
    [[272,952],[276,1041],[525,1095],[525,1216],[800,1216]],
    [[525,1216],[525,1440]],[[741,1216],[741,1290],[604,1292],[573,1378],[573,1455]]])line(path,5.5,.218);
  pad(508,1126,34,72,.181,0xaaa699,0,3);
  pad(493,1215,113,54,.182,0xafa18d,0,3);
  for(const [x,y] of [[461,1216],[524,1216]])
    withFinish(3,()=>disk(...xy(x,y),16,15,.192,0,0xb9ae99));
  for(let i=0;i<11;i++)pad(491,1095+i*5.6,6.4,.43,.22,paint);
  for(let i=0;i<8;i++)car(...xy(492,1099+i*5.6),Math.PI/2);
  const bridge=atelier(...xy(612,1216),0);
  bridge.box(0,0,17.8,4.18,.2,.12,0x8a8076,0xcbc3b0);
  for(const k of [-1,1])bridge.box(0,2.1*k,17.8,.13,.32,.53,0x786f61);

  // Diagonal avenue, south-west campus walks, pitched roofs and woodland.
  const avenueSW=[[-20,795],[506,1465]];
  drive(avenueSW,39);
  strip(avenueSW,39,.232,0x89877e);
  for(const k of [-1,1]){
    strip(offset(avenueSW,k*19),2.35,.236,0xc2b8a7,3);
    strip(offset(avenueSW,k*1.2),.52,.248,0xe0c97e,9);
    row(offset(avenueSW,k*10),16,(x,y,a)=>pad(x,y,5,.36,.248,paint,a/rad,9));
  }
  for(const path of [
    [[-18,1049],[76,981]],[[49,1173],[185,1067]],[[85,1440],[327,1251]],
    [[265,1452],[415,1343]],[[376,1457],[465,1392]],[[140,1392],[104,1338],[94,1265],[204,1182]]])line(path,12,.218);
  for (const path of [[[-14,1120],[184,1362]],[[71,1135],[128,1206],[204,1147]],
      [[-10,1194],[80,1121]],[[3,1390],[121,1316]],[[47,1207],[92,1270]]])line(path,3.4,.216);
  for(const [x,y,w,d] of [[18,950,74,26],[50,1096,37,25],[75,1129,35,23],[101,1058,39,24],
    [125,1081,44,23],[190,1232,87,41],[236,1251,60,25],[168,1317,103,33],[96,1372,35,19],
    [117,1390,36,18],[181,1409,49,30],[216,1371,35,22],[255,1350,43,24],[294,1302,49,24],
    [307,1409,67,39],[360,1366,44,32]]) {
    pad(x,y,w+7,d+7,.193,0xa7a090,-37,3);
    hangar(x,y,d,w,4.8,53,1);
  }
  for(const path of [[[-12,260],[117,262],[209,263]],[[226,218],[254,226],[269,282]],
    [[173,769],[140,814],[19,796]],[[-15,933],[88,1053]],[[1,1052],[63,1000]],
    [[112,921],[172,952]],[[134,1167],[236,1096]],[[185,1357],[289,1281]]])avenue(path,10,1.04,12);
  for(const [x,y,w,d,count] of [[92,301,108,44,42],[49,511,65,152,87],[164,395,39,38,15],
    [122,817,66,47,23],[24,1259,72,85,46],[146,274,45,21,14],[205,1174,32,22,9]]){
    for(let i=0;i<count;i++){
      const a=i*2.39996, r=Math.sqrt((i+.5)/count);
      tree(...xy(x+Math.cos(a)*r*w,y+Math.sin(a)*r*d),.64+rnd()*.99);
    }
  }
  hedge([[165,441],[179,460],[175,537]],5.4,1.3);
  for(let i=0;i<57;i++){
    const p=branch[Math.floor(rnd()*branch.length)];
    shrub(...xy(p[0]+8+6*rnd(),p[1]-6),.176,1.8+rnd(),.4+rnd(),1);
  }
}
