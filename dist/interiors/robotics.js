// Southfield at Pittsburgh. Each room is built locally in metres.
// Full-frame coordinates below only sample the exhibits' display content.
const pi = Math.PI, tau = 2*pi, sin = Math.sin, cos = Math.cos;
const nickel = 0xb8b8b7, graphite = 0x26303b, navy = 0x11254b, ink = 0x11171e,
  sand = 0xc7bfb3, chalk = 0xe8eced, amber = 0xffce80, ice = 0xedf7ff;
const art = {
  22: ['media/pa/origpa28.webp',1676,939],
  23: ['media/pa/origpa29.webp',1451,1084],
  24: ['media/pa/origpa30.webp',1671,941]
};
const lerp=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));

function shop(api, photo) {
  const {tri,quad,axis,rect,connect,slab,disk,signage,withFinish:finish,rnd,marks,azBeam,screenPanel}=api;
  const span=(p,q,r,c,m=7,n=6)=>finish(m,()=>azBeam(p,q,r,c,n));
  function solid(p,q,r,c,m=7,n=12,tip=r) {
    const [u,v,w]=q.map((x,i)=>x-p[i]), a=Math.atan2(v,u), t=Math.atan2(w,Math.hypot(u,v));
    const ring=(o,radius)=>Array.from({length:n},(_,j)=>{
      const angle=j*tau/n, b=radius*cos(angle), h=radius*sin(angle);
      return [o[0]-b*sin(a)-h*sin(t)*cos(a),o[1]+b*cos(a)-h*sin(t)*sin(a),o[2]+h*cos(t)];
    });
    const low=ring(p,r),high=ring(q,tip);
    finish(m,()=>{
      connect(low,high,c);
      for(let j=0;j<n;j++) {
        const k=(j+1)%n;
        tri(p,low[j],low[k],c);tri(q,high[k],high[j],c);
      }
    })
  }
  // Continuous annular fascia, with an underside. Short chords keep the
  // luminous tracks and catwalk rails round at the closest viewpoints.
  function hoop(x,y,r,w,z,h,c,m=7,from=0,to=tau,n=Math.ceil((to-from)*Math.min(48,10+r*2))) {
    let prev;
    finish(m,()=>{
      for(let i=0;i<=n;i++){
        const t=from+(to-from)*i/n, p=(R,Z)=>[x+R*cos(t),y+R*sin(t),Z];
        const row=[p(r-w/2,z),p(r+w/2,z),p(r+w/2,z+h),p(r-w/2,z+h)];
        if(prev)for(let j=0;j<4;j++){
          const k=(j+1)%4;quad(prev[j],prev[k],row[k],row[j],c)
        }
        if(to-from<tau-.001&&(i===0||i===n))quad(...row,c);
        prev=row;
      }
    })
  }
  function place(x,y,a=0,z0=0){
    const P=(u,v,z)=>axis(x,y,u,v,a,z+z0);
    function box(u,v,w,d,z,h,c,m=9){
      const [X,Y,Z]=P(u,v,z);
      finish(m,()=>{
        slab(X,Y,w,d,Z,h,c,a);
        if(h>.0001)quad(...rect(X,Y,w,d,a,Z),c,.82)
      })
    }
    function can(u,v,r,z,h,c,m=7,n=12,ry=r){
      const [X,Y,Z]=P(u,v,z);
      finish(m,()=>{
        disk(X,Y,r,ry,Z,h,c,a,c,n);
        if(h>0&&Z>.25&&(r>.099||m===10||m===11)){
          const rim=api.oval(X,Y,r,ry,Z,a,n);
          for(let j=1;j<n-1;j++)tri(rim[0],rim[j],rim[j+1],c,.89)
        }
      })
    }
    const rod=(p,q,...args)=>span(P(...p),P(...q),...args);
    const tube=(p,q,...args)=>solid(P(...p),P(...q),...args);
    function label(text,u,v,z,w,h,c=ice) {signage(text,...P(u,v,z),w,h,a,c)}
    const sign=(corners,coords,source=photo)=>{
      const [src,w,h]=art[source], uv=coords.map(([i,j])=>[i/w,j/h]);
      screenPanel(src,corners.map(p=>P(...p)),uv)
    };
    // Positive V faces the viewer. A recessed display leans away at the top.
    function display(u,v,z,w,h,crop,lean=0,source=photo,edge=.02){
      const screenPoint=(i,j,s=0)=>[u+i,v+lean*(1-j/h)+s,z+j];
      const corners=(e,s)=>[screenPoint(-w/2-e,h+e,s),screenPoint(w/2+e,h+e,s),screenPoint(w/2+e,-e,s),screenPoint(-w/2-e,-e,s)];
      const rear=corners(edge,-.052).map(p=>P(...p)),front=corners(edge,0).map(p=>P(...p));
      finish(9,()=>{quad(...front,ink);quad(...rear,graphite);connect(rear,front,graphite)});
      sign(corners(0,.005),crop,source);
      box(u+w*.45,v+lean+.002,.018,.003,z-.011,.006,0x64d8e9,18);
    }
    const contact=(u,v,r,s,b=.56)=>{const [X,Y]=P(u,v,0);marks.push([X,Y,r,s,b,a])};
    return {P,box,can,rod,tube,sign,display,label,contact}
  }
  const base=place(0,0);
  const {box,can}=base;
  function ringWall(x,y,rx,ry,z,h,a,b,n,m=17,tint=0xa4c5dc,thick=.065) {
    const p=(t,H)=>[x+rx*cos(t),y+ry*sin(t),H];
    for(let i=0;i<n;i++){
      const t=a+(b-a)*i/n, f=a+(b-a)*(i+1)/n;
      finish(m,()=>quad(p(t,z),p(f,z),p(f,z+h),p(t,z+h),tint));
      const [X,Y]=p(t,z);box(X,Y,thick,thick,z,h,graphite,7)
    }
  }
  function tiles(x,y,w,d,dx,dy,colors,mat=9){
    box(x,y,w,d,-.14,.13,0x646365);
    const A=Math.ceil(w/dx), B=Math.ceil(d/dy);
    for(let i=0;i<A;i++)for(let j=0;j<B;j++)
      box(x+w*((i+.5)/A-.5),y+d*((j+.5)/B-.5),w/A-.007,d/B-.007,0,0,colors[Math.floor(rnd()*colors.length)],mat);
  }
  function rock(x,y,z,r,c,s=1) {
    const n=7,phase=rnd()*tau;
    let last;
    for(let j=0;j<3;j++){
      const ps=Array.from({length:n},(_,i)=>{
        const a=phase+i*tau/n+j*.13, v=r*(1.13-j*.39)*(.8+.39*rnd());
        return [x+cos(a)*v+r*j*.056,y+sin(a)*v*.83,z+r*s*(j*.416-.13+.23*rnd())]
      });
      if(last)connect(last,ps,c);
      last=ps
    }
    for(let j=0;j<n;j++)tri(last[j],last[(j+1)%n],[x+r*.10,y,z+r*.84*s],c)
  }
  function chair(x,y,a,z=0,detail=true){
    const {P,box,can,rod,contact}=place(x,y,a,z);
    if(z<.1)contact(0,.01,.36,.35);
    // Task chair with star base, rails and swept back.
    can(0,0,.052,.08,.365,graphite,7,8);
    for(let i=0;i<5;i++){
      const X=.285*cos(i*tau/5),Y=.285*sin(i*tau/5);
      rod([0,0,.12],[X,Y,.06],.023,graphite,7,4);can(X,Y,.033,.018,.046,ink,9,6)
    }
    box(0,0,.47,.45,.39,.07,ink);
    const back=(w,y,z)=>[P(-w,y,z),P(w,y,z)];
    const [A,B]=back(.184,.186,.42),[D,C]=back(.215,.245,.927);
    quad(A,B,C,D,0x363c49);
    for(const [p,q] of [[A,B],[B,C],[C,D],[D,A]])span(p,q,.021,graphite,7,5);
    if(detail){
      for(let i=1;i<24;i++){
        const t=i/24;
        span(lerp(A,B,t),lerp(D,C,t),.00194,0x71767c,9,3);
        span(lerp(A,D,t),lerp(B,C,t),.00194,0x222529,9,3);
      }
      for(let k of [-1,1]){
        rod([0,.19,.297],[k*.149,.235,.633],.024,nickel);
        rod([k*.149,.235,.633],[k*.208,.249,.894],.015,graphite);
      }
    }
  }
  // The housing is a rigid chassis on four independent wheels and a mast.
  function rover(x,y,a,z,s=1){
    const {box,rod,tube,can,contact}=place(x,y,a,z);
    const b=(X,Y,W,D,Z,H,c,m=9)=>box(X*s,Y*s,W*s,D*s,Z*s,H*s,c,m);
    b(0,0,.56,.36,.154,.086,graphite,7);b(0,0,.612,.37,.226,.1,0xe4e1d8);
    b(0,0,.38,.38,.255,.05,0xc9c4b8);
    for(let side of [-1,1]){
      b(-.25,side*.19,.043,.01,.259,.037,ink);
      for(let k of [-1,1]){
        const X=.228*k*s,Y=side*.216*s;
        rod([.098*k*s,Y*.6,.208*s],[X,Y,.104*s],.028*s,graphite,7,6);
        tube([X,.157*s*side,.11*s],[X,.27*s*side,.11*s],.098*s,ink,9,12);
        tube([X,.27*s*side,.11*s],[X,.275*s*side,.11*s],.065*s,nickel,7,9);
        tube([X,.275*s*side,.11*s],[X,.28*s*side,.11*s],.03*s,graphite,7,9);
        for(let i=0;i<12;i++){
          const t=i*tau/12;
          rod([X+.099*s*sin(t),.169*side*s,(.11+.099*cos(t))*s],[X+.099*s*sin(t+.17),.253*side*s,(.11+.099*cos(t+.17))*s],.013*s,0x464442,9,4);
        }
      }
    }
    can(-.164*s,0,.023*s,.326*s,.205*s,graphite);
    b(-.164,0,.13,.212,.53,.075,chalk);
    for(let j of [-1,1])tube([-.223*s,j*.045*s,.57*s],[-.24*s,j*.045*s,.57*s],.023*s,ink,13,8);
    contact(0,0,.48*s,.31*s)
  }
  // Keep planting in its own physical layer. The foyer overlooks a small
  // grove, the arena looks up at distant hills, and the control room has
  // a raised courtyard above the projection wall.
  let seed=619;
  const leaf=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const autumn=[0x81925d,0x6c8053,0xc1a65b,0xa26d39,0x9a9447,0xa3a875,0x707e61];
  function tuft(x,y,z,r,h,c){
    const crown=[x+r*(leaf()-.5),y+r*(leaf()-.5),z+h],base=[x-.081*r,y,z-h*.618],phase=leaf()*tau;
    const band=Array.from({length:5},(_,j)=>{
      const a=phase+j*tau/5,reach=(.875+.432*leaf())*r;
      return [x+cos(a)*reach,y+sin(a)*reach,z+h*(leaf()-.5)*.68]
    });
    for(let j=0;j<5;j++){
      const p=band[j],q=band[(j+1)%5];
      tri(crown,p,q,c,1.14);tri(base,p,q,c,.67)
    }
  }
  function maple(x,y,z,h,palette=autumn){
    const crotch=[x-.013*h,y+.012*h,z+.41*h];
    solid([x,y,z],crotch,.019*h,0x674d36,19,6,.012*h);
    for(let i=0;i<7;i++){
      const angle=2.4*i,r=(i<5?.137:.047)*h;
      const upper=[x+cos(angle)*r,y+sin(angle)*r,z+h*(.57+i*.046)];
      span(crotch,upper,.009*h,0x534231,19,4);
      finish(2,()=>{
        for(let j=0;j<6;j++){
          const a=angle+j*2.4,d=h*.096*leaf(),s=h*(.042+.055*leaf());
          tuft(upper[0]+d*cos(a),upper[1]+d*sin(a),upper[2]+h*(leaf()-.5)*.146,s,s*(.79+.65*leaf()),palette[Math.floor(leaf()*palette.length)])
        }
      })
    }
  }
  function landscape(cx,cy,r,ground,skyline) {
    const n=128,H=t=>skyline*(1+.112*sin(6*t)+.069*cos(t*15)+.029*sin(47*t));
    const ridge=(t,w,h)=>[cx+r*w*cos(t),cy+r*w*sin(t),ground+(H(t)-ground)*h];
    finish(2,()=>{
      for(let i=0;i<n;i++){
        const a=i*tau/n,b=(i+1)*tau/n;
        quad(ridge(a,.672,0),ridge(a,.844,.65),ridge(b,.844,.65),ridge(b,.672,0),0x647658);
        quad(ridge(a,.844,.65),ridge(a,1,1),ridge(b,1,1),ridge(b,.844,.65),0x819170);
        if(i<n/2)continue;
        const count=photo===22?6:Math.abs(cos(a))<.81?18:6;
        for(let j=0;j<count;j++){
          const t=a+(b-a)*leaf(),w=(.12+j+leaf())/(count+1);
          const reach=.677+.319*w;
          const elevation=reach<.844?.65*(reach-.672)/.172:.65+.35*(reach-.844)/.156;
          const point=ridge(t,reach,elevation-.012);
          const size=(.007+.011*leaf())*r;
          tuft(...point,size,size*(.598+.32*leaf()),autumn[Math.floor(leaf()*autumn.length)])
        }
      }
    })
  }
  return {box,can,sign:base.sign,display:base.display,place,span,solid,hoop,ringWall,tiles,rock,chair,rover,landscape,maple}
}

