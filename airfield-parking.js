// Ellington forecourt and solar parking. The four axes come from the overhead
// rendering. Sample each at equal distances so stalls still fit around a bend.
export function parking(api) {
  const {T, quad, tri, slab, disk, flat, arc, link, shrub,
    withFinish, lampPool, marks, motorcar} = api;
  const scale = .58;
  const point = (x, y, z) => [(x - 1237) * scale, (y - 779) * scale, z];
  const vec = (x, y) => new T.Vector2(...point(x, y));
  const tau = Math.PI * 2;
  const asphalt = 0x756e6b, edge = 0xc8bda7, metal = 0xd5d6cd, pearl = 0xece4cf;
  const bronze = 0x826447, amber = 0xffc060, stripe = 0xe9dcb8, dark = 0x313944;
  // Local deterministic variations keep the crossing aisle free every time.
  const variation = n => {
    const a = Math.sin(n * 742.13 + 32.6) * 14679.52;
    return a - Math.floor(a);
  };
  const rows = [
    [[1192,1007],[1218,1022],[1256,1020],[1282,988]],
    [[1181,1044],[1215,1067],[1272,1068],[1306,1024]],
    [[1169,1089],[1215,1119],[1284,1124],[1327,1066]],
    [[1166,1144],[1211,1181],[1308,1194],[1349,1107]]
  ].map((points, row) => {
    const curve = new T.CubicBezierCurve(...points.map(p => vec(...p)));
    const length = curve.getLength(), count = Math.floor(length / 2.9);
    const half = 2.86 + row * .18;
    const frame = t => {
      const p = curve.getPointAt(t), v = curve.getTangentAt(t);
      return (offset, z, along = 0) =>
        [p.x - v.y * offset + v.x * along, p.y + v.x * offset + v.y * along, z];
    };
    const spans = Array.from({length: 2 * count + 1}, (_, j) => frame(j / (2 * count)));
    const centers = spans.filter((_, j) => j % 2);
    const walk = centers.findIndex(fn => fn(0, 0)[0] > point(1218, 1000)[0]);
    return {count, half, frame, spans, centers, walk};
  });

  function panel(path, z, material, color) {
    const vertices = path.map(p => vec(...p));
    const xyz = path.map(([x,y]) => point(x,y,typeof z === 'function' ? z(x,y) : z));
    const faces = T.ShapeUtils.triangulateShape(vertices, []);
    withFinish(material, () => {
      for (const [a,b,c] of faces) tri(xyz[a], xyz[b], xyz[c], color);
    });
  }

  function crosswalk(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx,dy);
    const count = Math.max(1, Math.floor(d / .79));
    for (let i = 0; i < count; i++) {
      const t = (i+.5)/count;
      flat(a[0]+dx*t,a[1]+dy*t,.36,2.48,pearl,Math.atan2(dy,dx),.193);
    }
  }

  // A single continuous drive fans out into the parking aisles. The access
  // road drops the last two centimetres to the adjoining boulevard.
  const outline = [[1178,903],[1224,915],[1272,908],[1318,888],[1395,927],
    [1426,920],[1448,934],[1448,962]];
  const bend = (a,b,c,n=12) => {
    const path = new T.CubicBezierCurve(...[outline.at(-1),a,b,c].map(p=>new T.Vector2(...p)));
    for (let i=1; i<=n; i++) outline.push(path.getPoint(i/n).toArray());
  };
  bend([1408,980],[1360,983],[1325,960]);
  bend([1316,956],[1344,995],[1356,1059]);
  // The last row backs directly onto the planted perimeter.
  const south=rows.at(-1), shoulder=8.6;
  const southEdge = t => {
    const [x,y]=south.frame(t)(shoulder,0);
    return [x/scale+1237,y/scale+779];
  };
  bend([1361,1088],[1367,1101],southEdge(1));
  const eastEnd=outline.length-1, westEnd=eastEnd+south.count;
  for(let i=south.count-1; i>=0; i--) outline.push(southEdge(i/south.count));
  bend([1134,1120],[1129,1054],[1148,1031]);
  bend([1136,980],[1156,931],[1178,903]);
  outline.pop();
  panel(outline, x => x===1448 ? .14 : .16, 4, asphalt);

  // Follow the actual drive edge around the outside of the car park. The
  // planted verge widens on the west side and narrows at the entrance.
  let last;
  for(let j=7; j<outline.length; j++) {
    const [x,y] = outline[j];
    const prev=outline[Math.max(j-1,7)], next=outline[(j+1)%outline.length];
    const a=Math.atan2(next[1]-prev[1],next[0]-prev[0]), c=Math.cos(a), s=Math.sin(a);
    const west=Math.max(0,1-Math.abs(y-1004)/88);
    const width=j>=eastEnd && j<=westEnd ? shoulder-south.half-.63 :
      x<1174 ? .84+6.60*west : x>1366 || y<969 ? .45 : 1.21;
    const p=(f,h)=>[(x-1237)*scale-s*width*f,(y-779)*scale+c*width*f,h];
    const outer=p(0,.216), inner=p(1,.216), lip=p(1+.24/width,.27);
    if(last) {
      withFinish(2,()=>quad(last.outer,last.inner,inner,outer,0x728049));
      withFinish(3,()=>{
        quad(last.inner,last.lip,lip,inner,edge);
        quad(last.lip,lip,[lip[0],lip[1],.14],[last.lip[0],last.lip[1],.14],bronze);
      });
      const length=Math.hypot(outer[0]-last.outer[0],outer[1]-last.outer[1]);
      const step=Math.ceil(length/1.12);
      for(let k=0; k<step; k++) {
        const n=j*71+k, t=(k+.5)/step;
        const left=last.p(.40,.216), right=p(.40,.216);
        const X=left[0]+(right[0]-left[0])*t, Y=left[1]+(right[1]-left[1])*t;
        if (width>1.15) shrub(X,Y,.212,1.25+variation(n),.45+.42*variation(n+2),k%4===0?2:0);
      }
      if(j>=eastEnd && j<=westEnd && (j-eastEnd)%3===0) {
        const [x,y]=p(.71,0);
        slab(x,y,.19,.19,.20,.64,bronze);
        slab(x,y,.184,.184,.84,.16,amber);
        lampPool(x,y,2.8,.88);
      }
    }
    last={outer,inner,lip,p};
  }
  const railing = new T.CatmullRomCurve3(outline.slice(eastEnd+5,-1)
    .map(([x,y])=>new T.Vector3(...point(x,y,.16))));
  const fence=railing.getSpacedPoints(Math.ceil(railing.getLength()/4.6));
  withFinish(7,()=>{
    for(let i=0; i<fence.length; i++) {
      const a=fence[i], b=fence[i+1], color=0x47483f;
      const gate=a.y>point(0,1024)[1]&&a.y<point(0,1066)[1]&&a.x<point(1152,0)[0];
      slab(a.x,a.y,gate?.29:.15,gate?.29:.15,.14,gate?3.09:2.09,color);
      if(!b)break;
      const top=gate?3.05:2.14,thick=gate?.15:.084;
      for(const h of [.35,1.09,top]){
        quad([a.x,a.y,h],[b.x,b.y,h],[b.x,b.y,h+thick],[a.x,a.y,h+thick],color);
        link(a.x,a.y,b.x,b.y,thick,color,h+thick);
      }
      // Taller paired frames where the two road and apron fences meet.
      if(gate){
        const [lo,hi]=i%2?[a,b]:[b,a];
        quad([lo.x,lo.y,.41],[hi.x,hi.y,top-.12],
          [hi.x,hi.y,top],[lo.x,lo.y,.53],color);
        slab(b.x,b.y,.28,.28,.14,3.09,color);
      }
      const bars=gate?16:8;
      for(let k=1; k<bars; k++){
        const x=a.x+(b.x-a.x)*k/bars,y=a.y+(b.y-a.y)*k/bars;
        const dx=(b.x-a.x)*.0042,dy=(b.y-a.y)*.0042;
        quad([x-dx,y-dy,.36],[x+dx,y+dy,.36],[x+dx,y+dy,top+.05],[x-dx,y-dy,top+.05],0x555648);
      }
    }
  });
  const [cx,cy] = point(1305,931);
  withFinish(3, () => {
    disk(cx,cy,5.96,5.96,.16,.085,edge,0,edge,40);
    const ring=(i,r,h)=>[cx+r*Math.cos(i*tau/40),cy+r*Math.sin(i*tau/40),h];
    for (let i=0; i<40; i++) {
      for (const r of [5.4,5.68]) {
        quad(ring(i,r,.245),ring(i+1,r,.245),ring(i+1,r,.375),ring(i,r,.375),pearl);
      }
      quad(ring(i,5.4,.375),ring(i+1,5.4,.375),ring(i+1,5.68,.375),ring(i,5.68,.375),pearl);
    }
    panel([[1271,913],[1319,891],[1324,901],[1276,924]],.218,3,0xcabd9f);
  });
  disk(cx,cy,5.41,5.41,.25,.069,0x708348);
  for (let i=0; i<64; i++) {
    const a = i * 2.39996, r = 4.83 * Math.sqrt((i+.5)/64);
    shrub(cx+r*Math.cos(a),cy+r*Math.sin(a),.314,1.53,1.76-.24*r,i%5===0?2:0);
  }
  withFinish(9, () => {
    arc(cx,cy,6.26,.11,.181,0,stripe);
    for(let j=0; j<16; j++) arc(cx,cy,9,.104,.178,0,pearl,j*tau/16,(j+.39)*tau/16);
    crosswalk(point(1280,943),point(1288,918));
    crosswalk(point(1332,928),point(1313,904));
    link(...point(1277,943).slice(0,2),...point(1280,943).slice(0,2),2.6,pearl,.191);
    link(...point(1336,928).slice(0,2),...point(1332,928).slice(0,2),2.6,pearl,.191);
  });
  for(let j=0; j<10; j++) {
    const a=j*tau/10;
    disk(cx+Math.cos(a)*5.53,cy+Math.sin(a)*5.53,.105,.105,.374,.043,amber,0,amber,7);
    lampPool(cx+Math.cos(a)*5.95,cy+Math.sin(a)*5.95,1.53,.54);
  }
  function divider(...controls) {
    const route = new T.CubicBezierCurve(...controls.map(p=>vec(...p)));
    const n = Math.round(route.getLength()/5.2);
    for(let j=0; j<n; j++) {
      const a=route.getPointAt(j/n), b=route.getPointAt((j+.47)/n);
      link(a.x,a.y,b.x,b.y,.125,stripe,.177);
    }
  }
  divider([1320,944],[1355,966],[1407,973],[1448,948]);
  divider([1304,949],[1300,989],[1342,1044],[1344,1084]);
  divider([1164,959],[1176,1006],[1152,1067],[1155,1123]);
  for (const x of [1282,1293,1299,1305,1317]) {
    const y=919-(x-1282)*.46, [X,Y]=point(x,y);
    slab(X,Y,.18,.18,.215,.82,dark);
    slab(X,Y,.17,.17,1.035,.18,amber);
    slab(X,Y,.21,.21,1.215,.065,bronze);
    lampPool(X,Y,2.4,.82);
  }
  // A shuttle at the passenger entrance.
  const [sx,sy]=point(1377,968);
  motorcar(sx,sy,.16,-1.5,0xe7e8e2,true);

  // The parked vehicles have a separate low-poly body, tinted cabin, lights
  // and wheel faces. Their orientation follows the normal at the bay centre.
  const paints = [0x294460,0xf4efe5,0xadb4bc,0xc9cfcc,0xbec7c9,0x323744,
    0x96463b,0x456e74,0xd3cec3,0x4d5762,0xe9e8dd,0x89898e];
  function parked(frame, id) {
    const reverse = variation(id*5) < .47 ? -1 : 1;
    const size = .916 + .119*variation(id+3);
    const lift = variation(id+8)>.68 ? .22 : 0;
    const paint = paints[Math.floor(variation(id+1)*paints.length)];
    const p = (u,v,h) => frame((v*size+.16)*reverse,.16+h,reverse*u);
    const [x,y] = p(0,0,0), v=p(1,0,0);
    const angle = Math.atan2(v[1]-y,v[0]-x);
    marks.push([x,y,1.57,3.24,.93,angle],[x,y,1.24,2.61,.88,angle]);
    const rect = (a,b,d,h) => [p(-d,a,h),p(d,a,h),p(d,b,h),p(-d,b,h)];
    const rounded = (a,b,d,h) => [
      p(.18-d,a,h),p(d-.18,a,h),p(d,a+.22,h),p(d,b-.22,h),
      p(d-.18,b,h),p(.18-d,b,h),p(-d,b-.22,h),p(-d,a+.22,h)
    ];
    const walls = (lo,hi,color) => {
      for(let j=0; j<lo.length; j++){
        const k=(j+1)%lo.length;
        quad(lo[j],lo[k],hi[k],hi[j],color);
      }
    };
    const bottom=rounded(-2.15,2.15,.843,.20), beam=rounded(-2.23,2.23,.929,.46);
    const belt=rounded(-2.18,2.16,.892,.84+lift);
    const cabin=rect(-1.84-lift*.5,1.26,.874,.942+lift), roof=rect(-1.22-lift*2,.53,.707,1.48+lift);
    withFinish(7, () => {
      walls(bottom,beam,paint); walls(beam,belt,paint);
      for(let j=0; j<4; j++) {
        const k=(j+1)%4;
        quad(belt[j*2],belt[j*2+1],cabin[k],cabin[j],paint);
        tri(belt[j*2+1],belt[k*2],cabin[k],paint);
      }
      quad(...roof,paint);
      for(const k of [-1,1]) {
        quad(p(k*.884,-.29,.941+lift),p(k*.884,-.177,.941+lift),
          p(k*.718,-.177,1.48+lift),p(k*.718,-.29,1.48+lift),dark);
        quad(p(k*.881,1.26,.941+lift),p(k*.881,1.15,.941+lift),
          p(k*.712,.426,1.48+lift),p(k*.712,.54,1.48+lift),paint);
        quad(p(k*.883,-1.85-lift*.5,.941+lift),p(k*.883,-1.72-lift*.5,.941+lift),
          p(k*.712,-1.12-lift*2,1.48+lift),p(k*.712,-1.23-lift*2,1.48+lift),paint);
      }
    });
    withFinish(13, () => walls(cabin,roof,0x1a2939));
    withFinish(9, () => {
      for(const side of [-1,1]){
        const trim=(u,h)=>p(u,side*2.241,h);
        quad(trim(-.52,.355),trim(.52,.355),trim(.52,.555),trim(-.52,.555),dark);
        const plate=(u,h)=>p(u,side*2.25,h);
        quad(plate(-.186,.39),plate(.186,.39),plate(.186,.523),plate(-.186,.523),0xddd5b6);
      }
      for(const k of [-1,1])for(const side of [-1,1]) {
        const lamp = (u,h) => p(k*u,side*(2.243-.13*(h-.46)-Math.max(0,u-.71)*1.22),h+lift);
        for(const [u,v] of [[.42,.71],[.71,.87]]) {
          quad(lamp(u,.61),lamp(v,.61),lamp(v,.79),lamp(u,.79),side>0?0xe5e7d7:0xba2d25);
        }
        const wheel=(x,r,a)=>p(k*x,side*1.42+r*Math.cos(a),.315+r*Math.sin(a));
        // Each tire reaches the pavement, with the inner face in shadow.
        for(let j=1; j<7; j++) tri(wheel(.936,.318,0),wheel(.936,.318,j*tau/8),
          wheel(.936,.318,(j+1)*tau/8),0x242529);
        quad(...[0,1,2,3].map(j=>wheel(.94,.199,Math.PI/4+j*Math.PI/2)),0x949d9c);
        const tire=(a,b)=>p(k*a,side*1.42+b,.01);
        quad(tire(.66,-.16),tire(.926,-.16),p(k*.926,side*1.42-.32,.32),p(k*.66,side*1.42-.32,.32),0x222323);
        quad(tire(.66,.16),tire(.926,.16),p(k*.926,side*1.42+.32,.32),p(k*.66,side*1.42+.32,.32),0x222323);
      }
    });
  }

  // A gently pitched, silver-edged photovoltaic shell per row. Each canopy
  // closes with two semicircular ends and sits on repeated T-shaped piers.
  function canopy(row, i) {
    const {count,half,spans,centers,walk} = row;
    const z = v => 3.99 + i*.094 + v*.094;
    const cellColors = [0x48456d,0x494d78,0x444773,0x52537a];
    const cell = j => cellColors[(j+i) % cellColors.length];
    const rim = (a, b) => {
      const top = (p,h) => [p[0],p[1],p[2]+h];
      quad(a,b,top(b,-.205),top(a,-.205),metal);
      quad(top(a,-.205),top(b,-.205),top(b,-.30),top(a,-.30),dark);
    };
    for(let j=0; j<2*count; j++) {
      const a=spans[j], b=spans[j+1];
      const band = (v,w,d,color) => quad(a(v,z(v)+d),a(w,z(w)+d),b(w,z(w)+d),b(v,z(v)+d),color);
      // Anti-glare panels keep the four violet arcs distinct in the low
      // evening sun. Leave a highlight on the aluminum frames only.
      withFinish(4, () => {
        for(let k=0; k<4; k++) band(half*(k*.5-1),half*(k*.5-.5),0,cell(j+3*k));
      });
      withFinish(7, () => {
        for(let k=-1; k<=1; k++) band(half*k*.5-.021,half*k*.5+.021,.014,0x858fac);
        for(const s of [-1,1]) {
          const u=s*half;
          rim(a(u,z(u)),b(u,z(u)));
          band(u,u-.125*s,.016,pearl);
        }
        quad(a(-half,z(-half)+.018,-.027),a(half,z(half)+.018,-.027),
          a(half,z(half)+.018,.027),a(-half,z(-half)+.018,.027),0xabb2be);
        band(-half,half,-.30,0xb6b9b3);
      });
    }
    for(const end of [-1,1]) {
      const at=spans[end<0?0:spans.length-1];
      const cap = (t,r,delta=0) => at(r*Math.cos(t),z(r*Math.cos(t))+delta,end*r*Math.sin(t));
      const n=14;
      for(let j=0; j<n; j++) {
        const a=j*Math.PI/n, b=(j+1)*Math.PI/n;
        withFinish(4, () => tri(at(0,z(0)),cap(a,half),cap(b,half),cell(j>>2)));
        withFinish(7, () => {
          rim(cap(a,half),cap(b,half));
          quad(cap(a,half,.016),cap(b,half,.016),cap(b,half-.125,.016),cap(a,half-.125,.016),pearl);
          tri(at(0,z(0)-.30),cap(a,half,-.30),cap(b,half,-.30),0xb6b9b3);
        });
      }
    }
    // Bay dividers and cantilever supports share the same stations so no
    // stanchion can land in a parking bay or narrow the crossing aisle.
    const bays = Math.ceil(count/3);
    const supports = new Set(Array.from({length:bays+1},(_,j)=>Math.round(j*count/bays)));
    for(let j=0; j<=count; j++) {
      const q = spans[2*j], u=q(0,0), v=q(0,0,1);
      const a = Math.atan2(v[1]-u[1],v[0]-u[0]);
      flat(u[0],u[1],.104,5.7,stripe,a,.18);
      if(!supports.has(j))continue;
      const [x,y]=q(2.79,0);
      withFinish(7, () => {
        slab(x,y,.51,.53,.16,.50,bronze,a);
        slab(x,y,.24,.32,.66,z(2.79)-.98,metal,a);
        for (const s of [-1,1]) {
          const p=(w,h)=>q(w,z(w)+h,.11*s);
          quad(p(-half+.22,-.30),p(half-.22,-.30),p(half-.22,-.72),p(-half+.22,-.46),edge);
          quad(p(2.64,-1.54),p(2.64,-1.79),p(.89,-.59),p(1.23,-.59),metal);
        }
        quad(q(2.64,z(2.64)-1.79,-.11),q(2.64,z(2.64)-1.79,.11),
          q(.89,z(.89)-.59,.11),q(.89,z(.89)-.59,-.11),metal);
        quad(q(-half+.22,z(-half+.22)-.46,-.11),q(-half+.22,z(-half+.22)-.46,.11),
          q(half-.22,z(half-.22)-.72,.11),q(half-.22,z(half-.22)-.72,-.11),edge);
      });
      const [lx,ly]=q(-1.93,0);
      slab(lx,ly,.78,.151,z(-1.93)-.527,.085,amber,a);
      lampPool(lx,ly,4.53,.78);
      lampPool(x,y,2.88,.64);
    }
    for(let j=0; j<count; j++){
      if(i && j%2 && j>1 && j<count-2 && Math.abs(j-walk)>1) {
        const [x,y]=centers[j](-half-4.75,0), [u,v]=centers[j](-half-4.75,0,1);
        flat(x,y,1.98,.093,0xc8beab,Math.atan2(v-y,u-x),.174);
      }
      if(j!==walk && variation(j+i*167)>.32) parked(centers[j],j+i*271);
    }
  }

  // Green strips separate the aisles. Interpolate each outer edge against
  // the *next* arc so the drive remains wide enough as the curves fan apart.
  function median(row, next, i) {
    const n = row.count, a=row.half+.48;
    // Bend the path to the next clear stall, keeping the end caps fixed.
    const here = (row.walk+.5)/n, there = (next.walk+.5)/next.count;
    const bias = (there - (.035+here*.93)) / Math.sin(Math.PI*here);
    const sample = j => {
      const t = j/n, inside = row.frame(t);
      const left = inside(a,0);
      const right = next.frame(.035+t*.93+bias*Math.sin(Math.PI*t))(-next.half-9.4,0);
      const dx=right[0]-left[0],dy=right[1]-left[1];
      const taper=Math.sqrt(1-.996*Math.max(0,1-Math.min(j,n-j)/2)**2);
      const curbFraction=Math.min(.25,.237/(Math.hypot(dx,dy)*taper));
      return (v,h,inset=false) => {
        if(inset)v=v?1-curbFraction:curbFraction;
        const f=.5+(v-.5)*taper;
        return [left[0]+f*dx,left[1]+f*dy,h];
      };
    };
    const section=(p,q)=>{
      withFinish(2,()=>quad(p(0,.282),p(1,.282),q(1,.282),q(0,.282),i%2?0x657346:0x758450));
      withFinish(3,()=>{
        for(const s of [0,1]) {
          quad(p(s,.296),q(s,.296),q(s,.296,true),p(s,.296,true),edge);
          quad(p(s,.296),q(s,.296),q(s,.16),p(s,.16),bronze);
        }
      });
    };
    for(let j=0; j<n; j++){
      if(j===row.walk)continue;
      const p=sample(j), q=sample(j+1);
      // Extra sections keep the rounded ends smooth next to the driveway.
      const cuts = j===0 ? [.025,.09,.20,.39,.65] :
        j===n-1 ? [.35,.61,.80,.91,.975] : j===1 || j===n-2 ? [.5] : [];
      let previous=p;
      for (const t of cuts) {
        const current=sample(j+t);
        section(previous,current);
        previous=current;
      }
      section(previous,q);
      if(j===0 || j===row.walk+1) quad(p(0,.293),p(1,.293),p(1,.16),p(0,.16),edge);
      if(j===n-1 || j===row.walk-1) quad(q(0,.293),q(1,.293),q(1,.16),q(0,.16),edge);
      const plants=7;
      for(let k=0; k<plants; k++) {
        const seed=i*367+j*7.1+k, off=.12+.77*variation(seed);
        const x=p(off,.27),y=q(off,.27);
        const f=(k+.3)/plants;
        shrub(x[0]+(y[0]-x[0])*f,x[1]+(y[1]-x[1])*f,.27,
          1.37+variation(seed+13),.67+.55*variation(seed+9),k===2?2:0);
      }
      if(j%3===1) {
        const [x,y]=p(.75,0);
        slab(x,y,.162,.162,.26,.68,bronze);
        slab(x,y,.158,.158,.94,.142,amber);
        slab(x,y,.217,.217,1.082,.07,dark);
        lampPool(x,y,2.63,.97);
      }
    }
    const p = sample(row.walk), q=sample(row.walk+1);
    return [0,1].map(d=>[(p(d,0)[0]+q(d,0)[0])/2,(p(d,0)[1]+q(d,0)[1])/2]);
  }

  let start=point(1220,1000);
  for(let i=0; i<rows.length; i++) {
    const row=rows[i],next=rows[i+1];
    canopy(row,i);
    const aisle=row.centers[row.walk], front=aisle(-row.half-.16,0);
    crosswalk(start,front);
    const rear=aisle(row.half+.48,0);
    link(front[0],front[1],rear[0],rear[1],2.42,edge,.186);
    if(next) {
      const [from,to]=median(row,next,i);
      link(from[0],from[1],to[0],to[1],2.42,edge,.186);
      start=to;
    }
  }
}
