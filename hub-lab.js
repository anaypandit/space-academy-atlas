// Fitted to the perspective and the three angled workshop walls of pa20.
// All of the equipment is built in metres, with independent local frames.

export function hubLab(api){
 const {axis,tri,quad,connect,slab,azBeam,signage,withFinish,marks}=api;
 const {cos,sin,PI,hypot,atan2}=Math,tau=2*PI,sides=[-1,1];
 const enamel=0xf4f2e9,steel=0x9cabb0,chrome=0xcbd2d4,black=0x161a1f,
  rubber=0x26272c,iron=0x43464b,graphite=0x282e37,alloy=0x69777f,
  orange=0xff7400,saffron=0xffb735,brass=0xc4873b;
 const glow=fn=>withFinish(18,fn);
 const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(tau*i/n,i));
 const mix=(p,q,t)=>p.map((u,i)=>u+(q[i]-u)*t);
 const add=(p,q,s=1)=>p.map((v,i)=>v+q[i]*s);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=v=>v.map(x=>x/hypot(...v));
 const centerFace=(row,c)=>{
  for(let i=2;i<row.length;i++)tri(row[0],row[i-1],row[i],c);
 };
 const casePlan=(w,d,r)=>[[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]];
 // A private generator keeps the rocks and sample shelves independent of
 // changes to the surrounding gardens and the shell.
 let seed=1797;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

 function frame(x,y,a=0,h=0){
  const p=(u,v,z)=>axis(x,y,u,v,a,h+z);
  const box=(u,v,z,w,d,b,c,angle=0,top=c)=>{
   const [X,Y,Z]=p(u,v,z);
   slab(X,Y,w,d,Z,b,c,a+angle,top)
  };
  const stamp=(u,v,rx,ry,k)=>marks.push([...p(u,v,0).slice(0,2),rx,ry,k,a]);
  const label=(s,u,v,z,w,d,c,angle=0)=>signage(s,...p(u,v,z),w,d,a+angle,c);
  const rod=(A,B,r,c,n=6)=>azBeam(p(...A),p(...B),r,c,n);
  const curve=(A,B,C,D,r,c,n=10)=>{
   const q=t=>mix(mix(mix(A,B,t),mix(B,C,t),t),mix(mix(B,C,t),mix(C,D,t),t),t);
   for(let j=0;j<n;j++)rod(q(j/n),q((j+1)/n),r,c,5)
  };
  // Turned housings, crankcases and hubs use one profile along the actual shaft.
  function turn(base,dir,rows,n=14){
   const k=unit(dir),i=unit(cross(k,Math.abs(k[2])<.9?[0,0,1]:[0,1,0])),j=cross(k,i);
   let last;
   for(const [t,r,c] of rows){
    const center=add(base,k,t);
    const row=loop(n,v=>p(...add(add(center,i,r*cos(v)),j,r*sin(v))));
    if(!last)centerFace(row,c);
    else connect(last,row,c);
    last=row;
   }
   centerFace(last,rows.at(-1)[2]);
  }
  const cyl=(base,dir,length,r,c,n=12)=>turn(base,dir,[[0,r,c],[length,r,c]],n);
  const drum=(x,y,z,r,h,c,n=12)=>cyl([x,y,z],[0,0,1],h,r,c,n);
  // Extrude a convex section. The two facing contours may have different
  // dimensions, for the tapered, softly bevelled corners of the castings.
  function loft(rows,point){
   let last;
   for(const [z,w,d,r,c] of rows){
    const row=casePlan(w,d,r).map(([u,v])=>p(...point(u,v,z)));
    if(!last)centerFace(row,c);
    else connect(last,row,c);
    last=row;
   }
   centerFace(last,rows.at(-1)[4]);
  }
  return {p,box,stamp,label,rod,curve,turn,cyl,drum,loft};
 }
 // Six-axis manipulator. Its cradle, offset motors, rotary wrist, tool
 // coupler and fingers share the same joint centres as the cast links.
 function manipulator(){
  const {p,box,turn,cyl,drum,curve,rod,loft}=frame(-6.927,-15.328,-.287,1.06);
  const Z=[0,0,1],Y=[0,1,0],A=[0,0,.534],B=[.332,0,1.604],C=[1.118,0,1.357];
  const bolts=(center,r,count,color,size=.012)=>{
   for(let i=0;i<count;i++){
    const t=tau*(i+.5)/count;
    cyl(add(center,[r*cos(t),0,r*sin(t)]),Y,.012,size,color,6)
   }
  };
  // Anchored foot, black base bearing and lower yoke.
  box(0,0,0,.752,.683,.038,alloy);
  for(const u of sides)for(const v of sides){
   drum(u*.323,v*.288,.038,.026,.021,black,6);
   drum(u*.323,v*.288,.059,.013,.009,steel,6);
  }
  turn([0,0,0],Z,[[.038,.348,iron],[.084,.348,graphite],[.099,.329,steel],
   [.116,.329,black],[.12,.27,alloy],[.212,.27,black],[.223,.258,iron],
   [.244,.258,orange],[.25,.232,0xce5308],[.337,.232,orange],[.407,.21,orange]],24);
  for(let j=0;j<14;j++){
   const t=j*tau/14;
   drum(.302*cos(t),.302*sin(t),.113,.012,.014,chrome,6)
  }
  loft([[.289,.221,.185,.06,orange],[.334,.232,.21,.052,orange],
    [.531,.209,.191,.034,orange]],(x,y,z)=>[x,y,z]);
  function bearing(P,r,tail,face){
   const d=[...P];d[1]=-tail;
   turn(P,Y,[[-tail,r*.54,alloy],[-tail+.023,r*.77,graphite],[-tail+.039,r*.81,black],
    [-tail+.06,r*.822,iron],[-.233,r*.835,graphite],[-.224,r*.85,steel],
    [-.207,r*.85,black],[-.201,r*.967,iron],[-.161,r,orange],
    [face-.032,r,orange],[face-.011,r*.954,orange],[face,r*.878,0xff9823],
    [face+.001,r*.745,chrome],[face+.014,r*.715,black],
    [face+.024,r*.642,graphite],[face+.03,r*.59,black]],22);
   bolts(add(P,[0,face-.008,0]),r*.821,8,iron,r*.056);
   bolts(add(P,[0,face+.025,0]),r*.532,5,alloy,r*.032);
   cyl(add(d,[0,-.023,0]),Y,.024,r*.415,black,12)
  }
  function spar(P,Q,width,depth){
   const N=unit(add(Q,P,-1)),U=[-N[2],0,N[0]],L=hypot(...add(Q,P,-1));
   const at=(u,v,t)=>add(add(add(P,U,u),Y,v),N,t);
   loft([[.035,width*1.25,depth*1.026,.031,orange],
    [.224,width,depth,.035,orange],[L-.185,width*.94,depth,.036,orange],
    [L-.051,width*1.148,depth*.985,.032,orange]],at);
   // A dark, inset service cover on the operator's side of the casting.
   for(const v of [-depth-.006,-depth-.013]){
    const row=casePlan(width*.591,(L-.409)/2,.018).map(([u,t])=>p(...at(u,v,t+L*.5)));
    centerFace(row,v< -depth-.01?iron:alloy);
   }
   for(const t of [.213,L-.218])for(const k of sides)cyl(at(k*width*.56,depth-.012,t),Y,.022,.009,black,6);
   return {at,L}
  }
  spar(A,B,.116,.106);
  const {at,L}=spar(B,C,.12,.119);
  turn([-.477,-.156,.534],[1,0,0],[[0,.086,iron],[.021,.13,black],[.047,.154,graphite],
   [.062,.158,alloy],[.074,.157,iron],[.235,.156,black],[.244,.161,chrome],
   [.254,.158,alloy],[.284,.156,orange],[.39,.136,orange]],18);
  bearing(A,.212,.442,.177);
  bearing(B,.182,.301,.147);
  // Letterforms lie directly on the inclined face of the forearm.
  const type=(u,v)=>p(...at((v-.5)*.081,.1215,L*.5+(u-2.05)*.078));
  const stroke=(x,y,X,Z)=>{
   const f=.106/hypot(x-X,y-Z),dx=(y-Z)*f,dz=(X-x)*f;
   quad(type(x-dx,y-dz),type(x+dx,y+dz),type(X+dx,Z+dz),type(X-dx,Z-dz),black);
  };
  for(const x of [0,2.12]){
   stroke(x,0,x,1);stroke(x,.404,x+.735,.974);stroke(x+.307,.642,x+.769,0)
  }
  stroke(1.02,1,1.02,.156);stroke(1.01,.217,1.165,.053);stroke(1.102,.061,1.59,.061);
  stroke(1.52,.047,1.721,.235);stroke(1.711,.17,1.711,1);
  stroke(3.11,0,3.505,1);stroke(3.441,1,3.93,0);stroke(3.275,.342,3.76,.342);
  // Motor leads follow the back of the upright, crossing over the elbow.
  for(const k of sides){
   const d=k*.024;
   curve([-.203,-.116+d,.313],[-.665,-.319+d,.865],[.194,-.291+d,.821],[.202,-.237+d,1.591],.018,black,15);
   curve([.226,-.16+d,1.633],[.469,-.132+d,2.133],[.769,-.123+d,1.719],[1.097,-.101+d,1.474],.016,graphite,13)
  }
  for(const [x,y,z] of [[-.185,-.113,.31],[.256,-.113,1.632],[1.096,-.08,1.472]])
   drum(x,y,z,.052,.039,alloy,9);
  turn(C,Y,[[-.186,.099,black],[-.162,.143,graphite],[-.126,.144,alloy],
   [.144,.142,orange],[.16,.133,orange],[.166,.087,black],[.178,.076,iron]],20);
  bolts(add(C,[0,.165,0]),.104,6,iron,.009);
  const wx=1.248,wy=-.032;
  turn(C,[1,0,-.246],[[.045,.14,graphite],[.132,.148,black],[.151,.142,alloy],
   [.172,.14,iron],[.223,.136,graphite],[.239,.104,black]],18);
  turn([wx,wy,0],Z,[[.947,.122,steel],[.978,.122,graphite],[.983,.156,chrome],
   [1.021,.156,chrome],[1.03,.138,alloy],[1.114,.138,enamel],[1.14,.126,chrome],
   [1.147,.094,iron],[1.195,.094,black],[1.211,.112,alloy],[1.268,.111,graphite]],18);
  for(let j=0;j<6;j++){
   const t=j*tau/6;
   drum(wx+.126*cos(t),wy+.126*sin(t),1.028,.014,.066,iron,6)
  }
  box(wx,wy,.899,.207,.146,.051,alloy);
  box(wx,wy,.856,.149,.108,.044,enamel);
  for(let k of sides){
   box(wx+.073*k,wy,.813,.039,.13,.09,chrome);
   box(wx+.073*k,wy,.731,.03,.081,.085,iron);
   box(wx+.057*k,wy,.711,.063,.077,.027,black);
  }
  drum(wx,wy,.616,.039,.125,orange,12);
  drum(wx,wy,.605,.039,.018,brass,12);

  // Short pneumatic lines, the quick-change coupling, jaw pivots and two
  // opposed actuators remain distinct at the scale of the walkthrough.
  for(const k of sides){
   const v=wy+k*.061;
   curve([1.075,v,1.441],[1.547,v,1.715],[1.573,v,1.219],[1.363,v,1.104],.013,black,13);
   curve([1.363,v,1.104],[1.466,v,.97],[1.391,v,.884],[wx+.068,v,.92],.009,k===1?brass:iron,8);
   cyl([wx+.071*k,wy-.081,.842],Y,.162,.019,alloy,8);
   rod([wx+.122*k,wy,.961],[wx+.086*k,wy,.834],.019,chrome);
   box(wx+.07*k,wy,.766,.031,.084,.016,brass);
   cyl([wx+.071*k,wy+.079,.842],Y,.008,.013,black,6);
  }
  turn([wx,wy,0],Z,[[.865,.083,iron],[.884,.082,chrome],[.892,.093,brass],
   [.904,.093,black],[.913,.081,steel]],12);
  cyl([wx+.078,wy,1.066],[1,0,0],.085,.037,black,12);
  // Matching fixture below the gripper.
  box(wx,wy,0,.424,.44,.018,black);
  box(wx,wy,.018,.34,.351,.035,steel);
  drum(wx,wy,.053,.097,.143,orange,16);
  drum(wx,wy,.196,.082,.022,chrome,16);
  drum(wx,wy,.218,.066,.006,black,14);
  for(let j=0;j<8;j++){
   const a=j*tau/8;
   drum(wx+.073*cos(a),wy+.073*sin(a),.214,.008,.011,iron,6)
  }
  for(const k of sides){
   box(wx+k*.135,wy,.05,.048,.174,.071,alloy);
   rod([wx+k*.135,wy-.064,.121],[wx+.079*k,wy-.038,.17],.019,iron)
  }
 }

 // Steel tool carts, a clear table perimeter and the calibration station.
 function armStation(){
  const {p,box,stamp,drum,cyl,rod,label,curve}=frame(-6.237,-15.34,-.036);
  const w=1.33,d=.692;
  stamp(0,0,2.19,1.19,.9);
  box(0,0,.939,2*w-.052,2*d-.057,.048,iron);
  box(0,0,.985,2*w,2*d,.065,steel,0,chrome);
  box(0,0,1.05,2*w+.006,2*d+.006,.01,enamel);
  for(const k of sides){
   for(const j of sides){
    box(k*(w-.062),j*(d-.057),.075,.073,.071,.884,chrome);
    box(k*(w-.062),j*(d-.057),0,.081,.082,.081,graphite);
    stamp(k*(w-.062),j*(d-.057),.219,.23,.85);
   }
   box(k*(w-.062),0,.109,.069,2*d-.14,.79,alloy);
   box(k*(w-.063),0,.093,.076,2*d-.134,.036,graphite);
   for(let j=-3;j<=3;j++){
    box(k*(w-.024),0,.665+.031*j,.012,.56,.014,graphite);
   }
   box(0,k*.021,.097,2.448,.022,.85,graphite);
   box(-1.037,k*.328,.119,.293,.646,.81,graphite);
   for(let i=0;i<5;i++)box(-1.032,k*.657,.741+i*.028,.188,.016,.009,alloy);
  }
  // Separate drawer faces sit forward of the black gasket. Each pull and
  // label is modelled on both sides of the island, including its back.
  for(const s of sides){
   for(const [x,l,n,c] of [[-.56,.604,6,iron],[.173,.655,4,enamel],[.887,.598,6,iron]]){
    const dark=c===iron;
    box(x,s*.313,.102,l,.561,.807,graphite);
    box(x,s*.61,.111,l-.005,.051,.795,black);
    for(let i=0;i<n;i++){
     const Z=.119+.773*i/n,H=.773/n;
     box(x,s*.639,Z,l-.016,.037,H-.009,c);
     box(x,s*.663,Z+H*.628,l*(dark?.762:.27),.022,.027,dark?steel:black);
     if(dark)box(x,s*.681,Z+H*.674,l*.766,.021,.014,chrome);
     else box(x-.223,s*.659,Z+H*.193,.127,.009,.037,chrome);
    }
    for(const k of sides){
     box(x+k*(l/2-.018),s*.594,.111,.032,.143,.824,chrome);
     box(x+k*(l/2-.071),s*.555,.046,.054,.065,.065,alloy);
     cyl([x+k*(l/2-.071),s*.555-.025,.054],[0,1,0],.05,.054,black,10);
    }
    stamp(x,s*.506,.642,.482,.85);
   }
  }
  box(.523,-.49,1.06,.598,.32,.024,alloy);
  for(let j=0;j<3;j++)for(const k of sides){
   const x=.302+j*.205,y=-.483+k*.077;
   drum(x,y,1.084,.049,.026,iron,9);
   drum(x,y,1.11,.035,.146+(j===1?.057:0),j===0?chrome:brass,9);
  }
  // A small teach pendant on a pivoting cradle.
  box(1.061,-.051,1.06,.315,.269,.026,graphite);
  drum(1.07,-.091,1.086,.037,.239,alloy);
  box(1.067,-.05,1.227,.334,.059,.419,0xe5e0d2);
  box(1.067,-.017,1.294,.288,.009,.309,graphite);
  glow(()=>{
   box(1.063,-.01,1.305,.266,.009,.28,0x17405c);
   for(let i=0;i<6;i++)box(1.026,-.004,1.34+i*.04,.113+.059*cos(i),.006,.011,i%2?0x78b9d6:0xc2dfec);
   box(1.157,-.004,1.33,.042,.005,.215,0x349290);
  });
  cyl([1.162,-.021,1.264],[0,1,0],.027,.025,0xd73b13,12);
  cyl([1.104,-.021,1.264],[0,1,0],.022,.019,0x44aa74,9);
  label('KUKA',.998,-.016,1.265,.116,.024,black);
  curve([1.206,-.061,1.271],[1.35,-.31,1.26],[.843,-.536,1.099],[.92,-.388,1.06],.009,black);
  for(const k of sides){
   const x=-.204+k*.095;
   drum(x,.335,1.06,.05,.128,k===1?chrome:iron);
   drum(x,.335,1.188,.052,.011,black);
   for(let i=-1;i<=1;i++)
    rod([x+i*.016,.335,1.198],[x+i*.036,.345,1.304+.039*k*i],.009,i===0?brass:steel,5);
  }
 }

 const rx=3.12,ry=2.91,bedX=-.87,bedY=-19.82,level=.682;
 const carX=-.425,carY=-19.837,heading=.729;
 // A shallow topographic tray with a continuous light reveal. Elevation
 // is computed once per shared ring, including the level testing strip.
 function testBed(){
  const {p,stamp}=frame(bedX,bedY);
  const count=84;
  const ring=(s,z)=>loop(count,t=>p(rx*s*cos(t),ry*s*sin(t),z));
  let bottom=ring(.946,0);
  withFinish(7,()=>{
   for(const [s,z,c] of [[.946,.075,graphite],[.979,.075,alloy],[.995,.101,chrome],
    [.995,.25,0x897972],[.997,.264,0xaa7755],[1,.269,0xe89851],
    [1,.319,0xffc060],[.997,.326,0xffce83],[.977,.326,0xbb7956]]){
    const row=ring(s,z);
    if(c===0xffc060)withFinish(11,()=>connect(bottom,row,c));else connect(bottom,row,c);
    bottom=row
   }
   for(let j=0;j<28;j++){
    const a=j*tau/28;
    const at=(u,z)=>p(rx*.9954*cos(a)+u*sin(a),ry*.9954*sin(a)-u*cos(a),z);
    quad(at(-.006,.106),at(.006,.106),at(.006,.248),at(-.006,.248),alloy)
   }
  });
  stamp(0,0,4.151,3.94,.633);
  for(let i=0;i<28;i++){
   const a=i*tau/28;
   stamp(rx*.89*cos(a),ry*.891*sin(a),1.033,1.016,.621);
  }
  // Ridge centres have distinct widths and crest heights. The low slope
  // in the centre is planed flat where the rover rests.
  const crests=[[1.95,.66,.326,.758],[1.086,1.97,.218,.63],
    [-.77,1.819,.186,.592],[-2.25,.947,.29,.724],[-2.168,-1.165,.214,.556],
    [.523,-1.952,.246,.637],[1.687,-1.41,.184,.58]];
  function relief(u,v,r){
   if(r<=.468)return level;
   const f=(r-.468)/(.977-.468),fade=sin(f*PI);
   let z=level+(.326-level)*f;
   let drifts=0;
   for(const [x,y,h,s] of crests)drifts+=h*Math.max(0,1-hypot(u-x,v-y)/s);
   return z+fade*(.029*sin(7*u+v)+.016*cos(16*v-2.2*u)+.056*(rnd()-.45)+drifts)
  }
  // The support under each placed rock is interpolated from a real triangle
  // of the sand mesh. This keeps samples seated on steep slopes.
  const rock=(x,y,z,r,large)=>{
   const dark=rnd()<.36;
   const c=dark?0x685348:rnd()<.56?0x8b6753:0xad6c48;
   const h=r*(.479+rnd()*.368),dx=r*(rnd()-.5),dy=r*(rnd()-.5);
   const N=large?8:5;
   const foot=loop(N,a=>{
    const d=r*(.75+rnd()*.48);
    return [x+cos(a)*d,y+sin(a)*d*.849,z-h*(large?.73:.394)]
   });
   const top=loop(N,(a,i)=>[x+(foot[i][0]-x)*.78,y+(foot[i][1]-y)*.83,z+h*(.09+.56*rnd())]);
   connect(foot,top,c);
   const peak=[x+dx,y+dy,z+h];
   for(let j=0;j<N;j++)tri(top[j],top[(j+1)%N],peak,c,.58+.55*rnd());
  };
  withFinish(6,()=>{
   const colors=[0xc26f47,0xc46b40,0xc4744a,0xb86039,0xc37249,0xcb7544];
   let last=Array(count).fill(p(0,0,level));
   const stones=[];
   for(let j=1;j<=20;j++){
    const row=j===20?bottom:loop(count,t=>{
     const r=.977*j/20+(j>10?.019*(rnd()-.5):0);
     t+=.027*sin(t*17+j*5)+.009*cos(t*11-j*8);
     const u=rx*r*cos(t),v=ry*r*sin(t);
     return p(u,v,relief(u,v,r))
    });
    for(let i=0;i<count;i++){
     const k=(i+1)%count,a=last[i],b=last[k],c=row[k],d=row[i];
     // Lighter compacted sand runs through the centre of the display.
     const q=sin(j*.96+i*.417)+.63*sin(i*.89+j*.36)+.53*cos(i*.43-j+1);
     const inner=j<=9||j<13&&q>j-10.5;
     const col=inner?(q>0?0xe8ad78:0xe8ae76):
      j<14&&q>.07?0xd2844f:colors[Math.floor(rnd()*colors.length)];
     tri(a,b,c,col);tri(a,c,d,col,1-.177*rnd());
     if(j>=12&&j<=19&&rnd()<.287){
      const r=.013+.058*rnd()**3;
      stones.push([...mix(mix(a,c,rnd()),d,rnd()*.762),r,false]);
     }
     if((j===14||j===16)&&[3,14,21,26,34,38,48,54,63,69,77].includes(i)&&rnd()<.671){
      stones.push([...mix(a,c,.5),.078+.142*rnd(),true]);
     }
    }
    last=row
   }
   for(const item of stones)rock(...item)
  });
 }

 // Compact four-wheel research rover. Positive local X is forward. The
 // two lines of prints line up with the independent drive wheels.
 function rover(){
  const {p,turn,cyl,rod,box,curve,label,drum,loft}=frame(carX,carY,heading,level);
  const halfTrack=.512,halfBase=.536,tire=.217;
  function wheel(s,k){
   const x=k*halfBase,y=s*halfTrack,hub=[x,y,tire],shaft=[0,s,0];
   const at=(r,v,t)=>[x+r*sin(t),y+v*s,tire+r*cos(t)];
   const point=(r,v,t)=>p(...at(r,v,t));
   withFinish(9,()=>{
    turn(hub,shaft,[[-.106,.118,black],[-.108,.162,rubber],[-.094,.191,rubber],
     [-.07,.205,black],[.068,.205,rubber],[.09,.197,black],[.108,.166,rubber],
     [.108,.13,rubber],[.104,.115,black]],24);
    // Two opposed sets of cleats in a shallow herringbone pattern.
    for(let j=0;j<20;j++)for(let d of sides){
     const a=j*tau/20;
     const row=(angle,r)=>[point(r,0,angle-.019),point(r,d*.084,angle+.099)];
     const [a0,a1]=row(a-.088,.198),[b0,b1]=row(a+.088,.198);
     const [c0,c1]=row(a-.077,tire),[d0,d1]=row(a+.077,tire);
     quad(a0,a1,c1,c0,black);quad(b0,b1,d1,d0,black);quad(c0,c1,d1,d0,0x343337);
     quad(a1,b1,d1,c1,rubber);
    }
   });
   turn(hub,shaft,[[.099,.12,graphite],[.111,.117,iron],[.115,.103,alloy],
    [.108,.095,chrome],[.107,.087,iron],[.11,.058,black],
    [.126,.056,brass],[.134,.042,saffron],[.136,.031,iron]],18);
   for(let j=0;j<6;j++){
    cyl(at(.072,.107,j*tau/6),shaft,.008,.009,chrome,5);
   }
   // The spindle, actuator and lower wishbone attach to the chassis.
   cyl([x,s*.257,tire],shaft,.173,.065,black);
   cyl([x,s*.367,tire],shaft,.043,.075,alloy);
   for(let d of sides){
    rod([k*.313,s*.291,tire+d*.065],[x,s*.385,tire],.033,iron);
   }
   const low=[x,s*.373,tire+.02],high=[x-.128*k,s*.31,.424];
   rod(low,high,.019,chrome);
   rod(mix(low,high,.426),high,.035,orange,9);
   // Tone the central contact patch into the sand, above the floor atlas.
   withFinish(6,()=>{
    for(const [r,c,z] of [[.167,0xb37549,.0007],[.121,0x835235,.0011],[.081,0x583929,.0014]]){
     const row=loop(14,t=>p(x+r*cos(t),y+r*sin(t)*.884,z));
     centerFace(row,c)
    }
   });
  }
  for(let s of sides){
   for(let k of sides)wheel(s,k);
   for(let j=0;j<9;j++){
    const x=-.637-j*.065;
    for(let k of sides){
     const y=s*halfTrack+k*.037;
     box(x,y,.001,.018,.082,.0014,0xb97649,.349*k);
    }
   }
  }
  loft([[.203,.508,.255,.071,iron],[.249,.579,.303,.07,black],[.376,.595,.32,.06,graphite],
   [.439,.57,.304,.075,alloy]],(x,y,z)=>[x,y,z]);
  box(.014,0,.383,1.222,.701,.082,black);
  loft([[.454,.614,.365,.095,graphite],[.492,.685,.391,.087,black],
   [.52,.687,.387,.088,alloy],[.543,.685,.387,.088,enamel],
   [.649,.685,.387,.088,enamel],[.697,.629,.379,.083,enamel],
   [.742,.541,.326,.072,0xfaf7ef]],(x,y,z)=>[x,y,z]);
  for(let s of sides){
   box(-.354,s*.395,.453,.29,.081,.263,graphite);
   box(-.393,s*.442,.489,.158,.026,.162,black);
   for(let z of [.52,.645])for(let i of [-.445,-.344])
    cyl([i,s*.45,z],[0,s,0],.012,.009,steel,6);
   for(let j=0;j<4;j++)box(.08+.039*j,s*.389,.552,.018,.017,.071,0xe39628,-.026);
   box(.428,s*.39,.555,.141,.013,.029,iron);
   // Dash lights and wraparound bump strip.
   box(.684,s*.228,.551,.026,.093,.053,graphite);
   glow(()=>box(.699,s*.228,.562,.009,.072,.026,0xffac43));
   box(-.683,s*.241,.549,.02,.079,.063,black);
   glow(()=>box(-.697,s*.241,.555,.009,.067,.038,0xb13324));
   box(.021,s*.373,.298,.386,.035,.056,brass);
   for(let j=0;j<7;j++)box(-.682,s*(.041+.024*j),.567,.013,.011,.071,iron);
   curve([-.472,s*.404,.556],[-.69,s*.525,.417],[-.798,s*.452,.653],[-.575,s*.197,.707],.011,orange,8);
  }
  label('USSA',.689,0,.597,.328,.092,black,-PI/2);
  box(0,0,.742,.716,.56,.013,iron);
  for(let j=-2;j<=2;j++)for(let k of sides){
   box(.121*j,.111*k,.755,.108,.211,.003,0x343c4d);
  }
  // Mid-deck riser and split photovoltaic panel with a white perimeter.
  drum(.057,-.102,.756,.129,.039,black,14);
  box(.068,-.102,.786,.159,.141,.215,graphite);
  for(let s of sides)box(.068,-.102+s*.077,.792,.073,.019,.197,brass);
  box(.115,-.082,.998,.622,.459,.031,steel);
  box(.115,-.082,1.028,.677,.51,.026,enamel);
  for(let j=-1;j<=1;j++)for(let k of sides){
   box(.115+j*.207,-.082+k*.117,1.054,.201,.227,.004,0x26364b)
  }
  drum(.362,.221,.742,.04,.045,black);
  drum(.362,.221,.786,.015,.155,steel);
  drum(.362,.221,.941,.007,.383,graphite,7);
  drum(.362,.221,1.324,.012,.035,iron,7);

  // Rear stereo head, mast pivots and a visible bundle of flexible leads.
  const X=-.569,V=.249,C=[X,V,0];
  box(-.612,V,.566,.311,.201,.102,iron);
  turn(C,[0,0,1],[[.656,.162,graphite],[.73,.154,black],[.749,.138,enamel],
   [.769,.076,enamel],[.815,.069,steel],[1.148,.046,enamel],[1.157,.08,alloy],
   [1.231,.08,enamel],[1.235,.098,black],[1.279,.098,chrome],[1.298,.075,black]],15);
  cyl([X,V+.039,1.166],[0,1,0],.087,.05,brass,12);
  cyl([X,V+.124,1.166],[0,1,0],.015,.031,iron,11);
  curve([X+.108,V,.697],[X+.126,V+.109,.875],[X+.04,V+.047,1.05],[X+.047,V,1.223],.012,brass,11);
  curve([X-.066,V,.717],[X-.137,V+.025,.889],[X-.029,V+.016,1.105],[X-.042,V,1.21],.01,black,11);
  const [hx,hy]=p(X,V,0),head=frame(hx,hy,.119,level);
  head.loft([[1.26,.182,.137,.035,black],[1.284,.216,.142,.034,steel],
   [1.293,.24,.161,.052,enamel],[1.455,.24,.161,.052,enamel],[1.478,.214,.139,.041,enamel],
   [1.489,.193,.133,.036,chrome]],(x,y,z)=>[x,y,z]);
  for(let k of sides){
   head.box(k*.112,.158,1.326,.108,.016,.092,black);
   head.cyl([k*.112,.168,1.371],[0,1,0],.018,.043,graphite,12);
   withFinish(13,()=>head.cyl([k*.112,.186,1.371],[0,1,0],.005,.032,0x214360,12));
   glow(()=>head.cyl([k*.119,.189,1.382],[0,1,0],.005,.009,0x95d6ff,6));
   head.cyl([k*.237,0,1.379],[k,0,0],.011,.054,iron,11);
   head.cyl([k*.249,0,1.379],[k,0,0],.007,.033,black,10);
  }
  head.drum(0,0,1.489,.145,.025,graphite,17);
  head.drum(0,0,1.514,.126,.018,alloy,16);
  head.drum(0,0,1.532,.086,.011,iron,15);
 }

 const counter=1.18;
 // A continuous run of fitted units follows the two folds in the back wall.
 // Returns stop at the mitres and the sink is recessed through the counter.
 function fittedUnits(x,y,a,L,n,side){
  const F=frame(x,y,a),{p,stamp,box,rod,drum,curve}=F;
  const pitch=(L-.046)/n,front=.742;
  const wash=side===1?1.572:null;
  const panel=(u,v,w,d)=>{
   box(u,v,1.11,w,d,.054,steel);
   box(u,v,1.164,w+.002,d+.002,.016,0xe4ded2)
  };
  if(wash===null)panel(L/2,.402,L,.752);
  else{
   const bx=.351,by=.224;
   panel((wash-bx)/2,.402,wash-bx,.752);
   panel((L+wash+bx)/2,.402,L-wash-bx,.752);
   for(let k of sides)panel(wash,.402+k*(by+.076),2*bx,.152);
   const basin=[[1.178,.35,.224,.051,steel],[1.167,.309,.193,.046,chrome],
    [1.048,.264,.159,.046,alloy],[1.032,.245,.15,.047,steel]];
   let previous;
   for(const [z,w,d,r,c] of basin){
    const edge=casePlan(w,d,r).map(([u,v])=>p(u+wash,v+.402,z));
    if(previous)connect(previous,edge,c);previous=edge
   }
   centerFace(previous,steel);
   drum(wash,.402,1.032,.037,.003,graphite,10);
   drum(wash,.402,1.035,.023,.002,alloy,10);
   drum(wash,.133,counter,.045,.113,steel);
   rod([wash,.133,1.276],[wash,.133,1.409],.018,chrome,9);
   curve([wash,.133,1.409],[wash,.133,1.608],[wash,.395,1.609],[wash,.395,1.375],.018,chrome,11);
   drum(wash,.395,1.345,.024,.049,steel);
   for(let k of sides){
    drum(wash+.152*k,.136,counter,.027,.062,steel);
    box(wash+.194*k,.136,1.237,.094,.027,.024,alloy);
   }
  }
  box(L/2,.352,.002,L-.036,.626,.104,graphite);
  box(L/2,.368,.105,L-.023,.673,wash===null?1.005:.904,0x706f6d);
  if(wash!==null){
   box(L/2,.673,.991,L-.028,.061,.119,0x706f6d);
   for(const k of sides)box(k<0?.021:L-.021,.351,.991,.029,.674,.119,0x706f6d);
  }
  for(let i=0;i<n;i++){
   const u=.023+pitch*(i+.5);
   stamp(u,.44,pitch*1.42,.835,.73);
   box(u-pitch/2,.71,.101,.026,.071,1.014,chrome);
   const dark=(i===3||i===7)&&side!==2;
   const drawers=i%4===3?4:i%3===0?2:1;
   const c=side===0?(i%2?0x858c91:0x626c76):i%2?0xa4a3a2:0x989a9a;
   for(let j=0;j<drawers;j++){
    const h=.984/drawers,z=.114+j*h;
    box(u,.718,z,pitch-.033,.049,h-.012,dark&&j<3?iron:c);
    const w=Math.min(.341,pitch*.562),v=z+h-.093;
    box(u,.76,v,w,.056,.019,dark?steel:alloy);
    box(u,.788,v-.02,w+.011,.015,.036,dark?chrome:steel);
    if(j===drawers-1){
     box(u-pitch*.328,front+.003,v-.126,.094,.009,.04,0xf2ede0);
     box(u-pitch*.344,front+.009,v-.106,.056,.004,.008,iron)
    }
   }
  }
  box(L-.019,.704,.105,.023,.072,1.011,chrome);
  return F
 }

 function supplies(F,x,y,z,type=0){
  const {box,drum,turn,rod}=F;
  const color=[0xde8f28,0xe7e2d5,0x4a697f,0xa95d37][type];
  if(type===3){
   box(x,y,z,.211,.157,.008,black,.081);
   box(x,y,z+.008,.202,.147,.027,0xebe5d8,.081);
   box(x,y,z+.035,.212,.159,.009,color,.081);
   rod([x-.062,y+.027,z+.05],[x+.054,y-.037,z+.05],.006,iron,5);
  }else if(type===1){
   turn([x,y,z],[0,0,1],[[0,.071,steel],[.024,.082,chrome],[.178,.031,color],
    [.218,.031,chrome],[.22,.036,steel],[.238,.036,0x36566e]],10)
  }else{
   drum(x,y,z,.058,.167,color,10);
   drum(x,y,z+.167,.061,.025,graphite,10);
   drum(x,y,z+.062,.059,.046,0xe9e3d8,10)
  }
 }

 function instrument(F,x,y,z){
  const {box,cyl,label}=F;
  box(x,y,z,.336,.289,.19,0xb9bdbf);
  box(x,y+.149,z+.022,.291,.013,.139,graphite);
  glow(()=>box(x-.047,y+.159,z+.051,.159,.012,.083,0x326687));
  for(let k of [0,1])cyl([x+.082,y+.155,z+.055+k*.068],[0,1,0],.029,.021,steel,9);
  for(let j=0;j<4;j++)box(x-.074+.046*j,y-.031,z+.19,.014,.147,.002,alloy);
 }

 // The two electronics stations have live-looking traces, pin headers
 // and independent articulated task lamps.
 function monitor(F,x,y,z){
  const {box,p,rod,drum,cyl}=F;
  box(x,y,z,.234,.177,.016,graphite);
  box(x,y-.022,z+.016,.044,.045,.203,alloy);
  box(x,y,z+.131,.508,.051,.298,black);
  glow(()=>{
   box(x,y+.026,z+.151,.475,.004,.255,0x142c4a);
   for(let j=0;j<4;j++)box(x-.191,y+.029,z+.171+.06*j,.051,.004,.044,j%2?0x3877ae:0x2e576e);
   for(let v of [.178,.244,.31,.376])box(x+.031,y+.03,z+v,.349,.003,.0024,0x47708d);
   for(let j=0;j<19;j++){
    const g=k=>p(x-.131+.018*k,y+.033,z+.27+.055*sin(k*.74)+.024*cos(k*2.31));
    azBeam(g(j),g(j+1),.0027,0x81dbff,4)
   }
  });
  box(x,y+.252,z,.358,.113,.017,graphite);
  for(let j=0;j<4;j++)box(x,y+.212+j*.024,z+.017,.327,.016,.004,alloy);
  const w=x-.384;
  drum(w,y,z,.067,.027,black,10);
  rod([w,y,z+.023],[w-.078,y,z+.283],.014,alloy);
  rod([w-.078,y,z+.283],[w+.046,y+.115,z+.484],.014,alloy);
  cyl([w-.078,y-.013,z+.283],[0,1,0],.041,.031,chrome,10);
  box(w+.077,y+.123,z+.46,.146,.059,.044,iron);
  glow(()=>box(w+.076,y+.124,z+.455,.136,.051,.005,0xffdeb4));
 }

 function workstations(){
  const D=Math.hypot(2.22,3.88),a=atan2(-3.88,2.22);
  const left=fittedUnits(-9.419,-18.107,a,D-.323,6,0);
  const b=-Math.atan(.65);
  const main=fittedUnits(-7.085,-21.995,b,5.56,9,1);
  const right=fittedUnits(-1.919,-25.282,0,4.329,7,2);
  // Open storage under the left-hand display and specimen preparation bench.
  for(const x of [.251,1.426,2.624,3.624]){
   for(let k=0;k<3;k++)supplies(left,x+.182*k,.442+.048*k,counter,(k+Math.round(x))%4)
  }
  for(const x of [1.104,2.298,3.452])instrument(left,x,.269,counter);
  // A second, free-standing rack next to the robot station. Each shelf
  // has its own mix of sample bottles, stacked notebooks and transit cases.
  const rack=frame(-7.495,-17.418,-.219);
  for(const k of sides)for(let j of sides){
   rack.box(k*1.02,j*.235,.014,.038,.034,2.117,alloy);
   rack.box(k*1.02,j*.235,0,.056,.05,.035,graphite);
  }
  for(let z of [.083,.588,1.093,1.598,2.103]){
   rack.box(0,0,z,2.085,.519,.031,iron,0,steel);
   if(z>2)continue;
   for(let j=0;j<5;j++){
    const x=(j-2)*.392;
    if(z>1.35&&j===2)continue;
    if(z<.5||j===3){
     rack.box(x,0,z+.031,.339,.404,.248,j===3?0x435469:0xb7b8b5);
     rack.box(x,0,z+.279,.349,.417,.026,graphite);
     rack.box(x,.206,z+.173,.133,.016,.031,iron);
     rack.box(x,.206,z+.074,.115,.019,.058,0xece7dc);
    }else if(z<1&&j===1){
     instrument(rack,x,0,z+.031)
    }else{
     supplies(rack,x-.09,.109,z+.031,j%3);
     supplies(rack,x+.085,.039,z+.031,(j+1)%3)
    }
   }
  }
  // Threaded sample tubes, ringed flasks and the cable return behind
  // the rack break up its silhouette without blocking the rear display.
  rack.box(.194,.061,1.629,.375,.294,.053,alloy);
  for(let j=0;j<4;j++){
   const x=.064+j*.085;
   rack.drum(x,.061,1.682,.029,.239+(j%2)*.025,0xc9bea0,7);
   rack.drum(x,.061,1.921+(j%2)*.025,.032,.028,j%2?orange:0x38638b,7)
  }
  for(const x of [-.635,.631]){
   rack.box(x,.012,.098,.033,.474,2.037,alloy);
   rack.box(x,.029,1.114,.062,.227,.032,brass)
  }
  for(const k of sides){
   rack.rod([k*.992,-.224,.139],[-k*.993,-.224,1.564],.009,alloy);
   rack.curve([k*.669,-.137,1.606],[k*1.327,-.104,1.284],[k*.783,-.138,1.129],[k*.717,-.033,1.156],.012,black,10)
  }
  for(const [x,v,c] of [[-.828,-.103,0xf0be69],[-.435,-.103,0x526580],[.841,-.127,0x658699]]){
   rack.turn([x,v,1.629],[0,0,1],[[0,.058,steel],[.021,.074,alloy],[.248,.074,c],
    [.273,.061,chrome],[.292,.043,brass],[.323,.044,iron]],10)
  }
  for(let j=0;j<5;j++)rack.stamp((j-2)*.438,0,.59,.53,.694);
  for(const x of [.185,.424,.949,2.124,2.372,3.695,3.903,4.588,5.079,5.332]){
   supplies(main,x,.235+rnd()*.211,counter,Math.floor(4*rnd()))
  }
  instrument(main,2.849,.302,counter);
  instrument(main,4.244,.36,counter);
  // Test blocks, pre-cleaned dishes and folded calibration pads.
  for(let j=0;j<3;j++){
   main.drum(3.26,.369,counter+.033*j,.112-j*.004,.033,j===1?brass:steel,14);
   main.box(.673,.459,counter+j*.038,.221,.166,.038,j===2?enamel:alloy,.11*j);
  }
  monitor(right,.736,.312,counter);
  monitor(right,3.646,.298,counter);
  for(const [x,k] of [[1.194,1],[1.473,2],[1.78,3],[2.18,0],[2.389,2],[2.737,1],[4.097,3]])
   supplies(right,x,.302+.113*rnd(),counter,k);
  instrument(right,3.086,.329,counter);
 }

 function mobileCart(){
  const x=-5.143,y=-21.37,a=PI;
  const {p,box,stamp,drum,cyl,curve,label}=frame(x,y,a);
  stamp(0,-.584,.882,.521,.824);
  // Mobile test cart, facing back towards its operator.
  for(let k of sides){
   for(let j of sides){
    const u=k*.37,v=-.588+j*.182;
    box(u,v,.067,.043,.053,1.041,steel);
    cyl([u-.018,v,.048],[1,0,0],.036,.048,graphite,9);
    stamp(u,v,.139,.131,.721);
   }
   box(k*.37,-.588,.192,.044,.384,.044,alloy);
  }
  box(0,-.582,.214,.794,.411,.027,iron);
  box(0,-.785,.25,.786,.02,.843,0xafa89e);
  box(0,-.588,1.092,.852,.508,.067,chrome);
  box(0,-.588,1.159,.86,.513,.022,0xe3dbd0);
  box(.132,-.598,.241,.415,.31,.46,graphite);
  for(let i=0;i<5;i++)box(.132,-.437,.32+.057*i,.364,.019,.018,alloy);
  // Laptop shell, keyboard, hinge and raised display.
  box(0,-.517,1.181,.39,.231,.015,iron);
  box(0,-.55,1.196,.363,.13,.003,black);
  for(let i=0;i<5;i++)box(0,-.599+i*.024,1.199,.351,.016,.002,alloy);
  const plane=(u,v,w)=>p(u,-.629+v-w*.225,1.195+w);
  const rect=(w,h,v)=>[plane(-w,v,0),plane(w,v,0),plane(w,v,h),plane(-w,v,h)];
  const face=rect(.195,.253,.005),back=rect(.195,.253,-.012);
  quad(...back,steel);connect(back,face,alloy);quad(...face,graphite);
  glow(()=>{
   const span=(x,z,w,h,c)=>quad(plane(x,.007,z),plane(x+w,.007,z),plane(x+w,.007,z+h),plane(x,.007,z+h),c);
   span(-.178,.019,.356,.215,0x223c57);
   for(let j=0;j<7;j++)span(-.15,.037+j*.028,.18+.086*cos(j*2.1),.008,j%2?0x74bcdb:0xe0e9ed)
  });
  cyl([-.198,-.634,1.201],[1,0,0],.396,.01,alloy,8);
  curve([.188,-.474,1.189],[.386,-.485,1.195],[.26,-.377,1.189],[.331,-.408,1.181],.005,black);
  drum(.331,-.408,1.179,.025,.008,alloy);
  label('USSA',0,-.799,.785,.236,.057,alloy,PI);
  supplies(frame(x,y,a),-.316,-.594,1.181,1);
  supplies(frame(x,y,a),.305,-.621,1.181,3);
 }

 function telemetryStation(){
  const x=.982,y=-22.757,a=-1.858,step=.189;
  // Low grated service step on the back of the tray.
  const base=frame(x,y,-.048);
  base.box(0,0,.005,.988,.783,.137,graphite);
  base.box(0,0,.137,1.024,.82,.031,steel);
  for(let j=-8;j<=8;j++)base.box(j*.059,0,.168,.043,.811,.021,alloy);
  for(let k of sides)base.box(0,k*.41,.118,1.016,.018,.034,saffron);
  base.stamp(0,0,.936,.894,.694);
  // Tilted controller with high-contrast telemetry and a thin orange bumper.
  const {p,rod,box,cyl,drum,curve}=frame(x,y,a,step);
  drum(0,-.238,0,.142,.025,graphite,16);
  drum(0,-.238,.025,.116,.024,alloy,16);
  drum(0,-.238,.049,.059,.761,iron,12);
  drum(0,-.238,.81,.06,.039,brass,12);
  drum(0,-.238,.849,.044,.143,steel,12);
  rod([0,-.238,.98],[0,-.433,1.128],.036,alloy,9);
  cyl([-.071,-.434,1.128],[1,0,0],.142,.042,graphite,12);
  box(0,-.431,1.148,.177,.047,.012,iron);
  curve([0,-.527,1.197],[0,-.537,.971],[0,-.439,.898],[0,-.238,.887],.008,black,11);
  const pt=(u,v,t)=>p(u,-.451+v*.904+t*.426,1.174-v*.426+t*.904);
  const edge=t=>casePlan(.127,.089,.011).map(([u,v])=>pt(u,v,t));
  const rear=edge(-.012),band=edge(-.007),face=edge(.008);
  centerFace(rear,graphite);connect(rear,band,orange);connect(band,face,black);centerFace(face,black);
  glow(()=>{
   const display=(x,y,w,d,c,z=.009)=>quad(pt(x,y,z),pt(x+w,y,z),pt(x+w,y+d,z),pt(x,y+d,z),c);
   display(-.113,-.078,.226,.156,0x1c4057);
   for(let j=0;j<7;j++)display(-.071+j*.021,.023,.011,-.05+.034*cos(j),0x6ad6ec,.01);
   display(-.073,.041,.096,.013,0xee9e35,.01)
  });
 }
 withFinish(7,armStation);
 withFinish(9,manipulator);
 testBed();
 withFinish(7,rover);
 withFinish(9,()=>{workstations();mobileCart();telemetryStation()});
}
