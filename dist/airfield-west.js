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
  area([[-45,803],[512,1475],[-45,1475]],.163,0x748146);
  area([[399,1248],[516,1054],[806,1007],[801,1280],[845,1280],[845,1272],
    [1442,1272],[1442,1477],[479,1475]],.169,0x778249);
  area([[843,484],[843,-41],[1059,-40],[1224,136],[853,508]],.169,0x758247);
  area([[1060,-43],[1408,-43],[1226,146]],.163,0x7a8148);
  area([[1231,136],[1408,-43],[1664,-43],[1355,266]],.169,0x7e8549);
  area([[-17,-20],[431,-20],[431,364],[441,386],[414,801],[439,846],
    [426,939],[276,954],[278,1032],[232,1068],[-19,815]],.173,asphalt,4);
  area([[0,188],[18,218],[62,253],[207,262],[207,446],[169,443],[167,548],
    [120,550],[120,611],[202,625],[205,690],[-16,690],[-16,239]],.181,0x667b42);
  area([[-18,792],[60,769],[168,779],[196,736],[210,700],[210,885],
    [194,908],[177,942],[143,973]],.181,0x636f39);
  area([[216,143],[272,143],[272,212],[307,223],[298,327],[234,328]],.18,0x6c7945);
  area([[266,940],[318,944],[365,1016],[411,1030],[441,1106],[450,1153],
    [427,1201],[365,1261],[211,1059]],.175,0xaaa49b,3);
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
  strip([[819.5,-56],[819.5,1350]],51.5,.176,0xc2bbb1,3);
  strip([[819.5,549],[966,401.8],[1120,246.9],[1227,139.2],[1398,-32]],48,.173,0xbfb8ac,3);
  strip([[1052,-33],[1168,83.5],[1227,139.2],[1305,217.8],[1360,273]],42,.175,0xbcb6ab,3);
  area([[798,549],[842,503],[842,597],[819,568]],.1795,0xbeb7ab,3);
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
    for(const x of [796.6,842.4])strip([[x,a],[x,b]],.75,.193,0xd1c7ac,9);
    strip([[819.5,a],[819.5,b]],.87,.192,0xe5c089,9);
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

  // The first two roofs are hipped and gabled respectively. Further
  // south, the large square equipment decks have flat roof membranes.
  // Profile offsets and equipment layouts use plan pixels in local axes.
  function hangar(x,y,width,depth,h,angle=0,style=0,profile={}){
    land.reserve(...xy(x,y),u*width+2.5,u*depth+2.5,angle*rad);
    const {box,p,pad}=atelier(...xy(x,y),angle*rad);
    const {ridge=0,hip=0,vents=[],plant=[],join='',partial={}}=profile;
    const a=width*u/2,b=depth*u/2,run=hip*u,peak=ridge*u,office=style===1;
    const rise=profile.rise??Math.min(1.28,a*.094);
    const top=h+.18,paint=[0xddd3bf,0xbcb6a9,0xd9c7b3,0xb3a490][style];
    const wall=office?0xc4b7a3:style===3?0xab947c:0xc4b8a8;
    const cap=0xe3d7c1;
    withFinish(15,()=>box(0,0,2*a,2*b,.18,h,wall,paint));
    withFinish(9,()=>{
      for(const k of [-1,1]){
        const side=k===1?'e':'w',end=k===1?'s':'n';
        const edge=p(k*(a+.23),-b-.24,top),far=p(k*(a+.23),b+.24,top);
        if(office){
          const d=join.includes(side)?(partial[side]||0)*u:2*b;
          if(d)box(k*(a-.18),b-d/2,.36,d,top,.31,cap);
          const w=join.includes(end)?(partial[end]||0)*u:2*a;
          if(w)box(w/2-a,k*(b-.18),w-.72,.36,top,.31,cap);
        }else{
          const crown=v=>p(peak,v*(b+.24-run),top+rise);
          if(run) tri(p(-a-.23,k*(b+.24),top),p(a+.23,k*(b+.24),top),crown(k),paint);
          else tri(p(-a,k*b,top),p(a,k*b,top),p(peak,k*b,top+rise),paint);
          quad(crown(-1),edge,far,crown(1),paint);
          box(k*(a+.11),0,.28,2*b+.48,top-.16,.17,0x9d9281,cap);
          box(0,k*(b+.11),2*a,.26,top-.16,.17,0xb6a998,cap);
        }

        // Raised steel jambs cast into the hangar bays. Where two wings
        // share a wall the glass and door trim stop at the junction.
        if(!join.includes(side)){
          const count=Math.max(2,Math.round(depth/(office?6:16)));
          const high=office?h*.68:h*.79, low=office?h*.26:.23;
          const edgePoint=(v,z)=>p(k*(a+.026),v,z);
          for(let i=0;i<count;i++){
            const v=2*b*(i/count-.5)+.39,w=2*b*((i+1)/count-.5)-.39;
            withFinish(office?13:9,()=>quad(edgePoint(v,low),edgePoint(w,low),
              edgePoint(w,high),edgePoint(v,high),office?0x536675:i%4?0xb3a99a:0x8c887f));
            if(!office){
              withFinish(13,()=>quad(edgePoint(v,high+.12),edgePoint(w,high+.12),
                edgePoint(w,high+.48),edgePoint(v,high+.48),0x51616a));
              box(k*(a+.103),v-.21,.24,.34,.18,high+.36,0xa69785,cap);
              for(let n=1;n<5;n++){
                const z=low+(high-low)*n/5;
                const q=(u,h)=>p(k*(a+.042),u,h);
                quad(q(v,z),q(w,z),q(w,z+.034),q(v,z+.034),0x686a68);
              }
            }
          }
          if(!office)box(k*(a+.14),b-.18,.29,.36,.18,high+.36,0xa69785,cap);
          box(k*(a+.14),0,.32,2*b,high+(office?.06:.48),.14,0x9d9281,cap);
        }
        const visible=join.includes(end)?partial[end]:width;
        if(visible){
          const n=office?Math.max(2,Math.round(visible/7)):3;
          const span=visible*u,mid=Math.floor(n/2);
          for(let j=0;j<n;j++){
            const left=j*span/n-a+.35,right=left+span/n-.7;
            const q=(s,z)=>p(s,k*(b+.026),z);
            const sill=office&&j===mid?.23:h*.34;
            withFinish(13,()=>quad(q(left,sill),q(right,sill),q(right,h*.69),q(left,h*.69),0x4d636a));
          }
          if(office)box((mid+.5)*span/n-a,k*(b+.48),3.9,1.11,h*.72,.18,0x928577,cap);
        }
      }
      if(!office){
        box(peak,0,.34,2*(b-run)+.48,top+rise-.028,.086,0xc0b8ae,cap);
        for(const [i,j,w=2.7,d=3.35,r=.63] of vents){
          const x=i*u,y=j*u;
          const z=top+rise*(1-Math.abs(x-peak)/(a+.23-Math.sign(x-peak)*peak));
          box(x,y,w*u,d*u,z-.31,r+.31,0x807a6c,0xb4afa6);
          pad(x,y,w*u*.68,d*u*.67,z+r+.014,0x575854);
        }
      }
      for(const [i,j,m,n,g=5.3,t=5.5] of plant){
        const x=i*u,y=j*u;
        box(x,y,m*g*u,n*t*u,top,.21,0x92897b,0x736e68);
        for(let l=0;l<m;l++)for(let o=0;o<n;o++){
          const X=x+(l-(m-1)/2)*g*u, Y=y+(o-(n-1)/2)*t*u;
          const height=.47+.12*((l+o)%3);
          box(X,Y,(g-.82)*u,(t-.87)*u,top+.21,height,0x77736b,0xb9b4a7);
          pad(X,Y,g*u*.6,t*u*.37,top+height+.222,0x5e6060);
        }
      }
    });
  }
  for(const building of [
    [66.5,107,33,162,6,0,0,{hip:11,vents:[[3,-22],[2,49]]}],
    [168,135.5,31,179,5.6,0,0,{ridge:-2.3,vents:[[-3,-52],[0,-4],[-3,43],[-1,65]]}],
    [244.5,86,31,69,5,0,2,{ridge:-2,vents:[[0,-25],[4,9,4.1,4.6],[-1,31]]}],
    [312,85,62,70,5.1,0,1,{plant:[
      [-20,-23,3,1,4.7,7],[-20,-10,3,2,4.7,5.1],[1.4,-14,1,5,5.1,5.2],
      [10.5,-14,1,5,5.3,5.2],[20,-23,2,1],[21,-6,3,2],[-10,11,3,1,5.5,6.6],
      [-9,26,5,1,5.3,6.7],[19,17,4,5,4.9,5.8]
    ]}],
    [311,174,74,83,5.4,0,1,{plant:[
      [-22,0,3,11,4.9,5.7],[16,-31,5,2,5.2,5.3],[24,-12,2,2,4.6,5.9],
      [14,19,6,6,5.1,5.4]
    ]}],
    [300,6,89,26,4.4,0,1,{plant:[[26,4,5,1,5.8,6]]}],
    [332,387,45,65,5.1,0,0,{ridge:-2,vents:[
      [-2,-17],[-4,8],[-7,15,6,7,.96],[4,11],[16,22,5,7,.97]
    ]}],
    [281,381,27,17,3.5,0,2],[242,510,26,51,4,0,0,{vents:[[-1,-16],[2,3],[-2,14]]}],
    [278,509,27,51,4.4,0,2,{vents:[[1,-17],[.4,7],[1,16]]}],[278,471,27,17,3.1],
    [340,483,37,65,5.8,0,2,{ridge:-2.1,vents:[[2,-19],[1,19],[10,25]]}],
    [241,608,25,47,4.1,0,2,{vents:[[0,-13],[2,-1],[.4,10]]}],
    [328,606,65,70,6.2,0,2,{ridge:-1.4,rise:.69,vents:[
      [-24,-16],[10,-19],[1,-9],[-1,2,6.3,7.5,1.25],[25,3],[-2,23,4.4,6]
    ]}],
    [262,682,63,47,5.9,0,2,{ridge:-1.5,vents:[[-24,-6],[-2,1,2.4,6.4],[-1,15]]}],
    [243,752,27,49,4.9,0,3,{vents:[[1,-19,4.9,5.3],[1,9,4.6,5.3,.9]]}],
    // The long western return continues to the service lane, with
    // rooftop plant over the join and an open court to the southeast.
    [299,779,39,92,6.1,0,1,{join:'e',partial:{e:25},plant:[
      [0,-36,1,1],[13,-36,1,2],[1,-22,1,1],[13,-26,1,1],
      [13,-8,2,2],[4,9,1,1],[13,9,2,2],[6,36,1,1]
    ]}],
    [336.75,766.5,36.5,67,6.1,0,1,{join:'w'}],
    [381,713,26,41,4.1,0,2,{vents:[[-4,4]]}],
    [401,850,37,31,3.5,0,1,{plant:[[9,6,3,1,4.6,4.2],[14,-11,1,1,4,4]]}],
    [246,958,32,51,4.4,0,0,{ridge:-3.9,vents:[[-5,-19],[-6,-5],[-6,10]]}]
  ])hangar(...building);
  // Stacked equipment on outside yards.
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
      disk(cx,cy,2.92,2.92,.662,4.1,0xbab9af,0,0xd9d4c9,20);
      disk(cx,cy,.42,.42,4.762,.37,0x686961,0,0x888d88,8);
    });
  }

  // Drainage swale by the service hangars and across the southern field.
  // The culvert meets the west edge of the strip. Match the channel
  // continuing east on the other side and keep both banks off the paving.
  const branch=rounded([[292,948],[361,1027],[553,1065],[626,1257],[746,1249],[793.75,1249]],32);
  const canal=rounded([[298,1366],[398,1269],[610,1269],[652,1255.2]],25);
  for(const path of [branch,canal]){
    strip(path,29,.18,0x5c663d,2);
    strip(path,13,.195,0x475857,5);
    // The two dry berms dip below the wet channel at their confluence.
    for(const k of [-1,1])strip(offset(path,k*10),1.23,.186,0x867c54,2);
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
  // Rows of roofs in the south-west share one angle. Assemble the stepped
  // outlines in this frame so that the joining walls land on the same line.
  const southwest=(x,y,i,j)=>{
    const a=-37*rad;
    return [x+i*Math.cos(a)-j*Math.sin(a),y+i*Math.sin(a)+j*Math.cos(a)];
  };
  function wing(x,y,i,j,w,d,h,plant=[],join='',partial={}){
    const [X,Y]=southwest(x,y,i,j);
    hangar(X,Y,w,d,h,-37,1,{plant,join,partial});
  }
  for(const [x,y,w,d] of [[17,944,85,82],[84,1087,125,65],[193,1305,162,116],
    [202,1246,101,94],[99,1370,41,52],[256,1366,190,65],[320,1417,182,68]])
  {
    land.reserve(...xy(x,y),w*u,d*u,-37*rad);
    pad(x,y,w,d,.193,0xa7a090,-37,3);
  }
  wing(18,950,13,-3,25,70,5.4,[[-8,-8,1,3],[5,15,1,1]]);
  wing(18,950,-36,-3,32,70,5.4);
  wing(50,1096,-2,-1,31,22,4.6,[[4,0,2,1]]);
  wing(50,1096,-2,33,32,22,4.6,[[0,0,2,1,6.7,6]]);
  wing(101,1058,1,-1,38,22,5.1,[[1,0,3,1,6.3,6.9]]);
  wing(101,1058,4,29,40,22,5.1,[[-2,0,3,1,6.4,8.4]]);
  wing(190,1232,1,0,85,41,5.5,[[-26,0,2,4],[-12,-5,2,2],[6,14,2,1]]);
  wing(236,1251,-1,-1,60,23,5.2,[[0,0,9,2,5.4,5.7]]);
  wing(236,1251,13,16,32,11,3.6,[],'n');
  // Taller west return and short east return enclose an open forecourt.
  wing(168,1317,10.5,-7,77,24,5.6,[[-29,-1,1,1],[-20,1,1,1],[-10,-2,1,1],
    [3,0,2,2],[16,1,1,1],[28,1,1,1]],'ws',{s:50});
  wing(168,1317,-39,0,22,38,6.8,[[0,0,2,5]],'e',{e:38});
  wing(168,1317,35.5,11.5,27,13,5.6,[[5,0,1,1]],'n');
  wing(96,1372,-2,-8,29,21,4.2,[[-3,-4,3,1,7.3,5]]);
  wing(96,1372,-5,15,32,17,4.2,[[0,0,4,1,6.2,6.9]]);
  wing(181,1409,-6,-4,35,35,5.8,[[0,0,3,4,7.5,6.7]]);
  wing(181,1409,30,-11,17,23,4.3,[[0,0,2,3]]);
  wing(255,1350,1,-4,39,20,4.9,[[0,0,6,2]]);
  wing(255,1350,6,8,29,4,3.4,[],'n');
  wing(294,1302,2,-5,40,19,4.9,[[0,0,5,2]]);
  wing(294,1302,10,7.25,24,5.5,3.4,[],'n');
  wing(307,1409,-1,-2,62,34,5.7,[[-8,0,5,1,6,6],[11,0,2,3,7,7]]);
  wing(360,1366,-1,-1,41,33,5.9,[[0,-7,6,2],[-3,8,5,1]]);
  // Keep the industrial cut-throughs and the open hardstand free.
  land.reserve(...xy(171,251),81*u,22*u);
  land.reserve(...xy(188,760),62*u,45*u);
  land.reserve(...xy(169,945),42*u,41*u);
  for(const path of [[[-12,260],[117,262],[209,263]],[[226,218],[254,226],[269,282]],
    [[173,769],[140,814],[19,796]],[[-15,933],[88,1053]],[[1,1052],[63,1000]],
    [[112,921],[172,952]],[[134,1167],[236,1096]],[[224,1397],[328,1321]]])avenue(path,10,1.04,12);
  for(const [x,y,w,d,count] of [[92,301,108,44,42],[49,511,65,152,87],[164,395,39,38,15],
    [122,817,66,47,23],[24,1259,72,85,46],[146,274,45,21,14],[205,1174,32,22,9]]){
    for(let i=0;i<count;i++){
      const a=i*2.39996, r=Math.sqrt((i+.5)/count);
      tree(...xy(x+Math.cos(a)*r*w,y+Math.sin(a)*r*d),.64+rnd()*.99);
    }
  }
  hedge([[159,446],[162,466],[161,531]],5.4,1.3);
  // Space the reeds along the upper bank rather than clustering them at
  // vertices. Keep the footbridges and the culvert opening clear.
  const reeds=offset(branch,-11.6);
  for(let i=0;i<57;i++){
    const j=Math.floor(rnd()*(reeds.length-1)),t=rnd(),a=reeds[j],b=reeds[j+1];
    shrub(...xy(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),.181,1.8+rnd(),.4+rnd(),1);
  }
}
