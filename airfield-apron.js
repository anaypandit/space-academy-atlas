// The four aprons follow the distinct curved outlines on the Texas plan.
// Dimensions of fittings and markings are in metres. Locations refer to
// the 2554 × 1436 plan, with the courtyard centre as the shared origin.
export function apron(api) {
  const {T, tri, quad, disk, link, connect, oval, withFinish,
    atelier, lampPool, motorcar, signage, marks} = api;
  const scale = .58;
  const plan = (x, y) => [(x - 1237) * scale, (y - 779) * scale];
  const rad = Math.PI / 180;
  const apronZ = .18, yellow = 0xf6be52;
  const asphalt = fn => withFinish(4, fn);
  const metal = fn => withFinish(7, fn);
  const paint = fn => withFinish(9, fn);
  const warm = fn => withFinish(11, fn);

  // Recessed lights sit in a shallow metal bezel. Ground spill is blended
  // by the shared light map so it fades when the user switches to daylight.
  function inset(x, y, z, radius, intensity, size=1) {
    const circle=(r,d)=>oval(x,y,r*size,r*size,z+d,0,10);
    metal(() => {
      connect(circle(.365,.006),circle(.316,.043),0x766551);
      connect(circle(.316,.043),circle(.248,.043),0xc5ac85);
    });
    warm(() => {
      connect(circle(.248,.043),circle(.207,.092),0xffbe4e);
      connect(circle(.207,.092),circle(0,.099),0xffdc89);
    });
    lampPool(x, y, radius, intensity);
    lampPool(x, y, 1.12*size, .77);
  }

  function tone(a,b,t) {
    const mix=s=>Math.round((a>>s&255)*(1-t)+(b>>s&255)*t);
    return mix(16)<<16|mix(8)<<8|mix(0);
  }

  // Each asphalt lift is clipped to the actual apron perimeter. Neighbouring
  // courses vary a little in colour and a broader change follows drainage.
  // This keeps the joints visible without putting a tiled grid on the pads.
  function surface(edge,z,palette,grade) {
    const across=p=>p.y+grade*p.x;
    const t=edge.map(across),lo=Math.min(...t),hi=Math.max(...t);
    const count=Math.ceil((hi-lo)/4.2);
    function clip(path,limit,dir) {
      const points=[];
      for (let i=0;i<path.length;i++) {
        const a=path[i],b=path[(i+1)%path.length];
        const d=(across(a)-limit)*dir,e=(across(b)-limit)*dir;
        if(d>=0)points.push(a);
        if(d*e<0)points.push(a.clone().lerp(b,d/(d-e)));
      }
      return points;
    }
    const boundary=i=>lo+(hi-lo)*i/count;
    for(let i=0;i<count;i++) {
      const course=clip(clip(edge,boundary(i),1),boundary(i+1),-1);
      const f=(i+.5)/count;
      const sun=.43+.24*Math.sin(f*5-.65)+.17*f+.032*Math.cos(i*2.211);
      const color=tone(palette[0],palette[1],sun);
      const points=course.map(p=>[p.x,p.y,z]);
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(course,[])) {
        tri(points[a],points[b],points[c],color);
      }
    }
  }

  // Cubic segments keep the noses of the aircraft stands round even at
  // eye level. Uniform distance sampling keeps the edge lights evenly spaced.
  function island(palette, start, segments, {stripe, spacing, end, grade=0, z=apronZ}) {
    const vector = (x,y) => new T.Vector2(...plan(x,y));
    let a = vector(...start);
    const edge = [];
    for (const [x1,y1,x2,y2,x3,y3] of segments) {
      const curve = new T.CubicBezierCurve(a, vector(x1,y1), vector(x2,y2), vector(x3,y3));
      const count = Math.max(7, Math.ceil(curve.getLength()/2.8));
      for (let i = 0; i < count; i++) edge.push(curve.getPoint(i/count));
      a = curve.v3;
    }
    const top=edge.map(({x,y})=>[x,y,z]);
    asphalt(() => {
      surface(edge,z,palette,grade);
      connect(edge.map(({x,y})=>[x,y,.138]),top,palette[0]);
    });
    // Mitred joins avoid pinholes on the tight end curves. The paved edge
    // has a narrow dark shoulder, a pale stripe and a sealed inner joint.
    const sign = Math.sign(T.ShapeUtils.area(edge));
    const inward=edge.map((p,i)=>{
      const v=edge[(i+1)%edge.length].clone().sub(edge[(i+edge.length-1)%edge.length]).normalize();
      return new T.Vector2(-v.y*sign,v.x*sign);
    });
    const rim=(d,h)=>edge.map(({x,y},i)=>[x+d*inward[i].x,y+d*inward[i].y,z+h]);
    const width = stripe===yellow ? .466 : spacing ? .299 : .223;
    const band=(d0,d1,h,color)=>connect(rim(d0,h),rim(d1,h),color);
    asphalt(()=>band(.006,width+.37,.004,tone(palette[0],0x302929,.32)));
    paint(()=>{
      band(.115,width+.115,.011,stripe);
      band(width+.226,width+.28,.012,tone(palette[1],stripe,.42));
    });
    let next = spacing ? spacing/2 : Infinity;
    for (let i = 0; i < edge.length; i++) {
      const a = edge[i], b = edge[(i+1)%edge.length], distance = a.distanceTo(b);
      while (next < distance) {
        const {x,y}=a.clone().lerp(b,next/distance).addScaledVector(inward[i],.279);
        if (y < (end - 779)*scale) inset(x,y,z+.012,2.82,.48);
        next += spacing;
      }
      next -= distance;
    }
  }

  island([0x604344,0x956962], [1258,661], [
    [1259,588,1244,487,1263,432],
    [1277,390,1307,360,1348,362],
    [1404,362,1444,417,1442,485],
    [1440,563,1370,620,1327,663],
    [1300,690,1292,712,1273,709],
    [1258,707,1258,686,1258,661]
  ], {stripe:0xc09870, spacing:10.8, end:646, grade:.16});
  island([0x453b3c,0x66504c], [1261,661], [
    [1260,595,1271,552,1313,552],
    [1343,552,1358,573,1357,599],
    [1356,637,1312,672,1294,696],
    [1276,718,1261,700,1261,661]
  ], {stripe:0x9c8f7e, grade:.16, z:.188});
  island([0x706368,0xa5958c], [1092,596], [
    [1094,554,1127,521,1165,522],
    [1202,523,1220,549,1220,581],
    [1220,615,1219,661,1212,694],
    [1205,718,1175,700,1153,677],
    [1118,647,1090,638,1092,596]
  ], {stripe:yellow, grade:.364});
  island([0x493d42,0x735c55], [1060,741], [
    [1061,704,1090,689,1112,698],
    [1138,710,1168,726,1169,753],
    [1168,777,1139,787,1100,786],
    [1072,785,1060,764,1060,741]
  ], {stripe:0xb39269, grade:-.252});
  island([0x815e58,0xad8775], [1056,882], [
    [1058,831,1088,807,1131,808],
    [1169,804,1186,819,1172,860],
    [1157,901,1135,933,1099,932],
    [1071,931,1054,908,1056,882]
  ], {stripe:0xc7a27e, grade:-.037});

  // Offset landing circle and its rotated letter, as seen from above.
  const [hx,hy] = plan(1302,621), radius = 35*scale;
  const heli = atelier(hx, hy, 19*rad);
  paint(() => {
    const circle=(d)=>oval(hx,hy,radius+d,radius+d,.202,0,80);
    connect(circle(-.33),circle(.33),0x674f43);
    connect(circle(.39),circle(.47),0xbb9164);
    for(const k of [-1,1]){
      heli.pad(9*scale*k,0,3.05*scale,25*scale,.204,0xfffbeb);
    }
    heli.pad(0,0,14.95*scale,3*scale,.204,0xfffbeb);
  });
  oval(hx,hy,radius,radius,0,0,16).forEach(([x,y],i)=>{
    const quarter=i%4===0;
    inset(x,y,.202,quarter?3.54:3.13,quarter?.69:.55,quarter?1.28:1.16);
    const lane=atelier(x,y,i*Math.PI/8);
    paint(()=>lane.pad(-.79,0,.56,.165,.203,0xc49d67));
  });

  // Low service cabinets between adjacent parking bays, beside the pillars.
  function cabinet(frame,u,v) {
    const {box,xy} = frame;
    marks.push([...xy(u,v),1.25,1.28,.71]);
    metal(() => {
      box(u,v,1.36,1.02,apronZ,.15,0x5e6265);
      box(u,v,1.26,.98,.33,1.05,0xdedcce);
      box(u,v,1.34,1.06,1.38,.08,0xa7aaae);
      box(u,v+.498,.054,.033,.35,1.02,0x878589);
    });
    paint(() => {
      for (const k of [-1,1]) {
        box(u+.09*k,v+.518,.04,.06,.92,.16,0x38393a);
        for (let i=0; i<4; i++) box(u+.325*k,v+.499,.43,.031,.49+i*.081,.023,0x404247);
      }
    });
  }

  // Carrier frames and individual dark photovoltaic modules follow a
  // shallow arched cross-section. Trim each strip to the rounded ends.
  function shade(x,y,heading,length,width,pitch) {
    const small = !pitch;
    const half = length*scale/2, r = width*scale/2, run = half-r;
    const frame = atelier(...plan(x,y),heading*rad);
    const {p,xy,box,beam} = frame;
    const height = small ? 5.34 : 6.75;
    const roof = (u,v,d=0) => p(u,v,height - .26*(v/r)**2 - .013*v + d);
    const rows = small ? 8 : 12;
    // Extra samples at the ends make the top, underside and trim meet
    // exactly, including the very shallow last few centimetres of each arc.
    const rowsAt = [0,.08,.28,.59,...Array.from({length:rows-1},(_,i)=>i+1),
      rows-.59,rows-.28,rows-.08,rows];
    const cross = rowsAt.map(i=>i*2/rows-1);
    const span = (radius,t) => run+radius*Math.sqrt(Math.max(0,1-t*t));
    const border = (n,d) => {
      const result = [];
      for (const side of [1,-1]) {
        for (const t of cross) result.push(roof(side*span(n,t),side*n*t,d));
      }
      return result;
    };
    const bottom = border(r-.14,-.37), lip = border(r,-.22);
    const edge = border(r,0), inner = border(r-.24,0);
    metal(() => {
      connect(bottom,lip,0xd8d7d3);
      connect(lip,edge,0xbac1c4);
      connect(edge,inner,0xf5f3eb);
    });
    withFinish(18, () => connect(border(r+.005,-.193),border(r+.005,-.082),0xffe6bf));

    // Each row is a ruled surface between the circular ends. The inset
    // panel joints expose the lighter backing sheet directly below.
    const radius = r-.24;
    const columns = Math.round(half/2.06);
    const widthPerCell = (half-.24)/columns;
    // The short western shades turn into the afternoon sun. A lower-gloss
    // coating keeps their cell pattern visible even at that grazing angle.
    const cells = small ? [0x605e81,0x575c7d,0x676785,0x5b607e]
      : [0x686d92,0x5c638a,0x6e7598,0x656a90];
    for (let j=0; j<cross.length-1; j++) {
      const t0 = cross[j], t1 = cross[j+1];
      const v0 = t0*radius, v1 = t1*radius;
      const a = span(radius,t0), b = span(radius,t1);
      metal(() => {
        quad(roof(-a,v0),roof(a,v0),roof(b,v1),roof(-b,v1),0x9daabd);
        const underside = (side,t)=>roof(side*span(r-.14,t),t*(r-.14),-.37);
        quad(underside(-1,t0),underside(1,t0),underside(1,t1),underside(-1,t1),0xb7b8b5);
      });
      const start = v0+(Number.isInteger(rowsAt[j])?.034:0);
      const stop = v1-(Number.isInteger(rowsAt[j+1])?.034:0);
      const count = 1+Math.floor((Math.min(a,b)-.65)/widthPerCell);
      const limit = v => a + (b-a)*(v-v0)/(v1-v0) - .065;
      const cellCorner = (i,v) => roof(Math.abs(i)===count ? Math.sign(i)*limit(v) : i*widthPerCell,v,.041);
      withFinish(small?9:13, () => {
        for (let i=-count; i<count; i++) {
          const u0 = i===-count ? i : i+.017, u1 = i+1===count ? i+1 : i+1-.017;
          const cell = cells[Math.abs(Math.floor(rowsAt[j])*17+Math.floor(i/3)*7+i*i)%4];
          quad(cellCorner(u0,start),cellCorner(u1,start),cellCorner(u1,stop),cellCorner(u0,stop),cell);
        }
      });
      if(stop-start>.44)paint(()=>{
        for(const t of [.333,.667]){
          const v=start+(stop-start)*t;
          const w=limit(v)-.024;
          quad(roof(-w,v-.006,.049),roof(w,v-.006,.049),
            roof(w,v+.006,.049),roof(-w,v+.006,.049),0x7c81a0);
        }
      });
    }
    const supports = small ? [-.72*half,.72*half] : [-1.5,-.5,.5,1.5].map(v=>v*pitch*scale);
    marks.push([...xy(0,0),half*1.39,r*1.52,.44,heading*rad]);
    metal(() => {
      box(0,0,half*2-1.8,.53,height-.72,.37,0x8f969a);
      for (const u of supports) {
        const [cx,cy] = xy(u,0);
        disk(cx,cy,.51,.51,apronZ,.31,0x8c8479,0,0xb7b5ad,10);
        disk(cx,cy,.295,.295,.49,height-1.14,0xeeeae0,0,0xc0c4cc,10);
        disk(cx,cy,.337,.337,.49,.44,0x4a4c51,0,0x767875,10);
        paint(()=>disk(cx,cy,.344,.344,.659,.134,yellow,0,0xc1833c,10));
        marks.push([cx,cy,1.1,1.1,.66]);
        lampPool(cx,cy,3.2,.39);
        for (const k of [-1,1]) {
          const reach = Math.sqrt(r*r-Math.max(0,Math.abs(u)+.95-run)**2)*.79;
          beam([u,0,height-1.79],[u,k*reach,height-.637],.132,0xd2d3ce);
          beam([u,0,height-1.59],[u+k*2,0,height-.63],.10,0xc8cbc7);
          // Downward-facing luminaires hang from the end of each cross brace.
          const v=k*reach;
          box(u,v,1.58,.36,height-.766,.173,0x575e65);
          box(u,v,1.51,.319,height-.782,.066,0xd9dad1);
          warm(()=>{
            box(u,v,1.37,.233,height-.8,.036,0xffc060);
            frame.pad(u,v,1.37,.233,height-.8,0xffc060);
          });
          marks.push([...xy(u,v+k*1.11),3.26,4.68,.35,heading*rad,1]);
        }
      }
    });
    cabinet(frame,supports[0],1.48);
    if (!small) cabinet(frame,supports[2],-1.48);
  }

  // The front edge of each parking bay is left open.
  function bay(frame,x,y,w,d,side=1) {
    paint(() => {
      const stripe=(u,v,a,b)=>{
        frame.pad(u,v,a+.132,b+.132,.188,0x655039);
        frame.pad(u,v,a,b,.195,yellow);
      };
      for (const k of [-1,1]) {
        stripe(x+k*w/2,y,.231,d);
        stripe(x+k*(w/2-.61),y+side*d/2,1.451,.231);
      }
      stripe(x,y-side*d/2,w,.231);
      stripe(x,y+side*d*.32,1.58,.244);
      stripe(x,y+side*d*.41,.244,d*.181);
    });
  }
  for (const [x,y,angle,length,width,pitch,side] of [
    [1289,477,-88,125,22,37,-1],
    [1353,452,-74,155,22,48,1],
    [1395,517,-57,118,22,34,1],
    [1102,723,18,51,14,0,1],
    [1095,754,13,51,14,0,1]
  ]) {
    shade(x,y,angle,length,width,pitch);
    const frame = atelier(...plan(x,y),angle*rad);
    for (const i of pitch ? [-1,0,1] : [0]) {
      bay(frame,i*pitch*scale,0,pitch ? 17.5 : 14,pitch ? 15.2 : 11.1,side);
    }
  }
  bay(atelier(...plan(1096,886),90*rad),0,0,29,31);
  bay(atelier(...plan(1118,842),90*rad),0,0,19.3,23);
  const utility = atelier(...plan(1148,563),-20*rad);
  for (const u of [-22,0,22]) bay(utility,u*scale,0,12,15,1);
  for (const u of [-23,23]) for (const v of [51,78]) bay(utility,u*scale,v*scale,12,14.5,-1);
  paint(() => {
    utility.pad(0,26*scale,128*scale,.492,.188,0x655039);
    utility.pad(0,26*scale,128*scale,.309,.195,yellow);
  });

  // Two modular service buildings between the four small landing spots.
  // Their doors and windows face the apron, with a loading side opposite.
  function office(x,y,heading,length,width,light) {
    const {box,xy,p,beam} = atelier(x,y,heading);
    const h = light ? 3.42 : 3.04;
    const finish = light ? 0xd9d9da : 0x33363f;
    const trim = light ? 0x59809a : 0xc4bfaf;
    const frame=light?0x5c6268:0x252c31;
    const extent = length/2, d = width/2;
    marks.push([x,y,length*.78,width*.96,.89,heading]);
    metal(() => {
      box(0,0,length+.16,width+.16,apronZ,.24,0x898582);
      box(0,0,length,width,.42,h-.48,finish);
      box(0,0,length+.24,width+.25,h-.06,.21,0xadadab,light?0xede9dc:0x9da2a8);
      for (let u=-extent+.13; u<extent; u+=.42) {
        box(u,0,.062,width+.04,h+.15,.054,light?0xd4d2cc:0x83878b);
        box(u,-d,.06,.09,.42,h-.49,finish);
      }
      for (const k of [-1,1]) {
        box(k*(extent-.12),0,.23,width+.1,.42,h-.48,finish);
        box(0,d*k,length,.087,h-.51,.16,trim);
      }
      box(extent*.48,d+.07,1.27,.19,apronZ,2.48,0x1d2730);
      box(extent*.48,d+.176,1.12,.04,apronZ,2.41,0xd2d0c6);
      box(extent*.48-.42,d+.24,.046,.13,1,.38,0x8b8b7f);
      box(extent*.48,d+.47,2,.94,h-.32,.11,trim);
      box(extent*.48,d+.47,1.7,.89,apronZ,.13,0xb1a799);
      box(extent*.48,d+.208,.75,.04,1.43,.827,frame);
      box(extent*.48,d+.212,.869,.04,.365,.274,0xa3a49f);
      for(const k of [-1,1]){
        beam([extent*.48+k*.887,d,h-.646],[extent*.48+k*.887,d+.77,h-.279],.029,frame);
        box(k*(extent-.17),-d-.078,.119,.167,.395,h-.435,frame);
      }
    });
    withFinish(13,()=>box(extent*.48,d+.227,.643,.039,1.486,.716,0x526477));
    warm(() => box(extent*.48,d+.89,1.58,.044,h-.33,.075,0xffc060));
    lampPool(...xy(extent*.48,d+1),2.7,.52);

    // Recessed roller shutter, loading sill and louvered equipment bay.
    // The end grilles have open slats with a black plenum behind.
    const loading=-extent*.377, rear=-d-.1;
    const shutterTop=h-.668, shutterH=shutterTop-.326;
    const shutter=light?0xb8babc:0x585d64;
    metal(()=>{
      box(loading,rear,2.74,.167,.322,shutterH+.222,frame);
      box(loading,rear-.093,2.46,.05,.337,shutterH,shutter);
      box(loading,rear-.145,2.91,.323,shutterTop,.259,trim);
      box(loading,rear-.154,2.61,.123,.343,.102,frame);
      box(loading,rear-.381,2.85,.85,apronZ,.15,0xaaa595);
      box(loading,rear-.799,2.683,.068,apronZ,.152,yellow);
      for(const k of [-1,1]){
        box(loading+k*1.263,rear-.128,.081,.096,.342,shutterH,trim);
        box(loading+k*.691,rear-.153,.24,.082,.587,.073,frame);
      }
      const count=Math.round(shutterH/.2);
      for(let i=1;i<count;i++){
        const level=.333+i*shutterH/count;
        quad(p(loading-1.221,rear-.12,level),p(loading+1.221,rear-.12,level),
          p(loading+1.221,rear-.145,level+.033),p(loading-1.221,rear-.145,level+.033),frame);
      }
      const unit=extent*.451;
      box(unit,rear,1.849,.176,1.205,1.238,frame);
      box(unit,rear-.113,1.735,.097,1.277,1.098,0x272d33);
      box(unit,rear-.13,2.019,.416,2.453,.102,trim);
      for(let i=0;i<9;i++){
        const level=1.264+i*.124;
        quad(p(unit-.839,rear-.248,level),p(unit+.839,rear-.248,level),
          p(unit+.839,rear-.164,level+.091),p(unit-.839,rear-.164,level+.091),shutter);
      }
      for(const k of [-1,1]){
        const x=k*extent;
        box(x,0,.148,1.291,1.349,.886,frame);
        box(x+.077*k,0,.08,1.184,1.391,.783,0x292f33);
        for(let i=0;i<6;i++){
          const level=1.403+i*.124;
          quad(p(x+.211*k,-.567,level),p(x+.211*k,.567,level),
            p(x+.12*k,.567,level+.099),p(x+.12*k,-.567,level+.099),shutter);
        }
        for(const side of [-1,1])box(x,side*(d-.087),.128,.133,.398,h-.427,trim);
      }
    });
    warm(()=>box(loading,rear-.318,1.872,.081,shutterTop+.035,.073,0xffc060));
    marks.push([...xy(loading,rear-.99),2.55,2.11,.43,heading,1]);
    if (light) {
      withFinish(13, () => box(-extent*.28,d+.03,length*.55,.11,1.35,1.09,0x526277));
      metal(() => {
        for(let i=0;i<6;i++) box(-extent*.28+length*.11*(i-2.5),d+.102,.076,.08,1.35,1.10,0x222733);
        box(-extent*.28,d+.17,length*.575,.36,1.27,.084,0x788087);
        box(-extent*.28,d+.17,length*.575,.36,2.44,.084,0x788087);
      });
    } else {
      signage('USSA',...xy(-extent*.29,d+.071),1.91,3.98,.85,heading,0xf8eee4);
      signage('HOUSTON',...xy(-extent*.29,d+.071),1.13,3.91,.38,heading,0xf8eee4);
    }
  }
  office(...utility.xy(0,49*scale),70*rad,10.5,4.75,false);
  office(...utility.xy(0,74*scale),70*rad,14.7,5.3,true);
  office(...plan(1189,668),-20*rad,12.4,3.7,true);
  for (const [u,v] of [[-3.42,25.21],[-3.42,26.69],[-4.04,40.15],[3.96,45.52]]) {
    cabinet(atelier(...utility.xy(u,v),(u<0?70:-110)*rad),0,0);
  }
  const van=atelier(...utility.xy(9*scale,26*scale),-110*rad);
  motorcar(...van.xy(0,0),apronZ,-110*rad,0xd4d6d4,true);
  metal(()=>{
    van.box(0,0,.76,1.14,2.53,.095,0x596371);
    van.box(0,.24,1.53,.236,2.615,.079,0x4e5960);
    for(const k of [-1,1]){
      // Follow the curved flank of the shared van body above its wheels.
      const stripe=(a,b,low,high,color)=>quad(
        van.p(k*a*1.03,-1.92,low),van.p(k*a*1.04,1.67,low),
        van.p(k*b*1.04,1.67,high),van.p(k*b*1.03,-1.92,high),color);
      stripe(.998,1.004,.885,.915,0x415562);
      stripe(1.004,.963,.915,.965,yellow);
      van.box(.988*k,1.454,.036,.092,.887,1.576,0x1b2229);
      van.box(.988*k,-1.202,.036,.097,.887,1.576,0x1b2229);
      van.box(.982*k,.306,.023,.437,1.012,.055,0xb1b3b2);
      van.box(1.097*k,.87,.139,.213,1.503,.243,0x252a31);
      van.box(1.102*k,.757,.11,.021,1.519,.207,0xadb3ba);
      van.box(k*.597,-2.465,.378,.047,1.085,.062,0x9b2b21);
      warm(()=>van.box(.561*k,.24,.34,.185,2.689,.099,0xffc060));
    }
    van.beam([-.316,-2.477,1.014],[.249,-2.477,1.246],.022,0x20272b,5);
    van.beam([-.047,-2.49,1.196],[.598,-2.49,1.31],.019,0x20272b,5);
  });

  // Tow tractors. The rounded counterweights sit above the wheel wells, with
  // a low, open step between the two axles on each side of the cab.
  function tug(x,y,angle,z,body) {
    const {box,xy,p,beam,pad} = atelier(x,y,angle);
    const close=z<apronZ;
    const black=0x202428, rubber=0x17181b, steel=0x969fa1;
    const top=tone(body,0xfff8ed,.32), trim=tone(body,0x394350,.25);
    const point=(u,v,h)=>p(u,v,z+h);
    const rod=(a,b,r,c)=>beam([a[0],a[1],a[2]+z],[b[0],b[1],b[2]+z],r,c,5);
    function skin(u,v,profile,color) {
      let prev;
      for (const [w,d,corner,h,c=color,shift=0] of profile) {
        const ring=[];
        for(const [a,b,j] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
          const n=close?2:1;
          for(let i=0;i<=n;i++){
            const t=(j+i/n)*Math.PI*.5;
            ring.push(point(u+shift+a*(w*.5-corner)+corner*Math.cos(t),
              v+b*(d*.5-corner)+corner*Math.sin(t),h));
          }
        }
        if(prev)connect(prev,ring,c);
        prev=ring;
      }
      for(let i=1;i<prev.length-1;i++)tri(prev[0],prev[i],prev[i+1],color);
    }
    marks.push([x,y,3.05,1.51,.88,angle],[x,y,2.2,1.16,.97,angle]);
    paint(() => {
      skin(0,0,[[2.99,1.32,.17,.19],[3.21,1.32,.19,.29],[3.21,1.32,.19,.6]],black);
      skin(0,0,[[1.26,1.67,.07,.255],[1.29,1.76,.08,.329],[1.24,1.71,.065,.37]],0x343a3e);
      box(0,0,1.2,1.37,z+.37,.225,black);
      for (const k of [-1,1]) {
        for(const v of [.717,.769,.821])pad(0,v*k,1.12,.02,z+.374,steel);
        box(0,k*.676,1.17,.04,z+.44,.07,0x778081);
      }
    });
    metal(() => {
      skin(0,0,[[3.25,1.52,.18,.567],[3.36,1.66,.18,.645,trim],[3.36,1.66,.18,.755,body]],body);
      skin(-1.065,0,[[1.24,1.72,.13,.744],[1.24,1.72,.13,.939,body],
        [1.14,1.63,.16,1.027,body],[1.027,1.56,.15,1.049,top]],top);
      skin(1.204,0,[[.95,1.7,.12,.744],[.95,1.7,.12,.908,body],
        [.859,1.61,.145,.973,body,-.031],[.667,1.51,.12,1.032,top,-.065]],top);
      // Rounded canopy with a rubber drip edge and three pressed ridges.
      skin(.039,0,[[1.76,1.69,.19,1.875],[1.81,1.77,.19,1.909,black],
        [1.8,1.77,.19,1.956,body],[1.628,1.625,.16,2.012,top]],top);
      for(const v of [-.48,0,.48])box(.11,v,1.16,.051,z+2.01,.015,body);
      disk(...xy(-.39,.49),.11,.11,z+2.011,.065,black,0,black,10);
      for (const k of [-1,1]) {
        rod([-.515,.738*k,.884],[-.648,.728*k,1.92],.063,trim);
        rod([-.264,.761*k,.76],[-.493,.761*k,1.23],.022,steel);
        rod([-.493,.761*k,1.23],[-.55,.743*k,1.23],.021,steel);
        rod([.948,.731*k,.94],[.723,.724*k,1.924],.058,black);
        rod([.849,.745*k,1.359],[.815,.965*k,1.422],.017,black);
        box(.789,.973*k,.07,.138,z+1.374,.216,black);
        box(.75,.973*k,.012,.113,z+1.396,.167,steel);
        box(-1.312,.864*k,.44,.013,z+.833,.047,0xe8a038);
        box(1.38,.852*k,.29,.021,z+.812,.065,0xdf9d3d);
        // Dark shock strip and diagonal warning paint on both ends.
        skin(k*1.585,0,[[.219,1.646,.091,.281],[.302,1.729,.104,.34],
          [.302,1.729,.104,.565],[.245,1.68,.103,.59]],0x383d40);
        for(const side of [-1,1]){
          const at=(v,h)=>point(k*1.742,side*v,h);
          quad(at(.219,.37),at(.707,.37),at(.707,.546),at(.219,.546),yellow);
          for(let i=0;i<3;i++){
            const v=.221+.157*i;
            const q=(v,h)=>point(k*1.748,side*v,h);
            quad(q(v,.37),q(v+.078,.37),q(v+.16,.546),q(v+.082,.546),black);
          }
        }
        box(1.678,k*.532,.065,.337,z+.657,.226,black);
        box(1.711,k*.526,.017,.276,z+.702,.148,steel);
        box(-1.682,k*.533,.045,.311,z+.747,.161,black);
        box(-1.71,k*.508,.022,.188,z+.773,.107,0xd3392c);
        box(-1.71,k*.639,.023,.059,z+.773,.107,0xe39629);
        box(k*1.687,0,.04,.638,z+.661,.229,black);
        for(let i=0;i<4;i++)box(k*1.712,0,.023,.562,z+.687+i*.053,.016,0x6d797a);
      }
      // Rear tow clevis and pin.
      for(const h of [.306,.479])box(-1.784,0,.27,.245,z+h,.051,steel);
      disk(...xy(-1.849,0),.039,.039,z+.296,.265,black,0,steel,8);
      for(let i=0;i<6;i++)pad(-1.435+i*.095,0,.048,.69,z+1.053,0x465057);
    });
    withFinish(10,()=>{for(const k of [-1,1])box(1.723,k*.525,.018,.228,z+.721,.098,0xfff6cf)});
    warm(() => disk(...xy(-.39,.49),.082,.082,z+2.075,.131,0xffac28,0,0xffd867,10));
    withFinish(13, () => {
      for(const k of [-1,1]){
        quad(point(.927,0,1.014),point(.927,.718*k,1.014),point(.722,.718*k,1.893),point(.722,0,1.893),0x667b8f);
      }
    });
    paint(() => {
      rod([.926,0,1],[.713,0,1.911],.021,black);
      rod([.936,-.47,1.038],[.886,.053,1.282],.013,black);
      rod([.924,-.24,1.133],[.839,.423,1.512],.016,black);
      box(-.517,0,.137,1.54,z+.826,.421,trim);
      skin(.698,0,[[.362,1.42,.106,.742],[.439,1.44,.12,1.029],[.326,1.408,.117,1.127]],0x26313a);
      for(const k of [-1,1]){
        const v=.325*k;
        skin(-.124,v,[[.475,.494,.071,.756],[.527,.529,.084,.872],[.439,.491,.091,.942]],0x2d333b);
        skin(-.353,v,[[.129,.491,.053,.886],[.152,.507,.061,1.283,0x2d333b,-.044],
          [.126,.425,.055,1.377,0x252c31,-.061]],0x29323a);
      }
      rod([.653,-.325,.894],[.38,-.325,1.185],.031,black);
      const rim=t=>[.38+.129*Math.cos(t),-.325+.177*Math.sin(t),1.185+.121*Math.cos(t)];
      for(let i=0;i<12;i++){
        rod(rim(i*Math.PI/6),rim((i+1)*Math.PI/6),.016,black);
        if(i%4===0)rod([.38,-.325,1.185],rim(i*Math.PI/6),.012,black);
      }
      box(.387,-.325,.079,.091,z+1.157,.065,0x41474d);
    });
    for (const k of [-1,1]) for (const u of [-1.04,1.04]) {
      const n=close?16:12;
      const wheel = (offset,radius) => Array.from({length:n},(_,i)=>{
        const a = i*2*Math.PI/n;
        return point(u+radius*Math.sin(a),offset*k,.351+radius*Math.cos(a));
      });
      paint(() => {
        connect(wheel(.622,.35),wheel(.892,.35),0x25272b);
        connect(wheel(.892,.35),wheel(.93,.312),rubber);
        connect(wheel(.93,.312),wheel(.945,.265),0x212427);
        connect(wheel(.945,.265),wheel(.938,.185),rubber);
      });
      metal(() => {
        connect(wheel(.938,.185),wheel(.95,.169),0xd9d8ca);
        connect(wheel(.95,.169),wheel(.908,.148),0x596068);
        connect(wheel(.908,.148),wheel(.932,.075),steel);
        connect(wheel(.932,.075),wheel(.954,.055),0x484f51);
        connect(wheel(.954,.055),wheel(.954,0),0x838785);
        if(close)for(let j=0;j<6;j++){
          const t=j*Math.PI/3;
          const v=u+.113*Math.cos(t), h=.351+.113*Math.sin(t);
          quad(point(v-.015,k*.934,h),point(v,k*.934,h+.015),
            point(v+.015,k*.934,h),point(v,k*.934,h-.015),black);
        }
        const arch=(a,r,v)=>point(u+r*Math.cos(a),k*v,.351+r*Math.sin(a));
        for(let i=0;i<n*.5;i++){
          const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
          quad(arch(a,.386,.774),arch(b,.386,.774),arch(b,.386,.947),arch(a,.386,.947),trim);
          quad(arch(a,.386,.947),arch(b,.386,.947),arch(b,.352,.947),arch(a,.352,.947),body);
        }
      });
      marks.push([...xy(u,.812*k),.49,.445,.98,angle]);
    }
  }
  tug(...plan(1124,681),-139*rad,.14,0xece9e1);
  tug(...plan(1138,854),-24*rad,apronZ,0xf8f3e1);
  tug(...plan(1116,904),-176*rad,apronZ,0xdba444);

  // The opening coordinates are shared with the terminal: each line meets
  // its counterpart at the sill, and the light spill follows the same axis.
  for (const [px,py,qx,qy] of [[1238,655,1238,501],[1139,694,1047,619],[1117,797,1047,797]]) {
    const [x,y] = plan(px,py), [u,v] = plan(qx,qy);
    paint(() => link(x,y,u,v,.22,yellow,.168));
    const axis = Math.atan2(v-y,u-x);
    const {xy} = atelier(x,y,axis);
    for (const offset of [-6,0,6]) {
      marks.push([...xy(3,offset),18.6,9.4,.83,axis,1]);
      marks.push([...xy(0,offset),9.5,7.5,.97,axis,1]);
    }
  }
}
