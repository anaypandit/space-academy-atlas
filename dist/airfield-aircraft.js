// Aircraft in the Texas Space Commission plan and oblique view (plates 6–7).
// Placement uses plan pixels, clockwise from the right. Each model is built
// in metres, with +u pointing at its nose and +v toward the right wing.
export function aircraft({tri, quad, withFinish, marks}) {
  const rad = Math.PI / 180, tau = 2 * Math.PI;
  const white = 0xf3f5f4, belly = 0xbdc8ce, steel = 0xaab7bf, chrome = 0xe3e8ec;
  const window = 0x425978, black = 0x1b222b, navy = 0x193864, blue = 0x396fac;
  const gold = 0xe2aa51, graphite = 0x353b45;
  const sides = [-1, 1];

  // A shared local frame keeps wheels and their contact shadows registered
  // with each stand, including the shorter aircraft under the solar roofs.
  function frame(x, y, heading, ground, scale) {
    const a = heading * rad, c = scale * Math.cos(a), s = scale * Math.sin(a);
    const X = (x - 1237) * .58, Y = (y - 779) * .58;
    const p = (u,v,z) => [X + c*u - s*v, Y + s*u + c*v, ground + scale*z];
    function shadow(u,v,rx,ry,density) {
      const [mx,my] = p(u,v,0);
      marks.push([mx,my,rx*scale,ry*scale,density,a]);
    }
    function circle(n,point) {
      return Array.from({length:n}, (_,i) => {
        const t = tau*i/n;
        return point(Math.cos(t), Math.sin(t));
      });
    }
    function join(r,q,color) {
      for(let i=0; i<r.length; ++i) {
        const j = (i+1)%r.length;
        quad(r[i],r[j],q[j],q[i],color);
      }
    }
    function cap(r,color) {
      for(let i=1; i<r.length-1; ++i) tri(r[0],r[i],r[i+1],color);
    }
    // Quads around the longitudinal sections of a strut or landing skid.
    function rod([u,v,h],[U,V,H],r,color,n=4) {
      const angle = Math.atan2(V-v,U-u);
      const pitch = Math.atan2(H-h,Math.hypot(U-u,V-v));
      const dx = r*Math.cos(angle), dy = r*Math.sin(angle);
      const row = (x,y,z) => circle(n,(i,j) =>
        p(x-dy*i-dx*j*Math.sin(pitch),y+dx*i-dy*j*Math.sin(pitch),z+r*j*Math.cos(pitch)));
      join(row(u,v,h),row(U,V,H),color);
    }
    function wheel(u,v,r,w,n,level=0) {
      const edge = (d,R) => circle(n,(i,j)=>p(u+j*R,v+d,level+r-i*R));
      // The aircraft at the doors can be seen at eye level. Rounded
      // shoulders, recessed hubs and a narrow rim keep paired tires distinct.
      if(n>12) {
        const left=edge(-w*.341,r),right=edge(w*.341,r);
        withFinish(9,()=>join(left,right,black));
        for(const side of sides) {
          const rim=edge(side*w*.49,r*.56);
          withFinish(9,()=>{
            const outer=edge(side*w*.5,r*.891);
            join(side>0?right:left,outer,graphite);
            join(outer,rim,black);
          });
          const hub=edge(side*w*.45,r*.434);
          join(rim,hub,chrome);
          cap(hub,steel);
          cap(edge(side*w*.485,r*.217),graphite);
        }
      } else {
        const left=edge(-w/2,r),right=edge(w/2,r);
        withFinish(9,()=>{
          join(left,right,black);
          cap(left,black);
          cap(right,black);
        });
        for (const side of sides) {
          if(side*v<0) continue;
          cap(edge(side*(w/2+.009),r*.56),steel);
          if(n>8) cap(edge(side*(w/2+.018),r*.25),graphite);
        }
      }
      shadow(u,v,r*2.28,w*2.28,.98);
    }
    // Elliptical sections [u, axis height, half-beam, half-height].
    // Bands and windshield panes share the skin's vertices, so no layered
    // decals can flicker when the camera pulls back to the map.
    function fuselage(rows,angles,paint,shape,trim=false) {
      for (const side of sides) {
        let previous;
        for (const [u,z,ry,rz] of rows) {
          const ring = angles.map(t => {
            const [x,a]=shape?shape(u,t):[u,t];
            return p(x,side*ry*Math.cos(a*rad),z+rz*Math.sin(a*rad));
          });
          if (previous) for(let j=0; j<angles.length-1; ++j) {
            const color = paint(u,(angles[j]+angles[j+1])/2);
            const facet = () => quad(previous[j],ring[j],ring[j+1],previous[j+1],color);
            if(color!==window)facet();
            else if(!trim)withFinish(13,facet);
            else {
              // Flush cockpit glazing with narrow painted surrounds.
              const a=previous[j],b=ring[j],c=ring[j+1],d=previous[j+1];
              const inset=(v,w)=>v.map((n,k)=>n+.047*(w[k]-n));
              const lower=inset(a,b),forward=inset(b,a),upper=inset(d,c),back=inset(c,d);
              quad(a,lower,upper,d,graphite);
              quad(b,c,back,forward,graphite);
              withFinish(13,()=>quad(lower,forward,back,upper,window));
            }
          }
          previous=ring;
        }
      }
    }
    return {p,shadow,circle,join,cap,rod,wheel,fuselage};
  }

  // Drawbar between the nose gear and the tow tractor on Hangar 02's line.
  // Keep the eye concentric with the tractor pin, even across the higher
  // floor of the hangar. All distances below use the aircraft frame.
  function drawbar({p,circle,join,rod,wheel,shadow},x,y,bearing,z,scale,drop) {
    const theta=bearing*rad, dx=(1124-x)*.58,dy=(681-y)*.58;
    const u=(dx*Math.cos(theta)+dy*Math.sin(theta)-1.849)/scale;
    const v=(dy*Math.cos(theta)-dx*Math.sin(theta))/scale;
    const h=(.558-z)/scale;
    const eye=(r,height)=>circle(14,(i,j)=>p(u+r*i/scale,v+r*j/scale,h+height/scale));
    const outer=eye(.088,.028),inner=eye(.041,.028),base=eye(.088,-.028),bore=eye(.041,-.028);
    join(outer,inner,chrome);join(base,bore,steel);
    join(base,outer,steel);join(bore,inner,graphite);
    const yellow=0xf1b42c;
    let last;
    for(const [a,r,color] of [
      [8.971,.078,steel],[9.10,.104,graphite],[9.47,.104,yellow],
      [9.58,.103,black],[9.75,.096,yellow],[9.83,.089,black],
      [11.74,.089,yellow],[11.98,.112,graphite],[12.28,.112,yellow],
      [12.39,.089,black],[15.72,.089,yellow],[15.86,.089,black],
      [16.21,.081,yellow],[16.29,.081,black],[u-.216,.052,steel],[u-.063,.033,steel]
    ]) {
      const row=circle(8,(i,j)=>p(a,v*(a-8.971)/(u-8.971)+i*r,h+j*r));
      if(last)join(last,row,color);
      last=row;
    }
    rod([8.44,-.269,.30+drop],[8.44,.269,.30+drop],.044,steel,7);
    for(const k of sides) {
      rod([8.44,k*.253,.30+drop],[8.833,k*.253,h],.036,chrome,6);
      rod([8.833,k*.253,h],[9.076,0,h],.051,steel,6);
      rod([11.927,0,h],[11.856,k*.187,.117+drop],.037,steel,6);
      wheel(11.856,k*.226,.117,.096,8,drop);
    }
    rod([11.856,-.226,.117+drop],[11.856,.226,.117+drop],.031,graphite);
    shadow(12.79,0,5.47,.553,.56);
  }

  function jet(x,y,bearing,z,length,executive=false,accent=navy,noseLevel=z,towing=false) {
    const local=frame(x,y,bearing,z,length/25);
    const {p,shadow,circle,join,cap,rod,wheel,fuselage} = local;
    const k = executive ? .88 : 1;
    const axis = executive ? 2.17 : 2.46;
    const width = 1.34*k, radius = 1.40*k;
    const sections = [
      [-12.5,3.24,0,0],[-11.85,3.20,.26,.26],[-10.05,3.10,.62,.60],
      [-8.4,2.88,.96,.95],[-6.7,2.63,1.23,1.22],[-5.55,2.46,1.34,1.4],
      [7.44,2.46,1.34,1.4],[8.19,2.46,1.32,1.37],[8.85,2.45,1.29,1.32],
      [8.94,2.44,1.28,1.31],[10.08,2.24,1.146,.934],[10.79,2.133,1.059,.79],
      [11.54,2.07,.838,.627],[12.07,2.04,.611,.452],[12.38,2.022,.328,.246],[12.5,2.018,0,0]
    ].map(([u,h,w,r])=>[u,h*k,w*k,r*k]);
    fuselage(sections,[-90,-78,-66,-53,-42,-33,-26,-20,-14,-10,-4,4,10,16,22,28,36,44,51,57,60,67,74,81,88,90],
      (u,t)=>{
        if (u===10.08 && (t>22 && t<57 || t>60 && t<88)) return window;
        if (u===8.85 && t>16 && t<44) return window;
        if (t < -42) return 0xafbdc9;
        if (t < -26) return belly;
        if (t < -14) return 0xdbe1e4;
        if (u<=11.54 && t > -14 && t < -10) return gold;
        if (u<=11.54 && t > -10 && t < -4) return accent;
        if (t>51) return 0xfcfdfa;
        return white;
      },(u,t)=>{
        // Sweep the cockpit posts back into the windscreen brow and taper
        // the cheatline to a point at the round nose.
        if(u>=11.54 && t>=-14 && t<=-4)return [u,-9+(t+9)*.058];
        if(u===10.79 && t>=-14 && t<=-4)return [u,-10+(t+10)*.719];
        if(t<4)return [u,t];
        if(u===8.19)return [u-.144*Math.max(0,1-Math.abs(t-16)/33),t];
        if(u===8.85||u===8.94) {
          const a=t===22?18:t===51?48:t===57?52:t===60?55:t===88?86.75:t;
          return [u+.087*Math.cos((t-16)*rad*2.94),a];
        }
        if(u===10.08) {
          const a=t===22?18:t===57?53:t===60?57:t===88?87:t;
          return [u-.325*Math.max(0,1-Math.abs(t-22)/48),a];
        }
        return [u,t];
      },noseLevel<z);
    shadow(0,0,13,3.22,.62);
    shadow(-1.25,0,3.88,11.2,.36);
    const count = executive ? 9 : 15;
    for(const side of sides) {
      // Slightly proud, rounded windows follow the curved pressure shell.
      function cabin(u,t,lip=.028) {
        return p(u,side*(width+lip)*Math.cos(t*rad),axis+(radius+lip)*Math.sin(t*rad));
      }
      withFinish(13,()=>{
        for(let j=0; j<count; ++j) {
          const u = 5.44-j*(executive ? 1.08 : .743);
          const r = executive ? .215 : .159;
          const corner = (w,t)=>cabin(u+r*w,t);
          const apertures = executive ? [[.45,5],[1,12],[1,24],[.48,31]] :
                                         [[.46,8],[1,12],[1,22],[.46,26]];
          let prev;
          for(const [w,t] of apertures) {
            const edge = [corner(-w,t),corner(w,t)];
            if(prev) quad(...prev,edge[1],edge[0],window);
            prev=edge;
          }
          if(towing) {
            const border=scale=>{
              const line=(w,t)=>cabin(u+scale*r*w,17+(t-17)*scale);
              return [...apertures.map(([w,t])=>line(w,t)),
                      ...apertures.slice().reverse().map(([w,t])=>line(-w,t))];
            };
            withFinish(7,()=>join(border(1),border(1.19),0x93a5b4));
          }
        }
      });
      // Cabin door and threshold.
      for(const sign of sides) {
        const q = 6.67+sign*.508;
        for(let t=-32;t<40;t+=9) {
          quad(cabin(q,t),cabin(q+.038,t),cabin(q+.038,t+9),cabin(q,t+9),0x718597);
        }
      }
      for(const t of [-32,40]) {
        quad(cabin(6.16,t),cabin(7.207,t),cabin(7.207,t+1.4),cabin(6.16,t+1.4),0x718597);
      }
      withFinish(13,()=>quad(cabin(6.55,11),cabin(6.83,11),cabin(6.83,24),cabin(6.55,24),window));
      quad(cabin(6.88,2),cabin(7.10,2),cabin(7.10,5),cabin(6.88,5),graphite);
      // A miniature Texas flag at each cabin door.
      quad(cabin(5.678,8),cabin(5.793,8),cabin(5.793,16),cabin(5.678,16),navy);
      quad(cabin(5.793,8),cabin(5.973,8),cabin(5.973,12),cabin(5.793,12),0xb2403a);
      quad(cabin(5.793,12),cabin(5.973,12),cabin(5.973,16),cabin(5.793,16),white);
      const point=i=>cabin(5.737+(i%2?.015:.042)*Math.sin(i*tau/10),
                             12+(i%2?.71:1.78)*Math.cos(i*tau/10),.036);
      for(let j=0;j<10;j++)tri(cabin(5.737,12,.036),point(j),point(j+1),white);

      // A rounded leading edge, cambered upper skin and folded winglets.
      function foil(rows,tipColor) {
        let previous;
        for (const [v,front,back,h,thickness] of rows) {
          const at = (f,t) => p(front+(back-front)*f,side*v,h+thickness*t);
          const profile = [at(0,0),at(.045,.60),at(.26,1),at(.755,.40),
                           at(.774,.38),at(1,0),at(.75,-.35),at(.18,-.36),at(.03,-.24)];
          if(previous) {
            for(let j=0;j<profile.length;++j) {
              const n=(j+1)%profile.length;
              const color = v===rows.at(-1)[0] ? tipColor :
                            j===3 ? steel : j>=5 ? belly : j===0 ? chrome : white;
              quad(previous[j],previous[n],profile[n],profile[j],color);
            }
          }
          previous=profile;
        }
        cap(previous,tipColor);
      }
      const span = executive ? 11.2 : 12.25;
      const height = executive ? 1.36 : 1.58;
      foil([[.51,2.82,-3.05,height,.52],[3.3,1.73,-2.81,height+.19,.40],
            [span*.82,-1.52,-3.23,height+.62,.2],[span-.32,-2.45,-3.78,height+.84,.12],
            [span,-2.68,-3.86,height+1,.1],[span+.34,-3.51,-4.09,height+2.32,.067]],accent);
      const tailZ = executive ? 6.24 : 3.39;
      foil([[0,-8.26,-11.60,tailZ,.23],[4.25,-10.54,-11.94,tailZ+.53,.075],
            [4.57,-10.84,-11.82,tailZ+.58,.045]],accent);
      const light = side>0 ? 0x21d398 : 0xe64b40;
      withFinish(18,()=>rod([-2.44,side*(span-.36),height+.87],
                           [-2.67,side*span,height+1.015],.086,light));

      // Business jets carry the nacelles aft. On the longer regional types
      // they hang below the wing with a separate pylon and visible intake.
      const ex = executive ? -6.65 : 1.7;
      const ey = (executive ? 1.87 : 4.08)*side;
      const ez = executive ? 2.79 : 1.04;
      const size = executive ? .84 : 1;
      const ring = (u,r) => circle(towing?24:18,(i,j)=>p(ex+u*size,ey+i*r*size,ez+j*r*size));
      const stations = [
        [-1.76,.217,black],[-1.96,.244,graphite],[-1.96,.28,chrome],[-1.19,.43,steel],
        [-1.19,.55,graphite],[-.35,.684,belly],[.39,.709,white],[.42,.71,steel],
        [.68,.72,executive ? white : 0xe6eaf0],[1.23,.68,white],
        [1.38,.62,chrome],[1.35,.548,steel],[1.09,.524,graphite]
      ];
      let last;
      for (const [u,r,col] of stations) {
        const current=ring(u,r);
        if(last) join(last,current,col);
        else cap(current,black);
        last=current;
      }
      cap(last,black);
      for(let j=0;j<14;++j) {
        const t=j*tau/14;
        const blade=(r,a,h)=>p(ex+size*h,ey+r*Math.cos(a)*size,ez+r*Math.sin(a)*size);
        quad(blade(.13,t,1.14),blade(.51,t+.19,1.145),blade(.51,t+.40,1.10),
             blade(.13,t+.18,1.1),0x52606b);
      }
      const fan=ring(1.11,.144);
      for(let j=0; j<fan.length; ++j) tri(fan[j],fan[(j+1)%fan.length],p(ex+1.265*size,ey,ez),steel);
      if(executive) {
        quad(p(-6.96,side*.86,2.54),p(-5.69,side*.88,2.46),p(-5.71,ey,2.76),
             p(-7.45,ey,2.85),steel);
      } else {
        for(const d of sides) {
          const v=ey+d*.099;
          quad(p(ex-.88,v,1.42),p(ex+.58,v,1.53),p(ex-.28,v,1.89),p(ex-1.58,v,1.88),belly);
        }
        shadow(ex,ey,2.96,1.27,.48);
      }

      // Main landing gear, diagonal braces and polished shock struts.
      const v = side*2.11;
      rod([-1.37,v,.396],[-1.52,v,height+.19],.123,steel);
      rod([-1.44,v,.69],[-1.96,side*1.27,height+.155],.072,chrome);
      rod([-1.37,v-.154,.403],[-1.37,v+.154,.403],.09,graphite);
      if(towing) {
        rod([-1.411,v,.771],[-1.449,v,1.105],.137,graphite,8);
        rod([-1.448,v,1.095],[-1.511,v,1.544],.153,chrome,8);
        rod([-1.445,v,.813],[-.914,side*1.38,height+.115],.061,steel,6);
        quad(p(-1.936,v,.977),p(-1.173,v,.94),p(-1.023,v,1.594),p(-1.956,v,1.614),belly);
      }
      for(const offset of sides)wheel(-1.37,v+offset*.154,.403,.235,towing?14:12);
      shadow(-1.37,v,1.27,.923,.68);
    }
    // Tapered vertical fin and swept accent stripe.
    let last;
    const finHeight = executive ? 6.39 : 7.72;
    const finColor = accent===navy ? accent : white;
    for(const [t,front,back,r,color] of [
      [0,-6.79,-11.85,.232,white],[.42,-8.51,-12.14,.153,finColor],
      [.71,-9.82,-12.26,.113,finColor],[.77,-10.05,-12.29,.1,gold],
      [.86,-10.37,-12.32,.073,finColor],[1,-10.98,-12.36,.054,accent]
    ]) {
      const h=2.93+t*(finHeight-2.93);
      const edge = [p(front,0,h),p(front-.29,r,h),p(back,r*.41,h),
                    p(back,-r*.41,h),p(front-.29,-r,h)];
      if(last) join(last,edge,color);
      last=edge;
    }
    cap(last,accent);
    // At the hangar doors the nose wheels are on the lower apron.
    const drop=(noseLevel-z)*25/length;
    for(const side of sides) {
      // A small lone star on each side of the fin.
      const star = i => {
        const a=tau*i/10, r=i%2 ? .24 : .59;
        const u=-10.56+r*Math.sin(a), t=.471+r*Math.cos(a)/(finHeight-2.93);
        const depth=.146-.12*(t-.471)+.03*(u+10.56);
        return p(u,side*depth,2.93+t*(finHeight-2.93));
      };
      const hub=p(-10.56,side*.146,2.93+.471*(finHeight-2.93));
      for(let i=0;i<10;++i) tri(hub,star(i),star(i+1),finColor===white ? accent : white);
      wheel(8.44,side*.123,.30,.19,towing?14:12,drop);
      rod([8.45,0,.46+drop],[7.83,side*.23,1.26],.058,chrome);
    }
    rod([8.44,0,.3+drop],[8.49,0,1.4],.102,steel);
    shadow(8.44,0,.967,.748,.725);
    if(noseLevel<z) {
      rod([8.46,0,.678+drop],[8.48,0,.967+drop],.119,graphite,7);
      rod([8.47,0,.81+drop],[8.491,0,1.295],.135,chrome,7);
      for(const k of sides) {
        // Landing light and the curved returns of the gear doors.
        const face=(u,r)=>circle(9,(i,j)=>p(u,k*.172+i*r,.985+drop+j*r));
        join(face(8.415,.092),face(8.603,.087),graphite);
        join(face(8.603,.087),face(8.621,.068),chrome);
        withFinish(18,()=>cap(face(8.621,.068),0xffefc0));
        quad(p(7.667,k*.244,1.35),p(8.836,k*.244,1.34),
             p(8.669,k*.301,1.019),p(7.829,k*.301,1.001),belly);
      }
    }
    if(towing)drawbar(local,x,y,bearing,z,length/25,drop);
  }

  // Light propeller trainers under the shade structures and on a test stand.
  function trainer(x,y,bearing,size,accent,highWing=true) {
    const {p,shadow,join,cap,rod,wheel,fuselage} = frame(x,y,bearing,.18,size);
    const body = [
      [-4.45,1.29,0,0],[-3.55,1.31,.17,.174],[-1.62,1.36,.344,.39],
      [-.88,1.45,.598,.703],[-.21,1.45,.664,.76],[-.116,1.45,.67,.76],
      [.99,1.45,.662,.717],[1.83,1.37,.596,.51],[3.11,1.34,.47,.45],
      [3.42,1.34,.407,.373],[3.54,1.34,.232,.231],
      [3.74,1.34,.171,.171],[3.87,1.34,0,0]
    ];
    fuselage(body,[-90,-68,-48,-32,-18,-6,3,21,37,53,69,85,90],(u,t)=>{
      if((u===-.21 || u===.99 || u===-.88) && t>3 && t<69) return window;
      if(u===1.83 && t>3 && t<85) return window;
      if(u===3.54) return graphite;
      if(u>3.54) return chrome;
      if(t> -18 && t< -6) return accent;
      return t< -18 ? belly : white;
    });
    shadow(0,0,4.71,1.7,.64);
    shadow(.18,0,1.45,5.53,.4);
    const height=highWing ? 2.12 : .96;
    let fin;
    for(const [z,front,back,r,color] of [
      [1.27,-2.85,-4.21,.14,white],[2.38,-3.52,-4.34,.069,accent],
      [2.48,-3.57,-4.36,.066,white],[3,-3.86,-4.395,.043,accent]
    ]) {
      const row=[p(front,0,z),p(front-.12,r,z),p(back,.38*r,z),
                 p(back,-.38*r,z),p(front-.12,-r,z)];
      if(fin) join(fin,row,color);
      fin=row;
    }
    cap(fin,accent);
    for(const side of sides) {
      let previous;
      for (const [v,f,b,h] of [[.04,1.11,-.86,0],[3.51,.91,-.72,.14],
                                 [4.9,.65,-.55,.25],[5.15,.54,-.49,.295]]) {
        const row = [p(f,v*side,height+h),p(f-.285,v*side,height+h+.105),
                     p(b,v*side,height+h),p(f-.38,v*side,height+h-.06)];
        if(previous) join(previous,row,v===5.15 ? accent : white);
        previous=row;
      }
      cap(previous,accent);
      if(highWing) rod([.34,.44*side,.88],[.33,3.33*side,height+.09],.053,steel);
      quad(p(-2.5,0,1.36),p(-3.65,1.89*side,1.49),p(-4.39,1.89*side,1.49),
           p(-4.39,0,1.34),white);
      rod([-.38,.35*side,.95],[-.70,1.18*side,.274],.068,steel);
      wheel(-.70,1.18*side,.271,.192,8);
      // Broad black propeller blades with bright tips.
      const blade=(r,w)=>p(3.586,side*(.44*r+w),1.34+side*(.898*r-.49*w));
      quad(blade(.13,-.035),blade(1.03,-.112),blade(1.03,.067),blade(.13,.068),black);
      quad(blade(1.03,-.112),blade(1.146,-.067),blade(1.146,.033),blade(1.03,.067),gold);
    }
    rod([2.45,0,1.03],[2.36,0,.22],.058,steel);
    wheel(2.36,0,.216,.156,8);
  }

  // Compact electric air taxis in the utility court. Individual rotors,
  // supports and skids stay readable at both roof and ground level.
  function airTaxi(x,y,small=false) {
    const {p,shadow,circle,join,cap,rod,fuselage} = frame(x,y,-110,.18,small ? .87 : 1);
    const rows = [
      [-2.56,1.44,0,0],[-2.23,1.38,.25,.24],[-1.78,1.26,.422,.46],
      [-.88,1.16,.745,.81],[.23,1.2,.804,.873],[.312,1.2,.804,.873],
      [1.08,1.13,.735,.80],[1.68,1.05,.609,.628],[2.03,.99,.379,.371],
      [2.16,.96,.204,.216],[2.21,.96,0,0]
    ];
    fuselage(rows,[-90,-70,-52,-33,-16,-4,11,28,46,61,76,90],(u,t)=>{
      if(t> -4 && t<61 && u>=.23 && u!==.312 && u<=2.03) return window;
      if(t>61 && u===1.68) return window;
      if(t< -16) return graphite;
      if(t< -4) return navy;
      return white;
    });
    for(const side of sides) {
      shadow(0,side*.677,1.896,.38,.93);
      rod([-1.57,side*.677,.061],[1.56,side*.677,.061],.061,black);
      rod([1.56,side*.677,.061],[1.84,side*.677,.199],.061,black);
      for(const u of [-.91,.90]) rod([u,side*.677,.064],[u,side*.43,.76],.063,steel);
    }
    shadow(0,0,2.76,1.58,.832);
    const count=small ? 4 : 6;
    for(let i=0; i<count; ++i) {
      const angle = (i+.5)*tau/count, dx=Math.cos(angle), dy=Math.sin(angle);
      const u=dx*3.02, v=dy*3.02;
      rod([dx*.45,dy*.4,1.26],[u,v,1.85],.133,graphite);
      const hub=h=>circle(6,(x,y)=>p(u+.151*x,v+.151*y,h));
      const top=hub(2.13);
      const collar=hub(1.992);
      join(hub(1.684),collar,black);
      join(collar,top,steel);
      cap(top,white);
      const az=i*1.17+.31;
      const blade = (r,w)=>p(u+Math.cos(az)*r-Math.sin(az)*w,v+Math.sin(az)*r+Math.cos(az)*w,2.097);
      for(const side of sides) {
        quad(blade(.07*side,-.054),blade(1.182*side,-.115),blade(1.182*side,.115),
             blade(.07*side,.054),black);
        quad(blade(1.182*side,-.115),blade(1.31*side,-.055),blade(1.31*side,.055),
             blade(1.182*side,.115),white);
      }
    }
  }

  withFinish(7,()=>{
    // Three aircraft on the taxi lanes and two southwest stands.
    jet(1062,605,-115,.14,24.4,false,0x577791);
    jet(1238,607,-90,.14,22.8,false,navy);
    // This turn appears only in plate 7, between the two smaller aprons.
    jet(1052,789,-128,.14,24.9,false,0x335e8a);
    jet(1096,886,180,.18,25,false,navy);
    jet(1118,842,180,.18,17.9,true,0x6c8299);
    // Parked just inside the open hangars, with their noses outside.
    jet(1144.3,698.6,-139,.24,20.5,false,navy,.14,true);
    jet(1123.0,796.1,171,.24,17.6,true,blue,.14);
    for(const [x,y,angle,offset,direction,color] of [
      [1289,477,-88,37,-178,blue],[1353,452,-74,48,16,navy],[1395,517,-57,34,33,0xba573c]
    ]) {
      for(const side of sides) {
        trainer(x+Math.cos(angle*rad)*offset*side,y+Math.sin(angle*rad)*offset*side,
                direction,1.21,side>0 ? color : navy,side>0);
      }
    }
    trainer(1102,723,108,.954,blue,false);
    trainer(1095,754,103,.954,navy);

    const stand = (u,v)=>[1148+u*Math.cos(-20*rad)-v*Math.sin(-20*rad),
                           563+u*Math.sin(-20*rad)+v*Math.cos(-20*rad)];
    trainer(...stand(0,0),-110,.845,navy);
    for(const side of sides) {
      airTaxi(...stand(22*side,0),true);
      for(const offset of [51,78]) airTaxi(...stand(23*side,offset));
    }
  });
}
