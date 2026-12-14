// Houston airfield. The seven centre lines, intervening coves and circular
// garden follow the plan on plate 6. Plate 7 gives the section and materials.
// Heights and the fit-out inside the doors are illustrative.
export function terminal(api) {
  const {quad, slab, axis, withFinish, signage, rnd, shrub,
    lampPool, marks, atelier} = api;
  const {PI, sin, cos, atan2, hypot, sqrt, max, min, ceil} = Math;
  const rad = PI / 180, scale = .58, floor = .24, garden = 57*scale;
  const spring = 2.21, gallery = 7.15;
  const pearl = 0xe6e8eb, silver = 0xc6cbd0, frost = 0xffcd94;
  const nickel = 0x9b9fa8, brass = 0x977659, bronze = 0x51443e;
  const dark = 0x343a44, glass = 0x8aafbc, warm = 0xffc060;
  const size = 16;
  const wings = [
    // Plan: lip centre, half-span, angle and radius of the next cove.
    // The apron perspective sets each crown height independently.
    [1238.7,653.7,27.5, -66.7,85,  14.35,'03'],
    [1349.5,665.6,23.3, -23,  83,  12.45],
    [1371.4,789.1,27.6,  35.5,82,  15.45],
    [1296.8,903.6,27.5,  91.9,81.5,13.35],
    [1173.9,883.3,27.4, 146.5,83.5,14.1],
    [1116.8,796.4,27.2, 197.6,81.5,14.5,'01'],
    [1139.1,692.5,27.7, 245.2,83.5,18.95,'02']
  ].map(([x,y,w,end,radius,crest,bay],i) => {
    const angle = atan2(y-779,x-1237) + (i===6 ? PI*2 : 0);
    return {angle, reach:hypot(x-1237,y-779)*scale, width:w*scale, crest,
      end:end*rad, radius:radius*scale, bay, main:i===2};
  });
  const polar = (r,a,z) => [r*cos(a),r*sin(a),z];
  const lift = (p,z) => [p[0],p[1],z];
  const blend = (p,q,t) => [
    p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t
  ];
  const smooth = t => {
    t = max(0,min(1,t));
    return t*t*(3-2*t);
  };
  const face = (a,b,c,d,paint,finish) =>
    withFinish(finish,()=>quad(a,b,c,d,paint));
  const panel = (p,q,z,h,paint,finish=7) =>
    face(lift(p,z),lift(q,z),lift(q,h),lift(p,h),paint,finish);
  const beam = (p,q,w,z,h,color,finish=7) =>
    withFinish(finish,()=>slab((p[0]+q[0])/2,(p[1]+q[1])/2,
      hypot(q[0]-p[0],q[1]-p[1]),w,z,h,color,atan2(q[1]-p[1],q[0]-p[0])));
  const upright = ([x,y],z,h,w,d,a,color,finish=7) =>
    withFinish(finish,()=>slab(x,y,w,d,z,h,color,a));

  // Offset profiles of the actual footprint make the seven barrel vaults
  // flow into one roof. Each cove is tangent to its two long straight sides.
  // Normals projected from the ridge and garden meet the cove at right angles,
  // so a row of panels can turn continuously into the next wing.
  function side(wing,s,cove) {
    const {angle,reach,width,crest} = wing;
    const theta = s*(cove.end-angle);
    const fillet = (cove.radius*sin(theta)-width)/(1-sin(theta));
    const cx = (cove.radius+fillet)*cos(theta);
    const cy = width+fillet;
    const local = (x,y,z) => axis(0,0,x,s*y,angle,z);

    function section(x,y) {
      const dx = max(0,cx-x), dy = cy-y;
      const d = hypot(dx,dy), run = d-fillet;
      const nx = dx/d, ny = dy/d;
      // The two halves of each cove meet along a common section. Blend
      // from that section into the measured width of the straight vault.
      const span = 15.1+(width-15.1)*smooth((x-garden)/9);
      const rise = (crest-13.75)*smooth((x-41)/(reach-44));
      const line = [], normal = [];
      for (let j=0; j<=size; ++j) {
        // Keep the spring line and lower glazing on the same courses all
        // around the building. Only the upper sheets fan into the oculus.
        const t = j/size;
        const inset = span*(1-cos(t*PI/2))+(run-span)*smooth((t-.26)/.74);
        const X = x+nx*(run-inset), Y = y+ny*(run-inset);
        const r = hypot(X,Y);
        // Lower the spine toward the open oculus. The side arches rise
        // vertically from the sill and have a horizontal crown.
        const rim = max(0,1-(r-garden)/14.25);
        const apex = 13.75-(13.75-gallery)*rim*rim+rise;
        const half = 13.2+(span-13.2)*smooth((r-garden)/8);
        const u = max(0,1-inset/half), v = sqrt(max(0,1-u*u));
        line.push(local(X,Y,spring+(apex-spring)*v));
        normal.push(local(nx*u,ny*u,v));
      }
      function at(j,off=0) {
        if (!off) return line[j];
        const p = line[j], n = normal[j];
        return [p[0]+off*n[0],p[1]+off*n[1],p[2]+off*n[2]];
      }
      return {at, base:line[0], top:line[size], x,y};
    }
    const strips = [0,.34,.96,2.4];
    const spans = ceil((reach-garden-2.4)/2.55);
    for (let j=1; j<=spans; ++j)
      strips.push(2.4+(reach-garden-2.4)*j/spans);
    const sections = strips.map(d=>section(reach-d,0));
    const root = sections.length-1;
    const gap = Math.asin(1.9/garden);
    const bays = ceil((theta-gap)*garden/2.45);
    // Match the same vertices in the roof, oculus glazing and floor.
    for (let j=0; j<=bays; ++j) {
      const t = gap+(theta-gap)*j/bays;
      sections.push(section(garden*cos(t),garden*sin(t)));
    }
    for (let i=0; i<sections.length-1; ++i) {
      const a = sections[i], b = sections[i+1];
      const nose = i===0, tip = i<3, leaf = i>=root;
      const meter = hypot(a.base[0]-b.base[0],a.base[1]-b.base[1]);
      const pass = (t,j,off) => blend(a.at(j,off),b.at(j,off),t);
      // Wrap a rib along the loft. Its two offsets can differ to give
      // the inner frame a deep web without a separate mesh per section.
      function hoop(t,u,h,k,color,finish,lo=0,hi=size) {
        // Split from the upper outer corner to the lower inner corner.
        // This follows the short diagonal as courses spread across each
        // cove and avoids a pronounced fold in the reflected sky.
        withFinish(finish,()=>{
          for(let j=lo; j<hi; ++j)
            quad(pass(t,j+1,h),pass(u,j+1,k),pass(u,j,k),pass(t,j,h),color);
        });
      }
      function seam(j,t,w,h,col,finish=7) {
        const p = (o,f) => blend(o.at(j,h),o.at(j+1,h),f);
        face(p(b,t),p(b,t+w),p(a,t+w),p(a,t),col,finish);
      }

      // Continuous polished floor, with a raised threshold and kick plate.
      face(lift(a.base,floor),lift(b.base,floor),lift(b.top,floor),lift(a.top,floor),
        wing.bay&&!leaf?0xc2b9a8:0xdbcbb4,15);
      panel(a.base,b.base,.13,.52,dark);
      panel(a.base,b.base,.59,.79,brass);
      panel(a.base,b.base,.79,spring-.13,glass,17);
      panel(a.base,b.base,spring-.13,spring,bronze);
      panel(a.base,b.base,.52,.59,warm,11);
      // A second curved light of clear glass turns the corner above the
      // sill. Opal upper panels ease the transition into the metal crown.
      hoop(0,1,0,0,glass,17,0,3);
      hoop(0,1,0,0,0xe3bc8d,17,3,4);
      hoop(0,1,0,0,i%4===1?0xe19651:0xffbc72,18,4,5);
      hoop(0,1,0,0,i%4===1?0xc7ac9e:0xe1c4b4,7,5,7);
      hoop(0,1,0,0,i%4===1?0xbdbcc7:0xd8d5db,7,7,10);
      hoop(0,1,0,0,i%4===1?0xe6e7e9:pearl,7,10,leaf?13:size);
      if(leaf){
        // At the inner turn of the shell, radial glazing bars continue
        // down to a narrow band of clerestory lights over the concourse.
        hoop(0,1,0,0,i%3?0xe1c3b2:0xead2be,7,13,15);
        hoop(0,1,0,0,i%3?0xffc680:0xffe4b3,18,15,16);
        hoop(.5,.529,.047,.047,brass,7,12,16);
        seam(13,.01,.084,.041,nickel);
        seam(15,.01,.079,.045,bronze);
      }
      seam(1,.05,.07,.039,brass);
      seam(3,0,.09,.045,bronze);
      seam(4,0,.085,.048,bronze);
      seam(4,.91,.09,.049,silver);
      seam(6,.02,.057,.054,nickel);
      seam(9,.02,.045,.054,nickel);
      seam(12,.02,.045,.054,silver);
      if (!leaf) {
        seam(size-1,.71,.12,.066,nickel);
        seam(size-1,.83,.17,.077,0x725342);
      }
      if (nose) {
        // Recessed bronze reveal inside a double rolled perimeter fascia.
        hoop(0,0,.075,-.12,pearl,7);
        hoop(0,0,-.12,-.235,brass,7);
        hoop(0,0,-.235,-.46,silver,7);
        hoop(0,0,-.46,-.536,frost,18);
        hoop(0,0,-.536,-.58,nickel,7);
        hoop(0,.99,.08,.08,0xf8f6ee,7);
        hoop(0,1,-.58,-.58,brass,7);
        hoop(.2,.68,-.59,-.59,warm,11);
        hoop(1,1,-.58,0,nickel,7);
        panel(lift(a.base,.13),a.top,.14,floor,0x85817d,9);
      } else if (i===1) {
        hoop(0,1,.04,.04,0xd9dde2,7);
        hoop(.12,.25,.056,.056,dark,7);
        hoop(.79,.94,.058,.058,brass,7);
      } else {
        const band = .096/max(1.63,meter);
        hoop(0,band,.07,.07,i%2?nickel:0x767c88,7,5);
        hoop(0,min(.4,.12/meter),.077,.077,bronze,7,0,5);
        if (i%2===1 && i<=root) {
          const t = min(.62,.26/max(.35,meter));
          hoop(0,t,-.39,-.39,0xc2b9a9,7);
          hoop(0,0,-.39,-.015,0xb19678,7);
          hoop(t,t,-.39,-.015,0x9f866e,7);
          hoop(.3*t,.7*t,-.405,-.405,warm,11,5,12);
        }
      }
      if (meter>.46 || nose) {
        const w = nose?.48:i%2?.18:.1;
        upright(a.base,.2,spring-.18,w,w,angle,nose?silver:bronze);
        if(!tip&&i%2===1) {
          upright(a.base,.19,.57,.36,.36,angle,0x777476);
          const foot = pass(.6,0,-.32);
          lampPool(foot[0],foot[1],2.25,.66);
        }
      }
      if (!leaf && i>=2) {
        // Alternating warm liners are visible looking up from the apron.
        // The linear fixtures sit just under the transverse steel frames.
        if (a.x>41) {
          hoop(0,1,-.12,-.12,wing.bay?0xe1a864:0xcab29b,18,5,6);
          hoop(0,1,-.12,-.12,wing.bay?0xc5895a:0xad937d,18,10,12);
        }
        // Back the hanging luminaires with metal channels and tie the
        // channels to each rib. The public gables show their ends in profile.
        if(wing.bay||wing.main){
          seam(10,.144,.25,-.458,bronze);
          seam(13,.28,.2,-.425,nickel);
          if(i%2===1)for(const j of [10,13]){
            const tie=(t,h)=>blend(pass(t,j,h),pass(t,j+1,h),j===10?.27:.38);
            face(tie(0,-.47),tie(.075,-.47),tie(.075,-.02),tie(0,-.02),brass,7);
          }
        }
        seam(10,.2,.14,-.49,warm,11);
        seam(13,.33,.10,-.45,frost,18);
      }
      if (leaf) gardenBay(a,b,wing,s,i-root,i===sections.length-2);
    }
    if (wing.bay) {
      // A pair of stacked folding doors parked against the portal rails.
      const frame = atelier(0,0,angle);
      for (let i=0; i<4; ++i) {
        const x = reach-.54-i*.34;
        const y = s*(width-.56-i*.07);
        withFinish(7,()=>frame.box(x,y,.17,.31,floor,4.21,bronze));
        withFinish(7,()=>frame.box(x+.061,y,.07,.355,floor,.93,brass));
      }
      frame.box(reach-.22,s*(width-.29),.45,.51,.16,2.82,silver);
      frame.box(reach-.48,s*(width-.54),1.45,.11,4.21,.16,nickel);
      // Recessed door operator, hinge knuckles and amber edge markers.
      withFinish(7,()=>{
        frame.box(reach-.08,s*(width-.49),.21,.36,.27,3.86,dark);
        for(const z of [.47,1.37,2.27,3.17]){
          frame.box(reach-.035,s*(width-.69),.19,.15,z,.24,silver);
          frame.box(reach+.04,s*(width-.47),.04,.29,z,.32,0xf2aa38);
        }
      });
      withFinish(18,()=>frame.box(reach+.035,s*(width-.49),.057,.17,3.86,.17,warm));
    } else gateHalf(sections[3],wing,s,local);
  }

  // Transparent gable ends are inset below the lip on the public side.
  // Keep a clear opening between the entrance jambs.
  function gateHalf(gate,wing,s,local) {
    const {angle:a,width,crest}=wing, x = wing.reach-2.4;
    const at = (v,z,xOff=0) => local(x+xOff,v,z);
    for (let j=0;j<size;++j) {
      const p = gate.at(j), q = gate.at(j+1);
      const from = width*cos(j/size*PI/2), to = width*cos((j+1)/size*PI/2);
      const fill = (one,two,z) => face(lift(one,z),lift(two,z),two,one,glass,17);
      if (from>1.9 && to<1.9) {
        const cut = blend(p,q,(from-1.9)/(from-to));
        fill(p,cut,.61);
        fill(cut,q,3.48);
      } else fill(p,q,from>1.9?.61:3.48);
    }
    const bays = 6;
    for (let j=0;j<=bays;++j) {
      const y = 1.9+(width-1.9)*j/bays;
      const t = Math.acos(y/width)*size/(PI/2);
      const k = min(size-1,Math.floor(t));
      const z = blend(gate.at(k),gate.at(k+1),t-k)[2];
      upright(at(y,0),floor,z-floor,.20,j===0?.21:.105,a,j===0?brass:bronze);
      if (j>0) {
        const u = 1.9+(width-1.9)*(j-1)/bays;
        panel(at(u,0),at(y,0),floor,.61,dark);
      }
    }
    const frame = atelier(0,0,a);
    for (const h of [3.6,4.36,7.05,9.7,12.15,14.47]) {
      if(h>crest-.7)continue;
      const r = (h-spring)/(crest-spring);
      const w = width*sqrt(max(0,1-r*r))-.12;
      withFinish(7,()=>frame.box(x+.025,s*w/2,.21,w,h,.12,bronze));
    }
    const lintel = width-.22;
    withFinish(7,()=>frame.box(x+.04,s*lintel/2,.32,lintel,3.65,.67,dark));
    withFinish(11,()=>frame.box(x+.23,s*lintel/2,.067,lintel,3.67,.075,warm));
    withFinish(7,()=>frame.box(x+.94,s*3.15,2.12,6.3,3.37,.24,brass));
    withFinish(11,()=>frame.box(x+1.78,s*3.15,.13,6.3,3.335,.035,warm));
    withFinish(7,()=>{
      // Tie the projecting canopy back to the mullions. A narrow band of
      // ceramic frit makes the fixed panes legible at walking height.
      for(const v of [wing.main?4.1:1.91,6.29]){
        frame.beam([x+.08,s*v,5.52],[x+1.92,s*v,3.59],.033,silver,5);
        frame.box(x+.14,s*v,.17,.19,5.43,.17,nickel);
      }
      panel(at(3.84,0,.057),at(width-.15,0,.057),1.34,1.391,0xd4d5ce);
      panel(at(3.84,0,.057),at(width-.15,0,.057),1.44,1.46,nickel);
    });
    // Two sliding glass leaves, retracted to the sides of the opening.
    const p = at(1.91,0,.25), q = at(3.77,0,.25);
    panel(p,q,.28,3.34,glass,17);
    beam(p,q,.09,.3,.13,brass);
    beam(p,q,.1,3.15,.1,brass);
    upright(p,.25,3.12,.12,.12,a,bronze);
    upright(at(2.08,0,.36),.96,1.18,.055,.062,a,silver);
    upright(at(4.7,0,2.3),.14,.9,.19,.19,a,bronze);
    upright(at(4.7,0,2.3),1.04,.16,.16,.16,a,warm,11);
    lampPool(...at(2,.3,1.4).slice(0,2),4.7,.8);
    if (wing.main&&s===1) {
      const center = at(0,4.03,.218);
      signage('U.S. SPACE ACADEMY',...center,7.22,.46,a-PI/2,0xffefca);
    }
  }

  // Concourse around the garden. Curved translucent clerestory above open
  // two-way doors, with a second ring of shops and hangar partitions behind.
  function gardenBay(a,b,wing,s,j,last) {
    const p = a.top, q = b.top, axisAngle = wing.angle;
    const polarAngle = r => axisAngle+s*atan2(r.y,r.x);
    const u = polarAngle(a), v = polarAngle(b);
    const P = polar(41.5,u,0), Q = polar(41.5,v,0);
    const post = (point,t) => upright(point,.22,gallery-.22,.16,.15,t,bronze);
    panel(p,q,3.72,gallery,glass,17);
    if (j>0) {
      panel(p,q,.67,3.72,glass,17);
      panel(p,q,floor,.57,0x575359);
      panel(p,q,.57,.67,brass);
      // The gallery has illuminated wall panels facing the garden.
      panel(P,Q,floor,8.5,0x72655c,19);
      panel(polar(41.43,u,0),polar(41.43,v,0),.74,3.62,j%3===2?0xffba69:0xe2a66c,18);
      panel(polar(41.57,u,0),polar(41.57,v,0),4.7,8.1,0x58737e,14);
      panel(polar(41.41,u,0),polar(41.41,v,0),5.04,7.89,0x778891,14);
      panel(polar(41.39,u,0),polar(41.39,v,0),7.9,8.035,0xd8ae84,18);
      panel(polar(41.36,u,0),polar(41.36,v,0),1.26,1.329,bronze);
      upright(P,floor,8.27,.32,.22,u,brass);
      if (wing.bay && j<=4) {
        // Service bays under the flight-line offices follow the curvature
        // of the gallery. The deep sill supports a continuous light shelf.
        const arc = (r,t) => polar(r,t,0);
        const strip = (r,lo,hi,col,m=7) => panel(arc(r,u),arc(r,v),lo,hi,col,m);
        strip(41.62,.29,.63,dark);
        strip(41.62,.63,.76,0xb78d61);
        strip(41.62,1.01,3.37,j===2?0x99abb4:0x627785,14);
        strip(41.67,2.94,3.02,brass);
        strip(41.67,3.48,3.98,0x494647);
        strip(41.69,4.03,4.29,silver);
        strip(41.68,7.97,8.11,0xe2b583,18);
        face(polar(41.59,u,3.45),polar(42.21,u,3.45),
          polar(42.21,v,3.45),polar(41.59,v,3.45),0xdcc9ad,7);
        strip(42.21,3.45,3.56,nickel);
        strip(42.22,3.46,3.51,warm,11);
        upright(arc(41.76,u),floor,3.27,.37,.135,u,bronze);
        upright(arc(41.84,u),floor,.89,.4,.19,u,nickel);
      }
      post(p,u);
      if (last&&s===1) post(q,v);
      if(j>1){
        // Planted stone edge with a break at each of the seven passages.
        beam(polar(29.2,u,0),polar(29.2,v,0),1.63,.226,.19,0x938160,15);
        beam(polar(30.01,u,0),polar(30.01,v,0),.16,.228,.27,0xd7c1a2,15);
        for(const t of [.24,.77])shrub(...polar(29.18,u+(v-u)*t,.412),1.71,
          .53+.26*cos(11*u+3*t),j%4===1?2:j%3);
      }
    } else {
      if (wing.bay) {
        // A recessed service-door pair faces the hangar.
        panel(P,Q,floor,8.5,0x524d4a,7);
        panel(polar(41.61,u,0),polar(41.61,v,0),.4,3.47,0x4e727e,14);
        if (s===1) upright(P,.37,3.14,.31,.09,u,brass);
      } else {
        panel(P,Q,3.62,8.5,0x705b4c,19);
      }
      const x = polar(garden-.14,v,0);
      upright(x,.24,3.5,.25,.23,v,brass);
      upright(polar(garden-.25,v-s*.005,0),.94,1.36,.065,.064,v,silver);
      beam(p,q,.52,3.46,.26,brass);
      beam(p,q,.55,3.395,.06,warm,11);
      if (s===1) {
        upright(P,3.61,4.88,.30,.115,u,bronze);
        upright(p,3.71,gallery-3.71,.14,.12,u,bronze);
      }
      lampPool(x[0],x[1],3.1,.56);
    }
    for(const [h,dh,paint] of [[3.72,.2,bronze],[4.37,.17,brass],[5.84,.094,nickel],[gallery-.26,.26,silver]])
      beam(p,q,h>6?.62:.28,h,dh,paint);
    // A double projecting rim follows the opening above the glazed gallery.
    const ring=(r,z,t)=>polar(garden+r,t,z);
    const lip=(r,z,s,h,c,m=7)=>face(ring(r,z,u),ring(r,z,v),ring(s,h,v),ring(s,h,u),c,m);
    lip(-.54,gallery-.79,-.54,gallery-.52,bronze);
    lip(-.53,gallery-.84,-.53,gallery-.78,warm,11);
    lip(-.54,gallery-.52,.04,gallery-.52,silver);
    lip(-.54,gallery-.84,.04,gallery-.84,brass);
    lip(-.32,gallery-.49,-.32,gallery-.24,0xad815d);
    lip(-.32,gallery-.24,-.32,gallery+.14,pearl);
    lip(-.32,gallery+.14,.5,gallery+.14,pearl);
    lip(.053,5.85,.053,gallery-.81,0xffb964,18);
    lip(.041,4.52,.041,4.97,0xe29b53,18);
    panel(polar(garden-.18,u,0),polar(garden-.18,v,0),3.99,4.10,warm,11);
    face(lift(p,4.25),lift(q,4.25),lift(Q,4.25),lift(P,4.25),0xd8c6a6,15);
    face(lift(p,4.42),lift(q,4.42),lift(Q,4.42),lift(P,4.42),0xc8b79e,15);
    face(lift(p,floor),lift(q,floor),polar(31.29,v,floor),polar(31.29,u,floor),0xd3c1a6,3);
    beam(P,Q,.38,8.32,.24,brass);
    face(lift(P,8.54),lift(Q,8.54),polar(36.8,v,8.54),polar(36.8,u,8.54),0xded0b7,15);
    if(j%2!==0) {
      const a = polar(37.12,u,4.22), b = polar(37.12,v,4.22);
      beam(a,b,.27,4.15,.092,warm,11);
    }
  }

  function caster(room,x,y,r) {
    const z=floor+r, tire=0x242832;
    withFinish(9,()=>{
      room.beam([x,y-.42*r,z],[x,y+.42*r,z],r,tire,8);
      for(const s of [-1,1]){
        const pt=i=>room.p(x-r*cos(i*PI/4),y+s*.42*r,z+r*sin(i*PI/4));
        for(let i=1;i<7;i+=2)quad(pt(0),pt(i),pt(i+1),pt(i+2),tire);
      }
    });
    room.box(x,y,r,r*1.16,z-.5*r,r,nickel);
  }

  // The parked maintenance platform sits beside the rear workstations,
  // clear of the wing tips. Both handrails follow the pitch of the treads.
  function platform(room,a) {
    const {box,beam,xy} = room;
    const y=7.47, yellow=0xf3af41;
    withFinish(7,()=>{
      box(48.44,y,4.22,1.31,.47,.115,dark);
      box(46.92,y,1.22,1.35,2.12,.12,silver);
      for(let j=0;j<8;j++){
        const x=50.32-j*.366, z=.46+.221*j;
        box(x,y,.378,1.268,z-.064,.064,nickel);
        box(x+.168,y,.053,1.29,z-.071,.078,yellow);
      }
      for(const s of [-1,1]){
        const v=y+s*.635;
        const rail=(x,z,X,Z,r=.041,c=yellow)=>beam([x,v,z],[X,v,Z],r,c,5);
        rail(50.51,.455,47.47,2.149,.081,silver);
        for(const x of [46.51,47.45])rail(x,.53,x,3.26,.051);
        rail(50.35,.46,50.35,1.523);
        rail(48.91,1.287,48.91,2.39);
        rail(46.5,.55,47.45,2.09,.045,nickel);
        for(const z of [2.75,3.26]){
          rail(46.5,z,47.45,z);
          rail(47.45,z,50.35,z-1.737);
          if(s===1)beam([46.5,v,z],[46.5,y-.635,z],.045,yellow,5);
        }
        for(const x of [46.64,50.21])caster(room,x,v,.119);
      }
    });
    marks.push([...xy(48.44,y),2.7,.94,.64,a]);
  }

  function workshop(room,wing,s) {
    const {box,xy}=room;
    const y=11.35*s, x=wing.reach-4.96, side=s*13.5;
    const paint=s===1?0x9c4640:0x335675;
    withFinish(7,()=>{
      // A backed bench, drawers, work lamp and paired instrument monitors.
      box(47,y,4.47,1.14,floor,.97,0x4b5460);
      box(47,y,4.55,1.221,1.21,.094,0xc8b18e);
      box(47,y+s*.50,4.38,.105,1.305,1.39,nickel);
      box(47,y+s*.23,4.4,.637,2.68,.128,bronze);
      for(const dx of [-1.48,0,1.48]){
        box(47+dx,y-s*.60,1.426,.065,.364,.75,paint);
        for(let j=0;j<3;j++)box(47+dx,y-s*.65,.98,.06,.51+j*.254,.042,silver);
      }
      for(const dx of [-.64,.64]){
        box(47+dx,y,.132,.17,1.30,.48,dark);
        box(47+dx,y,1.17,.149,1.55,.688,0x222a34);
        withFinish(18,()=>box(47+dx,y-s*.081,1.062,.032,1.621,.56,0x476679));
      }
      // A lockable tool cabinet on casters, parked outside the painted lane.
      for(const dx of [-.47,.47])for(const dy of [-.42,.42])
        caster(room,x+dx,side+dy,.086);
      box(x,side,1.218,1.1,.409,1.055,paint);
      box(x,side,1.264,1.15,1.464,.079,0x454b51);
      box(x+.615,side,.032,1.01,.47,.924,dark);
      for(const z of [.58,.733,.886,1.039,1.192,1.345]){
        box(x+.644,side,.043,.971,z-.096,.124,paint);
        box(x+.67,side,.047,.922,z+.012,.031,silver);
      }
      box(x,side-s*.64,.76,.045,1.381,.052,silver);
      for(const dx of [-.35,.35])box(x+dx,side-s*.586,.049,.148,1.381,.053,silver);
    });
    withFinish(11,()=>box(47,y,4.24,.117,2.626,.063,warm));
    marks.push([...xy(x,side),.92,.81,.63,wing.angle]);
    marks.push([...xy(47,y),2.75,.91,.6,wing.angle]);
  }

  function reception(room,wing,s) {
    const {box,p,xy}=room;
    const x=wing.reach-16.45, y=s*6.19;
    // A bent timber counter and inset toe light on either side of the
    // public axis. The centre stays open from the drop-off to the garden.
    const edge=(v,h,offset=0)=>p(x+1.16-.48*v*v+offset,y+v*1.69,h);
    for(let i=0;i<8;i++) {
      const a=i/4-1,b=a+.25;
      const skirt=(lo,hi,c,m)=>panel(edge(a,0),edge(b,0),lo,hi,c,m);
      skirt(floor,.34,dark,7);
      skirt(.34,.387,warm,11);
      skirt(.387,1.02,0xa6784e,19);
      skirt(1.02,1.105,0xf0e0c8,7);
      face(edge(a,1.105),edge(b,1.105),edge(b,1.105,-.61),edge(a,1.105,-.61),pearl,9);
      panel(edge(a,0,-.61),edge(b,0,-.61),floor,1.105,bronze);
    }
    for(const v of [-1,1])panel(edge(v,0),edge(v,0,-.61),floor,1.105,0x906646,19);
    withFinish(7,()=>{
      box(x+.93,y-s*.68,.227,.37,1.105,.037,dark);
      box(x+.93,y-s*.68,.052,.09,1.14,.233,nickel);
      box(x+.93,y-s*.68,.072,.48,1.24,.28,dark);
      box(x-.92,y,.298,3.81,floor,2.71,bronze);
      box(x-.752,y,.064,3.58,.94,1.88,0x253848);
      box(x-.689,y,.08,.045,.95,1.86,brass);
      for(const v of [-1,1])box(x-.69,y+v*1.769,.09,.069,.93,1.903,nickel);
    });
    withFinish(18,()=>{
      box(x-.693,y,.041,3.51,2.588,.17,0x80b4cb);
      for(let i=0;i<7;i++)for(const v of [-1,1]){
        const h=2.369-i*.191;
        panel(p(x-.691,y+v*.12,0),p(x-.691,y+v*(.74+.13*(i%4)),0),
          h,h+.049,i===3?warm:0x9aabbd,18);
        panel(p(x-.691,y+v*1.32,0),p(x-.691,y+v*1.566,0),h,h+.051,0xc88949,18);
      }
    });
    marks.push([...xy(x,y),1.62,2.1,.58,wing.angle]);
  }

  function hall(wing) {
    const {angle:a,reach:d,bay,main} = wing;
    const room = atelier(0,0,a);
    if (bay) {
      const base = polar(41.83,a,6.21);
      withFinish(7,()=>room.box(41.56,0,.5,9.42,5.17,2.15,dark));
      signage('HANGAR '+bay,...base,6.86,1.03,a-PI/2,0xffde92);
      withFinish(11,()=>room.box(41.82,0,.14,9.26,7.11,.09,warm));
      withFinish(7,()=>{
        room.box(41.85,0,.17,9.65,5.11,.11,nickel);
        for(const s of [-1,1]){
          room.box(41.72,s*4.8,.32,.178,4.3,4.1,bronze);
          room.box(41.68,s*1.31,.27,.15,.26,3.25,nickel);
          room.box(41.72,s*.19,.23,.072,1.09,1.13,brass);
        }
        room.box(41.75,0,.57,2.92,3.37,.17,dark);
      });
      platform(room,a);
      withFinish(9,()=>room.pad(d-9,0,18,.38,.247,0x55483b));
      withFinish(9,()=>room.pad(d-9,0,18,.22,.254,0xf2bd53));
      for (const s of [-1,1]) {
        withFinish(9,()=>room.pad(d-10.7,s*12.2,21.35,.16,.254,0xf8ecd0));
        for (let i=0; i<8; ++i)
          withFinish(9,()=>room.pad(d-1.1-i*2.55,s*12.67,1.58,.19,.257,0xe3a744));
        workshop(room,wing,s);
        const [x,y] = polar(d-14,a,floor);
        marks.push([x-s*6*sin(a),y+s*6*cos(a),22,9.4,.69,a,1]);
      }
      const [x,y] = polar(d-3,a,floor);
      marks.push([x,y,9.8,12.4,.91,a,1]);
      // Keep the original planting sequence for the next wing.
      for(let i=0;i<4;i++)rnd();
    } else {
      // At the public entrances, seating islands leave the central aisle clear.
      for (const s of [-1,1]) {
        const y = s*8.9;
        for (let i=0;i<(main?3:2);i++) {
          const x = d-9.5-5.5*i;
          room.seat(x,y,floor,3.9);
          room.bush(x+2.45,y,.51,floor);
          room.box(x+2.45,y,.77,.77,floor,.46,0x847663);
        }
        // Preserve planter sizes on the opposite side and in later wings.
        for(let i=0;i<(main?5:3);i++)rnd();
        if (main) reception(room,wing,s);
      }
      withFinish(9,()=>{
        for(const s of [-1,1])room.pad((d+42)/2,s*3.98,d-42,.13,.25,0x937052);
      });
    }
  }

  for (let i=0;i<wings.length;++i) {
    const wing = wings[i], prior = wings[(i+wings.length-1)%wings.length];
    side(wing,-1,i===0?{end:prior.end-PI*2,radius:prior.radius}:prior);
    side(wing,1,wing);
    hall(wing);
  }
}
