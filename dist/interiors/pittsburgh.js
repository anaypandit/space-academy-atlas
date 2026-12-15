// Pennsylvania. Interior studies from the four Penn State media-kit views.
// All lengths are metres. The seats, lecterns, partition walls and furnishings
// can be seen from either side, including behind the starting point.
const {cos, sin, abs, PI:pi} = Math, tau=2*pi;
const ink=0x202633, bronze=0xbc945c, chalk=0xf6f4ef, steel=0xb3b5b4;
const white=10, warm=11, metal=7, oak=19, soft=18, matte=9, tinted=13;
const imageSource=i=>'media/pa/origpa'+i+'.webp';
const mix=(a,b,t)=>a+(b-a)*t;

function tools(api) {
  const {tri,quad,axis,slab,flat,connect,disk,arc,azBeam,oval,rnd,marks,withFinish}=api;
  function frame(x=0,y=0,a=0) {
    const p=(u,v,z)=>axis(x,y,u,v,a,z);
    const box=(u,v,w,d,z,h,c,f=matte,angle=0,top=c)=>{
      const [X,Y]=p(u,v,0);
      withFinish(f,()=>{
        slab(X,Y,w,d,z,h,c,a+angle,top);
        if(h>0&&z>.005)quad(...api.rect(X,Y,w,d,a+angle,z),c,.79)
      })
    };
    const rod=(P,Q,r,c,f=matte,n=6)=>withFinish(f,()=>azBeam(p(...P),p(...Q),r,c,n));
    const circle=(u,v,r,z,h,c,f=matte,n=24,d=r)=>{
      const [X,Y]=p(u,v,0);
      withFinish(f,()=>{
        disk(X,Y,r,d,z,h,c,a,c,n);
        if(h>0&&z>.025){
          const low=oval(X,Y,r,d,z,a,n);
          low.forEach((q,i)=>tri([X,Y,z],q,low[(i+1)%n],c,.8))
        }
      })
    };
    // A seat cushion or rolled-edge stone slab, using stitched radiused rims.
    function cushion(u,v,w,d,z,h,r,c,f=matte,tilt=0,m=3) {
      const rad=Math.min(r,w*.49,d*.49),b=Math.min(h*.42,rad*.58);
      function row(t,inset) {
        const ring=[];
        for(let q=0;q<4;q++)for(let i=0;i<=m;i++){
          const theta=(q+i/m)*pi/2;
          ring.push(p(
            u+(q===0||q===3?1:-1)*(w*.5-rad)+(rad-inset)*cos(theta),
            v+(q<2?1:-1)*(d*.5-rad)+(rad-inset)*sin(theta)+tilt*(t/h-.5),
            z+t
          ))
        }
        return ring
      }
      withFinish(f,()=>{
        const layers=[row(0,b),row(b*.26,b*.28),row(b,0),row(h-b,0),row(h-b*.26,b*.28),row(h,b)];
        for(let i=1;i<layers.length;i++)connect(layers[i-1],layers[i],c);
        for(const i of [0,5]){
          const ring=layers[i],center=p(u,v+(i?1:-1)*tilt*.5,z+(i?h:0));
          ring.forEach((q,j)=>tri(center,q,ring[(j+1)%ring.length],c))
        }
      })
    }
    const shade=(u,v,w,d,amount=.4)=>marks.push([...p(u,v,0).slice(0,2),w,d,amount,a]);
    const word=(text,u,v,z,w,h,color=chalk)=>api.signage(text,...p(u,v,z),w,h,a,color);
    const face=(u,v,z,w,h)=>[p(u-w/2,v,z+h/2),p(u+w/2,v,z+h/2),p(u+w/2,v,z-h/2),p(u-w/2,v,z-h/2)];
    return {p,box,rod,circle,cushion,shade,face,word}
  }
  // Screen and sign quadrilaterals are rectified from their own corners.
  function picture(i,points,pixels) {
    const h=i===21?832:720;
    api.screenPanel(imageSource(i),points,pixels.map(([x,y])=>[x/1280,y/h]))
  }
  function pendant(x,y,top,base,r,col=0x221f1c){
    const {circle}=frame(x,y);
    circle(0,0,.009,base,top-base,col,metal,9);
    circle(0,0,r*.29,base+.78*r,.39*r,col,metal);
    let last;
    for(const [width,height] of [[.28,.9],[.5,.7],[.79,.52],[.93,.3],[1,0],[.94,.012],[.77,.28],[.44,.5]]){
      const ring=oval(x,y,r*width,r*width,base+height*r,0,28);
      if(last)withFinish(height===.5?warm:matte,()=>connect(last,ring,height===.5?chalk:col));
      last=ring
    }
    circle(0,0,r*.9,base+.03*r,.01,0xffdda3,warm)
  }
  // Sculpted ceramic pots and bent, ridged leaf blades, including trailing tips.
  function plant(x,y,z,r,h,n=16,planter=0xeee3d5) {
    const {circle,shade}=frame(x,y);
    if(planter){
      const rings=[[.78,0],[.83,.045],[.96,.22],[1,1.35],[1.04,1.42],[1.04,1.51],[.93,1.51],[.92,1.37]];
      let last;
      for(const [w,q] of rings){
        const row=oval(x,y,r*w,r*w,z+r*q,0,20);
        if(last)withFinish(matte,()=>connect(last,row,planter));
        last=row
      }
      circle(0,0,r*.934,z+r*1.38,0,0x443022,matte,18);
      z+=1.38*r;
      shade(0,0,r*1.45,r*1.45,.66)
    }
    for(let i=0;i<n;i++){
      const a=i*2.399+rnd()*.37;
      const s=rnd(),offset=r*(.14+rnd()*.39);
      const length=h*(.33+.68*s),reach=h*(.21+rnd()*.28)*(1.18-s*.62);
      const width=length*(.045+.038*rnd());
      const leaf=[0x30441a,0x496627,0x74862f,0x8da74c,0x54712a,0x435c20][i%6];
      const tip=(t,k)=>axis(x,y,offset+reach*t*t,width*k*sin(pi*t),a,z+length*(t-.25*t**4)-abs(k)*width*.29*sin(pi*t));
      for(let j=1;j<=6;j++)for(const k of [-1,1]){
        const t=(j-1)/6,b=j/6;
        quad(tip(t,0),tip(t,k),tip(b,k),tip(b,0),leaf,k>0?.62:1.13)
      }
    }
  }
  function panelFloor(x0,x1,y0,y1,w,d,palette,f=matte,gap=.006){
    withFinish(matte,()=>flat((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,0x998a7d,0,-.009));
    withFinish(f,()=>{
      let i=0;
      for(let x=x0;x<x1-1e-4;x+=w,i++){
        const u=Math.min(x+w,x1);
        let y=y0;
        for(let j=0;y<y1-1e-4;j++){
          const v=Math.min(y+(f===oak&&!j?d*(.35+.18*(i%4)):d),y1);
          if(v-y>gap)flat((x+u)/2,(y+v)/2,u-x-gap,v-y-gap,palette[Math.floor(rnd()*palette.length)],0,0);
          y=v
        }
      }
    })
  }
  function ceiling(x0,x1,y0,y1,z,col=0xf9f3ea){
    withFinish(matte,()=>flat((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,col,0,z))
  }
  function downlight(x,y,h,r=.075) {
    const {circle}=frame(x,y);
    circle(0,0,r*1.22,h-.021,.019,0xa89b89,metal,16);
    circle(0,0,r,h-.026,.005,0xfff8e0,white,16)
  }
  function deskLamp(x,y,z){
    const {circle,rod}=frame(x,y);
    circle(0,0,.09,z,.02,ink,metal,16);
    rod([0,0,z+.016],[.02,0,z+.38],.01,ink,metal);
    rod([.02,0,z+.38],[.17,0,z+.47],.012,ink,metal);
    pendant(x+.17,y,z+.48,z+.36,.094)
  }
  function device(x,y,z,a,open=true){
    const {box,cushion,shade,p}=frame(x,y,a);
    cushion(0,0,.338,.23,z,.015,.012,0x959490,metal,0,2);
    if(!open)return;
    box(0,-.04,.303,.112,z+.015,.003,0x24242a);
    box(0,.056,.118,.068,z+.015,.002,0xbcbab8,metal);
    for(let j=0;j<5;j++)box(0,-.081+j*.02,.301,.0015,z+.018,.001,0x77767b);
    const vertices=(u,v,h)=>p(u,v-.11-.046*h,z+.01+.209*h);
    const edge=(v,w,b,t)=>[vertices(-w,v,t),vertices(w,v,t),vertices(w,v,b),vertices(-w,v,b)];
    withFinish(metal,()=>connect(edge(-.008,.168,0,1),edge(0,.168,0,1),0xa7a5a1));
    quad(...edge(-.008,.168,0,1),0xb3b2b2);
    quad(...edge(0,.168,0,1),0x17191f);
    withFinish(soft,()=>quad(...edge(.002,.158,.064,.964),0x449acc));
    picture(23,edge(.003,.158,.063,.965),[[316,552],[382,561],[366,610],[298,597]]);
    shade(0,0,.2,.15)
  }
  function bottle(x,y,z){
    const {circle}=frame(x,y);
    circle(0,0,.043,z,.184,0x132338,metal,14);
    circle(0,0,.038,z+.184,.025,0x122237,metal,14);
    circle(0,0,.03,z+.209,.015,steel,metal,14);
    circle(0,0,.031,z+.224,.018,ink,matte,14);
    circle(0,0,.039,z+.003,.009,0x625744,metal,14)
  }
  function book(x,y,z,a,c=0x283648) {
    const {box}=frame(x,y,a);
    for(const b of [0,.031])box(0,0,.23,.165,z+b,.004,c);
    box(0,0,.224,.16,z+.004,.027,0xede2c9);
    box(-.114,0,.006,.165,z,.035,c)
  }
  function sky(lo,hi,top,bottom,colors) {
    // Closely spaced strips blend through the horizon colours. A matte
    // finish keeps daylight from displacing the actual room fixtures.
    const steps=Math.max(120,colors.length*16);
    for(let i=0;i<steps;i++){
      const pos=i/steps*(colors.length-1),j=Math.floor(pos);
      const channel=b=>Math.round(mix((colors[j]>>b)&255,(colors[j+1]>>b)&255,pos-j));
      const tone=(channel(16)<<16)|(channel(8)<<8)|channel(0);
      const z0=mix(bottom,top,i/steps),z1=mix(bottom,top,(i+1)/steps);
      withFinish(matte,()=>quad([...lo,z0],[...hi,z0],[...hi,z1],[...lo,z1],tone,1.2))
    }
  }
  function glassStripe(A,B,z,h,glazed=true) {
    const side=(a,b)=>[...a,b];
    if(glazed)withFinish(17,()=>quad(side(A,z),side(B,z),side(B,z+h),side(A,z+h),0xbddce5));
    const w=Math.hypot(B[0]-A[0],B[1]-A[1]),a=Math.atan2(B[1]-A[1],B[0]-A[0]);
    const {box}=frame(A[0],A[1],a);
    box(0,0,.057,.104,z,h,0x2f3030,metal);
    for(const v of [z,z+h-.064])box(w/2,0,w+.02,.115,v,.064,0x3e3935,metal)
  }
  function ridge(x1,x2,y,base,variation,colors,n=56,factor=1.85) {
    // Layered distant tree line with varying autumn crowns.
    for(let i=0;i<n;i++){
      const x=mix(x1,x2,i/n),u=base+variation*(.3*sin(i*.38)+.15*sin(i*1.4)+.47*rnd());
      const w=(x2-x1)/n*factor;
      const t=y+rnd()*3;
      const c=colors[Math.floor(rnd()*colors.length)];
      const v=(k,z)=>[x+k*w,t,z];
      quad(v(-.72,-4),v(.72,-4),v(.72,u),v(-.72,u),c);
      api.dome(x,t,w,w*.75,w*(.9+rnd()),c,0,u,7,3)
    }
  }
  // Autumn canopy, made of branches and clusters of bent leaves.
  function maple(x,y,z,s){
    const {rod}=frame();
    const level=(a,b,c)=>[x+a*s,y+b*s,z+c*s];
    const branch=(a,b,r)=>rod(level(...a),level(...b),r*s,0x69503b,matte,6);
    branch([0,0,0],[.16,.06,2.71],.088);
    branch([.16,.06,2.71],[.096,.16,4.28],.051);
    for(let i=0;i<17;i++){
      const a=2.398*i,z0=1.5+i*.148,r=(.67+rnd()*.79)*(1.2-i/23);
      const A=[.13,.09,z0],B=[.157+cos(a)*r,.097+sin(a)*r,z0+.57+rnd()*.49];
      branch(A,B,.024);
      for(let j=0;j<6;j++){
        const b=a+rnd()*2-1;
        const C=[B[0]+.41*cos(b),B[1]+.41*sin(b),B[2]+(rnd()-.5)*.81];
        branch(B,C,.009);
        for(let k=0;k<21;k++){
          const h=b-.74+rnd()*1.48,l=k*.298;
          const p=level(C[0]+cos(h)*rnd()*.36,C[1]+sin(h)*rnd()*.35,C[2]+(rnd()-.5)*.46);
          const q=(u,v,H)=>axis(p[0],p[1],s*u,s*v,l,p[2]+H*s);
          quad(p,q(.064,.048,.04),q(.151,0,.004),q(.064,-.048,.02),[0xd79625,0xab8022,0xc7af3b,0xf8c849,0xbb8424,0x9b6720,0xefd861,0xa94717,0xa8a330][Math.floor(rnd()*9)])
        }
      }
    }
  }
  return {...frame(),frame,maple,picture,pendant,plant,panelFloor,ceiling,downlight,deskLamp,device,bottle,book,sky,ridge,glassStripe}
}


// Successive ribs change both span and height. The chancel is a second,
// narrower vault that curves away beyond the illuminated transom.
function chapel(api) {
  const {quad,tri,withFinish,rnd}=api;
  const {box,circle,rod,shade,frame,plant,panelFloor,ceiling}=tools(api);
  const ivory=0xfbf8f1, shell=0xebe3d8;
  panelFloor(-10,10,-13,16,1.24,1.24,[0xe2ddd3,0xdcd8d3,0xeae6dd,0xe8e4dc,0xe2e0db],matte,.003);
  panelFloor(-6,13,-52,-13,1.22,1.22,[0xd9d7d4,0xe1dcd2,0xf3ebdd],matte,.003);
  for(const k of [-1,1]){
    box(k*2.32,2,.016,26,.002,.001,bronze,metal);
    box(k*7.3,2,.19,25,.002,.001,0xc1b3a0);
    for(let j=0;j<15;j++){
      const y=-10+j*1.59;
      const b=frame(k*2.35,y,.05*k);
      b.box(0,0,1.95,.09,.004,.001,j%5?0xece8dc:0xf3eee5)
    }
  }
  function vault(shape,count,slices,thickness) {
    // Stone intrados with light-colored arrises and deeper shaded returns.
    for(let i=0;i<count;i++){
      const u=i/count,v=(i+1)/count;
      for(let m=0;m<slices;m++){
        const r=m/slices,s=(m+1)/slices;
        const c=.5+.5*sin(i*.91+m*.6);
        const surface=(a,b,off,off2,col,f=matte,tint=1)=>withFinish(f,()=>
          quad(shape(a,r,off),shape(a,s,off),shape(b,s,off2),shape(b,r,off2),col,tint));
        const a=mix(u,v,thickness<.2?.727:.63),b=mix(u,v,.81),l=mix(u,v,.86);
        const rear=thickness<.2;
        const dark=rear&&r>.486+.036*u;
        surface(u,a,0,0,rear?dark?0xdedcdd:0xf8f5f0:c>.7?0xf7eee3:shell,matte,.89+.15*c);
        surface(a,b,0,thickness,rear?dark?0xbeb9b9:0xe5d9d2:0xdecfbc,matte,.89);
        surface(b,l,thickness,thickness,dark?0xece6dd:0xfffaed,dark?matte:soft,.96);
        surface(l,v,thickness,0,dark?0xd3d0cf:ivory,matte,1.12)
      }
    }
  }
  const nave=(s,t,r)=>{
    const y=mix(15.5,-11.8,s);
    const span=8.42-5.14*Math.pow(s,7);
    const h=24.7+1.2*cos(s*pi);
    // The first 35 percent is a nearly vertical pier.
    if(t<.175||t>.825){
      const k=t<.175?-1:1,v=(t<.175?t:1-t)/.175;
      return [k*(span-r)*(1-.022*v*v),y,h*.32*v]
    }
    const u=(t-.175)/.65*pi;
    return [-(span*.978-r)*cos(u),y,h*.32+(h*.68-r)*sin(u)]
  };
  vault(nave,57,40,.26);
  const choir=(s,t,r)=>{
    const a=pi*t,h=mix(20.5,4.15,Math.pow(s,.83));
    const y=mix(-12.52,-49,s),cx=5.4*s*s-.92*sin(s*pi);
    return [cx-(3.28-.39*s-r)*cos(a),y,.34+(h-r)*sin(a)]
  };
  vault(choir,52,40,.083);
  // Vertical clerestories on either side of the recessed chancel opening.
  for(const k of [-1,1]){
    for(let i=0;i<40;i++){
      const t=k===1?1:0;
      const hi=n=>n/40*.5;
      const r=n=>k>0?t-hi(n):hi(n);
      withFinish(soft,()=>quad(nave(1,r(i),.001),nave(1,r(i+1),.001),
        choir(0,r(i+1),0),choir(0,r(i),0),0xfff5e3))
    }
    box(k*4.77,-12.45,2.88,.34,.05,19.89,0xfffbef,soft);
    box(k*3.19,-12.38,.115,.3,0,14.36,ivory);
    box(k*6.2,-12.62,4,.46,0,20.4,ivory)
  }
  box(5.4,-49.05,8,.19,0,5.05,0xfff7e9,matte);
  box(0,-11.9,7.23,.98,11.34,.75,shell);
  box(0,-11.36,7.05,.127,11.62,.46,ivory);
  box(0,-11.49,6.45,.06,11.25,.036,0xffe2ba,soft);
  for(let i=0;i<3;i++)box(0,-11.86-.37*i,7.02,.62,.002+i*.114,.115,i===2?ivory:0xd1c5b6);
  box(0,-15.64,6.66,5.77,0,.34,0xf2ede2);
  box(0,-23.07,5.58,9.12,0,.34,0xeee9e0);
  for(let i=0;i<6;i++)box(-.65+i*.34,-27.86-i*.37,4.27,.57,0,.34-.055*i,0xf0ece7);
  // Daylit gallery and recessed doors when looking back down the aisle.
  box(0,15.62,18,.29,.001,26.447,0xf4efe5);
  for(let i=-8;i<=8;i++){
    const height=21.4-abs(i)*.115*i*i*.147;
    box(i*.93,15.44,.86,.19,3.1,height-3.1,0xfff5e2,matte);
    box(i*.93,15.29,.052,.05,3.3,height-3.5,0xede4d4);
    box(i*.93+.427,15.315,.021,.021,3.118,height-3.23,0xffefcd,soft);
    box(i*.93,15.27,.94,.18,3.07,.113,ivory)
  }
  for(const k of [-1,1])for(const j of [-1,1]){
    box(3.46*k+j*.67,15.41,1.31,.23,0,3.05,0xbd9262,oak);
    box(3.46*k+j*.182,15.27,.031,.093,.87,.57,bronze,metal)
  }
  for(const k of [-1,1])for(let i=0;i<15;i++){
    const y=12.69-i*1.226;
    const len=4.21,x=k*(2.29+len/2);
    const b=frame(x,y);
    const tone=i%4?0xc49767:0xc99e74,light=0xe4bb8f,panel=0xae7f52;
    b.shade(0,0,2.59,.65,.43);
    for(const side of [-1,1]){
      const u=(len/2-.046)*side;
      b.box(u,0,.08,.56,.35,.12,tone,oak);
      b.box(u,.207,.081,.085,.009,.91,tone,oak);
      b.box(u,-.205,.079,.073,.01,.43,tone,oak);
      b.box(u,.185,.088,.126,.908,.073,light,oak);
      b.box(u,.247,.044,.006,.51,.359,light,oak);
      b.box(u,-.165,.098,.14,.003,.023,panel,oak)
    }
    b.box(0,.053,.078,.43,.018,.411,tone,oak);
    b.box(0,.097,len-.06,.082,.21,.115,panel,oak);
    b.box(0,-.06,len-.098,.457,.39,.063,tone,oak);
    b.box(0,-.26,len-.126,.03,.403,.036,light,oak);
    b.box(0,-.057,len-.127,.386,.453,.03,0xdec6aa);
    b.box(0,.194,len-.082,.056,.572,.387,tone,oak);
    b.box(0,.189,len-.041,.094,.934,.046,light,oak);
    b.box(0,.245,len-.13,.068,.551,.036,panel,oak);
    for(let j=-2;j<=2;j++){
      b.box(j*.787,.233,.041,.105,.392,.32,0xb78a57,oak);
      if((i*3+j)%4===1){
        b.box(j*.787+.19,.299,.17,.052,.58,.174,0x473829);
        b.box(j*.787+.19,.324,.158,.013,.61,.093,0x615144)
      }
    }
  }
  // Travertine altar, reading stand and single arrangement of branches.
  const altar=frame(-.29,-8.81);
  altar.shade(0,0,1.91,.77,.47);
  altar.box(0,0,2.828,.81,.008,.079,0xafa293);
  altar.box(0,0,2.62,.7,.082,.761,0xe3ddd1);
  altar.box(0,0,2.8,.75,.84,.02,bronze,metal);
  altar.box(0,0,2.98,.96,.865,.116,0xf4eee5);
  for(const k of [-1,1])altar.box(k*1.38,0,.05,.643,.067,.798,ivory);
  altar.circle(-.48,0,.073,.982,.133,0xd3cec5,metal,22);
  altar.circle(-.48,0,.049,1.112,.07,0xd3cec5,metal,18);
  for(let i=0;i<29;i++){
    const a=i*2.399,x=-.48+.32*cos(a)*rnd(),y=.215*sin(a)*rnd(),h=1.41+rnd()*.32;
    altar.rod([-.48,0,1.134],[x,y,h],.005,0x776244,matte,4);
    for(let j=0;j<6;j++){
      const t=.61+j*.07;
      const p=altar.p(mix(-.48,x,t),y*t,mix(1.12,h,t)),b=a+j*1.8;
      const v=(u,v,z)=>api.axis(p[0],p[1],u,v,b,p[2]+z);
      quad(p,v(.024,-.018,.025),v(.061,0,.081),v(.026,.018,.031),j%2?0x71814d:0x889760);
      if(j===5)api.dome(...p.slice(0,2),.017,.017,.023,ivory,0,p[2],6,2)
    }
  }
  const pulpit=frame(2.104,-8.92);
  pulpit.shade(0,0,.55,.46,.63);
  pulpit.box(0,0,.56,.45,.005,.035,bronze,metal);
  pulpit.box(0,0,.517,.39,.04,1.187,0xba8e5c,oak);
  pulpit.box(0,0,.557,.407,1.222,.074,0xd8ac78,oak);
  for(const s of [-1,1])pulpit.box(s*.224,.2,.011,.014,.05,1.174,0xddb17c,oak);
  for(let i=0;i<7;i++)api.lampPool((i%2?1:-1)*1.83,10.12-i*3.27,2.15,.31)
}


// A glazed, pod-shaped carriage, shared with the smaller view outside the
// apartment. Axis X follows the track. The loading platform is on local +Y.
function tram(api,t,x,y,z,a,scale=1,waiting=true) {
  const {quad,connect,withFinish}=api;
  const {p,box,rod,face}=t.frame(x,y,a);
  const v=(u,w,h)=>p(u*scale,w*scale,z+scale*h);
  const b=(u,w,X,Y,h,d,c,f=matte)=>box(scale*u,scale*w,scale*X,scale*Y,z+scale*h,scale*d,c,f);
  const arm=(l,r,width,c,f=metal)=>rod([l[0]*scale,l[1]*scale,z+l[2]*scale],[r[0]*scale,r[1]*scale,z+r[2]*scale],width*scale,c,f);
  const path=[[-3.46,.014],[-3.435,.19],[-3.34,.42],[-3.16,.61],[-2.85,.794],[-2.42,.927],[-1.97,.995],[-1.35,1],[-.4,1],[.32,1],[.96,1],[1.82,1],[2.2,.971],[2.57,.889],[2.92,.772],[3.19,.592],[3.36,.378],[3.44,.18],[3.46,.013]];
  const ring=([s,r],j,extra=0)=>{
    const a=j*tau/36;
    return v(s,(r+extra)*1.282*cos(a),1.27+(r+extra)*1.31*sin(a))
  };
  for(let i=1;i<path.length;i++)for(let j=0;j<36;j++){
    const q=path[i-1],k=path[i],opening=waiting&&q[0]>=-1.35&&k[0]<=.32;
    const side=j>=31||j<4||j>=14&&j<23;
    if(opening&&(j>27||j<7))continue;
    const window=side&&(k[0]<=-1.35||k[0]>2.2||!waiting||j>11&&j<25);
    withFinish(window?tinted:metal,()=>quad(ring(q,j),ring(q,j+1),ring(k,j+1),ring(k,j),
      window?0x284255:j>=24&&j<30?0x565451:0x938d84));
    if([2,4,5,6,7,9,11,13,15,17].includes(i)){
      const line=(u,d)=>ring([k[0]+u,k[1]],j+d,.007);
      if(!(opening&&i===8))quad(line(-.025,0),line(.025,0),line(.025,1),line(-.025,1),0x192433)
    }
    if(j===4||j===31||j===14||j===23){
      arm([q[0],q[1]*1.289*cos(j*tau/36),1.27+q[1]*1.317*sin(j*tau/36)],[k[0],k[1]*1.289*cos(j*tau/36),1.27+k[1]*1.317*sin(j*tau/36)],.021,j===4?bronze:ink)
    }
  }
  b(0,0,4.07,1.54,.019,.08,ink,metal);
  b(0,0,3.82,.86,2.52,.11,ink,metal);
  b(-.15,0,2.82,.74,2.635,.134,steel,metal);
  b(-.24,0,1.88,.56,2.715,.218,ink,metal);
  for(const k of [-1,1]){
    b(k*.77,0,.37,.5,2.77,.38,0x3e434c,metal);
    b(k*.77,.036,.608,.61,2.822,.25,steel,metal)
  }
  if(!waiting)return;
  b(-.485,.02,1.91,2.37,.05,.063,0xb4a18a,metal);
  b(-.49,1.088,1.78,.689,.089,.053,0xffdfaa,warm);
  b(-.49,-.52,1.79,.81,.46,.11,0x3b3532);
  b(-.49,-.92,1.79,.19,.54,.65,0x423f46);
  b(-.49,-.99,1.79,.15,1.279,.42,0x1f3243,soft);
  b(-.49,-.66,1.79,.111,2.423,.046,0xffe4be,warm);
  // The threshold and grab rails leave a clear passage to the cabin bench.
  const cabin=t.frame(x,y,a);
  for(let i=-1;i<=1;i++){
    const u=-.49+i*.543;
    cabin.cushion(u*scale,-.561*scale,.534*scale,.734*scale,z+.56*scale,.084*scale,.052*scale,0x937767);
    cabin.cushion(u*scale,-.857*scale,.534*scale,.137*scale,z+.605*scale,.61*scale,.048*scale,0x535b68,matte,-.086*scale);
    b(u,-.765,.421,.042,1.039,.141,0x6b7483);
    b(u,-.781,.543,.033,1.251,.021,0xffd18d,warm);
    b(u,-.819,.537,.03,1.747,.017,0xffdfab,warm)
  }
  for(const u of [-1.205,.214]){
    arm([u,.598,.157],[u,.598,2.362],.018,steel,metal);
    b(u,.598,.058,.064,.937,.262,0xc79d58,metal);
    arm([u,.487,2.353],[u,-.532,2.353],.016,steel,metal)
  }
  b(-.49,-.856,1.662,.023,1.782,.129,0x3a3836,metal);
  b(-.49,-.833,1.492,.015,1.823,.017,0x918772,metal);
  b(-.49,.118,1.32,.163,2.487,.03,0xfff7e2,warm);
  for(let j=0;j<6;j++)b(-.49,.926+j*.04,1.66,.007,.159,.005,0x584e43,metal);
  for(const j of [-1.35,.32]){
    b(j,.857,.075,.46,.12,2.313,ink,metal);
    b(j,1.091,.031,.051,.232,2.185,0xe9b676,warm);
    b(j,.042,.064,1.73,.12,2.293,0x3e3b39,metal);
    b(j+Math.sign(j)*.09,1.09,.112,.15,.31,1.72,0x69696a,metal)
  }
  b(-.51,.896,1.75,.416,2.411,.095,0xe9b676,warm);
  b(1.241,1.271,1.86,.064,.887,.808,0x1b2330);
  t.picture(21,face(1.241*scale,1.306*scale,z+1.295*scale,1.859*scale,.8*scale),[[1088,461],[1278,472],[1278,552],[1088,541]]);
  b(1.241,1.265,1.855,.025,.85,.03,bronze,metal)
}

function union(api) {
  const t=tools(api);
  const {box,rod,circle,frame,panelFloor,downlight,plant,picture,sky,ridge,glassStripe,shade}=t;
  const {quad,tri,arc,oval,connect,axis,withFinish,rnd,tree}=api;
  const floorY=-21.6;
  panelFloor(-16,17,floorY,6,3.8,.878,[0xbeb3ac,0xaaa29e,0xcabdb3,0xc6b6a9,0xb8aaa3,0xd3c3b5],matte,.007);
  for(let j=0;j<30;j++){
    const y=floorY+.878*(j+.54);
    box(0,y,32,.27,.003,.001,j%4===2?0x9e928e:0x908b8d)
  }
  // The vision glass returns to meet the track-side bay in a continuous arc.
  const point=a=>[-4.07+24.4*sin(a),2.8-24.4*cos(a)];
  for(let j=-5;j<18;j++){
    const P=point(j*.1),Q=point((j+1)*.1);
    glassStripe(P,Q,0,8.7);
    const z=p=>roof(...p)[2]+.032;
    const top=p=>[...p,Math.max(8.65,z(p))];
    quad([...P,8.617],[...Q,8.617],top(Q),top(P),0xb5aca2);
    const A=h=>[...P,h],B=h=>[...Q,h];
    rod(A(.018),A(8.63),.105,ink,metal,8);
    for(const h of [.12,2.16,3.26,4.88,6.37,8.11])rod(A(h),B(h),h===3.26?.093:.045,ink,metal);
    if(j%4===1)rod(B(6.3),A(8.26),.016,0x494d4a,metal)
  }
  // Planted hillside, a low research pavilion and a walkway behind the glass.
  sky([-95,-78],[78,-78],55,-5,[0xfffbe3,0xe6f2ff,0x9bc8f8,0x80b3f7,0x7ba3e1,0x6391df,0x628bdc]);
  sky([78,-78],[78,35],55,-5,[0xfffbe3,0xb7dbff,0x8fb8ed,0x83a6da]);
  box(27,-29,84,75,-.69,.46,0x91a64f,2);
  box(-13,-38,39,44,-.74,.5,0x9eab64,2);
  ridge(-71,71,-59,6.94,2.2,[0x97af41,0x9ea440,0x769b3e,0x97ac47,0xacb63f,0x5b8234],64);
  ridge(-60,62,-49,5.54,2.46,[0x568540,0x759234,0xbdab40,0xc7bc52,0xcab84e,0x759224],60);
  for(let j=-2;j<5;j++){
    const x=11*j,y=-38+sin(j)*1.45;
    box(x,y,10.4,5,-.31,6.37,0x527286,tinted);
    for(const h of [0,2.12,4.22,6.2]){
      box(x,y,11.44,7.21,h,.31,chalk);
      box(x,y+3.68,11.35,.081,h+.08,.12,0xd19c5b,metal);
      for(let k=-3;k<=3;k++)box(x+k*1.64,y+2.59,.064,.135,h+.018,1.898,steel,metal)
    }
    for(let k=-2;k<=2;k++)box(x+k*2.43,y+3.166,.286,.481,.125,6.117,0xe8e3dc)
  }
  for(let i=0;i<23;i++){
    const x=-21+2.62*i;
    tree(x,-28+3.9*cos(i*.41),.27+rnd()*.145)
  }
  for(let i=0;i<14;i++)tree(26+6*rnd(),-23+i*2.09,.41);
  for(let i=0;i<63;i++){
    const x=-52+i*1.718;
    tree(x,-47.428+3.218*sin(i*.901),.689+rnd()*.252)
  }
  for(let i=0;i<4;i++){
    box(0,-24.58+i*.85,35,.81,-.15,.075,i%2?0xab986d:0xe2d6bc)
  }
  box(.12,-21.497,3.51,.473,2.42,.174,ink,metal);
  for(const x of [-1.55,.105,1.785]){
    box(x,-21.475,.056,.121,0,2.46,ink,metal);
    box(x+.126,-21.34,.027,.034,.694,.66,steel,metal)
  }
  // Swept ceiling with a radial panel grid and four warm parallel LED ribbons.
  function roof(i,j){return [i,j,8.24+.0109*(i+2.5)**2+.68*cos(.19*j)]}
  const path=(u,v,h=0)=>{
    const x=u+1.26*sin(v*.26+.8);
    const [X,Y,Z]=roof(x,v);
    return [X,Y,Z+h]
  };
  for(let i=-9;i<12;i++){
    for(let j=-11;j<4;j++){
      const p=(u,v)=>path((i+u)*2,(j+v)*2.15);
      quad(p(0,0),p(1,0),p(1,1),p(0,1),[0xeae3da,0xf4eadf,0xd3cac5,0xe0d5cb][Math.abs(i*257+j*119)%4]);
      rod(p(0,0),p(1,0),.009,0x72655c);
      rod(p(0,0),p(0,1),.009,0x8c8074);
      if(i%2===0){
        rod(path(i*2,-.002+j*2.15,-.096),path(i*2,(j+1)*2.15,-.096),.066,0xebba88,soft);
        rod(path(i*2,-.002+j*2.15,-.109),path(i*2,(j+1)*2.15,-.109),.049,0xffe4bd,warm)
      }
    }
  }
  box(0,5.9,41,.27,0,13.6,0xcdc3b7);
  box(-15.8,-8,.52,28,0,13.6,0xe4dcd0);
  for(let j=-7;j<10;j++){
    box(j*2.14,5.72,2.13,.21,0,4.6,j%2?0xd9c5ab:0xc7b295,oak);
    box(j*2.14,5.52,.061,.15,.12,7.78,bronze,metal);
    box(j*2.14+.81,5.54,.16,.21,1.94,1.78,0xffdda9,soft)
  }
  for(let j=-2;j<=2;j++){
    const x=j*4.22;
    box(x,5.54,2.39,.23,.03,2.7,ink);
    for(let k of [-1,1]){
      box(x+k*.55,5.362,1.069,.14,.086,2.52,steel,metal);
      box(x+k*.116,5.175,.043,.076,.79,.71,ink,metal)
    }
  }
  // Upper level fitness gallery, custom-cast counters and brass edge trims.
  const center=[-10.26,-10.38],gallery=frame(...center);
  const terrace=(r,z,n=80)=>{
    const low=oval(...center,r,r,z,0,n);
    for(let i=0;i<n;i++)tri([...center,z],low[i],low[(i+1)%n],0xdbcbb8)
  };
  terrace(6.192,2.747);
  for(const [r,z,h,c,f] of [[6.22,2.746,.079,0xffd39a,warm],[6.18,2.803,1.964,0x162336,matte],[6.216,2.792,.034,bronze,metal],[6.208,3.59,.047,0xd8ab57,metal],[6.21,4.76,.08,0xffdaaa,warm]]){
    withFinish(f,()=>arc(...center,r,.076,z,h,c,0,tau))
  }
  gallery.circle(0,0,6.183,4.82,.093,0xe1d6c9,matte,90);
  const band=(a,r,z)=>gallery.p(r*cos(a),r*sin(a),z);
  for(let j=0;j<56;j++){
    const a=tau*j/56,b=tau*(j+1)/56;
    const q=(r,z)=>band(a,r,z),w=(r,z)=>band(b,r,z);
    rod(q(6.127,4.895),q(6.127,10.2),.04,ink,metal);
    rod(q(6.12,6.07),w(6.12,6.07),.036,ink,metal);
    rod(q(6.12,6.12),w(6.12,6.12),.017,steel,metal);
    if(j%2===0){
      const p=q(5.76,2.716);
      downlight(p[0],p[1],2.757,.059)
    }
    rod(q(4.5,2.714),w(4.5,2.714),.041,0xffdfb9,warm)
  }
  // The source logo bends with the modeled fascia.
  const panel=(u,t)=>band(mix(.537,-.112,u),6.271,mix(4.694,2.852,t));
  for(let i=0;i<12;i++){
    const u=i/12,v=(i+1)/12;
    const edge=t=>[mix(6,290,t),mix(123,260,t)+21*t*(1-t)];
    const low=t=>[mix(6,290,t),mix(358,409,t)+17*t*(1-t)];
    picture(21,[panel(u,0),panel(v,0),panel(v,1),panel(u,1)],[edge(u),edge(v),low(v),low(u)])
  }
  gallery.circle(-.34,-.18,2.18,.003,3.25,0xbca994,matte,48);
  gallery.circle(.29,.01,1.53,4.902,4.31,0x968774);
  for(let i=-4;i<=4;i++){
    const a=i*.274;
    const [x,y]=band(a,4.788,5.33);
    const b=frame(x,y,a);
    b.box(0,0,1.73,.7,4.913,.158,ink);
    b.box(0,0,1.567,.528,5.071,.026,0x414541);
    b.box(.596,0,.08,.069,5.057,.879,ink,metal);
    b.box(.596,0,.158,.452,5.913,.243,ink);
  }
  // Inner concourse reaches the exit, with a glazed lift bay and information screen.
  box(-10.215,-20.52,10.45,1.72,0,3.92,0xb6a99a);
  box(-11.958,-16.06,12.449,9.09,3.172,.327,0xe6d6c9);
  box(-11.958,-11.49,12.349,.127,3.228,.065,0xffe1b5,warm);
  for(let i=0;i<12;i++)downlight(-14.8+i*.94,-12.1,3.17,.046);
  for(let h=0;h<2;h++){
    const x=-9.975+h*2.95;
    box(x,-19.638,1.929,.118,.052,2.491,ink,metal);
    for(const k of [-1,1])box(x+.409*k,-19.527,.803,.12,.15,2.322,steel,metal);
    box(x,-19.512,1.71,.08,2.704,.058,0xffdfa3,warm)
  }
  const display=frame(-5.559,-8.781,.44);
  display.box(0,0,2.16,.12,1.197,1.277,ink);
  picture(21,display.face(0,.067,1.834,2.12,1.23),[[1,390],[95,426],[95,498],[1,489]]);
  const front=frame(-4.952,-6.84);
  front.shade(0,0,2.73,2.17,.66);
  for(const [r,z,h,c,f] of [[1.83,0,.077,ink,metal],[1.88,.071,.046,0xffd398,warm],[1.9,.116,.843,0x908177,metal],[1.92,.933,.081,0xc6b8a5,metal],[1.943,1.012,.043,chalk,matte]]){
    front.circle(0,0,r,z,h,c,f,68,r*.84)
  }
  for(let j=0;j<3;j++){
    const a=j*.747,[x,y]=front.p(1.26*cos(a),1.09*sin(a),0);
    const s=frame(x,y,a-pi*.5);
    s.box(0,0,.23,.132,1.055,.02,ink);
    s.box(0,0,.037,.046,1.066,.219,ink);
    s.box(0,0,.407,.034,1.167,.278,ink);
    s.box(0,-.018,.368,.009,1.181,.222,0x355571,soft)
  }
  // Low benches along the concourse also keep the cross aisle clear.
  for(const [x,y,a] of [[-14.812,-2.161,-pi/2],[-14.812,-6.899,-pi/2],[8.719,2.977,pi],[13.135,3.001,pi]]){
    const b=frame(x,y,a);
    b.box(0,0,3.119,.469,.076,.286,0x7e6150,oak);
    b.box(0,0,3.251,.566,.298,.091,0xd0b59a,oak);
    for(let i=-2;i<=2;i++){
      b.cushion(.644*i,.021,.63,.555,.393,.082,.051,0x7e6e61,matte,0,2);
      b.cushion(.644*i,-.199,.624,.069,.413,.447,.033,0x9d8973,matte,-.116,2);
      if(abs(i)===2)b.box(.688*i,0,.067,.372,0,.154,0x4f4c46,metal)
    }
    const [X,Y]=b.p(2.11,-.036,0);
    plant(X,Y,0,.254,1.452,19,0xc9b9ab)
  }
  const concourse=frame(-15.458,-3.97,-pi/2);
  for(let j=-8;j<=8;j++){
    concourse.box(.927*j,0,.912,.053,.133,3.57,j%2?0xc5b398:0xd4c4ad,oak);
    concourse.box(.927*j,.039,.021,.036,.168,3.408,0x8f7958,metal)
  }
  concourse.box(0,.117,13.941,.147,3.691,.051,0xffd7a6,warm);
  concourse.box(0,.123,4.987,.128,1.188,1.729,0x1d2634);
  concourse.word('UNION BUILDING',0,.207,2.061,3.929,.284);
  concourse.box(0,.204,4.217,.023,1.717,.022,bronze,metal);
  // Arrival wayfinding floats on a slender frame below the roof.
  const gate=frame(-.522,-14.825,-.208);
  gate.box(0,0,7.467,.22,2.942,1.376,0x171e2a);
  gate.box(0,.103,7.475,.065,2.936,.091,bronze,metal);
  picture(21,gate.face(0,.128,3.636,7.437,1.33),[[372,305],[823,326],[823,398],[372,391]]);
  for(let x=-3.68;x<3.75;x+=1.19){
    gate.box(x,0,.039,.055,4.326,.266,bronze,metal);
    if(abs(x)>3)gate.box(x,0,.027,.028,4.51,4.6,steel,metal)
  }
  gate.box(0,0,7.353,.072,4.576,.039,bronze,metal);
  // Skytram boarding area with guideway, forked pier and a break in the railing.
  const X=5.202,Y=-11.48,A=.745;
  const pier=frame(X,Y,A);
  
  pier.rod([-3.042,0,2.883],[20.417,0,2.883],.207,steel,metal,22);
  pier.box(8.6875,0,23.459,.34,2.639,.094,0x656161,metal);
  pier.box(-3.022,-.678,.234,.265,.011,2.672,0x655e58,metal);
  pier.rod([-3.021,-.68,2.231],[-3.022,0,2.91],.142,0x70665c,metal,10);
  for(let i=-2;i<=20;i+=2){
    pier.box(i,0,.055,.425,2.817,.222,ink,metal);
    if(i%3===0&&i!==0){
      pier.box(i,-1.226,.22,.42,.1,2.61,0x59565a,metal);
      pier.rod([i,-1.226,2.589],[i,0,2.86],.145,0x6d7073,metal,8)
    }
  }
  tram(api,t,X,Y,.052,A,.866);
  for(const [a,b] of [[-3.79,-1.24],[.32,7.27]]){
    const n=Math.ceil((b-a)/.984);
    for(let j=0;j<=n;j++){
      const u=mix(a,b,j/n);
      pier.box(u,1.45,.048,.064,.01,1.079,0x5d5550,metal);
      pier.box(u,1.45,.142,.129,0,.043,ink,metal)
    }
    for(const h of [.065,.55,1.055])pier.rod([a,1.45,h],[b,1.45,h],h>1?.033:.02,steel,metal,8);
    pier.box((a+b)*.5,1.499,b-a,.055,.012,.017,0xffbd58,warm)
  }
  // Raised planted benches with a pre-cast circular cap and amber edging.
  for(const [x,y,r] of [[-.906,-6.22,.594],[-1.137,-7.05,.814],[-1.184,-8.06,.808],[-1.689,-9.15,1.19]]){
    const b=frame(x,y);
    b.shade(0,0,r*1.5,r*1.12,.69);
    b.circle(0,0,r*.928,.005,.067,0x302d2a,matte,38);
    b.circle(0,0,r,.064,.347,0xb8aaa0,matte,42);
    b.circle(0,0,r+.005,.403,.036,0xd9ccc0,matte,42);
    b.circle(0,0,r*.76,.438,.025,0x4a3b2c,matte,34);
    for(let j=0;j<9;j++){
      const a=tau*j/9,d=r*(.19+.37*rnd());
      plant(x+d*cos(a),y+d*sin(a),.458,.134,.42+rnd()*.293,11,null)
    }
    withFinish(warm,()=>arc(x,y,.773*r,.011,.444,.006,0xffe2b1));
    api.lampPool(x,y,r*1.81,.46)
  }
  // Flush medallion. The printed inset uses the artwork on the floor, with
  // a matching metal rim at the same position in the 3D lobby.
  const emblem=frame(2.138,-6.235);
  emblem.circle(0,0,1.551,.006,.003,bronze,metal,84);
  emblem.circle(0,0,1.498,.009,.003,0x151729,matte,84);
  const circlePoint=(a,r)=>emblem.p(1.497*r*cos(a),1.497*r*sin(a),.015);
  const uPoint=(a,r)=>{
    const x=r*cos(a),y=r*sin(a);
    return [Math.max(813,978+234*x+55*y),728+65*y]
  };
  for(let i=0;i<44;i++){
    const a=tau*i/44,b=tau*(i+1)/44;
    const corners=[[a,.02],[a,1],[b,1],[b,.02]];
    picture(21,corners.map(q=>circlePoint(...q)),corners.map(q=>uPoint(...q)))
  }
}


function apartment(api) {
  const t=tools(api);
  const {box,rod,circle,shade,frame,cushion,panelFloor,pendant,plant,downlight,ceiling,
    maple,deskLamp,picture,sky,glassStripe,ridge,bottle,book,device}=t;
  const {quad,tri,withFinish,rnd,oval,dome,axis,arc}=api;
  const plaster=0xe4d0b8,trim=0x493a30,linen=0xeee3d3,h=2.74;
  const oakFloor=[0xb38361,0xb6825c,0xca9670,0xad7e5f,0xc68f6e,0xc49470,0xb98763,0xb88664];
  panelFloor(-3.44,2.205,-6.94,2.19,.153,1.45,oakFloor,oak,.0025);
  // Both bedroom thresholds meet the main floor edge to edge.
  panelFloor(-3.476,-1.34,-9.3,-6.94,.153,1.025,oakFloor,oak,.002);
  panelFloor(2.205,5.44,-5.16,-1.27,.153,1.45,oakFloor,oak,.002);
  ceiling(-3.431,2.229,-6.937,2.258,h,0xf3e1d3);
  ceiling(-3.477,-1.217,-9.31,-6.937,h,0xffefe3);
  ceiling(2.229,5.577,-5.242,-1.31,h,0xffefe3);
  function wall(x,y,w,d){
    box(x,y,w,d,0,h,plaster);
    box(x,y,w+.023,d+.016,.008,.063,trim)
  }
  wall(-3.347,-1.91,.127,8.465);
  wall(-1.324,-6.064,.216,.129);
  wall(-2.547,-6.064,.29,.129);
  wall(-1.28,-7.645,.14,3.39);
  wall(-3.457,-7.676,.112,3.315);
  wall(-2.329,-9.301,2.37,.183);
  wall(-3.036,-6.08,.937,.134);
  wall(2.23,-4.856,.107,1.765);
  wall(2.23,-.385,.107,5.21);
  wall(5.46,-3.264,.104,4.058);
  wall(3.874,-5.171,3.17,.121);
  wall(3.84,-1.301,3.27,.137);
  wall(-.586,2.234,5.702,.124);
  const portal=(x,y,w,a)=>{
    const b=frame(x,y,a);
    b.box(0,0,w+.11,.133,2.162,.582,plaster);
    b.box(0,0,w+.111,.179,2.124,.059,trim);
    for(const j of [-1,1]){
      b.box(j*w*.5,0,.061,.18,0,2.164,trim);
      b.box(j*w*.5,0,.078,.14,0,2.162,0x302721);
      for(const z of [.29,1.83])b.box(j*(w/2-.034),.019,.008,.037,z,.127,steel,metal)
    }
  };
  portal(-1.907,-6.064,.929,0);
  portal(2.23,-3.47,1.015,pi/2);
  // The party walls face a bowed row of glazing. Beyond it, the skytram
  // passes between a foreground maple and the teaching block.
  const edgeX=[-1.39,-1.14,-.169,1.11,1.989,2.23];
  const edgeY=[-6.063,-6.315,-6.749,-6.68,-5.99,-5.715];
  for(let j=1;j<edgeX.length;j++){
    const X=edgeX[j-1],Y=edgeY[j-1],S=edgeX[j],V=edgeY[j];
    glassStripe([X,Y],[S,V],0,h);
    const q=frame(X,Y,Math.atan2(V-Y,S-X)),width=Math.hypot(S-X,V-Y);
    q.box(width*.5,0,width+.02,.123,0,.091,0x383432,metal);
    q.box(width*.5,0,width+.02,.094,h-.097,.097,0x322f2e,metal);
    if(j>2){
      q.box(width*.5,-.64,width+.289,1.11,h-.23,.16,0xf5dcc1);
      q.box(width*.5,-.983,width+.188,.048,1.112,.057,0xe3d4c4,metal);
      q.box(0,-.983,.057,.055,-.14,1.274,0xd6cec6,metal)
    }
  }
  box(-.782,-7.165,.92,1.296,h-.23,.16,0xf5dcc1);
  box(-.744,-7.72,.992,.053,1.111,.063,0xeadcc7,metal);
  box(.257,-6.79,2.114,.136,h-.119,.092,0xffe6bf,soft);
  box(.317,-6.814,2.187,.197,h-.163,.047,0xb49c7e);
  box(2.207,-5.71,.093,.085,.007,2.71,trim,metal);
  sky([-74,-65],[74,-65],32,-9,[0xc6d6d9,0x8bb3d6,0xa7cde8,0x91b6d8,0x87b8de,0x78b8e4]);
  box(0,-26,95,39,-6.48,1.26,0xa8a044,2);
  ridge(-43,47,-41,4.01,1.24,[0xce8741,0xd3a646,0xad6c48,0xbda348,0xa16e2e,0x9ca436,0x9a5737],84,.83);
  ridge(-42,35,-31,2.17,1.77,[0xd1a64c,0x897d22,0xbb9937,0x9b5a28,0xbe6b36,0x8b8f2e,0xc99f28],71,.825);
  ridge(-18,23,-25,.84,.92,[0xb8a938,0xa18f31,0xa55926,0xd78d41,0x877b31,0xf5ab3d],67,1.13);
  maple(-1.42,-11.248,-2.36,1.116);
  maple(-2.468,-14.922,-2.5,1.387);
  // Varied crowns break up the receding slope behind the suspended train.
  for(let i=0;i<177;i++){
    const x=-17+rnd()*35,y=-38+rnd()*15,level=-(y+20)*.199-1.133;
    const h=.816+.957*rnd();
    api.shrub(x,y,level-h*.662,h*1.855,h*1.714,3);
    api.dome(x,y,h*.754,h*.744,h*.851,[0x989e36,0x657823,0x868728,0xb9852a,0xcc8241][i%5],0,level,6,3)
  }
  for(let i=0;i<41;i++){
    const x=-15.5+i*.818,y=-33.766+2.624*sin(i*.196);
    api.tree(x,y,.284+rnd()*.152);
    if(i%3===1)api.tree(x+rnd()*1.87,-25.081+rnd()*2.58,.236+rnd()*.093)
  }
  for(let i=0;i<29;i++){
    const x=-8+i*.591;
    api.shrub(x,-20.98+rnd()*.983,-2.62,2.14+rnd()*.682,1.971+rnd()*.562,3)
  }
  const tr=frame(1.51,-19.93,-.14);
  tr.box(0,0,25,.27,2.284,.226,0xb9b2a0,metal);
  tr.box(0,.22,25,.18,2.51,.094,0xf3ede6,metal);
  tr.box(-3.96,0,.27,.52,-5.25,7.81,steel,metal);
  tram(api,t,1.59,-19.93,1.048,-.14,.407,false);
  const balcony=frame(9.87,-12.35);
  for(const z of [-4.6,.319,2.75]){
    balcony.circle(0,0,6.186,z,.268,0xf7f4ec,matte,72);
    balcony.circle(0,0,6.02,z+.254,.062,steel,metal,72)
  }
  balcony.circle(0,0,4.793,-4.415,7.286,0x4e666c,tinted,66);
  balcony.circle(0,0,5.788,-4.398,7.213,0x7d928f,17,66);
  for(let j=0;j<30;j++){
    const a=tau*j/30;
    balcony.box(5.319*cos(a),5.319*sin(a),.068,.728,2.631,.035,0xffd18b,matte,a);
    balcony.box(5.062*cos(a),5.062*sin(a),.44,.892,1.354,.057,0x956945,oak,a);
    balcony.box(5.062*cos(a),5.062*sin(a),.042,.038,.646,.722,steel,metal,a)
  }
  for(let j=0;j<55;j++){
    const a=tau*j/55;
    balcony.box(5.826*cos(a),5.826*sin(a),.055,.048,-4.46,7.234,ink,metal,a)
  }
  // Two bedrooms with pocket doors and built-in reading lights.
  function bedroom(x,y,a,w){
    const b=frame(x,y,a);
    b.box(0,0,w,.18,.235,.919,0xa77650,oak);
    b.box(0,.985,w,1.987,.131,.179,0xa3754d,oak);
    b.cushion(0,1.03,w,1.937,.306,.205,.09,linen);
    b.cushion(0,1.245,w+.071,1.542,.455,.152,.074,0x35405a);
    b.box(0,2.003,w+.07,.051,.268,.265,0x273349);
    b.cushion(0,.711,w+.086,.438,.593,.037,.036,0xebe1d1);
    for(let k of [-1,1]){
      b.cushion(k*w*.227,.296,w*.464,.235,.51,.521,.093,0xfff0da,matte,-.132);
      b.cushion(k*w*.247,.556,w*.397,.151,.588,.351,.073,k<0?0xd3ab63:0x313c5c,matte,-.093);
      b.box(k*w*.426,1.83,.072,.062,.005,.14,trim)
    }
    b.box(0,.651,w*.551,.183,.62,.138,0xede3cf);
    b.shade(0,1.02,w*.79,1.38,.54)
  }
  bedroom(-1.981,-9.043,0,1.141);
  bedroom(5.245,-3.68,pi/2,1.29);
  for(const [x,y] of [[-2.924,-8.79],[5.068,-4.564]]){
    box(x,y,.462,.451,.059,.5,0xc09161,oak);
    box(x,y,.481,.471,.56,.03,0xcca483,oak);
    box(x,y+.23,.426,.024,.292,.206,0xce9f7a,oak);
    box(x,y+.241,.097,.028,.422,.024,bronze,metal);
    deskLamp(x-.141,y-.034,.594);
    plant(x+.106,y+.069,.59,.055,.204,10)
  }
  box(-2.623,-9.167,.945,.031,1.549,.418,plaster);
  picture(22,t.face(-2.623,-9.136,1.758,.94,.413),[[295,275],[378,275],[378,314],[295,314]]);
  box(3.345,-5.065,.96,.088,.793,1.247,trim);
  box(3.345,-5.009,.851,.047,.845,1.13,0xa3bc85,soft);
  picture(22,t.face(3.345,-4.982,1.416,.846,1.139),[[466,205],[557,205],[557,343],[466,343]]);
  // Wall of oak cabinetry. The appliances have recessed doors and handles.
  const galley=frame(-3.274,-2.093,-pi/2);
  galley.box(0,.269,5.77,.542,.09,.811,0xab7f5b,oak);
  galley.box(0,.247,5.77,.468,.003,.104,trim);
  galley.box(0,.281,5.789,.589,.887,.057,0xe3d4c0);
  galley.box(0,.029,5.788,.059,.942,.72,0x96765b);
  galley.box(0,.189,5.78,.385,1.595,1.135,0xc19672,oak);
  galley.box(0,.33,5.761,.083,1.566,.023,0xffdda6,warm);
  for(let j=0;j<10;j++){
    const u=(j-4.5)*.577;
    galley.box(u,.397,.567,.035,1.601,1.12,0xc39a78,oak);
    galley.box(u+.225*(j%2?-1:1),.441,.014,.029,1.655,.145,0x63534a,metal);
    for(let k=0;k<3;k++){
      galley.box(u,.548,.567,.04,.098+k*.262,.254,0xba8b62,oak);
      galley.box(u,.579,.187,.036,.306+k*.262,.015,0x7b6a58,metal)
    }
  }
  galley.box(3.363,.34,.948,.653,0,2.147,0x5f5244,metal);
  galley.box(3.36,.355,.921,.706,.052,2.011,0x998e82,metal);
  for(const k of [-1,1]){
    galley.box(3.353+.232*k,.729,.458,.043,.713,1.357,0xb3aca3,metal);
    galley.rod([3.351+k*.071,.771,.912],[3.351+k*.071,.791,1.811],.016,ink,metal,8);
    for(let z of [.934,1.818])galley.box(3.351+k*.071,.757,.035,.079,z,.037,ink,metal)
  }
  galley.box(3.36,.713,.924,.071,.08,.606,0xa69d92,metal);
  galley.box(3.36,.79,.697,.036,.575,.029,ink,metal);
  for(let j=0;j<2;j++)galley.box(3.121+j*.481,.276,.47,.498,2.152,.578,0xc49b77,oak);
  // Stainless basin rim, drain fitting and a curved brushed-steel spout.
  galley.cushion(.058,.332,.714,.414,.943,.012,.044,0xc6c2b7,metal);
  galley.cushion(.058,.338,.667,.362,.955,.006,.041,0x5c574e,metal);
  galley.cushion(.058,.338,.62,.327,.961,.004,.037,0x93938b,metal);
  galley.circle(.059,.38,.047,.966,.004,ink,metal,14);
  galley.circle(.059,.38,.036,.97,.003,steel,metal,14);
  galley.circle(.046,.105,.034,.945,.077,steel,metal,14);
  galley.circle(.046,.105,.015,.999,.214,0xbab7b0,metal,12);
  for(let j=0;j<17;j++){
    const point=i=>[.046,.207-.102*cos(i*pi/17),1.205+.107*sin(i*pi/17)];
    galley.rod(point(j),point(j+1),.014,steel,metal,9)
  }
  galley.circle(.046,.309,.019,1.161,.052,0xa29c95,metal,12);
  galley.box(.091,.109,.107,.019,.998,.026,steel,metal);
  galley.circle(-.687,.168,.081,.947,.263,linen);
  galley.circle(-.687,.168,.022,1.206,.048,0x8b6846,oak);
  galley.circle(.469,.207,.037,.945,.128,0x94733e,metal,13);
  galley.circle(.469,.207,.014,1.072,.034,ink,metal,9);
  galley.box(.469,.221,.029,.051,1.106,.011,ink,metal);
  galley.box(.043,.067,2.777,.021,1.583,.018,0xffe1ab,warm);
  for(const [u,r,c] of [[-1.457,.077,0xf0e1cd],[-1.253,.089,0xc4b293],[-1.079,.065,0x839493]]){
    galley.circle(u,.219,r,.947,.199,c,matte,17);
    galley.circle(u,.219,r+.005,1.146,.015,0x59432e,oak,17);
    galley.circle(u,.219,r*.273,1.161,.02,trim,oak,14)
  }
  const oven=frame(-3.266,-4.173,-pi/2);
  oven.box(0,.32,.721,.703,.019,.933,0x27231f,metal);
  oven.box(0,.674,.675,.055,.124,.577,ink,tinted);
  oven.box(0,.736,.638,.04,.719,.051,steel,metal);
  oven.box(0,.663,.671,.09,.778,.12,0xa49c92,metal);
  for(let k=-2;k<=2;k++)oven.box(k*.124,.736,.069,.041,.811,.069,ink,metal);
  for(const k of [-1,1])for(const j of [-1,1]){
    oven.circle(k*.162,.376+.15*j,.118,.941,.019,ink,matte,19);
    oven.circle(k*.162,.376+.15*j,.086,.96,.011,0x4f4a46,metal,19);
    oven.circle(k*.162,.376+.15*j,.071,.971,.013,ink,matte,19)
  }
  oven.box(.037,.769,.217,.011,.354,.392,linen);
  for(const z of [.376,.391,.406])oven.box(.037,.776,.217,.006,z,.007,0x735546);
  oven.box(0,.246,.707,.472,1.54,.4,0x908980,metal);
  oven.box(0,.485,.627,.029,1.585,.286,0x454342,tinted);
  oven.box(.23,.517,.026,.036,1.578,.306,steel,metal);
  oven.circle(.533,.387,.08,.943,.139,0xe4d3bd);
  for(let j=0;j<9;j++){
    const u=.533+(rnd()-.5)*.157;
    oven.rod([.53,.377,.98],[u,.383,1.217+rnd()*.1],.009,j%3?0x6d4326:ink);
    oven.circle(u,.384,.019,1.22,.051,j%3?0x725032:ink,matte,9)
  }
  const pantry=frame(-3.285,1.469,-pi/2);
  pantry.box(0,.266,1.279,.552,.106,h-.117,0xa17a53,oak);
  for(let i of [-1,1]){
    pantry.box(i*.314,.558,.619,.047,.087,2.633,0xc29671,oak);
    pantry.box(i*.055,.601,.021,.044,.792,.496,trim,metal)
  }
  pantry.box(0,.211,1.291,.457,.01,.11,trim);
  // Stone-topped island, turned pendants, two bent tubular stools.
  box(-1.31,-3.445,.707,1.245,.028,.878,0xb79572,oak);
  box(-1.29,-3.495,.839,1.38,.9,.039,0xe5d2be);
  box(-1.289,-3.496,.841,1.38,.941,.012,0xf6e9d6);
  for(const y of [-2.917,-3.72]){
    const a=frame(-.897,y,pi/2);
    a.cushion(0,0,.407,.399,.568,.062,.039,0x302724);
    a.cushion(0,-.186,.417,.047,.589,.367,.021,0x352f2d,matte,-.085);
    for(const k of [-1,1])for(const j of [-1,1]){
      a.rod([.213*k,.206*j,.01],[.169*k,.168*j,.572],.011,ink,metal);
      a.rod([.204*k,.196*j,.209],[-.204*k,.196*j,.209],.011,ink,metal);
      a.rod([.204*k,.196*j,.207],[.204*k,-.196*j,.207],.011,ink,metal);
      if(j===-1)a.rod([.171*k,-.162,.574],[.171*k,-.251,.935],.012,ink,metal)
    }
    a.shade(0,0,.375,.303,.45);
    pendant(-1.384,y,h,1.852,.118)
  }
  // Thinly turned fruit bowl.
  let bowl;
  for(const [r,z] of [[.067,.955],[.116,.973],[.144,1.021],[.137,1.022],[.097,.98]]){
    const rim=oval(-1.278,-3.245,r,r,z,0,24);
    if(bowl)api.connect(bowl,rim,0x372f28);
    bowl=rim
  }
  for(let j=0;j<5;j++){
    const a=tau*j/5,x=-1.278+.074*cos(a),y=-3.245+.074*sin(a);
    dome(x,y,.047,.047,.053,j===1?0xc2b043:0xbec544,0,1.009,11,5);
    rod([x,y,1.056],[x+.008,y,1.073],.003,trim,matte,4)
  }
  dome(-1.277,-3.252,.047,.047,.052,0xcebf4c,0,1.047,11,5);

  // Upholstery is built up in separate piped layers. The chair uses
  // the same components as the sofa but with a higher timber underframe.
  function lounge(x,y,a,w,count,c,tall=false){
    const b=frame(x,y,a),r=w/2-.074,n=(w-.282)/count,base=tall?.158:.062;
    b.shade(0,0,w*.701,.627,.77);
    for(const k of [-1,1]){
      for(const i of [-1,1]){
        b.rod([k*(r-.012),i*.391,.005],[k*(r-.072),i*.295,base+.061],.024,tall?0x956341:trim,oak);
        b.circle(k*(r-.012),i*.391,.024,0,.013,trim,metal,8)
      }
      b.cushion(k*r,-.015,.147,.883,base,.636-base,.042,c);
      b.cushion(k*r,-.345,.149,.199,.575,.237,.04,c,matte,-.087)
    }
    b.cushion(0,.014,w-.234,.838,base,.295-base,.047,0x645a57);
    b.cushion(0,-.347,w-.18,.134,.21,.646,.052,c,matte,-.102);
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*n;
      b.cushion(u,.068,n-.004,.759,.277,.161,.061,c);
      b.cushion(u,-.245,n-.005,.213,.393,.533,.082,c,matte,-.128);
      b.cushion(u,.07,n-.001,.764,.334,.017,.061,0x887b72)
    }
  }
  lounge(.156,-5.841,0,2.57,3,0x706664);
  lounge(1.625,-5.072,1.282,.821,1,0x92857b,true);
  const scatter=(x,y,a,c,w,h,z=.431)=>{
    const b=frame(x,y,a);
    b.cushion(0,0,w,.191,z,h,.092,c,matte,-.12);
    b.cushion(0,0,w+.009,.037,z-.004,h+.011,.018,c,matte,-.12)
  };
  scatter(-.844,-5.89,-.461,0xa59886,.397,.381);
  scatter(.403,-5.895,.095,0x353844,.487,.407);
  scatter(1.063,-5.859,.451,0x1f263c,.414,.434);
  scatter(.793,-5.822,.259,0xe1ae4a,.385,.401);
  const rug=frame(.701,-5.073,-.06);
  rug.box(0,0,2.522,1.713,.004,.012,0xad8e76);
  for(const k of [-1,1]){
    rug.box(0,k*.819,2.50,.032,.017,.001,0xefe3cb);
    rug.box(k*1.224,0,.027,1.606,.017,.001,0xe3cfb2);
    for(let i=0;i<76;i++)rug.box(1.261*k,(i-37.5)*.0219,.041,.01,.009,.004,0xd9bda3)
  }
  for(let i=-11;i<=11;i++)for(let j=-7;j<=7;j++){
    const x=i*.103,y=j*.102;
    for(let k of [-1,1])for(let l of [-1,1])
      rug.box(x+.025*k,y+.025*l,.071,.008,.0175,.001,0xe7d5bc,matte,-k*l*.785)
  }
  const coffee=frame(.548,-4.763,.308);
  coffee.shade(0,0,.576,.544,.604);
  coffee.circle(0,0,.434,.462,.033,0xb78659,oak,52);
  coffee.circle(0,0,.431,.495,.009,0xd1a578,oak,52);
  for(let j=0;j<4;j++){
    const a=j*pi/2,x=.421*cos(a),y=.421*sin(a);
    coffee.box(x,y,.02,.019,.026,.438,ink,metal,a);
    coffee.box(x/2,y/2,.431,.018,.02,.019,ink,metal,a);
    coffee.box(x/2,y/2,.429,.02,.448,.019,ink,metal,a)
  }
  plant(.392,-4.704,.505,.057,.194,19,linen);
  book(.574,-4.588,.507,.064,0xf2d1a5);
  book(.577,-4.585,.544,-.139);
  bottle(.764,-4.729,.507);
  backpack(t,-.667,-5.214,.018,-.109);
  plant(2.032,-4.737,.005,.138,1.204,37,0xece0ce);
  for(let j=0;j<3;j++)circle(2.032,-4.737,.137,.066+.047*j,.012,linen);
  const art=frame(2.155,-4.62,pi/2);
  art.box(0,0,.742,.042,1.164,1.002,trim);
  art.box(0,.023,.719,.008,1.173,.991,ink);
  picture(22,art.face(0,.029,1.662,.702,.969),[[1066,212],[1137,188],[1136,392],[1066,389]]);
  // Task lighting and reading space behind the entry.
  const rightBed=frame(5.361,-3.681,pi/2);
  rightBed.box(0,0,1.373,.073,.104,1.044,0x9b7249,oak);
  rightBed.box(0,.046,1.372,.083,1.123,.032,0xffdba5,warm);
  rightBed.box(0,.027,.915,.039,1.415,.411,0xb69774,oak);
  picture(22,rightBed.face(0,.049,1.615,.903,.399),[[295,275],[378,275],[378,314],[295,314]]);
  const bookcase=frame(3.843,-1.403,pi);
  for(let k of [-1,1])bookcase.box(k*.88,.126,.034,.28,.01,2.433,trim,oak);
  for(let j=0;j<6;j++){
    const z=.136+j*.451;
    bookcase.box(0,.122,1.753,.264,z,.028,0xad7d54,oak);
    for(let i=0;i<10;i++){
      if(i%3===j%3)continue;
      const u=-.806+i*.161;
      bookcase.box(u,.122,.109,.201,z+.03,.219+.143*rnd(),[0x38494a,0x8e3b32,0x996342,0xa69275,0x353d54][(i+j)%5]);
      bookcase.box(u,.227,.079,.011,z+.112,.011,0xd2b490)
    }
  }
  plant(4.863,-2.038,0,.179,.911,19,linen);
  const loftPrint=frame(-3.358,-7.767,-pi/2);
  loftPrint.box(0,0,.842,.061,1.413,.545,0x3b342e);
  picture(22,loftPrint.face(0,.033,1.683,.811,.518),[[252,280],[271,286],[271,346],[252,347]]);
  for(const [x,y] of [[-1.827,-4.37],[-.718,-4.923],[.944,-5.76],[1.362,-4.441],
      [.162,-2.115],[.154,.271],[2.917,-2.331],[-2.324,-7.522]])downlight(x,y,h,.057);
  const entry=frame(-.655,2.145,pi);
  entry.box(0,0,1.115,.065,.002,2.205,trim);
  entry.box(0,.038,1.005,.031,.022,2.131,0x956840,oak);
  entry.box(0,.067,.982,.018,.007,.121,0xb39d81,metal);
  entry.box(.401,.071,.071,.022,.899,.239,ink,metal);
  entry.box(.359,.112,.166,.041,.951,.021,steel,metal);
  entry.box(0,.079,.03,.028,1.566,.032,bronze,metal);
  for(let j=0;j<4;j++){
    const x=.389+j*.502;
    box(x,1.927,.5,.453,.004,2.733,0xa87551,oak);
    box(x,1.694,.496,.044,.061,2.657,0xc89c73,oak);
    box(x+(j%2?-.197:.197),1.651,.013,.049,.892,.345,trim,metal)
  }
  const workspace=frame(2.149,-.841,pi/2);
  workspace.box(0,.31,1.831,.641,.726,.04,0xbb8a5b,oak);
  workspace.box(.015,.044,.928,.059,1.801,.614,trim);
  workspace.box(.015,.079,.889,.021,1.816,.584,0xead4ae);
  picture(22,workspace.face(.015,.091,2.106,.863,.56),[[1066,287],[1137,278],[1136,392],[1066,389]]);
  for(let j=0;j<8;j++){
    workspace.box(.166+.054*j,.112,.05,.144,1.648,.179+.068*(j%3),[0x553522,0x39525d,0x917a56][j%3]);
    workspace.box(.166+.054*j,.186,.027,.008,1.766,.008,0xdcc3a4)
  }
  for(let j of [-1,1]){
    workspace.box(.877*j,.293,.042,.572,.001,.727,trim,oak);
    workspace.box(.699*j,.107,.027,.257,1.586,.034,trim,metal)
  }
  workspace.box(0,.135,1.661,.286,1.619,.028,0xbb885f,oak);
  workspace.box(0,.119,1.473,.029,1.591,.024,0xffdb9b,warm);
  workspace.cushion(0,.713,.434,.477,.394,.065,.033,0x635753);
  workspace.cushion(0,.925,.425,.061,.41,.427,.031,0x6b5b51,matte,.044);
  for(const k of [-1,1])for(const j of [-1,1])
    workspace.rod([k*.18,.72+j*.183,.421],[k*.21,.711+j*.207,.004],.02,trim,oak);
  plant(2.009,-1.371,1.65,.069,.273,18);
  device(1.823,-.78,.768,pi/2,false);
  deskLamp(1.743,-.131,.767);
  for(let j=0;j<4;j++)book(1.813,-1.413,.767+j*.035,pi/2-.04*j,[0x344854,0x746056,0xac7e43,0x342b21][j])
}

function backpack(t,x,y,z,a){
  const b=t.frame(x,y,a),navy=0x202738;
  b.shade(0,0,.264,.152,.74);
  b.cushion(0,0,.311,.194,z,.389,.094,navy,matte,-.043);
  b.cushion(0,.1,.239,.09,z+.018,.164,.042,0x1b1d29);
  b.box(0,.149,.192,.007,z+.158,.009,0x706251,metal);
  for(const k of [-1,1]){
    b.rod([.111*k,-.051,z+.063],[.145*k,-.138,z+.119],.021,navy);
    b.rod([.145*k,-.138,z+.119],[.059*k,-.103,z+.343],.021,navy);
    b.rod([.053*k,-.029,z+.362],[.041*k,-.029,z+.417],.009,ink);
    b.cushion(.141*k,.013,.063,.094,z+.052,.087,.021,0x171b26)
  }
  b.rod([-.041,-.029,z+.417],[.041,-.029,z+.417],.009,ink);
  b.word('USSA',0,.098,z+.286,.131,.043,0xefdeb5);
  b.box(0,.098,.092,.019,z+.187,.082,navy);
  t.picture(22,b.face(0,.111,z+.227,.09,.08),[[527,548],[547,548],[547,567],[527,567]])
}

const interior=draw=>api=>api.withFinish(matte,()=>draw(api));
export const rooms=[
  {site:'pittsburgh',photo:10,title:'Inside the chapel',
    eye:[.49,10,1.21],target:[-1.38,-4,1.21],fov:91,shift:.443,
    comparison:{fov:49,shift:.598},fill:1,floor:0,ceiling:19.4,
    bounds:[-7.95,-10.48,7.95,15.12],build:interior(chapel)},
  {site:'pittsburgh',photo:16,title:'Student union lobby',
    eye:[0,0,1.68],target:[0,-1,1.68],fov:69,shift:.15,fill:1,floor:0,ceiling:8.02,
    bounds:[-15.2,-20.68,10.27,5.47],build:interior(union)},
  {site:'pittsburgh',photo:17,title:'Upperclass apartment',
    eye:[0,0,1.395],target:[0,-1,1.395],fov:65.5,shift:-.03,fill:1,floor:0,ceiling:2.74,
    bounds:[-2.923,-8.93,5.19,2.035],build:interior(apartment)},
  {site:'pittsburgh',photo:18,title:'Academic ring classroom',
    eye:[0,0,1.44],target:[0,-1,1.44],fov:70,shift:-.014,fill:1,floor:0,ceiling:3.43,
    bounds:[-6.95,-9.893,9.03,4.251],build:interior(academics)}
];

// Teaching space. The desks are laid out in staggered banks. Each has its own
// frame for the chair, stationery and screen orientation.
function academics(api) {
  const t=tools(api);
  const {box,rod,circle,frame,panelFloor,downlight,glassStripe,ridge,sky,picture}=t;
  const {withFinish,rnd,quad,connect,dome,axis,oval,arc}=api;
  const h=3.43,stone=0xd8c9ba,frost=0xf5eee5,casework=0x896043,iron=0x403d3d;
  const rim=[[-7.146,-2.346],[-6.189,-4.36],[-4.789,-5.975],[-3.519,-7.46],[-2.202,-8.597],[.093,-9.612],[1.904,-10.012],[3.709,-10.16],[4.283,-10.087]];
  const edge=[...rim,[9.555,-6.839],[9.555,4.626],[-7.149,4.626]];
  // Continue the tiles to the glazing, cutting the last course to the curve.
  const clipped=(shape,a,b)=>{
    const dst=[],dot=q=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]);
    for(let j=0;j<shape.length;j++){
      const p=shape[j],q=shape[(j+1)%shape.length],u=dot(p),v=dot(q);
      if(u>=0)dst.push(p);
      if((u>=0)!==(v>=0))dst.push([mix(p[0],q[0],u/(u-v)),mix(p[1],q[1],u/(u-v))])
    }
    return dst
  };
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length];
    for(const z of [-.009,h])api.tri([0,-3.131,z],[...a,z],[...b,z],z>0?frost:0x857566)
  }
  for(let i=-6;i<8;i++)for(let j=-8;j<4;j++){
    let floor=api.rect(i*1.328,j*1.328,1.325,1.325,0,0).map(p=>p.slice(0,2));
    for(let k=0;k<edge.length&&floor.length;k++)floor=clipped(floor,edge[k],edge[(k+1)%edge.length]);
    const c=[0xc5b6a7,0xccbeae,0xc3b4a6,0xc5b9af][Math.floor(rnd()*4)];
    for(let k=1;k+1<floor.length;k++)api.tri([...floor[0],0],[...floor[k],0],[...floor[k+1],0],c)
  }
  for(let j=1;j<rim.length;j++){
    const A=rim[j-1],B=rim[j],d=Math.hypot(B[0]-A[0],B[1]-A[1]);
    const b=frame(...A,Math.atan2(B[1]-A[1],B[0]-A[0]));
    glassStripe(A,B,0,h);
    b.box(0,0,.079,.179,.023,h-.047,iron,metal);
    b.box(d/2,0,d+.025,.154,.046,.063,0x837465,metal);
    b.box(d/2,0,d+.027,.207,h-.136,.073,0x70645a,metal);
    b.box(d/2,.098,d+.015,.015,h-.115,.018,0x37312d,metal);
    b.box(d/2,-.056,d+.032,.113,.091,.013,ink)
  }
  const wallA=.552,wall=frame(4.282,-10.087,wallA);
  wall.box(3.172,-.099,6.452,.211,0,h,casework,oak);
  for(let k=0;k<11;k++){
    const u=.28+.568*k;
    wall.box(u,.017,.565,.041,.005,h-.01,[0x98684a,0x966647,0x976749][k%3],oak);
    wall.box(u,.044,.561,.027,.005,.057,0x463428,metal)
  }
  // The actual aerospace diagram on the presentation screen is sourced
  // from only the visible portion. The remainder is a dark display surround.
  wall.box(2.009,.065,2.82,.068,.981,1.965,0x342a25);
  wall.box(2.009,.109,2.781,.041,.999,1.917,0x121620);
  wall.box(2.009,.135,2.683,.029,1.029,1.849,0x102034,soft);
  picture(23,wall.face(1.459,.152,1.953,1.582,1.845),[[1106,213],[1279,194],[1279,385],[1106,379]]);
  for(let j=0;j<11;j++)wall.box(2.518,.154,.444+.109*sin(j),.006,1.574+j*.038,.007,0x49819c,soft);
  wall.box(2.012,.126,2.941,.271,.934,.035,0xb59177,oak);
  wall.box(2.012,.178,2.914,.073,.922,.013,0xffe7b5,warm);
  wall.box(4.707,.067,2.112,.064,1.015,1.724,iron,metal);
  wall.box(4.707,.105,2.055,.016,1.039,1.675,0xe7e7db);
  wall.box(4.706,.163,2.062,.112,1.028,.024,steel,metal);
  for(let k=0;k<3;k++)wall.box(4.044+.184*k,.167,.11,.019,1.054,.023,[ink,0x784933,0x154464][k]);
  const lectern=frame(3.951,-8.789,.282);
  lectern.shade(0,0,.793,.497,.643);
  lectern.box(0,0,.914,.521,.017,.065,iron,metal);
  lectern.box(0,0,.932,.511,.08,.994,0x977457,oak);
  lectern.box(0,.272,.96,.063,.067,1.014,0x35333a,metal);
  lectern.box(0,.276,.926,.061,.104,.914,0x343338);
  lectern.box(0,0,1.179,.676,1.074,.047,0xd0b497,oak);
  lectern.box(0,0,1.224,.699,1.121,.026,0xe7ccb2);
  lectern.box(0,-.091,.416,.336,1.149,.013,ink);
  picture(23,lectern.face(0,.31,.68,.491,.553),[[1014,418],[1066,421],[1066,479],[1014,476]]);
  // Recessed annulus with an inner reveal, suspended strip, and narrow
  // metal gasket. Secondary strips follow the direction of the front wall.
  const ring=frame(1.197,-4.642),R=2.549;
  ring.circle(0,0,R+.129,h-.069,.066,0x9b897b,matte,106);
  ring.circle(0,0,R-.083,h-.099,.055,0xf1e7da,matte,106);
  function ribbon(radius,w,z,thickness,c,f=matte){
    withFinish(f,()=>{
      let last;
      for(let j=0;j<=128;j++){
        const a=tau*j/128;
        const U=(r,b)=>ring.p((radius+r)*cos(a),(radius+r)*sin(a),b+z);
        const row=[U(w/2,0),U(-w/2,0),U(-w/2,thickness),U(w/2,thickness)];
        if(last)connect(last,row,c);
        last=row
      }
    })
  }
  ribbon(R,.077,h-.157,.054,0xfff1c6,warm);
  ribbon(R+.059,.023,h-.125,.061,0x675749,metal);
  ribbon(R+1.604,.036,h-.018,.017,0x927e6c);
  for(const [x,y,l] of [[-3.272,-4.613,2.076],[2.143,-5.958,2.14],[4.673,-7.933,3.019],[5.796,-8.405,1.922],
    [5.281,-5.701,2.617],[6.517,-3.053,2.16],[2.014,2.758,2.663],[-3.37,1.438,2.792]]){
    box(x,y,l+.024,.075,h-.178,.161,0xefe7de,matte,wallA);
    box(x,y,l,.06,h-.187,.01,0xfff6da,warm,wallA)
  }
  // Rear acoustic panels, door pair and bench behind the camera.
  box(-7.182,1.142,.165,7.105,0,h,stone);
  box(9.576,-.927,.17,11.459,0,h,stone);
  box(1.217,4.614,16.816,.167,0,h,stone);
  for(let j=0;j<16;j++){
    const x=-6.546+1.024*j;
    box(x,4.514,1.011,.054,.041,3.362,j%2?0xb48b70:0xb28a73,oak);
    box(x,4.452,1.01,.111,.004,.064,0x614d42)
  }
  for(let j=0;j<10;j++){
    const y=-5.922+1.009*j;
    box(9.441,y,.094,.966,.172,3.068,[0x9b8774,0xa69381,0xb4a695][j%3]);
    if(j>=4)box(-7.091,y,.081,.958,.66,2.412,0xab9e90)
  }
  for(const [x,y,a] of [[-4.853,4.427,pi],[9.37,-3.206,pi/2]]){
    const b=frame(x,y,a);
    b.box(0,0,2.413,.145,.006,2.607,iron,metal);
    for(const j of [-1,1]){
      b.box(.576*j,.098,1.121,.055,.018,2.527,0xae7f5d,oak);
      b.box(.766*j,.131,.536,.021,.426,1.946,iron,metal);
      b.box(.766*j,.142,.507,.019,.445,1.904,0x748386,tinted);
      b.box(.097*j,.177,.041,.132,.964,.44,steel,metal)
    }
    b.box(0,.067,.492,.109,2.752,.204,0x244831);
    b.word('EXIT',0,.131,2.85,.336,.117,0xe2f8d3)
  }
  box(1.66,4.181,5.381,.556,.116,.27,0x785842,oak);
  for(let j=0;j<6;j++)t.cushion(-.553+.887*j,4.184,.87,.565,.381,.093,.036,0x4f5256);
  for(let x of [-1.718,5.183])t.plant(x,4.001,.019,.208,1.12,25,0x9d907e);
  for(let x of [-5.782,1.873,4.416,7.044])downlight(x,3.179,h,.066);
  // Sunset over the lawn. A second teaching wing spans the path. A pair
  // of bell-shaped supports rise from the garden to the glazed gallery.
  sky([-91,-61],[86,-61],28,-6,[0x8f8b77,0xc99c7c,0xf4c99e,0xf4c7a5,0xf4ccb3,0xe5bba7,
    0xb69e9b,0xb8acb1,0xa5a8b7,0x989eb1,0x819bb7,0x748cae,0x728bab,0x6f88a8]);
  sky([-56,19],[-56,-61],28,-6,[0x76806c,0xd6ab90,0xdda988,0x9992a2,0x879cc2]);
  const sun=frame(18.727,-56.074);
  withFinish(soft,()=>{
    for(let j=0;j<32;j++){
      const pt=i=>sun.p(.791*cos(i*tau/32),0,5.537+.791*sin(i*tau/32));
      api.tri(sun.p(0,0,5.537),pt(j),pt(j+1),0xffdb95)
    }
  });
  box(-7,-23,113,64,-4.46,.42,0x667337,2);
  ridge(-48,61,-46,-2.748,.93,[0x927632,0x968732,0x526328,0xaf8733,0x516732],67,.731);
  ridge(-48,47,-36,-3.014,.735,[0x72732d,0x8a7229,0x486a30,0x825121],54,.724);
  const wing=frame(-4.988,-29.88),width=13.27,depth=6.467;
  // The same span is seen from outside in PA12 and through this window
  // in PA23. Its sill rolls under the glass and the roof has a thin lip.
  const shell=(profile,c,f=matte)=>{
    withFinish(f,()=>{
      let last;
      for(const [offset,z] of profile){
        const row=oval(-4.988,-29.88,width+offset,depth+offset,z,0,96);
        if(last)connect(last,row,c);
        last=row;
      }
    });
  };
  wing.circle(0,0,width-.28,1.064,.385,0xe0d4c9,matte,96,depth-.28);
  shell([[-.28,1.064],[-.129,1.087],[-.025,1.153],[.058,1.31],[.066,1.406]],0xe0d4c9);
  shell([[.066,1.406],[.066,1.462],[-.17,1.476]],steel,metal);
  shell([[-.166,1.47],[-.166,3.464]],0xd3e2e8,17);
  for(const z of [1.847,2.505,3.183]){
    shell([[-.113,z],[-.113,z+.027]],0xc6b497,metal);
  }
  wing.circle(0,0,width-.335,3.456,.226,0xdad6cd,matte,96,depth-.335);
  shell([[-.34,3.448],[.084,3.448],[.093,3.518]],0x757574,metal);
  shell([[.093,3.518],[.052,3.611],[-.109,3.712],[-.59,3.779],[-1.35,3.831]],0xdad6cd);
  wing.circle(0,0,width-1.35,3.674,.157,0xdad6cd,matte,96,depth-1.35);
  for(let j=0;j<64;j++){
    const a=tau*j/64,u=(width-.178)*cos(a),v=(depth-.191)*sin(a);
    wing.box(u,v,.081,.071,1.468,2.098,0x675c52,metal,a);
    if(j%2===0){
      wing.box(u*.774,v*.713,.157,.161,1.451,2.018,0xc5aa89);
      wing.box(u*.874,v*.818,.704,.085,3.413,.038,0xffdda2,warm,a+pi/2)
    }
  }
  wing.box(.81,.272,15.61,3.993,1.457,2.081,0x977d63,oak);
  for(let j=0;j<16;j++){
    const u=(j-7)*1.251,v=depth*Math.sqrt(1-(u/width)**2)*.831;
    wing.box(u,v,1.222,.446,2.051,.051,0xcbad8d);
    wing.box(u,v,.279,.043,2.12,.214,0x3d3832,metal);
    wing.box(u,v,.491,.247,1.49,.558,0x70513b);
  }
  // The inner flanks of the piers run into one another above the path.
  // Their outer flanks meet the rolled edge of the elliptical floor.
  for(const side of [-1,1]){
    let last;
    const stem=side*8.82;
    for(const [z,inward,outward,d] of [
      [-4.051,1.81,1.91,1.43],[-2.5,1.72,1.76,1.56],[-1.57,1.895,2.04,1.97],
      [-.86,2.23,2.634,2.32],[-.22,2.82,3.28,2.73],[.24,3.61,3.61,2.96],
      [.62,4.87,3.756,3.27],[.904,6.04,3.825,3.65],[1.003,7.37,3.914,3.93],
      [1.092,8.87,3.977,4.15]
    ]){
      const outer=stem+side*outward,inner=stem-side*inward;
      const q=oval(-4.988+(outer+inner)/2,-29.62,abs(outer-inner)*.5,d,z,0,48);
      if(last)connect(last,q,0xe6d0bc);
      last=q
    }
  }
  dome(-2.126,-27.58,2.179,2.121,1.675,0xf3f2f4,0,3.831,32,11);
  for(let k of [-1,1])for(let j=0;j<14;j++){
    const p=i=>[-2.126+k*.62*cos(i*pi/28),-27.58+2.043*cos(i*pi/28),3.845+1.681*sin(i*pi/28)];
    rod(p(j),p(j+1),.029,0x998a87,metal)
  }
  box(-2.1,-24.396,5.466,29.202,-4.047,.039,0xd5bdaa,3,.492);
  box(-4.477,-13.928,28.287,2.64,-4.04,.079,0xbfafa2,3,-.085);
  for(let j=0;j<46;j++){
    const x=-21+rnd()*42,y=-44+rnd()*22;
    if(abs(x+3.6)<13.9&&y> -37)continue;
    const H=(2.11+rnd()*3.62)*(abs(x+3.6)<13.9?.436:1);
    circle(x,y,.062,-4.14,H*.731,0x633e25,matte,5);
    for(let i=0;i<5;i++){
      const a=2.396*i,s=i===4?.26:.216;
      const X=x+H*.177*cos(a),Y=y+H*.173*sin(a);
      dome(X,Y,H*s,H*s,H*.309,[0x676f19,0x575e21,0xb3922a,0x747b2e,0x8b8738][j%5],0,-4+H*(.53+.045*i),7,3)
    }
  }
  for(let j=0;j<97;j++){
    const x=-18+rnd()*33,y=-13.83-rnd()*7.041;
    api.shrub(x,y,-3.96,.992+rnd(),.287+rnd()*.57,j%4);
    dome(x,y,.512+rnd()*.583,.493+rnd()*.624,.366+rnd()*.916,[0x667725,0x476127,0x7e6f31,0x698039][j%4],0,-4.02,6,3)
  }
  t.maple(-7.776,-12.531,-4.06,1.813);
  t.maple(-9.201,-15.727,-4.03,1.783);
  // q and f denote lateral and forward distance in the seating banks.
  const bank=frame(0,0,.36);
  const desks=[
    [-1.863,2.096,0],[.123,2.498,1],[-1.43,3.724,2],[-2.613,3.724,3],[-3.8,3.724,4],
    [.64,4.23,5],[-1.316,6.031,6],[-3.161,5.278,7],[-4.344,5.277,8],
    [1.817,4.226,-1],[2.18,6.035,-1],[.978,6.035,-1],[-3.043,2.071,-1],[1.434,2.514,-1]
  ];
  for(const [q,f,id] of desks){
    const [x,y]=bank.p(q,-f,0);
    academicDesk(t,x,y,.36+(id===1?-.205:id===4?.095:0),id)
  }
  backpack(t,.023,-3.03,0,.317);
}