function workshop(api) {
  const {quad,connect,shrub,withFinish:finish,rnd,lampPool}=api;
  const {box,can,place,span,solid,hoop,ringWall,tiles,rock,chair,rover,landscape,maple}=shop(api,22);
  const white=0xf7ede4, shell=0x9c8574, orange=0xff8214, safety=0xffb62e, soot=0x17191c;
  const cy=-16.8, R=5.55, H=5.75;
  const diagram=[[266,425],[390,436],[390,485],[266,486]];
  const plots=[
    [[1286,498],[1314,498],[1314,517],[1286,517]],
    [[1593,506],[1644,508],[1644,534],[1593,532]],
    [[47,684],[101,677],[104,718],[54,729]]
  ];
  finish(9,()=>{
    tiles(0,-10.7,25.8,38,2.45,2.45,[0x968983,0x938781,0x998c83,0x9a8c89],7);
    box(0,-10.7,26,38,H,.3,0x836d61,7);
    for(const [r,w,c] of [[4.11,.492,0xb58968],[4.39,.061,0xd69354],[5.662,.136,0xffad62],[8.448,.22,0xce8553],[11.35,.195,0xc98256]]){
      const p=(i,d)=>[d*cos(i*pi/64),cy+d*sin(i*pi/64),H-.012];
      finish(7,()=>{
        for(let i=0;i<128;i++)quad(p(i,r-w/2),p(i+1,r-w/2),p(i+1,r+w/2),p(i,r+w/2),c)
      })
    }
    {
      const x=-4.91,y=cy-7.143;
      can(x,y,.426,0,4.21,0x93877f,7,14);
      solid([x,y,4.13],[x,y,H-.027],.423,0xaca292,7,15,1.897);
      hoop(x,y,.436,.046,4.103,.039,amber,11)
    }
    box(0,8.14,25.8,.22,-.018,H+.018,0x989087);
    for(let k of [-1,1])box(12.8*k,-3, .22,22.4,0,H,shell);
    // The curtain wall wraps the floor. The mezzanine ends at its left jamb.
    ringWall(0,-13.8,12.76,15.8,0,H,pi,tau,28,17,0xb8c7dd,.078);
    for(let z of [.073,2.58,H-.13]){
      for(let i=0;i<28;i++){
        const p=j=>[12.76*cos(pi+j*pi/28),-13.8+15.8*sin(pi+j*pi/28),z];
        span(p(i),p(i+1),z===2.58?.016:.073,graphite,7,4)
      }
    }
    box(0,-35,124,81,-.31,.25,0x969564,2);
    landscape(0,-14,61,-.11,4.514);
    for(const [x,y,h] of [[-19,-27,5.3],[-11,-33,5.97],[-4.2,-38,4.01],[10.28,-39,6.48],[13.61,-34,4.31],[17.46,-28,5.66],[19.37,-22,4.01]]){
      maple(x,y,-.063,h,[0xcb9d39,0xe4bf50,0xb5994a,0xa38b31,0xecca68,0x918246])
    }
    for(let i=-15;i<=15;i++){
      const h=4.6+7.37*Math.pow(1-Math.abs(i)/17,2);
      solid([21.7+i*.39,-42.1+i*.28,0],[21.7+i*.39,-42.1+i*.28,h],.095,nickel,7,9)
    }
    // Observation deck, overhead services and the white strip below it.
    box(-10.93,-10.35,4.1,25,0,2.83,0x84796e,7);
    box(-9.1,-10.35,4.99,25.06,2.72,.43,0xc4b8a8,7);
    box(-6.58,-10.35,.034,25,2.736,.049,amber,11);
    box(-11,-10, .14,25,3.14,2.58,0x7d7775);
    for(let i=0;i<16;i++){
      const Y=-22+i*1.52;
      box(-8.72,Y,.093,.06,3.17,2.57,graphite,7);
      if(i<15)finish(17,()=>quad([-8.72,Y,3.15],[-8.72,Y+1.52,3.15],[-8.72,Y+1.52,H],[-8.72,Y,H],0x8095a0));
      box(-6.556,Y,.045,.045,3.14,.89,nickel,7);
      if(i<15)finish(17,()=>quad([-6.56,Y,3.15],[-6.56,Y+1.52,3.15],[-6.56,Y+1.52,4.01],[-6.56,Y,4.01],0xadc1ce));
      if(i%2===1){
        box(-9.34,Y,.024,1.31,3.92,.63,0x151e2c);
        box(-9.32,Y,.028,1.18,3.98,.52,0x204576,18);
      }
    }
    box(-6.552,-10.6,.053,24.6,3.99,.053,nickel,7);
    for(let i=0;i<5;i++)shrub(-7.05,-19.4+3.2*i,3.157,.61,1.04,i%3);
    for(let k=0;k<11;k++){
      box(0,-27+k*3.03,25.42,.013,H-.008,.006,0x887a72);
      if(k<8)box(-10.2+k*3.02,-10.36,.012,35.5,H-.008,.006,0x887a72);
    }
    for(let r of [5.72,8.45,11.35]){
      hoop(0,cy,r,.103,H-.054,.039,0x71675e,7);
      hoop(0,cy,r,.063,H-.071,.023,amber,11)
    }
    // Background test benches, frames with bins, monitors and instruments.
    function bench(x,y,a,units,shelves=false) {
      const {box,can,display,rod,contact}=place(x,y,a);
      const L=units*1.59;
      box(0,0,L,.86,.831,.067,sand,7);
      box(0,-.39,L,.091,.92,.092,nickel,7);
      for(let i=0;i<units;i++){
        const u=(i+.5)*1.59-L/2;
        box(u-.505,0,.511,.735,.117,.705,0x77716b,7);
        for(let j=0;j<4;j++){
          box(u-.505,.38,.49,.032,.139+j*.166,.153,0xb1aba3,7);
          box(u-.505,.41,.164,.026,.246+j*.166,.012,graphite,7)
        }
        for(let k of [-1,1])box(u+.735,k*.356,.048,.048,.009,.819,0x757377,7);
        box(u+.203,-.12,.187,.179,.902,.023,graphite);
        box(u+.203,-.185,.047,.051,.919,.24,graphite);
        display(u+.203,-.14,1.044,.523,.291,plots[i%2],.028);
        box(u+.16,.21,.392,.125,.901,.018,graphite);
        box(u-.444,-.043,.256,.33,.902,.227,i%2===0?0xdcd9d1:0xa6a49d);
        display(u-.444,.133,.966,.215,.119,plots[2],.003);
        for(let j=0;j<3;j++){
          const x=u-.622+j*.088;
          can(x,.229,.036,.9,.16,j%2?0x283036:0xeba223,7,8);
          can(x,.229,.033,1.06,.024,nickel,7,8)
        }
        if(shelves){
          for(let j=0;j<3;j++){
            box(u,-.197,1.59,.3,1.43+j*.31,.028,0xd1ccc0,7);
            for(let k=0;k<4;k++){
              box(u-.65+k*.282,-.197,.24,.23,1.46+j*.31,.11+.13*rnd(),(i+j+k)%3?0x2e3237:0xf3a128);
              box(u-.65+k*.282,-.068,.12,.018,1.494+j*.31,.039,0xb8b9b6);
            }
          }
          for(let k of [-1,1])box(u+k*.763,-.322,.038,.038,.898,1.243,nickel,7)
        }
        contact(u,.02,1.5,.79,.33)
      }
    }
    bench(-8.068,-15.36,-pi/2,7);
    bench(-8.07,-7.93,-pi/2,2,true);
    bench(8.8,-20.21,.901,4);
    bench(11.33,-13.44,pi/2,5,true);
    bench(.85,-26,.0,5);
    bench(-4.9,-23.2,-.51,2,true);
    bench(-7.36,7.36,pi,4,true);
    bench(7.36,7.36,pi,4,true);
    bench(11.82,-3.31,pi/2,4);
    bench(-8.138,-1.97,-pi/2,3);
    for(let k of [-1,1]){
      const x=k<0?-8.832:12.602,direction=k*pi/2;
      place(x,-2.28,direction).display(0,0,1.603,2.879,1.086,diagram);
      place(x,-2.28,direction).label('ROBOTICS',0,.025,3.134,2.481,.336);
      box(k*10.921,-.544,.072,13.428,H-.042,.03,amber,11);
      box(k*5.412,4.099,.072,7.163,H-.042,.03,amber,11);
      box(k*7.36,7.928,6.658,.046,2.84,.046,amber,11);
      for(let i=0;i<6;i++)box(k*(4.042+i*1.328),7.928,.014,.081,.02,2.802,0x676465)
    }
    place(0,7.914,pi).label('ROBOTICS PRODUCTION',0,0,2.998,4.452,.242);
    place(-8.837,-20.41,-pi/2).display(0,0,1.312,3.18,1.19,diagram);
    place(-8.837,-13.19,-pi/2).display(0,0,1.551,2.4,.89,diagram);
    for(let i=-1;i<=1;i++){
      const x=.1+i*1.57;
      place(x,7.935,pi).display(0,0,1.54,1.44,.83,plots[(1+i)%3])
    }
    for(let k of [-1,1]){
      const x=3.249*k;
      box(x,7.83,1.66,.14,0,2.66,0x43474c,7);
      box(x,7.75,1.48,.058,.085,2.47,0x929499,7);
      box(x,7.712,.97,.032,1.36,.845,0x384b5b,13);
      box(x+.54,7.69,.17,.03,.952,.024,nickel,7)
    }
    for(const [x,y,a] of [[-7,-16.77,-pi/2],[10.35,-16.2,pi/2],[8.17,-19.28,.98],[.84,-25.18,0]])chair(x,y,a,0,false);
    // A sealed production cell with a continuous floor and ceiling halo.
    can(0,cy,R,.007,.047,0x736f6e,7,116);
    for(const r of [R+.45,R-.46]){
      hoop(0,cy,r,.061,r>R?.011:.056,.013,amber,11);
      for(let i=0;i<42;i++){
        const t=i*tau/42;
        lampPool(cos(t)*r,cy+sin(t)*r,.73,.39)
      }
    }
    hoop(0,cy,R,.18,.047,.093,0x37322f,7);
    hoop(0,cy,R,.33,5.22,.48,0xa99285,7);
    hoop(0,cy,R,.167,5.17,.061,ink,7);
    hoop(0,cy,R+.153,.038,5.661,.049,amber,11);
    hoop(0,cy,4.13,.13,4.736,.08,amber,11);
    hoop(0,cy,4.13,.17,4.812,.063,shell,7);
    hoop(0,cy,5.294,.034,4.862,.022,0xffb96f,18);
    for(let i=0;i<18;i++){
      const t=tau*i/18;
      const x=(R-.051)*cos(t),y=cy+(R-.051)*sin(t);
      can(x,y,.008,.162,4.928,0xd8bb96,7,5);
      if(sin(t)>0){
        can(x,y,.022,.162,.084,0xd6a178,7,7);
        can(x,y,.022,5.092,.061,0xd6a178,7,7)
      }
    }
    for(let i=0;i<8;i++){
      const t=tau*i/8;
      can(4.13*cos(t),cy+4.13*sin(t),.018,4.86,.88,nickel,7,7)
    }
    ringWall(0,cy,R,R,.132,5.056,0,tau,18,17,0xd5b092,.045);
    for(let k of [-1,1]){
      can(3.18*k,cy+1.67,.155,4.867,.077,ink);
      solid([3.18*k,cy+1.67,4.73],[3.18*k,cy+1.67,4.88],.074,graphite,7,16,.129);
      can(3.18*k,cy+1.67,.046,4.711,.021,ink,13)
    }
    // Rotary positioner and the lightweight fixture on its index table.
    can(-.16,cy,2.92,.064,.494,0x8d8079,7,96);
    hoop(-.16,cy,2.928,.019,.156,.046,0xeea669,18);
    hoop(-.16,cy,2.933,.028,.513,.017,0x645046,7);
    hoop(-.16,cy,2.919,.031,.116,.034,amber,11);
    can(-.16,cy,2.971,.559,.053,0xd3cbc0,7,96);
    for(let i=0;i<20;i++)can(-.16+cos(i*pi/10)*2.752,cy+sin(i*pi/10)*2.752,.033,.618,.027,0x504c47,7,7);
    can(1.27,cy,.881,.613,.139,ink,9,45);
    can(1.27,cy,1.134,.751,.057,nickel,7,45);
    for(let k of [-1,1]){
      for(let j=0;j<4;j++){
        const x=.245+j*.692,y=cy+k*.32;
        const l=[x,y,.908],h=[x+.122-.152*j,cy+k*.215,1.448];
        span(l,h,.036,nickel);
        if(j<3){
          const b=[x+.692,y,.908],e=[x+.662-.15*j,cy+k*.215,1.448];
          for(let [u,v] of [[l,b],[h,e],[l,e],[h,b]])span(u,v,.027,white,7,7)
        }
        span(l,[x,cy-k*.32,.908],.026,nickel,7);
        can(x,y,.041,.81,.094,0x81664c,7,8)
      }
    }
    // Six-axis manipulator. The main castings are tapered round-ended
    // links with recessed bearing covers, through bolts and cable carriers.
    const X=-.888, Y=cy+.322;
    for(const [r,z,h,c] of [[.893,.614,.138,soot],[.75,.752,.309,graphite],[.726,1.061,.082,orange],[.613,1.143,.102,0x272a2e],[.611,1.245,.15,orange]])can(X,Y,r,z,h,c,7,40);
    for(let i=0;i<16;i++)can(X+.82*cos(i*pi/8),Y+.82*sin(i*pi/8),.033,.756,.052,nickel,7,6);
    box(X,Y,.68,.73,1.39,.34,orange,7);
    const A=[X,Y,1.55],B=[-.203,Y,3.359],C=[1.522,Y,2.69];
    const bearing=(p,r,depth,n)=>{
      const [x,y,z]=p;
      for(let k of [-1,1]){
        let h=0;
        for(const [len,w,c] of [[depth,1,orange],[.029,.91,0xff9d19],[.035,.815,ink],[.021,.733,nickel],[.024,.63,0x282729]]){
          solid([x,y+k*h,z],[x,y+k*(h+len),z],r*w,c,7,24);
          h+=len
        }
        for(let i=0;i<n;i++){
          const xx=x+.714*r*sin(i*tau/n),zz=z+.714*r*cos(i*tau/n);
          solid([xx,y+k*(h-.03),zz],[xx,y+k*h,zz],r*.052,ink,7,6)
        }
      }
    };
    solid(A,B,.339,orange,7,10,.248);
    solid(B,C,.269,orange,7,12,.188);
    // Machine nameplate, tangent to the upper boom.
    const face=(t,h)=>{
      const [x,y,z]=lerp(B,C,t);
      return [x+.362*h,y+.271-.081*t,z+.932*h]
    };
    const corners=[face(.37,.085),face(.738,.085),face(.738,-.083),face(.37,-.083)];
    const mount=corners.map(([x,y,z])=>[x,y-.039,z]);
    finish(7,()=>{quad(...mount,orange);connect(mount,corners,orange);quad(...corners,orange)});
    place(0,0).sign(corners.map(([x,y,z])=>[x,y+.004,z]),[[876,353],[921,371],[916,386],[870,367]]);
    for(let k of [-1,1]){
      const cap=(t,h)=>[X+(B[0]-X)*t+.308*cos(.36)*k,Y+h,1.55+(B[2]-1.55)*t-.308*sin(.36)*k];
      span(cap(.174,.048),cap(.737,.048),.014,0xdc5712,7,6)
    }
    for(const [a,b] of [[A,B],[B,C]]){
      for(let j of [.133,.81]){
        solid(lerp(a,b,j),lerp(a,b,j+.042),a===A?.311:.248,0xd3660b,7,12)
      }
    }
    bearing(A,.395,.38,10);bearing(B,.312,.32,8);bearing(C,.217,.24,8);
    solid([1.524,Y,2.642],[1.581,Y,2.331],.16,orange,7,12,.121);
    can(1.581,Y,.185,2.266,.104,ink,7,12);
    can(1.581,Y,.129,2.045,.22,nickel,7,12);
    can(1.581,Y,.115,1.941,.123,graphite,7,12);
    for(let k of [-1,1]){
      span([1.581+.11*k,Y,1.944],[1.581+.15*k,Y,1.762],.027,ink);
      span([1.581+.15*k,Y,1.762],[1.581+.11*k,Y,1.602],.029,ink);
    }
    can(1.581,Y,.024,1.412,.51,ink,7,8);
    box(-1.31,Y,.42,.41,1.3,.48,soot,7);
    const harness=[[-1.4,1.20],[-1.79,1.67],[-1.63,1.96],[-1.30,2.13],[-1.22,2.41],[-1.33,2.82],[-1.18,3.22],[-.887,3.57],[-.385,3.662],[.017,3.713],[.604,3.454],[.817,3.193]];
    for(let k=0;k<2;k++){
      const line=new api.T.CatmullRomCurve3(harness.map(([x,z])=>new api.T.Vector3(x+k*.14,Y-.14-k*.06,z+k*.064)));
      for(let i=0;i<76;i++){
        const p=line.getPoint(i/76).toArray(),q=line.getPoint((i+1)/76).toArray();
        span(p,q,k?.028:.051,i%6===0?0x5d5854:ink,9,7)
      }
    }
    // Inspection beacons and guard posts.
    for(const [x,y] of [[-3.03,-14.05],[-2.507,-15.112],[3.844,-16.3],[3.167,-17.35]]){
      box(x,y,.32,.331,.061,.051,graphite,7);
      can(x,y,.024,.117,1.84,0x48423e,7,8);
      box(x,y,.238,.157,1.936,.163,0xb9b7af,7);box(x,y+.09,.134,.027,1.963,.082,ink,13);
      can(x,y,.044,2.1,.054,amber,11)
    }
    // Inlaid floor guides, clear of the central travel path.
    for(let k of [-1,1]){
      for(const [x,y,X,Y] of [[.396,-7,.396,-6.611],[.396,-6.611,4.53,-6.11],[.396,-7,6.69,-10.8],[1.78,-7.71,7.56,-6.87],[4.52,-11.5,11.2,-12.39]]){
        api.link(k*x,y,k*X,Y,.041,safety,.009)
      }
    }
    // Small autonomous quadruped, articulated knees, motors and foot pads.
    {
      const {box,rod,tube,label,contact}=place(1.664,-7.14,-.13);
      box(0,0,.537,.248,.445,.166,ink,7);
      box(.01,0,.393,.262,.464,.135,navy);
      box(.277,0,.054,.213,.479,.125,nickel,7);
      box(.309,0,.02,.194,.49,.095,0x253440,13);
      for(let v of [-.061,.061])tube([.32,v,.548],[.327,v,.548],.026,0x729ecc,18,10);
      box(.026,0,.237,.191,.613,.053,nickel,7);
      box(.03,0,.21,.182,.668,.037,graphite,7);
      label('USSA',.008,.136,.526,.142,.054);
      for(let k of [-1,1])for(let m of [-1,1]){
        const u=k*.223,v=m*.186;
        tube([u,v*.53,.52],[u,v,.52],.072,0x44494f,7,14);
        rod([u,v,.514],[u-.132,v,.292],.039,white,7,8);
        rod([u-.132,v,.292],[u+.006,v,.062],.026,graphite,7,8);
        for(const [x,z,r] of [[u,.525,.043],[u-.132,.292,.046],[u+.006,.043,.038]])tube([x,v-.036,z],[x,v+.036,z],r,ink,9,9);
        contact(u,v,.13,.071,.85)
      }
      contact(0,0,.483,.278,.36)
    }
    // Foreground electronics bench. The fixture, circuit board, component
    // trays and inspection lamp remain readable when walking up to it.
    {
      const L=place(-2.173,-3.336,-1.12), {box,rod,tube,display,can,contact}=L;
      box(0,0,3.74,.956,.708,.084,nickel,7);
      box(0,.446,3.74,.036,.676,.023,amber,11);
      for(let u of [-1.51,1.51]){
        box(u,-.052,.642,.736,.048,.652,0x726c68,7);
        for(let j=0;j<3;j++)box(u,.318,.628,.035,.075+j*.21,.178,0x9c958f,7);
        contact(u,0,.63,.612)
      }
      box(-.069,.102,.571,.383,.798,.018,0x165674);
      box(-.045,.125,.484,.294,.822,.017,0x226841);
      for(let i=0;i<8;i++)for(let j=0;j<3;j++){
        box(-.24+i*.052,.012+j*.092,.038,.061,.841,rnd()*.036+.018,(i+j)%3?ink:0xcba047,7);
        for(let k=0;k<3;k++)box(-.257+i*.052+k*.016,.047+j*.092,.006,.009,.841,.009,0xddd4af,7)
      }
      for(let i=0;i<7;i++){
        can(-.46+i*.08,-.168,.027,.797,.115,graphite,7,10);
        can(-.46+i*.08,-.168,.024,.913,.008,0xe3d2b9,7,8)
      }
      box(.53,-.26,.64,.353,.796,.358,0x959393,7);
      display(.421,-.076,.865,.316,.185,plots[2],.011);
      for(let i=0;i<3;i++)for(let j=0;j<4;j++)tube([.663+j*.045,-.089,.865+i*.074],[.663+j*.045,-.067,.865+i*.074],.014,j%2?ink:nickel,7,8);
      for(let i=0;i<6;i++)box(.846+i*.092,.169,.078,.115,.801,.077,i%2?0x312c2a:0xe6b13a,7);
      can(.166,-.133,.067,.795,.145,nickel,7,18);
      for(let k=0;k<7;k++)rod([.166,-.133,.867],[.166+.061*sin(k),-.133+.067*cos(k),1.037+rnd()*.065],.006,graphite);
      const joints=[[1.12,-.32,.801],[1.034,-.267,1.221],[.417,-.16,1.49],[.092,.022,1.418]];
      for(let i=0;i<3;i++)rod(joints[i],joints[i+1],.0154,graphite,7,7);
      can(.092,.022,.143,1.39,.039,graphite,7,20);
      can(.092,.022,.122,1.379,.014,amber,11,20)
    }
    chair(-1.498,-3.48,-1.904);
    // Raised Mars regolith tray, adjacent mobile rover and sensor test kit.
    can(3.034,-3.64,1.774,.019,.523,0x999089,7,80);
    hoop(3.034,-3.64,1.779,.017,.235,.036,amber,11);
    can(3.034,-3.64,1.644,.553,.001,0xae623e,6,90);
    hoop(3.034,-3.64,1.724,.181,.557,.129,nickel,7);
    hoop(3.034,-3.64,1.63,.021,.598,.019,amber,11);
    for(let i=0;i<124;i++){
      const t=rnd()*tau,r=Math.sqrt(rnd())*1.45;
      rock(3.034+r*cos(t),-3.64+r*sin(t),.563,i<10?.126+rnd()*.177:.017+.021*rnd(),[0x9b5741,0xa66b47,0x8f553c][i%3],.75+rnd()*.34)
    }
    rock(2.211,-3.928,.565,.328,0x87543b,1.12);
    box(3.722,-6.593,2.85,1.06,.021,.482,0x77716a,7);
    box(3.722,-6.593,2.87,1.09,.51,.052,nickel,7);
    rover(3.539,-6.644,-.183,.563,1.21);
    for(let j=0;j<6;j++)can(4.31+.117*j,-6.43,.041,.568,.17,j%2===0?0xf2ad34:graphite,7,9)
  })
}

