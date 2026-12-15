// Space Florida. Local +z is up and the starting cameras face −y.
// Actual display content is texture-mapped onto the screens and banners.
// The buildings, furnishings, exhibit objects and views to the mall are geometry.
const {PI:pi,sin,cos,sqrt,atan} = Math;
const twoPi=pi*2;
const white=0xf1f3f3, bone=0xe1d9cf, pearl=0xc4c9d1, navy=0x1c355d,
      steel=0x777e88, charcoal=0x31333a, rubber=0x191e27, blue=0x215095;
const side=[-1,1];
const focal=(width,px)=>360*atan(width/(2*px))/pi;
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>[16,8,0].reduce((out,i)=>out|(Math.round(lerp(a>>i&255,b>>i&255,t))<<i),0);
const between=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));

function kit(api,seed){
 const {axis,slab,flat,quad,azBeam,disk,connect,screenPanel,withFinish,marks}=api;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pick=colors=>colors[Math.floor(colors.length*rand())];
 const box=(x,y,w,d,z,h,col,angle=0,material=9,top=col)=>
    withFinish(material,()=>slab(x,y,w,d,z,h,col,angle,top));
 const mat=(x,y,w,d,z,col,material=9,angle=0)=>
    withFinish(material,()=>flat(x,y,w,d,col,angle,z));
 const rod=(a,b,r,c,n=6,m=9)=>withFinish(m,()=>azBeam(a,b,r,c,n));
 const face=(a,b,c,d,color,m=9)=>withFinish(m,()=>quad(a,b,c,d,color));
 const circle=(x,y,rx,ry,z,h,color,n=24,m=9,top=color)=>
    withFinish(m,()=>disk(x,y,rx,ry,z,h,color,0,top,n));
 const shadow=(x,y,w,d,intensity=.7,a=0)=>marks.push([x,y,w,d,intensity,a]);
 function ball([x,y,z],w,d,h,col,n=10,s=6,m=9){
  const at=(j,k)=>{
   const a=j*twoPi/n,b=k*pi/s-pi/2;
   return [x+w*cos(a)*cos(b),y+d*sin(a)*cos(b),z+h*sin(b)]
  };
  withFinish(m,()=>{
   for(let j=0;j<n;j++)for(let k=0;k<s;k++)
    quad(at(j,k),at(j+1,k),at(j+1,k+1),at(j,k+1),col)
  })
 }
 // Lathed sections in a local xyz frame. Used for the turbine and wheels.
 function turn(p,rings,n=24){
  let last;
  for(const [d,r,c,m=9] of rings){
   const row=Array.from({length:n},(_,i)=>p(r*cos(twoPi*i/n),d,r*sin(twoPi*i/n)));
   if(last)withFinish(m,()=>connect(last,row,c));
   last=row
  }
 }
 function ribbon(fn,steps,c,m=9){
  withFinish(m,()=>{
   let [u,v]=fn(0);
   for(let i=1;i<=steps;i++){
    const [a,b]=fn(i/steps);quad(u,a,b,v,c);u=a;v=b
   }
  })
 }
 function plaque(src,corners,uv,offset=[0,.016,0],back=charcoal){
  face(...corners,back);
  screenPanel('media/fl/'+src+'.webp',
    corners.map(p=>p.map((v,i)=>v+offset[i])),uv)
 }
 function display(src,corners,[u0,v0,u1,v1],offset,back){
  plaque(src,corners,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],offset,back)
 }
 function local(x,y,a=0,z=0){
  return (u,v,h=0)=>axis(x,y,u,v,a,z+h)
 }
 return {rand,pick,box,rod,mat,face,circle,shadow,ball,turn,ribbon,plaque,display,local};
}

// A hanging textile with a rippled edge and a field of individually drawn stars.
function flag(api,k,point,dim=false){
 const {face}=k, {tri}=api;
 const red=dim?0x803340:0xbf203d, cream=dim?0xa4a1b1:0xf5f0df;
 for(let i=0;i<13;i++){
  const u=i/13,v=(i+1)/13;
  for(let d=0;d<2;d++){
   const lo=d?.4:0,hi=d?1:.4;
   const color=i<7&&!d?0x132b59:i%2?cream:red;
   face(point(u,lo),point(v,lo),point(v,hi),point(u,hi),color)
  }
 }
 for(let row=0;row<9;row++)for(let col=0;col<6-row%2;col++){
  const u=.046+col*.089+(row%2)*.0445,v=.039+row*.04;
  const star=j=>point(u+.023*(j%2?.41:1)*sin(j*pi/5),v-.012*(j%2?.41:1)*cos(j*pi/5),.026);
  for(let j=0;j<10;j++)tri(point(u,v,.026),star(j),star(j+1),cream)
 }
}

