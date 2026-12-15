// Three Arizona interiors. Each has its own local coordinate frame in metres.
// The Horizon Bay reference is the separate temporary campus in Tempe.
const {cos,sin,PI,hypot,atan2}=Math, tau=2*PI;
const black=0x23252e, pearl=0xf5f4ee, cream=0xe5e1d9,
  aluminum=0xa5aab1, ice=0xe6f3ff, brass=0xcda271;
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const range=(n,fn)=>Array.from({length:n},(_,j)=>fn(j));
function tint(a,b,t){
  const channel=s=>Math.round((a>>s&255)*(1-t)+(b>>s&255)*t);
  return channel(16)<<16|channel(8)<<8|channel(0)
}
const ellipse=(x,y,rx,ry,z,n=24,a=0)=>range(n,j=>{
  const u=rx*cos(j*tau/n),v=ry*sin(j*tau/n);
  return [x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,z];
});
function rounded(x,y,w,d,r,z,n=5,a=0){
  const out=[];
  for(let k=0;k<4;k++){
    const tx=(w/2-r)*(k===0||k===3?1:-1),ty=(d/2-r)*(k<2?1:-1);
    for(let j=0;j<=n;j++){
      const t=PI/2*(k+j/n), u=tx+r*cos(t),v=ty+r*sin(t);
      out.push([x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z])
    }
  }
  return out
}
function toolkit(api) {
  const {T,tri,quad,rect,connect,slab,disk,axis,azBeam,withFinish,screenPanel,marks}=api;
  const Q=(a,b,c,d,col,m=9)=>withFinish(m,()=>quad(a,b,c,d,col));
  const face=(loop,col,m=9)=>withFinish(m,()=>{
    for(let j=2;j<loop.length;j++)tri(loop[0],loop[j-1],loop[j],col)
  });
  const cap=(path,c,m=9)=>withFinish(m,()=>{
    const polygon=path.map(([x,y])=>new T.Vector2(x,y));
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(polygon,[]))tri(path[i],path[j],path[k],c)
  });
  const band=(a,b,c,m=9)=>withFinish(m,()=>connect(a,b,c));
  const beam=(p,q,r,c,m=9,n=6)=>withFinish(m,()=>azBeam(p,q,r,c,n));
  const line=(path,r,c,m=9,n=6)=>{for(let j=1;j<path.length;j++)beam(path[j-1],path[j],r,c,m,n)};
  const box=(x,y,w,d,z,h,c,m=9,a=0,top=c)=>{
    withFinish(m,()=>slab(x,y,w,d,z,h,c,a,top));
    if(h>0)face(rect(x,y,w,d,a,z),c,m)
  };
  const cyl=(x,y,r,z,h,c,m=9,n=24)=>{
    withFinish(m,()=>disk(x,y,r,r,z,h,c,0,c,n));
    if(h>0)face(ellipse(x,y,r,r,z,n),c,m)
  };
  function join(p,q,w,h,c,m=9){
    const [x,y,z]=p,[u,v]=q;
    box((x+u)/2,(y+v)/2,hypot(u-x,v-y),w,z,h,c,m,atan2(v-y,u-x))
  }
  function upholster(x,y,w,d,z,h,r,c,a=0,m=9,n=4) {
    r=Math.min(r,.47*w,.47*d,.46*h);
    let last;
    for(const [u,v] of [[.87,0],[.24,.22],[0,.83],[0,h/r-.83],[.24,h/r-.22],[.87,h/r]]){
      const loop=rounded(x,y,w-2*u*r,d-2*u*r,(1-u)*r,z+v*r,n,a);
      if(last)band(last,loop,c,m);else face(loop,c,m);
      last=loop;
    }
    face(last,c,m)
  }
  function ball(x,y,z,w,d,h,c,m=9,n=10,a=0){
    let prev;
    for(let j=0;j<=6;j++) {
      const t=PI*(j/6-.5),k=Math.max(.002,cos(t));
      const ring=ellipse(x,y,w*k,d*k,z+h*sin(t),n,a);
      if(prev)band(prev,ring,c,m);
      prev=ring
    }
  }
  // Rotate a lathe around an arbitrary horizontal or vertical shaft.
  function turn(p,q,profile,col,m=9,n=18){
    const core=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize();
    const e=core.clone().cross(Math.abs(core.z)<.995?new T.Vector3(0,0,1):new T.Vector3(1,0,0)).normalize();
    const f=core.clone().cross(e);
    let last;
    for(const [t,r,c=col,k=m] of profile){
      const center=new T.Vector3(...mix(p,q,t));
      const ring=range(n,j=>center.clone().addScaledVector(e,r*cos(tau*j/n)).addScaledVector(f,r*sin(tau*j/n)).toArray());
      if(last)band(last,ring,c,k);else face(ring,c,k);
      last=ring
    }
    face(last,col,m)
  }
  function plant(x,y,z,s=1,n=21){
    for(let i=0;i<n;i++){
      const a=i*2.399, h=s*(.33+.42*(i%7)/6),l=s*(.12+.21*(i%6)/5),r=.044*s;
      const pt=(v,u,k)=>[x+cos(a)*v-sin(a)*u,y+sin(a)*v+cos(a)*u,z+h*k];
      const base=pt(.035,0,0),leaf=pt(.53*l,0,.87),end=pt(l,0,.82),c=[0x4d6b35,0x31562e,0x76813e,0x384e31,0x606d39][i%5];
      for(let k of [-1,1])Q(base,pt(.42*l,k*r,.72),end,leaf,c)
    }
  }
  function frame(x,y,a=0,z0=0){
    const p=(u,v,z)=>axis(x,y,u,v,a,z+z0);
    const b=(u,v,w,d,z,h,c,m=9,angle=0,top=c)=>{const [X,Y,Z]=p(u,v,z);box(X,Y,w,d,Z,h,c,m,a+angle,top)};
    const r=(A,B,R,c,m=9,n=6)=>beam(p(...A),p(...B),R,c,m,n);
    const l=(path,R,c,m=9,n=6)=>line(path.map(e=>p(...e)),R,c,m,n);
    const q=(a,b,c,d,col,m=9)=>Q(p(...a),p(...b),p(...c),p(...d),col,m);
    const soft=(u,v,w,d,z,h,r,c,m=9,n=4)=>{const [X,Y,Z]=p(u,v,z);upholster(X,Y,w,d,Z,h,r,c,a,m,n)};
    const oval=(u,v,z,w,d,h,c,m=9,n=10)=>ball(...p(u,v,z),w,d,h,c,m,n,a);
    return {p,b,r,l,q,soft,oval}
  }
  function tiles(w,d,x,y,z,size,c,grout){
    box(x,y,w,d,z-.1,.1,c);
    for(let i=-w*.5+size;i<w*.5;i+=size)box(x+i,y,.009,d,z+.002,0,grout);
    for(let i=-d*.5+size;i<d*.5;i+=size)box(x,y+i,w,.009,z+.0022,0,grout)
  }
  return {Q,face,cap,band,beam,line,box,join,cyl,upholster,ball,turn,frame,plant,tiles,marks,screenPanel}
}