// A balcony high above the two test beds. Both halves of the dome have
// their own triangulated terrain. A visitor sees successive rows of ridges,
// habitat modules on outriggers and mobile rovers at different depths.
function provingGround(api) {
  const {quad,connect,shrub,withFinish:finish,rnd}=api;
  const {box,can,display,sign,place,span,solid,hoop,landscape,rock,rover}=shop(api,23);
  const metal=0x817970,stain=0x575858,white=0xf5f0df;
  const panels=[
    [[317,711],[402,725],[382,813],[305,795]],
    [[418,725],[508,737],[491,834],[399,812]],
    [[525,730],[652,748],[630,865],[504,829]],
    [[709,764],[837,785],[807,895],[689,881]],
    [[1172,848],[1426,891],[1412,1037],[1182,976]]
  ];
  const tilt=.475, U=cos(tilt), V=sin(tilt);
  finish(9,()=>{
    // A slightly convex sweep of laminated glass. Separate panels with
    // stainless shoes and spider fixings hold up the viewing wall.
    const glass=(u,z)=>[U*u+.005*u*u,-6.93+V*u+.011*u*u,z];
    const left=-4.72,right=10;
    for(let j=0;j<8;j++){
      const x=left+1.84*j,y=x+1.84;
      const b=glass(x,0),t=glass(x+.045,4.113),s=glass(y,0),q=glass(y+.045,4.113);
      finish(17,()=>quad(b,s,q,t,0x9cbccd));
      span(b,t,j%2?.027:.049,graphite,7,6);span(b,s,.089,nickel);span(q,t,.082,metal);
      span(lerp(b,t,.825),lerp(s,q,.825),.013,graphite,7,5);
      for(let k of [.224,.825]){
        const p=lerp(b,t,k);
        solid([p[0]-.079,p[1]-.054,p[2]],[p[0]+.079,p[1]+.054,p[2]],.024,nickel,7,8);
        for(let sign of [-1,1])solid([p[0]+.119*sign,p[1]+.039*sign,p[2]],[p[0]+.121*sign,p[1]+.057*sign,p[2]],.026,stain,7,9)
      }
      quad([b[0],b[1],-.52],[s[0],s[1],-.52],s,b,stain);
      quad(b,s,[s[0],6.12,0],[b[0],6.12,0],0x958b7d);
      quad(t,q,[q[0],6.12,4.113],[t[0],6.12,4.113],0x927665);
    }
    const [,LY]=glass(left,0),[RX,RY]=glass(right,0);
    box(-6.1,(-9.7+6.1)/2,4.61,15.82,-.29,.294,0x998f83,7);
    box(-6.1,-1.81,4.61,15.82,4.11,.21,0x917560,7);
    box(-8.3,-1.81,.19,15.83,0,4.17,0x85766d);
    box(RX,(6.2+RY)/2,.31,6.2-RY,0,4.24,0x958b82);
    box(.51,6.10,17.991,.24,-.07,4.23,0x85786e);
    box(-6.1,LY,4.52,.2,0,4.13,0x46403e,7);
    box(-4.536,-7.721,3.419,.28,0,2.234,0x807365,7);
    box(-2.877,-8.079,.118,.875,0,2.235,0x655d54,7);
    for(let i=0;i<6;i++){
      box(-8.2+i*.798,LY+.134,.008,.014,1.91,2.17,0x39312c);
      box(-7.9+i*1.02,-7.551,.007,.014,0,2.21,0x655d54)
    }
    for(let j=0;j<5;j++)box(-6.04,LY+.119,4.221,.012,.76+j*.676,.009,0x393530);
    box(-4.993,-7.476,4.688,.658,2.195,.172,nickel,7);
    box(-5.1,-7.161,4.43,.027,2.21,.039,amber,11);
    box(-4.499,-7.118,3.33,.034,2.555,.034,nickel,7);
    finish(17,()=>quad([-6.14,-7.132,2.369],[-2.852,-7.132,2.369],[-2.852,-7.132,2.555],[-6.14,-7.132,2.555],0xc6c3b7));
    for(let i=0;i<3;i++)can(-5.927+i*1.463,-7.145,.018,2.354,.23,nickel);
    // The crossing behind the balcony sits below its apron.
    box(-5.038,-8.36,4.428,1.018,1.561,.123,nickel,7);
    box(-4.61,LY+.137,1.395,.072,2.889,1.173,0x483f38);
    sign([[-5.27,LY+.182,4.038],[-3.936,LY+.182,4.038],[-3.936,LY+.182,2.937],[-5.27,LY+.182,2.937]],[[47,201],[214,205],[214,352],[47,341]]);
    display(-4.024,-7.499,1.013,1.594,1.34,[[23,395],[197,403],[197,584],[23,589]],0,23,.049);
    display(-6.107,-7.499,1.014,1.862,1.363,panels[4],0,23,.049);
    for(let j=0;j<5;j++){
      box(-7.8+j*1.72,5.787,1.58,.162,.07,3.936,0x514843,19);
      if(j===3||j===4)place(-7.8+j*1.72,5.661,pi).display(0,0,1.08,1.323,.73,panels[j%5])
    }
    place(-4.8,5.627,pi).label('PLANETARY PROVING GROUNDS',0,0,2.444,4.84,.205);
    box(4.97,5.746,2.56,.41,0,2.84,graphite);
    for(let j=0;j<2;j++){
      box(4.363+j*1.217,5.531,1.193,.116,0,2.72,nickel,7);
      box(4.363+j*1.217,5.455,.892,.058,1.12,1.23,0x213848,13);
      box(4.87+j*.214,5.389,.039,.072,.86,.335,stain,7)
    }
    for(const k of [-1,1]){
      const x=k===1?RX-.202:-8.126;
      const side=place(x,k===1?2.32:1.42,k*pi/2);
      side.box(0,0,6.724,.146,.049,.198,stain,7);
      side.box(0,0,6.724,.17,3.065,.036,amber,11);
      for(let j=-2;j<=2;j++){
        const u=1.334*j;
        side.box(u,0,.019,.079,.102,3.925,0x655d54);
        if(j%2)side.display(u,.098,1.42,1.216,.755,panels[j+2]);
      }
      side.label('DOME SIMULATION',0,.096,2.437,2.306,.193);
    }
    for(let k=-2;k<=2;k++){
      box(k*3.121,3.937,.086,3.778,4.061,.046,amber,11);
      box(k*3.121,3.937,.19,3.79,4.101,.01,nickel,7)
    }
    // Timber soffit with a single embedded luminous rail.
    hoop(-1.028,-3.94,4.321,1.706,4.052,.071,0x64442f,19,2.46,4.28,46);
    for(let i=0;i<19;i++){
      const r=3.797+i*.071;
      hoop(-1.028,-3.94,r,.05,3.92,.141,i===13?ice:i%3?0x8f5732:0x9e673d,i===13?10:19,2.47,4.269,45)
    }
    for(let i=0;i<13;i++){
      const a=2.46+i*.146;
      can(-1.028+3.59*cos(a),-3.94+3.59*sin(a),.065,3.951,.114,ice,10,10)
    }
    const rail=place(0,-4.60,.377);
    rail.box(1.5,0,12.24,.048,.942,.041,nickel,7);
    rail.box(1.5,0,12.24,.059,.105,.071,nickel,7);
    for(let i=0;i<9;i++){
      const u=-4.611+i*1.529;
      rail.box(u,0,.039,.048,.113,.824,metal,7);
      if(i<8)finish(17,()=>quad(rail.P(u,0,.17),rail.P(u+1.526,0,.17),rail.P(u+1.526,0,.926),rail.P(u,0,.926),0xabb7bb));
    }
    // Monitors are inset into a wedge, with a clear span for the operators'
    // notebooks. The console follows the long arc of the observation room.
    const desk=place(0,-2.36,tilt);
    desk.box(-.96,.175,8.3,.85,.747,.067,nickel,7);
    desk.box(-.96,.596,8.31,.013,.711,.026,amber,11);
    for(let i=0;i<11;i++){
      const u=-4.721+i*.757;
      desk.box(u,.024,.748,.529,.059,.68,0x716960,7);
      desk.box(u,.303,.722,.026,.066,.609,0x948b7f,7);
      desk.box(u,.321,.169,.014,.557,.015,graphite);
      desk.box(u+.372,.132,.007,.861,.811,.005,0x58565a)
    }
    for(const [i,u,w,crop] of [
      [0,-4.68,.76,4],[1,-3.883,.716,2],[2,-3.117,.722,3],[3,-2.421,.607,0],[4,-1.774,.586,3],
      [5,-1.205,.482,0],[6,-.707,.452,1],[7,-.233,.442,2],[8,.223,.419,3],[9,1.122,.49,4],
      [10,1.669,.483,0],[11,2.211,.499,2],[12,2.731,.467,3]
    ]) {
      desk.box(u,-.098,w+.044,.112,.814,.424,stain,7);
      desk.display(u,-.021,.898,w,.297,panels[crop],.088,23,.014);
      desk.box(u,.049,w+.031,.051,.821,.017,amber,11);
      if(i%3===0)desk.box(u,-.186,w*.39,.065,.95,.187,graphite)
    }
    desk.can(.089,.324,.045,.817,.197,navy,7,23);
    desk.can(.089,.324,.046,1.016,.013,nickel,7,23);
    desk.can(.089,.324,.043,1.029,.022,ink,9,23);
    desk.can(.089,.324,.028,1.052,.013,graphite,9,23);
    desk.label('USSA',.089,.372,.951,.062,.022,white);
    desk.box(.275,.318,.149,.225,.814,.026,white);
    desk.box(.275,.318,.158,.233,.841,.004,navy);
    desk.box(.208,.321,.008,.224,.814,.028,0x423327,19);
    desk.can(1.027,.411,.042,.815,.109,nickel,7,12);
    for(let i=0;i<7;i++)desk.rod([1.027,.411,.84],[1.027+.043*cos(i),.411+.039*sin(i),.95+.036*rnd()],.005,i%2?graphite:0x8b4c38);
    for(let i=0;i<5;i++){
      const x=i===0?-.903:-7.51,y=i===0?-1.219:-5.402+i*1.66;
      can(x,y,.232,.004,.501,nickel,7,18);
      can(x,y,.209,.512,.006,0x534035);
      for(let j=0;j<5;j++)shrub(x+.103*cos(j),y+.1*sin(j),.519,.52,.436+.34*rnd(),j%2)
    }
    // The cratered beds sit below the balcony. Pigment follows a meandering
    // seam rather than the longitudinal rows of the height grid.
    const grit=(x,y)=>sin(4.131*x+13.711*y)*sin(3.867*y+17.147*x);
    const ground=(x,y)=>-4.942+.413*sin(x*.322+y*.151)+.358*cos(y*.429+x*.168)+.081*grit(x,y)+Math.max(0,-y-46)*.046;
    const edge=y=>6.66+2.52*cos(y*.163)+1.24*sin(y*.371);
    const row=(i,j)=>{
      const y=-8-j*1.18, x=1.22*(i-41)+.28*sin(i*4.657+j*2.379);
      return [x,y,ground(x,y)+.091*grit(i,j)]
    };
    const red=[0xc96f43,0xc36c42,0xce7446,0xba663e,0xc0673b], gray=[0x999590,0xa29e99,0xaba5a0,0x999693];
    const footings=[[-3.7,-63,2.9],[-9.05,-62,2.4],[11.81,-67.4,2.4],[9.084,-45.67,2.23],[25.62,-55.14,2.61],[3.15,-40.07,1.49],[22.04,-41.45,1.53]];
    for(let j=0;j<70;j++)for(let i=0;i<90;i++){
      const A=row(i,j),B=row(i+1,j),C=row(i+1,j+1),D=row(i,j+1);
      const rust=A[0]<edge(A[1]), shades=rust?red:gray;
      const x=(A[0]+C[0])*.5,y=(A[1]+C[1])*.5;
      const shade=footings.some(([u,v,r])=>(x-u-.23)**2+1.237*(y-v-.14)**2<r*r);
      const color=shade?(rust?0x7f4429:0x645e5b):shades[Math.floor(rnd()*shades.length)];
      finish(6,()=>quad(A,B,C,D,color))
    }
    const boulders=[[-6,-22,2.32,1.4],[-14,-29,2,1.4],[8,-24,1.42,1.26],[17,-17,2,1.3],[-19,-45,2.01,1.32]];
    for(let i=0;i<454;i++){
      const x=-24+59*rnd(),y=-14-rnd()*67,r=.093+Math.pow(rnd(),3)*1.3;
      if(footings.some(([u,v,r])=>(x-u)**2+(y-v)**2<r*r*1.17))continue;
      boulders.push([x,y,r,.36+.629*rnd()])
    }
    for(const [x,y,r,s] of boulders){
      if(Math.hypot(x-3,y+39)<3||Math.hypot(x-22,y+39)<3)continue;
      rock(x,y,ground(x,y),r,x<edge(y)?(rnd()>.42?0x904e31:0x7a432f):(rnd()>.42?0x6a6968:0x565457),s)
    }
    // Faceted habitats on independent legs, with porch steps and airlocks.
    function habitat(x,y,a,s,relay=false) {
      const Z=ground(x,y)-.131, L=place(x,y,a,Z);
      const p=(u,v,z)=>L.P(u*s,v*s,z*s);
      const profile=[[2.23,1.09],[2.46,1.34],[2.46,3.83],[2.30,4.09],[1.27,4.63],[.39,4.79]];
      let lower;
      for(const [r,z] of profile){
        const upper=Array.from({length:12},(_,i)=>p(cos(i*pi/6)*r,sin(i*pi/6)*r,z));
        if(lower)connect(lower,upper,z>4?0xc3c0b6:z>1.4?0xe1ddd1:0x94918a);
        lower=upper
      }
      L.can(0,0,.39*s,4.783*s,.083*s,metal,7,12);
      for(let z of [1.48,3.689,4.056]){
        const r=z<4?2.467:2.338;
        for(let j=0;j<12;j++){
          const t=j*pi/6;
          span(p(r*cos(t),r*sin(t),z),p(r*cos(t+pi/6),r*sin(t+pi/6),z),.037*s,z<4?0x948d81:0xc7b078,7,5)
        }
      }
      for(let j=0;j<12;j++){
        const t=j*pi/6,u=t+.218, q=(r,z)=>p(r*cos(t),r*sin(t),z);
        span(q(2.466,1.332),q(2.466,3.791),.028*s,nickel,7,5);
        span(q(2.29,4.11),q(.399,4.795),.029*s,metal,7,4);
        if(j%2===0){
          const foot=q(2.228,-.557),head=q(2.228,1.125);
          span(foot,head,.068*s,graphite);
          span(q(2.228,.066),p(2.228*cos(t+.96),2.228*sin(t+.96),1.165),.038*s,metal);
          solid(q(2.225,-.281),q(2.225,.091),.24*s,stain,7,8)
        }
        if(j%3===0){
          place(...p(2.422*cos(u),2.422*sin(u),0).slice(0,2),a+u-pi/2,Z).box(0,0,.51*s,.06*s,2.966*s,.337*s,0x3e4d5c,13)
        }
      }
      L.box(0,2.359*s,.896*s,.246*s,1.324*s,1.829*s,stain,7);
      L.box(0,2.49*s,.767*s,.132*s,1.40*s,1.82*s,0xb69866,7);
      L.box(0,2.601*s,.436*s,.087*s,2.352*s,.383*s,0x364d5b,13);
      L.box(0,2.548*s,.734*s,.134*s,3.235*s,.093*s,amber,11);
      for(const k of [-1,1]){
        L.box(k*.718*s,2.29*s,.335*s,.121*s,2.415*s,.584*s,0x525765,7);
        L.box(k*.718*s,2.365*s,.277*s,.034*s,2.518*s,.163*s,0x417699,18)
      }
      for(let k=0;k<12;k++)L.box(0,(2.656+k*.225)*s,1.112*s,.242*s,(1.26-k*.132)*s,.093*s,0xcfa465,7);
      for(let k of [-1,1]){
        span(p(.56*k,2.71,1.902),p(.56*k,5.096,.416),.033*s,0xebc574,7);
        for(let j=0;j<3;j++){
          const v=2.71+j*1.18;
          span(p(.56*k,v,1.265-j*.673),p(.56*k,v,1.902-j*.706),.036*s,metal)
        }
      }
      if(relay){
        for(let k of [-1,1]){
          span(p(.42*k,.21,4.29),p(1.25*k,.26,6.34),.087*s,graphite);
          const dish=p(1.25*k,.26,6.32);
          solid(dish,p(1.71*k,.52,6.61),.156*s,chalk,7,25,.922*s);
          span(dish,p(2.351*k,.891,7.012),.028*s,nickel);
        }
        span(p(0,0,4.69),p(0,0,9.74),.028*s,nickel)
      }
      return L
    }
    habitat(-3.7,-63,.365,.97);habitat(-9.05,-62,.285,.69);
    habitat(11.81,-67.4,-.347,.761,true);
    habitat(9.084,-45.67,.03,.623);
    habitat(25.62,-55.14,-.163,.829);
    for(const [x,y,X,Y,r,z] of [[-3.52,-63,-9.03,-62,.67,-2.711],[-3.63,-63,.326,-62,.539,-2.63],[9.044,-45.67,12.377,-45.4,.44,-3.212]]){
      solid([x,y,z],[X,Y,z],r,nickel,7,16);
      for(let i=0;i<10;i++)solid(lerp([x,y,z],[X,Y,z],i*.1),lerp([x,y,z],[X,Y,z],i*.1+.016),r*1.041,metal,7,16)
    }
    rover(3.15,-40.07,-.44,ground(3.15,-40.07)+.051,3.67);
    rover(22.04,-41.45,-.24,ground(22.04,-41.45)+.031,3.91);
    // Steel grid shell. Alternating latitude rings offset successive joints
    // by half a sector so every facet is supported on three edges.
    const point=(i,j)=>{
      const t=tau*(i+(j%2)*.5)/56,a=(j/14)*(pi/2);
      return [8.21+54.71*cos(t)*cos(a),-44.1+43.01*sin(t)*cos(a),-5.24+27.94*sin(a)]
    };
    for(let j=0;j<14;j++)for(let i=0;i<56;i++){
      const o=point(i,j);
      for(const q of [point(i+1,j),point(i,j+1),point(i+(j%2?1:-1),j+1)]){
        const near=p=>p[0]<9.5&&p[0]>-6.1&&p[1]>-7.57+p[0]*.51;
        if(near(o)||near(q))continue;
        span(o,q,j%5===0?.084:.052,j%3?0x908d85:0xbdb4a8,7,4)
      }
    }
    landscape(0,-35,107,-6,18.4);
    box(0,-35,195,195,-6.221,.193,0x968d7f,6);
    box(0,-6.4,120,3.23,-5.841,.649,0x968d7f,6);
    can(36,-76,8.7,-2.411,2.44,0x8c8b8b,7,40);can(36,-76,9.21,.042,.521,0xbfbebc,7,40);
    hoop(36,-76,8.718,.071,-1.782,1.711,0x586675,13);
    for(let j=0;j<32;j++)can(36+8.827*sin(j*tau/32),-76+8.827*cos(j*tau/32),.068,-2.498,2.594,chalk,7,5);
    api.dome(36,-76,9.33,9.33,2.18,chalk,0,.583,36,6)
  })
}