// A model of the open-air mall seen through the two rooms. Its size and
// direction are specific to each view. The launching spacecraft is distant.
function mall(api,k,balcony=false){
 const {tree,shrub,signage}=api;
 const {rand,pick,box,rod,face,ball}=k;
 const y0=balcony?-117:-20.6,far=balcony?645:185;
 const width=balcony?11:4.62, h0=balcony?-17:0;
 const c=y=>balcony?.192*y:0;
 const left=(a,b,z)=>[c(b)+a,b,z+h0];
 const tile=(x,X,y,Y,z,color,m=9)=>face(left(x,y,z),left(X,y,z),left(X,Y,z),left(x,Y,z),color,m);
 const grass=balcony?0x95a359:0x9eaf72;
 // The academic wings seen from the hall have rounded floor plates.
 // Carry each radius through the glazed corners, sun shelves and parapet.
 function terrace(x,y,w,d,z,h,color,a,material=9){
  const p=k.local(x,y,a,z),r=Math.min(.136*w,.17*d,balcony?3.7:1.24);
  const rim=[];
  for(let corner=0;corner<4;corner++)for(let j=0;j<=4;j++){
   const t=(corner+j/4)*pi/2;
   const u=(corner===0||corner===3?1:-1)*(w/2-r),v=(corner<2?1:-1)*(d/2-r);
   rim.push(p(u+r*cos(t),v+r*sin(t)));
  }
  const top=rim.map(([X,Y])=>[X,Y,z+h]);
  api.withFinish(material,()=>{
   api.connect(rim,top,color);
   for(let i=1;i<top.length-1;i++){
    api.tri(top[0],top[i],top[i+1],color);
    if(h<1)api.tri(rim[0],rim[i+1],rim[i],color);
   }
  });
 }
 // Cut the water out of the paving. At the far end of the avenue even a
 // few centimetres of separation may fit in a single depth-buffer value.
 tile(-far*1.35,far*1.35,-far*1.45,-far,-.18,grass,2);
 tile(-width*3.1,width*3.1,y0+9,y0,.002,0xe3ddd3,3);
 for(const s of side){
  tile(s*width*3.09,s*far*1.35,-far,balcony?-40:-18,-.18,grass,2);
  tile(s*width,s*width*3.1,y0,-far,.002,0xe3ddd3,3);
  tile(s*width,s*(width+.15),y0,-far,.04,0x898e91);
 }
 // Long central reflection of the sky in the pool, with fine horizontal wavelets.
 const water=balcony?[0x968275,0xe6bf95,0xffebd2]:[0x305878,0x748ea7,0xc4d2e0];
 for(let i=-22;i<22;i++){
  const d=Math.abs((i+.5)/22);
  tile(i*width/22,(i+1)*width/22,y0,-far,.047,
    mix(water[2],water[0],d*d*.9+.08*rand()),18)
 }
 // Cut each glint around earlier ones so the pool has one reflective
 // surface at every point, even at the shallow view from the balcony.
 const glints=[];
 for(let i=0;i<470;i++){
  const d=Math.pow(rand(),1.8),y=y0+(-far-y0)*d,
        x=(rand()*2-1)*width*.96,l=width*(.017+.12*rand());
  const color=mix(pick(water),water[1],.42+rand()*.42);
  const wave=[Math.max(-width,x-l),Math.min(width,x+l),y-.11-.31*d,y];
  let visible=[wave];
  for(const [a,b,u,v] of glints){
   if(v<=wave[2]||u>=wave[3]||b<=wave[0]||a>=wave[1])continue;
   const cut=[];
   for(const [L,R,T,B] of visible){
    if(v<=T||u>=B||b<=L||a>=R){cut.push([L,R,T,B]);continue}
    if(L<a)cut.push([L,a,T,B]);
    if(b<R)cut.push([b,R,T,B]);
    if(T<u)cut.push([Math.max(L,a),Math.min(R,b),T,u]);
    if(v<B)cut.push([Math.max(L,a),Math.min(R,b),v,B]);
   }
   visible=cut;
  }
  for(const [L,R,T,B] of visible)tile(L,R,B,T,.057,color,18);
  glints.push(wave)
 }
 for(const s of side){
  tile(s*(width+.13),s*(width+.27),y0,-far,.059,0xf8eee1);
  const gardenEdge=balcony?32:11,spacing=balcony?22:7.2;
  for(let i=0;i<(balcony?18:22);i++){
   const y=y0-2-i*spacing;
   const x=c(y)+s*(gardenEdge+rand()*(balcony?6:1.1));
   if(!balcony){
    tree(x,y,(i<3?.243:.296)+rand()*.117);
    box(x,y,2.44,3.2,.004,.44,0xe9dfd2,0,9,0x70654e);
    for(let j=0;j<8;j++)shrub(x+.6*(rand()-.5),y+2.4*(rand()-.5),.44,1.35,.57,j%4);
    if(i%2===0){
     const px=s*10.1;
     rod([px,y,0],[px,y,4.5],.027,0x83868d);
     box(px+s*.31,y,.55,.05,2.62,1.67,blue);
     signage('A',px+s*.31,y+.038,3.51,.26,.36,0,white)
    }
   }else{
    // Plantings beyond the large window sit lower than the auditorium.
    for(let a=0;a<8;a++){
     const u=x+(rand()-.5)*13,v=y+(rand()-.5)*21,h=4.1+3.9*rand(),b=4+3.1*rand();
     if(s===1&&i>=7&&i<=11)continue;
     const leaf=pick([0x587345,0x91a658,0x516346,0x626d41,0x778e55]);
     ball([u,v,h0+h],b*.76,b*.78,b*.83,leaf,5,3,2);
     shrub(u,v,h0+h-3,b*1.7,b*1.28,a%4);
     shrub(u+1.7,v-1.9,h0+1,b,b*.86,(a+1)%4)
    }
    if(i%2||i>12)continue;
    const f=c(y)+s*17;
    rod([f,y,h0],[f,y,h0+12],.091,0xe6dccd,6,7);
    for(let j=0;j<7;j++){
     const p=(a,b)=>[f+4.3*a,y+.9*sin(a*9),h0+11.8-a-.366*b];
     for(let t=0;t<3;t++){
      const a=t/3,b=(t+1)/3;
      face(p(a,j),p(b,j),p(b,j+1),p(a,j+1),s>0||t<1&&j<4?navy:j%2?white:0xb14a4a)
     }
    }
   }
  }
  // Layered, shaded glazed terraces and sun fins.
  for(let j=0;j<(balcony?5:6);j++){
   const d=balcony?83:19,y=y0-d*(j+.42);
   const x=c(y)+s*((balcony?72:23.1)+((j%2)?1.8:0)),
     w=balcony?44:10,stories=balcony?(j%2?4:3):2,h=balcony?5.1:2.83,a=balcony?-.19:0;
   const p=k.local(x,y,a);
   terrace(x,y,w,d*.9,h0,h*stories,0x51677b,a,1);
   if(balcony){
    terrace(x,y,w-2.7,d*.919,h0+h*stories+.47,.45,0x7d9258,a,2);
    for(let i=-3;i<=3;i++){
     const q=p(i*4.4,-d*.38);
     box(q[0],q[1],2.52,d*.075,h0+h*stories+.95,.38,0x406279,a,13)
    }
   }
   for(let l=0;l<=stories;l++){
    const z=h0+l*h;
    terrace(x,y,w+2.15,d*.95,z+.03,.45,0xe5dfcf,a);
    terrace(x,y,w+2.4,d*.955,z+.49,.088,0xaea592,a);
    if(l>0){
     for(let m=0;m<3;m++){
      const q=p(-s*(w*.5+.51),0);
      box(q[0],q[1],1.13,d*.816,z-.28-m*(balcony?.38:.195),balcony?.146:.074,0xc9bba0,a)
     }
     if(balcony)for(let m=-3;m<=3;m++){
      const q=p(m*w*.133,d*.453);
      box(q[0],q[1],.39,.46,z-h+.16,h,0xded7c3,a)
     }
    }
    if(l>0&&(!balcony||j<2))for(let i=-6;i<=6;i++){
     const q=p(-s*(w*.5+.04),i*d*.066);
     box(q[0],q[1],balcony?.49:.116,balcony?.42:.105,z-h+.12,h,0xd2c9b9,a);
     if(l===stories&&!balcony)shrub(q[0],q[1],z+.62,1.26,.66+rand()*.5,i%2===0?0:1)
    }
   }
  }
 }
 if(balcony){
  for(const s of side){
   // Classroom wings turned across the mall expose the louvred façades.
   for(let j=0;j<4;j++){
    const x=s*(107+j*25)-39,y=-154-61*j,a=.09*s-.19;
    const point=k.local(x,y,a,h0);
    const wing=(u,v,z,w,d,h,c,m=9)=>{
     const q=point(u,v,z);box(q[0],q[1],w,d,q[2],h,c,a,m)
    };
    terrace(x,y,64,24,h0,16.5,0x415972,a,1);
    terrace(x,y,63,23,h0+16.51,.42,0x8c995b,a,2);
    for(let l=0;l<4;l++){
     terrace(x,y,66.8,26.8,h0+5.51*l,.48,0xf2d1a4,a);
     if(l)for(let b=0;b<3;b++)wing(0,12.38,l*5.5-.51-b*.48,56.4,1.04,.21,0xbaa382);
    }
    for(let i=-6;i<=6;i++)wing(i*4.41,12.16,0,.25,.45,16.44,0xf4d2a1)
   }
  }
  // The chapel opposite the parade court is small in FL5. Use the
  // saddle and pointed arch in FL125, in this view's pool coordinates.
  const gateY=-329,gx=c(gateY)+32.15,site=k.local(gx,gateY,-.19,h0);
  const p=(x,y,z)=>site(x*.5,y*.5,z*.5);
  box(gx-2.89,gateY-15.12,21.6,31.1,h0,1.605,0xe4dbcd,-.19);
  for(const s of side){
   const arch=(t,r=0,y=0)=>p(s*(17.62+r)*t,y,3.21+(22.48+r)*sqrt(1-.61*t-.39*t*t));
   const foot=t=>p(s*17.62*t,-1.33,3.21);
   const fold=(t,v)=>{
    const mid=sin(pi*v),width=22.24-1.11*v+1.64*mid;
    return p(s*width*t,-61.82*v,27.96+1.07*t*t+mid*(5.64-23.21*t*t));
   };
   for(let j=0;j<16;j++){
    const t=j/16,u=(j+1)/16;
    face(foot(t),foot(u),arch(u,0,-1.33),arch(t,0,-1.33),0xeebc79,18);
    face(arch(t,0,-1.33),arch(u,0,-1.33),arch(u),arch(t),0xa78055);
    face(arch(t),arch(u),arch(u,1.48),arch(t,1.48),0xffe2ae,18);
    face(arch(t,1.48),arch(u,1.48),fold(u,0),fold(t,0),0xf2e6d8);
    if(j%2===0)rod(foot(t),arch(t,0,-1.33),.072,0x956d4a,4);
    for(let v=0;v<8;v++)face(fold(t,v/8),fold(u,v/8),fold(u,(v+1)/8),fold(t,(v+1)/8),0xede9e2);
    face(fold(1,t),fold(1,u),p(s*19.1,-61.82*u,3.21),p(s*19.1,-61.82*t,3.21),0xded6ca);
   }
  }
  box(c(-344),-344,43,4,h0+.27,1.22,0xf5e0bb,-.19);
  // A narrow strip of distant sky through the oculus preserves the launch
  // cloudscape. All foreground buildings, landscaping and the pool are 3D.
  const at=(u,v)=>[(u-1000)*686/1245,-686,10.36+(440-v)*686/1245];
  for(const [u,U,a,b] of [[-340,282,282,286],[282,1440,286,1438],[1440,2330,1438,1440]]){
   for(const [v,V,h,H] of [[-300,250,248,250],[250,460,250,458],[460,482,458,474]])
    k.display('fl5',[at(u,v),at(U,v),at(U,V),at(u,V)],
       [a/2000,h/1125,b/2000,H/1125],[0,.24,0]);
  }
  return
 }
 // Distant layered water-vapour clouds at the launch, beyond the campus.
 const d=far*1.13, x=c(-d),z0=h0+3.32,cloud=0xc3c9dd;
 const rocketZ=32;
 for(let i=0;i<36;i++){
  const u=(rand()-.5)*d*.23,r=(.012+rand()*.024)*d;
  ball([x+u,-d+rand()*d*.041,z0+r*.24],r*1.3,r,r*1.2,
       mix(cloud,0xffecd9,rand()*.93),7,4,9)
 }
 for(let i=0;i<21;i++){
  const t=i/20,r=d*(.019*(1-t)**3+.0027);
  ball([x+sin(i)*r*.4,-d,z0+(rocketZ-z0)*t],r,r,r+1.15,
       mix(0xc5b6b0,0xfff4d2,t),8,4,t>.31?18:9)
 }
 const r=d*.00144;
 rod([x,-d,rocketZ-r],[x,-d,rocketZ+r*17],r,0x606775,10);
 rod([x,-d,rocketZ+r*15],[x,-d,rocketZ+r*22],r*.63,0x8997a4,10);
 rod([x,-d,rocketZ-r*14],[x,-d,rocketZ],r*1.6,white,9,10)
}

// The portico's elliptical ceiling rings were located from their upper and
// lower tangencies in the rendering, then projected onto a plane at 6.2 m.
function arrivalRings(k){
 const {mat,circle,ribbon}=k;
 const F=1250,H=6.2, horizon=742;
 const rings=[
  [375,432,352],[354,434,414],[325,436,487],[288,438,568],[246,440,660],
  [196,442,758],[133,444,866],[45,446,1020],[-74,447,1182],
  [-236,448,1435],[-520,449,1760]
 ].map(([t,b,w])=>{
  const a=F*(H-1.7)/(horizon-t),v=F*(H-1.7)/(horizon-b);
  return [w*sqrt(a*v)/F,(a+v)*.5,(v-a)*.5]
 });
 // The innermost field is plain, with slatted rings growing outwards.
 const pos=([rx,y,ry],t,z)=>[rx*sin(t),-y+ry*cos(t),z];
 const last=rings.at(-1);
 mat(0,-4.2,25.8,26.4,H+.027,0xbdb5b6);
 circle(0,-last[1],last[0],last[2],H+.023,0,0xd2c8c5,120);
 for(let i=0;i<rings.length-1;i++){
  const R=rings[i],S=rings[i+1];
  function band(t0,t1,z,color){
   const a=between(R,S,t0),b=between(R,S,t1);
   ribbon(t=>[pos(a,t*twoPi,z),pos(b,t*twoPi,z)],112,color)
  }
  band(-.049,.061,H-.009,0x2d2928);
  const finish=mix(0xd3c8c7,0x827c83,i/(rings.length-1));
  for(let j=1;j<=8;j++)band(.066+.11*(j-1),.066+.11*j,H,finish);
  for(let j=1;j<=7;j++)band(.066+.11*j-.004,.066+.11*j+.003,H-.002,0x716869);
  for(let j=0;j<10;j++){
   if(j===0&&i%3)continue;
   const [x,y]=pos(R,j*twoPi/10,H);
   circle(x,y,.04,.04,H-.026,.012,0xe9d6b2,10,10)
  }
 }
 // Bands continue past the camera to the entry desk.
 for(let i=0;i<39;i++)mat(0,8.6-.31*i,25,.013,H+.009,0x877f78);
 for(let x=-9;x<=9;x+=3){
  mat(x,3,.12,9.9,H-.015,0x474449);
  for(let i=0;i<4;i++)circle(x,6.8-i*2.35,.078,.078,H-.048,.02,white,9,10)
 }
}

