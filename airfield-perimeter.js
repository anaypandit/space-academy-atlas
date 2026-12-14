// Continue the geometry from the terminal to the visible perimeter of the
// Houston plate. This is context, not an additional proposed academy site.
export function perimeter(api, land) {
  const {atelier,quad,tri,axis,disk,flat,arc,tree,withFinish,rnd}=api;
  const {unit:u,rad,xy,area,offset,ribbon,row,rounded,avenue,road,rotary,basin,
    warehouse,car,hedge}=land;
  const walk=0xc7bbaa,green=0x7e8b4b;
  const strip=(path,width,z,color,finish=4)=>ribbon(path,-width/2,width/2,z,color,finish);
  const ground=(x,y,w,d,a,z,c,finish=4)=>
    withFinish(finish,()=>flat(...xy(x,y),w*u,d*u,c,a*rad,z));
  const path=(points,width=5,z=.145)=>strip(rounded(points,12),width,z,walk,3);
  function bays(x,y,a,n,rate,width=3.7) {
    const s=atelier(...xy(x,y),a*rad);
    ground(x,y,width*n+1,9,a,.154,0x827e7b);
    for(let i=0;i<=n;i++){
      const dx=width*(i-.5*n)*u;
      withFinish(9,()=>s.pad(dx,0,.10,4,.198,0xd4cdb9));
      if(i<n && rnd()<rate)car(...s.xy(dx+width*.5*u,0),a*rad);
    }
  }
  function bank(path,d,height=1) {
    const center=offset(path,d);
    strip(center,4.2,.184,0x637139,2);
    hedge(center,3.8,height);
  }
  function trees(x,y,w,d,count,size=1.1){
    for(let i=0;i<count;i++){
      const a=i*2.39996,r=Math.sqrt((i+.5)/count);
      tree(...xy(x+w*r*Math.cos(a),y+d*r*Math.sin(a)),size*(.64+rnd()*.7));
    }
  }

  // The court beside the canal appears as lawn in the plan, but plate 7
  // shows two facing rows of offices and service parking between them.
  const courts=[[1717,491,45,72,47],[1790,558,45,69,43],[1769,410,45,80,34]];
  for(const [x,y,a,w,d] of courts)ground(x,y,w,d,a,.128,0x827979);
  for(const [x,y,count,r] of [[1708,499,16,.48],[1728,480,16,.64],
    [1779,570,15,.45],[1793,556,14,.43],[1767,425,14,.48]])bays(x,y,45,count,r);
  for(const p of [[[1687,373],[1765,450],[1838,522]],[[1656,401],[1718,491],[1790,558],[1849,624]],
     [[1647,465],[1658,477]],[[1621,539],[1647,514]],[[1663,409],[1830,577]],
     [[1740,296],[1812,365]],[[1794,346],[1826,316],[1851,316]]])path(p,7.3);
  for(const p of [[[1697,375],[1734,410]],[[1754,323],[1788,355]],
    [[1623,520],[1656,549]],[[1709,607],[1743,641]]])bank(p,0,1.12);
  // Three long rooflight strips on the workshop northwest of the small
  // roundabout, the orange utility bay and its short side annex.
  const roof=atelier(...xy(1997,373),45*rad);
  withFinish(9,()=>roof.box(0,0,60,43,6.66,1.18,0x97877f,0xd8cfbb));
  for (const k of [-1,0,1]){
    const v=k*12.4;
    withFinish(9,()=>roof.box(0,v,56,7.8,7.85,.17,0x847f79,0x586577));
    for(let j=0;j<14;j++){
      const x=(j-6.5)*3.92;
      withFinish(13,()=>roof.pad(x,v,3.75,7.35,8.035,0x60677c));
    }
  }
  warehouse(2025,318,57,22,45,4.6,0xce7450,false);
  ground(1998,351,119,125,45,.122,0x968c82);
  path([[1942,298],[1961,273],[2006,269],[2077,345]],7.7);
  bays(1938,382,45,10,.51);
  bays(2026,423,-45,10,.57);
  // Facing lots, courtyard clusters and the short paths between them.
  for(const [x,y,w,d,heading] of [[1973,591,82,26,45],[2136,520,66,29,45],
      [2195,579,100,24,45],[2110,641,54,35,45],[2265,549,63,30,45]]){
    ground(x,y,w,d,heading,.123,0xa69d8e);
  }
  path([[1924,594],[2004,678],[2030,704],[2113,703],[2165,641],[2249,552],[2260,528]],8.5);
  path([[2029,730],[2029,665],[2129,553],[2184,498],[2203,474],[2281,540]],8);
  path([[2009,705],[1995,691],[1938,690],[1938,627],[1962,603]],4.8);
  for (const [x,y,head,n,r] of [[1961,585,45,11,.45],[2133,516,45,12,.57],
    [2200,578,45,10,.49],[2202,472,45,13,.41],[2132,651,45,9,.44],
    [2257,549,45,8,.46],[2015,648,45,9,.35]])bays(x,y,head,n,r);
  for(const p of [[[1933,714],[2007,714]],[[2037,713],[2132,713],[2162,698]],
    [[1980,648],[2067,554]],[[2081,553],[2117,589]],[[2133,567],[2174,523]],
    [[2178,621],[2218,582]],[[2227,499],[2264,539]],[[2037,498],[2092,445]]]){
    avenue(p,10,.51,2);
    bank(p,0,1.04);
  }

  // The north-east branch, second campus entry and stepped series of
  // treatment ponds are clipped by the top and right edges of plate 6.
  area([[1917,146],[2116,-42],[2580,-42],[2605,141],[2214,692],[2135,757],
    [1917,724]],.104,green);
  area([[2264,595],[2604,115],[2676,162],[2676,704],[2516,668],[2329,752],[2199,759]],.104,0x76894c);
  const northLink=[[2152,333],[2423,59]];
  road(northLink,26,.137,(x,y)=>x<2176||x>2407);
  road([[2151,383],[2320,498]],25,.143,x=>x<2179||x>2301);
  road([[2453,19],[2509,-41]],24,.137,x=>x<2475);
  road([[2460,54],[2605,173]],24,.138,x=>x<2476);
  road([[2427,23],[2360,-42]],24,.135,x=>x>2410);
  rotary(2441,38,24);
  ground(2322,507,33,32,-55,.162,0xa59c90);
  for(const [x,y,a] of [[2170,309,-44],[2179,399,-56],[2293,482,-56],[2345,143,43],
    [2395,387,37],[2307,535,38],[2234,649,37],[2131,733,80]]){
    for(let i=-6;i<=6;i++){
      const q=axis(...xy(x,y),i*.94,0,a*rad);
      flat(q[0],q[1],.37,3.48,0xefe4ce,a*rad,.206);
    }
  }
  const cells=[
    [[2019,199],[2040,190],[2074,215],[2053,253],[2020,229]],
    [[2059,254],[2081,219],[2109,232],[2092,283],[2077,276]],
    [[2079,180],[2129,145],[2155,179],[2127,213],[2105,206]],
    [[2136,139],[2168,113],[2190,143],[2162,170]],
    [[2145,224],[2200,161],[2240,198],[2179,263]],
    [[2105,290],[2124,248],[2167,268],[2161,297],[2138,308]],
    [[2194,107],[2202,94],[2315,29],[2360,8],[2381,11],[2392,34],[2387,48],
     [2258,182],[2246,173]]
  ];
  for (const poly of cells)basin(poly);
  const island=atelier(...xy(2272,116),-.66);
  withFinish(2,()=>disk(...xy(2272,116),12.3,7.4,.12,.76,0x908275,-.73,green,24));
  withFinish(3,()=>island.pad(0,0,7,4,.897,0xc4b899));
  for (const [x,y] of [[2266,118],[2276,113],[2274,121],[2266,123],[2281,109]])tree(...xy(x,y),.49);
  for(const p of [[[1981,169],[2056,114],[2171,45],[2258,-9]],[[2006,222],[2080,310]],
    [[2171,292],[2240,223]],[[2268,194],[2399,64]],[[1982,249],[2060,326]]]){
    avenue(p,10,.56,2.6);bank(p,0,.96);
  }
  path([[1988,176],[2148,75],[2348,-28]],8);
  for(const p of [[[2000,223],[2067,305]],[[2176,289],[2244,218]],
    [[2206,107],[2183,144],[2129,210],[2094,299]],[[2034,186],[2155,268]]])path(p,3.5);
  // North district offices, plant rooms and surface parking.
  const northeast=[
    [2223,371,57,37,43,4.5],[2266,324,71,48,43,5.1],[2318,267,78,41,43,4.9],
    [2375,344,63,49,43,5.1],[2308,422,69,42,43,4.6],[2449,219,112,84,-47,6.6],
    [2258,674,87,46,-55,5.5],[2344,581,90,43,-55,4.5],[2426,475,100,39,-55,5],
    [2503,381,84,35,-55,4.9],[2535,27,80,35,-46,5.4],[2612,79,74,37,38,4.8]
  ];
  for(const [x,y,w,d,a,h] of northeast){
    ground(x,y,w+18,d+19,a,.128,0xb1a697,3);
    warehouse(x,y,w,d,a,h,a===43?0xb6ac9e:0xd4d0c3,false);
    if(a===43){
      const m=atelier(...xy(x,y),a*rad);
      for(const k of [-1,1]){
        const center=d*.33*u*k;
        withFinish(9,()=>m.box(0,center,w*.7*u,3.5,h+.4,.29,0x938b80,0x5e6679));
        for(let j=-3;j<=3;j++)
          withFinish(4,()=>m.pad(j*w*.095*u,center,w*.085*u,3.16,h+.706,0x455478));
      }
    }
  }
  ground(2442,208,197,148,-47,.121,0xc6bca8,3);
  const tank=xy(2453,224);
  withFinish(9,()=>{
    disk(...tank,7.45,7.45,7.05,1.83,0x8b8276,0,0xe6dfd1,22);
    disk(...tank,6.54,6.54,8.88,.08,0xb6a089,0,0xb19e87,22);
  });
  for(const p of [
    [[2189,313],[2278,405],[2383,297],[2417,287]],[[2191,401],[2282,310],[2381,394]],
    [[2235,427],[2329,317],[2346,293],[2337,251]],[[2168,359],[2223,414],[2298,485]],
    [[2282,378],[2305,401]],[[2312,336],[2366,377],[2382,405]],[[2340,153],[2469,271],[2461,318]]])path(p,6.4);
  for(const p of [[[2178,347],[2296,234]],[[2181,390],[2307,472]],
    [[2233,421],[2302,352]],[[2266,250],[2415,86]],[[2302,442],[2371,360]],
    [[2333,462],[2433,321]],[[2245,730],[2551,304]]]){
    avenue(p,10.9,.61,4.7);bank(p,0,1.05);
  }
  for(const [x,y,n,a] of [[2255,372,8,43],[2327,366,9,43],[2334,321,8,-45],
    [2252,419,8,43],[2392,286,9,43],[2516,298,8,-55],[2303,674,16,-55],
    [2446,485,20,-55],[2497,335,17,-55]])bays(x,y,a,n,.37);
  // Additional back-of-house roofs and yards just beyond the northern taxi.
  area([[1597,54],[1672,-33],[1812,-33],[1844,14],[1845,135],[1800,167]],.119,0xa39b90,4);
  warehouse(1686,63,42,42,44,4.8,0xd7cbbb,false);
  warehouse(1743,12,88,66,44,5.5,0xd1cdc3,false);
  area([[1863,-29],[1910,-29],[1914,114],[1863,148]],.118,0x697841,2);
  area([[1870,-29],[1905,-29],[1905,152],[1874,176]],.12,0x475859,5);
  bank([[1920,-25],[1920,112]],0,1.48);
  avenue([[1926,-24],[1926,121]],13,.63,2);
  for (const [x,y,n,a] of [[1483,305,17,44],[1411,271,12,-45],[1735,219,12,-45],
    [1814,145,13,-45],[1609,320,10,44],[1747,177,10,44]])bays(x,y,a,n,.35);
  // South entrance. The plan shows two adjoining roofs in the road bend,
  // and the perspective resolves the loading apron along the interior edge.
  area([[1499,685],[1528,644],[1587,701],[1678,743],[1636,788],[1611,813],
    [1564,773],[1515,756],[1498,744]],.124,0xbfb0a4,3);
  area([[1489,819],[1507,790],[1544,817],[1498,873]],.127,0xb9a99a,3);
  path([[1482,797],[1505,783],[1544,817],[1569,804],[1604,785]],9);
  bays(1514,730,8,5,.44);
  bays(1514,814,45,5,.43);
  bays(1551,763,44,8,.48);
  for(const [x,y,a] of [[1497,768,17],[1524,808,45],[1511,833,54],[1498,842,30],
    [1532,764,89],[1592,759,58],[1636,801,47],[1653,831,-46],[1529,1091,0],
    [1596,1117,45],[1643,1120,45],[1527,1173,90],[1528,1210,90],[1502,1213,90],
    [1461,1111,180],[1461,1195,0],[1471,1228,0],[1524,943,53],
    [1532,932,62],[1666,821,45],[1706,789,45],[1728,690,-52],[1785,675,21],
    [1876,176,49],[1903,158,48],[1937,721,126],[2083,741,89],[2208,660,40],
    [2344,476,34],[2421,388,41],[2294,190,42],[2139,318,44],[2128,403,0]])
    car(...xy(x,y),a*rad);
  // Roll-up bay trusses on the main loading area, with offset skylights so
  // they are visible even from the high plan angle of plate 6.
  for(const [x,y,w,d,a,h] of [[1578,658,115,91,44,6.5],[1648,717,82,49,-45,5.1],
    [1543,852,78,44,-44,4.5],[1609,976,72,38,-44,4.6],[1578,1182,82,75,0,4.7],
    [1584,203,100,66,44,5.9],[1651,274,79,55,44,5.2],[1526,380,85,50,44,4.4]]){
    const m=atelier(...xy(x,y),a*rad);
    for(const side of [-1,1])for(let i=0;i<Math.floor(w/16);i++){
      const X=w*u*((i+.5)/Math.floor(w/16)-.5),Y=side*d*u*.363;
      withFinish(9,()=>{
        m.box(X,Y,1.08,1.33,h+.39,.64,0xa19e92,0xd9d5c8);
        m.pad(X,Y,.74,.9,h+1.052,0x767977);
      });
    }
    if(x===1578&&y===658){
      for(const k of [-1,1]){
        m.box(0,k*d*u*.503,w*u,.36,h*.87,.39,0xb3a694);
        for(let j=-4;j<=4;j++)m.box(j*7.18,k*d*u*.505,.23,.41,.3,h*.89,0xd9cdba);
      }
    }
  }
  // Berm vegetation and a short overflow structure on the north reservoir.
  for(const p of [[[1649,884],[1757,778],[1831,777],[1841,798],[1842,994]],
    [[1656,899],[1763,1008]],[[1666,1122],[1762,1014]],[[1666,1129],[1666,1215],[1828,1217]],
    [[1951,789],[2216,797]],[[1948,806],[1948,1162]],[[1977,1140],[2226,794]],
    [[1909,193],[1913,310]],[[1914,336],[1914,445]],[[1914,473],[1914,549]],
    [[1914,609],[1914,707]],[[1860,755],[1859,1229]],[[1913,756],[1913,1228]]])bank(p,0,1.06);
  const outlet=atelier(...xy(1804,809),-Math.PI/4);
  withFinish(9,()=>{
    outlet.box(0,0,22,3,.12,.98,0x827c70,0xb4ac9a);
    for(const k of [-1,1])outlet.box(0,k*1.46,22,.29,1.10,.44,0xb9ac96);
  });
  withFinish(13,()=>outlet.box(-11,0,.08,2.4,.13,.77,0x263f4c));
  // Fine diagonal greenway behind the triangular basin, then the wooded
  // drainage ditch parallel to the main boulevard.
  const embankment=rounded([[1936,1236],[2168,938],[2358,696],[2647,550]],32);
  const ditch=rounded([[1877,1261],[2442,1261],[2503,1256],[2626,1171]],42);
  area([[1920,743],[2244,731],[2454,521],[2664,469],[2664,1222],[2451,1320],[1881,1337]],.098,0x73814a);
  strip(embankment,29,.119,0x817737,2);
  path(embankment,4.7);
  strip(ditch,33,.111,0x50613b,2);
  strip(ditch,16.8,.12,0x344f4e,5);
  path(offset(ditch,-18),3.5);
  path(offset(ditch,19),3.7);
  for(const p of [[[1963,1235],[2200,943],[2492,556]],[[1918,1234],[2416,1242],[2502,1223]],
    [[1870,1290],[2390,1286],[2499,1290]],[[1949,1233],[2241,802]],
    [[2197,1237],[2294,1138],[2630,895]],[[2221,993],[2540,672]]]){
    avenue(p,12.2,.99,17);
    hedge(p,8.2,1.6);
  }
  path([[2150,1244],[2164,1198],[2385,1042],[2579,901]],3.5);
  for(const args of [[2247,1003,77,118,52],[2492,711,109,132,73],[2124,1164,57,61,26],
    [2261,1355,112,53,35],[1790,1379,52,76,19],[1559,1318,42,22,12]])trees(...args);

  // Southern service yard, its own small pond and the pale circular track
  // at the far right of the perspective drawing.
  // Dry grass beyond the south drain conceals the earlier construction
  // visible on the aerial beneath the track and the service yard.
  area([[1434,1273],[2506,1268],[2620,1195],[2673,1230],[2675,2199],
    [2120,2198],[1582,2028],[1432,1628]],.098,0x83914e,6);
  area([[1787,1562],[1964,1292],[2139,1463],[2470,1843],[2095,2071],
    [1971,1932]],.102,0x85924d,6);
  area([[2093,1297],[2505,1269],[2667,1224],[2664,1783],[2531,1743],[2251,1412]],
    .104,0x8b934d,6);
  area([[2221,2169],[2375,1994],[2539,1885],[2676,1812],[2676,2218],[2188,2218]],
    .112,0x6e7d42,6);
  const yard=[[1644,1407],[1644,1341],[1663,1327],[1755,1348],[1771,1389],
    [1757,1430],[1703,1463],[1657,1446]];
  area(yard,.131,0xbdb2a3,3);
  path([[1640,1400],[1679,1417],[1701,1436],[1842,1322],[1949,1308]],8);
  for(const [x,y,a,n,r] of [[1705,1348,13,20,.81],[1713,1363,13,20,.65],
     [1652,1377,91,9,.72],[1751,1408,-31,6,.48]])bays(x,y,a,n,r);
  warehouse(1714,1434,31,21,-38,5.1,0xd9d3bf,false);
  warehouse(1789,1358,24,16,-27,3.6,0xb1ad9e,false);
  warehouse(1655,1480,23,18,-32,3.4,0xd2cebb,false);
  const retention=[[1581,1333],[1632,1373],[1631,1433],[1590,1458],[1542,1422],[1542,1383]];
  basin(retention);
  for(const p of [[[1531,1382],[1531,1424],[1592,1470],[1641,1445]],
     [[1645,1429],[1645,1376]],[[1557,1341],[1578,1334]],[[1644,1316],[1774,1340],[1798,1397]]]){
    avenue(p,10.9,.8,3.4);bank(p,0,1.58);
  }
  const access=rounded([[1466,1291],[1469,1356],[1497,1431],[1482,1558],[1435,1666]],48);
  road(access,31.4,.176,(_,y)=>y<1324||Math.abs(y-1468)<12);
  const southRoad=rounded([[1493,1468],[1613,1564],[1818,1690],[1879,1734]],39);
  strip(southRoad,11,.182,0xaa9c81);
  avenue(offset(southRoad,9),12,.68,9);
  const hx=2005,hy=1745,center=xy(hx,hy);
  withFinish(2,()=>disk(...center,65.15,65.15,.171,0,0x9aa254,0,0x9aa254,88));
  withFinish(3,()=>arc(...center,64.6,2.4,.19,0,0xe3d7be));
  // The narrow channel meets a second, round reservoir. Only its northern
  // bank is visible at the right edge of the apron perspective.
  const reservoir=Array.from({length:42},(_,i)=>{
    const a=i*Math.PI/21;
    return [1779+76*Math.cos(a),1935+65*Math.sin(a)];
  });
  basin(reservoir);
  const spillway=[[1923,1821],[1861,1847],[1828,1877]];
  strip(spillway,12,.118,0x5d6433,2);
  strip(spillway,5,.12,0x45473c,5);
  path(offset(spillway,-9),3.4);
  path(offset(spillway,9),3.4);
  avenue([[1729,1702],[1672,1664],[1550,1609]],10.9,.57,5);
  hedge([[1729,1702],[1672,1664],[1550,1609]],6.5,1.66);
  path([[2110,1821],[2072,1911],[1962,2026]],5.2);
  path([[1885,1698],[1774,1656],[1660,1576]],4.2);
  // Beyond the service yard, trace the diagonal irrigation channels and
  // the corner of the adjoining residential area visible inside the local
  // terrain extent. The regional aerial continues beyond that boundary.
  const line=rounded([[2599,1781],[2471,1860],[2364,1931],[2174,2085],[2110,2196]],43);
  const swale=rounded([[2047,1280],[2204,1390],[2350,1534],[2440,1644],[2535,1751],[2655,1786]],41);
  for(const channel of [line,swale]){
    strip(channel,22,.107,0x626d3b,2);
    strip(channel,9,.12,0x3e5352,5);
    strip(offset(channel,13),4,.183,0xb3a58a,3);
    avenue(offset(channel,-13),18.7,.55,7);
  }
  for(const p of [[[1928,1331],[2208,1501],[2526,1844]],[[2032,1297],[2305,905],[2545,534]],
    [[1893,1281],[1717,1636]],[[2175,1277],[2499,955],[2637,829]]])path(p,3.9,.184);
  for(const [x,y,w,d,n] of [[1761,1505,130,53,27],[1917,1474,75,22,15],
    [1831,1698,88,26,23],[2198,1279,56,18,13],[2338,913,55,24,20]])trees(x,y,w,d,n,.96);

  // Short paired residential streets. The model stops at the local aerial
  // extent. The perspective gives only the roof cadence, not parcel data.
  function cottage(x,y,a) {
    const m=atelier(...xy(x,y),a);
    const w=2.4+rnd()*.66,d=3.5+rnd()*1.18,h=2.2+rnd()*.83;
    land.reserve(...xy(x,y),2*w+1.06,2*d+1.17,a);
    withFinish(9,()=>m.box(0,0,w*2,d*2,.12,h,0xc8b8a4));
    const col=[0x958478,0x8b7f75,0xb3a192,0xa9a090][Math.floor(4*rnd())];
    withFinish(4,()=>{
      for(const k of [-1,1]){
        tri(m.p(-w,d*k,h+.12),m.p(w,d*k,h+.12),m.p(0,d*k,h+1.38),col);
        quad(m.p(k*(w+.24),-d-.18,h+.08),m.p(0,-d-.18,h+1.38),
          m.p(0,d+.18,h+1.38),m.p(k*(w+.24),d+.18,h+.08),col);
      }
    });
  }
  const lanes=rounded([[2171,2171],[2262,2080],[2396,1995],[2534,1911],[2653,1844]],74);
  for(const d of [0,59,118,177,236]){
    const street=offset(lanes,d).filter(([x,y])=>x<2661&&y<2197);
    if(street.length<2)continue;
    strip(street,9,.18,0xa5a19a);
    for(const k of [-1,1])row(offset(street,k*15),12.8,(x,y,a)=>{
      if(x>2663||y>2206)return;
      cottage(x,y,a);
      if(rnd()>.56)tree(...xy(x+Math.cos(a)*6.3,y+Math.sin(a)*6.3),.53+rnd()*.23);
    });
  }
  // The other corner of the same subdivision just reaches the east
  // boundary of the local aerial. Keep the outer streets inside that area.
  const bend=rounded([[2583,430],[2583,597],[2589,695],[2636,807],[2663,827]],48);
  area([[2544,429],[2675,429],[2675,865],[2613,834],[2543,686]],.108,0x76844a,2);
  for(const d of [0,-53]){
    const street=offset(bend,d).filter(([x])=>x<2667);
    strip(street,9,.18,0xa5a19a);
    for(const k of [-1,1])row(offset(street,k*15),13.4,(x,y,a)=>{
      if(x>2662)return;
      cottage(x,y,a);
    });
  }
  for(const p of [[[2544,425],[2545,660],[2599,838]],[[2599,839],[2660,869]],
    [[2660,882],[2650,1183],[2608,1224]],[[2654,1220],[2662,1461],[2650,1680]],
    [[2643,1709],[2553,1748],[2518,1798]],[[2157,2191],[2014,2152],[1904,2085]]]){
    avenue(p,12,.67,7.5);
    hedge(p,6.2,1.3);
  }
}
