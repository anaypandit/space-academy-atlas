import {roofProfile} from './airfield-roofs.js?v=9';

// Landside context traced from the plan in Texas plate 6. The buildings,
// planted edges and water beyond the terminal are illustrative massing.
export function east(api) {
  const { T, tri, quad, axis, rect, slab, flat, link, disk, arc, tree, shrub,
    withFinish, rnd, marks } = api;
  const unit = .58, rad = Math.PI / 180;
  const xy = (x, y) => [(x - 1237) * unit, (y - 779) * unit];
  const point = ([x, y], z) => [...xy(x, y), z];
  const grass = 0x869154, lane = 0xa19a92, curb = 0xd5c6ae, paint = 0xf9efd5;
  const shade = 0x506879, steel = 0x555b5a;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // Some street trees precede their neighbouring buildings in the drawing.
  // Reserve each footprint as it is built and resolve clearances at the end,
  // keeping the seeded variation stable elsewhere in the model.
  const occupied = new Map();
  function reserve(x, y, w, d, angle=0) {
    const c=Math.cos(angle),s=Math.sin(angle),dx=(Math.abs(w*c)+Math.abs(d*s))/2;
    const dy=(Math.abs(d*c)+Math.abs(w*s))/2,box={x,y,c,s,w:w/2,d:d/2};
    for(let i=Math.floor((x-dx)/32);i<=Math.floor((x+dx)/32);i++)
      for(let j=Math.floor((y-dy)/32);j<=Math.floor((y+dy)/32);j++){
        const key=i+j*1024;
        if(!occupied.has(key))occupied.set(key,[]);
        occupied.get(key).push(box);
      }
  }
  function reservePath(path,width) {
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[X,Y]=path[i];
      reserve(...xy((x+X)/2,(y+Y)/2), Math.hypot(X-x,Y-y)*unit+.83,
        width*unit+.65, Math.atan2(Y-y,X-x));
    }
  }
  function trim(rows) {
    let count=0;
    for(const plant of rows){
      const [x,y]=plant;
      const nearby=occupied.get(Math.floor(x/32)+1024*Math.floor(y/32));
      if(!nearby?.some(q=>{
        const dx=x-q.x,dy=y-q.y;
        return Math.abs(dx*q.c+dy*q.s)<q.w && Math.abs(dy*q.c-dx*q.s)<q.d;
      }))rows[count++]=plant;
    }
    rows.length=count;
  }

  function area(outline, z, color, finish = 2) {
    const polygon = outline.map(([x, y]) => new T.Vector2(x, y));
    const positions = outline.map(v => point(v, z));
    withFinish(finish, () => {
      for (const [a, b, c] of T.ShapeUtils.triangulateShape(polygon, []))
        tri(positions[a], positions[b], positions[c], color);
    });
  }

  // Join parallel strips at their true miter intersections, so pavement,
  // lane dividers and shoulders all follow the same curve.
  function offset(path, distance, closed = false) {
    function normal(a, b) {
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      return [-dy / len, dx / len];
    }
    return path.map(([x, y], i) => {
      const prev = path[i - 1] || (closed ? path.at(-1) : null);
      const next = path[i + 1] || (closed ? path[0] : null);
      const a = prev && normal(prev, path[i]), b = next && normal(path[i], next);
      if (!a || !b) return [x + (a || b)[0] * distance, y + (a || b)[1] * distance];
      const r = distance / (1 + a[0] * b[0] + a[1] * b[1]);
      return [x + (a[0] + b[0]) * r, y + (a[1] + b[1]) * r];
    });
  }
  function ribbon(path, start, end, z, color, finish = 4) {
    // Sidewalks and drainage channels can run through other parcels.
    // Apply their clearance to earlier plantings as well as later ones.
    const width=Math.abs(end-start);
    if((finish===3||finish===4||finish===5)&&width>=2){
      const center=(start+end)/2;
      reservePath(center?offset(path,center):path,width);
    }
    const a = offset(path, start), b = offset(path, end);
    withFinish(finish, () => {
      for (let i = 1; i < path.length; ++i)
        quad(point(a[i - 1], z), point(a[i], z), point(b[i], z), point(b[i - 1], z), color);
    });
  }
  function row(path, spacing, fn) {
    let delta = spacing * .5;
    for (let i = 1; i < path.length; ++i) {
      const a = path[i - 1], b = path[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; delta < len; delta += spacing)
        fn(...lerp(a, b, delta / len), Math.atan2(b[1] - a[1], b[0] - a[0]));
      delta -= len;
    }
  }
  function avenue(path, spacing, scale, spread = 1) {
    row(path, spacing, (x, y) => {
      tree(...xy(x + spread * (rnd() - .5), y + spread * (rnd() - .5)), scale * (.72 + .50 * rnd()));
    });
  }

  function rounded(path, radius) {
    const result = [path[0]];
    for (let i = 1; i + 1 < path.length; ++i) {
      const p = path[i];
      const approach = q => lerp(p, q, Math.min(.48, radius / Math.hypot(p[0] - q[0], p[1] - q[1])));
      const a = approach(path[i - 1]), b = approach(path[i + 1]);
      for (let j = 0; j <= 6; ++j) {
        const t = j / 6;
        result.push(lerp(lerp(a, p, t), lerp(p, b, t), t));
      }
    }
    result.push(path.at(-1));
    return result;
  }

  // Keep the proposed changes inside the irregular site boundary. A narrow
  // drainage canal runs behind both of the detention basins in the rendering.
  const edge = [[1448, 1250], [1448, 665], [1462, 588], [1496, 527],
    [1546, 472], [1790, 228], [1823, 200], [1853, 179], [1924, 137], [1987, 89]];
  area([...edge.slice(0, 5), [1330, 268], [1608, 9], [1745, 5], [1847, 28], [1852, 159],
    [1984, 83], [2027, 63], [2056, 73], [2107, 130], [2181, 251], [2183, 281], [2167, 307],
    [2191, 342], [2205, 423], [2241, 451], [2271, 533], [2258, 605], [2222, 686],
    [2239, 779], [2203, 879], [2055, 1078], [1946, 1235], [1864, 1250]],
    .10, grass);
  area([[1380, 257], [1578, 65], [1676, 40], [1824, 175], [1544, 456]], .11, 0x909458);
  area([[1494, 919], [1496, 649], [1546, 547], [1722, 714], [1521, 918]], .11, 0x869852);
  area([[1592, 502], [1858, 252], [1858, 600], [1766, 681]], .11, 0x839350);
  area([[1491, 982], [1611, 893], [1770, 1010], [1656, 1230], [1491, 1230]], .11, 0x7f9045);
  area([[1867, 170], [1914, 145], [1917, 1252], [1858, 1252]], .114, 0x495e34);
  area([[1878, 161], [1905, 140], [1905, 1253], [1866, 1253]], .12, 0x344f4e, 5);

  function basin(vertices, edge=3.8, slope=9.2) {
    const rim = offset(vertices, -edge, true), outer = offset(vertices, -slope, true);
    // Keep vegetation on the slope behind each retaining wall.
    const wall = offset(vertices,-edge/2,true);
    reservePath([...wall,wall[0]],edge+.6);
    area(vertices, .12, 0x857a70, 5);
    // Retaining walls and sloping turf catch shadows in oblique views.
    for (let i = 0; i < vertices.length; ++i) {
      const j = (i + 1) % vertices.length;
      const a = point(vertices[i], .12), b = point(vertices[j], .12);
      const c = point(vertices[j], .65), d = point(vertices[i], .65);
      const e = point(rim[i], .68), f = point(rim[j], .68);
      withFinish(3, () => {
        quad(a, b, c, d, 0x706e59);
        quad(d, c, f, e, 0xafa287);
      });
      withFinish(2, () => quad(e, f, point(outer[j], .10), point(outer[i], .10), 0x849351));
    }
  }
  basin([[1670, 888], [1766, 792], [1822, 792], [1829, 799], [1829, 1001], [1775, 1001]]);
  basin([[1678, 1130], [1777, 1016], [1829, 1016], [1829, 1200], [1821, 1208], [1689, 1208], [1678, 1200]]);
  basin([[1958, 797], [2208, 806], [1969, 1141], [1958, 1141]]);
  avenue([[1848, 781], [1848, 1221]], 10, .53);
  avenue([[1839, 1220], [1679, 1220]], 10, .53);
  avenue([[1930, 774], [1930, 1177], [1943, 1203], [2227, 816]], 10.7, .69, 2.8);
  avenue([[1953, 777], [2191, 787]], 12, .54);
  avenue([[1962, 1220], [2248, 821]], 8.5, 1.10, 9);
  avenue([[1528, 1240], [1860, 1240]], 17, .61, 5);
  for (const [s, e] of [[572, 464], [444, 335], [315, 257]])
    avenue([[1853, s], [1853, e]], 13, .62);
  avenue([[1995, 169], [2040, 130]], 10, .59);

  // Pauses in the markings are reserved for drives and roundabouts.
  function road(path, width, z, skip = () => false) {
    const r = width * .5;
    reservePath(path,width+4.6);
    // Different wear along the lanes and shoulders catches the low sun.
    ribbon(path, -r * .46, r * .46, z, lane);
    for (const side of [-1, 1]) {
      ribbon(path, side * r * .46, side * r * .91, z, 0x99928d);
      ribbon(path, side * r * .91, side * r, z, 0xb4a792);
      ribbon(path, side * r, side * (r + 2.3), z, curb, 3);
      row(offset(path, side * (r - 1.05)), 7, (x, y, a) => {
        if (!skip(x, y)) flat(...xy(x, y), 7.07 * unit, .22, paint, a, z + .033);
      });
      if (width >= 25) row(offset(path, side * r * .51), 13, (x, y, a) => {
        if (!skip(x, y)) flat(...xy(x, y), 2.46, .19, paint, a, z + .032);
      });
    }
    row(path, 8, (x, y, a) => {
      if (!skip(x, y)) withFinish(9, () => flat(...xy(x, y), 8.05 * unit, .34, 0xf0c474, a, z + .031));
    });
  }
  const approach = offset(rounded(edge, 40), 18);
  const main = [...approach.slice(0, -1), ...rounded([approach.at(-1), [2054, 69],
    [2157, -41]], 34)];
  road(main, 31.4, .14, (x, y) => y > 922 && y < 974 || y > 461 && y < 521 ||
    y > 748 && y < 810 || y > 1107 && y < 1124 ||
    x > 1614 && x < 1642 || x > 1684 && x < 1701 || x > 1774 && x < 1792 ||
    x > 1928 && x < 1965 || x > 2100 && y > 304);
  road(rounded([[1466, 948], [1517, 948], [1540, 937], [1555, 924], [1745, 741]], 19),
    27, .134, (x, y) => x < 1492 || x > 1720);
  flat(...xy(1467, 948), 38 * unit, 28 * unit, lane, 0, .155);
  road([[1558, 484], [1745, 685]], 29, .133, x => x < 1588 || x > 1721);
  flat(...xy(1566, 493), 29 * unit, 24 * unit, lane, -43 * rad, .157);
  road([[1802, 688], [2098, 389]], 29, .144, x => x < 1820 || x > 2073);
  road(rounded([[1810, 725], [2024, 735], [2097, 736], [2146, 726],
    [2170, 713], [2219, 665], [2326, 508], [2602, 125]], 39),
    28, .146, (x, y) => x < 1837 || Math.abs(y - 507) < 22);
  road([[1940, 150], [2098, 337]], 23, .132, x => x < 1963 || x > 2065);
  flat(...xy(1947, 158), 18 * unit, 23 * unit, lane, 50 * rad, .158);

  // Continue over the south channel and into the service court visible in
  // both the aerial photograph and the far right of the apron rendering.
  road([[1466, 1250], [1466, 1291]], 31.4, .14);
  for (const x of [1449, 1483])
    slab(...xy(x, 1263), .57, 22, .12, .71, 0x938b7e, 0, 0xbfb7a9);
  const drive = [[1466, 1291], [1466, 1302], [1475, 1322], [1495, 1334], [1518, 1335],
    [1553, 1325], [1578, 1317], [1603, 1316], [1628, 1326], [1650, 1340], [1663, 1376]];
  const widths = [15.7, 15.6, 14, 12, 10, 8, 7, 6, 6, 6, 6];
  const sides = [-1, 1].map(side => offset(drive, side).map((p, i) =>
    lerp(drive[i], p, widths[i])));
  for (let i = 1; i < drive.length; ++i) {
    reservePath([drive[i-1],drive[i]],widths[i-1]+widths[i]);
    const c = i < 3 ? lane : i < 6 ? 0xada28f : 0xbdb4a1;
    withFinish(4, () => quad(point(sides[0][i - 1], .14), point(sides[0][i], .14),
      point(sides[1][i], .14), point(sides[1][i - 1], .14), c));
  }
  area([[1655, 1391], [1675, 1370], [1722, 1362], [1744, 1382], [1751, 1402],
    [1702, 1429], [1660, 1420]], .129, 0xbcb1a1, 3);
  ribbon([[1670, 1412], [1661, 1443], [1627, 1463], [1635, 1477], [1647,1481]], -3.5, 3.5, .139, 0xc0b9a5, 3);
  warehouse(1692, 1391, 32, 19, -8, 4.1, 0xe2ded0, false);
  warehouse(1722, 1383, 14, 12, -8, 3.2, 0xcbc8bf, false);
  avenue([[1449, 1315], [1475, 1353], [1533, 1367]], 12, .66, 3);

  function rotary(x, y, r) {
    const [cx, cy] = xy(x, y), s = unit * r;
    withFinish(4, () => disk(cx, cy, s, s, .169, 0, lane, 0, lane, 56));
    arc(cx, cy, s * .72, .29, .195, 0, paint);
    arc(cx, cy, s * .605, s * .05, .189, 0, 0xc8ac85);
    disk(cx, cy, s * .58, s * .58, .17, .15, curb);
    disk(cx, cy, s * .48, s * .48, .32, .17, 0x927f61, 0, 0x657a38);
    for (let j = 0; j < 45; j++) {
      const a = j * 2.39996, d = Math.sqrt(j / 45) * s * .43;
      shrub(cx + Math.cos(a) * d, cy + Math.sin(a) * d, .49, 2.6, .8 + rnd() * 1.2, j % 4 ? 0 : 2);
    }
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9;
      tree(cx + Math.cos(a) * s * .26, cy + Math.sin(a) * s * .26, .36 + rnd() * .22);
    }
  }
  rotary(1773, 715, 55);
  rotary(2121, 364, 44);
  for (const [x, y, a] of [[1725, 663, -43], [1721, 764, 46], [1822, 665, 45],
    [1844, 727, 93], [2017, 735, 93], [2081, 318, -40], [2081, 406, 44], [1576, 504, -43]]) {
    for (let j = -8; j <= 8; ++j) {
      const q = axis(...xy(x, y), j * .84, 0, a * rad, .206);
      flat(q[0], q[1], .36, 2.9, paint, a * rad, q[2]);
    }
  }

  // Airside posts, rounded road bends, canal footbridges and roadside trees.
  const fence = rounded([...edge.slice(1, 5).reverse(), [1448, 755]], 40);
  withFinish(7,()=>{
    row(fence, 9, (x, y, a) => slab(...xy(x, y), .27, .27, .14, 2.84, 0x414345, a));
    for (const z of [.36, 1.45, 2.86]) {
      for (let i = 1; i < fence.length; i++){
        const a=xy(...fence[i-1]), b=xy(...fence[i]);
        link(...a,...b,.12,steel,z+.11);
        quad([...a,z],[...b,z],[...b,z+.11],[...a,z+.11],steel);
      }
    }
    row(fence,.96,(x,y,a)=>{
      const p=(s,z)=>axis(...xy(x,y),s,0,a,z);
      quad(p(-.023,.39),p(.023,.39),p(.023,2.9),p(-.023,2.9),steel);
    });
  });
  for (const y of [326, 456]) {
    slab(...xy(1889, y), 78 * unit, 9 * unit, .12, .56, 0x908375, 0, 0xc6b495);
    for (const d of [-4.4, 4.4]) slab(...xy(1889, y + d), 78 * unit, .17, .68, .56, steel);
    // Approach ramps meet the actual deck instead of ending in the turf.
    const abutment=[[1839,y],[1939,y]];
    reservePath(abutment,9);
    for(const side of [-1,1]){
      const at=(t,k)=>[...xy(1889+side*(39+11*t),y+4.5*k),.68-.538*t];
      withFinish(3,()=>quad(at(0,-1),at(0,1),at(1,1),at(1,-1),0xc6b495));
      for(const k of [-1,1])withFinish(9,()=>quad(at(0,k),at(1,k),
        [...xy(1889+50*side,y+k*4.5),.11],[...xy(1889+39*side,y+k*4.5),.11],0x908375));
    }
  }
  avenue([[1443, 1206], [1443, 1016]], 19, .47);
  avenue([[1495, 1224], [1495, 1129]], 17, .50);
  avenue([[1495, 1105], [1495, 982]], 17, .50);
  avenue([[1497, 916], [1497, 871]], 15, .44);
  avenue([[1499, 778], [1499, 764]], 14, .44);
  avenue([[1512, 605], [1555, 551], [1689, 685]], 11, .59);
  avenue([[1587, 498], [1700, 385]], 11, .66);
  avenue([[1729, 356], [1818, 267]], 11, .66);
  avenue([[1605, 495], [1680, 576]], 18, .54);
  avenue([[1925, 598], [2084, 439]], 14, .61);
  avenue([[1931, 702], [1971, 703]], 12, .71);
  avenue([[2003, 704], [2115, 707]], 12, .71);
  avenue([[2235, 664], [2259, 607], [2271, 557]], 11, .62);
  // Downward-facing roadway fixtures appear as a fine line in profile.
  row(offset(main, 17), 52, (x, y, a) => {
    if (y > 918 && y < 980 || y > 459 && y < 519 || y>748&&y<810 || x >= 1914 && x <= 1970) return;
    const [cx, cy] = xy(x, y);
    const foot = axis(cx, cy, 0, -.78, a);
    const lamp = axis(cx, cy, 0, -1.54, a);
    slab(cx, cy, .12, .12, .13, 4.4, steel, a);
    slab(foot[0], foot[1], .13, 1.65, 4.47, .085, steel, a);
    slab(lamp[0], lamp[1], .42, .84, 4.39, .15, 0xf7d185, a, steel);
  });
  for (const [x, y, a, width] of [[1887, 601, -45, 29], [1887, 729, 2.7, 28], [1886, 185, -31, 31]]) {
    for (const side of [-1, 1]) {
      const [cx, cy] = axis(...xy(x, y), 0, side * (width / 2 + 1.6) * unit, a * rad);
      slab(cx, cy, 72 * unit, .41, .13, .65, 0x988f7d, a * rad, 0xccc6bb);
    }
  }

  // The apron camera sees the short ends of most buildings. Carry the
  // window rhythm onto the returns and recess the entries below sunshades.
  function warehouse(x, y, w, d, heading, h, roof = 0xd1cfc2, detail = true, profile='') {
    const [cx, cy] = xy(x, y), a = heading * rad, width = w * unit, depth = d * unit;
    reserve(cx,cy,width+3,depth+3,a);
    const place = (u, v) => axis(cx, cy, u, v, a, 0).slice(0, 2);
    const box = (u, v, l, b, z, rise, col, top = col) => slab(...place(u, v), l, b, z, rise, col, a, top);
    const finish = [0xe5dcca, 0xe7d0b3, 0xd7d0c4, 0xece6da][Math.floor(x + y) % 4];
    const shed=profile==='ridge'||profile==='gable'||profile==='annex';
    const court=profile==='court';
    // The hip flashing already caps the court blocks. Build just their
    // walls so there is a single visible face below the sloping roof.
    withFinish(15, () => {
      if(court)api.connect(rect(cx,cy,width,depth,a,.11),rect(cx,cy,width,depth,a,h+.11),finish);
      else box(0, 0, width, depth, .11, h, finish);
    });
    box(0, 0, width + .25, depth + .25, .125, .39, 0x8c8376);
    if(profile==='west'){
      // The long apron wall in plate 7 has individual narrow openings.
      // One wide loading door is set back between piers on each end.
      for(const sign of [-1,1]){
        withFinish(9,()=>{
          for(let i=0;i<9;i++){
            const u=width*((i+.5)/9-.5),v=sign*depth/2;
            box(u,v+sign*.062,1.91,.19,.62,2.72,0x524b45);
            box(u,v+sign*.18,1.71,.067,.72,2.49,0x424957);
            box(u,v+sign*.21,2.18,.45,3.34,.12,0xd0c9b7);
          }
          const end=sign*width/2;
          box(end+sign*.055,0,.18,8.41,.14,3.62,0x888277);
          for(const k of [-1,1]){
            box(end+sign*.18,k*4.32,.48,.31,.14,3.96,0x827565);
            box(end+sign*.063,k*9.32,.21,1.76,.17,2.58,0x514f4b);
          }
          box(end+sign*.18,0,.52,8.97,3.75,.36,0x827565);
          for(let i=1;i<6;i++)box(end+sign*.16,0,.061,8.39,.14+i*.59,.044,0x655e57);
        });
      }
      return roofProfile(api,api.atelier(cx,cy,a),w,d,h+.11,roof,profile);
    }
    const bays = Math.max(3, Math.round(w / 9));
    for (const sign of [-1, 1]) {
      const v = depth * sign / 2;
      const face = (u, z) => axis(cx, cy, u, v + sign * .09, a, z);
      for (let j = 0; j < bays; ++j) {
        const u = width * (j / bays - .5), l = u + width / bays - .45;
        const bay = (detail || court) && sign === 1 && j % 4 > 1;
        const z = bay ? .15 : .72, top = bay ? h * .75 : Math.min(3.45, h * .65);
        if(shed){
          if(!detail||j%3!==1)continue;
          const mid=(u+l)/2;
          box(mid,v+sign*.06,2.75,.21,.16,h*.68,0x6b6868);
          box(mid,v+sign*.18,2.53,.08,.17,h*.64,0x979189);
          box(mid,v+sign*.41,2.92,.86,h*.71,.096,0xd0cfc4);
          continue;
        }
        withFinish(bay ? 7 : 14, () =>
          quad(face(u + .38, z), face(l, z), face(l, top), face(u + .38, top), bay ? 0xafa999 : 0x668695));
        if (bay) withFinish(15, () => {
          const mid=(u+l+.38)/2,span=l-u-.38;
          box(mid,v+sign*.38,span+.56,.88,top+.14,.17,0xccbda1);
          for(const k of [-1,1])box(mid+k*(span/2+.11),v+sign*.17,.21,.41,.19,top,0xa4917d);
          for(let i=1;i<5;i++)box(mid,v+sign*.122,span,.081,top*i/5,.043,0x716c65);
        });
      }
      const end = sign * width / 2, count = court ? 3 : Math.max(2, Math.round(depth / 5.6));
      const side = (v, z, lip = .17) => axis(cx, cy, end + sign * lip, v, a, z);
      const head = Math.min(3.7, h * .68), center = Math.floor(count / 2);
      for (let k = 0; k < count&&!shed; k++) {
        if(court&&k===center)continue;
        const left = depth * (k / count - .5) + .64, right = left + depth / count - 1.28;
        const sill = k === center ? .18 : .83;
        withFinish(14, () => quad(side(left, sill), side(right, sill),
          side(right, head), side(left, head), 0x7091a4));
        if (k === center) {
          const middle = (left + right) * .5;
          box(end + sign, middle, 2.1, right - left + 1.9, head + .13, .23, 0x766b5e, 0xe6d5b5);
          box(end + sign * 1.06, middle, 2.18, right - left + 1.94, .14, .12, 0xccbeac);
          withFinish(18, () => quad(side(left, head - .4, .23), side(right, head - .4, .23),
            side(right, head - .09, .23), side(left, head - .09, .23), 0xe3b774));
        }
      }
      if(court){
        box(end+sign*.43,0,1.07,3.56,.12,h+.27,0xeee8da);
        box(end+sign*1.01,0,.16,2.38,.17,h*.67,0x54545a);
        box(end+sign*1.13,0,1.57,3.86,h*.72,.15,0x8f8070,0xe8d9bd);
        box(end+sign*1.18,0,2.38,3.86,.14,.12,0xccbeac);
      }
      if(!shed){
        box(0, v, width + .32, .72, h * .81, .21, 0xc8b99f);
        box(end, 0, .83, depth + .47, h * .81, .21, 0xc8b99f);
      }
      if(profile)continue;
      box(0, v, width + .49, .32, h + .39, .28, 0xe7dbcc);
      box(end, 0, .32, depth + .48, h + .39, .28, 0xe7dbcc);
    }
    if(profile)return roofProfile(api,api.atelier(cx,cy,a),w,d,h+.11,roof,profile);
    withFinish(0, () => box(0, 0, width + .56, depth + .56, h + .11, .28, roof));
    if (!detail) {
      const row = depth * (((x + y) % 3) - 1) * .075;
      box(0, row, width * .53, depth * .29, h + .39, .55, 0x797970, 0xe4dccd);
      const n = Math.max(2, Math.round(width / 7));
      for (let i = 0; i < n; i++) {
        const u = width * .48 * ((i + .5) / n - .5);
        box(u, row, width * .35 / n, depth * .16, h + .94, .37, 0x8d8881, 0x626563);
        withFinish(9, () => flat(...place(u, row), width * .31 / n, .15, 0xdddacc, a, h + 1.36));
      }
      return;
    }
    for (const sign of [-1, 1]) {
      const u = width * .24 * sign, v = depth * .19 * sign;
      const l = Math.min(width * .27, 9), b = Math.min(depth * .15, 4);
      box(u, v, l, b, h + .39, .69, 0x9c9d95);
      for (let j = -1; j <= 1; j++) {
        box(u + j * l * .31, v, l * .24, b * .72, h + 1.08, .12, 0x575e61);
        box(u + j * l * .31, v, l * .20, b * .10, h + 1.2, .05, 0xbbb6ab);
      }
      box(u + width * .08, -v, width * .065, 1.04, h + .39, .36, 0xaaa998);
    }
  }
  // Compact vehicle proxies with a recessed glass band and contact shade.
  const enamel = [0xf0eee5, 0xe0e1df, 0x92999b, 0x6c7887, 0x272e37, 0x8c4438, 0x425367];
  function car(cx, cy, a) {
    reserve(cx,cy,2.8,4.6,a);
    const color = enamel[Math.floor(rnd() * enamel.length)];
    marks.push([cx, cy, 1.12, 2.2, .87, a]);
    withFinish(9, () => slab(cx, cy, 1.24, 2.93, .213, .45, color, a));
    const bottom = rect(cx, cy, 1.21, 1.96, a, .663);
    const top = rect(cx, cy, 1.01, 1.33, a, 1.03);
    withFinish(13, () => {
      for (let i = 0; i < 4; ++i) {
        const j = (i + 1) % 4;
        quad(bottom[i], bottom[j], top[j], top[i], shade);
      }
    });
    withFinish(7, () => quad(...top, color));
  }
  function lot(x, y, heading, n, occupancy) {
    const [cx, cy] = xy(x, y), a = heading * rad;
    reserve(cx,cy,n*2+7.3,15.25,a);
    withFinish(3, () => flat(cx, cy, n * 2 + 7.3, 15.25, 0xbcb0a0, a, .137));
    withFinish(4, () => flat(cx, cy, n * 2 + 1, 10.85, 0x8a8480, a, .152));
    for (let j = 0; j <= n; ++j) {
      for (const side of [-1, 1]) {
        const [u, v] = axis(cx, cy, j * 2 - n, side * 3.7, a);
        flat(u, v, .083, 3.36, 0xbebbae, a, .191);
        if (j < n && rnd() < occupancy)
          car(u + Math.cos(a), v + Math.sin(a), a);
      }
    }
  }
  // Service buildings immediately behind the hangars.
  area([[1496, 700], [1524, 658], [1621, 753], [1565, 806], [1496, 748]], .126, 0xbab0a7, 4);
  area([[1497, 756], [1516, 743], [1618, 842], [1604, 858]], .13, 0xcfc3b1, 3);
  area([[1497, 786], [1520, 780], [1560, 820], [1511, 862], [1497, 853]], .125, 0xc5bbb0, 3);
  ribbon([[1481.7, 758], [1485, 758], [1493, 753], [1510, 734], [1526, 673]], -6, 6, .145, 0xafa99e, 3);
  ribbon([[1481.7, 790], [1492, 790], [1492, 856], [1528, 891], [1571, 851]], -5, 5, .149, curb, 3);
  ribbon([[1563, 775], [1576, 764], [1620, 805], [1684, 749]], -6, 6, .134, 0xc6bba6, 3);
  // The large service roof appears only in the plan. Preserve the plan
  // footprint here and at the solar roof, where plate 7 shows an open lot.
  warehouse(1578, 658, 114, 93, 44, 5.8, 0xdfd6c9,true,'steps');
  warehouse(1648, 717, 84, 48, -45, 4.7, 0xe5ded1,true,'ridge');
  warehouse(1667.1, 749.5, 44, 25, -45, 3.4, 0xd7d3cb,false,'porch');
  warehouse(1543, 852, 80, 45, -44, 4.25,0xe8dfcf,true,'gable');
  lot(1537, 723, 44, 18, .51);
  ribbon([[1521, 724], [1563, 765]], -1.7, 1.7, .142, 0x798456, 2);
  avenue([[1521, 724], [1563, 765]], 12, .36);
  // Small service yards on the water side of the roundabout.
  ribbon([[1515, 958], [1665, 1102], [1663, 1228], [1519, 1228], [1519, 1064]], -5, 5, .144, curb, 3);
  ribbon([[1607, 1045], [1534, 1116], [1476, 1116]], -5, 5, .145, 0xcebea0, 3);
  ribbon([[1627, 848], [1777, 1008], [1846, 1008]], -3, 3, .146, 0xcbbb9d, 3);
  ribbon([[1841, 741], [1841, 1228], [1663, 1228]], -2.6, 2.6, .128, 0xb4ac91, 3);
  warehouse(1614, 976, 71, 39, -44, 4.55, 0xd8cbbe,true,'waterfront');
  warehouse(1587.6, 961.2, 34, 19, -44, 2.81, 0xe6ddd3,false,'annex');
  warehouse(1665, 1022, 113, 77, -45, 5.15, 0xe1d8ca,true,'solar');
  // The south lot has an offset T, with a shorter pitched cross wing.
  warehouse(1578, 1167.5, 81, 50, 0, 4.7,0xddd6c7,true,'entrance');
  warehouse(1569, 1205, 37, 25, 0, 4.19,0xe3ded2,false,'annex');
  area([[1519, 1064], [1564, 1064], [1637, 1136], [1660, 1136], [1660, 1224],
    [1620, 1224], [1620, 1136], [1519, 1136]], .126, 0xcabfb2, 3);
  disk(...xy(1561, 1103), 8.9, 8.9, .13, .23, 0xb8afa0, 0, 0x738445);
  lot(1642, 1172, 90, 20, .25);
  lot(1573, 1035, 44, 13, .35);
  avenue([[1511, 990], [1510, 1105]], 17, .55);
  avenue([[1510, 1129], [1510, 1225]], 17, .55);
  // The diagonal back lots north of the access road.
  area([[1368, 277], [1632, 31], [1744, 11], [1824, 131], [1760, 226],
    [1547, 443]], .118, 0xa79e90, 4);
  ribbon([[1430, 217], [1626, 409]], -8.5, 8.5, .147, 0xc8c1b3, 3);
  ribbon([[1585, 72], [1784, 266]], -6, 6, .149, 0xc3b7a7, 3);
  warehouse(1526, 380, 85, 55, 44, 5.35,0xaaa8aa,true,'west');
  warehouse(1504, 248, 37, 37, 44, 4.1, 0xc1b8ac, false,'paired');
  warehouse(1587, 199, 98, 74, 44, 5.9,0xd5ccbe,true,'north');
  warehouse(1649, 272, 73, 64, 44, 5.2,0xd7cbbd,true,'workshop');
  warehouse(1620, 129, 42, 42, 44, 4.7, 0xd9d0c5, false,'paired');
  warehouse(1736, 122, 89, 47, 44, 4.6, 0xe1d8cb, false,'gable');
  warehouse(1700, 204, 43, 32, -45, 3.9, 0xd7d3ca, false,'gable');
  warehouse(1793, 72, 63, 70, -45, 5.0, 0xd2b590, false,'gable');
  lot(1446, 295, 44, 16, .49);
  lot(1575, 308, 44, 24, .52);
  const median=[[1381,293],[1611,63],[1631,45]];
  ribbon(median,-5,5,.127,0x7f8b48,2);
  avenue([[1396, 278], [1610, 64]], 19, .59);
  avenue([[1525, 435], [1343, 268]], 12, .56);
  // Compact offices in the planted quadrangle beside the canal.
  ribbon([[1672, 602], [1836, 438]], -5, 5, .148, curb, 3);
  ribbon([[1691, 349], [1810, 469]], -4, 4, .149, curb, 3);
  ribbon([[1836, 438], [1859, 457]], -4, 4, .128, curb, 3);
  ribbon([[1836, 438], [1837, 330], [1851, 326]], -3, 3, .128, curb, 3);
  ribbon([[1755, 524], [1817, 586], [1840, 564], [1840, 455]], -3, 3, .131, 0xcabea6, 3);
  ribbon([[1841, 1228], [1841, 1243], [1626, 1243]], -2.6, 2.6, .149, 0xb4ac91, 3);
  for (const [x, y, w] of [[1672, 504, 105], [1741, 436, 98], [1767, 597, 79]]) {
    reserve(...xy(x,y),w*unit,53*unit,45*rad);
    withFinish(4, () => flat(...xy(x, y), w * unit, 53 * unit, 0x9e9788, 45 * rad, .123));
  }
  ribbon([[1589, 516], [1717, 388]], -3.8, 3.8, .144, 0xbcb09f, 3);
  lot(1645, 480, -45, 10, .55);
  lot(1711, 414, -45, 10, .47);
  lot(1797, 620, -45, 10, .33);
  ribbon([[1817, 586], [1817, 600], [1797, 620]], -4, 4, .132, curb, 3);
  for (const [x, y, w, d] of [[1686, 523, 65, 43], [1752, 455, 67, 43],
    [1757, 594, 61, 43], [1811, 386, 40, 40], [1817, 522, 39, 39]]) {
    warehouse(x, y, w, d, 45, 4.65, x > 1800 ? 0xbb9787 : 0xb7a49b, true,'court');
    const distance = x === 1811 ? 26 : (2274 - x - y) * .5;
    const start = Math.sign(distance) * w / Math.sqrt(8);
    ribbon([[x + start, y + start], [x + distance, y + distance]], -2.2, 2.2, .136, curb, 3);
    avenue([[x - 37, y + 2], [x - 7, y + 36]], 11, .47);
  }
  for (const [x, y, w, d, heading,profile] of [[1997, 373, 109, 85,45,'plant'], [1973, 295, 71, 28, -45,'paired'],
    [2011, 591, 76, 50,45,'courtWing'], [2077, 508, 63, 37, -44,'bars'], [2146, 460, 59, 40,45,'offset'],
    [2171, 605, 48, 58,45,'elbow'], [1965, 674, 51, 36, 0,'elbow'], [2211, 523, 63, 42,45,'well'],
    [2084, 661, 45, 33, -44,'well']]) {
    const roof = [0x9a7d75, 0xb19388, 0xaf8375, 0x966b64][x % 4];
    reserve(...xy(x,y),(w+16)*unit,(d+14)*unit,heading*rad);
    withFinish(3, () => flat(...xy(x, y), (w + 16) * unit, (d + 14) * unit, 0xc1b8a4, heading * rad, .124));
    warehouse(x, y, w, d, heading, 6.1, roof, false,profile);
  }
  ribbon([[1932, 461], [2170, 716]], -4, 4, .149, 0xc7bda4, 3);
  ribbon([[1920, 326], [1934, 326], [1934, 463], [2020, 463]], -4, 4, .13, curb, 3);
  ribbon([[1921, 455], [2004, 455], [2055, 403], [2083, 374]], -4, 4, .132, curb, 3);
  ribbon([[2016, 730], [1982, 697], [2043, 644], [2197, 483], [2236, 477]], -5, 5, .15, curb, 3);
  ribbon([[2182, 698], [2121, 636], [2038, 551], [2023, 562]], -5, 5, .128, curb, 3);
  lot(2082, 597, -45, 15, .36);
  avenue([[1912, 232], [1912, 498]], 16, .56);
  avenue([[2020, 675], [2062, 633]], 12, .63);
  avenue([[2118, 577], [2196, 499]], 12, .63);
  // A few cars on the approach make the change from apron to boulevard legible.
  for (const [x, y, a] of [[1460, 786, 0], [1474, 734, 180], [1460, 854, 0],
    [1474, 1092, 180], [1462, 1011, 0], [1475, 649, 187], [1492, 558, 30],
    [1523, 544, 214], [1591, 526, -43], [1615, 553, -43], [1721, 652, 137],
    [1595, 893, -134], [1690, 802, -134], [1877, 741, -87], [2045, 728, 92],
    [1989, 510, 45], [1696, 332, 45], [1814, 235, -135], [1835, 215, -135]])
    car(...xy(x, y), a * rad);

  // Let the mown edges break up into hedges and mixed woodland before the
  // original aerial image resumes. Vary the density at each bank.
  function hedge(path, spacing, height) {
    row(path, spacing, (x, y) => {
      const t = Math.abs(Math.sin(x * 19 + y * 7));
      shrub(...xy(x + t * 1.4, y - t), .185, unit * spacing * (1.2 + t*.44),
        height * (.87 + .61 * t), t > .94 ? 1 : 0);
    });
  }
  hedge(median, 6, 1.45);
  hedge([[1861, 247], [1859, 314]], 5.5, 1.7);
  hedge([[1859, 337], [1858, 441]], 5.5, 1.45);
  hedge([[1858, 471], [1858, 592]], 5.5, 1.6);
  hedge([[1919, 767], [1919, 1197], [1936, 1222], [2233, 815]], 6.3, 1.9);
  hedge([[1948, 772], [2205, 780]], 6.2, 1.1);
  hedge([[1858, 772], [1858, 1237], [1504, 1239]], 5.2, 1.3);
  hedge([[1482, 1305], [1510, 1320], [1594, 1302], [1646, 1315]], 6, 1.7);
  hedge([[1664, 1323], [1766, 1338], [1778, 1398]], 6, 2.3);
  avenue([[1489, 1297], [1516, 1316], [1595, 1302], [1657, 1318]], 12, .89, 6);
  avenue([[1533, 1358], [1593, 1332], [1623, 1344]], 11, .77, 6);
  avenue([[1499, 1286], [1640, 1288], [1726, 1286], [1871, 1287]], 10, .85, 5);
  avenue([[1734, 1348], [1764, 1392]], 10, .84, 5);
  avenue([[1340, 239], [1581, 1], [1612, -30]], 11, .72, 5);
  avenue([[2197, 350], [2206, 405], [2250, 442]], 13, .65, 5);
  for (const [x, y] of [[1840, 282], [1818, 300], [1822, 319], [1747, 372],
    [1847, 597], [1846, 677], [1918, 655], [1927, 682], [1829, 1215], [1684, 1216],
    [1561, 1103], [1970, 416], [1952, 382], [2163, 531], [2211, 597], [2188, 658]])
    tree(...xy(x, y), .79);
  // Share the same plan coordinates, street sections and building details
  // across the other ground parcels visible at the edges of plates 6 and 7.
  return {unit,rad,xy,area,offset,ribbon,row,rounded,avenue,road,rotary,basin,warehouse,car,hedge,reserve,reservePath,trim};
}