function robotExhibits(api,k){
 const {box,rod,turn,ball,circle,shadow,local,face}=k;
 // Inspection rover on individually treaded tyres, with an instrument mast.
 function rover(x,y,s,a){
  const p=(u,v,z)=>api.axis(x,y,u*s,v*s,a,z*s);
  const body=(u,v,w,d,z,h,col,m=9)=>{
   const q=p(u,v,z);box(q[0],q[1],s*w,s*d,q[2],s*h,col,a,m)
  };
  shadow(x,y,s*.72,s*.54,.9,a);
  body(0,0,.54,.48,.103,.153,rubber);
  body(0,0,.6,.58,.226,.138,0xdeddda);
  body(0,0,.604,.586,.36,.02,0x55565e);
  body(0,.293,.31,.014,.27,.078,navy);
  body(-.09,.157,.24,.20,.38,.034,0x858588);
  body(.124,-.148,.19,.112,.38,.024,0x293749);
  for(let i=0;i<5;i++)body(.064+i*.03,-.148,.006,.102,.404,.004,0x8295aa);
  for(const s of side){
   body(s*.304,0,.012,.193,.267,.057,0x485158);
   rod(p(s*.211,-.18,.364),p(s*.211,-.18,.513),s*.006,rubber);
   rod(p(s*.111,.296,.29),p(s*.111,.322,.29),s*.018,0x94d2ee,10,18)
  }
  rod(p(0,0,.35),p(0,0,.83),s*.009,charcoal);
  rod(p(0,0,.38),p(0,0,.54),s*.019,steel);
  body(.225,.11,.062,.062,.38,.09,0x61646d);
  for(const i of side)for(const j of side){
   const hub=(u,v,h)=>p(i*(.349+v),j*.241+u,.125+h);
   turn(hub,[[-.058,0],[-.058,.1,rubber],[-.048,.12,rubber],
      [.048,.12,rubber],[.06,.109,rubber],[.06,.059,rubber],
      [.061,.048,steel,7],[.062,.022,charcoal],[.069,0,steel,7]],16);
   for(let t=0;t<16;t++){
    const b=twoPi*t/16,l=.125*cos(b),h=.125*sin(b);
    rod(hub(l,-.047,h),hub(l,.047,h),.008*s,0x35343a,4)
   }
   shadow(...p(i*.35,j*.24,0).slice(0,2),s*.2,s*.19,.95,a);
   body(i*.23,j*.287,.05,.02,.28,.033,0xe0f7ff,10)
  }
 }
 rover(-1.97,-7.25,1.05,.76);
 rover(5.54,-20.75,1.28,-.55);
 rover(7.68,-15.5,1.03,.6);
 // Four-legged explorer. Each foot bears on the exhibition floor.
 const p=local(3.7,-6.75,-.25);
 box(3.7,-6.75,.64,.268,.55,.17,pearl,-.25,7);
 box(3.7,-6.75,.46,.253,.719,.027,0x525865,-.25);
 const facePt=p(-.32,0,.62);
 ball(facePt,.105,.134,.104,rubber);
 for(const s of side){
  const q=p(s*.08,0,.741);
  rod(q,p(s*.08,0,.92),.008,rubber,6);
  for(const j of side){
   const A=p(s*.24,j*.14,.623),B=p(s*.242-.125,j*.187,.285),C=p(s*.25+.015,j*.202,.033);
   ball(A,.083,.048,.077,charcoal);
   ball(p(s*.24,j*.18,.623),.052,.018,.049,0x9598a1,9,4,7);
   ball(p(s*.24,j*.195,.623),.024,.008,.022,0x252733,9,4);
   rod(A,B,.041,0x787d8c,7,7);rod(B,C,.024,0x3d4249,7,7);
   rod(between(A,B,.12),between(A,B,.68),.044,0xa9a9b4,7,7);
   ball(B,.041,.04,.041,rubber,7,4);
   ball(C,.032,.03,.034,rubber,7,4);
   shadow(C[0],C[1],.095,.09,.82)
  }
 }
 shadow(3.7,-6.75,.62,.34,.44,-.25);
 for(let i=0;i<5;i++)rod(p(-.12+i*.048,.134,.581),p(-.11+i*.048,.134,.669),.006,0x575361,5);
 // A full-height robotics exhibit with a visor and exposed metal joints.
 const r=local(-4.42,-8.47,-.47);
 shadow(-4.42,-8.47,.48,.33,.87);
 for(const s of side){
  const foot=r(s*.132,.06,.06),knee=r(s*.13,0,.505),hip=r(s*.13,0,.868);
  ball(foot,.092,.156,.06,rubber);
  rod(foot,knee,.066,white,9);rod(knee,hip,.078,white,9);
  ball(knee,.089,.088,.084,charcoal);
  ball(hip,.097,.096,.095,steel,9,5,7);
  const shoulder=r(s*.2,0,1.389),elbow=r(s*.257,.067,1.099),hand=r(s*.259,.07,.86);
  rod(shoulder,elbow,.064,white);rod(elbow,hand,.049,pearl);
  ball(shoulder,.084,.077,.095,0x666d78,9,5,7);
  ball(elbow,.065,.061,.061,charcoal);
  ball(hand,.042,.051,.079,rubber)
 }
 ball(r(0,0,.919),.203,.123,.113,white,12,6);
 rod(r(0,0,.949),r(0,0,1.234),.117,charcoal,12);
 ball(r(0,0,1.317),.223,.15,.224,white,14,8);
 ball(r(0,0,1.618),.125,.121,.151,pearl,12,7);
 ball(r(0,.086,1.63),.11,.058,.104,0x232732,11,6,13);
 for(const s of side)ball(r(s*.04,.145,1.66),.012,.008,.006,0x72cbf5,6,3,18);
 ball(r(0,.14,1.366),.05,.024,.05,navy);
 for(const s of side){
  ball(r(s*.121,.026,1.615),.021,.045,.061,0x717987,9,4,7);
  ball(r(s*.132,.068,.507),.043,.032,.043,0x777d84);
  rod(r(s*.13,0,.709),r(s*.13,0,.743),.081,0x686877);
  rod(r(s*.258,.07,.944),r(s*.258,.07,.979),.057,charcoal);
  for(let i=0;i<4;i++)rod(r(s*.26,.047+i*.013,.856),r(s*.24,.049+i*.014,.753),.009,rubber);
  rod(r(s*.153,.117,1.381),r(s*.044,.146,1.337),.009,steel)
 }
 // Field kit for the multirotor demonstration beside the entrance.
 box(-4.27,-6.12,.68,.43,.016,.22,0x393844,.18);
 box(-4.27,-6.12,.701,.447,.223,.038,0x252737,.18);
 const kit=local(-4.27,-6.12,.18);
 for(let i=0;i<5;i++){
  const pt=kit(-.271+i*.136,.22,.033);
  box(pt[0],pt[1],.031,.032,.033,.176,0x505261,.18)
 }
 box(-4.32,-6.09,.36,.238,.267,.029,0x737783,.18);
 const q=(x,y,z)=>kit(-.05+x,y,z);
 face(q(-.18,-.076,.284),q(.18,-.076,.284),q(.18,-.126,.531),q(-.18,-.126,.531),0x262c3b);
 face(q(-.16,-.071,.302),q(.16,-.071,.302),q(.16,-.116,.512),q(-.16,-.116,.512),0x3d567d,18);
 for(let i=0;i<5;i++){
  const z=.335+.03*i,y=-.072-.21*(z-.302);
  rod(q(-.136,y,z),q(.08+.013*(i%3),y,z),.004,0xb1c4dc,4,18)
 }
 shadow(-4.27,-6.12,.61,.49,.86,.18);
 // Multirotors above the mall and a demonstration unit on the floor.
 for(const [x,y,z,s] of [[9.65,-26,6.47,.61],[-5,-37,6.46,.44],[16,-68,10,.58],
                          [-21,-39,10,.42],[34,-67,13.9,.43],[-3.8,-6.49,.135,.22]]){
  ball([x,y,z],s*.32,s*.28,s*.17,0x545c67,9,5);
  rod([x,y,z],[x,y,z-s*.3],s*.05,steel);
  ball([x,y,z-s*.29],s*.14,s*.13,s*.12,rubber,8,4);
  for(const i of side)for(const j of side){
   const pt=[x+s*i*.7,y+s*j*.49,z+s*.117];
   rod([x,y,z],pt,s*.045,charcoal,5);
   circle(pt[0],pt[1],s*.063,s*.063,pt[2]-.04*s,s*.13,rubber,7);
   circle(pt[0],pt[1],s*.364,s*.055,pt[2]+s*.1,0,charcoal,12)
  }
 }
}