function workshop(api){
  const K=toolkit(api);
  const {box,beam,line,ball,cyl,turn,frame,band,Q,marks,tiles,screenPanel}=K;
  const floor=0x656779,offwhite=0xced3df,quartz=0xadafbe,slate=0x4a4e5c,blue=0x347c9e,chrome=0xb1b8c0;
  tiles(13.2,16.9,0,-2.05,0,2.7,floor,0x797a85);
  const Z=x=>6.57+.217*x;
  // A slightly raked soffit follows the sloping meeting line of the windows.
  function roof(a,b,l,r,h,c,m){
    const p=(x,y)=>[x,y,Z(x)+h];
    Q(p(a,l),p(a,r),p(b,r),p(b,l),c,m)
  }
  roof(-6.64,6.64,-10.54,6.44,0,0xe3dfdc,9);
  for(let j=-4;j<=4;j++)for(let i=-1;i<=1;i++){
    const x=1.42*j,y=-2+i*5.6;
    roof(x-.102,x+.102,y-1.91,y+1.91,-.017,slate,9);
    roof(x-.087,x+.087,y-1.89,y+1.89,-.021,0xfff7ee,18)
  }
  // Tall glazed overlooking wall, with staggered seams matching the drawing.
  const glassLines=[-6.58,-6.21,-5.51,-4.64,-3.61,-2.443,-1.063,.52,2.311,4.396,6.59];
  // Daylight through the tall glazed wall. Subdivide the polished floor
  // along the window joints to preserve the line of the overhang and the
  // changing cast of each mullion as one walks around the demonstration.
  const shine=(x,y)=>Math.exp(-.18*(x+.259)**2-.43*Math.max(0,y+6.68));
  const under=(x,y)=>{
    let power=0;
    for(let [X,Y,w,d] of [[-3.285,-9.092,1.87,.973],[2.57,-6.887,1.358,1.112]]){
      const cut=Math.max(0,Math.abs(y-Y)-d*.69);
      const dx=Math.max(0,Math.abs(x-X+.243*cut)-w*.68);
      power+=Math.exp(-5.1*(dx/w)**2-4.63*(cut/d)**2)
    }
    return Math.min(1,power)
  };
  for(let i=1;i<glassLines.length;i++){
    const a=glassLines[i-1],b=glassLines[i];
    const pt=(u,t)=>{
      const x=a+(b-a)*u;
      return [x-.468*t,-10.424+t*(3.489-.118*x),.001]
    };
    for(let j=0;j<20;j++)for(let k=0;k<7;k++){
      const u=k/7,v=(k+1)/7,t=j/20,s=(j+1)/20;
      const [x,y]=pt((u+v)*.5,(t+s)*.5);
      if(x<-6.12||x>6.12)continue;
      const daylight=tint(0xd6d9de,0xb8c2d7,.47*t+.37*shine(x,y));
      const color=tint(daylight,0x737987,.67*under(x,y));
      Q(pt(u,t),pt(v,t),pt(v,s),pt(u,s),color);
    }
    const mullion=(u,t)=>{const p=pt(u,t);p[2]=.00165;return p};
    if(i>1)Q(mullion(0,0),mullion(.024,0),mullion(.026,1),mullion(0,1),0xa1a7b3);
  }
  for(let i=0;i<42;i++)for(let j=0;j<32;j++){
    const pt=(u,t)=>{
      const x=-5+10*u/42;
      return [x,-6.935-.118*(x+.468)+7.53*t/32,.001]
    };
    const [x,y]=pt(i+.5,j+.5);
    const softness=shine(x,y),depth=under(x,y);
    if(softness<.011&&depth<.018)continue;
    const reflected=tint(tint(floor,0xa1b9d9,softness*.62),0x424450,depth*.47);
    Q(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),reflected)
  }
  for(let j=0;j<glassLines.length;j++){
    const a=glassLines[j],b=glassLines[j+1],y=-10.44;
    if(b!==undefined)Q([a,y,0],[b,y,0],[b,y,Z(b)],[a,y,Z(a)],0xd2e3f6,17);
    box(a,y,.019,.045,0,Z(a),slate,7);
    box(a+.014,y+.006,.005,.045,.012,Z(a)-.012,0xecebed,7);
    if(j%2)box(a-.074,y+.008,.121,.016,0,Z(a)-.024,0xbed6ed,17)
  }
  box(0,-10.423,13.2,.077,0,.038,aluminum,7);
  box(0,6.43,13.28,.15,0,8,cream);
  for(let k of [-1,1]){
    box(k*6.7,-2.07,.22,17.16,0,Z(k*6.6)+.15,0xe1dfe2);
    for(let j=0;j<10;j++){
      const y=-9.59+j*1.66;
      box(k*6.57,y,.034,1.646,2.42,Z(k*6.6)-2.4,0xe6e3e2);
      box(k*6.34,y,.50,1.65,0,.87,quartz);
      box(k*6.335,y,.53,1.65,.875,.046,ice,7);
      box(k*6.301,y,.057,1.651,.08,.76,0xc9c8ce);
      for(let t of [-1,1])box(k*6.218,y+t*.815,.64,.028,.935,1.51,offwhite,7);
      box(k*6.27,y,.601,1.66,2.392,.111,0xf1eff1);
      box(k*6.28,y,.457,1.53,2.369,.03,ice,18);
      box(k*6.011,y,.018,1.59,.953,1.40,0xc6c9ce,17);
      if(j%3!==0){
        box(k*6.32,y,.236,.69,.921,.136,0xbcc1c5,7);
        box(k*6.32,y,.18,.49,1.056,.396,0x374663);
        for(let m=-1;m<2;m++)box(k*6.206,y+m*.141,.03,.091,1.147,.20,0x728eb2,13);
      } else arm(k*6.33,y,k>0?PI:0,.43,.929);
      box(k*6.024,y,.08,1.636,0,.087,black);
    }
    const a=k<0?-PI/2:PI/2;
    const {p,b}=frame(k*6.43,k>0?-7.918:-8.67,a);
    const H=k>0?2.613:1.77;
    b(0,0,2.41,.098,2.59,H,black);
    b(0,.053,2.32,.033,2.628,H-.076,0x202a3e);
    const uv=(k<0?[[0,246],[90,272],[90,407],[0,392]]:[[1336,108],[1399,67],[1399,336],[1336,354]]).map(([x,y])=>[x/1400,y/905]);
    screenPanel('media/az/az12.webp',[p(-1.148,.071,2.53+H),p(1.148,.071,2.53+H),p(1.148,.071,2.645),p(-1.148,.071,2.645)],uv)
  }
  for(let q of [-1,1]) {
    box(q*1.01,6.33,1.986,.08,0,2.96,0x7b818d,7);
    box(q*1.01,6.28,1.827,.03,.8,1.974,0x374858,13);
    box(q*.211,6.206,.047,.084,1.064,.72,chrome,7);
    for(let j of [0,1])bench(q*3.57,3.56-j*4.48,2.64,1.39);
    terminal(q*3.26,3.31,PI,1);
    arm(q*3.04,-.85,q>0?PI:0,.78);
  }
  api.signage('ENGINEERING',0,6.255,3.47,2.95,.303,PI,black);
  box(0,6.298,4.169,.078,2.973,.128,slate,7);
  box(0,6.291,4.56,.08,3.026,.871,0xf6f5f4);
  box(0,6.237,4.56,.056,3.911,.032,0xe2f1ff,18);
  for(let k of [-1,1]){
    box(k*2.072,6.286,.106,.091,0,3.094,slate,7);
    box(k*2.361,6.267,.217,.107,1.226,.316,slate,7);
    box(k*2.361,6.208,.18,.012,1.296,.214,0x618daa,18);
    box(k*4.474,6.294,4.207,.044,0,.108,slate);
    box(k*4.474,6.294,4.207,.067,2.601,.071,0x89a7b8);
    for(let i=-3;i<=3;i++){
      box(k*4.473,6.294,3.121,.042,4.154+i*.064,.056,0xa8b0b9,7);
      box(k*4.473,6.26,3.098,.048,4.151+i*.064,.014,slate,7)
    }
    optics(k*3.982,3.617,.92);
    for(let j=1;j<=2;j++)optics(k*(2.522+j*.463),-1.179,.92)
  }
  function bench(x,y,w,d){
    box(x,y,w-.148,d-.148,.012,.119,black);
    box(x,y,w-.052,d-.052,.131,.721,quartz);
    box(x,y,w,d,.849,.056,offwhite,7);
    box(x,y,w-.11,d-.107,.905,.011,slate);
    box(x,y,w-.123,d-.12,.916,.004,0x8c95a1,7);
    for(let k of [-1,1]){
      const j=frame(x,y,k===1?0:PI),n=Math.max(1,Math.round(w/.603));
      for(let a=0;a<n;a++){
        const u=(a+.5-n/2)*(w-.09)/n;
        const row=a!==n-1||w<1.6;
        for(let b=0;b<(row?1:4);b++){
          j.b(u,d/2-.024,(w-.09)/n-.009,.02,.144+(row?0:.172*b),row?.686:.165,0xbec1c9);
          j.b(u,d/2-.011,.207,.014,(row?.767:.263+.172*b),.012,slate,7)
        }
      }
    }
    marks.push([x,y,w*.88,d*1.1,.72])
  }
  function terminal(x,y,a,s=.9){
    const {b,p}=frame(x,y,a,.913);
    b(0,0,.391*s,.21*s,.005,.021,chrome,7);
    b(0,0,.089*s,.047*s,.026,.266*s,chrome,7);
    b(0,0,.687*s,.052*s,.121*s,.422*s,slate);
    b(0,.029*s,.662*s,.009,.141*s,.384*s,0x182539);
    for(let i=0;i<5;i++){
      const z=(.189+i*.071)*s;
      b(-.18*s,.035*s,.221*s,.005,z,.012,0x457097,18);
      b(.015*s,.035*s,(.03+i*.017)*s,.004,z,.008,ice,18)
    }
    for(let j=0;j<2;j++){
      const ring=range(31,i=>p((.171+.117*cos(i*tau/30))*s,.039*s,(.338+(.131-.076*j)*sin(i*tau/30))*s));
      line(ring,.004,0x7ad2ec,18,4)
    }
    b(0,.241*s,.399*s,.148*s,.012,.018,black);
    for(let j=0;j<4;j++)b(0,(.187+j*.03)*s,.373*s,.017,.032,.003,0x575b66);
    b(.291*s,.265*s,.062,.1,.013,.031,black)
  }
  function arm(x,y,a,s=1,h=.921){
    const {p}=frame(x,y,a,h);
    const at=point=>p(...point.map(o=>o*s));
    const nodes=[[0,0,0],[0,0,.227],[.315,0,.592],[-.143,0,.815],[-.289,0,.783],[-.391,0,.655]];
    cyl(x,y,.152*s,h,.045*s,0x757681,7);
    for(let i=0;i<nodes.length-1;i++){
      const start=at(nodes[i]),end=at(nodes[i+1]),R=s*(.101-i*.014);
      turn(start,end,[[0,R],[.127,R*1.096],[.17,R],[.88,R*.741],[1,R*.771]],i===4?slate:pearl,9,12);
      const [u,v,z]=nodes[i+1];
      turn(at([u,v-.091,z]),at([u,v+.091,z]),[[0,R*.66],[.104,R],[.153,R,chrome],[.851,R*1.086,pearl],[1,R*.82,slate]],black,7,12);
    }
    for(let k of [-1,1]){
      line([at([-.379,k*.029,.679]),at([-.409,k*.046,.632]),at([-.478,k*.045,.589]),at([-.465,k*.021,.55])],.009*s,black,7,5);
      const tube=range(13,i=>{const t=i/12;return at([.244*(1-t)-.29*t, k*.04, .558+t*.201+.189*sin(PI*t)])});
      line(tube,.007*s,black,9,5)
    }
  }
  function optics(x,y,h) {
    const {b,r}=frame(x,y,0,h);
    b(0,0,.171,.256,0,.032,black);b(0,0,.113,.134,.047,.016,slate);
    r([0,-.08,.036],[0,-.075,.273],.03,offwhite);
    r([0,-.075,.273],[0,.069,.304],.037,pearl);
    r([0,.048,.286],[0,.05,.171],.019,chrome,7);
    for(let k of [-1,1])r([.018*k,.04,.311],[.02*k,.081,.381],.015,black)
  }
  // Primary benches, twin demonstration arms and a scale orbiter on its stand.
  bench(2.57,-6.887,2.396,1.884);
  bench(-3.285,-9.092,3.487,1.557);
  arm(2.914,-6.37,.2,.968);
  optics(3.389,-6.28,.92);optics(1.565,-7.26,.92);
  for(let k=0;k<2;k++)terminal(1.917+k*.871,-7.403,.047,.85);
  terminal(-1.921,-8.826,-.265,.949);
  terminal(-3.976,-8.958,PI-.16,1.081);
  optics(-3.209,-8.942,.92);arm(-4.067,-9.17,PI,.722);
  for(let i=0;i<2;i++){
    const x=i===0?-3.143:-4.11,y=-7.92;
    cyl(x,y,.056,.065,.545,chrome,7);
    cyl(x,y,.194,.018,.048,black);
    cyl(x,y,.161,.552,.055,0x604739);
    api.withFinish(7,()=>api.arc(x,y,.143,.011,.216,.015,aluminum))
  }
  bench(2.013,-1.995,1.737,1.94);bench(-1.906,-1.925,1.884,1.99);
  const orb=frame(1.548,-2.667,.329,1.115);
  orb.b(0,0,.413,.209,-.193,.018,black);
  orb.r([0,0,-.183],[0,0,-.015],.01,aluminum,7);
  turn(orb.p(-.228,0,0),orb.p(.253,0,0),[[0,.037],[.066,.051],[.098,.058,black],[.111,.062,pearl],[.144,.062],[.148,.058,black],[.189,.071,pearl],[.469,.071],[.5,.065,brass],[.554,.067,0xa9874f],[.61,.067,black],[.63,.061,aluminum],[.88,.059,cream],[.901,.063,pearl],[1,.041,0x6e757e]],slate,7,22);
  for(let k of [-1,1]){
    orb.r([0,0,0],[0,k*.446,.025],.012,chrome,7);
    orb.b(0,k*.321,.17,.397,.025,.009,0x183e77,13);
    for(let j=-2;j<=2;j++)orb.b(j*.037,k*.321,.003,.397,.035,.003,0x7a96b1);
    for(let j=0;j<8;j++)orb.b(0,k*(.128+j*.055),.17,.003,.036,.003,0x9fb6c9)
  }
  for(let j=0;j<4;j++){
    box(1.842+j*.033,-2.249,.03,.099,.92,.043,0x925f32,7);
    cyl(1.842+j*.033,-2.218,.011,.964,.026,black,7,8)
  }
  // Transparent desktop live orbital display, raised traces and projection ring.
  const C=frame(-1.267,-2.269,-.528,.923);
  C.b(0,0,.548,.254,0,.018,black);
  C.b(0,0,.526,.236,.019,.006,0x265678,13);
  C.q([-.267,0,.021],[.267,0,.021],[.267,0,.502],[-.267,0,.502],0x326195,17);
  C.l([[-.267,0,0],[-.267,0,.502],[.267,0,.502],[.267,0,0]],.0021,0x88e9fc,18,4);
  for(let i=0;i<5;i++){
    const ring=range(41,j=>{
      const a=j*tau/40;
      return i<3?C.p(.12*cos(a),.107*sin(a)*sin(i*1.1),.244+.124*sin(a)*cos(i*1.1)):C.p((.21-.023*(i-3))*cos(a),.095*sin(a),.032+.008*(i-3))
    });
    line(ring,.0019,i%2?0xbfeeff:0x4cb6da,18,4)
  }
  C.oval(0,0,.244,.108,.104,.111,0x649ec4,17,20);
  // Polar graticules, points of interest and a light column projected by
  // the orbital teaching instrument. All remain visible around its far side.
  for(let i=-2;i<=2;i++){
    const phi=i*PI*.125;
    const loop=range(21,j=>C.p(.109*cos(phi)*cos(j*PI/10),.104*cos(phi)*sin(j*PI/10),.244+.11*sin(phi)));
    line(loop,.00082,0xabecf9,18,3)
  }
  for(let i=0;i<29;i++){
    const theta=i*2.399,delta=.71*sin(i*8.27);
    C.b(.112*cos(theta)*cos(delta),.107*sin(theta)*cos(delta),.0042,.0042,.244+.109*sin(delta),.0044,i%7?0x86e7f8:0xffbd89,18);
  }
  const halo=(r,z)=>ellipse(-1.267,-2.269,r,r,z,20);
  band(halo(.011,.952),halo(.071,1.073),0x77d7f9,17);
  cyl(-1.267,-2.269,.018,.953,.012,0x89ebff,18,14);
  for(let j=0;j<9;j++){
    C.b(-.212,0,.032+(j%4)*.014,.006,.451-j*.015,.004,0xb8ebf8,18);
    C.b(.218,0,.045-(j%3)*.008,.006,.218-j*.015,.003,j===2?0xf6ad71:0x5bc2e0,18)
  }
  box(-1.435,-1.62,.385,.223,.923,.018,0x59596d);
  box(-1.499,-1.606,.171,.017,.943,.008,black);
  for(let j=0;j<5;j++){
    cyl(-1.56+j*.048,-2.009,.017,.923,.127,aluminum,7,8);
    cyl(-1.56+j*.048,-2.009,.018,1.05,.023,blue,9,8)
  }
  // Model the view outside as well. Distant glazing, terraced planted roofs,
  // round-ended paths and a desert rock garden sit beyond the glass.
  box(0,-56,153,91,-2.131,.168,0xd5b293);
  box(0,-51.7,10,82,-1.952,.045,0xe7ddd5);
  for(let i=0;i<19;i++){
    box(0,-13.1-4.125*i,9.96,.027,-1.904,.003,0xcbbdb1)
  }
  const path=range(29,i=>[-68+136*i/28,-38-Math.sin(i*.293)*11.4]);
  for(let i=1;i<path.length;i++)K.join([...path[i-1],-1.881],path[i],5,.016,0xe2d4c9);
  const rand=api.rnd;
  function pavilion(x,y,width,d,h,swivel){
    for(let i=0;i<2;i++){
      const z=-1.88+h*i*.5;
      const wx=width-i*1.35,wy=d-i*1.16;
      const segments=Math.abs(y)>80?20:40;
      const ring=(r,q)=>ellipse(x,y,wx+r,wy+r,q,segments,swivel);
      band(ring(0,z+.099),ring(0,z+h*.5),0x667081,13);
      band(ring(2.38,z),ring(2.22,z+.63),pearl);
      band(ring(2.22,z+.63),ring(0,z+.79),quartz);
      band(ring(0,z+h*.5-.73),ring(1.77,z+h*.5-.351),0xd7d4cf);
      band(ring(1.77,z+h*.5-.351),ring(1.786,z+h*.5),pearl);
      const ribs=ring(.041,z+.67);
      for(const [u,v] of ribs)beam([u,v,z+.659],[u,v,z+h*.5-.23],.067,chrome,7,5);
      if(i===1){
        K.face(ring(1.786,z+h*.5),offwhite);
        api.withFinish(2,()=>api.disk(x,y,wx*.72,wy*.74,z+h*.5+.017,.031,0x879048,swivel));
      }
    }
  }
  for(let k of [-1,1]){
    pavilion(k*23.82,-22.22,10.597,14.872,9.872,k*.085);
    pavilion(k*12.76,-70.34,9.026,8.74,6.002,k*.049);
    for(let i=0;i<7;i++)pavilion(k*(25.1+9.707*i),-88.3+3*i,4.018,4.645,6.037,0);
    for(let j=0;j<24;j++){
      const x=k*(3.4+rand()*8.82),y=-16.2-rand()*30.5;
      const s=.389+rand()**2*1.566;
      ball(x,y,-1.97+s*.211,1.221*s,.762*s,.833*s,[0xa66743,0xd08659,0xc98052,0xe1a77b][j%4],6,6,rand()*PI);
      api.shrub(x-.789,y+.369,-1.938,s*1.627,s*.852,j%3);
      if(j%7===1){
        cyl(x+.602,y-.683,.135,-1.94,3.9,0x7e8745,9,9);
        for(let t of [-1,1])line([[x+.618,y-.682,-.54],[x+.618+.542*t,y-.682,-.314],[x+.618+.643*t,y-.682,.76]],.111,0x7e8745,9,8);
      }
    }
  }
  // The distant commons has a broad planted crown above the two
  // domed pavilions. Its flared edge shelters the upper gallery.
  pavilion(6.3,-104,12.3,12,10.14,.085);
  const crown=(rx,ry,z)=>ellipse(6.3,-104,rx,ry,z,48,.085);
  band(crown(10.81,10.54,6.87),crown(15.66,13.76,8.24),offwhite);
  band(crown(15.66,13.76,8.24),crown(15.13,13.3,8.57),pearl);
  K.face(crown(15.13,13.3,8.57),cream);
  K.face(crown(13.38,12.11,8.59),0x95985d,2);
  for(let i=0;i<10;i++){
    const x=-1.2+i*1.634,y=-101.8+3.37*sin(i*4.3),z=9.67+(i%3)*.48;
    cyl(x,y,.119,8.57,z-8.57,0x73533d,9,6);
    for(let j=0;j<3;j++){
      const t=j*tau/3+i;
      ball(x+.714*cos(t),y+.64*sin(t),z+.247*j,1.098,.963,.837,[0x536227,0x737941,0x91954e][(j+i)%3],2,7)
    }
  }
  // Low arched glass roofs on the paired pavilions across the courtyard.
  for(const k of [-1,1]){
    const ring=(r,z)=>ellipse(k*12.76,-70.34,8.47*r,8.11*r,z,42,k*.049);
    for(let j=0;j<7;j++){
      const p=i=>ring(cos(.217*i),4.12+sin(.217*i)*1.51);
      band(p(j),p(j+1),j===0||j>=5?pearl:0x7d8798,j===0||j>=5?9:13)
    }
    K.face(ring(cos(.217*7),5.633),pearl)
  }
  // A pedestrian crossing spans the lower desert walk. The two flanking
  // galleries bend toward it from the laboratory's glazed wings.
  function crossing(path,width,opening){
    const pair=path.map(([x,y,z],i)=>{
      const p=path[Math.max(0,i-1)],q=path[Math.min(path.length-1,i+1)];
      const t=atan2(q[1]-p[1],q[0]-p[0])+PI*.5;
      return s=>[x+s*cos(t)*width*.5,y+s*sin(t)*width*.5,z]
    });
    for(let i=1;i<pair.length;i++){
      const a=pair[i-1],b=pair[i],up=([x,y,z],h)=>[x,y,z+h];
      Q(a(-1),a(1),b(1),b(-1),cream);
      Q(up(a(-1),-.44),up(a(1),-.44),up(b(1),-.44),up(b(-1),-.44),quartz);
      for(let s of [-1,1]){
        const p=a(s),q=b(s);
        Q(p,q,up(q,-.44),up(p,-.44),pearl);
        if(opening?.(i,s))continue;
        Q(p,q,up(q,.842),up(p,.842),0xd4e7ee,17);
        beam(up(p,.867),up(q,.867),.038,pearl,7,5);
        beam(p,up(p,.867),.029,chrome,7,5)
      }
    }
  }
  crossing(range(37,i=>[(i-18)*.83,-43.84+.011*(i-18)**2,.724]),4.2,
    (i,s)=>s===-1?i>=17&&i<=20:i<5||i>32);
  const ramp=i=>[.78*sin(i*.125),-45.91-i*1.927,.724+i*.129];
  crossing(range(26,ramp),2.57);
  for(const i of [5,12,19]){
    const [x,y,z]=ramp(i);
    const pier=(rx,ry,h)=>ellipse(x,y,rx,ry,h,14);
    band(pier(.365,.66,-1.97),pier(.365,.66,z-1.14),quartz);
    band(pier(.365,.66,z-1.14),pier(1.158,1.934,z-.296),offwhite)
  }
  for(const k of [-1,1]){
    crossing(range(21,i=>[k*(7.34+.724*i-.0189*i*i),-11.2-i*1.49,i*.0362]),3.99);
    for(let i=0;i<13;i++){
      const a=i/13,b=(i+1)/13;
      const pane=(t,z)=>[k*(6.59+7.09*t+1.96*sin(t*PI)),-10.51-21.4*t,z];
      const top=t=>4.39-.948*sin(t*PI)+Math.exp(-8*t)*(Z(k*6.59)-4.39);
      Q(pane(a,.06),pane(b,.06),pane(b,top(b)),pane(a,top(a)),0x8fa8c2,13);
      beam(pane(a,.06),pane(a,top(a)),.039,slate,7,5);
      for(const z of [0,1]){
        const edge=(t,u,h)=>{let p=pane(t,h);p[0]-=k*u*Math.min(1,t*7);return p};
        const base=t=>z?top(t):.052+.58*t;
        Q(edge(a,0,base(a)),edge(b,0,base(b)),edge(b,1.17,base(b)),edge(a,1.17,base(a)),quartz);
        Q(edge(a,1.17,base(a)),edge(b,1.17,base(b)),edge(b,1.17,base(b)+.38),edge(a,1.17,base(a)+.38),pearl)
      }
    }
    for(let [x,y,z] of [[5.48,-43.44,.305],[12.2,-41,.305],[12.3,-26.1,-.056]]){
      const loop=(w,h)=>ellipse(k*x,y,w*1.23,w,h,16);
      band(loop(.63,-1.971),loop(.708,z-.833),cream);
      band(loop(.708,z-.833),loop(1.927,z),offwhite)
    }
    // The yellow-red sandstone banks rise above the planting beds.
    for(let j=0;j<7;j++){
      const x=k*(5.37+1.35*sin(j*2.21)+j*.35),y=-24.14-j*2.37;
      const r=(k<0?1.72:1.113)*(1.09+.421*sin(j*.92));
      const at=(h,w,offset)=>ellipse(x+offset,y,r*w,r*w*.73,-1.964+h*r,8,j*1.137)
       .map(([u,v,z],n)=>[u+w*r*.178*sin(n*3.73+j),v+.17*w*cos(n+j),z+.153*h*sin(n*1.644+j)]);
      const profile=[[0,1.14,0],[.672,.946,.169],[1.19,.633,-.184],[1.457,.278,-.16]];
      for(let i=1;i<profile.length;i++)band(at(...profile[i-1]),at(...profile[i]),[0,0xaa6246,0xc8815b,0xd99a79][i],6);
      K.face(at(...profile.at(-1)),0xe1aa86,6)
    }
  }
  box(0,-10.43,13.28,.147,-1.995,1.992,cream);
  for(let i=0;i<14;i++){
    const a=Math.PI/2+(i-6.5)*.174, x=102*cos(a),y=-114*sin(a);
    ball(x,y,-2.633,21.7,11.72,4.786+rand()*2,0xbfc2d6,9,9)
  }
  // The two courtyard wings tie into the soffit at the corner mullions.
  for(let i=0;i<13;i++){
    const a=-6.6+i*1.016,b=a+1.016;
    const lower=x=>5.803+.204*x-.276*(x/6.61)**12;
    Q([a,-10.608,lower(a)],[b,-10.608,lower(b)],[b,-10.608,Z(b)+.36],[a,-10.608,Z(a)+.36],0xe8e2df)
  }
}

