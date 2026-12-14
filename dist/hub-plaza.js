// The public garden around Pittsburgh's Innovation Hub. All dimensions are
// estimates from the illustration. The reverse side of the court is inferred.
const pi=Math.PI, tau=2*pi, {sin,cos,hypot,abs,exp,max,min,sqrt}=Math;
const iron=0x312b32, bronze=0x7a5848, ivory=0xe8d6bf, pearl=0xd1c5c0;
const nickel=0x8e7d75, warm=0xffc378, amber=0xffab4a;
const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i));
const between=(p,q,s)=>p.map((x,i)=>x+(q[i]-x)*s);
const offset=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz];

export function hubPlaza(api) {
  const {tri,quad,oval,rect,slab,disk,connect,azBeam,screenPanel,marks,withFinish:on}=api;
  // Keep planting stable when the furniture in the adjoining room changes.
  let seed=832327;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const shade=(x,y,w,d,k=.83,a=0)=>marks.push([x,y,w,d,k,a]);
  const pipe=(p,q,r,c,n=5,m=7)=>on(m,()=>azBeam(p,q,r,c,n));
  const box=(x,y,z,w,d,h,c,m=9,a=0)=>on(m,()=>{
    slab(x,y,w,d,z,h,c,a);
    if(z>.12&&h>.001)quad(...rect(x,y,w,d,a,z),c);
  });
  const pin=(x,y,z,r,h,c,n=8,m=7)=>on(m,()=>disk(x,y,r,r,z,h,c,0,c,n));
  const fan=(p,row,c)=>row.forEach((q,i)=>tri(p,q,row[(i+1)%row.length],c));
  const polar=(t,r,h)=>[sin(t)*r,-cos(t)*r,h];

  function sunset() {
    // A strip of clouds above the stadium in the same proposal supplies
    // the sky light only. Wrap it over the upper hemisphere, well behind
    // several continuous contours of modeled hills and the distant tree line.
    const radius=490,n=48;
    const bands=[[-.04,364],[.122,353],[.21,310],[.34,223],[.48,128],[.65,35],[.88,12],[1.19,9],[1.43,8],[1.57,8]];
    function sky(i,j,r=radius) {
      const a=i*tau/n-.681,s=bands[j][0];
      return polar(a,r*cos(s),r*sin(s));
    }
    const uv=(i,j)=>{
      const a=i*tau/n,s=bands[j][0],t=1-abs((i+2)%24-12)/12;
      const u=242+688*t+21*sin(a*2);
      const v=bands[j][1]-4.5*sin(a+2)*(1-.6*s)-4*cos(3*a);
      const blend=max(0,min(1,(s-.83)/.74));
      return [(u*(1-blend)+790*blend)/1280,(v*(1-blend)+34*blend)/721];
    };
    for(let i=0;i<n;i++) {
      const p=sky(i,0,radius+1),q=sky(i+1,0,radius+1);
      on(18,()=>{
        const a=[p[0],p[1],radius+2],b=[q[0],q[1],radius+2];
        quad(p,q,b,a,0xe8b69c);
        tri(a,b,[0,0,radius+2],0x6483a7);
      });
      for(let j=1;j<bands.length;j++) {
        screenPanel('media/pa/origpa32.webp',
          [sky(i,j),sky(i+1,j),sky(i+1,j-1),sky(i,j-1)],
          [uv(i,j),uv(i+1,j),uv(i+1,j-1),uv(i,j-1)]);
      }
    }
    // A small white disk and a soft yellow edge between the spires.
    // The panoramic sky shader supplies the wider glow around this point.
    const sun=[73.78,-374,66.82];
    on(18,()=>{
      const limb=r=>ring(28,t=>offset(sun,r*cos(t),0,r*sin(t)));
      let last=limb(2.48);
      fan(sun,last,0xffffff);
      for(const [r,c] of [[3.03,0xfffce9],[3.58,0xfff2d8],[4.08,0xffe9c5],[4.57,0xffdfae],[4.93,0xffd89e]]) {
        const next=limb(r);
        connect(last,next,c);last=next;
      }
    });
    const skyline=(r,h,c,n,k,phase)=>{
      const points=ring(n,t=>polar(t,r,h+r*(.012*sin(7*t+phase)+.014*cos(4*t+phase)+.007*sin(25*t)+.003*cos(42*t+phase)+.002*sin(79*t)+k*rnd())));
      const feet=points.map(([x,y])=>[x,y,-1]);
      connect(feet,points,c);
    };
    skyline(322,39.8,0x948698,431,.007,0);
    skyline(252,28.3,0x696779,361,.008,.64);
    skyline(181,16.49,0x444e57,373,.009,2.29);
    // Foliage in the river valley breaks up the distant slope. Short fans
    // sit at staggered depths, with ochre flecks on sun-facing tufts.
    skyline(146,9.5,0x44413f,149,.012,.77);
    for(let i=0;i<363;i++){
      const a=i<286?i*tau/286:.26+.0061*(i-286),r=151+12*rnd(),h=11.5+1.09*sin(14*a)+2.81*rnd()+1.4*sin(33*a);
      const c=pick([0x515445,0x5b5046,0x795944,0x3e4a43,0x68533e,0x444949]);
      const upper=ring(6,b=>polar(a+cos(b)*.016,r,h+sin(b)*(.66+1.2*rnd())));
      quad(upper[0],upper[3],polar(a-.014,r-2.1,h-3.46),polar(a+.013,r-2.1,h-3.29),c);
      fan(polar(a,r-.67,h-.54),upper,c);
    }
  }

  function chapel() {
    // The pipe-like façade is open between paired towers. Each rib has a
    // tapered tip and the lower colonnade follows the folded canopy.
    const cx=23.71,cy=-108;
    for(const sign of [-1,1]){
      let prev;
      for(let i=0;i<=42;i++) {
        const t=i/42,x=cx+sign*(3.36+19.1*t+19*t*t),y=cy-1.81*t-13*t*t;
        const z=6.88+(sign===1?41.5:35.75)*exp(-3.49*t);
        const r=.229+.292*t;
        const face=(dx,dy,h)=>[x+sign*dx,y+dy,h];
        const row=(s,h,dy)=>ring(5,a=>face(r*s*cos(a),dy+1.47*r*s*sin(a),h));
        const foot=row(1,0,0),spring=row(1,min(z-.45,6.72),0);
        const tip=row(.338+.328*t,z,-3.95*t*t);
        connect(foot,spring,0xcec4c7);
        connect(spring,tip,i%3===1?0xe1ced0:0xddcbbe);
        if(i<20){
          const h=6.16;
          tri(face(-r,-.022,h),face(-r*.1,-.022,h),face(-r*.17,-3.95*t*t,z),0xffc591);
        }
        const sill=6.23+3.25*cos(1.63*t);
        const edge=[face(0,-.35,sill),face(0,-1.02,sill+1.16),face(0,-12.11,sill+3.04),face(0,-26.7,sill-.64)];
        if(prev){
          for(let j=0;j<3;j++)quad(prev[j],edge[j],edge[j+1],prev[j+1],j===0?ivory:0xc5b2ac);
          quad(prev[0],edge[0],offset(edge[0],0,0,-.47),offset(prev[0],0,0,-.47),0x765747);
        }
        prev=edge;
      }
      for(let i=0;i<23;i++) {
        const t=i/23,x=cx+sign*(3.8+t*36),y=cy-1.71-10.4*t*t;
        box(x,y,0,1.58,.74,7.9-.82*t,0x545364,13);
        box(x,y+.43,.2,.123,.14,7.7-.82*t,ivory,7);
        box(x,y+.4,2.61,1.6,.18,.223,ivory);
      }
      for(const z of [4.19,6.37])box(cx+sign*9,cy-.21,z,11,.269,.149,ivory);
    }
    box(cx,cy-7,.47,7.64,4.71,12.67,0xc3b4af);
    box(cx,cy-4.49,1.12,6.51,.42,6.23,0x323441,13);
    for(let i=0;i<5;i++)box(cx,cy-4.15+i*.44,.19,8.51,.486,.84-i*.18,pearl);
    on(7,()=>api.dome(cx,cy-10,8.44,8.16,3.16,0xc9b9b3,0,13.14,20,5));
  }

  function skytram() {
    // A continuous light channel follows the underside of the guideway.
    const track=d=>[19.848+.0276*d,-d,13.625];
    const run=(u,v,w,z,h,c,m=7)=>{
      const a=track(u),b=track(v),len=hypot(a[0]-b[0],a[1]-b[1]);
      const [x,y]=between(a,b,.5);
      box(x,y,z,w,len,h,c,m,Math.atan(.0276));
    };
    run(96,-175,1.36,13.64,.96,0xdbc8b1);
    run(96,-175,1.16,13.51,.145,0x473c38);
    run(96,-175,.12,13.49,.024,warm,11);
    for(const d of [-158,-121,-88,-59,-18,22,65]) {
      const [x,y]=track(d);
      const side=d===65?1.21:.96;
      const base=[x+side,y,0],joint=[x+side,y,11.23];
      pipe(base,joint,.165,0x78645b,7,9);
      pipe(joint,[x+.77,y,13.81],.178,0x887264,7,9);
      box(x+.93,y,13.34,.58,.66,.61,0xcab39b,7);
      box(x+side,y,.024,1.14,1.13,.89,nickel,7);
    }
    // A banked turn connects the guideway to the sheltered boarding platform.
    const origin=track(96);
    function bend(a,r,z) {
      const q=a-.02759,R=18.8;
      return [origin[0]+(R+r)*cos(q)-R*cos(.02759),
        origin[1]-(R+r)*sin(q)-R*sin(.02759),z-.27*sin(a)];
    }
    const profile=[[-.68,14.6],[.68,14.6],[.68,13.64],[.58,13.51],
      [.06,13.495],[-.06,13.495],[-.58,13.51],[-.68,13.64]];
    for(let i=0;i<24;i++) {
      const p=profile.map(([r,z])=>bend(i*.049,r,z));
      const q=profile.map(([r,z])=>bend((i+1)*.049,r,z));
      for(let j=0;j<8;j++) {
        const k=(j+1)%8;
        on(j===4?11:7,()=>quad(p[j],p[k],q[k],q[j],j===4?amber:j===3||j===5?iron:ivory));
      }
    }
    // A lens-shaped roof over the far stop, with a curved glass enclosure.
    on(7,()=>api.dome(15.6,-111.55,8.61,4.42,2.15,0xddd1cc,-.16,14.93,19,4));
    disk(15.6,-111.55,8.61,4.42,14.63,.31,0xd0c0b6,-.16,ivory,22);
    disk(15.6,-111.55,8.28,4.22,14.54,.093,warm,-.16,warm,22);
    disk(15.6,-111.55,7.68,3.34,10.28,.48,0x9f8b83,-.16,pearl,22);
    on(13,()=>disk(15.6,-111.55,7.31,2.91,10.76,3.8,0x484752,-.16,iron,20));
    const cabin=(d)=>{
      const [x,y]=track(d);
      const row=(z,r)=>ring(18,t=>[x+1.355*r*cos(t),y+1.762*r*sin(t),z-.35]);
      const profile=[[10.87,.61],[10.916,.772],[11.039,.878],[11.247,.934],[11.607,1],[12.12,1.013],[12.57,.957],[12.81,.842],[12.926,.749],[12.991,.534]];
      const rings=profile.map(a=>row(...a));
      on(7,()=>{
        fan([x,y,10.41],rings[0],0x474142);
        fan([x,y,12.78],rings.at(-1),ivory);
      });
      for(let i=1;i<rings.length;i++){
        if(i>3&&i<=7)on(17,()=>connect(rings[i-1],rings[i],0x6b899e));
        else on(7,()=>connect(rings[i-1],rings[i],i===3||i===8?iron:ivory));
      }
      for(const k of [0,4,5,9,13,14])for(let j=3;j<8;j++)
        pipe(rings[j][k],rings[j+1][k],.041,k===4||k===13?ivory:iron,4);
      box(x,y,12.753,.72,1.45,.534,iron,7);
      box(x,y,13.25,.29,1.12,.28,bronze,7);
      box(x,y,12.553,.29,1.27,.045,warm,11);
      for(const s of [-1,1]) {
        box(x+s*.8,y,10.797,.49,1.91,.346,iron);
        box(x+s*1.04,y,10.92,.11,1.94,.68,bronze);
      }
    };
    cabin(40.52);cabin(-41);
  }

  function grounds() {
    const leaves=[
      [0x442918,0x734625,0x9d5b18,0xbe741f,0xd6912b,0xfbbe4b],
      [0x46251c,0x60351c,0x914327,0xb3531e,0xde7022,0xfb9443],
      [0x202825,0x263b24,0x475431,0x5f702d,0x829045,0xb09c3d],
      [0x49341a,0x70421e,0x96591e,0xba7724,0xd99423,0xebb142],
      [0x48261e,0x693129,0x8e3828,0xad4227,0xcc561d,0xe36d26]
    ];
    // Each crown grows from a separate fork. Ochre shoots point away
    // from the darker center with narrow leaf pairs around the edges.
    function maple(x,y,h,palette,detail=1) {
      const c=leaves[palette],s=h*.098,wood=0x3b2a24;
      const tip=[x+s*(rnd()-.5),y+s*(rnd()-.5),h*.932];
      const trunk=[x,y,.005],foot=between(trunk,tip,.31);
      pipe(trunk,foot,s*.123,wood,5,9);
      pipe(foot,tip,s*.078,wood,4,9);
      function spray(origin,w,k){
        const sides=detail?7:4;
        const row=ring(sides,t=>offset(origin,w*cos(t)*(.58+rnd()*.41),
          w*sin(t)*(.58+rnd()*.41),w*(rnd()-.54)*.85));
        const high=offset(origin,w*.24,w*.23,w*.72),low=offset(origin,0,0,-w*.65);
        for(let i=0;i<sides;i++) {
          const p=row[i],q=row[(i+1)%sides];
          tri(high,p,q,c[k+(rnd()>.47?1:0)]);
          tri(low,p,q,c[k-1]);
        }
        const sprays=detail===1?13:detail===.5?8:3;
        for(let j=0;j<sprays;j++){
          const a=tau*j/sprays+.52*rnd(),l=w*(.711+.74*rnd());
          const b=offset(origin,cos(a)*l,sin(a)*l,w*(1.63*rnd()-.83));
          const end=offset(b,w*.36*cos(a),w*.36*sin(a),w*.39);
          const bright=b[2]>origin[2]?1:0;
          const tint=k+bright+(rnd()>.51?1:0);
          const u=offset(b,-w*.23*sin(a),w*.23*cos(a),-w*.16);
          const v=offset(b,w*.24*sin(a),-w*.24*cos(a),w*.162);
          tri(origin,u,v,c[tint-1]);
          tri(u,v,end,c[tint]);
          if(detail){
            tri(u,between(b,end,.41),offset(b,w*.5*cos(a-.43),w*.51*sin(a-.43),w*.16),c[tint-1]);
            tri(v,b,offset(end,w*.29*cos(a+.83),w*.33*sin(a+.83),-w*.12),c[tint]);
          }
        }
      }
      const n=detail===1?10:detail===.5?7:5;
      for(let i=0;i<n;i++){
        const f=i/n,a=i*2.4+.51*rnd(),z=.301+.526*f;
        const d=s*(2.58-1.65*f)*(.79+.346*rnd());
        const root=between(trunk,tip,z),fork=offset(root,d*.61*cos(a),d*.61*sin(a),s*.5);
        const end=offset(root,d*cos(a),d*sin(a),s*(1.15+.34*rnd()));
        const k=i>n*.37?3:2;
        if(detail){
          pipe(root,fork,s*.046,wood,3,9);
          pipe(fork,end,s*.032,wood,3,9);
          const b=offset(fork,s*.51*cos(a+1.07),s*.55*sin(a+1.07),s*.82);
          pipe(fork,b,s*.019,wood,3,9);
          if(detail===1)spray(b,s*.674,k);
        } else tri(root,offset(root,0,0,s*.14),end,wood);
        spray(end,s*(detail?.69+.39*rnd():1.48),k);
      }
      spray(tip,s*1.03,3);
      shade(x,y,s*2.12,s*2.12,.62);
    }
    let paving=.019;
    const path=(x,y,w,d,a=0)=>{
      paving+=.001;api.slab(x,y,w,d,-.009,paving,0xb5a48c,a);
    };
    on(2,()=>api.slab(0,0,380,380,-.052,.04,0x756e43));
    path(2,-48,115,3.2);
    path(-29,-12,2.3,69);
    path(39,-14,2.7,66);
    path(3,23,69,2.8);
    path(12,-43.98,4.2,5.17);
    path(24,-77.4,3.4,55.5);
    path(13.1,-57.2,25,2,-.602);
    const trees=[
      [9.65,-57.76,8.3,3],[14.01,-62.28,5.94,3],[18.91,-66.1,5.29,2],
      [18.42,-53.91,6.77,3],[24.3,-63.35,5.69,2],[26.42,-61.27,4.61,4],
      [26.12,-53.11,5.12,3],[32.52,-59.13,4.98,1],[32.76,-54.13,7.06,1],
      [36.31,-55.25,5.73,2],[-15.47,-25.33,7.72,0],[-13.5,-17.9,7.45,3,0],
      [-12.25,-9.2,7.16,1,.5],[-22.61,-14.26,8.2,2,0]
    ];
    for(const t of trees)maple(...t);
    for(let i=0;i<39;i++){
      const a=i*tau/39,d=49.22+18.52*rnd();
      const [x,y]=polar(a,d,0);
      if(y<-45&&x>5&&x<39)continue;
      maple(x,y,4.64+3.92*rnd(),i%leaves.length,0);
    }
    for(let i=0;i<12;i++){
      const x=6.35+i*3.06,y=-72.74-11*rnd();
      maple(x,y,3.74+2.12*rnd(),i%5,0);
    }
    for(let i=-3;i<=3;i++)maple(i*6.06+1.223,24.97,.539*rnd()+5.62,(i+3)%5,.5);
    for(let i=0;i<13;i++) {
      const x=-19.84+4.25*i;
      pin(x,-45.74,.01,.072,.44,iron,5);
      pin(x,-45.74,.45,.062,.223,warm,5,11);
      pin(x,-45.74,.673,.073,.074,bronze,5);
    }
  }

  // Irregular rings keep the boulders rounded but split the darker volcanic
  // samples into steep faces and broken ledges.
  function boulder(x,y,z,w,d,h,basalt=false,n=11) {
    const slate=[0x494a48,0x50524f,0x5c5c58,0x67665e,0x75736e,0x82807a];
    const stone=[0x564a49,0x685853,0x71625f,0x86736b,0x917971,0xaf9280];
    const palette=basalt?slate:stone;
    // Midpoints depend on position only so adjacent flakes share every
    // vertex. Subdivide the nearest rocks twice for the mottled surface.
    const split=p=>{
      const [u,v,k]=p;
      const hash=sin(27.83*u+14.82*v+16.44*k)*cos(39.11*k-15.13*u);
      const r=.047*hash;
      return [u+r*(u-x),v+r*(v-y),k+r*(k-z)];
    };
    function facet(p,q,r,depth) {
      if(depth>0) {
        const a=split(between(p,q,.5)),b=split(between(q,r,.5)),c=split(between(r,p,.5));
        facet(p,a,c,depth-1);facet(a,q,b,depth-1);
        facet(c,b,r,depth-1);facet(a,b,c,depth-1);
      } else {
        const u=(p[0]+q[0]+r[0])/3,v=(p[1]+q[1]+r[1])/3;
        const t=((p[2]+q[2]+r[2])/3-z)/h;
        const tone=sin(15.2*u+3.6*v+11.3*t)+.81*cos(v*28+u*7.86+t*13.1);
        const fleck=sin(102.1*u+168.86*v+209*t);
        const k=max(0,min(5,Math.round(.99+t*2.76+.65*tone+.51*fleck)));
        tri(p,q,r,palette[k]);
      }
    }
    const depth=basalt?0:x<0?2:1;
    const layers=basalt?[[0,1],[.27,.67],[.44,.54],[.7,.32],[.91,.16]]:
      [[0,1],[.38,.94],[.77,.77],[.92,.459]];
    let last;
    const a=pi*rnd(),u=(rnd()-.5)*.51,v=(rnd()-.5)*.61;
    for(const [t,s] of layers) {
      const row=ring(n,b=>{
        const r=(.81+rnd()*.29)*s;
        return [x+w*(cos(a+b+t*.22)*r+t*u),y+d*(sin(a+b+t*.22)*r+t*v),
          z+h*(t+t*(rnd()-.5)*.194)];
      });
      if(last)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        facet(last[i],last[j],row[j],depth);
        facet(last[i],row[j],row[i],depth);
      }
      last=row;
    }
    const cap=[x+u*w,y+v*d,z+h*1.013];
    for(let i=0;i<n;i++)facet(cap,last[i],last[(i+1)%n],depth);
    shade(x,y,w*1.55,d*1.55);
  }
  const straw=[0x674323,0x92582b,0xc38839,0xe0a360,0xffd391];
  const rush=[0x404423,0x666433,0x757136,0x9e8942,0xc6aa68];
  const sage=[0x586457,0x687b68,0x8d9884,0xadac83,0xf1d19b];
  function grass(x,y,z,r,h,count,colors=straw) {
    for(let j=0;j<count;j++){
      const t=j*2.4+.41*rnd(),s=.15+.84*rnd();
      const p=(u,v,k)=>[x+r*(cos(t)*u-sin(t)*v),y+r*(sin(t)*u+cos(t)*v),z+h*k];
      const height=(.79+.41*rnd())*(1.05-s*.342),w=.018+.041*rnd();
      const a=p(s*.25,-w,-.016),b=p(s*.25,w,-.016);
      const m=p(s*.54,w*.63,height*.71),q=p(s*.54,-w*.68,height*.71);
      quad(a,b,m,q,colors[j%3]);
      const tip=p(s*1.09,0,height);
      tri(q,m,tip,colors[min(4,2+j%4)]);
      if(count>40&&j%4===0) {
        const seed=p(s*1.15,.018,height+.049);
        tri(tip,seed,p(s*1.09,.045,height-.076),0xefd292);
      }
    }
    shade(x,y,r*1.2,r*.94,.64);
  }
  // Golden coneflowers, purple salvia and white seed heads in the low border.
  function flowers(x,y,z,w,h,n,c) {
    for(let i=0;i<n;i++){
      const a=i*2.4,r=w*(.15+.85*rnd()),u=x+r*cos(a),v=y+r*sin(a);
      const H=z+h*(.69+.41*rnd()),R=.03+.029*rnd();
      const top=[u,v,H],base=[x+(u-x)*.74,y+(v-y)*.78,z];
      tri(base,[base[0]+.011,base[1]+.003,z],top,0x80732f);
      tri(base,[base[0]-.012,base[1]-.007,z],offset(top,.037,0,-.071),0x516028);
      for(let k=0;k<7;k++){
        const t=k*tau/7+a;
        const tip=b=>[u+cos(t+b)*R,v+sin(t+b)*R,H+R*(sin(t)*.45-.31)];
        tri(top,tip(-.303),tip(.305),k%2===1?c[0]:c[1]);
      }
      tri([u-.011,v+.013,H],[u+.014,v+.01,H],[u,v-.011,H+.02],0xffbf29);
    }
  }

  function bollard(x,y,z,h) {
    const R=h*.076;
    pin(x,y,z,R*1.37,.04,iron,10);
    pin(x,y,z+.04,R,h-.05,iron,10);
    pin(x,y,z+.48*h,R+.002,.435*h,warm,10,11);
    for(let j=0;j<4;j++)
      pin(x+R*cos(.56+pi*j/2),y+R*sin(.56+pi*j/2),z+.462*h,R*.19,h*.46,iron,4);
    pin(x,y,z+h-.035,R+.004,.046,bronze);
    shade(x,y,.22,.22);
  }
  function bed(x,y,w,d,n,h=.194,lit=true) {
    const outline=(inset,z)=>oval(x,y,w-inset,d-inset,z,0,n);
    const lo=outline(.012,.003),lip=outline(0,.057),top=outline(0,h);
    const inner=outline(.145,h),fill=outline(.145,h-.037);
    connect(lo,lip,0x724c36);
    const shoulder=lit?outline(0,.082):lip;
    if(lit)on(11,()=>connect(lip,shoulder,warm));
    on(7,()=>connect(shoulder,top,0x9e7a60));
    connect(top,inner,0xd9bda0);
    connect(inner,fill,0x9b7350);
    on(6,()=>fan([x,y,h-.037],fill,0x7d5b42));
    shade(x,y,w*1.27,d*1.27,.71);
  }
  function planting() {
    bed(-2.88,-6.45,2.89,2.06,69);
    bed(5.72,-18.4,1.97,1.85,38,.178);
    bed(5.18,-24.7,1.64,1.45,27,.16,false);
    bed(13.38,-34.1,2.14,1.89,23,.19,false);
    bollard(-2.21,-5.20,.154,.641);
    bollard(5.6,-17.18,.141,.812);
    boulder(-3.53,-6.63,.131,.912,.74,.992,false,16);
    boulder(-1.269,-6.33,.139,.624,.473,.47,false,12);
    boulder(-1.17,-5.35,.145,.397,.271,.334);
    boulder(4.90,-18.43,.117,.63,.491,.543);
    boulder(5.36,-18.91,.119,.46,.425,.539);
    // Sprays lean out from a compact root collar.
    const foliage=[
      [-1.92,-5.52,.571,.82,straw],[-1.53,-5.92,.384,.552,rush],
      [-1.46,-5.061,.176,.294,rush],[-2.91,-5.026,.403,.618,rush],
      [-2.52,-5.365,.302,.449,straw],[-3.686,-5.42,.418,.688,sage],
      [-.495,-7.086,.248,.062,rush],[-1.25,-7.418,.346,.49,straw],
      [-3.32,-7.56,.31,.54,rush],[-3.907,-7.031,.287,.448,straw],
      [-2.024,-7.43,.46,.38,rush],[-4.12,-5.71,.38,.45,rush],
      [-3.98,-6.67,.37,.42,sage],[-1.758,-6.545,.365,.462,straw],
      [-1.764,-4.999,.22,.196,rush],[-2.257,-4.997,.211,.228,rush],
      [-2.674,-4.937,.244,.218,rush],[-3.467,-5.104,.203,.342,rush],
      [-1.226,-6.889,.243,.268,rush],[-1.048,-6.696,.298,.313,straw],
      [-3.186,-5.812,.368,.423,straw],[-1.05,-6.341,.178,.178,rush]
    ];
    for(const [x,y,r,h,p] of foliage)grass(x,y,.148,r,h,h>.64?148:h>.37?46:28,p);
    for(let i=0;i<222;i++){
      const a=tau*rnd(),u=.55+.443*rnd();
      const x=-2.88+2.68*u*cos(a),y=-6.45+1.851*u*sin(a);
      const r=.019+.039*rnd();
      const color=pick([0x977c6e,0xc3ab98,0x9c8276,0x7b6861,0xa39386]);
      fan([x,y,.156+r*.842],oval(x,y,r,r*.758,.148,a,4),color);
    }
    const mauve=[0xa13d77,0xe679bc],pink=[0xe168a7,0xf99fbe],cream=[0xf2d7ac,0xffdc8e];
    flowers(-2.637,-5.209,.151,.366,.316,25,pink);
    flowers(-2.782,-5.516,.151,.38,.419,19,mauve);
    flowers(-3.069,-5.353,.151,.46,.643,25,mauve);
    flowers(-2.48,-5.563,.151,.259,.498,13,cream);
    flowers(-.426,-7.084,.151,.215,.048,17,cream);
    flowers(-.401,-6.42,.151,.19,.052,14,mauve);
    flowers(-1.071,-6.842,.149,.248,.147,17,cream);
    flowers(-3.041,-5.248,.151,.194,.374,19,pink);
    flowers(-3.908,-6.934,.151,.51,.51,18,pink);
    for(const [x,y,w,d,n] of [[5.72,-18.4,1.47,1.46,17],[5.18,-24.7,1.1,1.05,8],[13.38,-34.1,1.66,1.39,8]]){
      for(let i=0;i<n;i++){
        const t=i*2.4,r=.23+.77*rnd();
        const u=x+w*cos(t)*r,v=y+d*sin(t)*r;
        grass(u,v,.136,.291+rnd()*.34,.286+rnd()*.481,19,i%3===0?straw:rush);
        if(i%4===0)flowers(u,v,.17,.405,.46,6,i%3===0?pink:cream);
      }
    }
  }



  function canopy() {
    // The lower branches frame the entrance from the starting view. Real
    // leaf pairs are attached to the forks, so the canopy has depth below it.
    const bark=0x37241f;
    const wood=(p,q,r,s,n=6)=>{
      const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
      const t=Math.atan2(q[2]-p[2],hypot(q[0]-p[0],q[1]-p[1]));
      const row=([x,y,z],w)=>ring(n,b=>[
        x-w*(sin(a)*cos(b)+cos(a)*sin(b)*sin(t)),
        y+w*(cos(a)*cos(b)-sin(a)*sin(b)*sin(t)),z+w*sin(b)*cos(t)]);
      connect(row(p,r),row(q,s),bark);
    };
    const leaf=(p,b,t,len)=>{
      const dx=cos(b),dy=sin(b),w=.22*len;
      const q=(s,k,h)=>offset(p,dx*s*len-dy*k*w,dy*s*len+dx*k*w,h*len);
      const left=q(.365,-1.39,t*.37+.06),right=q(.43,1.31,t*.41+.11);
      const tip=q(.919,0,t-.291),mid=q(.418,0,t*.397);
      const a=pick([0x442f15,0x352217,0x71350d,0x72481d,0x483714]);
      const c=pick([0xb57622,0x734c18,0x95541c,0xd98d22,0xb2641a]);
      tri(p,left,mid,a);tri(p,mid,right,c);
      tri(mid,left,tip,a);tri(mid,right,tip,c);
    };
    const fork=(p,q,r,n)=>{
      const m=offset(between(p,q,.47),.018,.006,.112);
      wood(p,m,r,r*.69);wood(m,q,r*.69,.009);
      for(let i=0;i<n;i++) {
        const a=i*2.4,d=.104+.31*rnd(),h=.13*rnd()-.213;
        const root=between(m,q,.05+.9*i/n);
        const tip=offset(root,d*cos(a),d*sin(a),h);
        wood(root,tip,.012,.004,3);
        for(let j=0;j<8;j++){
          const twig=between(root,tip,.12+j*.122);
          leaf(twig,a+(j%2===1?1:-1)*(.54+rnd()),-.51+.773*rnd(),.12+.077*rnd());
        }
      }
    };
    const root=[-4.514,-6.531,.094],low=[-4.485,-6.605,2.568];
    const pivot=[-4.15,-6.775,3.64],top=[-3.741,-6.91,4.292];
    wood(root,low,.189,.132,9);wood(low,pivot,.147,.106,8);
    wood(pivot,top,.126,.092,8);wood(top,[-3.56,-6.88,5.46],.101,.044,7);
    fork(low,[-2.724,-6.964,4.041],.062,11);
    fork(pivot,[-2.559,-6.069,4.008],.067,12);
    fork(pivot,[-3.38,-7.756,4.16],.073,11);
    const lead=[-2.371,-6.17,4.594];
    wood(pivot,lead,.085,.049);
    fork(lead,[-.993,-6.336,4.491],.044,15);
    fork(lead,[-1.691,-6.079,4.241],.039,11);
    fork(top,[-1.621,-7.951,5.11],.064,10);
    fork(top,[-4.506,-8.277,4.67],.043,9);
    fork(top,[-4.895,-5.25,4.433],.061,11);
    fork(low,[-5.901,-6.38,3.641],.072,12);
    fork(top,[-6.11,-7.341,4.76],.068,6);
    fork(pivot,[-2.706,-6.625,3.718],.042,10);
    fork(lead,[-1.998,-6.191,3.99],.034,13);
    fork(lead,[-.989,-6.822,4.534],.033,12);
    fork(pivot,[-3.434,-6.336,4.23],.039,9);
    fork(lead,[-2.371,-6.577,4.216],.029,11);
    fork(pivot,[-3.06,-6.894,4.221],.031,12);
    fork(top,[-3.754,-6.887,4.439],.039,8);
  }

  function lunarGarden() {
    const x=5.39,y=-9.18;
    const ringAt=(r,h,n=63)=>oval(x,y,r,r,h,0,n);
    const trim=ringAt(3.15,.124),edge=ringAt(3.067,.124);
    on(7,()=>{
      connect(ringAt(3.146,.004),trim,0x917563);
      connect(trim,edge,ivory);
      connect(edge,ringAt(3.067,.074),nickel);
    });
    // Curving paths in the sand run between the impact basin and the rim.
    on(6,()=>fan([x,y,.096],ringAt(3.067,.096),0xa39588));
    for(let j=0;j<7;j++){
      const r=2.713-j*.11,h=.112+.008*j;
      connect(ringAt(r,h-.025),ringAt(r-.032,h+.01),0x766e68);
      connect(ringAt(r-.032,h+.01),ringAt(r-.079,h+.006),0xb9ada0);
      connect(ringAt(r-.079,h+.006),ringAt(r-.11,h-.016),0x938e87);
    }
    // Shallow turbulent ridges interrupt the central depression.
    const level=(u,v)=>{
      const d=hypot(u,v),rho=hypot(u-.46,v-.366);
      return .101+.073*(d/2.026)+.112*exp(-((rho-.65)**2)/.026)+.041*sin(u*6.54-v*.74)*cos(v*7.8);
    };
    on(6,()=>{
      const rows=10,n=36;
      const mesh=Array.from({length:rows},(_,k)=>ring(n,(t,i)=>{
        const r=(2.026/rows)*(k+1+(k===rows-1?0:.341*(rnd()-.5)));
        const u=r*cos(t),v=r*sin(t);
        return [x+u,y+v,max(.102,level(u,v))+.021*rnd()];
      }));
      fan([x,y,.112],mesh[0],0x9b9489);
      for(let i=1;i<rows;i++)connect(mesh[i-1],mesh[i],i%2?0x979389:0xa49d94);
    });
    const peaks=[
      [-.92,-.142,.556,.581,.682],[.221,-.479,.66,.52,.407],
      [-1.24,.873,.349,.299,.36],[-1.437,.12,.247,.193,.171],
      [.017,.91,.286,.332,.319],[.927,-.77,.456,.369,.441],
      [1.472,.702,.28,.33,.245],[.619,1.536,.38,.301,.309]
    ];
    for(const [u,v,w,d,h] of peaks)
      boulder(x+u,y+v,.116,w,d,h,true,h>.5?13:8);
    for(let j=0;j<131;j++){
      const r=j<91?1.986*sqrt(rnd()):2.771+.201*rnd(),t=rnd()*tau;
      const u=r*cos(t),v=r*sin(t),z=r<2.1?max(.108,level(u,v)):.094;
      const w=r<2.1?.023+.061*rnd():.019+.021*rnd();
      const color=pick([0x675e5c,0x93867a,0x736c65,0x6b655d]);
      fan([x+u+.22*w,y+v,z+w],oval(x+u,y+v,w,w*.73,z-.009,t,4),color);
    }
    for(let j=0;j<11;j++){
      const t=4.028+.119*j,r=2.84,x0=x+r*cos(t),y0=y+r*sin(t);
      const big=j===8||j===9;
      grass(x0,y0,.093,big?.451:.233,big?.742:.231+.142*rnd(),big?59:25,j%3===0?sage:straw);
    }
    shade(x,y,3.94,3.91,.78);
  }



  // The source does not show the reverse angle. Continue the same palette
  // of low beds, route lights and timber seating on the far side of the walk.
  function promenade() {
    const bench=(x,y,w,a=0)=>{
      const place=(u,v,h)=>api.axis(x,y,u,v,a,h);
      const part=(u,v,h,d,l,H,c,m)=>box(...place(u,v,h),d,l,H,c,m,a);
      for(const side of [-1,1]){
        const u=.399*w*side;
        part(u,0,.01,.082,.492,.392,iron,7);
        part(u,.202,.189,.081,.063,.612,iron,7);
        part(u,-.009,.381,.091,.556,.041,bronze,7);
      }
      for(let j=0;j<5;j++)part(0,-.198+.094*j,.416,w,.082,.049,0xba8254,19);
      for(const h of [.588,.719])part(0,.162,h,w,.06,.107,0xb9835e,19);
      shade(x,y,w*.86,.814,.71,a);
    };
    for(const sign of [-1,1]) {
      const x=sign*5.634,y=10.39;
      bed(x,y,2.357,1.433,29,.182);
      for(let j=0;j<13;j++){
        const a=j*2.4,w=.396+.146*rnd(),r=.254+.586*rnd();
        grass(x+1.95*r*cos(a),y+1.143*r*sin(a),.138,w,.295+.379*rnd(),13,j%3===0?straw:rush);
      }
      bollard(x-sign*1.48,y-.52,.143,.789);
      bench(x,y-1.811,2.56);

      for(const cy of [-7.811,3.86]){
        const cx=sign*17.53;
        bed(cx,cy,1.525,1.864,19,.175,cy>0);
        for(let k=0;k<7;k++){
          const a=k*2.4,r=.45+.44*rnd();
          grass(cx+r*cos(a),cy+1.47*r*sin(a),.134,.549,.568+.239*rnd(),10,cy>0?sage:straw);
        }
        bench(cx-2.1*sign,cy,2.445,sign*-pi/2);
      }
    }
    for(let i=-2;i<=2;i++)bollard(i*7.1,18.363,.003,.73);
  }

  function terrace() {
    const X=-2.245,Y=-9.6;
    const top=.789;
    box(X,Y,.727,1.08,.759,.062,0xcba881,19);
    for(const side of [-1,1]) {
      box(X,Y+side*.285,.03,.071,.071,.711,0x493937,7);
      box(X,Y+side*.285,.011,.468,.101,.03,0x4d3d3a,7);
    }
    shade(X,Y,1.14,.86);
    // Open laptop with beveled case, a travel flask and a paper notebook.
    const u=X-.216;
    box(u,Y,top,.342,.368,.021,0x8e8783,7);
    box(u-.041,Y,top+.021,.178,.319,.004,0x292734);
    for(let i=0;i<5;i++)for(let j=0;j<11;j++)
      api.flat(u-.111+.033*i,Y-.135+j*.027,.026,.02,0x43404a,0,top+.026);
    const lid=(du,v,t)=>[u+.149+du+t*.081,Y+v,top+.024+t*.283];
    on(7,()=>{
      const edge=s=>[lid(s,-.185,0),lid(s,.185,0),lid(s,.185,1),lid(s,-.185,1)];
      connect(edge(-.006),edge(.008),0x928a86);
      quad(...edge(.008),0xb7b2ae);quad(...edge(-.006),0x34343b);
    });
    on(18,()=>quad(lid(-.008,-.166,.07),lid(-.008,.166,.07),
      lid(-.008,.166,.94),lid(-.008,-.166,.94),0x355173));
    fan(lid(.01,0,.51),ring(8,a=>lid(.01,.027*cos(a),.51+.089*sin(a))),0x49352e);
    const bx=X+.119,by=Y+.188;
    pin(bx,by,top,.046,.266,0x1a283e,10);
    pin(bx,by,top+.266,.036,.043,0x212438,10);
    pin(bx,by,top+.309,.029,.03,iron,10);
    pin(bx,by,top+.292,.037,.011,nickel,10);
    box(X+.349,Y+.025,top+.002,.294,.316,.018,0xe6d2b7,9,.06);
    pipe([X+.211,Y-.081,.817],[X+.362,Y-.068,.817],.008,0x48404c,6);
    for(const side of [1,-1]) {
      const x=X-.807*side,y=Y+.096;
      const p=(u,v,h)=>[x+side*(.992*u+.127*v),y+.992*v-.127*u,h];
      const stem=(a,b,r,c,n=6,m=9)=>pipe(p(...a),p(...b),r,c,n,m);
      const loft=(rows,c,n=10)=>{
        let last;
        for(const [i,[u,v,h,w,d]] of rows.entries()){
          const row=ring(n,a=>p(u+w*cos(a),v+d*sin(a),h));
          if(last)connect(last,row,c);
          if(i===0||i===rows.length-1)fan(p(u,v,h),row,c);
          last=row;
        }
      };
      // Bent tubular frame and a curved, lightly upholstered seat back.
      for(const k of [-1,1]) {
        const rail=(a,b)=>stem(a,b,.014,0x625653,6,7);
        rail([-.239,k*.238,.009],[-.156,k*.211,.442]);
        rail([.219,k*.238,.009],[.177,k*.211,.442]);
        rail([-.174,k*.22,.401],[.213,k*.221,.401]);
        rail([-.181,k*.22,.367],[-.296,k*.209,.889]);
        rail([-.191,k*.22,.652],[.135,k*.22,.64]);
        rail([.135,k*.22,.64],[.18,k*.22,.576]);
        rail([.18,k*.22,.576],[.179,k*.221,.417]);
      }
      loft([[0,0,.399,.23,.244],[0,0,.43,.233,.263],[0,0,.469,.213,.251]],0x988072,12);
      const rest=(s,a,t)=>p(-.208-.112*t+.08*(1-cos(a))+s,.267*sin(a),.462+t*.439);
      for(let i=0;i<9;i++) {
        const a=(i/9-.5)*2.299,b=((i+1)/9-.5)*2.299;
        for(const u of [-.017,.024])quad(rest(u,a,0),rest(u,a,1),rest(u,b,1),rest(u,b,0),0xa88a77);
        for(const t of [0,1])quad(rest(-.017,a,t),rest(.024,a,t),rest(.024,b,t),rest(-.017,b,t),0xd7bca8);
        for(const k of [a,b])if(abs(k)>1.14)
          quad(rest(-.017,k,0),rest(.024,k,0),rest(.024,k,1),rest(-.017,k,1),0xd2b59d);
      }
      shade(x,y,.686,.743,.839);
    }
  }

  on(9,()=>{
    sunset();
    chapel();
    skytram();
    // Seed the garden sections independently to preserve their silhouettes.
    seed=2879631995;grounds();
    seed=1968493044;planting();
    seed=2964735933;canopy();
    seed=2651100693;lunarGarden();
    terrace();
    seed=236027;promenade();
  });
}