function arrival(api){
 const k=kit(api,6248);
 const {rand,box,mat,rod,face,circle,shadow,local,display}=k;
 const {signage,shrub}=api;
 api.withFinish(9,()=>{
  // The jointing in the polished stone continues beneath the circular piers.
  mat(0,-4.5,33,27.2,-.012,0x605f6a);
  for(let i=-5;i<5;i++)for(let j=-6;j<3;j++){
   mat(1.57+i*3.14,j*3.01+1.51,3.128,2.998,0,
       mix(0x878597,0xb8b8c9,.18+.2*rand()+.24*Math.min(1,-j/4)-.12*Math.abs(i/5)))
  }
  mat(0,-19.37,39,5.5,.009,0xe0dad3,3);
  mall(api,k);
  arrivalRings(k);
  for(const s of side){
   const cx=s*7.34;
   circle(cx,-8.93,1.18,1.18,-.02,6.27,0xbeb3b5,80);
   // Flush frameless side lights at the threshold, leaving the centre open.
   face([s*6.61,-14.9,.09],[s*12.6,-14.9,.09],[s*12.6,-14.9,6.17],[s*6.61,-14.9,6.17],0xe1effb,17);
   rod([s*6.61,-14.9,.09],[s*6.61,-14.9,6.17],.012,0x989eae,5,7);
   circle(cx,-8.93,1.202,1.202,0,.083,0x898580,80,7);
   shadow(cx,-8.93,1.92,1.9,.89);
   for(const z of [2.74,5.98])circle(cx,-8.93,1.184,1.184,z,.008,0x766e66,80);
   for(let j=0;j<10;j++){
    const a=twoPi*j/10+.07, x=cx+1.177*cos(a),y=-8.93+1.177*sin(a);
    rod([x,y,.081],[x,y,6.2],.0055,0x83786e,4)
   }
   // Map only the printed emblems to the round stone piers. The small
   // strips avoid a floating flat label at either edge of a curved wall.
   const mark=(u,v)=>{
    const slope=Math.abs((u-1000)/1250),r=1.192;
    const t=(7.34*slope+8.93)/(1+slope*slope);
    const d=t-sqrt(Math.max(0,t*t-(7.34**2+8.93**2-r*r)/(1+slope*slope)));
    return [s*d*slope,-d,1.7+(742-v)*d/1250]
   };
   const [u,v,U,W]=s>0?[1872,97,1976,514]:[23,103,132,272];
   for(let i=0;i<10;i++){
    const a=lerp(u,U,i/10),b=lerp(u,U,(i+1)/10);
    display('fl1',[mark(a,v),mark(b,v),mark(b,W),mark(a,W)],
        [a/2000,v/1153,b/2000,W/1153],[0,.004,0],0xc2b6ad)
   }
   // Side galleries, planter seats and the rear reception threshold.
   box(s*12.8,-1,.42,20,0,6.24,0xccc0b4);
   for(let i=0;i<6;i++){
    const y=-8.8+i*3.23,x=s*12.5;
    box(x,y,.16,3.07,.22,4.95,0x29465e,0,13);
    box(x,y,.24,.075,0,6.18,0xa7a29d,0,7);
    box(x,y,.29,3.05,3.38,.09,0xb3aba6,0,7)
   }
   for(const y of [-3.8,5.2]){
    box(s*10.21,y,1.4,4.4,.01,.44,0xb1aba2,0,9,0x62584a);
    for(let i=0;i<11;i++)shrub(s*10.2+.36*(rand()-.5),y+3.82*(rand()-.5),.44,1.54,.8+rand()*.82,i%3);
    for(let j=0;j<6;j++)box(s*(9.04+j*.083),y,.075,4.5,.37,.092,0xad8464,0,19);
    for(const d of side)box(s*9.34,y+1.8*d,.48,.14,.008,.37,0x595755);
    shadow(s*9.7,y,1.58,3.39,.7)
   }
   box(s*7.4,8.44,11.1,.48,0,6.22,0xc6b9aa);
   for(let i=0;i<33;i++)box(s*(4+i*.223),8.14,.089,.16,0,6.2,0x9e7c5d,0,19);
   box(s*1.4,8.13,2.69,.1,0,5.16,0x17384e,0,13);
   for(const d of side){
    box(s*1.4+d*1.34,8.06,.078,.18,0,5.04,0x989a98,0,7);
    box(s*1.4+d*.164,7.96,.049,.046,.96,1.15,0xc4b498,0,7)
   }
   box(s*1.4,8.05,2.75,.12,3.16,.078,steel,0,7);
   box(s*1.4,8.05,2.75,.12,5.02,1.2,0x444850)
  }
  signage('SPACE ACADEMY',0,7.972,5.64,4.78,.36,pi,white);
  // An accessible desk, slatted base, book display and a pair of monitors.
  box(-5.62,5,4.7,.81,0,.985,0x706458);
  for(let j=0;j<55;j++)box(-7.91+j*.084,4.581,.061,.06,0,.94,0xb39578,0,19);
  box(-5.62,5,4.87,.99,.956,.085,bone);
  box(-5.62,4.556,4.64,.023,.886,.022,white,0,11);
  signage('VISITOR INFORMATION',-5.62,4.534,.57,3,.18,pi,0x322a28);
  for(const x of [-6.91,-4.41]){
   box(x,5.09,.054,.061,1.043,.42,steel);
   box(x,5.09,.73,.085,1.21,.41,charcoal);
   box(x,5.138,.68,.015,1.236,.361,0x4874a7,0,18);
  }
  // Fold-out display stations and laptops on the right side of the hall.
  const station=local(6.26,-8.32,-.25);
  function part(u,v,w,d,z,h,c,m=9){
   const q=station(u,v,z);box(q[0],q[1],w,d,z,h,c,-.25,m)
  }
  for(const s of side)for(const d of side)part(s*.94,d*.27,.047,.047,0,.84,steel,7);
  part(0,0,2.15,.7,.813,.045,0x787773,7);
  for(let i=0;i<3;i++){
   const u=(i-1)*.665;
   part(u,-.24,.05,.056,.858,.75,steel);
   part(u,-.233,.648,.074,1.04,.787,rubber);
   const r=[station(u-.306,-.19,1.806),station(u+.306,-.19,1.806),
            station(u+.306,-.19,1.06),station(u-.306,-.19,1.06)];
   display('fl1',r,[.924,.634,.971,.694],[.001,.004,0]);
   part(u,.07,.37,.247,.861,.022,charcoal);
   part(u,-.043,.366,.026,.877,.213,rubber);
   part(u,-.027,.334,.008,.895,.18,0x536c9c,18);
   for(let j=0;j<5;j++)part(u,.036+j*.023,.294,.016,.884,.005,0x797b80)
  }
  shadow(6.26,-8.32,1.31,.68,.73,-.25);
  robotExhibits(api,k)
 })
}

// A glazed booth looking back across the seating. The monitors show the
// current presentation, and the projectors sit on a raised equipment deck.
function projectionBooth(k,sim,z){
 const {box,face,turn,display}=k;
 const wall=sim?0x28334d:0x65584c, frame=0x596272, glow=sim?0x649bdd:0xffd397;
 const panel=(x,y,b,w,h,col,m=9)=>face([x+w/2,y,z+b],[x-w/2,y,z+b],
    [x-w/2,y,z+b+h],[x+w/2,y,z+b+h],col,m);
 const housing=(x,y,w,d,b,h,c,m=9)=>box(x,y,w,d,z+b,h,c,0,m);
 const bay=1.17,half=bay*3.5;
 // Leave a real opening in the acoustic wall and enclose the recess.
 housing(0,3.72,29.6,.22,0,1.24,wall);
 housing(0,3.72,29.6,.22,2.85,9.99,wall);
 for(const s of side){
  housing(s*(14.8+half)/2,3.72,14.8-half,.22,1.24,1.61,wall);
  housing(s*(half+.053),4.9,.12,2.16,1.23,1.88,0x343d50)
 }
 housing(0,5.96,8.24,.14,1.21,1.94,sim?0x314466:0x675e56);
 housing(0,4.82,8.21,2.34,1.16,.087,charcoal);
 housing(0,4.82,8.21,2.34,3.04,.06,0x5a6271);
 for(let i=-3;i<=3;i++){
  const x=i*bay;
  panel(x,3.555,1.24,bay,1.61,0x347298,17);
  housing(x,5.871,1.121,.028,1.37,1.57,sim?0x37476b:0x796c62);
  housing(x,4.67,.84,.26,3.012,.025,glow,18);
  housing(x,3.705,.91,.036,2.788,.026,glow,18);
  housing(x,3.606,bay,.28,1.196,.061,frame,7)
 }
 for(let i=-3.5;i<=3.5;i++)
  housing(i*bay,3.594,.058,.17,1.237,1.63,frame,7);
 housing(0,3.575,8.28,.16,2.838,.084,frame,7);
 housing(0,3.541,8.28,.108,.133,.059,0x30343c);
 for(let j=-8;j<=8;j++)panel(j*.458,3.607,.204,.012,.963,0x2c2d35);
 for(const s of side){
  // Control monitors and ventilated equipment racks.
  const x=s*1.47;
  housing(x,4.59,1.12,.74,1.24,.146,0x3d424f);
  housing(x,4.72,.074,.08,1.38,.25,steel,7);
  housing(x,4.65,.966,.091,1.522,.588,0x111925);
  const feed=sim?(s>0?[.15,.138,.53,.51]:[.52,.146,.852,.479]):
                 (s>0?[.268,.220,.483,.421]:[.494,.263,.712,.455]);
  display(sim?'flpdf-img109':'fl5',
     [[x+.447,4.602,z+2.07],[x-.447,4.602,z+2.07],
      [x-.447,4.602,z+1.562],[x+.447,4.602,z+1.562]],feed,[0,-.008,0]);
  for(let j=0;j<15;j++){
   const u=x-.424+.06*j;
   panel(u,4.215,1.279,.042,.036,j%4?0x75929c:glow,18);
   panel(u,4.214,1.339,.042,.012,0x1a2239)
  }
  const rack=s*2.29;
  housing(rack,4.83,.56,.76,1.24,1.34,0x1f2a37);
  for(let j=0;j<8;j++){
   const b=1.289+.153*j;
   panel(rack,4.446,b,.505,.132,j%2?0x555d68:0x454751,7);
   panel(rack-.064,4.441,b+.023,.309,.077,0x17223b);
   panel(rack+.144,4.441,b+.044,.081,.029,j%3?0x4ac991:glow,18)
  }
 }
 for(const x of [-3.18,0,3.18]){
  housing(x,4.692,1.016,.92,1.24,.228,0x515767,7);
  housing(x,4.72,.991,1.14,1.468,.66,0x262e3b);
  housing(x,4.69,1.012,1.13,2.128,.056,frame,7);
  for(const s of side)for(let j=0;j<12;j++)
   panel(x+s*.374,4.147,1.551+j*.041,.154,.017,0x78818d,7);
  panel(x,4.148,1.529,.538,.542,0x141924);
  turn((u,v,h)=>[x+u,4.14-v,z+1.802+h],[[0,.229],[.182,.229,frame,7],
    [.193,.215,0x212535],[.205,.19,steel,7],[.219,.157,0x112646,13],
    [.23,.115,0x36507f,13],[.234,.089,0x547eaf,18],[.236,0,sim?0xb3ddff:0xffe1ae,18]],18);
  panel(x-.33,4.147,1.503,.066,.026,0x7ed5ba,18)
 }
}

