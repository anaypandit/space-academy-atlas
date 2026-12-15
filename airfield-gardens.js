// The ring and the three gardens follow the plan on page 6 of the Texas proposal.
// Plan control points use the 2554 × 1436 artwork. Widths, heights and all
// geometry passed to the renderer use local metres. Planting and fixtures are estimates.
export function gardens(api) {
  const {T, tri, quad, connect, disk, arc, tree, shrub, rnd, lampPool,
         atelier, withFinish, marks} = api;
  const tau = Math.PI * 2, {cos, sin, hypot} = Math;
  const xy = ([u,v]) => [(u-1237)*.58,(v-779)*.58];
  const zAt = (point,z) => [point[0],point[1],z];
  const stone = 0xc4ab88, walkColor = 0xe3cea5, bronze = 0x483e38;
  const frame = 0x324542, timber = 0x99613f, dune = 0xbca079;
  const fixtures=[];
  // Seed planting separately so another pass adding trees to the apron won't
  // move a courtyard shrub into a sightline or replace the trees at a gate.
  let seed = 16371;
  const random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;

  function smooth(controls, closed=false, density=5) {
    const spline = new T.CatmullRomCurve3(controls.map(p=>new T.Vector3(...xy(p),0)),closed);
    const points = spline.getPoints((controls.length - (closed ? 0 : 1))*density);
    if (closed) points.pop();
    return points.map(p=>[p.x,p.y]);
  }
  function fill(points,z,color,finish) {
    const face = T.ShapeUtils.triangulateShape(points.map(p=>new T.Vector2(...p)),[]);
    const vertices = points.map(p=>zAt(p,z));
    withFinish(finish,()=>{
      for (const [a,b,c] of face) tri(vertices[a],vertices[b],vertices[c],color);
    });
  }
  function normal(points,i) {
    const [x1,y1]=points[Math.max(0,i-1)], [x2,y2]=points[Math.min(points.length-1,i+1)];
    const d=hypot(y2-y1,x2-x1)||1;
    return [(y1-y2)/d,(x2-x1)/d];
  }
  // Sweep a cross section over a smooth path. Closed loops reuse the first
  // cross section, which keeps the inner and outer seams together.
  function sweep(points,profile,colors,closed=false) {
    const line=closed ? [points.at(-1),...points,points[0]] : points;
    const rows=points.map(([x,y],i)=>{
      const [u,v]=normal(line,i+(closed?1:0));
      return profile(x,y,i).map(([d,z])=>[x+u*d,y+v*d,z]);
    });
    if (closed) rows.push(rows[0]);
    for (let i=1;i<rows.length;i++) {
      const a=rows[i-1], b=rows[i];
      for (let j=0;j<colors.length;j++) {
        quad(a[j],b[j],b[j+1],a[j+1],colors[j]);
      }
    }
  }
  function nearest(x,y,points) {
    let d=Infinity;
    for(let i=1;i<points.length;i++) {
      const [a,b]=points[i-1], [c,e]=points[i], u=c-a, v=e-b;
      const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
      const dx=a+u*t-x, dy=b+v*t-y;
      d=Math.min(d,dx*dx+dy*dy);
    }
    return Math.sqrt(d);
  }
  function inside(x,y,points) {
    let yes=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++) {
      const [a,b]=points[j], [c,d]=points[i];
      if ((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) yes=!yes;
    }
    return yes;
  }
  function hedge(controls,width,height,closed=false) {
    const line=smooth(controls,closed);
    withFinish(2,()=>sweep(line,()=>{
      const w=width*(.44+.13*random()), h=height*(.94+.13*random());
      return [[-w,.217],[-w*1.03,.2+h*.82],[-w*.64,.2+h],
        [w*.69,.2+h],[w*1.02,.2+h*.8],[w,.217]];
    },[0x52652b,0x678339,0x7b963e,0x648437,0x546e2c],closed));
  }
  function seat(center,a,z=.273) {
    const [x,y]=xy(center);
    const lab=atelier(x,y,a);
    lab.box(0,.13,3.26,1.52,.193,z-.193,stone);
    withFinish(9,()=>lab.seat(0,0,z+.01,2.4));
    marks.push([x,y,1.77,.6,.51,a]);
    for (const u of [-1,0,1]) fixtures.push([...lab.xy(u,.08),.85]);
  }
  function lantern([x,y],z=.26) {
    const p=atelier(x,y);
    withFinish(7,()=>{
      p.box(0,0,.18,.18,z,.60,bronze);
      p.box(0,0,.22,.22,z+.78,.055,bronze);
      p.box(0,0,.31,.31,z,.08,bronze);
    });
    p.box(0,0,.153,.153,z+.60,.18,0xffc060);
    lampPool(x,y,2.45,.58);
    fixtures.push([x,y,.22]);
  }

  // Curved footways share a surface height and finish. Keep paths clear of
  // the planting, and turn down the last bit of pavement at each crossing.
  function plot(contour, ground, color, crossings=[], facade=[]) {
    const border=[...contour,contour[0]], gates=crossings.map(xy);
    const glass=facade.map(xy);
    const paths=[], reserved=[], pathZ=ground+.041;
    fill(contour,ground,color,2);
    withFinish(15,()=>connect(contour.map(p=>zAt(p,.135)),contour.map(p=>zAt(p,ground)),stone));
    if (gates.length) {
      withFinish(15,()=>sweep(contour,(x,y)=>{
        const h=gates.some(([a,b])=>hypot(a-x,b-y)<2.7)?ground-.009:ground+.036;
        return [[-.23,.14],[-.23,h],[.23,h],[.23,.14]];
      },[dune,stone,dune],true));
    }
    function path(controls,width=2,loop=false) {
      const points=smooth(controls,loop);
      paths.push({points:loop?[...points,points[0]]:points,width});
      const h=width*.5;
      withFinish(3,()=>sweep(points,()=>[[-h,ground-.003],[-h,pathZ],[h,pathZ],[h,ground-.003]],
        [stone,walkColor,stone],loop));
    }
    function crossing(index,a) {
      const [x,y]=gates[index], lab=atelier(x,y,a);
      const p=(u,v,z)=>lab.p(u,v,z);
      const half=1.37;
      withFinish(3,()=>{
        quad(p(-half,-1.2,pathZ),p(half,-1.2,pathZ),p(half,.24,pathZ),p(-half,.24,pathZ),walkColor);
        quad(p(-half,.24,pathZ),p(half,.24,pathZ),p(half,1.31,.18),p(-half,1.31,.18),walkColor);
      });
      for (const side of [-1,1]) lantern(lab.xy(side*1.63,-.7));
    }
    function reserve(x,y,w,d,a) {
      const lab=atelier(...xy([x,y]),a);
      reserved.push([lab.xy(-w,-d),lab.xy(w,-d),lab.xy(w,d),lab.xy(-w,d)]);
    }
    function plant(count,plotSeed,avoid=()=>false) {
      // Each planting plan starts with its own seed so details in a
      // neighbouring court cannot move the trees or change the flower beds.
      seed=plotSeed;
      const xs=contour.map(p=>p[0]), ys=contour.map(p=>p[1]);
      const left=Math.min(...xs), span=Math.max(...xs)-left, top=Math.min(...ys), depth=Math.max(...ys)-top;
      const used=[];
      // Low clumps of salvia, switchgrass and broadleaf shrubs. Favor the borders
      // for small trees and maintain unbroken patches of lawn in the interior.
      let placed=0;
      for (let i=0;placed<count && i<count*13;i++) {
        const x=left+span*random(), y=top+depth*random();
        if (!inside(x,y,contour) || avoid(x/.58+1237,y/.58+779)) continue;
        const dist=nearest(x,y,border);
        const clearance=nearest(x,y,glass);
        const large=dist>1.6 && dist<5.8 && random()<.65 && clearance>4.5;
        const radius=large ? 1.53 : .38+random()*.51;
        if (clearance<1.65*radius+.32) continue;
        if (dist<radius*.81 || paths.some(p=>nearest(x,y,p.points)<p.width*.5+radius*.82)) continue;
        if (reserved.some(r=>inside(x,y,r))) continue;
        if (fixtures.some(([u,v,r])=>(x-u)**2+(y-v)**2<(r+radius)**2)) continue;
        if (used.some(([u,v,r])=>(x-u)**2+(y-v)**2<(.8*(r+radius))**2)) continue;
        used.push([x,y,radius]); placed++;
        if (large) tree(x,y,.45+random()*.24);
        else {
          const id=random(), type=id<.20?2:id<.41?0:id<.49?1:3;
          shrub(x,y,ground+.006,2.64*radius,radius*(1.12+.65*random()),type);
        }
      }
    }
    return {path, crossing, reserve, plant};
  }

  // Circular courtyard. The open promenade is flush with the terminal
  // threshold. Three winding paths branch from it around the lawn and ponds.
  const ring=Array.from({length:96},(_,i)=>[28.34*cos(i*tau/96),28.34*sin(i*tau/96)]);
  const inner=plot(ring,.203,0x739045);
  withFinish(3,()=>sweep(ring,()=>[[-3.07,.152],[-3.07,.237],[.03,.237],[.03,.152]],
    [stone,walkColor,stone],true));
  withFinish(7,()=>arc(0,0,30.83,.117,.251,0,0x9a7854));
  withFinish(15,()=>arc(0,0,28.35,.27,.247,0,stone));
  const green=[[1191,779],[1194,767],[1206,760],[1219,762],[1226,770],[1227,784],
    [1220,795],[1208,802],[1196,797]];
  inner.path(green,1.86,true);
  withFinish(2,()=>disk(...xy([1208,780]),8.53,9.55,.21,0,0x98b950,-.12));
  inner.path([[1204,743],[1214,751],[1226,757],[1233,756],[1240,747],[1237,731]],2.15);
  inner.path([[1240,747],[1245,757],[1254,760],[1261,757],[1268,741]],1.86);
  inner.path([[1221,763],[1229,758],[1247,762],[1253,778],[1257,790],
              [1266,807],[1279,805]],2);
  inner.path([[1222,792],[1232,792],[1245,795],[1256,791],[1265,782],[1273,773],[1287,782]],2);
  inner.path([[1249,796],[1243,805],[1246,817],[1258,824]],2.27);
  inner.path([[1209,801],[1216,812],[1210,821]],2.2);
  inner.path([[1188,787],[1193,789],[1196,795]],2.1);
  hedge([[1195,765],[1205,758],[1219,758]],.75,.54);
  hedge([[1257,764],[1266,758],[1270,753]],.81,.71);
  hedge([[1224,799],[1236,799],[1240,806],[1236,817]],.85,.64);
  hedge([[1250,815],[1251,801],[1257,798],[1264,811]],.75,.68);
  const pond=[[1234,768],[1242,766],[1249,777],[1248,789],[1240,788],[1235,780]];
  const pool=[[1267,787],[1272,781],[1278,786],[1277,796],[1272,801],[1267,798]];
  for (const controls of [pond,pool]) {
    const line=smooth(controls,true);
    fill(line,.232,0x4a9196,5);
    withFinish(15,()=>sweep(line,()=>[[-.31,.205],[-.31,.34],[.31,.34],[.31,.205]],
      [0x8c826e,0xd6c5a4,0x97886e],true));
  }
  // A small timber overlook at the larger pool.
  const deck=atelier(...xy([1231,779]),-.18);
  withFinish(19,()=>{
    for (let i=-8;i<=8;i++) deck.box(0,i*.28,4.21,.268,.224,.059,timber);
  });
  for (const side of [-1,1]) {
    deck.box(1.77,side*2.17,.22,.22,.218,.51,bronze);
    deck.box(1.77,side*2.17,.24,.24,.728,.08,0xf7d185);
  }
  seat([1229,796],Math.PI+.07);
  seat([1262,768],.77);
  seat([1226,751],-0.05);
  seat([1196,778],-1.49,.249);
  for (let j=0;j<14;j++) {
    const a=tau*(j+.53)/14;
    lantern([27.63*cos(a),27.63*sin(a)],.207);
  }
  for (const p of [[1226,765],[1239,761],[1256,776],[1236,796],[1221,791],[1264,782],
                   [1241,812],[1211,754],[1215,804],[1255,754],[1241,744]]) lantern(xy(p),.215);
  inner.plant(241,3962003772,(x,y)=>((x-1208)/17)**2+((y-780)/19)**2<1 ||
    ((x-1241)/10.5)**2+((y-778)/14.5)**2<1 || ((x-1272)/8.5)**2+((y-791)/12)**2<1 ||
    (Math.abs(x-1231)<5.5 && Math.abs(y-779)<5.2));

  // Boulders, flowering grasses and lily pads at the shallow ends of the pools.
  const shore=atelier(0,0);
  for (const [u,v,angle] of [[1235,766,-1.65],[1243,765,-1.3],[1249,787,.2],
                           [1240,790,1.78],[1266,794,2.98],[1273,801,1.4]]) {
    const bed=atelier(...xy([u,v]),angle);
    for(let i=-2;i<=2;i++) {
      const k=cos(17*i+u), r=.26+.074*k;
      const [x,y]=bed.xy(.12*k,.42*i);
      shore.stone(x,y,.203,r);
      shrub(...bed.xy(.27+.1*k,.45*i),.206,.66+.2*k,.42+r,i%3?0:2);
    }
  }
  for (const [u,v] of [[1238,769],[1246,785],[1272,796]]) {
    const [x,y]=xy([u,v]);
    withFinish(9,()=>{
      for (let i=0;i<12;i++) {
        const a=i*2.39996,r=.245*Math.sqrt(i),size=.14+.054*sin(17*i);
        const dx=x+cos(a)*r,dy=y+sin(a)*r;
        disk(dx,dy,size,size*.84,.245,0,i%3?0x617e42:0x7c9955,a,undefined,8);
        if (i%5===0) {
          for (let j=0;j<5;j++) {
            const b=j*tau/5;
            disk(dx+.037*cos(b),dy+.037*sin(b),.055,.029,.253,0,0xffdcc9,b,undefined,6);
          }
          disk(dx,dy,.028,.028,.255,.016,0xe8b04c,0,undefined,7);
        }
      }
    });
  }

  // Pavilion garden opposite the eastern entry road.
  const northeast=smooth([[1316,742],[1324,729],[1361,683],[1386,662],[1407,656],
    [1431,662],[1447,681],[1451,702],[1444,732],[1426,753],[1404,765],
    [1373,769],[1368,763],[1331,759],[1317,754]],true);
  const upper=plot(northeast,.238,0x8fa24b,[[1361,683],[1373,769]],
    [[1368,687],[1322,729],[1315,748],[1327,760],[1374,763]]);
  upper.path([[1361,683],[1378,699],[1388,715],[1395,730],[1409,747]],2.68);
  upper.path([[1373,769],[1374,751],[1385,735],[1394,730],[1415,719],[1427,714]],2.5);
  upper.path([[1363,686],[1386,676],[1406,677],[1419,690],[1427,716],[1413,742],
    [1394,752],[1378,753],[1361,749],[1342,749],[1324,745],[1327,739]],1.92);
  upper.path([[1365,712],[1362,718],[1367,733],[1353,740],[1326,739]],2.14);
  upper.path([[1415,719],[1401,694],[1382,699],[1364,708],[1367,723],[1379,742]],2.2);
  upper.crossing(0,2.4);
  upper.crossing(1,.12);
  hedge([[1374,675],[1391,665],[1415,666],[1432,683],[1439,711],[1429,740],
         [1406,755],[1381,761]],1.12,1.04);
  hedge([[1329,735],[1340,723],[1353,723],[1357,732]],.75,.65);
  const hall=atelier(...xy([1391,715]),-.45);
  upper.reserve(1391,715,11.13,10.15,-.45);
  // Plate 7 shows a solid, square-edged garden pavilion. The doorway
  // faces the short path to the terminal. Glazing faces the outer garden.
  withFinish(15,()=>{
    hall.box(0,0,19.6,17.9,.17,.18,stone);
    hall.box(0,0,18.8,16.75,.35,4.75,0xd2c4ab);
    hall.box(0,0,19.15,17.14,5.1,.23,0xd4c7ab,0xe8dfce);
  });
  withFinish(7,()=>{
    hall.box(-9.47,-3.88,.15,2.18,.35,2.86,bronze);
    hall.box(-9.57,-3.88,.085,1.89,.35,2.68,0x665b52);
    hall.box(-9.84,-3.88,.84,2.56,3.24,.11,0x96846e);
    hall.box(-9.64,-4.44,.097,.07,1.34,.35,stone);
    hall.box(-9.71,-3.88,.61,2.53,.24,.12,stone);
  });
  for (const side of [-1,1]) {
    withFinish(7,()=>{
      hall.box(0,8.5*side,19.22,.11,5.33,.14,stone);
      hall.box(9.53*side,0,.11,17.04,5.33,.14,stone);
      for(let j=-2;j<=2;j++)hall.box(j*3.57,side*8.391,.04,.042,.4,4.65,0x9a8e7c);
    });
    lampPool(...hall.xy(0,side*8.36),4,.6);
  }
  withFinish(14,()=>hall.box(0,8.416,14.2,.07,.61,3.37,0x6c9aab));
  for(let n=-4;n<=4;n++)hall.box(n*1.79,8.48,.112,.14,.61,3.49,bronze);
  hall.box(0,8.67,14.62,.64,4.07,.13,timber);
  hall.box(0,8.91,14.27,.09,4,.07,0xf7d185);
  seat([1401,746],-.4);
  seat([1420,732],-1.24);
  for(const p of [[1383,673],[1407,681],[1420,704],[1425,726],[1411,748],
                  [1384,748],[1361,746],[1331,744]]) lantern(xy(p));
  upper.plant(235,2580517933,(x,y)=>(x<1363&&y<736)||(y<692 && y>672 && x<1402));

  // Each of the three blue hard courts has separate doubles alleys, service
  // lines, a tapered white headband, open gate and metal perimeter fence.
  function court(center,a,paint,gateSide) {
    const m=atelier(...xy(center),a);
    const base=.329, chalk=0xf5f5e3;
    const w=13.6, d=7.625;
    withFinish(9,()=>{
      withFinish(4,()=>{
        m.box(0,0,w*2,d*2,.24,.062,0x40915c);
        m.box(0,0,25.9,13.36,.302,.027,paint);
      });
      for (const k of [-1,1]) {
        m.pad(k*11.88,0,.097,11.02,base+.016,chalk);
        m.pad(k*6.4,0,.078,8.27,base+.016,chalk);
        m.pad(k*11.69,0,.4,.078,base+.016,chalk);
        m.pad(0,k*5.49,23.8,.087,base+.016,chalk);
        m.pad(0,k*4.115,23.8,.077,base+.016,chalk);
        m.box(0,k*6.3,.119,.119,base,1.14,frame);
      }
      m.pad(0,0,12.82,.082,base+.016,chalk);
      for(const k of [-1,1]) {
        const line=(u,v,l,h,col)=>quad(m.p(0,0,u),m.p(0,k*6.3,v),m.p(0,k*6.3,h),m.p(0,0,l),col);
        line(1.183,1.338,1.265,1.42,0xf8f3dc);
        for(let i=0;i<9;i++) line(.397+i*.086,.398+i*.106,.424+i*.086,.425+i*.106,0x282c33);
        for(let i=1;i<43;i++) m.box(0,k*i*.145,.025,.022,base,.87+i*.0034,0x2c363e);
      }
      function fence(u,v,length,rot) {
        const run=atelier(...m.xy(u,v),a+rot), height=2.53;
        const bays=Math.ceil(length/3.56);
        // The sidelines own the four corner posts shared with the ends.
        const inset=rot?1:0;
        for (let j=inset;j<=bays-inset;j++) run.box(length*j/bays,0,.091,.091,.296,height,frame);
        for(const h of [.398,.99,2.804]) run.box(length/2,0,length,.053,.057+h,.054,frame);
        // Thin wire strips make the fence legible without a tinted solid wall.
        for (let i=.204;i<length;i+=.224) {
          quad(run.p(i,0,.353),run.p(i+.021,0,.353),run.p(i+.021,0,2.88),run.p(i,0,2.88),frame);
        }
        for(let j=.552;j<2.8;j+=.252) {
          quad(run.p(0,0,j),run.p(length,0,j),run.p(length,0,j+.017),run.p(0,0,j+.017),frame);
        }
      }
      fence(-w,-d,2*d,Math.PI/2); fence(w,-d,2*d,Math.PI/2);
      fence(-w,-d*gateSide,2*w,0);
      fence(-w,d*gateSide,w+.99,0); fence(2.75,d*gateSide,w-2.75,0);
    });
    for(const k of [-1,1]) lampPool(...m.xy(-w,k*d),3,.22);
  }
  const southeast=smooth([[1303,841],[1308,829],[1324,820],[1373,809],[1398,814],
    [1419,829],[1437,854],[1446,888],[1440,917],[1422,941],[1398,952],[1365,949],
    [1336,928],[1316,896],[1318,888],[1306,860]],true);
  const sport=plot(southeast,.238,0x96a745,[[1336,928],[1373,809],[1316,896]],
    [[1371,815],[1327,813],[1305,826],[1303,852],[1320,894]]);
  sport.path([[1311,846],[1325,832],[1347,824],[1361,820],[1385,823],[1406,832],
    [1421,853],[1428,883],[1421,911],[1400,931],[1379,936],[1353,926],
    [1331,914],[1320,889],[1314,862]],2.45,true);
  sport.path([[1323,835],[1335,842],[1348,854],[1367,864],[1384,865],[1398,865],
    [1410,861],[1421,852]],2.38);
  sport.path([[1367,864],[1359,875],[1360,886],[1364,901],[1359,911],[1341,919]],2.21);
  sport.path([[1364,901],[1373,915],[1383,924],[1399,931]],2.21);
  sport.path([[1336,928],[1340,922],[1343,919]],2.76);
  sport.path([[1373,809],[1374,816],[1378,822]],2.76);
  sport.path([[1316,896],[1319,895],[1322,894]],2.69);
  sport.crossing(0,.88);
  sport.crossing(1,Math.PI-.06);
  sport.crossing(2,1.37);
  const courts=[[[1376,844],.195,0x3987c7,1],[[1341,883],1.218,0x2475bb,-1],
                [[1393,894],-.832,0x347cbe,-1]];
  for (const [c,a,paint,gate] of courts) {
    sport.reserve(...c,14.02,8.13,a);
    court(c,a,paint,gate);
  }
  sport.path([[1376.6,864.8],[1376.7,862],[1376.7,856.7]],1.73);
  sport.path([[1353.8,881.4],[1355.9,881.9],[1359.5,881]],1.73);
  sport.path([[1385.5,883],[1382,879.6],[1375,875],[1372,866]],1.73);
  hedge([[1385,814],[1412,830],[1432,853],[1440,888],[1435,913],[1416,936],
         [1391,947],[1367,943],[1346,930]],1.18,1.19);
  hedge([[1331,837],[1344,833],[1343,843]],.64,.67);
  hedge([[1366,873],[1371,879],[1377,884],[1369,890],[1365,887]],.73,.67);
  hedge([[1360,925],[1368,919],[1383,929]],.71,.65);
  seat([1379,869],Math.PI+.08);
  seat([1418,875],-2.11);
  for (const p of [[1346,828],[1363,863],[1398,861],[1415,845],[1421,888],
                   [1417,920],[1392,936],[1365,928],[1323,907],[1311,850]]) lantern(xy(p));
  // Keep the original offset into the shared tree species sequence.
  for(let i=0;i<6;i++)rnd();
  sport.plant(277,4272622177);

  // South garden and its arc of shaded parking beyond. Continuous meanders
  // pass between rounded hedge islands and meet the two crosswalks.
  const south=smooth([[1195,897],[1218,867],[1232,858],[1248,868],[1267,905],
    [1277,943],[1271,965],[1254,987],[1235,997],[1220,1000],[1190,989],[1175,969],
    [1168,939],[1173,914],[1183,892]],true);
  const maze=plot(south,.238,0x789442,[[1220,1000],[1277,943],[1183,892]],
    [[1195,896],[1215,865],[1233,858],[1249,869],[1272,916]]);
  maze.path([[1191,907],[1190,917],[1188,941],[1194,961],[1213,978],[1236,982],
    [1258,967],[1267,948],[1261,920],[1250,893],[1240,871],[1236,869],[1230,872],
    [1226,878],[1230,881]],2.76);
  maze.path([[1190,929],[1203,930],[1215,945],[1222,961],[1233,963],[1240,951],
    [1242,934],[1253,929],[1262,930],[1277,943]],2.63);
  maze.path([[1217,945],[1229,934],[1246,928],[1244,923],[1232,916],[1215,917],
    [1205,924],[1202,921],[1206,909],[1220,900],[1238,905],[1242,902],[1237,895],
    [1226,891],[1224,888],[1230,881]],2.72);
  maze.path([[1183,892],[1189,901],[1191,913]],2.73);
  maze.path([[1220,1000],[1221,991],[1220,980]],2.76);
  maze.crossing(0,.07);
  maze.crossing(1,-Math.PI/2);
  maze.crossing(2,Math.PI-.51);
  hedge([[1189,909],[1182,927],[1182,953],[1193,971],[1211,987]],1.06,.83);
  hedge([[1230,991],[1253,979],[1267,960],[1271,948]],1.04,.96);
  hedge([[1196,923],[1199,905],[1212,897],[1213,881]],.91,.84);
  hedge([[1196,937],[1201,955],[1215,969],[1232,973],[1248,965],[1252,947],
         [1258,941]],.97,.87);
  hedge([[1224,945],[1235,937],[1232,955],[1226,956],[1224,945]],.75,.65);
  hedge([[1216,925],[1224,922],[1233,925],[1220,934],[1216,925]],.8,.68);
  hedge([[1215,909],[1229,910],[1244,914],[1252,909],[1248,893],[1239,889]],.85,.73);
  for (const p of [[1186,919],[1193,941],[1205,937],[1217,956],[1237,955],[1249,931],
                   [1262,945],[1252,968],[1237,986],[1210,980],[1195,968],[1238,919],
                   [1210,915],[1247,898],[1232,880]]) lantern(xy(p));
  seat([1185,948],-1.81);
  seat([1249,972],2.58);
  seat([1255,914],-.38);
  maze.plant(364,3495831501);
}
