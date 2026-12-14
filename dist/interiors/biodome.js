// Penn State, USSA Pittsburgh brochure, p. 35. Camera matching uses the
// floor ellipses, the upper walk and the laboratory doors for scale.
// The vault and the backs of the laboratories continue around the visitor.
const {PI,cos,sin,sqrt,max,atan2}=Math;
const tau=PI*2, c0=.875, s0=sqrt(1-c0*c0);
const source='plates/pa/pa-brochure-33.png';
const cream=0xe9d8c8, milk=0xfff1da, silver=0xc7bcc1, steel=0x897e7f;
const bark=0x624231, charcoal=0x302932, black=0x1c1922, slate=0x364554;
const glow=0xffe1a5, pink=0xffacb7, glass=0xc3bccc, leaf=0x849c2e;

export const rooms=[{
 site:'pittsburgh',photo:33,title:'Bioastronautics dome',
 eye:[0,0,1.63],target:[-s0*10,-c0*10,1.63],fov:79.37427,shift:.1617647,
 floor:0,ceiling:15.9,bounds:[-32.48,-65.46,32.48,22.46],fill:1.24,
 build(api){
  const {tri,quad,rect,slab,connect,disk,withFinish:on,azBeam,screenPanel,rnd,signage}=api;
  const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i));
  const tint=(c,d,k)=>[16,8,0].reduce((v,i)=>v+(Math.round(((c>>i)&255)*(1-k)+((d>>i)&255)*k)<<i),0);
  const fan=(o,r,c)=>r.forEach((p,i)=>tri(o,p,r[(i+1)%r.length],c));
  const beam=(p,q,r,c,n=5,m=7)=>on(m,()=>azBeam(p,q,r,c,n));
  const pane=(points,c,m=9)=>on(m,()=>quad(...points,c));

  function frame(x=0,y=0,z=0,a=0){
   const ca=cos(a),sa=sin(a);
   const p=(u,v,h)=>[x+ca*u-sa*v,y+ca*v+sa*u,z+h];
   const sub=(u,v,h=0,b=0)=>frame(...p(u,v,h),a+b);
   function box(u,v,h,w,d,l,c,m=9){
    const [X,Y,Z]=p(u,v,h);
    on(m,()=>{
     slab(X,Y,w,d,Z,l,c,a);
     if(l>0&&Z>.025)quad(...rect(X,Y,w,d,a,Z),c);
    });
   }
   const rod=(b,e,r,c,n=5,m=7)=>beam(p(...b),p(...e),r,c,n,m);
   const panel=(q,c,m=9)=>pane(q.map(v=>p(...v)),c,m);
   const label=(s,u,v,h,w,d,c=cream)=>signage(s,...p(u,v,h),w,d,a,c);
   const cap=(u,v,h,r,d,c,n=12,m=7)=>on(m,()=>disk(...p(u,v,h).slice(0,2),r,r,z+h,d,c,0,c,n));
   return {p,box,rod,sub,panel,label,cap,a};
  }
  const world=frame(), view=frame(0,0,0,-Math.acos(c0));
  // Swept rails, fascias and transparent ribbons over partial circles.
  function band(F,r,d,h,k,c,m=7,n=36,t0=0,t1=tau){
   let last;
   on(m,()=>{
    for(let j=0;j<=n;j++){
     const t=t0+(t1-t0)*j/n;
     const q=(l,v)=>F.p(cos(t)*l,sin(t)*l,v);
     const row=[q(r,h),q(r,h+k),q(r-d,h+k),q(r-d,h)];
     if(j){
      if(k)quad(last[0],row[0],row[1],last[1],c);
      if(d){
       quad(last[1],row[1],row[2],last[2],c);
       if(k){
        quad(last[2],row[2],row[3],last[3],c);
        quad(last[3],row[3],row[0],last[0],c);
       }
      }
     }
     if(d&&k&&(j===0||j===n)&&t1-t0<tau-.0001)quad(...row,c);
     last=row;
    }
   });
  }
  function disc(F,u,v,h,r,d,c,n=32,m=7){
   F.cap(u,v,h,r,d,c,n,m);
   if(h>.03&&d>.004)on(m,()=>fan(F.p(u,v,h),ring(n,t=>F.p(u+r*cos(t),v+r*sin(t),h)),c));
  }
  function screen(F,u,v,h,w,l,leafStudy=false){
   const {box,p}=F;
   box(u,v,h,w,.063,l,black);
   box(u,v+.036,h+.011,w-.023,.014,l-.022,slate,18);
   const q=(i,j)=>p(u+i*(w-.037)/2,v+.046,h+l*.5+j*(l-.031)*.5);
   const crop=leafStudy?[[1295,440],[1332,440],[1331,471],[1295,471]]:[[1266,439],[1297,439],[1297,471],[1266,471]];
   screenPanel(source,[q(-1,1),q(1,1),q(1,-1),q(-1,-1)],crop.map(([x,y])=>[x/1424,y/680]));
  }

  // The translucent fabric has a separate billowed cushion per bay, supported
  // by radial ribs, longitudinal tie beams, collars and a perimeter curb.
  function roof(){
   const n=18,rows=15,step=89/rows;
   const at=(i,j,d=0)=>{
    const t=PI*i/n;
    const end=max(0,(4-j)/4,(j-10)/5);
    const fold=.201+.799*cos(PI*.5*end);
    return [-(33+d)*cos(t),23-step*j,1.78+(20.3*fold+d)*sin(t)];
   };
   for(let i=0;i<=n;i++){
    for(let j=0;j<=rows;j++){
     const p=at(i,j),q=at(i+1,j),b=at(i,j+1),r=at(i+1,j+1);
     if(i<n&&j<rows){
      const k=.48+.35*cos((i+j)*.57)+.15*rnd();
      const color=tint(0xc8bfd3,0xf5dbbf,k);
      const center=at(i+.5,j+.5,.384);
      on(18,()=>{
       tri(p,q,center,tint(color,0xf3e4db,.29));
       tri(q,r,center,color);
       tri(r,b,center,tint(color,0xffeedb,.16));
       tri(b,p,center,tint(color,0xedd6ce,.33));
      });
     }
     if(i<n){
      beam(at(i,j,-.095),at(i+1,j,-.095),j%3?.126:.192,0xe6cfc4,6,9);
      if(j%3===0)beam(at(i,j,-.269),at(i+1,j,-.269),.041,cream);
     }
     if(j<rows)beam(at(i,j,-.093),at(i,j+1,-.093),.083,0xd6bfab);
     if(i>0&&i<n){
      const h=at(i,j,-.118);
      beam(at(i,j,-.017),at(i,j,-.295),.169,0xb69c87,6);
      if(j%2===1)beam(h,at(i,j,-.346),.063,glow,5,18);
     }
    }
   }
   for(const j of [0,rows]){
    const y=23-j*step;
    const dir=j===0?-1:1;
    for(let i=0;i<n;i++){
     const a=at(i,j),b=at(i+1,j);
     pane([a,b,[b[0],y,1.71],[a[0],y,1.71]],tint(0xf7d5b4,0xd8cbd0,i/n),18);
     const x=a[0];
     if(i>0)beam([x,y+dir*.08,1.51],[x,y+dir*.08,a[2]],.115,cream);
    }
    world.box(0,y,-.17,66,.261,2.019,0xcfa891);
    for(const x of [-21,0,21]){
     const W=world.sub(x,y+.189*dir,0,dir>0?0:PI);
     W.box(0,0,0,5.18,.483,3.63,0xb6a290,7);
     W.box(0,.259,.021,4.71,.12,3.31,slate);
     for(const s of [-1,1]){
      W.box(s*1.139,.337,.034,2.21,.085,3.18,0x706569,13);
      W.box(s*1.139,.39,2.817,2.06,.056,.106,glow,18);
      W.box(s*.181,.456,.87,.039,.047,.649,silver,7);
     }
     W.label('BIOASTRONAUTICS',0,.445,2.31,2.63,.206,milk);
    }
   }
   for(const x of [-33,33]){
    world.box(x,-21.5,-.17,.36,89,2.019,0xcbab95);
    world.box(x,-21.5,1.8,.431,89,.143,cream);
   }
   world.box(0,-21.5,-.236,66.1,89.1,.214,0xc99875,6);
   for(let i=0;i<11;i++)for(let j=0;j<15;j++){
    const x=-30+i*6,y=-66+(j+.5)*step;
    const k=.28+.24*sin(i*.38+j*.61)+.21*rnd();
    world.box(x,y,-.022,5.986,step-.016,.022,tint(0xcf997c,0xffd09a,k),6);
   }
  }

  const greens=[0x547025,0x738028,0x8d932c,0x3e571f,0x8c702c,0x91663e,0x587733];
  // Each rosette is folded along a centre vein. A few dry golden leaves
  // break up the green of the hydroponic trays and the desert beds.
  function plant(F,x,y,z,w,h,c=leaf,n=6){
   const o=F.p(x,y,z), phase=rnd()*tau;
   for(let i=0;i<n;i++){
    const t=phase+i*2.39996,a=.29+rnd()*.69,s=w*a,H=h*(1.29-a*.59),d=w*(.11+.14*rnd());
    const q=(r,v,l)=>F.p(x+cos(t)*r-sin(t)*v,y+sin(t)*r+cos(t)*v,z+l);
    const tip=q(s,0,H),A=q(s*.62,d*1.08,H*.76),B=q(s*.61,-d,H*.59);
    tri(o,A,tip,c,.83);tri(o,tip,B,tint(c,0xd7bc46,.27));
   }
  }
  function tuft(F,x,y,z,w,h,c,n=6){
   const start=F.p(x,y,z);
   const mid=ring(n,t=>F.p(x+cos(t)*w*(.71+.43*rnd()),y+sin(t)*w*(.66+.37*rnd()),z+h*(.22+.53*rnd())));
   fan(start,mid,c);
   const tip=F.p(x+w*(rnd()-.5)*.64,y+w*(rnd()-.5)*.39,z+h);
   for(let i=0;i<n;i++)tri(mid[i],mid[(i+1)%n],tip,tint(c,0xf6c981,.09+.36*rnd()));
  }
  function tree(F,x,y,z,h,near=false){
   const {rod}=F,q=(u,v,w)=>[x+h*u,y+h*v,z+h*w];
   rod(q(0,0,0),q(.021,.03,.634),h*.028,bark,6,9);
   const k=near?13:7;
   for(let j=0;j<k;j++){
    const t=2.39996*j,a=.072+.223*sqrt(j/k);
    const p=q(cos(t)*a,sin(t)*a,.93-.411*j/k);
    rod(q(.02,.024,.33+.27*(1-j/k)),p,.011*h,bark,4,9);
    const c=greens[Math.floor(rnd()*greens.length)];
    for(let i=0;i<(near?3:2);i++){
     const X=p[0]+h*.064*cos(i*2+t),Y=p[1]+h*.061*sin(i*2+t),Z=p[2]-h*.073;
     tuft(F,X,Y,Z,h*(.084+.06*rnd()),h*(.15+.069*rnd()),c,5);
     if(near){
      plant(F,X,Y,Z+h*.089,.141*h,.12*h,tint(c,0xd39135,.26),5);
      for(let k=0;k<7;k++){
       const t=2.4*k+i*.417,a=h*(.087+.04*rnd()),w=.049*h;
       const u=X+cos(t)*a,v=Y+sin(t)*a,H=Z+h*(.043+.173*rnd());
       const apex=F.p(u,v,H+w*.397);
       tri(F.p(u-w,v+w,H),F.p(u+w,v,H-w),apex,tint(c,0xb09734,.39));
       tri(F.p(u+w,v,H-w),F.p(u,v-w,H),apex,c);
      }
     }
    }
   }
  }
  function rack(F,w,count=6,rows=4){
   const {box,rod}=F;
   box(0,0,.052,w,.589,.851,0xb3a298,7);
   for(let i=0;i<3;i++){
    const x=(i-1)*w/3;
    box(x,.313,.091,w/3-.018,.042,.764,cream,7);
    box(x,.347,.736,.155,.026,.019,steel,7);
   }
   box(0,0,.889,w+.06,.694,.073,milk,7);
   for(const x of [-.488*w,.488*w])for(const y of [-.232,.232]){
    rod([x,y,.927],[x,y,1.075+.426*rows],.022,steel);
    if(y>0)rod([x,y,1.069+.426*rows],[x,-y,1.069+.426*rows],.019,steel);
   }
   if(count>8){
    for(let j=0;j<4;j++){
     const x=w*(j/3-.483);
     rod([x,-.187,.919],[x,-.187,2.886],.023,0x5a5353);
     rod([x,-.187,2.886],[x,.244,2.886],.024,silver);
     rod([x,.244,2.886],[x,.244,.919],.015,steel);
     box(x,.255,1.358,.076,.056,.123,slate,7);
     box(x,.291,1.411,.059,.016,.041,0x75cca3,18);
    }
    rod([-w*.48,-.187,2.886],[w*.514,-.187,2.886],.027,steel);
   }
   for(let j=0;j<rows;j++){
    const h=1+j*.426;
    box(0,0,h,w-.018,.511,.079,0xa89c97,7);
    box(0,.262,h+.005,w-.037,.034,.063,cream);
    box(0,.1,h+.384,w-.121,.207,.022,0xffedad,18);
    for(let i=0;i<count;i++){
     const X=(i+.5-count/2)*(w-.129)/count;
     const c=tint(greens[(i+2*j)%4],0xbeda34,.229);
     plant(F,X,.076,h+.072,.237,.251,c,7);
     if(count>8)plant(F,X-.038,-.072,h+.072,.26,.292,tint(c,0xb4ad27,.3),6);
    }
   }
  }

  // Soft shadows across the grit use the same aggregate as the pathway.
  // Their slightly uneven outer edges disappear into the granular surface.
  function contact(F,x,y,w,d,power=.8,h=0,core=.16) {
   const N=w>2?24:12;
   const color=t=>tint(0xe6b287,0x664135,power*t);
   const circle=(r,k)=>ring(N,(t,i)=>{
    const spread=r+.028*sin(i*2.432+k*.413);
    return F.p(x+w*cos(t)*spread,y+d*sin(t)*spread,.0015+k*.0011+h);
   });
   on(6,()=>{
    let last=circle(core,3);
    if(core<.5)fan(F.p(x,y,h+.007),last,color(.95));
    for(let j=1;j<5;j++){
     const outer=circle(core+(1-core)*j/4,3-.5*j);
     for(let i=0;i<N;i++){
      const n=(i+1)%N,weight=1-j*.216;
      tri(last[i],last[n],outer[n],color(weight+.083));
      tri(outer[n],outer[i],last[i],color(weight-.055));
     }
     last=outer;
    }
   });
  }
  // Open access bay on each lab's ground facade. Transparent panels sit
  // just inside the outer post line, and the illuminated crops have depth.
  function lab(x,y,r,left){
   const F=view.sub(x,y), N=40, theta=left?-.173:PI+.025;
   const H=left?6.173:4.892, M=left?3.386:0;
   const radial=(t,R,z=0)=>F.sub(cos(t)*R,sin(t)*R,z,t-PI/2);
   contact(F,0,0,r+1.52,r+1.52,.731,.002,(r-.34)/(r+1.52));
   disc(F,0,0,.002,r,.024,0xb3a49b,N,7);
   if(left)disc(F,0,0,M-.189,r+.047,.189,0xc5b4a9,N,7);
   disc(F,0,0,H,r+.17,.312,cream,N);
   band(F,r+.163,.115,H-.081,.077,steel,7,N);
   band(F,r+.134,.138,H-.108,.027,glow,18,N);
   band(F,r+.051,.086,.025,.061,steel,7,N-2,theta+tau/N,theta+tau-tau/N);
   band(F,r-.012,0,.046,H-.046,glass,17,N-2,theta+tau/N,theta+tau-tau/N);
   band(F,r-.012,0,2.64,H-2.64,glass,17,2,theta-tau/N,theta+tau/N);
   const gate=radial(theta,r-.079);
   gate.box(0,.031,2.586,2*r*sin(tau/N)+.119,.149,.152,steel,7);
   gate.box(0,.118,2.617,1.47,.075,.079,glow,18);
   if(left){
    band(F,r+.031,.053,M-.217,.211,silver,7,N);
    band(F,r-.48,.055,M-.263,.046,glow,18,N);
   }
   for(let j=1;j<N;j++){
    const t=theta+tau*j/N, post=radial(t,r);
    post.box(0,.012,.039,.038,.059,H-.04,0x605458,7);
    if(j%5===0)post.box(0,-1.06,0,.148,.182,H,cream,7);
    if(j%2===0){
     post.box(0,-1.804,H-.107,1.565,.107,.063,glow,18);
     if(left)post.box(0,-1.368,M-.261,1.563,.095,.061,glow,18);
    }
   }
   disc(F,0,0,.001,1.81,H+.319,0xa88d7f,20);
   // The service core is visible through the arc of transparent panels.
   for(const h of left?[.022,M+.001]:[.022]){
    const A=radial(theta,1.75,h);
    A.box(0,.021,0,1.63,.233,2.421,0x766868,7);
    for(const s of [-1,1]){
     A.box(.348*s,.141,.007,.673,.071,2.262,silver,7);
     A.box(.351*s,.193,.067,.597,.041,2.102,0xb99c8c,7);
    }
    A.box(.759,.183,1.256,.057,.059,.177,black,7);
    A.box(.759,.216,1.366,.039,.014,.029,glow,18);
    A.label('LIFT',0,.189,2.336,.244,.093,milk);
   }
   for(const h of left?[.03,M]:[.03]){
    for(let j=0;j<6;j++){
     const t=theta+tau*j/6+.207;
     const A=radial(t,3.53,h);
     A.box(0,0,.052,2.032,.746,.787,0x97837c,7);
     A.box(0,0,.83,2.12,.811,.061,milk,7);
     A.box(-.11,.035,.889,.072,.138,.277,steel,7);
     screen(A,-.11,.063,1.078,.767,.45,j%2===0);
     A.box(-.136,.223,.896,.461,.178,.018,slate);
     A.cap(-.728,.139,.894,.063,.163,j%3?silver:slate,9);
    }
    band(F,4.87,.196,(h>.2?H:left?M-.19:H)-.136,.043,glow,18,28);
   }
   const angles=left?[.636,1.159,1.72,2.452,-.907]:[3.758,2.405,1.521,.706,4.61];
   for(let j=0;j<angles.length;j++){
    const A=radial(angles[j],r-.646,.023);
    rack(A,j===0?3.956:2.63,j===0?13:5);
   }
   if(left){
    const A=radial(.286,r-2.48,M);
    A.box(0,0,0,4.43,.827,.858,0xa6998d,7);
    A.box(0,0,.854,4.49,.919,.088,milk,7);
    screen(A,0,.131,.954,1.561,.841);
    for(let j=0;j<8;j++)A.cap(-1.73+.42*j,.336,.954,.047,.16+.16*rnd(),j%2?steel:0x865343,7);
   }
   // Planted roof and balustrade.
   const start=left?0:-PI/2+tau/N,stop=left?tau:3*PI/2-tau/N;
   band(F,r-.168,0,H+.32,.973,glass,17,left?N:N-2,start,stop);
   band(F,r-.105,.062,H+1.285,.043,silver,7,left?N:N-2,start,stop);
   for(let j=0;j<N;j+=2){
    if(!left&&j===10)continue;
    radial(theta+tau*j/N,r-.175).box(0,0,H+.301,.052,.057,1.014,steel,7);
   }
   for(let j=0;j<5;j++){
    const u=(left?.063:2.396)+j*.527;
    const X=cos(u)*(r-1),Y=sin(u)*(r-1);
    F.cap(X,Y,H+.32,.546,.374,0xcab6a5,13);
    if(j%2)tree(F,X,Y,H+.665,1.93);
    else plant(F,X,Y,H+.687,.673,.629,0x9ba544,11);
   }
  }

  // Closeable growth pods. The basic section is shared, with selective
  // detailing for the nearest capsule, where a visitor can enter the lab.
  function pod(x,y,R,index){
   const F=view.sub(x,y), n=index===0?20:14;
   const {sub,rod,p}=F,t0=2.633,da=tau/n,h=2.585;
   contact(F,-.116,.06,R*1.33,R*1.28,.97,.003,.65);
   disc(F,0,0,.017,R-.04,.151,steel,n);
   disc(F,0,0,.165,R-.024,.057,cream,n);
   band(F,R+.025,.085,.192,.437,silver,7,n-2,t0+da,t0+tau-da);
   band(F,R+.033,.043,.604,.026,glow,18,n-2,t0+da,t0+tau-da);
   band(F,R+.053,.053,.101,.036,glow,18,n);
   band(F,R,0,.629,h-.629,glass,17,n-2,t0+da,t0+tau-da);
   const profile=[[R,h],[R-.033,h+.14],[R-.144,h+.291],[R-.328,h+.375],[R-.711,h+.453],[R*.493,h+.506]];
   for(let j=0;j<profile.length-1;j++){
    const circle=([r,z])=>ring(n,t=>p(r*cos(t+t0),r*sin(t+t0),z));
    on(j===2?17:7,()=>connect(circle(profile[j]),circle(profile[j+1]),j===2?glass:silver));
   }
   disc(F,0,0,h+.404,R*.51,.113,cream,n);
   band(F,R*.527,.134,h+.259,.126,pink,18,n);
   band(F,R-.02,.119,h-.075,.089,milk,7,n);
   for(let j=0;j<n;j++){
    const t=t0+da*j,q=(r,z)=>[cos(t)*r,sin(t)*r,z];
    if(j!==0){
     const r=j%3===1?.041:.023;
     rod(q(R,.162),q(R,h+.072),r,j%3?silver:cream);
     if(j%3===1)rod(q(R+.031,.747),q(R+.031,h-.142),.023,pink,5,18);
    }
    if(j%2===1){
     for(let k=0;k<profile.length-1;k++)rod(q(...profile[k]),q(...profile[k+1]),.033,cream);
    }
   }
   for(let j=0;j<3;j++){
    const a=j*2.094-.318;
    const A=sub(cos(a)*(R-.598),sin(a)*(R-.598),.227,a-PI*.5);
    for(const s of [-1,1])A.rod([s*.587,0,2.04],[s*.587,0,2.726],.014,silver);
    A.box(0,.297,.152,1.359,.041,.472,cream,7);
    A.box(0,.328,.489,1.107,.033,.032,steel,7);
    A.box(0,0,.006,1.516,.59,.698,0xba9d88,7);
    A.box(0,0,.696,1.61,.677,.054,cream,7);
    for(let k=0;k<6;k++){
     const X=k*.233-.581;
     A.cap(X,.096,.749,.089,.098,0x644733,7);
     const H=.271+rnd()*.633;
     A.rod([X,.09,.824],[X,.1,.83+H],.011,0x666e32,4,9);
     plant(A,X,.096,.813,.177,H*.619,greens[(j+k)%4],6);
     plant(A,X,.096,.772+H*.702,.153,H*.416,greens[(j+k+1)%4],5);
    }
    A.box(0,-.011,2.021,1.466,.19,.057,pink,18);
   }
   if(!index)rack(sub(-.823,-1.129,.227,-.462),1.813,4,3);
   const tower=(u,v,a)=>{
    const T=sub(u,v,.014,a);
    T.box(0,0,.015,.473,.392,.066,steel,7);
    T.box(0,0,.078,.288,.244,.956,cream,7);
    T.box(0,.022,.971,.386,.197,.181,steel,7);
    screen(T,0,.037,1.007,.573,.442,true);
   };
   tower(.233,R+.091,.093);
   if(!index)tower(R+.395,.041,.396);
  }

  function bridge(){
   const C=view.sub(8.17,-35.26,5.93);
   const start=-PI*.505,end=PI*.286,r=17.992,width=4.75;
   band(C,r,width,0,.537,0xcaa796,9,32,start,end);
   band(C,r-width+.052,.116,.339,.215,cream,7,32,start,end);
   band(C,r-width+.049,0,.53,1.004,glass,17,32,start,end);
   band(C,r-width+.096,.067,1.508,.058,silver,7,32,start,end);
   band(C,r,.111,.536,.934,glass,17,32,start,end);
   band(C,r,.112,1.467,.053,milk,7,32,start,end);
   for(let i=0;i<=32;i++){
    const t=start+(end-start)*i/32, q=(R,z)=>[R*cos(t),R*sin(t),z];
    C.rod(q(r-width+.115,.53),q(r-width+.115,1.51),.028,steel);
    C.rod(q(r-.065,.53),q(r-.065,1.51),.028,steel);
    if(i%2===0)C.rod(q(r-3.65,-.04),q(r-1.102,-.04),.044,glow,6,18);
    if(i%6===1){
     const X=(r-2.46)*cos(t),Y=(r-2.46)*sin(t);
     C.cap(X,Y,-5.95,.626,5.133,cream,12);
     const row=(h,R)=>ring(12,t=>C.p(X+R*cos(t),Y+R*sin(t),h));
     connect(row(-1.04,.614),row(-.438,1.113),cream);
     connect(row(-.438,1.113),row(0,1.949),cream);
    }
    if(i%3===0){
     const [x,y,z]=q(r-width+.618,.531);
     C.cap(x,y,z,.419,.423,cream,12);
     if(i%6===0)tree(C,x,y,z+.426,1.81);
     else plant(C,x,y,z+.415,.594,.66,greens[i%4],13);
    }
   }
  }
  // The covered gallery is joined to the roof garden by a short flight.
  function landing(){
   const C=view.sub(8.17,-35.26,5.93);
   const en=PI*.286,st=-PI*.505;
   for(const a of [en,st]){
    const T=C.sub(15.617*cos(a),15.617*sin(a),.537,a);
    const sections=a===st?[[-2.374,2.374]]:[[-2.374,-1.16],[1.16,2.374]];
    for(const [u,v] of sections){
     T.box((u+v)*.5,0,.025,v-u,.027,.983,glass,17);
     T.box((u+v)*.5,0,.989,v-u,.055,.048,silver,7);
     for(const x of [u,v])T.box(x,0,0,.051,.061,1.003,steel,7);
    }
   }
   const start=[17.712,-22.118,6.466],end=[16.62,-19.761,5.203];
   const a=atan2(start[0]-end[0],end[1]-start[1]);
   const L=2.597,W=1.857;
   const T=view.sub(...start,a);
   const rim=(s,h)=>C.p((15.617+s*1.171)*cos(en),(15.617+s*1.171)*sin(en),.535+h);
   const edge=(s,h)=>T.p(s*W*.5,.023,h);
   for(const h of [0,-.169])pane([rim(-1,h),rim(1,h),edge(1,h),edge(-1,h)],cream);
   for(let i=0;i<8;i++){
    const y=L*(i+.5)/8,h=(end[2]-start[2])*i/8;
    T.box(0,y,h-.189,W,L/8+.012,.189,cream);
    T.box(0,y+L/16,h-.039,W,.031,.041,glow,18);
   }
   for(const side of [-1,1]){
    const x=side*W*.5;
    pane([rim(side,0),rim(side,-.169),edge(side,-.169),edge(side,0)],silver);
    pane([rim(side,0),rim(side,.999),edge(side,.999),edge(side,0)],glass,17);
    beam(rim(side,1.001),edge(side,1.001),.034,silver);
    for(let i=0;i<=4;i++){
     const y=L*i/4,h=-1.263*i/4;
     T.box(x,y,h,.041,.047,1.002,steel,7);
    }
    for(const z of [.5,1.023])T.rod([x,0,z],[x,L,z-1.263],.033,silver);
   }
  }

  function consoleDesk(){
   const F=view.sub(5.253,-7.565,0,.128);
   const {box,rod,cap}=F;
   contact(F,0,.141,1.897,1.187,.923,.004);
   box(.193,-.253,.067,2.67,.496,.78,0xae8f80,7);
   for(const s of [-1,1]){
    box(s*1.023,.122,.019,.479,.781,.045,steel,7);
    box(s*1.023,.533,.034,.49,.041,.027,glow,18);
    box(s*1.035,.278,.944,.146,.183,.019,steel,7);
    cap(s*1.024,.268,.972,.043,.187,0xbfa78f,9,17);
    cap(s*1.024,.268,1.144,.046,.029,slate,9,7);
   }
   box(.063,.938,.009,2.438,.014,.009,glow,18);
   box(.185,-.153,.851,2.839,.784,.088,cream,7);
   box(.153,-.155,.045,2.792,.596,.039,glow,18);
   for(const s of [-1,1]){
    box(1.023*s,.113,.065,.494,.813,.797,0xd0b5a6,7);
    box(1.023*s,.539,.119,.441,.043,.692,cream,7);
    for(let i=0;i<3;i++){
     box(s*1.023,.564,.181+i*.198,.404,.021,.175,0xd8c9be,7);
     box(s*1.023,.591,.298+i*.198,.203,.027,.018,steel,7);
    }
    box(1.023*s,.445,.853,.559,.511,.084,cream,7);
    box(1.023*s,.72,.856,.533,.029,.025,glow,18);
   }
   for(let i=-1;i<=1;i++){
    const T=F.sub(i*.507,-.126+.063*i*i,-.115,i*.267);
    T.box(0,0,.94,.254,.164,.031,steel,7);
    T.box(0,-.017,.956,.052,.065,.29,black,7);
    screen(T,0,.009,1.08,.512,.318,i===0);
    if(i===0){
     const a=(t,r)=>[.025+sin(t)*r,.062,1.239+cos(t)*r];
     for(let j=0;j<20;j++)T.rod(a(tau*j/20,.116),a(tau*(j+1)/20,.116),.0027,0x66a8b8,4,18);
    }else{
     for(let j=0;j<5;j++){
      const h=.063+.112*(.5+.5*sin(j*1.48));
      T.box(-.172+.04*j,.059,1.137,.019,.008,h,0x46ac97,18);
     }
     for(let j=0;j<3;j++)T.box(.111,.061,1.164+j*.044,.143-.022*j,.012,.009,0x8fc7dc,18);
    }
   }
   box(0,.124,.942,.456,.164,.032,slate);
   for(let j=0;j<4;j++)box(0,.069+j*.033,.971,.409,.014,.008,steel,7);
   for(const s of [-1,1])cap(1.073*s,.107,.943,.052,.151,s===1?silver:slate);
   cap(0,.588,.078,.042,.464,steel);
   for(let i=0;i<5;i++){
    const t=i*tau/5;
    rod([0,.588,.172],[.301*cos(t),.588+.301*sin(t),.096],.026,black);
    cap(.301*cos(t),.588+.301*sin(t),.011,.042,.063,charcoal,7);
   }
   box(0,.587,.518,.492,.478,.089,black);
   box(0,.831,.561,.433,.083,.487,charcoal);
   for(let i=0;i<7;i++)box(0,.881,.633+.053*i,.378,.011,.017,0x534a46);
   for(const s of [-1,1]){
    box(s*.236,.593,.561,.031,.067,.203,steel);
    box(s*.236,.581,.764,.065,.332,.035,black);
   }
  }

  function rock(F,x,y,z,w,h){
   const a=rnd()*tau;
   const lower=ring(6,t=>F.p(x+w*cos(t+a),y+.79*w*sin(t+a),z-.137*h-.019));
   const upper=ring(6,t=>F.p(x+w*(.07+cos(t+a)*(.517+rnd()*.391)),y+w*.706*sin(t+a),z+h*(.39+.46*rnd())));
   const c=tint(0x8a5e4b,0xce865b,rnd());
   connect(lower,upper,c);
   fan(F.p(x+w*.047,y-w*.098,z+h),upper,tint(c,0xf1b380,.27));
  }
  function bed(x,y,w,d,h,a,n,detail=false){
   const F=view.sub(x,y,0,a);
   const point=(u,v)=>h*max(0,1-u*u-v*v);
   const count=18;
   let last;
   for(let j=0;j<4;j++){
    const r=1.04-j*.259;
    const row=ring(count,t=>{
     const m=r*(.932+.146*rnd());
     return F.p(cos(t)*m*w,sin(t)*m*d,j===0?-.038:point(r,0)*(.858+.174*rnd()));
    });
    if(last)on(6,()=>connect(last,row,j%2?0xc38354:0xb66c43));
    last=row;
   }
   on(6,()=>fan(F.p(0,0,h),last,0xca8556));
   for(let i=0;i<n;i++){
    const t=2.39996*i,r=sqrt((i+.21)/n);
    const u=cos(t)*r,v=sin(t)*r;
    const X=w*u,Y=d*v,Z=point(u,v)*.931-.022;
    const size=.073+rnd()**1.784*(detail?.229:h>1?.746:.483);
    const k=greens[Math.floor(rnd()*greens.length)];
    if(i%5===1)rock(F,X,Y,Z,size*1.27,size*(.64+.48*rnd()));
    else if(i%3===1&&!detail)tuft(F,X,Y,Z,size,size*1.34,k);
    else plant(F,X,Y,Z,size,size*(.76+rnd()),k,detail?9:5);
    if(detail&&i%5!==1)grass(F,X,Y,Z+.012,size,k);
   }
   if(detail)for(let i=0;i<66;i++){
    const t=rnd()*tau,r=.6+.367*rnd(),X=w*r*cos(t),Y=d*r*sin(t),Z=point(r,0)-.018,k=.023+rnd()*.087;
    fan(F.p(X,Y,Z+k),ring(4,t=>F.p(X+k*cos(t),Y+k*sin(t),Z-.028)),0x8e604a);
   }
  }
  function bollard(x,y,z,h=.59){
   const F=view.sub(x,y,z);
   F.cap(0,0,-.123,.018,h+.074,steel,6);
   F.cap(0,0,h-.149,.052,.128,black,8);
   F.cap(0,0,h-.094,.056,.044,glow,8,18);
   F.cap(0,0,h-.021,.032,.041,steel,8);
  }
  function grass(F,x,y,z,w,c){
   const q=(u,v,h)=>F.p(x+u*w,y+v*w,z+h*w);
   for(let i=0;i<12;i++){
    const t=2.39996*i,r=.34+.78*rnd(),u=cos(t),v=sin(t),h=1.13+.61*rnd()-.469*r;
    const near=q(u*.176,v*.176,-.117), tip=q(u*r,v*r,h);
    const left=q(u*.55*r-v*.084,v*.55*r+u*.084,h*.726);
    const right=q(u*.69*r+v*.067,v*.69*r-u*.067,h*.631);
    const col=tint(c,0xc3b546,rnd()*.423);
    tri(near,left,tip,col);tri(near,tip,right,col);
    if(i%5===0){
     const dot=.065+.081*rnd(),U=u*r,V=v*r;
     tri(q(U-dot,V-dot,h),q(U+dot,V+dot,h),q(U,V,h+dot*1.594),rnd()>.5?0xb85645:0xf1bc4b);
    }
   }
  }
  function field(){
   bed(-3.994,-7.475,1.667,4.723,.271,-.213,88,true);
   bed(-.126,-5.524,1.814,2.692,.207,-.492,54,true);
   bed(-3.498,-13.413,1.388,3.022,.319,.048,79,true);
   bed(-3.607,-22.62,2.816,2.416,.555,.134,49);
   bed(7.594,-16.692,1.749,2.561,.265,.571,26);
   bed(10.02,-32.819,5.585,4.161,.718,.596,68);
   bed(21.133,-38.856,4.057,2.617,.564,-.912,31);
   rock(view,.406,-5.247,.166,.736,.443);
   rock(view,1.763,-5.719,.071,.49,.314);
   rock(view,-1.963,-8.119,.013,.368,.309);
   tree(view,-2.78,-9.36,.133,1.423,true);
   tree(view,-4.344,-11.321,.266,1.855,true);
   tree(view,-3.343,-15.113,.213,2.324,true);
   tree(view,9.352,-32.915,.573,6.169,true);
   tree(view,8.121,-31.265,.525,4.546);
   for(const [x,y,z] of [[-1.475,-4.98,.198],[1.436,-8.71,.016],[-2.815,-10.091,.178],[7.93,-16.064,.195]])bollard(x,y,z);
   // Layered perimeter berms screen the junction of the dome and the floor.
   for(let i=0;i<12;i++){
    if(i>=1&&i<=4)continue;
    const y=10-6.38*i,x=-26.812+1.398*cos(i*.737);
    const X=c0*x-s0*y,Y=c0*y+s0*x;
    bed(X,Y,4.91,5.189,2.186,.14,31);
    tree(world,x,y,1.822,3.029+2*rnd());
    tree(world,x+2.5,y+1,1.05,1.873+1.81*rnd());
   }
   for(let i=0;i<11;i++){
    const x=-28.2+i*5.646;
    if(Math.abs(x)<1.4)continue;
    tree(world,x,-61.24+rnd()*4,0,3.161+3.5*rnd());
    tree(world,29,-63+6*i,.012,3.22+rnd()*3);
   }
   for(let i=0;i<6;i++){
    const x=-15.6+i*5.521;
    bed(x,10.278,3.1,2.111,.488,0,22);
    tree(view,x,10.279,.31,2.541+1.51*rnd());
   }
  }

  on(9,()=>{
   roof();
   lab(-14.44,-14.64,8.9,true);
   lab(16.62,-13.17,7.014,false);
   pod(4.036,-22.974,2.318,0);
   pod(-4.934,-44.71,2.596,1);
   pod(4.736,-51.519,2.463,2);
   pod(16.651,-41.906,2.328,3);
   pod(27.148,-49.134,2.591,4);
   bridge();landing();
   consoleDesk();
   field();
  });
 }
}];