// The two presentation modes occupy the same theatre. A broad cross-aisle
// offers a level walk above the raked seats. Each row follows the stage arc.
function seating(api,k,sim){
 const {face,box,local,rod,pick}=k;
 const centre=[-.75,-52.8],pitch=1.31,step=.237,aisle=8.73;
 const shell=sim?0x101621:0x141315,seat=sim?0x132c50:0x173449;
 const at=(r,t,z)=>[centre[0]+r*sin(t),centre[1]+r*cos(t),z];
 const level=(r,t)=>aisle-step*(52.8-r)+3.5*Math.max(0,sin(t))**2;
 function chair(r,t,z){
  const [x,y]=at(r,t,z),a=-t;
  const p=local(x,y,a,z);
  const pad=pick([seat,sim?0x102442:0x1b3b4e,sim?0x153053:0x1a3b4c]);
  const rear=pick([0x191619,shell,0x221f23,0x161624]);
  const close=y>-7.1&&Math.abs(x)<11.2,mid=y>-15&&Math.abs(x)<17;
  // The leather shells include the return lip. Seats nearest the aisle
  // have separate bases, armrests, joint pins and piping.
  const back=(u,v,h)=>p(u,v+.17*h,h);
  face(back(-.34,.18,.11),back(.34,.18,.11),back(.32,.18,.996),back(-.32,.18,.996),rear);
  face(back(-.32,.18,.996),back(.32,.18,.996),back(.32,.05,1.025),back(-.32,.05,1.025),pad);
  if(mid){
   face(back(-.32,.05,1.025),back(.32,.05,1.025),back(.32,.036,.31),back(-.32,.036,.31),pad);
   for(const s of side)
    face(back(s*.34,.18,.11),back(s*.32,.18,.996),back(s*.32,.05,1.025),back(s*.34,.036,.31),rear);
   face(back(-.322,.182,.95),back(.322,.182,.95),back(.322,.19,.968),back(-.322,.19,.968),pad)
  }
  if(close){
   const part=(u,v,w,d,h,H,c,m=9)=>{
    let pt=p(u,v,h);box(pt[0],pt[1],w,d,pt[2],H,c,a,m)
   };
   part(0,-.062,.28,.26,0,.39,rubber);
   part(0,-.113,.665,.56,.36,.122,pad);
   for(const s of side){
    part(s*.347,-.029,.052,.52,.265,.34,rear);
    part(s*.347,-.02,.076,.602,.6,.061,pad);
    rod(p(s*.34,.104,.43),p(s*.34,.274,.87),.033,rubber,5)
   }
  }else face(p(-.33,-.38,.45),p(.33,-.38,.45),p(.33,.14,.46),p(-.33,.14,.46),pad);
 }
 const lastRow=24,aisleFront=-1.99,halfWidth=14.8,carpet=sim?0x1d2942:0x443e46;
 for(let i=0;i<=lastRow;i++){
  const r=18.3+i*pitch;
  const start=-Math.min(1.17,Math.asin(Math.min(1,24.4/r))),
        end=Math.min(1.31,Math.asin(Math.min(1,37.3/r)));
  const n=Math.floor((end-start)*r/.78);
  for(let j=0;j<n;j++){
   const a=lerp(start,end,j/n),b=lerp(start,end,(j+1)/n),t=.5*(a+b);
   const z=level(r,t),l=r-pitch*.5,u=r+pitch*.5;
   const stair=Math.abs(t-.37)<.035||Math.abs(t+.342)<.035||Math.abs(t-.98)<.038;
   const h1=level(r,a),h2=level(r,b);
   face(at(l,a,h1),at(l,b,h2),at(u,b,h2),at(u,a,h1),stair?0x574d4c:0x23252d);
   face(at(l,a,h1),at(l,b,h2),at(l,b,h2-.36),at(l,a,h1-.36),shell);
   if(i===lastRow){
    // The rear aisle is straight at the booth and curved at the seats.
    // Reuse the actual row chords, including the rising right-hand rake.
    const A=at(u,a,h1),B=at(u,b,h2);
    if(A[0]<halfWidth&&B[0]>-halfWidth){
     const clip=x=>between(A,B,Math.max(0,Math.min(1,(x-A[0])/(B[0]-A[0]))));
     const left=clip(-halfWidth),right=clip(halfWidth);
     const top=([x,y],dy=0,dz=0)=>[x,y+dy,aisle+dz];
     face(top(left),top(right),[right[0],aisleFront,aisle],[left[0],aisleFront,aisle],carpet);
     face(left,right,top(right),top(left),0x252a31);
     face(top(left,.045,.003),top(right,.045,.003),top(right,.098,.003),top(left,.098,.003),0x8d8c87,7);
     if(j%3===1)face(top(left,.139,.005),top(right,.139,.005),top(right,.163,.005),
                    top(left,.163,.005),sim?0x4878b5:0xb6986c,18)
    }
   }
   if(stair){
    face(at(l+.03,a,h1+.005),at(l+.03,b,h2+.005),at(l+.065,b,h2+.005),at(l+.065,a,h1+.005),sim?0x468df2:0xd9b687,18)
   }else chair(r,t,z);
   if(j===0||j===n-1){
    const q=j?b:a;
    face(at(l,q,0),at(u,q,0),at(u,q,z),at(l,q,z),shell)
   }
  }
 }
 // Carpeted cross-aisle, stepped edge, and the projection booth behind it.
 box(0,(aisleFront+4.05)/2,halfWidth*2,4.05-aisleFront,0,aisle,0x252a31,0,9,carpet);
 projectionBooth(k,sim,aisle);
 for(const s of side){
  box(s*11.4,3.572,1.76,.18,aisle,2.55,0x1a222e);
  box(s*11.4,3.466,1.79,.05,aisle+2.53,.06,0x54c7a0,0,18);
  api.signage('EXIT',s*11.4,3.421,aisle+2.77,.48,.14,pi,0x91efcd);
  for(let i=0;i<60;i++){
   const x=s*(4.45+i*.094);
   box(x,3.56,.045,.09,aisle,3.53,sim?0x253451:0x816953,0,19)
  }
 }
 for(let i=-16;i<=16;i++)
  box(i*.84,1.2,.018,4.8,aisle+.002,0,0x534b54);
 for(const s of side){
  const outer=18.3+(lastRow+.5)*pitch;
  const end=centre[1]+sqrt(outer*outer-(s*13.4-centre[0])**2);
  box(13.4*s,(end+3.72)/2,.15,3.72-end,aisle,6.7,sim?0x26304a:0x4d4749);
  for(let i=0;i<16;i++){
   const y=lerp(end,3.72,(i+.5)/16);
   box(13.298*s,y,.06,(3.72-end)/16-.024,aisle+.38,4.81,
       sim?0x3b4664:0x705c51,0,19)
  }
  for(let i=0;i<6;i++)box(s*13.26,-1.4+i*.93,.16,.23,aisle+.18,.053,sim?0x265ea7:0xffbc6b,0,18)
 }
}

