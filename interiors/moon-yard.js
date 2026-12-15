// Flagstaff • the Moon Yard. The camera looks diagonally across a high bay
// from the observation deck. Scale is estimated from the observation rail in
// the Northern Arizona University rendering. The reverse view is illustrative.
const pi=Math.PI, tau=2*pi, {sin,cos,hypot,abs,max,min,exp,sqrt}=Math;
const white=0xe1ddd7, pearl=0xcac6c0, shadow=0x3d3d44, dark=0x1b1d25;
const nickel=0x888790, steel=0x61616b, aluminium=0xa9a8ac, gold=0xb68a42;
const midnight=0x111626, blue=0x1d4b96, red=0xba2937, ice=0xe7f3ff;
const back=-34.35, east=38.24, west=-10, front=8.4, deck=2.08, edge=-2.55;
const art='plates/az/az16.webp';

export const rooms=[{
  site:'flagstaff', photo:1, title:'Moon Yard',
  eye:[0,0,4.95], target:[16,-16,2.29764], fov:64.89327, shift:0, fill:1,
  floor:0, ceiling:10.7, bounds:[west+.48,back+.48,east-.48,front-.48],
  build(api) {
    const {tri,quad,slab,rect,connect,disk,withFinish,rnd,marks,azBeam,signage,screenPanel}=api;
    const on=(finish,draw)=>withFinish(finish,draw);
    const rod=(p,q,r,c,n=5,m=9)=>on(m,()=>azBeam(p,q,r,c,n));
    const rail=(p,q,r,c,n=5)=>rod(p,q,r,c,n,7);
    const sign=(str,p,w,h,a=0,c=white)=>signage(str,...p,w,h,a,c);
    const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i));
    const fan=(center,points,c)=>points.forEach((p,i)=>tri(center,p,points[(i+1)%points.length],c));
    const shade=(x,y,w,d,a=0,power=.78)=>marks.push([x,y,w,d,power,a]);
    // Local frames for capsules and vehicles. The undersides of
    // suspended equipment must be visible from ground level.
    function frame(x=0,y=0,z=0,a=0,s=1,mirror=1) {
      const ca=cos(a)*s,sa=sin(a)*s;
      const p=(u,v,h)=>[x+u*ca-v*sa*mirror,y+u*sa+v*ca*mirror,z+h*s];
      function box(u,v,h,w,l,d,c,m=9) {
        const [X,Y,Z]=p(u,v,h);
        on(m,()=>{
          slab(X,Y,s*w,s*l,Z,s*d,c,a);
          if (d>0 && Z>.01) quad(...rect(X,Y,s*w,s*l,a,Z),c,.93);
        });
      }
      const beam=(b,e,r,c,n=5,m=7)=>rod(p(...b),p(...e),s*r,c,n,m);
      const face=(points,c,m=9)=>on(m,()=>quad(...points.map(q=>p(...q)),c));
      const pin=(u,v,h,r,d,c,n=10,m=7)=>on(m,()=>{
        const [X,Y,Z]=p(u,v,h);
        disk(X,Y,s*r,s*r,Z,d*s,c,0,c,n);
      });
      return {p,box,beam,face,pin};
    }
    const {box}=frame();
    function stairs(start,a,width,total,run,count) {
      const {box,beam,p}=frame(...start,a);
      const rise=total/count, depth=run/count;
      for(let i=0;i<count;i++) {
        const y=(i+.5)*depth, z=rise*(count-i);
        box(0,y,z-.076,width,depth+.025,.076,steel,7);
        box(0,y+.5*depth,z-.053,width-.012,.039,.058,aluminium);
      }
      for(const side of [-1,1]){
        const x=side*(width*.5-.03);
        beam([x,0,total-.14],[x,run,.02],.093,shadow,4);
        for(const t of [0,.5,1]) beam([x,t*run,total*(1-t)],[x,t*run,total*(1-t)+1.04],.032,steel);
        for(const dh of [.49,1.04]) beam([x,0,total+dh],[x,run,dh],.032,dh>.6?aluminium:steel);
      }
      const [x,y]=p(0,run*.42,0);
      shade(x,y,width*.93,run*.84,a);
    }

    // Circular NASA plaque with stars, orbital ellipse and a raised red vector.
    // The long, oblique capsule face carries a slightly wider badge.
    function badge(center,a,r,stretch=1) {
      const [x,y,z]=center, cs=cos(a),sn=sin(a);
      const at=(u,v,l=0)=>[x+r*(cs*u*stretch-sn*l),y+r*(sn*u*stretch+cs*l),z+r*v];
      fan(center,ring(40,t=>at(cos(t),sin(t))),blue);
      for(let j=1;j<=24;j++){
        const t=j*2.4,d=.42+.46*abs(sin(j*12.87)),u=d*cos(t),v=d*sin(t),k=.008+.012*(j%4)/3;
        tri(at(u-k,v,.014),at(u+k,v,.014),at(u,v+k*2.3,.014),ice);
      }
      const orbit=t=>at(.42*cos(t)+.46*sin(t),-.75*cos(t)+.21*sin(t),.016);
      for(let i=0;i<36;i++) rod(orbit(i*tau/36),orbit((i+1)*tau/36),r*.012,ice,3,9);
      const stripe=[[-1.13,-.32],[-.27,-.04],[.73,.38],[1.19,.8],[.88,.38],[-.67,-.91],[.17,-.04]];
      for(let i=0;i<stripe.length-1;i++) {
        const [u,v]=stripe[i], [U,V]=stripe[i+1];
        const w=.014+.056*sin((i+.5)*pi/6);
        quad(at(u,v-w,.034),at(U,V-w,.034),at(U,V+w,.034),at(u,v+w,.034),red);
      }
      sign('NASA',at(0,.015,.073),1.67*r*stretch,.41*r,a,0xf8f9ff);
    }

    function wallFlag() {
      const x=east-.27,y=-14.72,z=8.36,w=2.99,h=2.98;
      const p=(u,v,l=0)=>[x-l-.041*sin(u*19+v*.5)-.012*cos(u*53-v),y+w*u,z-v*h+.055*u];
      for(let j=0;j<13;j++) for(let i=0;i<30;i++){
        const b=i/30,e=(i+1)/30,r=j/13,t=(j+1)/13;
        const c=j<7&&i<12?0x202a4c:(j%2?0xf2eee8:0xb4273d);
        quad(p(b,r),p(e,r),p(e,t),p(b,t),c,.84+.18*sin(i*.59));
      }
      for(let j=0;j<9;j++) for(let i=0;i<6-(j%2);i++) {
        const u=.034+i*.0663+(j%2)*.03315,v=(j+1)*.0533;
        const pts=ring(10,(t,k)=>p(u+sin(t)*(k%2?.0069:.0154),v+cos(t)*(k%2?.007:.016),.018));
        fan(p(u,v,.018),pts,0xf8f5ed);
      }
      rail(p(-.019,-.011),p(1.02,-.011),.033,nickel);
      for(const t of [0,1]) rail(p(t,0),p(t,1.015),.021,shadow);
    }

    function hall(){
      box((west+east)*.5,(back+front)*.5,12.21,east-west+.4,front-back+.4,.29,0x181b23);
      box((west+east)*.5,(back+front)*.5,-.67,east-west+.4,front-back+.4,.16,0x4f5057);
      // Four continuous insulated walls with a low impact barrier, panel
      // joints, column casings and separate display panels on the inside.
      function wall(x,y,a,len,main) {
        const W=frame(x,y,0,a);
        W.box(len*.5,-.086,-.59,len,.172,12.91,0x151927);
        W.box(len*.5,.066,-.57,len,.132,1.55,0x424550);
        W.box(len*.5,.124,.977,len,.14,.061,0x202531);
        W.box(len*.5,.139,.147,len,.061,.126,0x272a36);
        const bays=Math.ceil(len/3.9);
        for(let j=0;j<=bays;j++){
          const u=len*j/bays;
          W.box(u,.048,.97,.061,.091,8.88,0x111521);
          W.box(u,.118,0,.12,.13,1.05,0x1e2330);
          if(j%3===0 || j===bays){
            W.box(u,.085,.02,.137,.149,9.87,0x232735,7);
            W.box(u,.169,.24,.067,.064,9.42,0x141827);
            W.box(u,.239,9.16,.38,.42,.67,0x292d38);
          }
        }
        for(const h of [4.78,7.55,9.74,10.04])
          W.box(len/2,.03,h,len,h>9?.51:.045,h>9?.177:.021,h>9?0x333641:0x262936);
        for(let j=0;j<210;j++) {
          const u=.22+(len-.44)*rnd(),z=5.05+rnd()*4.43,r=.007+rnd()**4*.035;
          tri(W.p(u-r,.055,z),W.p(u+r,.055,z),W.p(u,.055,z+1.85*r),j%7?0x484d64:0x9396aa);
        }
        if(!main) {
          for (let i=0;i<4;i++) {
            const u=a===pi?[5.95,18.07,23.57,35.73][i]:len*(i+.5)/4;
            W.box(u,.067,2.26,5.16,.09,2.56,0x262d3c);
            W.box(u,.117,2.34,4.98,.04,2.4,0x161d2b);
            for(let j=0;j<12;j++){
              const t=j*2.4,k=.82*sqrt(j/12);
              W.box(u+cos(t)*k*2,.146,3.48+sin(t)*k,.075,.044,.067,0xcee5f0,18);
            }
            sign(['HABITAT','MOBILITY','GEOLOGY','ROVERS'][i],W.p(u,.162,3.64),3.13,.38,a);
            W.box(u,.146,2.84,3.41,.052,.038,0x7c9cbb,18);
            const orbit=t=>[u+1.991*cos(t),.201,3.524+.61*sin(t)+.343*cos(t)];
            for(let k=0;k<24;k++)W.beam(orbit(k*tau/24),orbit((k+1)*tau/24),.009,0x6085a9,4);
            const pt=orbit(pi+i*.427);
            W.box(pt[0],pt[1],pt[2]-.04,.082,.047,.08,0xc2dfea,18);
            W.box(u,.332,4.9,4.18,.596,.088,0x323947,7);
            W.box(u,.472,4.878,3.93,.093,.025,0xe2f0ff,10);
          }
        }
      }
      wall(west,back,0,east-west,true);
      wall(east,back,pi/2,front-back,true);
      wall(east,front,pi,east-west,false);
      wall(west,front,-pi/2,front-back,false);

      // Only the printed lunar murals are sampled from the original. Their
      // support wall, framing, signage, stars, flag and rock piles are separate.
      function mural(E,a,b,low,high,uv) {
        const at=(u,z)=>E?[east-.039,u,z]:[u,back+.039,z];
        screenPanel(art,[at(a,high),at(b,high),at(b,low),at(a,low)],
          uv.map(([x,y])=>[x/1920,y/1106]));
      }
      const band=[[12,356],[494,356],[494,475],[12,529]];
      mural(false,-9.86,7.56,1.04,5.41,[band[1],band[0],band[3],band[2]]);
      mural(false,7.56,19.36,1.04,5.41,band);
      mural(false,19.36,28.27,1.04,6.53,[[494,316],[808,316],[808,416],[494,437]]);
      mural(false,28.27,38.22,1.04,6.53,[[808,316],[494,316],[494,437],[808,416]]);
      mural(true,-34.32,-15.02,5.21,9.12,[[1046,239],[1624,230],[1624,357],[1046,358]]);
      for(let j=0;j<5;j++){
        const a=back+.18+j*8.5,b=min(front,a+8.51);
        const l=[1507,364],r=[1851,365],bottomL=[1507,444],bottomR=[1851,457];
        mural(true,a,b,1.03,5.22,j%2?[r,l,bottomL,bottomR]:[l,r,bottomR,bottomL]);
      }
      badge([12.18,back+.28,8.07],0,1.11,1.14);
      const p=(u,z)=>[15.16+u,back+.32,z+7.98];
      for(const side of [-1,1]){
        const A=p(0,1.03),B=p(.862*side,-.94),C=p(0,-.35);
        rod(A,B,.034,0xd5dbed,6,9);rod(B,C,.033,0xb3b9c9,6,9);
        tri(p(0,.76),p(side*.4,-.59),p(0,-.35),side===1?0xbac3d4:0xe4ebef);
        tri(p(side*.48,-.76),p(side*.47,-.99),p(side*.36,-.90),ice);
      }
      sign('M O O N  Y A R D',[13.45,back+.3,6.19],5.37,.535,0,0xdde2f0);
      wallFlag();

      // Latticed roof girders, perpendicular purlins and suspended LED trays.
      const span=east-west,mid=(east+west)*.5;
      for(let j=0;j<=8;j++) {
        const y=back+.24+(front-back-.48)*j/8;
        for (const [z,w] of [[9.95,.22],[11.59,.28]]) {
          box(mid,y,z,span,w,.16,0x30333d,7);
          box(mid,y,z+.167,span,w+.12,.049,0x454954);
        }
        for (let i=0;i<24;i++) {
          const x=west+span*i/24, X=x+span/24;
          rail([x,y,10.1],[X,y,11.61],.065,0x303541,4);
          if (i%2) rail([x,y,11.61],[X,y,10.1],.057,0x242832,4);
          rail([x,y,10.1],[x,y,11.61],.056,0x373c48,4);
        }
        for(const off of [.29,.51]) rail([west,y+off,10.29],[east,y+off,10.29],.052,0x555866,6);
        for(let i=0;i<8;i++) {
          const x=west+2.94+span/8*i;
          if ((i+j)%4===2) continue;
          box(x,y,9.63,1.15,.54,.18,0x353945);
          box(x,y,9.6,.97,.355,.034,ice,10);
          for(const side of [-1,1])rail([x+side*.36,y,9.8],[x+side*.36,y,10.03],.017,steel);
        }
      }
      for(let i=0;i<24;i++){
        const x=west+1+span*i/24;
        box(x,(front+back)/2,11.92,.12,front-back+.048,.28,0x272b36,7);
        if(i%2===0) {
          box(x,(front+back)/2,10.45,.19,front-back,.1,0x444953,7);
          rail([x+.3,back,10.62],[x+.3,front,10.62],.072,0x272a36);
        }
      }
      // Lightweight lighting access scaffold attached to the lunar panorama.
      for (let i=0;i<4;i++){
        const x=27.27+i*1.33;
        rail([x,back+.94,0],[x,back+.94,9.63],.049,steel);
        rail([x,back+.24,.04],[x,back+.24,9.6],.03,shadow);
        for(let j=0;j<5;j++){
          const z=1.89*j;
          if(i<3) rail([x,back+.94,z],[x+1.33,back+.94,z+1.88],.031,steel);
          if(i%2) rail([x,back+.94,z],[x,back+.24,z],.036,aluminium);
        }
      }
      for(let j=1;j<6;j++) rail([27.27,back+.94,1.88*j],[31.27,back+.94,1.88*j],.047,steel);
    }

    // Continuous, navigable regolith surface. Each bowl has a shallow basin
    // and a raised ejecta rim. Ignore the impact patches under equipment.
    const impacts=[[3.71,-12.86,1.33],[9.49,-9.81,.83],[16.26,-12.79,1.12],[9,-15.7,.76],[13.61,-6.38,1.12],[20,-10.2,1.63],
      [24.9,-13.4,.92],[1.1,-22.4,2.24],[.2,-7.18,1.4],[11.36,-26.18,2.13],
      [12.8,-24,.67],[27.3,-25.3,1.51],[29.1,-24.62,.59],[28.22,-4.41,1.01],
      [31.92,-19.25,1.86],[20.93,-28.55,1.23],[-5.2,-20,2.83],[8.18,-23.4,.58]];
    function relief(x,y) {
      let z=.015*sin(x*3.82+y)*cos(y*3.24-x)+.018*cos(x*2.3+y*1.52)+.023*sin(y*2.27);
      for(const [u,v,r] of impacts) {
        if(abs(x-u)>1.8*r || abs(y-v)>1.8*r)continue;
        const d=hypot(x-u,y-v)/r;
        z+=min(1.58,r)*(.171*exp(-((d-.97)**2)/.085)-.252*max(0,1-d*d));
      }
      return z;
    }
    function field() {
      const cols=136,rows=99;
      const palette=Array.from({length:33},(_,i)=>(130+2*i)*65536+(122+2*i)*256+(122+2*i));
      // Uneven ridges built up from angular slabs, with smaller scree at the foot.
      function boulder(x,y,z,rx,ry,h,n=6) {
        const a=rnd()*tau;
        const lower=ring(n,t=>[x+cos(t+a)*rx*(.86+.3*rnd()),y+sin(t+a)*ry*(.87+.28*rnd()),z-.16*h-.04]);
        const upper=ring(n,t=>[x+rx*(.14+cos(t+a)*(.51+.31*rnd())),y+ry*(.09+sin(t+a)*(.51+.3*rnd())),z+h*(.43+.48*rnd())]);
        const c=palette[Math.floor(3+rnd()*22)],peak=[x-.06*rx,y+.04*ry,z+h];
        for(let k=0;k<n;k++){
          const l=(k+1)%n;
          quad(lower[k],upper[k],upper[l],lower[l],c,.48+rnd()*.45);
          tri(upper[k],upper[l],peak,palette[Math.floor(6+rnd()*25)]);
        }
        if (rx>.13) shade(x,y,rx*1.35,ry*1.41,0,.91);
      }
      for (const [x,y,w,d,h] of [[13.4,-30.9,2.95,2.01,1.97],[35.94,-13.5,2.37,4.86,2.38],
        [34.8,-8.59,2.95,3.39,1.98],[5.29,-6.34,1.72,.931,.456],[7.24,-4.83,1.47,.984,.559],
        [-6,-15,2.95,2.5,2],[1,-29.7,3.52,2.46,2.29],[30.18,-31.9,3.34,1.92,1.89]]) {
        boulder(x,y,-.078,w,d,.661*h,10);
        // Overlapping broken strata keep the larger piles craggy at eye level.
        for(let j=0;j<12;j++){
          const t=2.39996*j,r=sqrt((j+.2)/12)*.777;
          const l=.248+rnd()*.212;
          const X=x+r*w*cos(t),Y=y+r*d*sin(t);
          boulder(X,Y,(.357-r*.48)*h,w*l,d*l,h*(.522-.24*r+rnd()*.343),6);
        }
        for(let k=0;k<58;k++){
          const t=2.39996*k,r=sqrt((k+1)/58)*1.2,l=max(.07,(1.47-r)*(.22+.57*rnd()));
          const X=x+w*r*cos(t),Y=y+d*r*sin(t);
          if(X>=east-.54||Y<=back+.54||Y>=edge-.5)continue;
          boulder(X,Y,h*max(0,1-r)*.67,l,l*(.67+.64*rnd()),min(.746*h,l*(.79+.832*rnd())),5);
        }
      }
      for(let i=0;i<591;i++){
        const x=west+.5+(east-west-1)*rnd(),y=back+.52+(edge-back-1)*rnd(),z=relief(x,y);
        const s=.035+rnd()**3*.141;
        const points=ring(4,t=>[x+s*cos(t),y+s*sin(t)*.79,z-.039]);
        fan([x+s*.28,y+s*.15,z+s*.69],points,palette[Math.floor(rnd()*14)]);
      }
      let last;
      // Strike a soft contact tone into the gravel itself. At ground level
      // this keeps the vehicles and rocks grounded on the rippled surface.
      const washes=marks.map(([x,y,w,d,p,a])=>({x,y,w,d,c:cos(a),s:sin(a),r:max(w,d),p}));
      const tones=Array.from({length:153},(_,i)=>0x404040+0x010101*i+0x060000);
      for(let j=0;j<=rows;j++){
        const row=[],y0=back+(edge-back+1)*j/rows;
        const near=washes.filter(m=>abs(m.y-y0)<1.2*m.r+.6);
        function gravel(a,b,c) {
          const u=(a[0]+b[0]+c[0])/3,v=(a[1]+b[1]+c[1])/3,h=(a[2]+b[2]+c[2])/3;
          let occlusion=0;
          for(const m of near) {
            const x=u-m.x,y=v-m.y;
            if(abs(x)>m.r*1.22||abs(y)>m.r*1.22)continue;
            const U=(x*m.c+y*m.s)/m.w,V=(y*m.c-x*m.s)/m.d;
            const f=max(0,1-(U*U+V*V)*.78);
            occlusion+=f*f*m.p;
          }
          const lum=90+9*sin(u*1.42+v*.39)+6*sin(v*1.53)+6*sin(u*4.07-v*.83)
            +6*sin(v*.83-u*.36)+h*52+13*rnd()-69*min(1.26,occlusion);
          tri(a,b,c,tones[min(152,max(0,Math.round(lum)))]);
        }
        for(let i=0;i<=cols;i++){
          const x=west+(east-west)*(i+(i===0||i===cols?0:(rnd()-.5)*.52))/cols;
          const y=back+(edge-back+1)*(j+(j===0||j===rows?0:(rnd()-.5)*.52))/rows;
          const z=relief(x,y);
          row.push([x,y,z]);
          if(i===0||j===0)continue;
          gravel(last[i-1],last[i],row[i]);gravel(row[i],row[i-1],last[i-1]);
        }
        last=row;
      }

    }

    function habitat() {
      const L=6.05,W=4.95, a=pi/2-.025;
      const {p,box,beam,pin}=frame(20.35,-15.33,0,a,1,-1);
      // Allow a standing visitor on the raised deck to pass through the lit seal.
      const hatch=-4.55, half=.775, header=3.34, left=hatch-half, right=hatch+half;
      const profile=[[0,1.1],[0,3.42],[.052,3.63],[.22,3.84],[.43,4.01],[.71,4.19],
        [1.07,4.34],[1.52,4.44],[2.04,4.503],[2.48,4.525],[2.94,4.5],
        [3.44,4.44],[3.88,4.34],[4.24,4.19],[4.52,4.01],[4.73,3.84],
        [4.90,3.63],[W,3.42],[W,1.51],[W-.086,1.25],[W-.24,1.10]];
      const skin=(u,d=0)=>profile.map(([v,z])=>p(u,v+(v-W/2)*d,z+(z-2.63)*d));
      function wrap(u,v,d,c,m=9) {
        const f=skin(u,d),g=skin(v,d);
        on(m,()=>{
          for(let j=1;j<profile.length-1;j++) quad(f[j],g[j],g[j+1],f[j+1],c);
        });
      }
      // Double-walled rounded pressure shell with an open walk-through portal.
      wrap(-L,0,0,white);
      for (const [l,r] of [[-L,left],[right,0]]) {
        box((l+r)/2,.042,1.07,r-l,.084,2.36,white);
        for(const h of [1.91,3.39]) box((l+r)/2,-.008,h,r-l,.018,.017,0xa6a4a5);
      }
      box(hatch,.036,header+.035,right-left,.092,3.42-header-.035,white);
      box(-L/2,W/2,.938,L+.026,W+.024,.175,0xadaba6,7);
      box(-L/2,W/2,1.103,L-.08,W-.1,.034,0x77747a);
      for(const u of [-L+.094,-5.66,-3.37,-2.99,-.59,-.12]) {
        wrap(u-.046,u+.046,.009,aluminium,7);
        wrap(u-.018,u+.018,.014,0xf1ece5,7);
        if(u<left||u>right) {
          box(u,-.031,1.145,.066,.062,2.303,aluminium,7);
          for(let j=0;j<6;j++) box(u,-.067,1.32+j*.381,.056,.019,.054,steel,7);
        }
      }
      for(const v of [.543,1.48,3.57,4.36]) {
        const h=v<1||v>4?4.04:4.431;
        box(-L/2,v,h,L-.2,.055,.041,0x9e9a99,7);
      }
      for(const u of [0,-L]) {
        const s=u===0?1:-1;
        const outer=skin(u),cover=skin(u+.084*s,-.034);
        on(7,()=>connect(outer,cover,pearl));
        fan(p(u+.084*s,W*.5,2.72),cover,0xddd9d3);
        for(const z of [1.73,3.33]) box(u+.091*s,W*.5,z,.012,W-.2,.025,nickel);
        box(u+.095*s,2.24,1.13,.032,1.16,2.17,0xb2afad);
        box(u+.112*s,2.24,1.205,.031,1.01,2.04,0xcdc9c5);
        box(u+.145*s,2.24,1.54,.041,.41,1.06,shadow,7);
        box(u+.171*s,2.24,1.61,.021,.32,.91,0x735338,13);
        box(u+.19*s,2.24,1.67,.012,.24,.56,0xffd77d,18);
        box(u+.129*s,3.47,1.82,.15,.94,1.23,steel,7);
        box(u+.21*s,3.47,1.9,.035,.795,1.068,0x413b38);
        box(u+.234*s,3.47,1.94,.025,.674,.966,0xffd48e,18);
        box(u+.253*s,3.51,1.93,.048,.037,.986,shadow);
        for(const v of [.44,.78,3.89,4.5]){
          box(u+.134*s,v,2.93,.064,.24,.18,shadow);
          box(u+.175*s,v,2.98,.021,.117,.067,nickel);
          box(u+.148*s,v,1.37,.061,.132,.23,0x46444b);
        }
        box(u+.148*s,3.16,3.02,.063,.48,.221,0x3e424e);
        for(let j=0;j<3;j++) box(u+.186*s,3.03+j*.132,3.078,.012,.086,.096,j===1?0xf8bc75:0x839ca0,18);
        for(let j=0;j<4;j++) box(u+.173*s,.96,3.66+.059*j,.065,.28,.025,0x3d4049);
      }
      badge(p(-1.56,-.041,2.61),a,.507,1.36);
      badge(p(.138,1.63,2.97),-.025,.269,1.51);
      // Umbilicals, a small comms receiver and tank above the living module.
      const tank=p(-2.69,2.35,4.5);
      pin(-2.69,2.35,4.45,.66,.27,0x767480,24);
      pin(-2.69,2.35,4.72,.64,.23,pearl,24);
      on(7,()=>api.dome(tank[0],tank[1],.64,.64,.296,0xc0bebe,0,4.946,24,7));
      for (const j of [-1,1]) {
        beam([-2.69+.17*j,1.714,4.46],[-2.69+.17*j,1.714,4.94],.017,steel);
        beam([-2.69+.17*j,1.714,4.94],[-2.69+.17*j,2.34,5.25],.021,steel);
      }
      pin(-.8,3.73,4.21,.093,.47,nickel);
      pin(-.8,3.73,4.66,.26,.049,white,18);
      pin(-4.27,1.28,4.32,.159,.13,nickel);
      // Illuminated corridor and equipment banks visible through the airlock.
      for(const side of [-1,1]) {
        const u=-L*.5+side*(L*.5-.29);
        box(u,2.41,1.14,.44,4.38,1.85,0x878587);
        for(let j=0;j<5;j++) {
          const v=.746+j*.816;
          box(u-side*.27,v,1.21,.12,.733,1.58,0x272931,7);
          box(u-side*.34,v,2.05,.044,.604,.45,j===1?0x597da0:0x4c6d84,18);
          for(let k=0;k<6;k++) box(u-side*.356,v,1.33+k*.109,.024,.59,.061,0x626977);
          for(let k=0;k<4;k++) box(u-side*.373,v-.168+k*.11,2.61,.021,.057,.036,k===1?0x9ce2db:0xf4be74,18);
        }
      }
      for (const v of [.8,1.74,2.68,3.62]) box(-3.06,v,3.65,4.84,.17,.085,0xffdda2,18);
      box(-2.87,4.69,1.16,4.21,.41,1.82,0x3b444f);
      for(let i=0;i<5;i++) {
        const u=-4.45+i*.806;
        box(u,4.443,1.34,.689,.101,1.44,0xafa194);
        box(u,4.366,2.19,.45,.089,.422,0xffdd8f,18);
        box(u,4.378,1.43,.54,.09,.282,0x2e333d);
      }
      box(-2.19,2.44,1.14,.8,2.41,.88,0x777c87);
      box(-2.19,2.44,2.02,.98,2.55,.072,pearl);
      box(-2.25,2.4,2.09,.11,.81,.53,0x313042);
      box(-2.319,2.4,2.17,.039,.66,.385,0x5192b3,18);
      // A pressure trace display, a sealed sampling bench and cabinet door pulls.
      const graph=k=>[-2.344,2.119+.025*k,2.327+.044*sin(k*1.06)*(.1+.94*sin(pi*k/22))];
      for(let k=0;k<22;k++)beam(graph(k),graph(k+1),.006,ice,4,18);
      for(let k=0;k<4;k++) box(-2.343,2.19+.129*k,2.186,.008,.083,.021,k===2?0xffce87:ice,18);
      sign('PRESSURE',p(-2.352,2.393,2.478),.297,.05,a+pi/2,ice);
      box(-2.48,2.464,2.094,.268,.665,.032,0x2e323c,7);
      for(let i=0;i<3;i++)for(let j=0;j<8;j++)
        box(-2.551+.073*i,2.222+j*.069,2.125,.052,.048,.016,0x78808b);
      for(const v of [1.57,3.32]) {
        pin(-2.273,v,2.092,.127,.235,nickel,12);
        pin(-2.273,v,2.298,.132,.044,blue,12);
        pin(-2.273,v,2.342,.067,.021,shadow,12);
      }
      for(let i=0;i<5;i++){
        const u=-4.446+i*.806;
        beam([u+.208,4.293,1.826],[u+.208,4.293,2.086],.019,aluminium);
        for(const h of [1.826,2.086])beam([u+.208,4.293,h],[u+.208,4.362,h],.017,nickel);
        for(let k=0;k<4;k++)box(u,4.327,1.451+k*.063,.476,.022,.029,0x42444a);
      }
      for(let j=0;j<5;j++) box(-3.077,.835+j*.778,1.138,4.92,.018,.004,shadow);
      for(let j=0;j<4;j++) box(-4.84+j*1.13,2.41,1.138,.012,4.27,.004,shadow);

      // External pressure door, reveal and threshold. No panel crosses the opening.
      for(const s of [-1,1]) {
        const u=hatch+s*(half+.07);
        box(u,-.439,1.1,.152,.99,header-1.028,0x918e8f,7);
        box(u,-.949,1.13,.147,.08,header-1.081,white,7);
        box(u-s*.072,-.456,1.33,.028,.062,1.42,0xffd58c,18);
        box(u,-.994,1.55,.073,.034,.367,s>0?0x38595d:0x4c5259);
        beam([u,-1.013,2.012],[u,-1.013,2.46],.035,gold);
      }
      for(const side of [-1,1]){
        const u=hatch+side*(half+.025);
        box(u,-.973,1.142,.069,.064,header-1.045,0x4c4542,7);
        box(u-side*.047,-.983,1.228,.024,.055,header-1.222,0xf4bc6c,18);
        for(const z of [1.36,2.74])box(u+.101*side,-1.011,z,.088,.082,.159,nickel,7);
      }
      box(hatch,-1.004,header+.041,2*half+.237,.093,.129,shadow,7);
      box(hatch,-1.023,header,2*half-.052,.082,.034,0xfac26e,18);
      box(hatch,-.448,header+.081,2*half+.316,.979,.112,shadow,7);
      box(hatch,-.436,header+.032,2*half-.244,.116,.049,0xffce76,18);
      box(hatch,-.589,header+.186,2*half+.836,1.21,.136,pearl,7);
      for(let i=0;i<8;i++)box(hatch,-.094-.143*i,header+.307,2*half+.746,.025,.027,aluminium,7);
      box(left-.294,-.522,1.097,.369,.928,header-.978,white);
      box(right+.36,-.48,1.076,.507,.93,header-.918,pearl);
      box(right+.36,-.966,1.823,.356,.075,1.095,0x54483e,7);
      box(right+.36,-1.015,1.891,.265,.036,.963,0xffcc87,18);
      // Jacking legs on foot pads, stabilisers, platform and stair treads.
      for(const u of [-5.77,-.22]) for(const v of [.14,W-.18]){
        box(u,v,.073,.19,.19,.91,steel,7);
        box(u,v,.156,.308,.306,.349,pearl,7);
        box(u,v,-.03,.51,.48,.109,shadow,7);
        beam([u,v,.31],[u+.76*(u<-3?1:-1),v,.93],.043,aluminium);
        const [x,y]=p(u,v,0);shade(x,y,.66,.63);
      }
      for(const v of [.25,2.42,W-.25]) box(-L/2,v,.728,L-.23,.16,.207,steel,7);
      box(hatch,-1.15,.964,3.45,2.44,.163,steel,7);
      box(hatch,-1.15,1.12,3.42,2.44,.022,aluminium);
      for(const u of [hatch-1.645,hatch+1.645]){
        for(const v of [-.06,-1.16,-2.27])box(u,v,-.023,.089,.089,2.19,shadow,7);
        for(const z of [1.21,1.63,2.16])beam([u,-.05,z],[u,-2.34,z],.032,shadow);
        for(const z of [1.63,2.16])beam([u,-2.317,z],[hatch+Math.sign(u-hatch)*.824,-2.317,z],.034,shadow);
      }
      stairs(p(hatch,-2.33,0),a,1.72,1.132,2.029,6);
      // Opposite service catwalk is visible along the right-hand edge.
      box(-2.31,W+.558,.92,4.89,1.204,.15,steel,7);
      box(-2.58,W+.064,1.164,1.236,.12,2.131,aluminium,7);
      box(-2.58,W+.144,1.226,1.108,.074,1.997,0x706e6b,7);
      box(-2.58,W+.201,1.289,.986,.074,1.871,pearl);
      for(let j=0;j<5;j++)box(-2.58,W+.257,1.547+j*.075,.518,.059,.035,nickel,7);
      box(-2.58,W+.256,2.194,.585,.053,.514,shadow,7);
      box(-2.58,W+.287,2.231,.495,.046,.436,0xfbd398,18);
      beam([-2.213,W+.311,1.857],[-2.213,W+.311,2.202],.035,nickel);
      for(const u of [-4.093,-.756]) {
        box(u,W+.086,1.576,.552,.218,1.196,white,7);
        box(u,W+.225,2.042,.476,.121,.476,0x373a47);
        for(let k=0;k<6;k++)box(u,W+.294,2.066+k*.071,.392,.021,.027,aluminium,7);
      }
      for(let i=0;i<28;i++)box(-4.568+i*.165,W+.583,1.072,.027,1.043,.008,nickel,7);
      for(const u of [-4.66,-3.53,-2.37,-1.21,-.05]) {
        box(u,W+1.08,0,.094,.094,2.124,shadow,7);
        beam([u,W+1.08,.14],[u,W,.94],.05,shadow);
      }
      for(const z of [1.16,1.64,2.123])beam([-4.66,W+1.08,z],[0,W+1.08,z],.048,shadow);
      const [cx,cy]=p(-L*.5,W*.5,0);
      shade(cx,cy,5.35,4.42,a,.94);
      shade(cx,cy,4.12,3.33,a,.96);
      const [hx,hy]=p(hatch,-1.15,0);
      shade(hx,hy,2.8,2.1,a,.88);
    }

    function stations() {
      // Smaller vertical test vessel and its two access flights.
      const m=frame(19.28,-30.8,-.028,-.596);
      m.pin(0,0,1.17,1.51,2.03,pearl,28);
      m.pin(0,0,3.187,1.575,.181,white,28);
      m.pin(0,0,3.38,1.48,.07,0xf2d2a0,28,18);
      for(const z of [1.33,1.57,2.87,3.13])m.pin(0,0,z,1.532,.054,nickel,28);
      m.box(0,0,1.031,4.73,4.47,.173,steel,7);
      m.box(-1.46,.015,1.21,.21,1.07,1.68,0xbdbaae,7);
      m.box(-1.58,.015,1.26,.086,.71,1.509,0x584e44,7);
      m.box(-1.63,.025,1.89,.034,.39,.74,0xffddae,18);
      for(const s of [-1,1]){
        for(let k=-2;k<=2;k++) {
          m.box(1.125*k,s*2.16,-.021,.097,.097,2.1,0x3a383b,7);
          m.box(s*2.28,k*.96,1.18,.075,.075,.93,shadow,7);
        }
        for(const z of [1.573,2.04]) {
          m.beam([-2.3,s*2.16,z],[2.3,s*2.16,z],.048,gold);
          m.beam([s*2.28,s*1.06,z],[s*2.28,s*2.16,z],.044,gold);
        }
      }
      stairs(m.p(-2.334,0,0),pi/2,1.91,1.203,2.64,7);
      stairs(m.p(2.334,0,0),-pi/2,1.91,1.203,2.64,7);
      shade(19.28,-30.8,3.35,3.29,0,.86);
      // Four-legged foil-covered training lander beyond the main habitat.
      const h=frame(34.95,-20.58,0,.36);
      h.pin(0,0,1.04,1.61,.28,0xb6a17a,8);
      h.pin(0,0,1.34,1.55,.736,0x524640,8);
      h.pin(0,0,2.076,1.42,.12,nickel,12);
      for(let i=0;i<8;i++){
        const t=i*tau/8, pt=(r,z)=>[r*cos(t),r*sin(t),z];
        h.beam(pt(1.0,2.07),pt(.65,3.284),.074,gold);
        h.beam(pt(.65,3.284),[0,0,3.61],.045,pearl);
        if(i%2===0){
          h.beam(pt(1.32,1.817),pt(2.19,.12),.084,aluminium);
          h.beam(pt(1.18,1.12),pt(2.19,.12),.062,gold);
          h.pin(...pt(2.19,-.02),.29,.13,gold);
        }
        const q=(j,z)=>h.p(cos(j*tau/8)*(z<3?1.05:.699),sin(j*tau/8)*(z<3?1.05:.699),z);
        on(7,()=>quad(q(i,2.2),q(i+1,2.2),q(i+1,3.26),q(i,3.26),i%2?0xb69a59:0x8e7243));
      }
      h.pin(.98,0,2.1,.021,1.731,nickel);
      h.pin(.98,0,3.82,.16,.058,pearl);
      shade(34.95,-20.58,2.9,2.58);
      // Portable instrument tripod and a coiled signal cable by the hull.
      const lens=frame(23.53,-14.042,0,.493);
      for(let j=0;j<3;j++) {
        const t=tau*j/3;
        lens.beam([.38*cos(t),.38*sin(t),0],[.059*cos(t),.059*sin(t),1.166],.027,shadow);
        lens.beam([.21*cos(t),.21*sin(t),.61],[0,0,.389],.014,nickel);
        lens.pin(.38*cos(t),.38*sin(t),-.058,.074,.081,dark);
      }
      lens.pin(0,0,1.119,.128,.102,steel);
      lens.box(0,0,1.216,.296,.319,.183,shadow,7);
      lens.box(.029,.174,1.271,.182,.09,.087,0x385678,13);
      lens.box(.021,-.173,1.246,.202,.064,.124,0x567692,18);
      lens.pin(-.086,-.086,1.379,.008,.33,steel,5);
      const cable=t=>[.72+(.33+t*.018)*cos(t),.134+(.31+t*.016)*sin(t),.096+.012*cos(t*3)];
      for(let j=0;j<30;j++)lens.beam(cable(j*tau/15),cable((j+1)*tau/15),.014,dark,4);
      shade(23.53,-14.042,.64,.57);
    }

    // Four individually equipped trainers. Each wheel has pneumatic shoulders,
    // a recessed gold bead and a separately articulated suspension arm.
    function rover(x,y,a,s,version) {
      const {p,beam,box,pin,face}=frame(x,y,0,a,s);
      const main=version===0, stripe=version===2?gold:0x474950;
      const rubber=0x272427, tread=0x383437;
      shade(x,y,1.71*s,1.46*s,a,.97);
      for(const forward of [-1,1]) for(const side of [-1,1]) {
        const u=forward*.94,v=side*.83, [X,Y]=p(u,v,0), z=.383+relief(X,Y)/s;
        const n=main?24:16;
        const treadPt=(t,w,r)=>p(u+r*sin(t),v+side*w,z+r*cos(t));
        const circle=(w,r)=>ring(n,t=>treadPt(t,w,r));
        const profile=[[-.172,.303],[-.119,.379],[.119,.379],[.172,.301],[.177,.246],
          [.188,.233,gold],[.19,.199,0xd8a23e],[.142,.184,0x5c4430],[.153,.124,steel],[.175,.096,nickel]];
        let last;
        for (const [w,r,c=rubber] of profile) {
          const pts=circle(w,r);
          if(last)connect(last,pts,c);else fan(p(u,v+side*w,z),pts,0x242025);
          last=pts;
        }
        fan(p(u,v+side*.181,z),last,0x958373);
        for (let i=0;i<n;i++) {
          const t=i*tau/n, dt=tau/n*.52;
          for(const L of [-1,1]){
            const A=treadPt(t,0,.384),B=treadPt(t+dt,0,.39);
            const C=treadPt(t+.028,L*.145,.375),D=treadPt(t-dt+.028,L*.144,.365);
            quad(A,B,C,D,tread);quad(B,C,treadPt(t+.028,L*.132,.358),treadPt(t+dt,0,.361),rubber);
          }
        }
        if(main)for(let k=0;k<6;k++){
          const t=k*pi/3;
          beam([u+.145*sin(t),v+side*.145,z+.145*cos(t)],[u+.145*sin(t),v+side*.18,z+.145*cos(t)],.019,pearl,5);
        }
        shade(X,Y,.54*s,.45*s,a,.94);
        beam([u,side*.21,.46],[u,side*.82,z],.077,shadow);
        for (const k of [-1,1]) {
          beam([u+k*.235,side*.31,.49],[u,side*.76,z-.09],.023,aluminium);
          beam([u+k*.20,side*.31,.64],[u,side*.73,z+.11],.023,pearl);
        }
        beam([u*.88,side*.72,z+.04],[u*.78,side*.454,.784],.044,gold);
        // Curved white mudguards stand proud of the rubber.
        const off=z+.05;
        const lip=(t,w,r)=>[u+sin(t)*r,v+w,off+cos(t)*r];
        for(let k=0;k<5;k++){
          const b=-.97+1.94*k/5,c=b+1.94/5;
          face([lip(b,-.177,.43),lip(c,-.177,.43),lip(c,.177,.43),lip(b,.177,.43)],white);
          const w=side*.177;
          face([lip(b,w,.43),lip(c,w,.43),lip(c,w,.392),lip(b,w,.392)],pearl);
        }
        beam([u,side*.501,.615],[u,side*.696,z+.47],.029,pearl);
        if(forward===1) {
          beam([u,v,z+.47],[u,v,z+.716],.017,steel);
          box(u,v,z+.709,.089,.044,.112,gold,7);
        }
      }
      box(0,0,.339,1.758,.74,.19,0x332e30);
      box(0,0,.504,1.94,.98,.144,steel,7);
      box(0,0,.639,1.93,1.076,.094,pearl,7);
      for (const side of [-1,1]) {
        box(0,side*.527,.624,1.801,.091,.136,nickel,7);
        box(-.166,side*.543,.764,1.293,.098,.309,white);
        box(-.217,side*.597,.813,.588,.02,.217,0x222124);
        for(let k=0;k<5;k++) box(-.46+.118*k,side*.612,.831,.023,.017,.17,0x585659,7);
        box(.293,side*.602,.898,.179,.016,.051,stripe,7);
        beam([-.72,.59*side,.51],[.74,.59*side,.51],.029,shadow);
        // Wing mirrors and raised grab handle.
        beam([.612,side*.466,1.17],[.64,side*.604,1.36],.018,steel);
        box(.65,side*.637,1.311,.034,.124,.084,nickel,7);
        box(-.279,side*.248,.736,.573,.431,.128,0x322e34);
        box(-.475,side*.247,.849,.135,.359,.444,dark);
        box(-.485,side*.246,1.295,.089,.217,.106,0x383535);
        box(.399,side*.236,.745,.222,.379,.369,shadow,7);
        box(.379,side*.236,1.114,.256,.4,.063,white);
        for(let k=0;k<3;k++) box(.277,side*(.126+k*.116),1.063,.038,.068,.032,k===1?0x83c6ba:gold,18);
        for(const t of [.098,.293])beam([-1.018,side*t,.772],[-1.018,side*t,1.072],.013,aluminium);
        beam([-.984,side*.487,.753],[-1.079,side*.509,.521],.024,pearl);
        beam([-.993,side*.589,.424],[-1.079,side*.509,.521],.022,pearl);
      }
      box(.744,0,.718,.297,.864,.222,pearl);
      box(.911,0,.748,.107,.674,.22,0x28282c);
      for(let i=0;i<5;i++)box(.977,-.262+i*.131,.774,.023,.037,.169,steel,7);
      box(-.794,0,.747,.351,.861,.366,pearl);
      box(-.975,0,.815,.03,.58,.224,0x35323a);
      for(let i=-1;i<=1;i++) {
        box(-.997,.177*i,.864,.02,.128,.1,0x5a5854,7);
        box(-1.012,.177*i,.884,.017,.081,.061,0x19191f);
      }
      box(-.81,0,1.11,.407,.953,.061,white);
      for(const side of [-1,1]){
        box(.997,side*.401,.785,.04,.112,.096,ice,18);
        box(-.989,side*.378,.866,.028,.111,.081,red);
        beam([1.16,side*.511,.467],[.784,side*.49,.655],.032,white);
        beam([1.16,side*.511,.467],[1.16,side*.511,.579],.033,pearl);
      }
      for(const h of [.46,.579])beam([1.16,-.522,h],[1.16,.522,h],.034,pearl);
      beam([-1.079,-.519,.521],[-1.079,.519,.521],.03,pearl);
      beam([-1.026,-.344,1.072],[-1.026,.344,1.072],.021,pearl);
      beam([-1.026,-.346,.772],[-1.026,.346,.772],.021,pearl);
      // Tubular safety canopy. Long sections and short return bends are true
      // cylinders so that their silhouette is preserved from the entire bay.
      for(const side of [-1,1]){
        const q=(u,v,h)=>[u,v*side,h];
        const profile=[q(-.713,.491,.93),q(-.662,.468,1.684),q(-.58,.454,1.975),
          q(-.52,.444,2.066),q(-.417,.44,2.105),q(.454,.44,2.105),q(.563,.449,2.051),
          q(.639,.454,1.898),q(.78,.494,1.22),q(.793,.499,.759)];
        for(let i=0;i<profile.length-1;i++)beam(profile[i],profile[i+1],.026,white,6);
      }
      for(const u of [-.438,.425])beam([u,-.44,2.098],[u,.44,2.098],.024,pearl);
      if(version===2){
        box(-.5,.025,1.88,.571,.79,.131,0xc89b50,7);
        for(let i=0;i<5;i++)box(-.489,-.316+i*.166,2.006,.518,.118,.024,0x643f29,7);
      }else{
        beam([-.686,-.151,1.157],[-.686,-.151,1.709],.023,steel);
        box(-.683,-.151,1.686,.152,.217,.116,pearl);
        box(-.602,-.151,1.712,.023,.141,.053,0x141624,13);
        pin(-.82,.27,1.171,.012,.256,shadow,6);
      }
      // Steering wheel, controller, and front survey camera.
      beam([.37,.238,.933],[.151,.238,1.141],.023,nickel);
      const stay=t=>[.142+.077*sin(t),.238+.121*cos(t),1.147+.094*sin(t)];
      for(let i=0;i<12;i++)beam(stay(i*tau/12),stay((i+1)*tau/12),.015,dark,4);
      for(let i=0;i<3;i++)beam([.142,.238,1.147],stay(i*tau/3),.012,steel,4);
      box(.82,0,.968,.218,.32,.102,white);
      box(.954,0,.991,.065,.239,.062,midnight,13);
    }

    function gallery() {
      const length=east-west, center=(east+west)/2;
      box(center,(edge+front)/2,-.015,length,front-edge,deck+.012,0x424653);
      box(center,edge+.09,deck-.211,length,.201,.206,0x252832,7);
      for(let i=0;i<25;i++){
        const stride=length/25,x=west+(i+.5)*stride;
        box(x,(edge+front)/2,deck-.005,stride-.015,front-edge-.021,.015,i%2?0x545968:0x515565,7);
        box(x,edge-.017,.04,.218,.15,deck-.22,0x2e303d,7);
      }
      for(let i=1;i<8;i++) box(center,edge+1.327*i,deck+.011,length,.012,.002,shadow);
      const y=edge+.072,postColor=0x272a37;
      for(const [start,end,span] of [[west+.14,-5.733,3],[-3.734,east-.14,28]]){
        for (let i=0;i<=span;i++){
          const x=start+(end-start)*i/span;
          box(x,y,deck,.056,.059,.975,postColor,7);
          box(x,y,deck+.018,.123,.109,.051,shadow,7);
        }
        for (const h of [.092,.529,.967]) {
          const w=h>.8?.058:.042;
          box((start+end)/2,y,deck+h,end-start+.045,w,w,postColor,7);
          if(h>.8)box((start+end)/2,y,deck+h+w+.001,end-start+.046,w+.003,0,steel,7);
        }
        for (const z of [.235,.389,.765]) rail([start,y,deck+z],[end,y,deck+z],.008,postColor,4);
      }
      stairs([-4.734,edge,0],pi,1.993,deck,3.79,12);
      // Doors, storage and benches on the reverse side of the gallery.
      for(const x of [-4.72,10.55,25.19]){
        box(x,front-.22,deck,2.94,.38,2.62,0x333946,7);
        box(x,front-.437,deck,2.56,.107,2.39,0x171923);
        for(const side of [-1,1]){
          box(x+side*.607,front-.513,deck+.047,1.184,.079,2.31,0x505863,7);
          box(x+side*.607,front-.558,deck+1.274,.749,.045,.723,midnight,13);
          rail([x+side*.129,front-.61,deck+.831],[x+side*.129,front-.61,deck+1.31],.033,pearl);
        }
        box(x,front-.45,deck+2.492,.583,.122,.264,0x276d5b,18);
        sign('EXIT',[x,front-.524,deck+2.638],.451,.172,pi);
      }
      for(const x of [1.46,5.07,18.87,22.511,29.12]){
        for (const k of [-1,1])box(x+k*.971,front-2.36,deck,.116,.561,.399,0x2a2f3c,7);
        box(x,front-2.36,deck+.381,2.62,.631,.109,steel,7);
        for(let i=-1;i<=1;i++) {
          box(x+i*.849,front-2.36,deck+.483,.818,.612,.082,0x2b3751);
          box(x+i*.849,front-2.068,deck+.557,.818,.124,.49,0x29334b);
        }
      }
    }
    on(9,()=>{
      hall();habitat();stations();gallery();
      rover(7.13,-10.29,.091,1,0);
      rover(17.29,-8.69,pi+.11,.966,1);
      rover(4.68,-18.7,-.421,1.04,2);
      rover(28.93,-9.6,.24,.94,3);
      // Tripod-mounted field equipment, with feet on the uneven surface.
      box(11.43,-11.99,.173,.347,.309,.467,0x20283b);
      box(11.43,-11.99,.648,.37,.317,.06,midnight);
      for(const t of [0,2.1,4.2]){
        const x=11.43+.278*cos(t),y=-11.99+.284*sin(t);
        rail([11.43,-11.99,.34],[x,y,relief(x,y)-.017],.023,shadow);
      }
      shade(11.43,-11.99,.44,.37);
      on(6,field);
    });
  }
}];
