// Pittsburgh — southwest observation lounge. Local +Y runs into the room.
// Its terrace and the corresponding exterior model share the same floor level.
const floor=15.46, {cos,sin,PI:pi}=Math, tau=2*pi;
const oak=0x754a33, cherry=0x563326, brass=0xbb8758, dark=0x302d2c, linen=0xc9ab8f;
const signed=(v,e)=>Math.sign(v)*Math.abs(v)**e;

const matte=9, wood=19, light=11, glow=18, alloy=7, glass=17, mirror=13;

export const rooms=[{
  site:'pittsburgh',photo:12,title:'Skytram lounge',
  eye:[0,0,floor+1.65],target:[0,-9,floor+1.65],fov:74,shift:.076,sun:-8,fill:1,
  floor,ceiling:floor+4.7,bounds:[-11.8,-5.4,11.8,13.36],build
}];

function build(api){
  const {axis,tri,quad,connect,slab,rect,oval,azBeam,withFinish,rnd}=api;
  function cap(r,c,amount=1){
    const center=[0,1,2].map(i=>r.reduce((sum,p)=>sum+p[i],0)/r.length);
    for(let i=0;i<r.length;i++)tri(center,r[i],r[(i+1)%r.length],c,amount);
  }
  function loft(rings,c,finish=matte,closed=true){
    withFinish(finish,()=>{
      for(let i=1;i<rings.length;i++)connect(rings[i-1],rings[i],c);
      if(closed){cap(rings[0],c,.72);cap(rings.at(-1),c)}
    });
  }
  function frame(x,y,a=0,base=floor){
    const p=(u,v,z)=>axis(x,y,u,v,a,base+z);
    const rod=(A,B,r,c,f=matte,n=6)=>withFinish(f,()=>azBeam(p(...A),p(...B),r,c,n));
    function box(u,v,w,d,z,h,c,f=matte,top=c){
      const [X,Y,Z]=p(u,v,z);
      withFinish(f,()=>{
        slab(X,Y,w,d,Z,h,c,a,top);
        if(h>0&&z>.001)quad(...rect(X,Y,w,d,a,Z),c,.72)
      });
    }
    function turn(u,v,rows,c,f=matte,n=24){
      const [X,Y]=p(u,v,0);
      loft(rows.map(([z,r,d=r])=>oval(X,Y,r,d,base+z,a,n)),c,f);
    }
    function shell(rows,c,n=12,e=1,f=matte){
      loft(rows.map(([z,w,d,u=0,v=0])=>Array.from({length:n},(_,j)=>{
        const t=tau*j/n;
        return p(u+w*signed(cos(t),e),v+d*signed(sin(t),e),z);
      })),c,f);
    }
    function ell(u,v,z,w,d,h,c,n=10,e=1){
      shell([[-.99,.16],[-.77,.66],[-.36,.945],[.24,.99],[.70,.73],[.99,.16]]
        .map(([t,r])=>[z+h*t,w*r,d*r,u,v]),c,n,e);
    }
    // Radiused fabric and joinery sections, optionally raked along the back.
    function pad(u,v,w,d,z,h,r,c,lean=0,f=matte,n=3,seam=false){
      const b=Math.min(r*.72,h*.42);
      function rim(t,q){
        let ring=[];
        for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
          const rot=(j+i/n)*pi/2;
          ring.push(p(u+(j===0||j===3?1:-1)*(w/2-r)+(r-q)*cos(rot),
            v+(j<2?1:-1)*(d/2-r)+(r-q)*sin(rot)+lean*t/h,z+t));
        }
        return ring;
      }
      loft([rim(0,b),rim(.25*b,.23*b),rim(b,0),rim(h-b,0),rim(h-.25*b,.23*b),rim(h,b)],c,f);
      if(seam)withFinish(f,()=>connect(rim(h-b-.004,-.002),rim(h-b+.003,-.002),0x98795f));
    }
    return {p,box,rod,turn,ell,pad};
  }
  const room=frame(0,0);
  const {p,box,rod,turn,pad}=room;
  function hoop(x,y,r,w,h,depth,c,f){
    const sides=32;
    const section=[[r-w/2,h],[r+w/2,h],[r+w/2,h+depth],[r-w/2,h+depth]]
      .map(([R,z])=>oval(x,y,R,R,floor+z,0,sides));
    withFinish(f,()=>{
      for(let i=0;i<4;i++)connect(section[i],section[(i+1)%4],c);
    })
  }
  const spot=(x,y,h,r=.079)=>{
    turn(x,y,[[h-.018,r],[h+.003,r*1.07]],0x372821,alloy,16);
    turn(x,y,[[h-.021,r*.74],[h-.016,r*.74]],0xffd494,light,16);
  };
  withFinish(matte,()=>{
    grounds(api,cap,loft);
    skytram(api,frame,cap);
    terrace();
    furnishings();
    library();
  });

  function terrace(){
    box(0,6.98,43,29.04,-1.654,1.629,0x928d84,matte,0xb7a38f);
    box(0,-13.114,43,11.148,-2.182,.751,0x847d74,matte,0xab998a);
    box(0,-26.48,33.37,15.64,-4.085,.73,0xb6a58e,matte,0xc6b79e);
    for(const x of [-15.48,-7.72,0,7.72,15.48]){
      turn(x,-33.05,[[-15.21,.49],[-5.688,.49],[-4.085,1.441]],0xd9d1c3,matte,12);
      turn(x,-20.46,[[-15.21,.49],[-5.688,.49],[-4.085,1.441]],0xd9d1c3,matte,12);
    }
    for(let i=-9;i<=9;i++)box(1.827*i,-34.231,.021,.024,-3.361,1.096,0x978672,alloy);
    box(0,-34.23,33.16,.024,-2.271,.024,0xab947a,alloy);
    // Honed stone with brass channels set flush around the glass threshold.
    // Keep the substrate recessed under the full run of tile.
    box(0,3.84,25,19.53,-.027,.013,0x8b7762);
    for(let i=-9;i<=9;i++)for(let j=0;j<17;j++){
      const tint=[0xb39983,0xb49b87,0xbba28c,0xb79c87,0xb39881][Math.floor(5*rnd())];
      box(i*1.36,-5.297+j*1.19,1.355,1.186,-.022,.024,tint,alloy)
    }
    for(let j=0;j<2;j++)box(0,-6.176-j*1.19,42.95,.007,-.025,.003,0xa39381);
    for(let i=-15;i<=15;i++)box(1.4*i,-6.727,.007,1.621,-.025,.004,0x978879);
    box(0,-5.91,25,.154,-.026,.044,dark,alloy);
    box(0,-5.841,25,.014,.018,.008,0xc7a780,alloy);
    box(0,-5.96,25,.011,.018,.005,0xbda38b,alloy);
    // The sill separates the narrow lookout from a lower promenade.
    box(0,-7.56,30,.41,-.028,.349,0x9f8b76,matte,0xbfaa91);
    box(0,-7.56,30,.43,.32,.024,0xcdbaa6);
    box(0,-7.372,30,.076,.253,.04,0x836a52,matte);
    // Opal inset diffusers on the outer face of the parapet light the
    // promenade and return a warm grazing reflection to the stone floor.
    for(let x of [-8.76,-1.228,6.077]){
      box(x,-7.787,2.265,.054,-.458,.651,0xfcb877,glow);
      box(x,-7.788,2.291,.096,.194,.032,0x94745e,alloy);
    }
    for(let i=-9;i<=9;i++)box(i*1.57,-7.353,.007,.006,-.023,.344,0x7b6859);
    for(let k of [-1,1]){
      box(16*k,-7.53,1.66,.45,-.024,.61,0xbba389);
      for(let j=0;j<4;j++)api.shrub(16*k-.66+j*.45,-7.55,floor+.55,.61,.7+rnd()*.4,j%3);
      box(k*20.9,2,.051,38.94,1.02,.044,0x907b68,alloy);
      for(let j=0;j<4;j++){
        const y=-3.8+j*4.61;
        box(k*18.55,y,1.157,3.712,-.025,.423,0xc4ae8c,matte,0x64503d);
        for(let l=0;l<7;l++)api.shrub(k*(18.516+.18*sin(l)),y-1.5+.48*l,floor+.381,1.24,1+.51*rnd(),l%4);
      }
      for(const [u,y,top,low,n] of [[18.31,-7.54,-.025,-1.431,9],[14.931,-18.688,-1.431,-3.355,12]]){
        const x=k*u;
        for(let i=0;i<n-1;i++){
          const h=top+(low-top)*(i+1)/n;
          box(x,y-.156-i*.312,2.12,.314,low,h-low,0xb09c85,matte,0xdbc6af);
        }
        for(let side of [-1,1]){
          const X=x+side*1.036,Y=y-(n-1)*.312;
          rod([X,y,top+.924],[X,Y,low+.924],.029,brass,alloy);
          rod([X,y,top],[X,y,top+.924],.027,dark,alloy);
          rod([X,Y,low],[X,Y,low+.924],.027,dark,alloy);
        }
      }
    }
    for(let i=-11;i<=11;i++)box(1.86*i,-18.62,.025,.024,-1.432,1.083,0x948578,alloy);
    box(0,-18.62,42,.029,-.349,.03,0xb7a796,alloy);
    // Two intersecting walnut soffits follow the diagonal edge of the roof.
    const rise=x=>5.24+.188*x;
    const front=x=>-7.23+.729*x;
    const corner=1.42;
    const left=(x,y,h=0)=>p(x,y,rise(x)+h);
    const right=(x,y,h=0)=>p(x,y,5.51+h);
    for(const [P,x,X,Y,W] of [[left,-12.5,corner,front(-12.5),front(corner)],[right,-.24,10.32,-8.01,-5.963],[right,10.32,12.5,-5.963,-5.963]]){
      const R=h=>[P(x,Y,h),P(X,W,h),P(X,14,h),P(x,14,h)];
      withFinish(wood,()=>quad(...R(0),0x916b4f));
      withFinish(alloy,()=>connect(R(0),R(.62),0x907558));
      quad(...R(.62),0xb7a48b);
      azBeam(P(x,Y,-.009),P(X,W,-.009),.015,0x443429);
    }
    // Deep glazing tracks and thin blade mullions at the low-iron glass.
    const roof=x=>x<corner?rise(x):5.51;
    for(const x of [-12.48,-8.27,-4.146,4.08,8.27,12.48]){
      box(x,-5.91,.04,.058,.017,roof(x)-.021,0x231c18,alloy);
      box(x-.017,-5.877,.005,.01,.02,roof(x)-.025,0x9a7651,alloy)
    }
    for(const [x,X] of [[-12.47,-8.27],[-8.27,-4.146],[-4.146,corner],[corner,4.08],[4.08,8.27],[8.27,12.47]]){
      withFinish(glass,()=>quad(p(x,-5.91,.023),p(X,-5.91,.023),p(X,-5.91,roof(X)),p(x,-5.91,roof(x)),0xb5aa95));
    }
    for(const [x,X] of [[-12.49,corner],[corner,12.5]])rod([x,-5.91,roof(x)-.003],[X,-5.91,roof(X)-.003],.007,oak,wood);
    for(let k of [-1,1]){
      const x=12.39*k,h=roof(x);
      for(let j=0;j<5;j++){
        const y=-5.91+j*2.38;
        withFinish(glass,()=>quad(p(x,y,0),p(x,y+2.38,0),p(x,y+2.38,h),p(x,y,h),0x89999a));
        box(x,y,.105,.086,.002,h,0x3b332d,alloy)
      }
      box(x,.045,.11,11.91,0,.104,dark,alloy);
      for(let j=0;j<3;j++){
        const y=-3.87+4.82*j;
        turn(x-k*.15,y,[[0,.31],[.098,.31],[.145,.22],[h-.17,.22],[h,.3]],0xb19d87,alloy);
      }
    }
    for(let i=-3;i<=3;i++)for(let j=0;j<5;j++){
      const x=i*3.54+.03,y=-5.43+j*4.24;
      if(i!==0||j>0)spot(x,y,roof(x)-.009);
    }
    spot(2.23,-7.17,5.505,.082);
    for(let j=0;j<4;j++){
      const y=-5.22+j*4.52;
      for(let x of [-10.46,-6.18,-1.99,5.57,9.65]){
        const X=x+1.99,Y=y+.38,d=x===-1.99&&j===0?-.511:0;
        rod([x,y+d,roof(x)-.034],[X,Y+d,roof(X)-.034],.014,0xf7d185,light);
      }
    }
    for(let j=0;j<5;j++){
      const y=-4.78+j*4.2;
      rod([corner,y,5.46],[corner,y+2.07,5.46],.021,0x6c452b,alloy)
    }
  }
  // Hardwood lounge chairs. The feet splay independently of the raked backs.
  function chair(x,y,a,cloth=linen,arm=false,featured=false,back=.611){
    const f=frame(x,y,a),{box,pad,rod}=f;
    const n=featured?4:2;
    box(0,.008,.77,.727,.221,.053,cherry,wood);
    pad(0,-.048,.88,.764,.266,.192,.088,cloth,0,matte,n,featured);
    pad(0,.282,.897,.185,.271,back,.086,cloth,.166,matte,n,featured);
    pad(0,.387,.862,.038,.277,.429,.014,0x724833,.119,wood,1);
    for(let k of [-1,1]){
      const X=.407*k;
      box(X,.003,.038,.818,.224,.05,oak,wood);
      rod([X,-.386,.263],[X*1.051,-.445,.017],.029,oak,wood,4);
      rod([X,.387,.277],[X*1.063,.483,.017],.032,oak,wood,4);
      rod([X,.38,.249],[X,.51,.726],.033,oak,wood,4);
      if(featured){
        for(const b of [-1,1])box(X*1.052,.018+b*.465,.038,.04,.013,.015,dark);
        rod([X,.38,.277],[X+.037*k,.38,.277],.012,brass,alloy,8)
      }
      if(arm){
        rod([X,-.312,.279],[X,-.293,.53],.021,oak,wood);
        pad(X,.014,.101,.68,.51,.094,.037,cloth,.007,matte,n);
      }
    }
    box(0,.514,.87,.038,.699,.047,oak,wood,0x9a6b46);
    box(0,.402,.867,.038,.243,.059,oak,wood);
    return f;
  }
  function table(x,y,r=.313,h=.61){
    turn(x,y,[[.01,r*.56],[.019,r*.59],[.043,r*.6],[h-.044,r*.51],[h-.021,r*.58]],0x332721,matte,32);
    turn(x,y,[[h-.024,r*.97],[h-.021,r],[h-.009,r]],0x8e6b4b,alloy,40);
    turn(x,y,[[h-.01,r],[h,r*.993]],0x392f29,alloy,40);
  }
  function planter(x,y,h,size,small=false){
    const {p,turn}=frame(x,y,0,floor+h);
    turn(0,0,[[0,size*.65],[.08*size,size*.78],[size*1.24,size],[1.32*size,size*.96]],small?0x897765:0xb29d81,matte,20);
    turn(0,0,[[1.31*size,size*.86],[1.35*size,size*.84]],0x3a3025,matte,16);
    for(let i=0;i<(small?23:38);i++){
      const angle=2.4*i,r=size*(.32+1.13*rnd()),z=size*(small?1.83+rnd():3.4+2.17*rnd());
      const color=[0x7b8849,0x576338,0x636d41,0x9a9d68,0x858755][i%5];
      const point=(u,v,h)=>p(u*cos(angle)-v*sin(angle),u*sin(angle)+v*cos(angle),h);
      const A=point(.3*r,0,1.345*size),B=point(.76*r,0,z-.13*size),C=point(1.48*r,0,z);
      for(let k of [-1,1]){
        const V=point(r,k*.213*size,z-.113*size);
        tri(A,B,V,color,k>0?1.13:.78);tri(V,B,C,color,k>0?1.18:.75);
      }
    }
  }
  function furnishings(){
    // A pair of conversational seating groups frames the open central axis.
    pad(-3.57,-3.926,3.956,3.716,.003,.018,.776,0x614535,0,matte,9);
    turn(3.5,-3.944,[[.003,2.174,1.782],[.009,2.186,1.794],[.023,2.173,1.779]],0x635145,matte,72);
    // Loop-pile threading glints at grazing angles, along the bound rug edges.
    for(let j=0;j<5;j++){
      for(let i=0;i<66;i++){
        const a=i*tau/66,b=a+tau/66;
        const t=(a,r)=>p(3.5+(2.154-r)*cos(a),-3.944+(1.759-r)*sin(a),.024);
        quad(t(a,j*.014),t(b,j*.014),t(b,j*.014+.004),t(a,j*.014+.004),j%2?0x8a715c:0x4e3c31);
      }
      const border=r=>{
        const rows=[];
        for(let k=0;k<4;k++)for(let i=0;i<=9;i++){
          const a=(k+i/9)*pi/2;
          rows.push(p(-3.57+(k===0||k===3?1:-1)*1.202+r*cos(a),
            -3.926+(k<2?1:-1)*1.082+r*sin(a),.0219));
        }
        return rows;
      };
      connect(border(.746-j*.015),border(.752-j*.015),j%2?0x815f48:0x483429);
    }
    chair(-3.146,-4.987,.35,0xb99679,false,true);
    chair(-4.669,-3.62,1.447,0xbba084,true);
    const stool=frame(-3.493,-2.997,.39);
    stool.pad(0,0,.805,.634,.087,.266,.107,0x85563e,0,wood);
    stool.pad(0,0,.817,.676,.33,.159,.079,0xbe9c7c);
    stool.box(0,0,.698,.534,.012,.091,cherry,wood);
    table(-2.28,-4.644,.309,.599);
    const bottle=frame(-2.284,-4.655,0,floor+.599);
    bottle.turn(0,0,[[0,.039],[.006,.044],[.181,.044],[.205,.029],[.228,.028]],0x344047,alloy);
    bottle.turn(0,0,[[.21,.031],[.232,.031],[.236,.029]],0xb09e88,alloy);
    bottle.turn(0,0,[[.236,.031],[.246,.031]],dark,alloy);
    bottle.rod([.025,0,.24],[.025,.01,.258],.003,brass,alloy);
    for(let j=0;j<2;j++){
      const book=frame(-2.121+j*.009,-4.65,-.19+j*.29,floor+.6+j*.025);
      book.box(0,0,.126,.086,0,.025,j?0x976f48:0x594034,wood);
      book.box(0,.003,.123,.088,.003,.019,0xd7bc94);
    }
    chair(2.508,-3.74,1.388,0xc5a586,false,true,.542);
    chair(3.89,-4.939,-2.19,0xb49174,true,true);
    chair(4.477,-3.38,-1.198,0xc5a988,true);
    table(3.18,-4.475,.354,.459);
    turn(3.113,-4.418,[[.461,.143],[.472,.156],[.479,.151]],0x886c54,alloy);
    planter(3.105,-4.429,.478,.079,true);
    turn(3.332,-4.47,[[.46,.065],[.468,.066]],0xceab80);

    for(let k of [-1,1]){
      for(let y of [-3.78,2.45]){
        const x=k*8.08;
        turn(x,y,[[.003,1.911,1.667],[.022,1.9,1.662]],0x776457,matte,48);
        for(const theta of [.68,2.64,4.918]){
          const angle=theta+.148*y+.23*k;
          chair(x-1.144*sin(angle),y+1.166*cos(angle),angle+.052*k,k===1?0xbda18a:0xa99379,true)
        }
        table(x,y,.59,.417);
        planter(x,y,.417,.12,true);
        if(y>0)planter(k*11.8,y+2.24,.002,.37);
      }
    }
  }

  // Quiet reading area, drink counter and glazed entry behind the camera.
  function library(){
    for(const k of [-1,1]){
      const x=k*12.38,h=k<0?3.04:5.51;
      box(x,9.93,.213,7.98,0,h,0xae9274,wood);
      box(x-k*.12,9.93,.045,7.98,.01,.103,brass,alloy);
      for(let j=0;j<22;j++)box(x-k*.118,6.04+.357*j,.067,.072,.061,h-.142,0x66412c,wood);
      for(let j=0;j<4;j++){
        const y=6.87+1.81*j;
        rod([x-k*.176,y,1.34],[x-k*.176,y,2.18],.034,0xffd18e,glow);
      }
      box(k*7.48,13.767,9.968,.36,.002,2.76,0x9a7452,wood);
      box(k*7.48,13.574,9.96,.07,.004,.139,0x684b38,alloy);
      const x0=k>0?2.49:-12.49,X=k>0?12.49:-2.49;
      const top=x=>x<1.42?5.218+.188*x:5.507;
      quad(p(x0,13.58,2.76),p(X,13.58,2.76),p(X,13.58,top(X)),p(x0,13.58,top(x0)),0xbfa78a);
      for(let j=0;j<33;j++){
        const u=k*(2.62+j*.302);
        box(u,13.53,.062,.154,2.638,top(u)-2.612,0x70462e,wood);
      }
      box(7.46*k,13.45,9.88,.19,2.628,.113,0x775339,wood);
      box(7.46*k,13.43,9.77,.069,2.607,.026,0xffcc84,glow);
      box(k*2.48,13.48,.237,.378,0,4.81,0x5f412e,wood);
      box(k*1.218,13.69,2.278,.086,.031,2.789,0x394956,mirror);
      box(k*.066,13.58,.062,.11,0,2.861,0x876951,alloy);
      box(k*1.182,13.58,2.218,.111,0,.116,0x997e5f,alloy);
      rod([k*.116,13.39,.801],[k*.116,13.39,1.598],.026,0xe0c49e,alloy,10);
      for(const h of [.87,1.54])rod([k*.116,13.389,h],[k*.116,13.66,h],.021,brass,alloy);
      planter(k*2.92,12.63,0,.363);
    }
    box(0,13.709,4.874,.06,.014,2.846,0x2a2827);
    box(0,13.673,5.08,.29,2.82,2.78,0x806046,wood);
    box(0,13.491,4.88,.111,2.794,.124,0x4b3228,alloy);
    // Brass orbital relief, set into the walnut transom above the entrance.
    const orbit=(t,r,tilt)=>{
      const x=r*cos(t),z=.25*r*sin(t);
      return [x*cos(tilt)-z*sin(tilt),13.471+.066*sin(t),4.192+x*sin(tilt)+z*cos(tilt)]
    };
    for(const [r,a] of [[1.09,-.43],[.806,.48]]){
      for(let i=0;i<44;i++)rod(orbit(i*tau/44,r,a),orbit((i+1)*tau/44,r,a),.014,0xe9bc85,glow,4);
    }
    room.ell(0,13.486,4.192,.291,.088,.291,0xb79068,18);
    room.ell(...orbit(2.937,1.09,-.43),.067,.062,.067,0xf5dab0,10);
    api.signage('SKYTRAM LOUNGE',0,13.491,floor+3.343,2.962,.226,pi,0xf7d8ad);
    // Built-in oak shelves with bound volumes and recessed strips.
    box(-7.86,13.435,7.887,.219,.177,2.39,0x543728,wood);
    for(let i=0;i<8;i++)box(-11.784+i*1.117,13.29,.045,.45,.177,2.39,0x885636,wood);
    const books=[0x82725d,0xb9af97,0x843c28,0xa2673a,0x6e7672,0x4b4f53,0x2d4052,0xd0b890,0x473736];
    for(let j=0;j<5;j++){
      const z=.189+j*.475;
      box(-7.86,13.25,7.881,.51,z,.052,oak,wood);
      box(-7.86,13.08,7.831,.041,z-.015,.021,0xeeb372,glow);
      for(let i=0;i<7;i++){
        const u=-11.697+i*1.117;
        if((i+j*2)%5===0){
          planter(u+.53,13.197,z+.052,.118,true);continue
        }
        let x=u;
        for(let m=0;m<10;m++){
          const w=.043+rnd()*.04,h=.236+.133*rnd(),color=books[Math.floor(books.length*rnd())];
          box(x+w/2,13.161,w-.003,.215,z+.052,h,color);
          if(m%2===0)box(x+w/2,13.052,w-.009,.006,z+.069+h*.66,.018,0xc6ab83);
          x+=w;
        }
      }
    }
    // The central communal desk has rounded ends and discrete power strips.
    pad(-6.19,8.571,6.243,1.367,.731,.078,.339,0x88593c,0,wood,5);
    for(let x of [-8.54,-6.19,-3.84]){
      turn(x,8.571,[[.003,.353],[.034,.366],[.103,.237],[.711,.198],[.761,.284]],0x524039,alloy);
      box(x,8.571,.63,.121,.805,.009,dark);
      for(let k of [-1,1])chair(x,8.568+k*1.191,k>0?0:pi,0xb29d81);
    }
    for(let x of [-7.384,-4.993]){
      turn(x,8.571,[[.81,.111],[.832,.12],[.849,.023],[1.273,.023]],brass,alloy,16);
      turn(x,8.571,[[1.217,.192],[1.226,.206]],0xffd29e,glow);
      turn(x,8.571,[[1.226,.208],[1.242,.209],[1.307,.123],[1.339,.05]],0x9d6b43,alloy);
    }
    for(let [x,y,a] of [[-8.42,8.235,.146],[-6.029,8.948,-.278],[-3.873,8.139,-.277]]){
      const book=frame(x,y,a,floor+.812);
      book.box(0,0,.461,.269,0,.012,0x4c3530);
      for(let k of [-1,1]){
        book.box(k*.116,0,.218,.263,.012,.022,0xb29d81,matte,0xf0e1c6);
        for(let i=0;i<8;i++)book.box(k*.116,-.082+i*.023,.149,.003,.034,.0015,0x827463);
      }
      book.rod([.263,.07,.005],[.303,-.091,.005],.007,dark,alloy);
      book.turn(-.361,.042,[[0,.049],[.096,.06]],0xe2ccaf,matte,12);
      book.turn(-.361,.042,[[.096,.054],[.099,.052]],0x422c22,matte,12);
    }
    box(7.842,12.948,7.641,.867,.027,.87,0x72482f,wood);
    box(7.842,12.898,7.779,1.017,.896,.078,0xc2ab90);
    for(let x of [4.83,6.421,8.011,9.602,11.193]){
      box(x,12.51,1.472,.044,.14,.689,0x8a5838,wood);
      box(x,12.46,.375,.083,.632,.036,brass,alloy);
    }
    for(let j=0;j<2;j++){
      box(7.83,13.167,7.68,.435,1.59+j*.538,.045,0x543829,wood);
      for(let i=0;i<21;i++){
        const x=4.366+i*.345,z=1.635+j*.538;
        turn(x,13.102,[[z,.054],[z+.133,.067]],i%5?0xe6d8c2:0x556369,matte,10);
        rod([x+.049,13.1,z+.045],[x+.096,13.1,z+.063],.014,0xe0cebb);
        rod([x+.096,13.1,z+.063],[x+.054,13.1,z+.112],.014,0xe0cebb);
      }
    }
    for(let x of [5.07,6.035]){
      pad(x,12.84,.71,.631,.976,.346,.047,dark,0,alloy);
      box(x,12.881,.742,.561,1.31,.141,0x60605c,alloy);
      box(x,12.583,.61,.321,.984,.037,0x999386,alloy);
      for(let v of [-.144,.144]){
        turn(x+v,12.538,[[1.188,.023],[1.351,.039]],0xd4c3a5,alloy,10);
        turn(x+v,12.563,[[1.026,.061],[1.131,.077]],0xe1caae,matte,12);
      }
    }
    pad(7.833,10.185,7.981,1.131,.028,1.015,.24,0x7b4c32,0,wood,4);
    pad(7.833,10.149,8.13,1.316,1.038,.075,.32,0xb69c81,0,matte,5);
    for(let i=0;i<67;i++)box(4.254+i*.109,9.619,.043,.087,.044,.979,0xab7148,wood);
    rod([4.204,9.516,.266],[11.447,9.516,.266],.022,brass,alloy);
    for(let i=0;i<6;i++){
      const x=4.757+i*1.24;
      turn(x,8.946,[[.002,.261],[.052,.29],[.104,.043],[.689,.045],[.716,.23]],0x675043,alloy,16);
      turn(x,8.946,[[.716,.277],[.734,.298],[.802,.298],[.819,.267]],0xba8055,matte,20);
      hoop(x,8.946,.229,.018,.274,.02,brass,alloy);
    }
    planter(10.618,10.067,1.113,.143,true);
    // A trio of orbit luminaires suspended over the counter.
    for(const x of [4.97,7.837,10.705]){
      for(let j=0;j<3;j++){
        const t=tau*j/3;
        rod([x+.707*cos(t),10.134+.707*sin(t),2.716],[x+.707*cos(t),10.134+.707*sin(t),5.517],.007,dark);
      }
      hoop(x,10.134,.707,.051,2.69,.062,brass,alloy);
      hoop(x,10.134,.707,.037,2.672,.019,0xffcf8b,light);
    }
  }
}