function theatre(api,simulation){
 const k=kit(api,81022),sim=simulation;
 const {rand,box,face,rod,circle,ribbon,display,plaque}=k;
 const f=sim?603:1245,W=sim?956:2000,H=sim?577:1125,vanish=sim?225:440;
 const wall=(t,z,r=1)=>[10+41*r*sin(t),-29-42.8*r*cos(t),z];
 const screenUV=([x,y,z])=>[.5+f*x/(-y*W),(vanish-f*(z-10.36)/(-y))/H];
 const ceiling=21.58,oak=sim?0x16213a:0x373630,shell=sim?0x101c34:0x292929;
 const ta=sim?-1.357:-1.137,tb=sim?.671:.366;
 api.withFinish(9,()=>{
  circle(10,-29,41.3,43,-.19,.19,0x112531,144,9,sim?0x0b2648:0x48656b);
  if(!sim)mall(api,k,true);
  // Acoustic shell behind and around the seating.
  const n=112;
  for(let i=0;i<n;i++){
   const a=lerp(tb,ta+twoPi,i/n),b=lerp(tb,ta+twoPi,(i+1)/n);
   face(wall(a,0),wall(b,0),wall(b,ceiling),wall(a,ceiling),
       mix(oak,shell,rand()*.72));
   rod(wall(a,.04,.999),wall(a,ceiling,.999),.022,0x191b27,4);
   for(let j=1;j<4;j++)
    face(wall(a,5.3*j,.999),wall(b,5.3*j,.999),
      wall(b,5.3*j+.038,.999),wall(a,5.3*j+.038,.999),0x222331)
  }
  for(const t of [ta,tb])rod(wall(t,0),wall(t,ceiling),.118,steel,8,7);
  // A recessed coffered lid with radial dividers, stepped vent grilles,
  // and pin spots set into three concentric black lighting tracks.
  circle(10,-29,41.55,43.26,ceiling+.04,0,oak,128);
  for(const [r,R,color] of [[.21,.218,rubber],[.308,.317,rubber],[.454,.464,rubber],
        [.473,.717,sim?0x263049:0x60574b],[.721,.986,sim?0x111e35:0x5a5653],
        [.987,1.003,0x72695e]]){
   ribbon(u=>[wall(u*twoPi,ceiling,r),wall(u*twoPi,ceiling,R)],128,color)
  }
  for(let i=0;i<140;i++){
   const a=twoPi*i/140;
   rod(wall(a,ceiling-.025,.726),wall(a,ceiling-.025,.993),.035,
       i%4?0x595651:0xa69c88,4);
   if(i%4===0)rod(wall(a,ceiling-.02,.476),wall(a,ceiling-.02,.715),.046,0x322e2c,4)
  }
  for(let j=0;j<14;j++){
   const r=.729+j*.018;
   ribbon(u=>[wall(u*twoPi,ceiling-.031,r),wall(u*twoPi,ceiling-.031,r+.0016)],96,0x77706a)
  }
  for(let i=0;i<30;i++)for(const r of [.214,.313,.459]){
   const [x,y]=wall(i*twoPi/30,0,r);
   circle(x,y,.064,.064,ceiling-.052,0,0xe3e8ec,8,10)
  }
  if(sim){
   // The show is projected on the curving auditorium wall and an overhead
   // return of the same screen. Preserve continuity over the fold by
   // projecting each surface vertex back to the original camera.
   const mapping=(corners,offset)=>{
    // Crop the lower margin to the projected artwork above the stage.
    const uv=corners.map(screenUV).map(([u,v])=>[Math.max(.0001,Math.min(u,.9999)),Math.max(.001,Math.min(v,.519))]);
    plaque('flpdf-img109',corners,uv,offset,0x092242)
   };
   const n=32;
   for(let i=0;i<n;i++){
    const a=lerp(ta,tb,i/n),b=lerp(ta,tb,(i+1)/n);
    const top=ceiling-.13;
    const L=wall(a,top),R=wall(b,top);
    mapping([L,R,wall(b,.29),wall(a,.29)],[0,.042,0]);
    face(wall(a,0),wall(b,0),wall(b,.3),wall(a,.3),0x3a8fe7,18);
    rod(wall(a,.32),wall(b,.32),.055,0x99e9ff,6,10);
    const over=(t,v)=>{
     const p=wall(t,top);
     // Continue the projection onto the barrel above the stage.
     return [p[0]*v,p[1]*v,top]
    };
    const end=t=>{
     const p=wall(t,top),u=screenUV(p)[0];
     const lip=29+14*Math.min(1,Math.max(0,Math.abs(u-.66)-.115)*4);
     return Math.min(.99,Math.max(.40,lip/(-p[1])))
    };
    for(let j=0;j<3;j++){
     const pa=lerp(1,end(a),j/3),pb=lerp(1,end(b),j/3),
           qa=lerp(1,end(a),(j+1)/3),qb=lerp(1,end(b),(j+1)/3);
     mapping([over(a,qa),over(b,qb),over(b,pb),over(a,pa)],[0,0,-.026])
    }
   }
  }else{
   // Open launch window. The sill tracks the building's curved perimeter.
   ribbon(u=>[wall(lerp(ta,tb,u),.064,.963),wall(lerp(ta,tb,u),.064,1.008)],68,0xaaa59d);
   ribbon(u=>[wall(lerp(ta,tb,u),.076,.965),wall(lerp(ta,tb,u),.076,.968)],68,0xffeac9,18);
   // Launch, antenna and countdown displays on the left return wall.
   const panel=(u,v,d)=>[(u-1000)*d/f,-d,10.36+(440-v)*d/f];
   const rect=(x,y,X,Y,d,D)=>[panel(x,y,d),panel(X,y,D),panel(X,Y,D),panel(x,Y,d)];
   for(const [x,y,X,Y,d,D,crop] of [[-25,305,62,526,34,36],
       [65,317,258,512,36,43,[.088,.382,.127,.449]],[66,530,256,578,36,43]]){
    const p=rect(x,y,X,Y,d,D);
    display('fl5',p,crop??[Math.max(0,x)/2000,y/1125,X/2000,Y/1125],[.017,.03,0]);
    for(let j=0;j<4;j++)rod(p[j],p[(j+1)%4],.068,0x1a202b,4)
   }
   const plaquePoints=rect(1503,198,1659,504,54.7,53.5);
   display('fl5',plaquePoints,[.752,.178,.828,.445],[0,.052,0]);
   for(let j=0;j<4;j++)
    rod(plaquePoints[j],plaquePoints[(j+1)%4],.062,0xc1a56d,5);
   for(let j=0;j<=1;j++){
    const p=plaquePoints[j];rod(p,[p[0],p[1],ceiling],.021,steel)
   }
  }
  const point=(u,v,z=0)=>[lerp(29.05,35.56,u),-51.9+2.9*u+.087*sin(11*u+3*v)+z,
                              21.29-v*14.05-.19*cos(pi*u)];
  flag(api,k,point,sim);
  rod(point(0,0),point(1,0),.064,steel,6,7);
  for(const a of [0,1]){
   let q=point(a,0);rod(q,[q[0],q[1],ceiling],.025,steel)
  }
  // Suspended communications exhibit to the right of the flags.
  const dish=k.local(36.58,-47.2,-.31);
  for(let i=0;i<4;i++){
   const q=dish(i*1.08,.2,14.81);box(q[0],q[1],1.08,1.26,14.8,1.1,
      i%2?0x807974:0xbdb8b0,.45,7);
   rod(dish(i*1.08,0,15.88),dish(i*1.08,0,ceiling),.016,steel)
  }
  const cone=(t,r)=>dish(-.7-r*r*.49,1.26*r*cos(t),15.88+1.26*r*sin(t));
  for(let i=0;i<20;i++){
   const a=twoPi*i/20,b=twoPi*(i+1)/20;
   face(cone(a,.013),cone(b,.013),cone(b,1),cone(a,1),0xe8decf,7);
   rod(cone(a,1),cone(b,1),.034,steel,4,7);
   if(i%5===0)rod(cone(a,1),dish(-2.06,0,15.88),.031,steel)
  }
  // Continuous ellipsoidal dais with stepped lips, a glowing edge and a
  // recessed pool of light at the front of the stage.
  for(let i=0;i<5;i++){
   const z=i*.18,w=15.25-i*.365,d=12.74-i*.321;
   circle(-.75,-52.8,w,d,z,.18,sim?0x0b223a:0x1c3540,88,9,i===4?(sim?0x174360:0x729194):0x233b46);
   if(i===3||i===4)circle(-.75,-52.8,w+.019,d+.019,z+.13,.023,
      sim?0x2173a8:0x93afb1,88,18)
  }
  // The panel closest to the open window or the blue simulation display
  // receives the strongest wash. The stage remains a full elliptical solid.
  const span=t=>Math.sqrt(Math.max(0,1-t*t));
  for(let i=0;i<54;i++){
   const p=(j,s)=>{
    const t=j/27-1;
    return [-.75+13.77*t,-52.8+s*11.38*span(t),.907]
   };
   const light=Math.sin((i+.5)*pi/54)**.71*(1-i/79);
   face(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),
        sim?mix(0x0e426a,0x357ea8,light):mix(0x374d58,0xccdbd9,light))
  }
  if(sim)circle(-7.6,-53.65,1.98,1.95,.914,0,0x71a7bb,50,18);
  for(let i=0;i<24;i++){
   const t=twoPi*i/24;
   circle(-.75+16.1*cos(t),-52.8+13.5*sin(t),.069,.069,.011,.018,0x8fcbdf,8,18)
  }
  seating(api,k,sim)
 })
}