// Atrium landings share one curved profile. The glazing follows the nosing
// right around both turns. All of the voids are real cuts through the slab.
function atrium(api){
  const K=toolkit(api);
  const {T,marks}=api;
  const {Q,face,cap,band,beam,line,box,cyl,frame,plant}=K;
  const ash=0xb6855f,plaster=0xf3f0ec,
    trim=0xb29276,glazing=0xb8b5be,cx=-1.079,F=4.034;
  const move=(loop,h)=>loop.map(([x,y])=>[x,y,h]);
  function plate(loop,holes,c,m=9){
    const to2=list=>list.map(([x,y])=>new T.Vector2(x,y));
    const idx=T.ShapeUtils.triangulateShape(to2(loop),holes.map(to2));
    const all=[loop,...holes].flat();
    api.withFinish(m,()=>{for(const [a,b,d] of idx)api.tri(all[a],all[b],all[d],c)})
  }
  const floorEdge=z=>api.rect(cx,-14.6,17.6,43.4,0,z);
  const opening=(floor,z,extra=0)=>{
    const [side,near,far,r]=[[2.95,8.41,29.17,1.463],[3.257,1.84,30.06,1.844],[3.768,4.85,30.461,1.882]][floor];
    const loop=rounded(cx,-(near+far)/2,2*(side+extra),far-near+2*extra,r+extra,z,11);
    if(!floor)return loop;
    // At the near end the two upper galleries turn in over the oak
    // wall at different stations. The east edge still meets the stair.
    const end=floor===1?8.4:12.4;
    const sweep=([x,y,z])=>{
      const u=Math.max(0,Math.min(1,(end+y)/(end-near)));
      return [x+2.48*u*u*(2-u)*(cx+side+extra-x)/(2*(side+extra)),y,z]
    };
    const path=[];
    for(let j=0;j<loop.length;j++){
      const a=loop[j],b=loop[(j+1)%loop.length];
      path.push(sweep(a));
      if(a[1]-b[1]>end-near){
        for(let k=1;k<=14;k++)path.push(sweep(mix(a,b,k/14*(end+a[1])/(a[1]-b[1]))));
      }
    }
    return path
  };
  for(let j=0;j<3;j++){
    const z=j*F;
    const top=opening(j,z),lower=opening(j,z-.495),capLine=opening(j,z-.512,.423);
    const bottom=opening(j,z-.516,.521);
    plate(floorEdge(z),[top],j===0?0xbebdc4:0xd1d1d8);
    plate(floorEdge(z-.516),[bottom],0xf9f7f4);
    band(top,lower,plaster);
    band(lower,capLine,trim,7);band(capLine,bottom,cream);
    const inside=opening(j,z+.019,.057);
    // Leave a clear threshold in the east guard at each of the stair doors.
    const openEnd=j===0?-26.057:-24.391;
    const right=inside[0][0],base=z+.019;
    const path=j===2?[...inside,inside[0]]:[[right,-22.74,base],...inside,[right,openEnd,base]];
    line(move(path,z+1.027),.026,0xbb9369,7,7);
    line(move(path,z+.036),.018,pearl,7,4);
    for(let i=0;i<path.length-1;i++){
      const a=path[i],b=path[i+1],n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/1.682);
      Q(a,b,[b[0],b[1],z+1.027],[a[0],a[1],z+1.027],glazing,17);
      for(let k=0;k<n;k++){
        if(n===1&&i%6)continue;
        const [x,y]=mix(a,b,k/n);
        beam([x,y,z+.011],[x,y,z+1.027],.0067,aluminum,7,4)
      }
    }
    for(let k of [-1,1]){
      for(let i=0;i<26;i++){
        const y=5.66-i*1.567,x=cx+k*6.803;
        box(x,y,3.74,.0157,z+.001,0,0xcfc8c4);
      }
      for(let i=0;i<3;i++)box(cx+k*(4.662+i*1.59),-14.4,.0126,42.8,z+.0016,0,0xbfb9b9);
      for(let i=0;i<19;i++){
        const y=4.291-i*2.134,x=cx+k*4.196;
        cyl(x,y,.046,z-.542,.021,0xffe6bd,18,8)
      }
    }
    if(j>0)continue;
    for(let i=0;i<9;i++){
      const x=cx+(i-4)*1.609;
      box(x,1.451,.012,13.408,z+.001,0,0xc8c2c1)
    }
    for(let i=0;i<8;i++)box(cx,5.685-i*1.627,10.42,.009,z+.0023,0,0xc5c0c1);
  }
  box(cx,-14.595,17.68,43.39,-F-.23,.23,0xc5bdb9);
  // Continuous lower-level gallery. Framing and light pockets continue
  // underneath both bridges and are visible looking through the glass edge.
  for(let i=0;i<7;i++){
    const x=cx+(i-3)*1.552;
    box(x,-29.512,.071,.127,-F,3.481,0x958373,7);
    if(i<6){
      Q([x,-29.54,-F],[x+1.552,-29.54,-F],[x+1.552,-29.54,-.554],[x,-29.54,-.554],0x9eaaad,17);
      box(x+.776,-29.477,1.481,.066,-.756,.051,0xfbdcaa,18);
      box(x+.776,-30.83,1.481,.69,-F,.66,0xb39074,19);
      plant(x+.776,-30.83,-F+.66,1.16,13)
    }
  }
  for(let k of [-1,1])for(let i=0;i<5;i++){
    box(cx+k*4.482,-11.5-i*3.805,.439,.436,-F,3.519,0xb19685,19);
    box(cx+k*4.482,-11.5-i*3.805,.449,.45,-F,.115,0x8e7a6d,7)
  }
  // Structural haunches above the side galleries. Each run of oak slats
  // and its recessed cove extends the length of the two floors.
  for(let level=-1;level<3;level++){
    const z=F*level,h=z+F-.542;
    for(let k of [-1,1]){
      const w=level===2?2.86:3.729,x=cx+k*(8.799-w/2);
      box(x,-14.49,w,43.34,h-.07,.057,0x714d37,19);
      const count=Math.floor(w/.071);
      for(let j=0;j<count;j++)box(x-w*.5+(j+.5)*w/count,-14.49,w/count-.009,43.32,h-.091,.035,[0xad7956,0xbd8861,0xb0805c,0xba8155][j%4],19);
      for(let i=0;i<20;i++){
        const y=4.63-i*2.105;
        cyl(x,y,.086,h-.107,.008,0x7f5e45,7,10);
        cyl(x,y,.058,h-.117,.011,0xffebcf,18,10)
      }
      box(cx+k*7.226,-14.54,.088,43.213,h-.176,.064,0xffdeb2,18);
      box(cx+k*7.31,-14.54,.066,43.213,h-.123,.102,0xebdbcd);
      box(cx+k*8.84,-14.54,.25,43.4,z,4.15,plaster);
    }
    for(let k of [-1,1]){
      const y=k<0?-36.139:6.956;
      box(cx,y,17.6,.09,z,.115,0x7a726d,7);
      box(cx,y,17.6,.094,z+3.28,.67,pearl);
      for(let i=0;i<11;i++){
        const x=cx+(i-5)*1.594;
        box(x,y,.044,.129,z,3.365,aluminum,7);
        Q([x-.785,y,z],[x+.785,y,z],[x+.785,y,z+3.265],[x-.785,y,z+3.265],glazing,17)
      }
      // The offset terrace continues outside the glass at ground level.
      if(level===0){
        box(cx,y+18*k,68,36,-.493,.351,0xacab94,3);
        box(cx,y+3*k,32,6,-.142,.111,0xe3d9ce);
        for(let i=-3;i<=3;i++){
          const x=cx+i*3.512;
          box(x,y+5.944*k,3.081,.851,-.031,.372,cream);
          api.shrub(x,y+5.944*k,.338,3.022,1.045,i%2?0:2);
          if(k>0)api.tree(x,y+8.892*k,.92+sin(i)*.14)
        }
      }
    }
    if(level===0)for(let i=0;i<12;i++)api.tree(cx-11+2.151*i,-40.34+sin(i*.889)*1.35,.706);
  }
  // Alternating triangular roof lights, rounded at all three corners, with
  // a deep, profiled reveal and the shallow ribs of the translucent roof.
  const zc=F*2+2.584;
  function triangleLight(points,inset,height){
    const center=points.reduce((a,b)=>[a[0]+b[0]/3,a[1]+b[1]/3],[0,0]);
    const input=points.map(x=>mix(x,center,inset));
    let out=[];
    for(let j=0;j<3;j++){
      const b=input[j],a=mix(b,input[(j+2)%3],.39),c=mix(b,input[(j+1)%3],.39);
      for(let l=0;l<=12;l++){
        const t=l/12;
        out.push([...mix(mix(a,b,t),mix(b,c,t),t),height])
      }
    }
    return out
  }
  // AZ14 has a single run of alternating diagonal webs, with the
  // rounded apex of each light opposite the next one's long edge.
  const cuts=[],L=cx-4.72,R=cx+4.72,nodes=[[L,-35.98]];
  for(let i=0;i<8;i++)nodes.push([i%2?L:R,-34.62+5.30*i]);
  nodes.push([R,6.75],[L,6.75]);
  for(let i=2;i<nodes.length;i++){
    const points=nodes.slice(i-2,i+1);
    const a=triangleLight(points,.060,zc),h=triangleLight(points,.090,zc+.192),
      k=triangleLight(points,.103,zc+.193),d=triangleLight(points,.137,zc+.553);
    cuts.push(a);
    band(a,h,0xece8e0);band(h,k,0xb4aca7,7);band(k,d,0xe9e8eb);
    cap(d,0xd6e4f3,18)
  }
  plate(floorEdge(zc),cuts,0xe3deda);
  for(let i=0;i<31;i++)box(cx,5.673-i*1.358,10.376,.088,zc+.451,.06,0xbec7d2,7);
  box(cx,-14.445,.069,42.915,zc+.362,.088,0xafb9c1,7);
  // Continuous switchback stairs. Each step, return fascia and soffit joins
  // the landing. Timber guard panels wrap around three edges of each flight.
  const turnX=-.29,front=-20.066,w=1.663;
  function flight(a,b,z){
    const steps=12,rise=F*.5/steps;
    const edge=(t,s=0,h=0)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+s,z+F*.5*t+h];
    for(let i=0;i<steps;i++){
      const t=i/steps,u=(i+1)/steps;
      Q(edge(t,-w/2),edge(t,w/2),edge(t,w/2,rise),edge(t,-w/2,rise),0xb78f76);
      Q(edge(t,-w/2,rise),edge(t,w/2,rise),edge(u,w/2),edge(u,-w/2),0xe4d7cb);
      beam(edge(t,-w/2,rise),edge(t,w/2,rise),.011,0xc9a58a,7,5)
    }
    for(let k of [-1,1]){
      // Keep the facing balustrades inside their own flights.
      const v=k*(w*.5-.061);
      const p=(t,z,i=0)=>edge(t,v+i*k,z);
      for(let off of [0,.054])Q(p(0,-.193,off),p(1,-.193,off),p(1,1.027,off),p(0,1.027,off),off?0xb38767:0x956749,19);
      Q(p(0,1.027),p(1,1.027),p(1,1.027,.054),p(0,1.027,.054),0xe8c8a4,19);
      beam(p(0,.891,-.059),p(1,.891,-.059),.026,brass,7,7);
      for(let i=1;i<steps;i++){
        const t=i/steps;
        beam(p(t,-.176,.056),p(t,1.014,.056),.0042,0x93705d,19,4)
      }
    }
    Q(edge(0,-w/2,-.19),edge(0,w/2,-.19),edge(1,w/2,-.19),edge(1,-w/2,-.19),0xf0e6db)
  }
  for(let level=-1;level<1;level++){
    const start=level*F,bridge=start+F/2,turnWidth=1.995,outer=turnX-turnWidth,far=front-2*w;
    const east=level<0?1.871:2.178;
    flight([1.871,-25.224],[turnX,front-1.5*w],start);
    flight([turnX,front-.5*w],[east,-23.561],bridge);
    box(turnX-turnWidth/2,front-w,turnWidth,w*2,bridge-.223,.223,0xf2e7dd);
    for(let y of [front,far]){
      box(turnX-turnWidth/2,y,turnWidth+.05,.064,bridge-.225,1.251,ash,19);
      box(turnX-turnWidth/2,y,turnWidth+.064,.067,bridge+1.022,.021,0xe7bd97,19);
      for(let i=1;i<14;i++)box(outer+i*turnWidth/14,y,.0052,.068,bridge-.22,1.238,0x906247)
    }
    box(outer,front-w,.064,w*2,bridge-.225,1.251,ash,19);
    box(outer,front-w,.069,w*2,bridge+1.022,.021,0xe7bd97,19)
  }
  // The ribbed wood wall bows out into the gallery around the dimensional sign.
  const wall=y=>cx-7.624+.257*cos((y+15.1)*.377);
  for(let j=0;j<221;j++){
    const y=-22.781+j*.078,x=wall(y);
    box(x,y,.29,.0782,0,3.283,[0xa27859,0xa97857,0xad805f,0xb08967,0xaa8160,0xb58b68][j%6],19);
    box(x+.151,y,.026,.0041,.001,3.282,0x825b40);
    box(x+.151,y,.027,.0788,3.221,.043,0xffdaa1,18)
  }
  // Draw the curved monoline lettering in relief against the oak wall.
  const letterPaths=[
    [[0,0],[0,.83],[.03,.938],[.135,.982],[.205,.971],[.275,.9],[.62,.105],[.69,.041],[.759,.026],[.825,.048],[.874,.125],[.874,1]],
    [[0,0],[.354,.9],[.414,.965],[.484,.989],[.554,.97],[.612,.904],[.96,0]],
    [[.889,.976],[.291,.976],[.158,.942],[.089,.84],[.081,.705],[.124,.593],[.213,.528],[.336,.503],[.60,.503],[.73,.482],[.826,.412],[.868,.315],[.853,.164],[.797,.077],[.667,.024],[.052,.024]],
    [[0,0],[.354,.9],[.414,.965],[.484,.989],[.554,.97],[.612,.904],[.96,0]]
  ];
  for(let i=0;i<4;i++){
    const points=letterPaths[i].map(([u,v])=>{
      const y=-11.995-1.68*(i+u);
      return [wall(y)+.229,y,1.285+1.282*v]
    });
    line(points,.074,0x5f392a,9,9);
    line(points.map(([x,y,z])=>[x+.055,y,z+.003]),.048,0x79513b,19,7)
  }
  for(let j=0;j<60;j++){
    const y=-5.065+j*.181;
    box(cx-8.224,y,.207,.172,0,3.342,j%2?0xb79475:0xa7826b,19);
    box(cx-8.11,y,.047,.18,3.232,.042,0xffdbb3,18)
  }
  for(let k=0;k<3;k++){
    const y=-6.7-9.42*k;
    box(cx-7.904,y,.25,8.44,F,3.245,ash,19);
    box(cx-7.751,y,.046,8.415,F+3.123,.051,0xffd6a3,18);
  }
  for(let i=0;i<8;i++){
    const y=-23.12-i*1.638;
    box(cx-7.342,y,.055,.027,.04,3.256,aluminum,7);
    box(cx-7.399,y,.042,1.629,.038,3.261,0x91aec5,17);
    box(cx-8.036,y,.593,1.148,.026,.552,[0x80878b,0x788477,0xb9b4a8][i%3])
  }
  // Deep recessed wood alcoves with canted jambs and rounded reveals.
  function alcove(y,w,z){
    const x=cx+7.218;
    const jamb=([u,v])=>[x-(v-z-1.55)*.207,u,v];
    const opening=rounded(y,z+1.564,w,2.757,.421,0,6).map(jamb);
    const outer=rounded(y,z+1.69,w+.56,3.373,.053,0,6).map(jamb);
    const depth=opening.map(([,u,v])=>[x+1.147,u,v]);
    band(outer,opening,plaster);
    band(opening,depth,0xa47658,19);face(depth,0xd9ccbf);
    box(x+.582,y,.878,w-.653,z+.131,.367,cream);
    box(x+.551,y,.877,w-.623,z+.498,.092,ash,19);
    box(x+.842,y,.047,w-.642,z+2.731,.087,0xffd69a,18);
    if(w>4&&!(z===0&&y>-11&&y<-9)){
      box(x+.552,y,.601,w-.984,z+.547,.481,pearl);
      for(let j=-2;j<=2;j++)plant(x+.577,y+j*.714,z+1.02,.873+j*.064)
    }
  }
  for(let k=-1;k<=2;k++){
    for(let i=0;i<9;i++)alcove(3.676-i*4.595,4.037,k*F);
  }
  function sofa(x,y,count,swivel,c,palette,s=1){
    const {soft,b}=frame(x,y,swivel);
    const step=.877*s;
    for(let j=0;j<count;j++){
      const v=step*(j-(count-1)/2),color=palette?.[j]||c;
      soft(0,v,1.051*s,step-.014,.042,.427*s,.062,color);
      soft(.362*s,v,.306*s,step-.019,.436*s,.379*s,.071,color);
      b(0,v,.95*s,step-.066,.006,.04,0x3e3b3f)
    }
    marks.push([x,y,.966,count*step*.702,.551,swivel])
  }
  sofa(-7.649,-.252,5,PI,0x998b7f,[0xb4aea2,0x6e7777,0x8b9068,0xa7a498]);
  sofa(-2.859,-4.748,5,PI,0x928d87,[0x616874,0x8b898b,0xa8a29c,0xb2ada1]);
  sofa(-1.508,-4.691,2,PI,0x8295a8,[0x667c95,0x8b9bab]);
  sofa(-.114,-5.37,4,0,0x9a9290,[0xb6a99c,0x849065,0x768458,0xaea29e]);
  sofa(-7.329,-14.921,7,PI,0x77865f,[0x716960,0x7a7367,0x686862,0x756965,0x767c5a,0x717f53,0x696f79]);
  for(let j=0;j<3;j++){
    const z=(j-1)*F;
    box(cx,-32.613,5.72,1.004,z+.084,.532,pearl);
    for(let i=-4;i<=4;i++)plant(cx+i*.599,-32.61,z+.612,1.36,10)
  }
  for(let k of [-1,1]){
    box(cx+4.61*k,2.741,.68,2.316,.027,.623,0xafa699);
    for(let j=-1;j<=1;j++)plant(cx+4.61*k,2.741+j*.72,.65,1.664)
  }
}