function academicDesk(t,x,y,a,id) {
  const b=t.frame(x,y,a),{box,rod,cushion,p,shade,circle}=b;
  const iron=0x4c4743,clay=0xc99e7b,wide=1.141,seat=0x464040;
  shade(0,.104,wide*.663,.54,.467);
  shade(0,.559,.484,.432,.52);
  // Radius-corner worktop, rounded base rail, levelling glides.
  cushion(0,0,wide,.642,.704,.044,.027,clay,oak,0,2);
  cushion(0,0,wide+.004,.646,.743,.011,.027,0xdec5ac,matte,0,2);
  box(0,-.12,.957,.044,.642,.066,iron,metal);
  box(0,-.251,.958,.04,.476,.214,0x62584e,metal);
  for(const k of [-1,1]){
    box(k*.49,0,.04,.066,.048,.656,iron,metal);
    box(k*.49,0,.053,.568,.656,.047,iron,metal);
    box(k*.49,.003,.062,.605,.029,.032,iron,metal);
    for(const j of [-1,1])circle(k*.49,j*.259,.026,.003,.026,ink,matte,7)
  }
  // Swivelling mesh-backed chair. A tapered spine rises above a five-star base.
  const V=.553;
  circle(0,V,.038,.103,.302,steel,metal,9);
  circle(0,V,.052,.113,.162,iron,metal,9);
  box(0,V,.304,.289,.338,.058,ink);
  cushion(0,V,.47,.452,.379,.073,.051,0x3b3939,matte,0,2);
  cushion(0,V+.223,.467,.044,.446,.404,.02,seat,matte,.102,2);
  for(let i=0;i<5;i++){
    const q=tau*i/5+.39,X=.296*cos(q),Y=V+.296*sin(q);
    rod([0,V,.129],[X,Y,.065],.019,steel,metal,6);
    box(X,Y,.041,.042,.039,.035,steel,metal,q);
    rod([X-.024,Y,.033],[X+.024,Y,.033],.028,ink,matte,7)
  }
  for(const k of [-1,1]){
    rod([k*.209,V-.062,.37],[k*.254,V+.104,.411],.014,steel,metal);
    rod([k*.254,V+.104,.411],[k*.255,V+.143,.622],.012,steel,metal);
    box(k*.255,V+.063,.054,.221,.614,.025,iron);
    rod([k*.226,V+.104,.386],[k*.237,V+.189,.534],.013,steel,metal);
    rod([k*.237,V+.189,.534],[k*.237,V+.274,.844],.014,steel,metal)
  }
  if(id<0)return;
  const laptop=[0,3,4,7,8].includes(id),hydrated=[0,2,5,6].includes(id);
  if(laptop)t.device(...p(-.043,-.012,.754),a-.061);
  if(hydrated)t.bottle(...p(.412,-.161,.755));
  if(!laptop){
    box(-.027,.053,.368,.237,.755,.014,0x283044,matte,-.112);
    for(let k of [-1,1]){
      box(-.025+k*.088,.055-k*.01,.174,.226,.769,.007,0xf3e6da,matte,-.112);
      for(let j=-4;j<4;j++)box(-.026+k*.087+j*.002,.059+.023*j-k*.01,.151,.001,.777,.001,0xbaac9e,matte,-.112)
    }
  }
  if([0,1,4].includes(id))t.book(...p(.307,.148,.755),a+.016,id===1?0x28304a:0xaaa197);
}