// Aviation exhibition. Two offset arches have separate front trusses and a
// barrel roof behind them. The exhibition spills out onto the entrance plaza.
function hangarShell(api,k){
 const {box,mat,rod,face,circle,rand}=k;
 const {signage}=api;
 const profile=u=>21.4-15.74*((u-7.8)/30.2)**2;
 const arch=(s,u,d,h=0)=>[s*u,-d,profile(u)+h];
 for(const s of side){
  const sunlit=s<0;
  const warm=sunlit?0xf1cfab:0xb1a098,brushed=sunlit?0xc5af98:0x998b84,web=sunlit?0x8f817a:0x776e69;
  const trim=sunlit?0xffe1c5:0xbfb4ae;
  // Hollow triangulated end trusses. Each diagonal is a separate member.
  for(let j=0;j<2;j++){
   const d=54+j*4.9;
   const p=(t,z=0,b=0)=>arch(s,1.02+t*36.88,d+b,z-j*.84);
   for(let i=0;i<36;i++){
    const a=i/36,b=(i+1)/36;
    for(const z of [0,-2.33]){
     face(p(a,z),p(b,z),p(b,z,1.18),p(a,z,1.18),z===0?warm:0x837569);
     rod(p(a,z),p(b,z),.143,trim,6);
     rod(p(a,z,1.18),p(b,z,1.18),.124,brushed,5);
     rod(p(a,z),p(a,z,1.18),.07,warm,4)
    }
    rod(p(a),p(a,-2.33),.053,warm,5);
    rod(p(a),p(b,-2.33),.046,trim,4);
    rod(p(b),p(a,-2.33),.046,warm,4);
    rod(p(a,0,1.18),p(b,-2.33,1.18),.049,web,4);
    if(i%2===0)rod(p(a),p(a,-2.33,1.18),.057,brushed,5);
    if(j===0){
     face(p(a,-.05,1.17),p(b,-.05,1.17),p(b,-.84,4.91),p(a,-.84,4.91),
         i%2?brushed:mix(brushed,web,.16));
     rod(p(a,-.08,1.17),p(a,-.9,4.9),.058,trim,5)
    }
   }
   rod(p(0),p(0,-2.3),.11,bone);
   rod(p(1),p(1,-2.3),.12,bone)
  }
  // The inner roof and the return wall close the hall behind the exhibits.
  for(let j=0;j<28;j++){
   const a=j*37.94/28,b=(j+1)*37.94/28;
   const p=(u,d,h=-.99)=>arch(s,u,d,h);
   face(p(a,60),p(b,60),p(b,119),p(a,119),
       mix(0x665c5e,sunlit?0xab9588:0x8f8181,.44+.37*rand()));
   rod(p(a,59.89,-1.1),p(a,119,-1.1),.065,0xbdb3ab,5);
   face(p(a,119),p(b,119),[s*b,-119,.025],[s*a,-119,.025],0x6a6463);
   for(let i=1;i<=7;i++){
    const q=59+i*7.45;
    rod(p(a,q,-1.23),p(b,q,-1.23),.107,0x86796e,5);
    rod(p(a,q,-2.6),p(b,q,-2.6),.109,0x948275,5);
    rod(p(a,q,-1.23),p(b,q,-2.6),.077,0xb4a092,4);
    if(j%4===1)rod(p(a,q,-2.78),p(b,q,-2.78),.073,0xffedd8,6,10)
   }
  }
  box(s*37.88,-89.4,.19,59.4,0,4.8,0xb3aaa3);
  for(let i=0;i<9;i++){
   const y=-59.7-7.23*i;
   box(s*37.38,y,.49,.52,0,6.74,brushed,0,7);
   box(s*37.71,y-3.22,.27,6.25,1.07,2.69,0x6087a6,0,13);
   box(s*37.4,y-3.22,.28,6.25,1.9,.077,pearl)
  }
  for(const x of [34.9,37.1]){
   box(s*x,-56.6,.53,5.3,0,5.7,0xa49b94,0,7);
   box(s*x,-56.6,1.5,5.46,.02,.44,0xc0b8aa)
  }
 }
 // Banner spans the spine, behind the gap at the crest.
 const flagPoint=(u,v,z=0)=>[-3.14+5.91*u,-65.5+.138*sin(u*15+v)+z,
                        18.63-9.73*v-.057*cos(u*twoPi)];
 flag(api,k,flagPoint);
 rod(flagPoint(0,0),flagPoint(1,0),.058,steel,6,7);
 for(let x of [-3.04,2.66])rod([x,-65.57,18.54],[x,-65.57,20.1],.026,rubber);
 for(let x=-3;x<=3;x++){
  box(x*6.02,-118.78,5.85,.31,.022,8.84,0x424654);
  for(let j=0;j<6;j++)box(x*6.02,-118.57,5.76,.027,j*.87+2,.065,0x9fa6a5)
 }
 signage('FLIGHT EXHIBITION',0,-118.4,11.43,20,1.3,0,0xe9e1d6);
 // Broad expansion joints run uninterrupted down the central walking aisle.
 mat(0,-47.8,241,202,-.15,0x979592);
 for(let j=-3;j<24;j++)
  mat(0,-5.5*j,108,5.5,0,mix(0xc5bec2,0x8e898e,Math.min(1,Math.max(0,(j-8)/9))),3);
 for(let i=-12;i<=12;i++)
  mat(i*3.75,-54,.019,140,.006,0x8c8886);
 // Cut transverse joints at the uninterrupted longitudinal seams.
 for(let i=-2;i<=28;i++){
  let left=-54;
  for(let j=-12;j<=13;j++){
   const right=j===13?54:3.75*j-.0095;
   mat((left+right)/2,-4.21*i,right-left,.021,.006,0xa29d97);
   left=3.75*j+.0095;
  }
 }
 for(const x of [-.76,.76])mat(x,-50,.022,131,.009,0xa5a0a2);
 for(const s of side){
  mat(s*5.24,-51,.066,124,.01,0xf4eee6);
  for(let i=0;i<11;i++)circle(s*5.24,-8.19*i,.095,.095,.012,.012,0xf5e2bc,8,18);
  for(let i=0;i<9;i++)box(s*4.67,-7.36-i*3.88,.21,2.1,.011,.002,0xdfd2c7)
 }
}

function turbines(api,k){
 const {box,rod,turn,face,shadow,local}=k;
 for(const [x,y,a,r] of [[-4.39,-8.26,.29,.394],[4.65,-9.78,-.55,.401],
       [-9.76,-22.73,.38,.826],[14.79,-47.55,-.33,1.3]]){
  const q=local(x,y,a,r*2.03);
  const p=(u,v,z)=>q(u*r,v*r,z*r);
  shadow(x,y,1.79*r,2.21*r,.71,a);
  box(x,y,3.62*r,3.78*r,.016,.682*r,white,a,9,pearl);
  box(x,y,3.72*r,3.82*r,.022,.117*r,0x828996,a,7);
  box(x,y,2.47*r,2.58*r,.72*r,.429*r,0x4d5158,a,7);
  turn(p,[[-1.33,0],[-1.33,.63,steel],[-.91,.83,steel,7],[-.62,.96,steel],
    [.75,1.04,0xdeddd9,7],[1,.99,pearl,7],[1.07,.94,white,7],
    [1.08,.885,0xbabbbf,7],[.921,.84,charcoal],[.648,.84,0x1e232b],
    [.605,.57,0x191b1e],[.608,.134,0x0f141a],[.66,0,0x161b21]],32);
  for(let i=0;i<27;i++){
   const a=i*twoPi/27;
   const b=(r,t,v)=>p(r*cos(a+t),v,r*sin(a+t));
   face(b(.18,0,.82),b(.51,.19,.94),b(.5,.357,.78),b(.17,.19,.72),
       0x434b55,7);
   face(b(.51,.19,.94),b(.834,.254,.86),b(.83,.422,.76),b(.5,.357,.78),
       0x343941,7);
   rod(b(.18,0,.827),b(.51,.19,.946),.0095*r,0xc9cac5,4);
   rod(b(.51,.19,.946),b(.834,.254,.866),.0095*r,0x9c9f9e,4)
  }
  turn(p,[[.64,.213],[.98,.209,0x4a5059,7],[1.21,.084,pearl,7],[1.23,0,steel]],16);
  for(let j=0;j<4;j++)
   turn(p,[[-1.13+j*.114,.82+j*.032],[-1.075+j*.114,.83+j*.032,j%2?steel:charcoal,7]],16);
  for(const s of side)rod(p(s*.88,.8,-1.27),p(s*.7,.36,-.59),.074*r,steel,6,7);
  const tag=p(0,1.89,-1.665);
  api.signage('PROPULSION',...tag,1.87*r,.268*r,a,navy)
 }
}

function aircraftGallery(api,k){
 const {turn,local,shadow,rod,face,ball}=k;
 const {connect,withFinish}=api;
 function wheel(p,u,v,r,w){
  const hub=(x,y,z)=>p(u+y,v+x,r+z);
  turn(hub,[[-w,0],[-w,.88*r,0x292830],[-w*.78,r,rubber],[w*.78,r,0x20212a],
   [w,.84*r,rubber],[w,.51*r,0x3b3a41],[w*1.03,.426*r,steel,7],[w*1.061,0,0xc2bfb7,7]],13);
  const feet=p(u,v,.015);shadow(feet[0],feet[1],r*.93,r*1.7,.96)
 }
 // A low, swept civil research demonstrator. Its wheels and undercarriage
 // sit clear of the floor, with tricycle gear and a raised dorsal bubble.
 const p=local(.69,-13.52,.132);
 const ring=(v,rx,z,rz)=>Array.from({length:24},(_,i)=>{
  const t=i*twoPi/24;
  return p(rx*cos(t),v,z+rz*sin(t))
 });
 const sections=[[-3.6,.042,1.01,.022],[-2.7,.2,1.04,.086],[-1.96,.24,1.08,.128],
    [-.83,.593,1.093,.223],[.22,.81,1.138,.259],[.89,.62,1.151,.258],
    [1.372,.498,1.148,.194],[1.52,.39,1.143,.143],[1.565,.35,1.132,.139]];
 for(let i=1;i<sections.length;i++)
  withFinish(7,()=>connect(ring(...sections[i-1]),ring(...sections[i]),i===8?steel:0x9faaa9));
 turn((u,v,h)=>p(u*1.87,v,h+1.132),[[1.567,.139],[1.595,.127,charcoal],
       [1.606,.116,steel,7],[1.61,0,0x131920]],20);
 ball(p(0,.12,1.27),.461,.89,.33,0x243343,18,7,13);
 for(let i=0;i<14;i++){
  const arc=j=>p(.474*cos(j*pi/14),.202,1.268+.34*sin(j*pi/14));
  rod(arc(i),arc(i+1),.013,0x91969a,5,7)
 }
 shadow(.69,-13.52,3.47,2.69,.55,.132);
 for(const s of side){
  // Airfoil sections give the leading edge its highlight even from below.
  const foil=(r,chord,d,z)=>{
   const tip=[[.54,0],[.46,.018],[.31,.043],[.08,.051],[-.48,.008],[-.53,0],[-.31,-.018],[.4,-.015]];
   return tip.map(([v,h])=>p(r*s,d+chord*v,z+h*chord))
  };
  const wings=[[.27,3.42,-.39,1.075],[.94,2.44,-.56,1.074],[2.66,.786,-1.11,1.13],
               [3.16,.313,-1.36,1.163],[3.36,.037,-1.491,1.17]];
  for(let i=1;i<wings.length;i++){
   withFinish(7,()=>connect(foil(...wings[i-1]),foil(...wings[i]),i===4?0x697781:0xb3b6aa));
   rod(p(wings[i-1][0]*s,wings[i-1][2]+.52*wings[i-1][1],wings[i-1][3]),
       p(wings[i][0]*s,wings[i][2]+.52*wings[i][1],wings[i][3]),.011,0xd4d5d1,5,7)
  }
  const A=p(s*1.179,-.82,.148),B=p(s*1.156,-.85,1.12);
  rod(A,B,.034,0xe1d6cb,8,7);
  rod(p(s*1.161,-.815,.38),p(s*.57,-.61,1),.021,steel);
  wheel(p,s*1.23,-.82,.145,.047);
  wheel(p,s*1.123,-.82,.145,.047);
  wheel(p,s*.063,1.23,.126,.047);
  rod(p(s*.019,1.23,.133),p(s*.019,1.018,1.009),.022,steel,6,7);
  rod(p(s*.012,1.167,.36),p(s*.12,.455,.972),.015,0x7c7b76,5)
 }
 // Three different-sized passenger demonstrators with cockpit glazing,
 // cabin windows, under-wing nacelles and blue empennages.
 function transport(x,y,a,s,paint,accent){
  const q=local(x,y,a),p=(u,v,z)=>q(s*u,s*v,s*z);
  const tube=(u,v,w)=>p(u,v,2.34+w);
  const body=[[-14.57,0],[-13.76,.316,paint],[-11.11,.704,paint],[-9.23,1.18,paint],
    [-6.44,1.282,paint],[-1.07,1.282,paint],[2.27,1.282,paint],[3.21,1.14,paint],
    [4.124,.879,paint],[4.74,.515,paint],[4.93,.25,paint],[5.01,0,paint]];
  turn(tube,body,24);
  for(const sgn of side){
   const f=(u,v,h)=>p(u*sgn,v,h);
   const cabin=(t,v,z)=>f(1.286*Math.sin(t),v,2.34+1.286*Math.cos(t)+z);
   for(let i=0;i<19;i++){
    const v=1.976-i*.431;
    face(cabin(1.123,v,.009),cabin(1.123,v-.178,.009),
         cabin(1.31,v-.178,.014),cabin(1.31,v,.014),0x193349,13);
   }
   for(let i=0;i<6;i++){
    const t=i*.228;
    const glass=(t,h,v,r)=>f(r*sin(t),v+.31*cos(t),2.34+h*cos(t));
    face(glass(t,.59,4.26,.86),glass(t+.201,.59,4.26,.86),
         glass(t+.201,.866,3.75,.931),glass(t,.866,3.75,.931),0x254155,13)
   }
   const wing=(r,back,front,z,thickness)=>[
    f(r,front,z),f(r,front-.23,z+thickness),f(r,back,z+.04),f(r,front-.24,z-thickness*.44)
   ];
   withFinish(7,()=>{
    connect(wing(.95,-6.11,-1.44,1.78,.26),wing(6.44,-6.68,-4.63,2.3,.127),pearl);
    connect(wing(6.44,-6.68,-4.63,2.3,.127),wing(9.12,-7.32,-6.59,2.77,.063),0xc8ccd1);
    connect(wing(.34,-13.56,-10.98,2.6,.132),wing(3.37,-14.36,-13.33,3.19,.034),pearl)
   });
   face(f(9.12,-7.32,2.77),f(9.12,-6.59,2.77),f(9.31,-6.99,3.47),f(9.31,-7.31,3.43),accent);
   const power=(u,v,h)=>f(3.17+u,v,1.318+h);
   turn(power,[[-4.64,.27],[-3.3,.69,steel,7],[-1.67,.729,paint],[-1.46,.675,pearl,7],
    [-1.454,.602,steel,7],[-1.487,0,0x252a2e]],16);
   rod(f(3.19,-3.37,1.39),f(3.19,-3.56,2.03),.202*s,steel);
   for(const [u,v,r] of [[.078,2.434,.167],[1.483,-4.117,.303]]){
    rod(f(u,v,r*.79),f(u,v,1.65),s*.05,steel,6,7);
    wheel(p,sgn*u,v,r,.075)
   }
   face(f(.056,-10.22,3.07),f(.056,-13.61,2.53),f(.056,-14.167,6.132),f(.056,-13.207,6.163),accent);
   rod(f(.079,-13.59,4.01),f(.079,-13.79,5.69),.041*s,white)
  }
  const mid=p(0,-3,0);
  shadow(mid[0],mid[1],s*2.94,s*10.73,.65,a)
 }
 transport(0,-69.2,0,1.29,white,navy);
 transport(22.82,-44.6,1.348,1.29,0xfbf6ec,0x234677);
 transport(-13.1,-29.5,-1.47,.907,0x6d7e86,0x263e57);
 transport(-15.22,-21,-1.009,.705,white,0x964433);
 transport(17.61,-86.12,.32,1.03,0xe7e3db,blue)
}