// From this height the circular campus, landscaping and long edge of the
// plaza can all be seen below the horizon. Nothing is projected onto the sky.
function grounds(api,cap,loft){
  const {quad,tri,disk,withFinish,slab,azBeam,tree,shrub,rnd}=api;
  const ivory=0xe3dacf, stone=0xb2a79b;
  slab(0,-71,340,240,.12,.083,0xa3a377);
  withFinish(3,()=>slab(-10,-75,27,139,.211,.053,0xc8b69c));
  for(let k of [-1,1])for(let j=0;j<12;j++){
    const x=-10+k*(20+rnd()*17),y=-27-j*6.8;
    disk(x,y,8,4,.258,.158,stone,0,0x8f9559,20);
    for(let i=0;i<5;i++)shrub(x-5+i*2.3,y+.113*i,.421,2.83,1.41,i%4);
    for(let i=0;i<4;i++)tree(x+8*(rnd()-.5),y+4*(rnd()-.5),.269+.212*rnd());
    for(let i=0;i<5;i++)tree(k*(39+rnd()*85),y+rnd()*7,.421+.265*rnd());
  }
  // The campus ring is open over a column arcade and rises at the ends.
  const rp=(a,r,z)=>[-9+r*sin(a),-35-r*cos(a),z];
  const crown=a=>6.62+11.14*sin(a)**2+.69*cos(6*a);
  for(let i=0;i<124;i++){
    let a=-1.725+i*3.45/124,b=a+3.45/124;
    const strip=(A,B,r,R,c,f)=>withFinish(f,()=>{
      quad(rp(a,r,crown(a)+A),rp(b,r,crown(b)+A),rp(b,R,crown(b)+B),rp(a,R,crown(a)+B),c)
    });
    strip(.12,.16,123.54,141.22,ivory,alloy);
    strip(-.57,.12,123.54,123.54,0xd4ccbd,alloy);
    strip(-3.41,-.57,124.08,124.08,0x72818a,mirror);
    strip(-3.43,-3.27,123.96,123.96,0xc2b391,alloy);
    strip(-4.05,-3.42,123.52,123.52,0xc6bdb4,alloy);
    strip(-4.05,-4.08,123.52,141.36,0x806e61,matte);
    for(let q of [0,.5]){
      const t=a+(b-a)*q;
      azBeam(rp(t,123.998,crown(t)-3.46),rp(t,123.998,crown(t)-.52),.057,0xcdc9c1,4);
    }
    if(i%2===0)azBeam(rp(a,125,.21),rp(a,125,crown(a)-4.02),.329,0xd1c9ba,6);
  }

  // Thin standing blades grow out of two swept arcs of the chapel plinth.
  // Their far edges lean toward the shell and taper to narrow metal seams.
  const cx=-11.88,cy=-125.6;
  for(let i=0;i<6;i++)disk(cx,cy,53-1.478*i,20-.66*i,.278+.174*i,.173,0x948e85,0,i===5?0xc6bfb0:0xdcd1bb,56);
  const base=1.323;
  for(let k of [-1,1]){
    const N=k>0?46:38;
    for(let i=0;i<=N;i++){
      const t=i/N,X=cx+k*(5.235+(k===1?41.23:24.73)*t),Y=cy+(k===1?8:-6.3)*sin(pi*t);
      const h=1.42+(k>0?65.86:53.07)*Math.exp(-1.43*Math.sqrt(t))*(1-.88*t)**1.31;
      const width=(k===1?.578:.45)+.056*t;
      const ring=q=>{
        const w=width*(1-.56*q),d=(k===1?1.668:1.471)*(1-.876*q),bend=k*.83*t*(1-q)**2;
        return [[-.5,-.686],[0,-1],[.5,-.686],[.365,.83],[0,1],[-.365,.83]]
          .map(([u,v])=>[X+u*w+bend,Y+v*d,base+h*q]);
      };
      const rows=[0,.197,.56,.891,1].map(ring);
      loft(rows,k>0?0xe1dfdb:0xc6bfb7,alloy,false);
      cap(rows.at(-1),ivory);
      for(let j=0;j<4;j++){
        const P=rows[j],Q=rows[j+1];
        azBeam(P[k>0?5:3],Q[k>0?5:3],.027*(1-.156*j),0x917b64,4);
      }
      if(i%2===0){
        const P=rows[0][4];
        azBeam([P[0],P[1]+.491,base],[P[0],P[1]+.146,base+.553],.142,0x615647);
        withFinish(light,()=>azBeam([P[0],P[1]+.162,base+.508],[P[0],P[1]+.127,base+.606],.144,0xffcd85));
      }
      if(i<31){
        const back=[X+k*1.36,Y-8,base];
        azBeam(back,[X+k*.11,Y-.221,base+h*.169],.163,0xc9bfae);
      }
    }
  }
  const curve=(a,r,z)=>[cx+22.09*r*cos(a),cy-6.21+7.06*r*sin(a),z];
  for(let i=0;i<48;i++){
    const a=i*tau/48,b=a+tau/48,H=t=>5.163+2.78*cos(t)+1.52*sin(2*t);
    withFinish(mirror,()=>quad(curve(a,1,base),curve(b,1,base),curve(b,1,H(b)),curve(a,1,H(a)),0x62707b));
    azBeam(curve(a,1.006,base),curve(a,1.006,H(a)),.064,brass);
    azBeam(curve(a,1.016,H(a)),curve(b,1.016,H(b)),.173,ivory);
    tri(curve(a,1.02,H(a)),curve(b,1.02,H(b)),curve(a,0,8.32),0xd2ccbe);
  }
  for(let i=0;i<136;i++){
    const x=-67+112*rnd(),y=-142-rnd()*17.52;
    if(Math.abs(x+12)>32)tree(x,y,.243+.451*rnd());
  }
}