function mission(api) {
  const {quad,withFinish:finish,rnd,lampPool}=api;
  const {box,span,hoop,ringWall,tiles,place,sign,chair,maple}=shop(api,24);
  const panel=0x0c2048, silver=0xadaeb7, led=0xffedd8;
  const banks=[
    [[271,652],[343,659],[324,734],[259,724]],
    [[350,660],[428,666],[412,742],[333,736]],
    [[435,667],[548,673],[528,772],[418,755]],
    [[588,678],[679,681],[677,771],[585,773]],
    [[963,681],[1061,679],[1061,769],[962,770]],
    [[1091,679],[1183,664],[1198,753],[1105,766]],
    [[1196,665],[1253,658],[1266,743],[1208,754]]
  ];
  finish(9,()=>{
    tiles(0,-5.41,24,20.87,1.46,1.46,[0x77757a,0x7b787e,0x79787d,0x75767b]);
    // A curved fascia and the video wall have independent radii. Each
    // instrument display is mounted in its own bevelled housing.
    const curve=(x,z,inset=0)=>[x,-13.369+.025*(x-1.962)**2+inset,z];
    const band=(u,v,z,h,c,s=0,n=4,m=9)=>{
      for(let j=0;j<n;j++){
        const x=u+(v-u)*j/n,X=x+(v-u)/n;
        finish(m,()=>quad(curve(x,z,s),curve(X,z,s),curve(X,z+h,s),curve(x,z+h,s),c))
      }
    };
    const graphic=(u,v,z,h,uv,s=.031,n=4)=>{
      for(let j=0;j<n;j++){
        const t=j/n,t2=(j+1)/n,x=u+(v-u)*t,X=u+(v-u)*t2;
        const l=lerp(uv[0],uv[1],t),r=lerp(uv[0],uv[1],t2),b=lerp(uv[3],uv[2],t2),a=lerp(uv[3],uv[2],t);
        sign([curve(x,z+h,s),curve(X,z+h,s),curve(X,z,s),curve(x,z,s)],[l,r,b,a])
      }
    };
    band(-10.12,9.18,0,5.009,panel,0,40);
    band(-10.12,9.18,.06,.071,0xa1bde9,.059,40,18);
    band(-10.12,9.18,4.977,.28,silver,.088,40,7);
    // The left corner carries the proposal's illuminated wall graphic.
    graphic(-8.967,-5.554,.948,4.031,[[5,214],[407,253],[403,550],[4,562]],.092,14);
    const screens=[
      [-5.486,-1.793,[[416,405],[701,416],[701,544],[416,546]]],
      [-1.768,1.12,[[713,418],[915,418],[915,547],[713,544]]],
      [1.145,4.203,[[928,418],[1141,420],[1141,545],[928,545]]],
      [4.228,7.008,[[1152,418],[1376,418],[1376,545],[1152,546]]],
      [7.033,9.006,[[1384,417],[1564,409],[1564,547],[1384,543]]]
    ];
    for(const [x,X,crop] of screens){
      band(x-.036,X+.035,1.023,2.008,ink,.112);
      graphic(x+.027,X-.031,1.083,1.887,crop,.139);
      for(let z of [1.026,3.012])band(x-.02,X+.02,z,.019,0x2472bf,.162,4,18)
    }
    graphic(-5.421,9.136,3.076,1.861,[[440,282],[1588,283],[1588,396],[440,398]],.055,36);
    band(-10.11,9.051,.51,.277,0x14233d,.036,32);
    // Partial-height curtain wall and high level ribbon of glazing.
    for(let k of [-1,1]){
      box(10.939*k,-3.807,.32,17.76,0,10.15,0x465261);
      box(10.741*k,-3.807,.19,17.72,.012,.26,0x9596a0,7);
      for(let i=0;i<10;i++){
        const y=-11.44+i*1.689;
        box(10.683*k,y,.142,1.531,.277,3.983,i%2===0?0x263858:0x304361);
        box(10.602*k,y,.023,.047,.41,3.671,0x98bde8,18)
      }
    }
    box(0,4.771,22,.23,0,10.15,0x2d4058);
    for(let k of [-1,1]){
      box(k*3.48,4.628,2.37,.179,0,2.773,nickel,7);
      for(let j of [-1,1]){
        box(k*3.48+j*.568,4.516,1.068,.071,.112,2.48,graphite,7);
        box(k*3.48+j*.568,4.46,.799,.036,.913,1.444,0x294462,13);
        box(k*3.48+j*.119,4.41,.026,.039,.94,.478,nickel,7)
      }
      place(k*3.48,4.519,pi).label('EXIT',0,0,2.997,.409,.145,0xc8ecce)
    }
    place(0,4.59,pi).label('MISSION OPERATIONS',0,0,2.34,3.6,.235);
    box(0,4.551,4.231,.126,.202,3.229,0x14274a);
    box(0,4.436,4.227,.063,.219,.022,0x699ee6,18);
    box(0,4.436,4.227,.063,3.403,.022,0x699ee6,18);
    const entry=place(0,4.456,pi);
    entry.display(0,0,.748,2.844,1.163,banks[3]);
    for(let k of [-1,1]){
      box(7.558*k,4.59,5.531,.059,.13,3.813,0x213150);
      box(7.558*k,4.522,5.531,.049,3.956,.079,0x8cbef3,18);
      for(let j=0;j<5;j++)box(k*(5.029+j*1.267),4.539,.022,.075,.201,3.684,graphite);
      place(7.543*k,4.425,pi).display(0,0,1.152,2.447,1.332,banks[k===1?5:2]);
    }
    const gx=1.084, gy=-7.31;
    ringWall(gx,gy,10.174,6.73,5.128,4.598,pi,tau,40,17,0x89bee3,.067);
    for(const k of [-1,1]){
      const x=gx+k*10.174;
      box(x,gy,.084,.084,5.128,4.602,graphite,7);
      const start=k===1?10.681:-10.681;
      box((start+x)/2,gy,Math.abs(start-x),.136,5.104,4.821,0x465261)
    }
    for(let z of [5.157,6.297,7.532,8.46,9.69])for(let i=0;i<40;i++){
      const p=j=>[gx+10.174*cos(pi+j*pi/40),gy+6.73*sin(pi+j*pi/40),z];
      span(p(i),p(i+1),.031,graphite,7,5)
    }
    // The landscape sits on a terrace outside the clerestory. Leave a
    // gap between the two academic buildings for a direct view of the sky.
    box(0,-30.48,57,30.61,5.71,.23,0x98b968,2);
    box(0,-22.742,52,1.537,5.937,.022,0xd4d5cc);
    for(const k of [-1,1]){
      const hall=place(15.93*k,-27.828,-k*.261);
      hall.box(0,0,19.62,2.97,5.843,7.246,0xe1e8f1);
      for(let j=0;j<3;j++){
        hall.box(0,1.574,19.683,.268,5.93+j*2.339,.236,0xfcfaf0,7);
        hall.box(0,1.533,19.551,.09,6.226+j*2.339,1.833,0x387aab,13);
        for(let i=-8;i<=8;i++){
          hall.box(i*1.191,1.622,.075,.096,6.224+j*2.339,1.841,0xced5d9,7);
          if(i%4===0)hall.box(i*1.191+.57,1.611,1.019,.042,6.296+j*2.339,1.674,0x75aeda,13)
        }
      }
    }
    for(let i=-8;i<=8;i++){
      const depth=-19.367-2.36*rnd(),X=2.681*i+.33*rnd();
      maple(X,depth,5.951,4.083+1.798*rnd(),[0x547436,0x9bba49,0xb9d559,0xc0d96a,0xe4ec6b,0x729451]);
    }
    for(let i=-3;i<=3;i++)maple(3.44*i,-29.96,5.91,5.93,[0x7a9942,0xc3da73,0x779342]);
    box(10.208,-11.433,.982,3.08,0,10.15,0x46576b,7);
    for(let i=0;i<3;i++)box(9.809+i*.32,-9.886,.048,.061,.438,6.93,0x9cb8d9,18);
    box(-9.99,-12,1.81,1.912,0,10.15,graphite,7);
    // The off-axis oculus is suspended on rods. Across its inner bevel is
    // a scatter of individually modelled blue and white points of light.
    box(0,-5.739,22.41,21.62,9.933,.279,ink);
    for(let j=0;j<74;j++)box(-10.642+j*.288,-4.644,.077,19.652,9.576,.363,0x233043,7);
    const ringX=.976,ringY=-8.888;
    hoop(ringX,ringY,4.814,.028,6.505,.025,0x93b3f8,18);
    hoop(ringX,ringY,4.339,.027,6.502,.032,0x6e86bd,18);
    for(const [r,w,z,h,c,m] of [
      [4.624,.747,6.516,.29,0x55596b,7],[4.566,.145,6.489,.032,ice,10],
      [4.261,.084,6.448,.623,0x10254d,9],[5.036,.039,6.599,.19,nickel,7],
      [6.428,.389,6.854,.351,0xa9acb4,7],[6.415,.097,6.835,.023,led,10]
    ])hoop(ringX,ringY,r,w,z,h,c,m);
    for(let i=0;i<16;i++){
      const t=i*pi/8,p=(r,z)=>[ringX+r*cos(t),ringY+r*sin(t),z];
      span(p(4.873,6.679),p(6.523,7.115),.036,graphite,7,6);
      span(p(6.401,7.148),p(6.401,9.746),.034,nickel,7,6)
    }
    for(let i=0;i<1030;i++){
      const t=tau*rnd(),r=4.212,z=6.544+rnd()*.452,a=.005+.009*rnd();
      const P=(q,h)=>[ringX+r*cos(q),ringY+r*sin(q),h];
      finish(i%4===0?10:18,()=>quad(P(t-a/r,z-a),P(t+a/r,z-a),P(t+a/r,z+a),P(t-a/r,z+a),0x4dbdff))
    }
    function consoleBay(x,y,a,w,seat,variant,large=false,z=0) {
      const B=place(x,y,a,z);
      const {box,rod,display,P,contact}=B;
      // Cantilevered worktops with reflected light across the toe kick.
      box(0,0,w,.839,.708,.076,silver,7);
      box(0,-.311,w-.032,.149,.061,.664,0x6c707a,7);
      box(0,-.269,w-.061,.165,.064,.033,led,11);
      box(0,.414,w,.022,.672,.027,led,11);
      for(let k of [-1,1]){
        box(k*(w*.5-.083),-.005,.141,.752,.057,.659,0x606571,7);
        box(k*(w*.5-.09),-.003,.171,.791,.006,.061,graphite,7)
      }
      const count=large?4:3,width=w*.996/count;
      for(let i=0;i<count;i++){
        const t=(i+.5)/count-.5,X=t*w*.988,angle=t*-.31;
        const [mx,my]=P(X,-.18+t*t*.48,0),M=place(mx,my,a+angle,z);
        M.box(0,0,.164,.156,.786,.019,graphite);
        M.box(0,-.071,.044,.039,.801,.206,graphite);
        const id=large&&variant===0?[3,5,6,4][i]:(i+variant*3)%banks.length;
        M.display(0,-.014,.844,width-.041,large?.284:.237,banks[id],.027,24,.011);
        M.rod([0,.009,.875],[.07,-.12,.792],.007,ink,9,4)
      }
      if(large){
        box(0,.37,w-.027,.059,.696,.013,0x635a54,7);
        for(let k of [-1,1]){
          box(.461*k,.235,.061,.128,.789,.014,0x494d57);
          box(.461*k,.226,.048,.094,.804,.005,0x18346e,18);
          box(.461*k,.266,.019,.014,.81,.003,0xa2c5ff,18)
        }
      }
      box(0,.194,.431,.141,.785,.024,0xdedee0);
      box(-.02,.188,.361,.119,.81,.004,0x7a8189);
      if(large)for(let i=0;i<10;i++)for(let j=0;j<3;j++)box(-.178+i*.035,.148+j*.035,.03,.03,.815,.004,0xc1c7ce);
      B.can(.329,.209,.034,.785,.027,graphite,9,10,.053);
      if(!large){
        box(-.41,.229,.078,.143,.786,.013,ink);
        box(-.41,.229,.066,.123,.8,.004,0x304857,18)
      }
      contact(0,-.07,w*.71,.627,.45);
      if(seat){
        const [X,Y]=P(0,.79,0);
        chair(X,Y,a,z,large||variant%3===1)
      }
    }
    // Paired curved runs face into a shared mission table. Wide circulation
    // lanes separate the foreground, middle bank and front consoles.
    for(let i=-1;i<=1;i++)consoleBay(-.054+i*1.259,-2.739-i*i*.291,-i*.445,1.358,true,i===0?0:i===1?1:2,true);
    const center=place(-.054,-2.739);
    for(const k of [-1,1]){
      const side=place(-.054+k*1.259,-3.03,-k*.445);
      const joint=(v,z)=>[center.P(k*.665,v,z),side.P(-k*.665,v,z)];
      finish(7,()=>quad(...joint(.42,.782),...joint(.056,.782).reverse(),silver));
      for(const [a,b,c,m] of [[.672,.699,led,11],[.699,.782,silver,7]]){
        finish(m,()=>quad(...joint(.42,a),...joint(.42,b).reverse(),c))
      }
    }
    for(let i=-2;i<=2;i++){
      consoleBay(.083+1.534*i,-5.723-i*i*.145,-i*.188,1.589,true,(i+6)%5)
    }
    for(let i=-4;i<=4;i++){
      const y=-8.68-.075*i*i;
      consoleBay(.12+1.563*i,y,-.103*i,1.601,true,(i+7)%5)
    }
    for(let i=-4;i<=4;i++)consoleBay(.102+1.592*i,-11.578+.025*i*i,-i*.031,1.611,true,(i+9)%5);
    for(let k of [-1,1])for(let i=0;i<4;i++)consoleBay((4.923+1.043*i)*k,-4.722+i*1.451,-k*.957,1.802,true,(i+6+k)%5);
    for(let k of [-1,1])for(let j=0;j<3;j++){
      const y=-2.672+2.197*j;
      place(k*10.568,y,k===1?pi/2:-pi/2).display(0,0,1.26,1.859,1.049,banks[(j+2)%7]);
      box(k*9.954,y,1.282,2.131,.791,.068,nickel,7);
      box(k*10.055,y,.817,1.822,.015,.773,0x515564,7)
    }
    for(let i=0;i<12;i++)lampPool(-6+i*.989,-10.192,.59,.24)
  })
}

export const rooms = [
  {
    site:'pittsburgh',photo:22,title:'Robotics production floor',
    eye:[0,0,1.7],target:[0,-16.8,1.7],fov:69.86,shift:0,fill:1,
    floor:0,ceiling:5.7,bounds:[-8.62,-25.2,12.31,7.7],build:workshop
  },
  {
    site:'pittsburgh',photo:23,title:'Rover testing arena',
    eye:[0,0,1.805],target:[0,-15,1.805],fov:65.1,shift:-.121,fill:1,
    floor:0,ceiling:4.06,bounds:[-7.87,-7.26,7.49,5.04],build:provingGround
  },
  {
    site:'pittsburgh',photo:24,title:'Mission operations room',
    eye:[0,0,1.508],target:[0,-11.7,1.508],fov:82,shift:.091,fill:1,
    floor:0,ceiling:5.21,bounds:[-10.44,-12.21,10.39,4.21],build:mission
  }
];