function exhibition(api){
 const k=kit(api,484913);
 const {box,rod,mat,face,circle,display,shadow}=k;
 const {signage}=api;
 api.withFinish(9,()=>{
  hangarShell(api,k);
  aircraftGallery(api,k);
  turbines(api,k);
  // Suspended exhibitor signs, staggered portals and the visitor desks.
  const f=394, toPlan=(u,v,d)=>[(u-231.5)*d/f,-d,1.72+(245-v)*d/f];
  function stand(u,v,w,h,d,title,bg,ink,leg=0){
   const [x,y,z]=toPlan(u,v,d),width=w*d/f,height=h*d/f;
   box(x,y,width,1.09,z-height/2,height,bg);
   box(x,y,width+.075,1.17,z+height/2,.064,pearl,0,7);
   box(x,y,width,1.09,z-height/2-.036,.032,0xd7dddf,0,10);
   signage(title,x,y+.563,z,.78*width,.466*height,0,ink);
   const xx=x+leg*(width*.5-.29);
   box(xx,y,.54,.62,.022,z-height/2,bg);
   box(xx,y+.327,.47,.036,.32,z-height*.77,ink);
   shadow(xx,y,1.33,1.51,.62);
   box(x,y-.58,width*.74,1.4,.018,1.061,0xecebea);
   box(x,y-.58,width*.754,1.45,1.069,.085,steel,0,7);
   box(x,y+.13,width*.65,.015,.229,.542,ink);
   signage(title,x,y+.153,.51,width*.51,.199,0,bg);
   for(let j=-1;j<=1;j++){
    box(x+j*.73,y-.34,.38,.27,1.17,.033,charcoal);
    box(x+j*.73,y-.49,.39,.04,1.21,.207,0x243f66,0,18)
   }
  }
  stand(132,203,43,12.3,36.21,'ROCKET LAB',0x111526,white,1);
  stand(186,218,34,9.5,43.1,'HERMEUS',0xe4e6e5,blue,-1);
  stand(325,205,38,13.4,36.25,'Vast',0xf2f1ef,0x203c56,-1);
  stand(283,218,28,9.4,49.12,'AEROSPACE',0x11192a,white,1);
  stand(199,232,20,6,74.52,'RESEARCH',navy,white,-1);
  stand(331,234,23,6.12,65.6,'FLIGHT LAB',white,0x973c25,1);
  const corners=[toPlan(411,182,28),toPlan(430,182,28),toPlan(430,243,28),toPlan(411,243,28)];
  box((corners[0][0]+corners[1][0])/2,-28.16,1.41,.31,0,corners[0][2]+.08,white);
  display('flpdf-img106',corners,[411/463,182/367,430/463,243/367],[0,.012,0]);
  // Low interpretive labels, exhibit rails and the entrance check-in canopy.
  for(const s of side){
   for(let j=0;j<7;j++){
    const y=-19-j*6.8,x=s*(4.27+j*.47);
    circle(x,y,.209,.209,.013,.046,steel,12,7);
    rod([x,y,.05],[x,y,.932],.029,steel,7,7);
    if(j>0)for(let i=0;i<9;i++){
     const q=t=>[x-s*.47*t,y+6.8*t,.86-.18*sin(t*pi)];
     rod(q(i/9),q((i+1)/9),.021,navy)
    }
   }
   for(const y of [-9.1,-15.4,-28,-37,-68.3,-77.9]){
    const x=s*(y<-45?5.4:3.73);
    const p=(u,v)=>[x+u,y+v,.98-.47*v];
    rod([x,y,0],[x,y,.981],.035,steel,6,7);
    circle(x,y,.192,.192,.032,.023,steel,14,7);
    face(p(-.275,-.18),p(.275,-.18),p(.275,.18),p(-.275,.18),navy);
    for(let i=0;i<5;i++){
     const v=-.084+.041*i;
     face(p(-.218,v).map((x,j)=>j===2?x+.003:x),p(.073+i*.023,v),
        p(.073+i*.023,v+.009),p(-.218,v+.009).map((x,j)=>j===2?x+.003:x),pearl)
    }
   }
   for(let i=0;i<3;i++){
    const x=s*(1.8+i*3.09);
    box(x,4.52,2.83,.84,.021,1.027,0xe7e3df);
    box(x,4.52,2.92,.9,1.036,.091,navy);
    box(x,4.064,2.57,.037,.22,.66,blue);
    signage('REGISTRATION',x,4.037,.56,1.91,.17,pi,white);
    rod([x-1.34,4.78,0],[x-1.34,4.78,3.6],.055,steel);
    box(x,4.78,.54,.067,1.279,.33,0x2b3953)
   }
   box(s*4.78,4.36,9.6,3.64,3.39,.18,0xf4f2e6);
   mat(s*4.78,4.36,9.6,3.64,3.383,0xd0d9dc);
   box(s*4.78,4.36,9.61,3.7,3.5,.47,navy);
   signage('SPACE ACADEMY',s*4.78,2.49,3.743,4.45,.3,pi,white);
  }
 })
}

export const rooms=[
 {site:'fl',photo:1,title:'Arrival hall',eye:[0,0,1.7],target:[0,-20,1.7],
  fov:focal(2000,1250),shift:742/576.5-1,fill:1.12,sun:35,
  floor:0,ceiling:6.17,bounds:[-12.04,-16.25,12.04,7.57],build:arrival},
 {site:'fl',photo:3,title:'Launch auditorium',eye:[0,0,10.36],target:[0,-52.8,10.36],
  fov:focal(2000,1245),shift:440/562.5-1,fill:.73,sun:-15,
  floor:8.73,ceiling:21.23,bounds:[-12.87,-1.46,12.87,3.04],build:api=>theatre(api,false)},
 {site:'fl',photo:7,title:'Hangar exhibition',eye:[0,0,1.72],target:[0,-54,1.72],
  fov:focal(463,394),shift:245/183.5-1,fill:1.13,sun:-33,
  floor:0,ceiling:15.5,bounds:[-26,-114,26,7.72],build:exhibition},
 {site:'fl',photo:8,title:'Spaceflight simulation theater',eye:[0,0,10.36],target:[0,-52.8,10.36],
  fov:focal(956,603),shift:225/288.5-1,fill:.39,sun:-25,
  floor:8.73,ceiling:21.23,bounds:[-12.87,-1.46,12.87,3.04],build:api=>theatre(api,true)}
];