// The guideway ascends past the terrace. Every cross section follows the
// same alignment as the bogie, hanger and passenger compartment.
function skytram(api,frame,cap){
  const {quad,azBeam,connect,withFinish}=api;
  const x=10.975,y=-26.759,z=23.515,a=-Math.atan(.287);
  const track=frame(x,y,a,z);
  const rail=(u,v,h)=>track.p(u,v,h+.148*v);
  const profile=[[-1.435,.795],[-1.435,-.433],[-1.198,-.666],[1.198,-.666],[1.435,-.433],[1.435,.795]];
  const section=v=>profile.map(([u,h])=>rail(u,v,h));
  const stone=0xccc1b5;
  withFinish(alloy,()=>{
    for(let j=0;j<22;j++){
      const v=-99+8.2*j,V=v+8.2;
      const A=section(v),B=section(V);
      for(let i=0;i<6;i++)quad(A[i],A[(i+1)%6],B[(i+1)%6],B[i],i===2?0x715b47:i===1||i===3?0xa48f79:stone);
      for(let k of [-1,1]){
        for(let h of [-.377,.765])azBeam(rail(k*1.441,v,h),rail(k*1.441,V,h),.021,0x6b5846);
        azBeam(rail(k*1.432,v,.781),rail(k*1.432,v,-.419),.011,0x93867a);
        azBeam(rail(k*.258,v,-.682),rail(k*.258,V,-.682),.053,0x322f31);
      }
      withFinish(light,()=>azBeam(rail(-.503,v,-.687),rail(-.503,V,-.687),.024,0xffca78,5));
    }
    for(const v of [-98.4,-70,14,68]){
      const low=.18-z-.148*v;
      azBeam(rail(5.018,v,low),rail(5.018,v,-.178),.603,0xa89f95,8);
      azBeam(rail(5.018,v,-.457),rail(1.562,v,.51),.574,0xafa99e,8);
      azBeam(rail(5.018,v,low),rail(5.018,v,low+.711),.924,0xccc4b9,8);
      if(v===14){
        const collar=floor-1.431-z-.148*v;
        azBeam(rail(5.018,v,collar),rail(5.018,v,collar+.133),.846,0x82715e,12);
        azBeam(rail(5.018,v,collar+.13),rail(5.018,v,collar+.324),.757,0xbbab95,12);
        azBeam(rail(5.018,v,collar+.32),rail(5.018,v,collar+.379),.678,0x5e5147,12);
      }
    }
    cap(section(-99),stone);
  });
  const {p,rod,box}=track;
  const count=36;
  const layer=(h,r)=>Array.from({length:count},(_,i)=>{
    const t=i*tau/count;
    return p(1.685*r*signed(cos(t),.732),2.012*r*signed(sin(t),.732),h);
  });
  const shell=[[-3.866,.47],[-3.821,.636],[-3.651,.861],[-3.426,.968],[-3.253,1],[-3.191,1.005],
    [-2.809,1.008],[-2.242,.987],[-1.861,.933],[-1.563,.831],[-1.493,.812],[-1.274,.663],[-1.137,.393]];
  const rings=shell.map(row=>layer(...row));
  for(let j=1;j<rings.length;j++){
    const window=j>=6&&j<=9;
    const paint=window?0x95816c:j===5||j===10?0x2d2d2c:j===1?0x4c4943:0xd2c5ad;
    withFinish(window?glass:alloy,()=>connect(rings[j-1],rings[j],paint));
  }
  cap(rings[0],0x71655a);cap(rings.at(-1),0xc7b9a9);
  withFinish(alloy,()=>{
    for(let j=5;j<9;j++){
      for(let i=0;i<count;i+=3){
        const r=i%9===3?.092:.018;
        azBeam(rings[j][i],rings[j+1][i],r,i%9===3?0x575555:0x9c937e,6);
      }
    }
    for(let j of [2,5,9])for(let i=0;i<count;i++)azBeam(rings[j][i],rings[j][(i+1)%count],.018,0x343333,5);
  });
  for(let k of [-1,1]){
    rod([-.553,k*.608,-1.21],[0,k*.571,-.724],.193,0x474449,alloy,8);
    rod([.553,k*.608,-1.21],[0,k*.571,-.724],.193,0x474449,alloy,8);
    rod([0,k*.571,-1.046],[0,k*.571,-.524],.164,0x292d33,alloy,8);
    rod([k*1.111,-.808,-2.015],[k*1.111,.809,-2.015],.027,0xc8b798,alloy);
    rod([k*1.18,-.89,-3.211],[k*1.021,-.89,-1.648],.027,0xc8b798,alloy);
    rod([k*1.18,.89,-3.211],[k*1.021,.89,-1.648],.027,0xc8b798,alloy);
    rod([k*.446,1.765,-1.477],[k*.094,1.817,-1.477],.021,0xfad7a9,light);
    box(k*1.038,0,.45,2.21,-3.513,.271,0x403e3d);
    box(k*1.039,0,.427,2.18,-3.247,.112,0x3f413e);
  }
  box(0,0,.813,1.621,-1.132,.232,0x2a2929,alloy);
  for(let i=-2;i<=2;i++)box(0,i*.244,1.154,.097,-3.887,.031,0x464040,alloy);
}
