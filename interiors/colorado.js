// Colorado Space Coalition, Mission Operations Teaching Center. The two
// vanishing points of the rendering fix the angle of the desks and glazing.
// Metric dimensions, room depth beyond the camera and furnishings are estimates.
export const rooms = [{
  site:'springs', photo:7, title:'Mission operations teaching center',
  eye:[0,0,1.70], target:[-7.39,-6.737,1.70], fov:68.25, shift:-.383, fill:1,
  floor:0, ceiling:3.02, bounds:[-8.16,-7.03,1.19,2.16],
  build: operations
}];

function operations(api) {
  const {tri,quad,slab,rect,axis,disk,connect,dome,azBeam,withFinish,
    signage,screenPanel,marks,flat} = api;
  const {PI,cos,sin} = Math, tau = 2*PI;
  const dark = 0x141722, ink = 0x0b0e17, frame = 0x212635;
  const steel = 0x92929a, brass = 0xc7995e, amber = 0xffd99b;
  const wall = 0x4d4b50, birch = 0xd5b599, pale = 0xf4eadd;
  const blue = 0x447cfa, cyan = 0x6ad2ff;
  const box = (x,y,w,d,z,h,color,finish=9,a=0) => withFinish(finish,()=>{
    slab(x,y,w,d,z,h,color,a);
    if (z>.84) quad(...rect(x,y,w,d,a,z),color);
  });
  const beam = (p,q,r,color,n=5,finish=9) =>
    withFinish(finish,()=>azBeam(p,q,r,color,n));
  const cylinder = (x,y,r,z,h,color,finish=9,n=12) =>
    withFinish(finish,()=>disk(x,y,r,r,z,h,color,0,color,n));
  const loop = (n,point) => Array.from({length:n},(_,i)=>point(tau*i/n,i));
  const place = (x,y,a=0) => {
    const p = (u,v,z) => axis(x,y,u,v,a,z);
    const part = (u,v,w,d,z,h,color,m=9) => {
      const [X,Y] = p(u,v,z);
      box(X,Y,w,d,z,h,color,m,a);
    };
    const rod = (v,w,r,c,n=5,m=9) => beam(p(...v),p(...w),r,c,n,m);
    return {p,part,rod};
  };
  const shadow = (x,y,rx,ry,strength=.66,a=0) => marks.push([x,y,rx,ry,strength,a]);
  const pool = (x,y,rx,ry,strength=.4) => marks.push([x,y,rx,ry,strength,0,1]);
  function tint(a,b,t) {
    const mix=s=>Math.round((a>>s&255)*(1-t)+(b>>s&255)*t);
    return mix(16)<<16|mix(8)<<8|mix(0);
  }

  // Only the lit faces of real displays reuse portions of the plate.
  // Perspective-correct small strips preserve the screen graphics when
  // viewed obliquely, and remain on the monitor as the visitor walks.
  function display(point,crop,steps=1) {
    const [tl,tr,br,bl] = crop;
    const leftHeight = bl[1]-tl[1], rightHeight = br[1]-tr[1];
    const texel = (t,lower) => {
      const ratio=t*leftHeight / (t*leftHeight+(1-t)*rightHeight);
      const a = lower ? bl : tl, b = lower ? br : tr;
      return [(a[0]+(b[0]-a[0])*ratio)/1072,(a[1]+(b[1]-a[1])*ratio)/715];
    };
    for(let i=0;i<steps;i++) {
      const u=i/steps,v=(i+1)/steps;
      screenPanel('media/co/operations.webp',
        [point(u,0),point(v,0),point(v,1),point(u,1)],
        [texel(u,0),texel(v,0),texel(v,1),texel(u,1)]);
    }
  }
  const art = {
    globe:[[369,330],[458,345],[454,421],[368,398]],
    sky:[[838,418],[1016,456],[1008,583],[830,532]],
    plots:[[474,344],[616,377],[604,464],[472,432]],
    orbit:[[737,404],[814,417],[810,516],[735,492]],
    chart:[[910,307],[984,316],[969,370],[907,364]],
    usa:[[794,296],[901,305],[898,364],[792,350]],
    map:[[692,92],[951,55],[950,240],[691,232]],
    vehicle:[[963,167],[1055,159],[1055,261],[963,257]],
    earth:[[964,65],[1057,51],[1057,148],[962,154]]
  };

  function shell() {
    box(-3.52,-2.52,9.98,10.08,-.16,.16,0x292832);
    for (let i=0;i<16;i++) for (let j=0;j<16;j++) {
      const x=-8.17+i*.62,y=-7.16+j*.62;
      flat(x,y,.617,.617,[0x444149,0x45424c,0x403e48,0x42414b][(i*11+j*j+3*j)%4],0,.001);
    }
    box(-3.52,-7.57,10.02,.18,0,3.69,wall);
    box(-3.52,2.49,10.02,.19,0,3.69,wall);
    box(1.52,-2.53,.16,10.12,0,3.69,0x343743);
    box(-8.53,-7.13,.16,.83,0,3.65,wall);
    box(-8.53,2.02,.16,.96,0,3.65,wall);
    for (let i=0;i<10;i++) {
      box(-7.94+i*.978,2.371,.965,.041,.12,2.92,i%2?0x4b4a51:0x55505a);
      box(1.425,-6.96+i*.98,.044,.967,.12,2.92,i%2?0x3d404a:0x464653);
    }
    for (const side of [-1,1]) {
      box(-3.51,side<0?-7.45:2.337,9.95,.053,0,.13,dark);
      box(side<0?-8.426:1.379,-2.52,.067,9.89,0,.125,dark);
    }
    // Staggered oak ceiling baffles, recessed tracks and linear lights.
    box(-3.50,-2.54,10.1,10.14,3.62,.17,0x171a25);
    for (let i=0;i<82;i++) {
      const y=-7.38+i*.12;
      const tone=[0x9d6d48,0x916446,0x9a6b4e,0x8d6146,0xad7955][(i*13+i*i)%5];
      box(-3.51,y,9.87,.111,3.53,.104,tone,19);
    }
    for (const x of [-7.23,-2.03,.92]) box(x,-2.52,.114,9.92,3.372,.183,frame);
    for (const y of [-7.15,-5.99,-4.92,-3.61,-2.42,-1.2,.42,1.71]) {
      box(-3.51,y,9.87,.074,3.493,.063,0x171921);
      for (let i=0;i<3;i++) {
        const x=-6.45+i*3.03;
        const width=y<-3?.074:y>0?.046:.108;
        box(x,y,1.84,width+.024,3.449,.061,dark);
        box(x,y,1.74,width,3.427,.022,0xffdcac,18);
      }
    }
    // Angled blue reveal beside the video wall and hanging black rail.
    box(-4.26,-7.434,5.78,.103,1.045,2.47,0x191b25);
    for (const x of [-7.37,-1.09]) {
      box(x,-7.315,.28,.33,.02,3.53,0x46526c);
      box(x,-7.141,.255,.025,.32,3.1,0x3e4e82);
      // Recessed blue strips wash the adjacent fins with cool light.
      withFinish(18,()=>{
        const p=(t,h)=>[x-.1275+.255*t,-7.126,h];
        const q=(t,h)=>[x+.146,-7.137-.324*t,h];
        for(let i=0;i<20;i++) {
          const a=i/20,b=(i+1)/20;
          quad(p(a,.32),p(b,.32),p(b,3.42),p(a,3.42),
            tint(0x26365b,0x477cff,Math.pow(b,.81)));
          quad(q(a,.32),q(b,.32),q(b,3.42),q(a,3.42),
            tint(0x477cff,0x152555,Math.sqrt(a)));
        }
      });
      box(x+.135,-7.144,.026,.033,.34,3.08,0x7dbeff,18);
    }
    box(-4.244,-7.31,6.10,.19,3.413,.127,ink);
    box(-4.244,-7.38,5.70,.051,.958,.087,blue,18);
    for(let i=0;i<9;i++) {
      const x = -6.97+i*.687;
      box(x,-7.39,.665,.11,.15,.783,i%2?0x393d50:0x393b4a);
      box(x,-7.32,.183,.024,.852,.019,steel,7);
    }
    // Recessed graphite doors with brushed metal hardware and signage.
    for (const x of [-7.916,.106]) {
      box(x,-7.437,.914,.078,.01,2.234,dark);
      box(x,-7.388,.829,.034,.021,2.17,0x555257);
      box(x+.30,-7.357,.088,.013,.852,.302,0x777b80,7);
      box(x+.24,-7.303,.166,.041,1.003,.028,steel,7);
      box(x,-7.35,.216,.036,1.529,.148,frame);
      signage(x<0?'LAB':'EXIT',x,-7.329,1.602,.144,.047,0,pale);
    }

    // Side wall display niches and the observer's rear workbench, visible
    // when turning back from the opening camera.
    box(1.365,-2.74,.102,4.34,.545,2.17,frame);
    for (let i=0;i<21;i++) box(1.299,-4.80+.206*i,.099,.168,.56,2.14,0x93684e,19);
    box(1.201,-2.74,.118,3.20,1.13,1.17,ink);
    box(1.135,-2.74,.016,3.08,1.19,1.05,0x232b44);
    signage('MISSION OPERATIONS',1.123,-2.74,1.84,2.50,.161,PI/2,pale);
    signage('COLORADO SPRINGS',1.123,-2.74,1.52,1.43,.076,PI/2,cyan);
    box(1.113,-2.74,.022,1.68,1.673,.014,blue,18);
    trackingPanel();
    box(-3.16,2.05,7.45,.63,.81,.067,birch,19);
    box(-3.16,2.02,7.39,.498,.086,.724,frame);
    for (let i=0;i<10;i++) {
      const x = -6.46+.732*i;
      box(x,1.753,.718,.03,.121,.68,0x454752);
      box(x,1.722,.15,.035,.702,.023,steel,7);
    }
    for(let i=0;i<3;i++) {
      const x=-5.74+2.44*i;
      box(x,2.303,2.31,.083,1.186,1.352,ink);
      display((u,v)=>[x-2.253*(u-.5),2.256,2.504-1.274*v],
        [art.usa,art.map,art.plots][i],4);
      box(x,2.255,.097,.011,1.202,.011,0x525863);
      box(x-.981,2.255,.026,.012,1.204,.006,blue,18);
      // A slim presentation unit below each display.
      box(x-.69,2.128,.424,.342,.877,.114,frame,7);
      for (let j=0;j<2;j++) {
        box(x-.69,1.955,.412,.018,.889+j*.048,.04,0x171a22);
        box(x-.844,1.94,.018,.015,.904+j*.048,.006,cyan,18);
        for(let k=0;k<19;k++)box(x-.752+.012*k,1.943,.006,.009,.9+j*.048,.019,0x393c48);
      }
      for(let j=0;j<3;j++) {
        box(x+.247+j*.014,2.005,.334,.272,.878+j*.012,.011,j===1?pale:0xbfbcbc,9,-.08+j*.07);
      }
      beam([x+.142,1.935,.921],[x+.28,2.026,.921],.007,0x2d3c57,7);
      box(x+.808,2.214,.235,.264,.877,.315,0x414554);
      for(let k=0;k<6;k++) {
        box(x+.716+.035*k,2.159,.032,.214,.888,.309-.03*(k%3),
          [0xab876e,0x737987,0x3b5384,0x111725][(k+i)%4]);
        box(x+.716+.035*k,2.046,.026,.014,1.043,.094,pale);
      }
    }
  }

  // Continue the oak lining around the corner beside the rear workbench.
  // The globe, orbit and lettering stand clear of the backing plate.
  function trackingPanel() {
    box(1.369,1.117,.071,2.406,.41,2.39,frame);
    for (let i=0;i<16;i++) box(1.33,-.01+i*.15,.084,.126,.43,2.35,0x93684e,19);
    for (let i=0;i<5;i++) box(.64+i*.15,2.319,.126,.086,.43,2.35,0x93684e,19);
    box(1.278,1.16,.024,2.23,.892,.019,amber,18);
    box(1.264,1.157,.075,1.847,1.076,.931,ink);
    box(1.222,1.157,.016,1.802,1.1,.883,0x223352);
    box(1.21,1.275,.008,.005,1.3,.482,0x9ebedd,18);
    signage('ORBITAL',1.206,1.625,1.616,.445,.066,PI/2,pale);
    signage('TRACKING',1.206,1.686,1.498,.567,.066,PI/2,pale);
    box(1.206,1.68,.008,.555,1.393,.009,cyan,18);
    const ring=(x,ry,rz,tilt,hue,r=.0018)=>{
      const point=t=>[x,.778+ry*cos(t)*cos(tilt)-rz*sin(t)*sin(tilt),
        1.54+ry*cos(t)*sin(tilt)+rz*sin(t)*cos(tilt)];
      for(let i=0;i<48;i++) beam(point(tau*i/48),point(tau*(i+1)/48),r,hue,5,18);
    };
    ring(1.206,.22,.22,0,cyan,.0028);
    ring(1.205,.091,.22,0,blue);
    ring(1.205,.22,.062,0,blue);
    ring(1.195,.375,.132,.51,pale,.0031);
  }

  function wallDisplays() {
    const pieces = [
      [-6.733,-5.523,[[608,94],[685,81],[685,253],[609,251]],4],
      [-5.469,-2.664,[[690,80],[952,40],[952,264],[689,255]],9],
      [-2.627,-1.817,[[960,41],[1064,23],[1061,268],[959,264]],4]
    ];
    for (const [a,b,crop,n] of pieces) {
      const x=(a+b)/2,w=b-a;
      box(x,-7.361,w+.034,.076,1.274,2.034,ink);
      box(x,-7.318,w,.015,1.30,1.979,0x214180,18);
      display((u,v)=>[a+u*w,-7.307,3.279-1.979*v],crop,n);
      box(b-.048,-7.307,.021,.013,1.284,.007,cyan,18);
    }
  }

  // The observer gallery is a separate room through the left-hand glazing.
  function gallery() {
    box(-8.524,-2.60,.15,8.4,2.925,.70,frame);
    box(-8.428,-2.60,.057,8.4,2.891,.05,dark);
    box(-8.429,-2.6,.064,8.4,.36,.049,frame);
    box(-8.524,-2.6,.14,8.4,0,.38,0x56505a);
    for (let j=0;j<73;j++) box(-7.937,-6.783+.116*j,1.119,.109,3.337,.18,
      j%3===0?0xab7653:0x956b4e,19);
    for(const y of [-6.64,-5.02,-3.84,-2.1,-.78,.16,1.58]) {
      box(-7.955,y,1.087,.062,3.316,.028,ink);
      box(-7.957,y,.705,.032,3.302,.017,0xffecc3,18);
    }
    const bays = [-6.75,-5.37,-4.12,-2.93,-1.8,-.64,.49,1.61];
    for (const y of bays) box(-8.47,y,.157,.071,.37,2.56,frame,7);
    for (let i=0;i<bays.length-1;i++) {
      const a=bays[i],b=bays[i+1];
      withFinish(17,()=>quad([-8.51,a,.38],[-8.51,b,.38],[-8.51,b,2.93],[-8.51,a,2.93],0xa1bfd9));
    }
    box(-11.85,-2.41,6.67,10.113,-.16,.16,0x857872);
    box(-11.85,-2.41,6.67,10.113,3.25,.168,0xe3d9c8);
    for (const y of [-7.44,2.46]) box(-11.84,y,6.7,.128,0,3.38,0xd7ba99);
    for (const x of [-9.51,-11.26,-13.02,-14.61]) {
      box(x,-2.51,.12,9.87,3.18,.09,0x9b887d);
      for(let i=0;i<5;i++) box(x,-6.54+i*1.99,.036,1.574,3.175,.01,0xffeecf,18);
    }
    // Windows in the rear of the lab look toward the Front Range. The
    // exterior sky is diffuse so the room lights come from the fixtures.
    box(-15.20,-2.51,.09,10.03,.01,3.46,0xb6d9ff);
    for (let i=0;i<8;i++) {
      const y=-7.4+i*1.24;
      box(-15.02,y,.188,.083,0,3.26,0x636476,7);
      box(-15.04,y+.61,.143,1.226,.02,.803,0xb5a79c);
    }
    for (let i=0;i<42;i++) {
      const p = (t,z) => [-15.08,-7.47+.236*t,z];
      const ridge = t => p(t,1.70+.25*sin(t*.43)+.081*cos(1.51*t));
      quad(p(i,.81),p(i+1,.81),ridge(i+1),ridge(i),0x808da8);
    }
    for(let j=0;j<6;j++) {
      const x=-14.53+1.08*j;
      box(x,-7.337,1.044,.09,.84,2.087,j===1||j===3?0x8fa4c1:0xc0d7f2);
      box(x,-7.274,1.042,.068,.824,.741,0x73676a);
      box(x,-7.263,.067,.078,.83,2.093,0x5b5b67);
      box(x,-7.247,.958,.039,2.547,.34,0x8b8d9e);
      box(x,-7.202,.97,.048,2.486,.038,amber,18);
    }
    for(const x of [-14.19,-11.81,-9.53]) {
      box(x,-6.91,.406,.447,0,3.23,0xceb69c);
      box(x,-6.678,.402,.036,0,.117,0x61555a);
      box(x,-6.66,.31,.032,2.574,.029,amber,18);
    }
    for(let j=0;j<3;j++) {
      const x=-12.754+j*1.233;
      box(x,-5.552,.055,.088,0,3.24,0x5a5153,7);
      box(x,-5.554,1.218,.044,2.748,.506,0x889bbb);
      box(x,-5.512,1.182,.038,2.704,.05,0x534748);
    }
    withFinish(17,()=>quad([-13.37,-5.559,.115],[-9.68,-5.559,.115],
      [-9.68,-5.559,2.718],[-13.37,-5.559,2.718],0x829ecd));
    for (const x of [-9.36,-12.89]) {
      box(x,-2.73,.82,7.24,0,.78,0x85766a);
      box(x,-2.73,.93,7.36,.78,.046,0xf5e3ce);
      for (let j=0;j<5;j++) {
        const y=-5.83+1.48*j;
        box(x,y,.09,.62,.964,.366,frame);
        box(x,y,.06,.078,.806,.173,steel);
        box(x,y,.149,.235,.826,.022,steel,7);
        box(x+.056,y,.023,.556,.991,.301,j%2?0x41648a:0x634b41,18);
        for(let k=0;k<4;k++)box(x+.071,y-.064,.009,.34-.05*((j+k)%3),
          1.233-k*.033,.014,0xa6bec8,18);
        box(x+.27,y,.127,.39,.826,.021,frame);
        box(x,y+.472,.36,.214,.826,.35,0xe1cda9);
        box(x+.188,y+.472,.016,.193,.872,.231,0x4c5363);
        for(let k=0;k<3;k++) box(x+.199,y+.473,.009,.173,.884+k*.034,.02,0x262c39);
        box(x+.199,y+.477,.009,.111,1.033,.051,cyan,18);
        box(x+.413,y,.034,1.063,.047,.674,0xab9b90);
        box(x+.438,y,.021,.164,.62,.022,0x70625a);
      }
    }
    satellite();
  }

  function satellite() {
    // Suspended thermal-foil bus and two separately articulated solar wings.
    const {p,part,rod}=place(-10.78,-2.69,.13);
    part(0,0,.631,.552,1.768,.58,0xc19452,7);
    const gold=[0xbd8847,0xf1ce8e,0xd3a461,0xe1b672,0x95703f];
    withFinish(7,()=>{
      for(let i=0;i<7;i++) for(let j=0;j<7;j++) {
        const point=(u,v,d=0)=>p(.319+d,-.274+(i+u)*.078,1.767+(j+v)*.083);
        const corners=[point(0,0),point(1,0),point(1,1),point(0,1)];
        const center=point(.5+.14*sin(i+j),.5,.024+.017*cos(2*i+j));
        for(let t=0;t<4;t++) tri(corners[t],corners[(t+1)%4],center,gold[(i+3*j+t)%5]);
      }
    });
    part(.352,0,.086,.302,1.934,.279,0x494a57,7);
    part(.394,0,.021,.256,1.946,.244,0x282933,7);
    const lens=(x,r)=>loop(20,t=>p(x,r*cos(t),2.069+r*sin(t)));
    withFinish(7,()=>{
      connect(lens(.407,.115),lens(.451,.105),steel);
      connect(lens(.451,.105),lens(.452,.093),0xe6ddcb);
      connect(lens(.452,.093),lens(.428,.081),ink);
      connect(lens(.428,.081),lens(.432,.065),0x395485);
    });
    withFinish(13,()=>connect(lens(.432,.065),lens(.438,0),0x101d36));
    for (const k of [-1,1]) {
      rod([0,k*.22,2.327],[0,k*.22,3.256],.006,steel);
      rod([.097,k*.16,2.038],[-.047,k*.44,2.038],.036,steel,7,7);
      rod([.32,k*.277,1.778],[.322,k*.277,2.335],.011,brass,6,7);
      rod([.315,k*.266,1.793],[.35,k*.105,1.632],.008,steel,6,7);
      part(.354,k*.232,.037,.048,2.235,.107,pale,7);
      part(.366,k*.232,.026,.034,2.281,.044,ink);
      const panel=(u,v,d)=>k>0?
        p(-.04-.42*u+.738*v+.62*d,.394+.555*u+.278*v+.181*d,2.046+.218*u+.601*v-.77*d):
        p(-.042-.029*u+d,-.394-u,2.047+v+.031*d);
      const sheet=d=>[panel(0,-.264,d),panel(1.044,-.264,d),panel(1.044,.264,d),panel(0,.264,d)];
      withFinish(7,()=>{
        quad(...sheet(-.014),0x797887);
        quad(...sheet(.014),0x94949f);
        connect(sheet(-.014),sheet(.014),steel);
      });
      for (let i=0;i<8;i++) for(let j=0;j<4;j++) {
        const u=.009+i*.129,v=-.254+j*.129;
        quad(panel(u,v,.018),panel(u+.123,v,.018),panel(u+.123,v+.123,.018),
          panel(u,v+.123,.018),(i+j)%3?0x202e59:0x253b66);
      }
    }
    withFinish(7,()=>dome(-10.78,-2.69,.322,.288,.134,brass,0,2.343,16,5));
    cylinder(-10.78,-2.69,.185,1.683,.122,brass,7);
    cylinder(-10.78,-2.69,.106,1.644,.046,frame,7);
    cylinder(-10.78,-2.69,.091,1.636,.017,steel,7);
    for(let j=0;j<3;j++) rod([.166,0,2.406],[.146,.123*(j-1),2.529],.009,steel,5,7);
  }

  // Individual screens use separate housings, stands, feet and cabling.
  function monitor(x,y,w,h,name,angle=0) {
    const {p,part,rod}=place(x,y,angle),z=y<-3?.808:.797;
    part(0,-.03,w,.055,z,h,ink);
    part(0,-.066,w*.70,.027,z+.039,h-.083,frame);
    part(0,-.05,.249,.197,.75,.023,dark);
    part(0,-.05,.18,.142,.774,.009,frame);
    part(0,-.085,.051,.042,.771,.274,0x34343b,7);
    part(0,-.085,.103,.065,.944,.118,0x181a1f);
    part(w*.415,.001,.009,.009,z+.008,.004,cyan,18);
    part(0,-.004,.071,.009,z+.004,.004,steel);
    for (let i=0;i<9;i++) part((i-4)*.028,-.083,.019,.009,z+h-.089,.042,ink);
    display((u,v)=>p((u-.5)*(w-.028),.001,z+h-.012-v*(h-.033)),art[name],3);
    const cable=[[.081,-.074,.974],[.126,-.132,.785],[.176,-.161,.756],
      [.183,-.192,.756],[.112,-.234,.756],[.076,-.258,.756]];
    for (let i=1;i<cable.length;i++) rod(cable[i-1],cable[i],.004,ink,4);
  }

  function bench(front) {
    const near = !front, y = near?-2.12:-4.55;
    const x0 = near?-7.94:-6.36, x1 = -.13, w=x1-x0, x=(x0+x1)/2;
    box(x,y+.051,w,.86,.695,.054,0xbc977e,19);
    withFinish(19,()=>{
      for(let j=0;j<60;j++) {
        const v=(j+.5)/60*.86-.379;
        const bright=Math.exp(-Math.pow((v-.177)/.25,2));
        flat(x,y+v,w,.86/60,tint(0xb9967d,0xf7d7b6,bright),0,.75);
      }
    });
    box(x,y+.476,w-.016,.018,.68,.029,0x5d443e);
    box(x,y-.33,w,.051,.177,.485,0x4a4446);
    box(x,y-.29,w-.072,.054,.751,.013,0x323036);
    box(x,y-.308,w-.12,.016,.764,.006,ink);
    box(x,y-.35,w-.008,.021,.685,.032,amber,18);
    for(let i=0;i<=4;i++) {
      const xx=x0+.119+(w-.238)*i/4;
      box(xx,y,.105,.714,.021,.68,0x403a40,7);
      box(xx,y,.162,.734,.008,.083,dark);
      shadow(xx,y,.283,.824,.59);
    }
    const displays = near ? [
      [-7.48,.663,.416,'map'],[-6.742,.751,.416,'earth'],[-5.96,.766,.416,'plots'],
      [-5.15,.792,.411,'globe'],[-4.316,.81,.391,'map'],[-3.39,.955,.359,'globe'],
      [-2.417,.921,.35,'plots'],[-1.565,.728,.343,'orbit'],[-.856,.625,.342,'sky']
    ] : [
      [-5.87,.692,.438,'plots'],[-5.154,.69,.431,'usa'],[-4.423,.693,.424,'vehicle'],
      [-3.68,.704,.424,'map'],[-2.945,.683,.421,'earth'],[-2.238,.676,.412,'usa'],
      [-1.533,.675,.391,'chart'],[-.837,.68,.392,'sky']
    ];
    displays.forEach(([X,W,H,src],i) => monitor(X,y,W,H,src,(i%2?-.024:.024)));
    // Power and signal leads disappear into a recessed cable tray.
    for (let j=0;j<displays.length;j++) {
      const [X,W]=displays[j];
      box(X+.215,y+.076,.114,.083,.753,.024,0x222632);
      for(let n=0;n<4;n++)box(X+.183+n*.02,y+.119,.013,.009,.76,.006,0xb7a585,7);
      box(X+.256,y+.117,.007,.008,.76,.006,cyan,18);
      const path=t=>[X+.227+.052*sin(5*t+j*.92),y+.068-.342*t,.759+.003*sin(9*t)];
      for(let k=0;k<12;k++) beam(path(k/12),path((k+1)/12),.0034,dark,5);
      box(X-W*.127,y+.035,.017,.014,.757,.051,dark);
      box(X+W*.127,y+.035,.017,.014,.757,.051,dark);
    }
    shadow(x,y,w*.62,.864,.33);
  }

  function keyboard(x,y) {
    box(x,y,.416,.152,.75,.016,ink);
    for (let j=0;j<6;j++) for (let i=0;i<18;i++) {
      if (j===5 && i>3 && i<10) continue;
      const w = j===5 && i===3 ? .151 : .018;
      const u=x-.198+i*.022+(w-.018)/2,v=y-.061+j*.024;
      flat(u,v,w,.018,i>14?0x41434e:0x33343c,0,.772);
      if(j!==5) flat(u-.002,v-.001,.006,.002,0x92939a,0,.773);
    }
    flat(x+.302,y,.146,.16,0x38313a,0,.753);
    withFinish(9,()=>dome(x+.3,y,.032,.051,.032,0x26242d,0,.753,10,4));
    for (const side of [-1,1]) {
      const path=t=>side>0?[x+.301+.109*t+.035*sin(8*t),y-.073-.363*t,.757+.002*cos(9*t)]:
        [x-.108-.128*t+.036*sin(10*t),y-.078-.356*t,.756+.002*cos(7*t)];
      for(let i=0;i<13;i++) beam(path(i/13),path((i+1)/13),.0031,ink,5);
    }
  }

  function notebook(x,y,a,pen=true) {
    const {part,rod}=place(x,y,a);
    part(0,0,.183,.228,.751,.009,0x3e4869);
    part(.002,0,.174,.223,.76,.011,pale);
    part(-.084,0,.009,.228,.763,.011,0x404054);
    for(let j=0;j<12;j++)part(.002,.072-j*.012,.141,.001,.771,.001,0xbbbbc3);
    if(pen) {
      rod([-.039,.063,.778],[.044,-.053,.778],.005,0x1c263c,7);
      rod([-.039,.063,.778],[-.045,.071,.778],.004,steel,6,7);
    }
  }
  function thermos(x,y,h,color) {
    const z=.75+h;
    withFinish(7,()=>loft(place(x,y).p,[
      [.75,.037,.037,0],[.754,.041,.041,0],[z-.043,.041,.041,0],
      [z-.031,.04,.04,0],[z-.025,.035,.035,0]],color,20));
    cylinder(x,y,.038,z-.026,.006,steel,7,20);
    cylinder(x,y,.035,z-.021,.005,0x25232a,9,20);
    cylinder(x,y,.038,z-.017,.019,0x2f2c32,7,20);
    cylinder(x,y,.032,z+.001,.007,0x403e46,9,20);
    box(x,y-.021,.025,.015,z+.008,.003,dark);
    box(x,y-.023,.016,.007,z+.011,.001,steel,7);
    if(h>.19) {
      for(const k of [-1,1])beam([x+.029*k,y+.012,z-.013],
        [x+.025*k,y+.022,z+.031],.003,steel,6,7);
      beam([x-.025,y+.022,z+.031],[x+.025,y+.022,z+.031],.003,steel,6,7);
    }
    shadow(x,y,.077,.066,.43);
  }

  function partition() {
    box(-4.248,-.668,7.36,.067,.007,.998,0x766556);
    box(-4.248,-.658,7.38,.111,1.002,.045,0xc19e83,19);
    for(let i=0;i<9;i++) {
      const x=-7.518+i*.817;
      box(x,-.626,.804,.027,.025,.948,0xb39882,19);
      box(x-.402,-.607,.019,.049,0,1.002,0x4a3f39);
      box(x,-.609,.765,.016,.977,.027,amber,18);
      // Graduated light on the oak where the diffuser is tucked under
      // the cap. The narrow illuminated lip is visible from both aisles.
      withFinish(19,()=>{
        const p=(u,v)=>[x+.391*u,-.611,.977-.381*v];
        for(let j=0;j<56;j++) {
          const a=j/56,b=(j+1)/56;
          quad(p(-1,a),p(1,a),p(1,b),p(-1,b),
            tint(0xa88f7a,0xffdda3,Math.pow(1-a,3.6)));
        }
      });
      box(x,-.61,.795,.019,.009,.081,0x594c4a);
      pool(x,-.571,.724,.376,.423);
    }
    // Low mobile equipment console just inside the left edge of the plate.
    const {part}=place(-2.03,-.028);
    for (const i of [-1,1]) for(const j of [-1,1])
      part(i*.372,j*.233,.059,.081,.006,.079,ink);
    part(0,0,.847,.526,.083,.72,0x333443);
    part(0,0,.882,.591,.795,.053,0xbba697,19);
    for (let j=0;j<3;j++) {
      part(0,.267,.821,.031,.107+.228*j,.219,0x4d4b55);
      part(0,.295,.193,.027,.259+.228*j,.025,steel,7);
    }
    part(.021,0,.719,.517,.85,.194,0x252430);
    part(.021,0,.702,.499,1.044,.017,0xbbb7ac);
    part(.028,0,.728,.539,1.061,.038,0x34343e);
    part(-.01,.257,.588,.079,.891,.08,ink);
    part(-.01,.296,.501,.11,.904,.021,pale);
    part(-.248,.273,.16,.032,1.007,.02,dark);
    for(let j=0;j<4;j++)part(-.282+.026*j,.293,.018,.014,1.011,.012,j===3?cyan:steel,18);
    for(let k=0;k<18;k++)part(.384,-.194+.019*k,.023,.009,.88,.124,ink);
    shadow(-2.03,-.028,.764,.396,.65);
  }

  // Chair cushions and thermoses use lofts in a local coordinate frame.
  // Rows are [z, horizontal radius, depth radius, y, x].
  function loft(p,rows,col,n=10) {
    let last;
    for (const [z,w,d,y,x=0] of rows) {
      const ring=loop(n,t=>p(x+w*cos(t),y+d*sin(t),z));
      if (last) connect(last,ring,col);
      last=ring;
    }
  }

  function caster(p,c,s) {
    // A rounded wheel with its axle tangent to the five-spoke base.
    let last;
    for (const [offset,r] of [[.03848,0],[.018,.032],[-.018,.032],[-.03848,0]]) {
      const ring=loop(8,t=>{
        const reach=.29+r*cos(t);
        return p(c*reach-s*offset,s*reach+c*offset,.035+r*sin(t));
      });
      if(last) connect(last,ring,ink);
      last=ring;
    }
  }

  function chair(x,y,a) {
    const {p,rod,part}=place(x,y,a);
    shadow(x,y,.50,.554,.84,a);
    shadow(x,y,.336,.44,.78,a);
    cylinder(x,y,.047,.079,.171,dark,9,10);
    cylinder(x,y,.028,.249,.187,steel,7,10);
    for (let j=0;j<5;j++) {
      const t=.73+tau*j/5, c=cos(t), s=sin(t);
      rod([0,0,.148],[c*.29,s*.29,.078],.022,frame,5,7);
      rod([c*.29,s*.29,.08],[c*.29,s*.29,.038],.013,ink);
      caster(p,c,s);
    }
    part(0,0,.247,.306,.373,.053,frame,7);
    loft(p,[[.393,.172,.17,0],[.418,.247,.244,0],[.462,.256,.247,-.008],
      [.488,.231,.232,-.008],[.496,0,0,0]],0x23232c,16);
    for (const side of [-1,1]) {
      rod([side*.158,0,.412],[side*.265,.016,.522],.018,ink);
      rod([side*.265,.016,.512],[side*.265,.016,.656],.017,frame,6,7);
      part(side*.265,-.032,.061,.242,.651,.033,0x29292e);
      rod([side*.077,.066,.403],[side*.103,.246,.44],.017,dark);
      rod([side*.103,.246,.44],[side*.132,.243,.714],.018,frame);
    }
    const mesh=(u,v)=>[(.204+.041*v)*u,.218+.069*v-.046*u*u,.513+.513*v];
    for (const side of [-1,1]) {
      rod(mesh(side,-.012),mesh(side,1.012),.019,ink,6);
      rod(mesh(side,.07),mesh(side,.54),.013,frame,5,7);
    }
    for (let i=0;i<=32;i++) {
      const v=i/32, u=2*v-1;
      // Separate fine warp and weft leave real openings through the back.
      if (i>0 && i<32) quad(...[mesh(u-.024,0),mesh(u+.024,0),
        mesh(u+.024,1),mesh(u-.024,1)].map(q=>p(...q)),0x222128);
      for (let j=0;j<6;j++) {
        const l=j/3-1,r=(j+1)/3-1;
        if (i===0 || i===32) rod(mesh(l,v),mesh(r,v),.021,ink,6);
        else quad(...[mesh(l,v-.01),mesh(r,v-.01),mesh(r,v+.01),
          mesh(l,v+.01)].map(q=>p(...q)),dark);
      }
    }
  }

  withFinish(9,()=>{
    shell();
    wallDisplays();
    gallery();
    bench(false);
    bench(true);
    for (const [x,y,a] of [[-.723,-1.766,-.04],[-2.414,-1.782,.05],[-4.036,-1.841,-.091],
      [-5.985,-1.821,.062],[-4.663,-4.225,-.15],[-2.063,-4.212,-.02]]) notebook(x,y,a);
    thermos(-.511,-1.92,.231,0x1c4142);
    thermos(-.632,-1.937,.139,0x312728);
    thermos(-2.591,-2.005,.228,0x343035);
    thermos(-5.095,-4.194,.155,0x484b4f);
    box(-.501,-1.743,.239,.177,.75,.011,0x817979,9,.032);
    box(-.499,-1.741,.236,.171,.761,.008,0xc0b6bf,9,-.044);
    partition();
    // Chair position and angle, followed by the keyboard's X coordinate.
    const desks=[
      [-6.58,-1.29,.075,-6.58],[-4.56,-1.29,.068,-4.56],
      [-2.88,-1.268,.044,-2.88],[-1.156,-1.29,.017,-1.161],
      [-5.49,-3.77,.091,-5.53],[-3.93,-3.81,.039,-4.05],
      [-2.59,-3.74,-.054,-2.59],[-1.16,-3.74,-.03,-1.16]
    ];
    desks.forEach(([x,y,a,keyX],i)=>{
      keyboard(keyX,i<4?-1.876:-4.305);
      chair(x,y,a);
    });
  });
}