// The furnished lounge uses a level two-point perspective. Its near right
// partition and the long worktable give the two principal vanishing points.
function horizon(api){
  const K=toolkit(api);
  const {box,beam,line,cyl,turn,frame,band,Q,marks,tiles,upholster,screenPanel}=K;
  const steel=0x37373a,fabric=0xd2cac0,concrete=0x8d8881,mink=0x4f4d4e,
    ashColor=0xb7895a,gold=0xcd9759,pane=0x86a1ae,bronze=0x916043;
  const source='plates/az/az3.jpg',metal=0xb7b9b9;
  tiles(35.2,34.24,5,-5,0,1.06,concrete,0xb4b5b5);
  // Soft mitered rug with the small chevron repeat from the fabric sample
  // visible at the lower right of the reference. Reflections alternate the
  // weave at each join without attaching any scene or furniture to the floor.
  function rug(x,y,w,d,n,m){
    box(x,y,w,d,.003,.014,0x716863);
    const uv=[[1444,1158],[1572,1158],[1572,1278],[1444,1278]].map(([u,v])=>[u/1580,v/1280]);
    for(let j=0;j<n;j++)for(let k=0;k<m;k++){
      const off=j%2?1:0,index=k%2?[3,2,1,0]:[0,1,2,3];
      const points=api.rect(x+((j+.5)/n-.5)*w,y+((k+.5)/m-.5)*d,w/n,d/m,0,.018);
      screenPanel(source,points,(off?[1,0,3,2]:[0,1,2,3]).map(i=>uv[index[i]]))
    }
    for(let k of [-1,1]){
      box(x+k*(w/2-.023),y,.051,d,.0182,.002,0x605a58);
      box(x,y+k*(d/2-.023),w,.051,.0182,.002,0x605a58)
    }
  }
  rug(4.89,-5.272,6.919,9.932,8,13);
  // An exposed corrugated ceiling, flanged beams, transverse conduit runs and
  // a spiral-wound air duct going right through the mezzanine frame.
  box(5,1.874,35.21,20.552,5.212,.224,0x575958,7);
  box(5,-15.277,35.21,13.746,6.514,.224,0x575958,7);
  box(5,-8.415,35.27,.086,5.211,1.329,steel,7);
  box(9.095,-10.893,.282,5.099,4.592,1.92,0xd1cbc1);
  for(let j=0;j<153;j++){
    const y=-21.935+j*.217,offset=y<-8.415?1.302:0;
    box(5,y,35.22,.131,5.181+offset,.039,0x727270,7);
    box(5,y-.054,35.22,.025,5.149+offset,.036,steel,7)
  }
  function girder(x,y,length,z,rot=0){
    // Seat the web inside each flange so their visible faces never coincide.
    box(x,y,length,.086,z+.045,.473,steel,9,rot);
    for(let k of [0,.511])box(x,y,length,.301,z+k,.053,0x292a2b,7,rot);
    for(let j=-3;j<=3;j++){
      const d=j*length/7;
      box(x+cos(rot)*d,y+sin(rot)*d,.039,.259,z+.052,.473,0x2f3131,9,rot)
    }
  }
  for(let j=-3;j<=2;j++){
    girder(9.064+j*5.011,1.86,20.44,4.613,PI*.5);
    girder(9.064+j*5.011,-15.245,13.73,5.907,PI*.5)
  }
  girder(2.518,-8.425,13.149,4.13);
  girder(2.12,4.44,16,4.148);
  for(let k=0;k<5;k++)girder(15.212,4.96-k*5.01,12.128,4.049);
  const duct=(y,z,a,b,R,detail=true)=>{
    const at=x=>[x,y,z];
    // The brushed metal reflects two long banks of glass on opposite sides.
    const skin=(x,t)=>[x,y+R*cos(t),z+R*sin(t)];
    for(let i=0;i<52;i++){
      const t=tau*i/52,u=tau*(i+1)/52,phi=(t+u)*.5;
      const sheen=.199+.71*Math.max(0,cos(phi+.219))**27+.29*Math.max(0,cos(phi+1.28))**33+.157*cos(phi*4.16);
      Q(skin(a,t),skin(a,u),skin(b,u),skin(b,t),tint(0x666973,0xf7f7f5,Math.min(1,sheen)),7);
    }
    for(let x of [a,b])K.face(range(52,i=>skin(x,tau*i/52)),0x85878b,7);
    for(let x=a+.06;x<b;x+=1.238){
      turn(at(x-.016),at(x+.016),[[0,R+.004],[.33,R+.017],[.76,R+.017],[1,R+.004]],0x80838b,7,28);
      for(let k of [-1,1])beam([x,y+k*R,z],[x,y+k*R,y<-8.415?6.524:5.221],.007,metal,7,5)
    }
    if(detail){
      const count=Math.ceil((b-a)/.072);
      for(let i=1;i<count;i++){
        const x=a+(b-a)*i/count;
        const ring=(u,r)=>range(30,i=>[u,y+r*cos(tau*i/30),z+r*sin(tau*i/30)]);
        band(ring(x-.008,R+.001),ring(x,R+.007),0x878c93,7);
        band(ring(x,R+.007),ring(x+.008,R+.001),0xc3c4c6,7)
      }
    }
  };
  duct(-4.869,3.895,-5.28,9.093,.41);
  duct(-15.23,3.55,-4.2,9.12,.332,false);
  for(let j=0;j<4;j++){
    const y=-5.512-j*.217,z=4.358;
    line([[-4.34,y,z],[8.46,y,z],[8.59,y,z-.031],[8.636,y,z-.134],[8.65,y,z-.728],[8.698,y,z-.814],[9.116,y,z-.826]],.0201,aluminum,7,8)
  }
  for(let j=0;j<=4;j++){
    const x=j*2.46-1.241;
    beam([x,-4.156,4.386],[x,7.616,4.386],.037,black,7,8);
    for(let m=0;m<6;m++){
      const y=-3.162+m*1.982;
      beam([x,y,4.386],[x,y,5.204],.0067,aluminum,7,4);
      cyl(x,y,.071,4.233,.178,black,7,12);
      cyl(x,y,.056,4.226,.011,0xffe4b8,18,12)
    }
  }
  for(let k of [-1,1])beam([3.88+k*.203,-3.187,4.25],[3.88+k*.203,-3.187,5.249],.0082,aluminum,7,5);
  box(3.88,-3.187,.674,.384,4.222,.081,black,7);
  for(let j=0;j<4;j++){
    const x=3.846+[-.186,.114,.119,-.144][j],y=-3.196+[.028,.094,-.084,-.141][j],z=[2.745,2.927,3.184,2.896][j];
    const w=[.161,.236,.148,.155][j],h=[.258,.102,.154,.118][j],d=[.118,.109,.137,.172][j];
    beam([x,y,z+h],[x,y,4.22],.0045,black,9,5);
    box(x,y,w,d,z+.002,h-.002,0xffda9d,18);
    for(let s of [-1,1]){
      for(let t of [-1,1])box(x+s*w/2,y+t*d/2,.005,.005,z,h,bronze,7);
      for(let a of [0,h]){
        box(x+s*w/2,y,.005,d,z+a,.005,bronze,7);
        box(x,y+s*d/2,w,.005,z+a,.005,bronze,7)
      }
    }
  }
  // Copper track over the high table. Individual fittings light the
  // waterfall ends of the worktop and the underside of the mezzanine.
  beam([-.677,-7.549,4.075],[8.676,-7.549,4.075],.042,0x99613b,7,9);
  for(let j=0;j<5;j++){
    const x=-.117+2.051*j,y=-7.549;
    beam([x,y,4.063],[x,y,5.224],.0097,steel,7);
    cyl(x,y,.062,4.013,.122,steel,7,12);
    cyl(x,y,.049,4.007,.011,0xffdc9b,18,12)
  }
  // Double-height interior partition into an unfinished office suite.
  // Glazed doors stand in front of a second set of windows, with columns and
  // a strip of desert landscaping visible through them.
  box(9.116,-3.057,.276,20.8,2.924,1.68,0xd9d2c4);
  box(9.135,-3.096,.334,20.8,2.832,.101,steel);
  box(9.061,-3.071,.128,20.8,0,.109,steel);
  const cuts=[-13.437,-11.71,-10.24,-8.506,-7.281,-5.753,-3.896,-2.738,-1.579,.102,1.84,3.58,5.137,7.32];
  for(let j=0;j<cuts.length;j++){
    const y=cuts[j],t=cuts[j+1];
    box(9.04,y,.148,.055,0,2.879,0x343841,7);
    if(t===undefined)continue;
    const door=j===6||j===7;
    Q([9.066,y,.106],[9.066,t,.106],[9.066,t,2.879],[9.066,y,2.879],pane,17);
    if(door){
      const w=t-y,d=(y+t)/2,h=j===6?t-.091:y+.091;
      for(const s of [y,t])box(8.99,s,.105,.087,.093,2.711,steel,7);
      for(const z of [.106,2.704])box(8.99,d,.106,w,z,.094,steel,7);
      box(8.946,d,.04,w,.913,.082,0x8b6745,7);
      beam([8.864,h,.637],[8.864,h,1.616],.014,aluminum,7,10);
      for(let v of [.688,1.557])beam([8.864,h,v],[9.03,h,v],.017,aluminum,7,8)
    }
  }
  // The polished concrete on the far side of the glazing receives cooler
  // daylight. Mark out pools of shade around its 4.58 m structural grid.
  for(let i=0;i<28;i++)for(let j=0;j<72;j++){
    const dx=13.183/28,dy=33.583/72,x=9.106+dx*(i+.5),y=-21.779+dy*(j+.5);
    const day=.245+.659*(i/28)+.091*cos(y*2.26-.53*x);
    const nx=(x-15.87)/4.58,ny=(y-9.91)/4.2;
    const shade=Math.exp(-25*(nx-Math.round(nx))**2-63*(ny-Math.round(ny))**2);
    const col=tint(tint(0x68656a,0xc2d7e9,day),0x44454e,.86*shade);
    box(x,y,dx,dy,.001,0,col)
  }
  box(15.905,-5,13.59,33.2,3.511,.169,0x424348);
  for(let j=-1;j<=1;j++){
    const x=15.87+j*4.58;
    for(let k=0;k<8;k++){
      const y=9.91-k*4.2;
      box(x,y,.246,.246,0,3.537,0x434348,7);
      box(x,y,.327,.327,.008,.08,0x39393e,7);
      box(x-1.784,y,.031,3.15,3.364,.038,0xdae4ed,18);
      box(x,y,.051,4.224,3.33,.201,black,7);
      box(x,y,4.59,.141,3.195,.134,0x37343a,7);
      box(x,y,4.59,.182,3.171,.031,0x29282b,7);
      marks.push([x,y,.63,.64,.93])
    }
  }
  for(let k=0;k<24;k++){
    const y=-21.222+1.386*k;
    box(22.284,y,.108,.056,0,4.11,steel,7);
    box(23.106,y,.676,1.365,-.323,.431,0xb3b17c);
    if(k%3===0)api.tree(28.412+Math.sin(k*2.71)*1.65,y,.366+.047*cos(k));
    api.shrub(23.622,y,.021,1.523,.816,k%3)
  }
  box(27.331,-2,11.217,53,-.357,.277,0xa69b84);
  for(let k=0;k<19;k++){
    const x=8.812-k*1.079;
    box(x,-21.753,.051,.117,0,5.223,black,7);
    api.shrub(x,-22.333,0,1.5,.927,k%3);
    if(k%4===0)api.tree(x,-26.331,.407)
  }
  box(1.23,-24.028,28,7.77,-.365,.351,0x8d9b65);
  for(let k=0;k<4;k++){
    box(-11.14+k*4.487,9.898, .225,.225,0,5.272,steel,7);
    box(-11.14+k*4.487,-19.723,.225,.225,0,5.272,steel,7)
  }
  for(const x of [9.014,.854,-7.058]){
    box(x,-8.591,.292,.248,0,4.44,steel,7);
    box(x,-8.584,.375,.328,.009,.105,steel,7);
  }
  // Return glazing and full-height infill panels at the end of the suite.
  for(const [a,b] of [[-21.79,-13.414],[7.312,11.837]]){
    const y=(a+b)/2,length=b-a;
    box(9.108,y,.286,length,0,5.192,0xd7d2ca);
    box(8.943,y,.058,length,0,.129,steel);
    for(let i=1;i<4;i++)box(8.956,a+length*i/4,.029,.012,.146,5.041,concrete)
  }
  for(let k=0;k<24;k++){
    const a=-21.915+k*1.406,b=a+1.406,x=-12.133;
    Q([x,a,.102],[x,b,.102],[x,b,4.311],[x,a,4.311],pane,17);
    Q([22.287,a,.102],[22.287,b,.102],[22.287,b,3.525],[22.287,a,3.525],pane,17);
    box(x,a,.131,.067,0,5.221,steel,7);
    if(k%2)api.tree(-16.181-1.787*cos(k*.7),a,.864)
  }
  box(-12.133,-5.079,.143,33.919,0,.134,steel,7);
  box(-12.133,-5.079,.143,33.919,3.366,.067,steel,7);
  box(-12.133,-5.079,.281,33.919,4.309,.934,0xe3dfd6);
  box(-18.51,-5,13.33,54,-.311,.204,0x8e995e);
  box(-13.077,-5,1.789,35,-.171,.161,0xb2a89a);
  box(-14.69,-5,1.352,35,-.144,.321,cream);
  for(let j=0;j<23;j++)api.shrub(-14.756,11.61-1.473*j,.157,1.679,.887,j%3);
  for(let j=0;j<20;j++){
    const x=-12.127+j*1.722;
    Q([x,-21.765,.117],[x+1.722,-21.765,.117],[x+1.722,-21.765,4.296],[x,-21.765,4.296],pane,17);
    if(x>9)box(x,-21.776,.047,.118,.02,4.312,steel,7)
  }
  box(4.97,-21.758,34.49,.146,0,.136,steel,7);
  box(4.97,-21.758,34.49,.219,4.221,2.39,0xf0ebdf);
  box(-12.133,-15.29,.281,13.829,5.221,1.39,0xe3dfd6);
  // A recessed, oak-lined return corridor with two glazed door leaves.
  box(5,11.837,34.893,.281,0,5.242,0xe3e0d8);
  box(5,11.629,34.893,.152,0,.143,steel);
  for(let s of [-1,1]){
    const x=-1.771+s*4.782;
    box(x,11.143,6.856,.942,.001,3.837,0x745338,19);
    for(let j=0;j<59;j++){
      const xj=x+(j-29)*.116;
      box(xj,10.632,.091,.145,0,3.789,[0xa27651,0xaa7b59,0xb08461][j%3],19);
    }
    box(x,10.538,6.854,.073,3.621,.035,0xffdcb2,18);
    box(x,10.563,6.854,.072,.001,.111,steel);
    const tx=-1.771+s*.636;
    box(tx,11.332,1.257,.087,0,3.344,steel);
    box(tx,11.267,1.134,.056,.231,3.018,0x566978,13);
    box(tx,11.224,1.145,.031,1.037,.075,metal,7);
    beam([tx-.508*s,11.141,.791],[tx-.508*s,11.141,1.577],.018,metal,7,8);
    for(let z of [.833,1.532])beam([tx-.508*s,11.129,z],[tx-.508*s,11.274,z],.019,metal,7,7)
  }
  box(-1.771,11.134,16.428,1.173,3.367,.594,0x373737,7);
  box(-1.771,11.041,1.882,.152,3.35,.018,0xffdfad,18);
  for(let x of [-9.816,-3.697,.24,6.12]){
    box(x,10.07,.548,.558,.008,.662,0x55504a);
    K.plant(x,10.073,.642,1.41,19);
  }
  // Folded steel stair stringers, solid treads and sheets of balustrade glass.
  box(7.372,-12.61,3.681,.191,0,4.218,0xd6d3cb);
  for(let j=0;j<112;j++)box(7.372,-12.507,3.674,.031,.074+j*.037,.01,0xaaa8a4);
  box(8.89,-9.597,.259,.232,0,6.54,steel,7);
  box(8.89,-9.597,.324,.318,.013,.104,black);
  box(8.866,-10.985,.138,2.914,3.821,.323,steel,7);
  beam([8.81,-9.604,3.114],[8.025,-9.606,4.087],.047,steel,7,8);
  function stair(from,to,y,w,start,rise,count){
    const d=(to-from)/count,c=rise/count,step=Math.abs(d);
    for(let i=0;i<count;i++){
      const x=from+d*(i+.5),z=start+c*(i+1);
      box(x,y,step+.024,w,z-.071,.069,0x36383d,7,0,0x6b6765);
      box(x-.5*d,y,.038,w,z-c-.022,c,0x414046,7);
      box(x-.486*d,y,.052,w-.018,z-.004,.009,0x9b9a9a,7)
    }
    for(let k of [-1,1]){
      const v=y+k*w/2;
      const edge=(u,z,h=0)=>[from+(to-from)*u,v+k*h,start+rise*u+z];
      for(let t of [0,.095])Q(edge(0,-.215,t),edge(1,-.215,t),edge(1,.157,t),edge(0,.157,t),0x353638,7);
      for(let z of [-.215,.157])Q(edge(0,z),edge(1,z),edge(1,z,.095),edge(0,z,.095),aluminum,7);
      const count=Math.max(1,Math.round(Math.abs(to-from)/1.091));
      for(let i=0;i<count;i++){
        const a=i/count,b=(i+1)/count;
        Q(edge(a,.105),edge(b,.105),edge(b,1.121),edge(a,1.121),pane,17);
        beam(edge(a,.018),edge(a,1.121),.007,metal,7,5);
        box(edge(a,.101)[0],v,.084,.046,edge(a,.09)[2],.105,black,7)
      }
      beam(edge(0,1.121),edge(1,1.121),.024,black,7,7)
    }
  }
  stair(1.819,3.335,-10.435,1.69,.021,1.094,6);
  box(3.507,-10.435,.362,1.887,.942,.173,steel,7);
  stair(3.676,7.917,-10.435,1.69,1.115,3.144,17);
  // End the flight on the return gallery. The open guard section spans
  // exactly the landing width and the fascia sits on the full-height posts.
  box(8.43,-10.994,1.048,2.987,3.947,.312,steel,7);
  box(1.253,-13.71,15.813,2.491,3.894,.365,steel);
  const railing=(a,b,z)=>{
    const pa=(u,h)=>[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),z+h];
    const n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/1.253);
    for(let i=0;i<=n;i++){
      beam(pa(i/n,-.086),pa(i/n,1.083),.019,metal,7,5);
      if(i<n)Q(pa(i/n,.019),pa((i+1)/n,.019),pa((i+1)/n,1.076),pa(i/n,1.076),pane,17)
    }
    beam(pa(0,1.088),pa(1,1.088),.024,steel,7,7)
  };
  railing([-6.618,-12.475],[7.923,-12.475],4.259);
  railing([7.923,-12.475],[7.923,-11.28],4.259);
  railing([7.923,-9.59],[8.817,-9.59],4.259);
  for(let k of [-1,1])railing([3.335,-10.435+.845*k],[3.676,-10.435+.845*k],1.115);
  box(-.678,-14.974,14.015,.131,4.259,.134,steel);
  for(let j=0;j<12;j++)box(6.184-j*1.163,-14.974,.058,.112,4.241,2.292,steel,7);
  box(-.678,-14.974,14.015,.131,5.994,.152,steel);
  // Tall metal display shelves and the oak table with waterfall ends.
  for(let j=0;j<8;j++)box(4.846+j*.506,-9.024,.023,.031,.029,1.731,0x5e544a,7);
  for(let j=0;j<=4;j++)box(6.622,-9.026,3.58,.337,.044+j*.421,.026,0x524e4a,7,0,0x796b58);
  box(4.626,-8.817,4.562,.843,.996,.07,0x7e6857,19,0,0x99826f);
  for(let x of [2.388,5.225,6.855])box(x,-8.814,.081,.843,.014,1.028,0x756352,19);
  function stool(x,y,a){
    const {soft,r,l}=frame(x,y,a,.017);
    marks.push([x,y,.563,.489,.72,a]);
    for(let k of [-1,1]){
      for(let t of [-1,1]){
        r([k*.248,t*.235,0],[k*.195,t*.218,.669],.014,black,7,5);
        marks.push([x+k*.248,y+t*.235,.115,.106,.812])
      }
      r([k*.225,-.214,.268],[k*.223,.207,.268],.011,black,7,5);
      l([[k*.184,.168,.661],[k*.192,.297,.677],[k*.191,.376,.918],[k*.179,.254,.971]],.012,steel,7,5)
    }
    r([-.227,-.214,.267],[.227,-.214,.267],.011,black,7);
    r([-.192,.376,.918],[.192,.376,.918],.013,steel,7);
    soft(0,0,.493,.447,.642,.105,.041,0xb2b6b7,9,2);
    soft(0,.209,.477,.107,.721,.274,.051,0xb9bcbf,9,3)
  }
  for(let i=0;i<5;i++)stool(2.928+i*.823,-8.071,(i%3-1)*.063);
  // The stitched backrest and rim seams remain in relief at walking distance.
  function section(x,y,w,a,n){
    const {b,r,q,soft}=frame(x,y,a,.018);
    b(0,-.014,w-.118,.76,0,.071,black);
    for(let k=0;k<n;k++){
      const u=w*((k+.5)/n-.5);
      soft(u,.012,w/n-.005,.894,.049,.308,.044,0x9f5b2f);
      soft(u,.066,w/n-.006,.785,.28,.157,.047,0xbd773f);
      for(let s of [-1,1]){
        r([u+s*(w/n-.016)*.5,-.189,.433],[u+s*(w/n-.016)*.5,.394,.433],.0047,0x7e4529,9,4);
        r([u+s*(w/n-.016)*.5,.456,.113],[u+s*(w/n-.016)*.5,.456,.347],.0037,0x754123,9,4)
      }
    }
    soft(0,-.354,w,.235,.319,.454,.051,0xa46138);
    r([-w*.5,-.346,.774],[w*.5,-.346,.774],.006,0xefae6c,9,5);
    const cells=3*n,div=w/cells;
    for(let yi=0;yi<3;yi++)for(let xi=0;xi<cells;xi++){
      const u=(xi+.5-cells*.5)*div,z=.439+yi*.111;
      const point=(du,dh)=>[u+du,-.202-.018*(yi+dh/.112),z+dh];
      const c0=(xi+2*yi)%3===0?0xbf7948:0xb77442;
      const tuft=(i,j)=>{
        const x=i/4,h=j/4;
        const pt=point(div*(x-.5),.112*h);
        pt[1]+=.014*sin(x*PI)*sin(h*PI)+.008*sin(x*PI);
        return pt
      };
      for(let i=0;i<4;i++)for(let j=0;j<4;j++)q(tuft(i,j),tuft(i+1,j),tuft(i+1,j+1),tuft(i,j+1),c0);
      r(point(-div*.5,0),point(div*.5,0),.0032,0x85482a,9,3);
      r(point(-div*.5,0),point(-div*.5,.108),.0029,0x8e512c,9,3)
    }
    marks.push([x,y,.79*w,.73,.8,a]);
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5);
      marks.push([x+u*cos(a),y+u*sin(a),.922,.874,.74,a])
    }
  }
  section(4.271,-4.515,2.67,0,3);
  section(5.205,-3.194,1.763,PI*.5,2);
  // Folded textile cushions with rounded corners, piping and woven stripes.
  function cushion(x,y,a,c,pattern=false){
    const {p,r,l}=frame(x,y,a);
    const roll=.107*sin(13*x+y),corners=.029*sin(x*17-y);
    const pt=(u,h,side=1,surface=0)=>{
      const t=Math.abs(u),v=Math.abs(h);
      const crease=.004*sin(10*u+2.4*h)*v**3+.006*sin(8*h)*t**5;
      const thickness=.027+.084*Math.sqrt(Math.max(0,(1-u*u)*(1-h*h)))+crease;
      return [u*(.214-.017*(1-h*h))+h*roll*.214,side*(thickness+surface)-.039*h,
        .627+h*(.198-.008*(1-u*u))-u*roll*.214+u*h*corners]
    };
    const at=(u,v,k=1)=>p(...pt(u,v,k));
    const n=10;
    for(let side of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const u=i*2/n-1,v=j*2/n-1,s=2/n;
      Q(at(u,v,side),at(u+s,v,side),at(u+s,v+s,side),at(u,v+s,side),c)
    }
    for(let side of [-1,1])for(let i=0;i<n;i++){
      const u=i*2/n-1,s=2/n;
      Q(at(side,u,1),at(side,u+s,1),at(side,u+s,-1),at(side,u,-1),c);
      Q(at(u,side,1),at(u+s,side,1),at(u+s,side,-1),at(u,side,-1),c);
      r(pt(side,u),pt(side,u+s),.0038,0x423738,9,4);
      r(pt(u,side),pt(u+s,side),.0038,0x423738,9,4)
    }
    if(pattern==='print'){
      for(let j=-2;j<=2;j++){
        const path=range(13,i=>pt(i/6-1,j*.331+Math.abs(i%4-2)*.123,1,.0035));
        l(path,.011,0x2f211d,9,5)
      }
    }else if(pattern){
      for(let j=-9;j<=9;j++)l(range(11,i=>pt(i/5-1,j*.097,1,.002)),.0033,0x352f32,9,4);
      for(let k of [-1,1])l(range(11,i=>pt(.6*k,i/5-1,1,.004)),.0049,black,9,4)
    }
  }
  cushion(3.267,-4.617,.12,0xc7bebb,true);
  cushion(3.669,-4.622,-.139,0x363335);
  cushion(4.554,-4.587,.195,0xb66134,'print');
  cushion(4.967,-4.558,.48,0xb5a295,true);
  cushion(5.276,-3.588,1.402,0x342e2a);
  cushion(5.278,-3.172,1.746,0xcfc3b5,true);
  cushion(2.842,-3.686,-1.53,0x3b3638);
  // Curved ivory club chair with twin topstitched panels.
  {
    const {soft,r,b,l}=frame(2.985,-3.602,PI*.5,.017);
    b(0,0,1.19,.814,0,.102,black);
    marks.push([2.985,-3.602,.994,1.122,.961]);
    for(let k of [-1,1])marks.push([2.985,-3.602+k*.354,.799,.73,.867]);
    soft(0,0,1.139,.926,.07,.298,.09,fabric);
    soft(0,-.154,1.025,.561,.315,.155,.058,0xe2d9cb);
    for(let k of [-1,1]){
      soft(k*.541,0,.182,.945,.047,.646,.064,fabric);
      soft(k*.267,.354,.539,.239,.056,.661,.052,0xd8cec0);
      r([k*.506,.473,.119],[k*.506,.473,.64],.0039,0x978b7b,9,4);
      l([[k*.512,.478,.122],[k*.512,.478,.674],[k*.512,.46,.697],[k*.512,.432,.718],[k*.512,.267,.718]],.0032,0xae9c8b,9,5);
      l([[k*.622,.397,.167],[k*.622,.391,.627],[k*.611,.384,.671],[k*.571,.378,.692]],.0036,0xa28d7c,9,5)
    }
  }
  // Rectangular ottomans on folded metal supports.
  for(let j=0;j<2;j++){
    const x=4.289+j*.879,y=-1.296;
    marks.push([x,y,.681,.566,.807]);
    for(let k of [-1,1])marks.push([x+k*.384,y,.231,.515,.951]);
    box(x,y,.811,.561,.287,.071,0x262426);
    for(let k of [-1,1])box(x+.391*k,y,.029,.561,.017,.276,0x262426);
    upholster(x,y,.814,.572,.346,.106,.041,[0x9c5537,0xab6540][j]);
    box(x,y,.821,.569,.354,.014,0x773d29)
  }
  // Nested coffee tables, small bronze chain and knot sculptures.
  for(const [x,y,r,h,c] of [[4.053,-3.641,.351,.426,0xa79584],[4.061,-3.26,.316,.343,0x927350],[4.084,-2.891,.24,.381,0x332e2b]]){
    marks.push([x,y,.514,.527,.793]);
    cyl(x,y,r*.611,.018,h-.029,c,7,28);
    cyl(x,y,r,h-.011,.024,c,9,32);
    box(x-r*.635,y,.022,r*1.162,.025,h-.03,0x51473c,7,.42)
  }
  for(let k of [0,1,2]){
    const ring=range(25,i=>{
      const t=tau*i/24;
      return [4.014+.069*cos(t)*cos(k*1.32),-3.265+.069*cos(t)*sin(k*1.32)+k*.029,.385+.041*sin(t)+.028*k]
    });
    line(ring,.012,0x322922,7,6)
  }
  // A continuous overhand knot in glazed ivory ceramic.
  const knot=range(61,i=>{
    const t=tau*i/60;
    return [4.096+.026*(sin(t)+2*sin(t*2)),-2.896+.025*(cos(t)-2*cos(t*2)),.446-.035*sin(t*3)]
  });
  line(knot,.017,0xeee5da,9,8);
  // Gold dome table lamp and a cantilevered shade suspended over the armchair.
  const x=5.371,y=-2.035;
  marks.push([x,y,.415,.359,.877],[2.656,-4.884,.331,.379,.637]);
  turn([x,y,.018],[x,y,.449],[[0,.161],[.164,.182],[.23,.145],[.34,.165],[.889,.165],[.99,.16]],0x2a272a,9,32);
  cyl(x,y,.171,.445,.017,black,7);
  cyl(x,y,.044,.463,.142,gold,7);
  api.withFinish(7,()=>api.dome(x,y,.118,.118,.113,0xdaaf6f,0,.611,28,7));
  cyl(x,y,.107,.601,.011,0xffe0a6,18);
  box(2.656,-4.884,.328,.322,.017,.038,black);
  beam([2.709,-4.871,.053],[2.586,-4.974,1.421],.0214,ashColor,19,8);
  line([[2.336,-5.314,1.037],[2.586,-4.974,1.421],[3.414,-4.284,2.097],[3.414,-4.284,1.998]],.009,black,9,6);
  turn([3.414,-4.284,1.661],[3.414,-4.284,1.991],[[0,.245],[1,.207]],0x383239,9,32);
  cyl(3.414,-4.284,.218,1.652,.009,0xffdda7,18);
  line([[2.336,-5.314,1.037],[2.33,-5.331,.886],[2.383,-5.231,.524],[2.468,-5.147,.084],[2.651,-4.963,.031]],.005,black,9,4);
  for(let [x,y] of [[1.93,-11.47],[1.355,-11.271],[.827,-11.145]]){
    cyl(x,y,.219,.026,.47,0x646464,9,14);K.plant(x,y,.5,1.57)
  }
  // Meeting and work bays continue around the back of the viewpoint, with
  // the same bench sections, counter stools and dropped light rails.
  section(-5.564,4.733,2.431,.392,3);
  section(4.368,7.673,2.614,PI,3);
  for(const [x,y] of [[4.524,6.145],[-5.862,6.163],[-2.291,-10.193]]){
    cyl(x,y,.218,.006,.06,steel,7,18);
    cyl(x,y,.067,.06,.426,bronze,7,14);
    cyl(x,y,.49,.487,.051,0x8d674c,19,30);
    cyl(x,y,.098,.54,.137,cream,9,16);
    K.plant(x,y,.677,.498,11);
    beam([x,y,2.38],[x,y,5.199],.0095,steel,7,6);
    turn([x,y,2.24],[x,y,2.562],[[0,.277],[.573,.219],[.728,.19],[1,.053]],0x393737,7,19);
    cyl(x,y,.246,2.228,.013,0xffe6bd,18,20)
  }
  for(const [x,y] of [[-7.091,-3.224],[-3.422,8.501]]){
    box(x,y,3.884,.891,.997,.084,0x916b4a,19);
    for(let k of [-1,1]){
      box(x+k*1.887,y,.091,.889,.012,1.012,0x876349,19);
      for(let j=-1;j<=1;j++)stool(x+j*.977,y+.75*k,k<0?PI:.031);
      beam([x+k*1.192,y,2.577],[x+k*1.192,y,5.213],.007,metal,7,4)
    }
    box(x,y,3.244,.121,2.493,.107,steel,7);
    box(x,y,3.103,.114,2.482,.014,0xffdfb9,18);
    box(x,y,.571,.211,1.082,.193,0x525356);
    for(let j=-1;j<=1;j++)K.plant(x+j*.163,y,1.261,.465,11)
  }
  // Peripheral seats are also modeled for the reverse view.
  for(let [x,y,a] of [[-1.551,-11.472,.238],[-2.83,-11.386,-.501],[-4.667,6.109,-1.241],[5.687,6.086,PI/2],[3.401,5.982,-PI/2],[-7.102,6.441,-.76]]){
    const {soft,r}=frame(x,y,a);
    for(let k of [-1,1])for(let t of [-1,1])r([k*.349,t*.321,.011],[k*.339,t*.308,.266],.018,black,7,6);
    soft(0,0,.817,.771,.248,.216,.095,mink);
    soft(0,-.313,.814,.185,.419,.391,.079,mink)
  }
}

export const rooms=[
  {site:'mesa',photo:7,title:'Spacecraft workshop',eye:[0,0,1.7],target:[0,-8,1.7],fov:75.14,shift:.094,fill:1.18,ceiling:5.08,bounds:[-5.76,-10,5.76,5.96],build:workshop},
  {site:'mesa',photo:9,title:'Skylit atrium',eye:[0,0,1.7],target:[-1.195,-10,1.7],fov:75.144,shift:.284,fill:1.31,ceiling:3.278,bounds:[-8.11,-34.79,5.47,6.23],build:atrium},
  {site:'mesa',photo:12,title:'Horizon Bay lounge',eye:[0,0,1.519],target:[7.16,-6.982,1.519],fov:70.011,shift:.0125,fill:1.05,ceiling:4.176,bounds:[-8.714,-19.07,8.678,9.619],build:horizon}
];
