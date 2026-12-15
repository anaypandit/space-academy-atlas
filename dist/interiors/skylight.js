// Pittsburgh, brochure spread 7. The glazed gallery follows the perimeter
// of the two-storey bioengineering lab. All distances are metres.
const {cos,sin,PI:pi}=Math, tau=2*pi, deg=pi/180;
const cx=10.36,cy=-11.44,deck=3.91,inside=14.1,outside=16.35;
const white=0xfaf7f2,stone=0xe5d9cd,ivory=0xf0e7dc,frameColor=0x857771;
const metal=7,matte=9,cool=10,warm=11,reflective=13,glass=17,opal=18;
const finCount=152, lantern=15.26;
const dark=0x272b30,steel=0x9d9d9b,teal=0x277389;
const mix=(a,b,t)=>a+(b-a)*t;
const polar=(r,t,z)=>[cx+r*cos(t),cy+r*sin(t),z];

export const rooms=[{
  site:'pittsburgh',photo:31,title:'Skylit atrium',eye:[0,0,deck+1.67],target:[0,-9,deck+1.67],
  fov:80.67,shift:.0214,fill:1.14,sun:-27,floor:deck,ceiling:deck+3.3,
  bounds:[-6.02,-27.77,26.71,4.91],build
}];

function build(api){
  const {axis,azBeam,tri,quad,withFinish,connect,rect,slab,oval}=api;
  function tube(P,Q,r,c,n=4,f=matte){withFinish(f,()=>azBeam(P,Q,r,c,n))}
  function cap(ring,c){
    const center=[0,1,2].map(i=>ring.reduce((sum,p)=>sum+p[i],0)/ring.length);
    for(let j=0;j<ring.length;j++)tri(center,ring[j],ring[(j+1)%ring.length],c);
  }
  function loft(rows,c,f=matte){
    withFinish(f,()=>{
      for(let j=1;j<rows.length;j++)connect(rows[j-1],rows[j],c);
      cap(rows[0],c);cap(rows.at(-1),c);
    })
  }
  function local(x,y,z=0,a=0){
    const p=(u,v,h)=>axis(x,y,u,v,a,z+h);
    function box(u,v,w,d,h,H,c,f=matte,top=c){
      const [X,Y,Z]=p(u,v,h);
      withFinish(f,()=>{
        slab(X,Y,w,d,Z,H,c,a,top);
        if(H>0&&h>.001)quad(...rect(X,Y,w,d,a,Z),c,.77)
      });
    }
    const rod=(A,B,r,c,n=4,f=matte)=>tube(p(...A),p(...B),r,c,n,f);
    function form(u,v,profile,c,n=8,f=matte){
      loft(profile.map(([h,r,d=r])=>{
        const [X,Y,Z]=p(u,v,h);
        return oval(X,Y,r,d,Z,a,n)
      }),c,f)
    }
    const place=(u,v,h=0,b=0)=>local(...p(u,v,h),a+b);
    const label=(text,u,v,h,w,H,c=dark)=>api.signage(text,...p(u,v,h),w,H,a,c);
    return {p,box,rod,form,place,label}
  }
  // A section sweep serves both horizontal floor edges and the wavy roof.
  function sweep(point,profile,from,to,n,loop=false){
    let row;
    for(let j=0;j<=n;j++){
      const current=profile.map(([r,h])=>point(r,mix(from,to,j/n),h));
      if(row)for(let i=0;i<(loop?profile.length:profile.length-1);i++){
        const k=(i+1)%profile.length,[,,c=white,f=matte]=profile[i];
        withFinish(f,()=>quad(row[i],row[k],current[k],current[i],c));
      }
      row=current;
    }
  }
  const tools={...api,tube,local,sweep};
  withFinish(matte,()=>{
    canopy(tools);
    gallery(tools);
    sunshine(tools);
    wings(tools);
    sculpture(tools);
    labs(tools);
  });
}

// Two families of curved radial fins float below the glass. Their spring
// line falls toward the outside courtyard. The inner opening rises again
// into a shallow glazed lantern carried on a finer set of parallel rafters.
function rim(r,t,h=0){
  const dip=Math.exp((cos(t-2.55)-1)*10);
  const outer=8.57-1.31*cos(t)+.4*sin(t)-.657*dip;
  const middle=9.016-.764*cos(t)+.52*sin(t)-.289*dip;
  const throat=8.64-.607*cos(t)+.171*sin(t);
  const z=r>=13.87?outer:r>=10.71?mix(middle,outer,(r-10.71)/3.16):mix(throat,middle,(r-9.58)/1.13);
  return polar(r,t,h+z);
}
function canopy({quad,tube,withFinish,sweep}){
  const cream=0xe8d9ca,shadow=0x8f8177;
  sweep(rim,[
    [16.41,0,ivory],[15.902,0,0xffd698,warm],[15.85,0,ivory],[15.45,0,0x554b43],
    [15.345,0,ivory],[14.652,0,0xffe0b6,opal],[14.58,0,ivory],[13.91,0,frameColor],
    [13.91,.08,white],[13.91,.498]
  ],0,tau,112);
  for(const [r,H] of [[13.899,.36],[11.41,.147],[10.71,.16],[9.58,.035]]){
    const w=r>12?.147:.113;
    sweep(rim,[[r+w,-.014,shadow,metal],[r+w,H,white],[r-w,H,stone],[r-w,-.014,cream]],0,tau,96,true);
  }
  const blade=(r,t,b,dt,width,h,steps)=>{
    let row;
    for(let i=0;i<=steps;i++){
      const q=i/steps,R=mix(r,b,q),a=t+q*dt;
      const layer=(k,z)=>rim(R,a+k*width/R,z+.056*sin(q*pi));
      const points=[layer(-1,0),layer(1,0),layer(1,h),layer(-1,h)];
      if(row){
        quad(row[0],row[1],points[1],points[0],0xd4c0af);
        quad(row[1],row[2],points[2],points[1],white);
        quad(row[2],row[3],points[3],points[2],ivory);
        quad(row[3],row[0],points[0],points[3],0xdbcabe);
      }
      if(i===0||i===steps)quad(...points,cream);
      row=points;
    }
  };
  for(let i=0;i<finCount;i++){
    let a=tau*i/finCount;
    blade(13.882,a,10.686,.078,.044,.174,2);
    blade(10.695,a+.078,9.591,.037,.038,.178,2);
  }
  const ringPoint=(r,t,h)=>rim(r,t,.546+h);
  sweep(ringPoint,[[14,.012,0xa2bdca,glass],[10.71,.012,0xb6d0dc,glass],[9.57,.012]],0,tau,112);
  for(let i=0;i<32;i++){
    const a=tau*i/32;
    tube(ringPoint(13.98,a,0),ringPoint(10.7,a,0),.044,steel,4,metal);
    tube(ringPoint(10.7,a,0),ringPoint(9.58,a,0),.045,steel,4,metal);
  }
  const skylight=(r,t,h=0)=>polar(r,t,lantern+.692*(1-(r/9.58)**2)+h);
  for(let i=0;i<96;i++){
    const a=tau*i/96,b=a+tau/96;
    const P=t=>ringPoint(9.563,t,0);
    withFinish(glass,()=>{
      quad(P(a),P(b),skylight(9.58,b),skylight(9.58,a),0xb5d6e8);
      for(let r of [9.58,6.37,3.16])quad(skylight(r,a),skylight(r,b),skylight(Math.max(0,r-3.21),b),skylight(Math.max(0,r-3.21),a),0xa6ccde);
    });
    for(let fraction of [0,.296,.613,1]){
      const ring=t=>{
        const p=P(t);p[2]=mix(p[2],lantern-.004,fraction);return p
      };
      tube(ring(a),ring(b),.088,0xdfd7ca,4,metal);
    }
    // Diagonal braces are segmented to meet the intermediate rings.
    const rib=q=>{
      const t=a+.552*q,p=P(t);
      p[2]=mix(p[2],lantern,q);
      return p;
    };
    for(const [q,Q] of [[0,.296],[.296,.613],[.613,1]])tube(rib(q),rib(Q),.056,0xfaf8ee,4,metal);
  }
  for(let j=-10;j<=10;j++){
    const x=j*.882,y=Math.sqrt(9.58**2-x*x);
    function P(v){
      const a=-.209;
      return [cx+x*cos(a)-v*sin(a),cy+x*sin(a)+v*cos(a),lantern-.029+.692*(1-(x*x+v*v)/(9.58**2))];
    }
    for(let i=0;i<6;i++)tube(P(y*(i/3-1)),P(y*((i+1)/3-1)),.041,white,5,metal);
  }
}

function gallery({quad,sweep,tube,withFinish,tri}){
  const joist=0xa09184;
  // Match the three-degree workroom bays so both floors share one edge.
  for(let i=0;i<120;i++){
    const a=i*3*deg,b=(i+1)*3*deg;
    tri([cx,cy,0],polar(outside,a,0),polar(outside,b,0),i%5===0?0xf1e7df:0xefe6de);
  }
  // The two ends frame a tall window onto the planted courtyard.
  for(const [A,B,n] of [[0,234*deg,78],[264*deg,tau,32]]){
    sweep(polar,[
      [outside,deck,ivory],[inside+.15,deck,steel,metal],[inside-.053,deck,white],
      [inside-.053,deck-.516,stone],[inside,deck-.59,0xfaf2e7],[outside,deck-.59],
    ],A,B,n);
    for(let j=0;j<n;j++){
      const t=mix(A,B,j/n),u=mix(A,B,(j+1)/n),point=(a,h,r=inside)=>polar(r,a,deck+h);
      withFinish(glass,()=>quad(point(t,.03),point(u,.03),point(u,1.67),point(t,1.67),0xc7d7d6));
      tube(point(t,0),point(t,.937),.012,0x5f6464,4,metal);
      tube(point(t,.923),point(u,.923),.031,0x8e8276,6,metal);
      tube(point(t,.941),point(u,.941),.012,white,4,metal);
      tube(point(t,.036),point(u,.036),.026,joist,4,metal);
      tube(point(t,-.482,inside-.058),point(u,-.482,inside-.058),.017,0xffd3a0,4,opal);
    }
  }
  for(const t of [234*deg,264*deg]){
    const p=(r,h)=>polar(r,t,deck+h);
    quad(p(inside,-.59),p(outside,-.59),p(outside,0),p(inside,0),white);
    withFinish(glass,()=>quad(p(inside,0),p(outside,0),p(outside,1.67),p(inside,1.67),0xc1d4d4));
    tube(p(inside,.93),p(outside,.93),.032,joist,6,metal);
    for(const r of [inside,inside+1.12,outside])tube(p(r,.018),p(r,.923),.017,steel,5,metal);
  }
}

// Project the louvres down the same sun vector onto each level. Clip the
// footprints to the actual circular floor and the gallery's open ends.
function sunshine({tri,local}){
  function clip(subject,polygon){
    let out=subject;
    for(let i=0;i<polygon.length&&out.length;i++){
      const A=polygon[i],B=polygon[(i+1)%polygon.length];
      const dist=p=>(B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]);
      let next=[],p=out.at(-1),u=dist(p);
      for(const q of out){
        const v=dist(q);
        if((u<0)!==(v<0))next.push([mix(p[0],q[0],u/(u-v)),mix(p[1],q[1],u/(u-v)),p[2]]);
        if(v>=0)next.push(q);
        p=q;u=v;
      }
      out=next;
    }
    return out;
  }
  const floor=Array.from({length:112},(_,i)=>polar(16.28,tau*i/112,0));
  const gallery=[];
  for(let j=0;j<120;j++){
    if(j>=78&&j<88)continue;
    const t=j*3*deg,u=(j+1)*3*deg;
    gallery.push([polar(14.26,t,deck),polar(16.29,t,deck),polar(16.29,u,deck),polar(14.26,u,deck)]);
  }
  function draw(poly,c){
    for(let i=1;i<poly.length-1;i++){
      let [p,q,r]=[poly[0],poly[i],poly[i+1]];
      const area=(p[0]-q[0])*(p[1]-r[1])-(p[1]-q[1])*(p[0]-r[0]);
      if(Math.abs(area)>1e-6)tri(p,q,r,c);
    }
  }
  for(let level of [0,deck]){
    const project=([x,y,z],h)=>{
      const d=z-level;
      return [x-.525*d,y+.55*d,level+h];
    };
    const shadow=(points,h,color)=>{
      let poly=points.map(pt=>project(pt,h*(level?1:1.85)));
      if(!level){draw(clip(poly,floor),color);return}
      for(let section of gallery){
        const a=section[0],b=poly[0];
        if(Math.abs(a[0]-b[0])>6.3||Math.abs(a[1]-b[1])>6.3)continue;
        draw(clip(poly,section),color);
      }
    };
    for(let i=0;i<finCount;i++){
      const a=tau*i/finCount;
      const slat=(r,t,w)=>rim(r,t+w/r,0);
      for(let layer of [0,1]){
        const w=layer?.083:.138;
        shadow([slat(13.91,a,-w),slat(9.5,a+.114,-w),slat(9.5,a+.114,w),slat(13.91,a,w)],
          layer?.005:.0026,layer?0xc5b7a9:0xdbcec3);
      }
      for(const [r,w] of [[10.7,.166],[13.74,.156]]){
        const b=a+tau/finCount;
        shadow([rim(r-w,a),rim(r+w,a),rim(r+w,b),rim(r-w,b)],.0078,0xc8bcaf);
      }
    }
    for(let j=-10;j<=10;j++){
      const x=j*.882,y=Math.sqrt(9.58**2-x*x);
      const point=(u,v)=>[cx+(x+u)*cos(.209)+v*sin(.209),cy-(x+u)*sin(.209)+v*cos(.209),lantern+.14];
      for(let i=0;i<6;i++){
        const a=y*(i/3-1),b=a+y/3;
        shadow([point(-.084,a),point(.084,a),point(.084,b),point(-.084,b)],.0096,0xc8b9ac);
      }
    }
    for(let j=0;j<96;j++){
      const t=tau*j/96;
      const edge=(a,k)=>rim(9.57,a+k*.008,.546);
      const top=(a,k)=>polar(9.58,a+k*.008,lantern);
      shadow([edge(t,-1),edge(t,1),top(t+.552,1),top(t+.552,-1)],.011,0xc7b6a9)
    }
  }
  // Cast the same blade shadows onto the recessed sign at the gallery bend.
  const t=186*deg,a=t+pi/2;
  const [x,y]=polar(outside*cos(9*deg),t,deck),wall=local(x,y,deck,a);
  const cast=P=>{
    const u=P[0]-x,v=P[1]-y;
    const dz=(.004+u*sin(a)-v*cos(a))/(.525*sin(a)+.55*cos(a));
    return [(u-.525*dz)*cos(a)+(v+.55*dz)*sin(a),P[2]-dz-deck,dz];
  };
  for(let j=0;j<finCount;j++){
    const q=tau*j/finCount;
    const band=[cast(rim(13.9,q-.008)),cast(rim(9.58,q+.104)),cast(rim(9.58,q+.121)),cast(rim(13.9,q+.008))];
    if(band.some(p=>p[2]<0))continue;
    const clipped=clip(band,[[-2.55,.118],[2.55,.118],[2.55,5.896],[-2.55,5.896]]);
    const face=clipped.map(([u,h])=>wall.p(u,.004,h));
    for(let i=1;i<face.length-1;i++)tri(face[0],face[i],face[i+1],0xddd0c3);
  }
}

function wings(api){
  const {quad,withFinish,tube,local,tree,shrub,slab,rnd,screenPanel}=api;
  const tint=0xaec7d2;
  for(let i=0;i<120;i++){
    const angle=i*3,t=angle*deg,u=(angle+3)*deg;
    const p=(r,a,z)=>polar(r,a,z);
    const court=angle>=219&&angle<294;
    const header=a=>rim(outside,a)[2];
    if(court){
      withFinish(glass,()=>quad(p(outside,t,0),p(outside,u,0),rim(outside,u),rim(outside,t),tint));
      tube(p(outside,t,.01),rim(outside,t),.042,frameColor,4,metal);
      for(const z of [.12,3.16,5.98])tube(p(outside,t,z),p(outside,u,z),.04,steel,4,metal);
      continue;
    }
    const alcove=angle>=177&&angle<195;
    const pillar=i%6===0&&(angle<106||angle>216);
    for(let h of [0,deck]){
      const top=a=>h?header(a):deck-.584;
      if(!h||!alcove){
        withFinish(pillar?matte:glass,()=>{
          quad(p(outside,t,h),p(outside,u,h),p(outside,u,top(u)),p(outside,t,top(t)),pillar?stone:tint)
        });
        if(!h||![162,168,171].includes(angle))tube(p(outside,t,h),p(outside,t,top(t)),.036,frameColor,4,metal);
        for(let z of [.09,.171])tube(p(outside,t,h+z),p(outside,u,h+z),.021,steel,4,metal);
        tube(p(outside,t,top(t)-.033),p(outside,u,top(u)-.033),.037,steel,4,metal);
      }
      // Recessed workrooms behind full-height glass partitions.
      quad(p(21.1,t,h),p(21.1,u,h),p(21.1,u,top(u)),p(21.1,t,top(t)),i%5?0xc8b9a8:0xe6d6bf);
      quad(p(outside,t,h),p(outside,u,h),p(21.1,u,h),p(21.1,t,h),stone);
      quad(p(outside,t,top(t)),p(outside,u,top(u)),p(21.1,u,top(u)),p(21.1,t,top(t)),ivory);
      if(i%5===1&&(angle<148||angle>214))quad(p(outside,t,h),p(21.1,t,h),p(21.1,t,top(t)),p(outside,t,top(t)),0xd5c7b9);
      for(let r of [17.72,19.94])tube(p(r,t,top(t)-.102),p(r,u,top(u)-.102),.026,0xffedd4,4,opal);
      if(i%3===1)tube(p(16.86,t,top(t)-.126),p(20.91,t,top(t)-.126),.025,0xf9ede1,4,opal);
      if(i%3===0){
        const f=local(...p(19.01,t,h),t+pi/2);
        f.box(0,0,2.61,.91,0,.901,0xd4c8bb);
        f.box(0,0,2.67,.978,.901,.074,white);
        if(i%2===0){
          f.box(0,.167,1.12,.096,1.082,.599,dark,metal);
          f.box(0,.222,1.094,.016,1.112,.535,0x528794,opal);
          f.box(.018,.106,.134,.105,.974,.116,steel);
          // Only the two workstation displays in the adjacent brochure
          // detail are sampled. Each has a bezel and its own physical stand.
          const crop=i%12?[[987,202],[1027,203],[1024,230],[989,228]]:
            [[1288,275],[1394,281],[1384,345],[1279,338]];
          screenPanel('plates/pa/pa-brochure-32.png',
            [[-.539,1.64],[.539,1.64],[.539,1.119],[-.539,1.119]].map(([u,z])=>f.p(u,.233,z)),
            crop.map(([u,v])=>[u/1408,v/412]));
          f.box(.041,.349,.496,.152,.975,.018,steel);
          if(h===deck&&angle>=106&&angle<=150){
            for(let j=-1;j<=1;j++)vial(f,-.841+j*.113,.127,.975,.048,.214+j*.059,j===0?teal:0x937c8b);
          }
        }else{
          for(let j=-1;j<=1;j++)f.box(.712*j,.02,.513,.484,.975,.347,0xb9c4c9,matte,white);
        }
      }
    }
  }
  for(let angle of [219,294]){
    const t=angle*deg;
    quad(polar(outside,t,0),polar(21.1,t,0),polar(21.1,t,rim(outside,t)[2]),rim(outside,t),stone);
  }
  // This inset wall is a chord of the curved laboratory facade.
  const t=186*deg,f=local(...polar(outside*cos(9*deg),t,deck),t+pi/2);
  f.box(0,-.169,5.113,.337,-.013,5.94,0xf1e6db);
  f.box(0,.016,5.085,.052,.01,.114,0xcbbbac);
  f.label('Space',-1.024,.012,4.44,1.406,.329);
  f.label('Bioengineering',.007,.012,4.006,3.549,.338);
  f.box(-1.376,.016,.762,.027,3.388,.034,dark);
  for(let [j,name,w] of [[0,'Biofabrication',2.112],[1,'Synthetic Biology',2.744],[2,'Tissue Engineering',2.986],[3,'Biomaterials',1.95]]){
    f.label(name,-1.744+w*.5,.012,2.786-j*.365,w,.239,0x4b4949)
  }
  display(api);
  // A tree-lined plaza extends beyond the back curtain wall.
  slab(cx,-41.77,85.75,27.92,-.255,.246,0xafad96,0,0xbec48b);
  slab(cx,-34.961,78,3.65,-.013,.033,0xd0c2b2);
  for(let i=0;i<20;i++){
    const x=-21.22+3.144*i;
    tree(x,-31.882-rnd()*.477,.35+.19*rnd());
    tree(x+1.614,-39.162-rnd()*.365,.474+.234*rnd());
    shrub(x,-29.21,.014,3.56,.441+.321*rnd(),i%3);
    slab(x,-45,3.142,4.525,.041,4.805,0xb8aca1);
    withFinish(reflective,()=>slab(x,-42.718,2.996,.125,1.366,2.324,0x536d82));
    slab(x,-44.8,3.143,4.832,4.783,.338,white);
  }
}

function display({local,tube}){
  const at=a=>local(...polar(16.643,a*deg,deck),a*deg+pi/2);
  const f=at(164.16),g=at(172.51);
  f.box(0,-.515,3.507,.755,.052,.882,ivory);
  f.box(0,-.515,3.529,.787,.938,.052,white);
  for(let j=-5;j<=5;j++)vial(f,j*.286,-.329,.99,.044,.213,j%2?teal:0x487dac);
  const strand=(u,k)=>f.p(.289*k*cos(u*tau*2.28),.172*k*sin(u*tau*2.28),1.251+u*3.202);
  for(let i=0;i<47;i++){
    for(let k of [-1,1])tube(strand(i/47,k),strand((i+1)/47,k),.013,0xa7dbfc,4,opal);
    if(i%2===0)tube(strand(i/47,1),strand(i/47,-1),.006,0x91b8d9,4,cool);
  }
  const orbit=(t,j)=>g.p(.354*cos(t)*cos(j)-.176*sin(t)*sin(j),.08*sin(t),3.081+.354*cos(t)*sin(j)+.176*sin(t)*cos(j));
  for(let k=0;k<5;k++)for(let i=0;i<18;i++)
    tube(orbit(tau*i/18,k*.628),orbit(tau*(i+1)/18,k*.628),.011,0xb9d5fb,4,opal);
  for(const a of [114,138,161,173,199,210]){
    const rack=local(...polar(18.34,a*deg,deck),a*deg+pi/2);
    rack.box(0,-.216,2.581,.092,.163,3.411,0xab9d8c);
    for(let j=0;j<4;j++){
      rack.box(0,0,2.58,.45,.817+j*.645,.038,0xdcd4c7);
      rack.box(0,.167,2.55,.061,.782+j*.645,.034,0xffddad,opal);
      for(let k=-3;k<=3;k++){
        const c=[0x537986,0x99aab1,0x8f6973,0x5b6a80,0xc1b9ad][(j+k+4)%5];
        rack.box(k*.312,.024,.196,.243,.856+j*.645,.19+.153*cos(k*16+j)**2,c);
      }
    }
    for(let k of [-1,1])rack.box(k*1.288,0,.044,.474,.002,3.467,white);
    rack.box(0,0,2.57,.477,.037,.775,0xafa598);
  }
}

// A suspended open lattice turns through the atrium. Each strand twists
// about its own axis, carrying a triangular web between the two edge cords.
function sculpture({tube}){
  function ribbon(A,B,width,phase){
    const dx=B[0]-A[0],dz=B[2]-A[2],D=Math.hypot(dx,dz);
    const p=(t,w)=>{
      const s=phase+1.16*t*tau;
      const offset=width*(.63*sin(s)+w*cos(s));
      return [mix(A[0],B[0],t)-offset*dz/D,mix(A[1],B[1],t)+width*(w*sin(s)+.24*cos(s)),mix(A[2],B[2],t)+offset*dx/D];
    };
    const wire=(P,Q,r)=>tube(P,Q,r,0xfff2da,3,opal);
    for(let i=0;i<22;i++){
      const a=i/22,b=(i+1)/22;
      for(let j=0;j<=3;j++){
        const w=-1+j*2/3;
        wire(p(a,w),p(b,w),j===0||j===3?.021:.009);
        if(j===3)continue;
        wire(p(a,w),p(a,w+2/3),.011);
        if((i+j)%2)wire(p(a,w),p(b,w+2/3),.011);
        else wire(p(a,w+2/3),p(b,w),.011);
      }
    }
    for(let t of [.287,.731]){
      const P=p(t,0);
      const r=Math.hypot(P[0]-cx,P[1]-cy);
      const z=r<9.58?lantern+.692*(1-(r/9.58)**2):rim(r,Math.atan2(P[1]-cy,P[0]-cx),.546)[2];
      tube(P,[P[0],P[1],z],.0075,0x92877f,4,metal);
    }
  }
  ribbon([5.748,-14.298,8.661],[12.934,-14.11,3.874],.488,-1.23);
  ribbon([7.411,-14.843,3.369],[14.231,-15.913,7.759],.554,.56);
  ribbon([6.642,-20.884,7.811],[11.927,-20.737,5.781],.532,-.28);
}

function vial(f,u,v,z,r,h,c){
  f.form(u,v,[[z,.89*r],[z+.66*h,r],[z+.787*h,.543*r],[z+.943*h,.54*r]],c,6,metal);
  f.form(u,v,[[z+.923*h,.622*r],[z+h,.648*r]],0xd1dfe4,6);
}
function microscope(f,detail){
  const {rod,box,form}=f;
  box(0,0,.314,.371,0,.053,0xc9cfce);
  box(0,.087,.187,.103,.053,.143,white);
  rod([0,.101,.147],[0,.127,.396],.048,white,6);
  rod([0,.127,.393],[0,-.035,.412],.053,white,6);
  box(0,-.059,.223,.208,.191,.032,dark);
  box(0,-.069,.121,.123,.223,.009,0x91c2d7,reflective);
  rod([0,-.036,.432],[0,-.046,.349],.051,dark,7);
  for(let k of [-1,1]){
    rod([k*.026,-.041,.335],[k*.052,-.061,.274],.019,0x282826,5);
    rod([k*.034,-.047,.405],[k*.047,-.137,.523],.026,dark,6);
    rod([k*.047,-.132,.507],[k*.047,-.161,.538],.031,0x1b1c22,6);
  }
  if(detail){
    rod([-.11,.083,.153],[.11,.083,.153],.039,0x383739,8);
    form(0,-.086,[[.053,.059],[.094,.036]],0xdef3fc,10,cool);
    for(let j=-1;j<=1;j++)box(j*.058,.18,.028,.018,.017,.023,dark);
  }
}
function screen(f,h){
  f.box(0,0,.226,.138,0,.021,steel);
  f.box(0,0,.032,.042,.004,h,steel);
  f.box(0,.009,.422,.062,h-.126,.263,dark);
  f.box(0,.042,.39,.008,h-.104,.226,0x244762,reflective);
  f.box(.023,.237,.398,.139,0,.018,0x7b7f82);
  for(let i=0;i<5;i++){
    const row=.035*i;
    f.box(-.106,.048,.094+.026*cos(i),.003,h-.058+row,.009,0x7aacbf,opal);
    f.rod([-.014+row,.053,h+.041*sin(i)],[.021+row,.053,h+.041*sin(i+1)],.005,0x58c8ec,3,opal);
  }
}
function stool(f){
  const {form,rod,box}=f;
  form(0,0,[[.045,.039],[.532,.032],[.572,.121]],0x8d8783,6,metal);
  form(0,0,[[.54,.202],[.57,.235],[.622,.228],[.642,.196]],0xd6cdc5,10);
  for(let i=0;i<5;i++){
    const a=tau*i/5,A=.245*cos(a),B=.245*sin(a);
    rod([0,0,.108],[A,B,.049],.019,steel,4,metal);
    rod([A,B,.02],[A,B,.062],.032,dark,4);
  }
  rod([0,.162,.557],[0,.252,.847],.016,steel);
  box(0,.246,.358,.061,.748,.217,ivory);
}

function labs(api){
  const {local,sweep,quad,tube}=api;
  function bench(x,y,r,angle,type){
    const Q=(R,t,h)=>[x+R*cos(t),y+R*sin(t),h];
    const place=(R,t,z)=>local(...Q(R,t,z),t-pi/2);
    const detail=type<2;
    const n=detail?36:24;
    // The crescent cabinets leave recesses for stools under the worktop.
    for(let j=0;j<4;j++){
      const a=angle+j*pi/2+.151,b=angle+(j+1)*pi/2-.151;
      const profile=[[r-.834,.019,0xb9aea6],[r-.108,.019,0xa59990],
        [r-.108,.104,0xf9e4c7,opal],[r-.034,.104,ivory],[r-.034,.881,white],[r-.834,.881,stone]];
      sweep(Q,profile,a,b,n/4,true);
      for(const t of [a,b])quad(Q(r-.834,t,.02),Q(r-.097,t,.02),Q(r-.032,t,.881),Q(r-.834,t,.881),0xd3c9c1);
      if(detail)for(let i=1;i<=3;i++){
        const t=mix(a,b,i/4);
        tube(Q(r-.032,t,.103),Q(r-.032,t,.862),.005,0x968477);
        tube(Q(r-.024,t-.031,.801),Q(r-.024,t+.031,.801),.012,steel,4,metal);
      }
    }
    sweep(Q,[[r-.86,.881,0xb7aca3],[r,.881,0xdcd7d0],[r,.916,0xffdfab,opal],
      [r,.931,white],[r-.86,.931,0xd5c5b7]],0,tau,n,true);
    sweep(Q,[[r-.82,.931,white],[r-.82,1.011,0xe3dbd4],[r-.921,1.011,0xd2c7bd],[r-.921,.918,0xb5afa5]],0,tau,n,true);
    const table=local(x,y);
    table.form(0,0,[[.002,r*.4],[.951,r*.389],[.972,r*.452],[1.05,r*.457]],0xf7eee5,n);
    table.form(0,0,[[1.051,r*.317],[1.284,r*.318]],0xedebe7,n);
    if(detail)for(let j=0;j<4;j++){
      const station=place(r*.268,angle+j*pi/2+.563,1.284);
      station.box(0,0,.511,.144,.002,.029,steel);
      for(let m=-2;m<=2;m++){
        const h=.133+.03*cos(j*11+m);
        const c=[0x315573,0x9283a9,0x4aabc2,0x8b4647,0x8376b0][m+2];
        station.rod([m*.092,0,.028],[m*.092,0,h],.031,c,5,metal);
        station.box(m*.092,0,.042,.042,h-.002,.025,0xe5e4ea);
      }
    }
    const groups=detail?7:type>4?3:4;
    for(let j=0;j<groups;j++){
      const t=angle+j*tau/groups,f=place(r-.368,t,.932);
      if(j%3===0)microscope(f,detail);
      if(j%3===1)screen(f,.236);
      if(j%3===2){
        f.box(0,0,.483,.336,0,.209,0xd7e2e8);
        f.box(.062,.175,.211,.017,.068,.099,teal,reflective);
        f.box(0,0,.373,.31,.209,.044,0x7a9fab);
      }
      for(let i=0;i<(detail?4:2);i++){
        const c=[0x458da1,0x905685,0x458888,0xbccfce][(i+j)%4];
        vial(f,.313+.086*i,-.092+.043*sin(i*7),0,.033,.138+.041*sin(i*13+j),c);
      }
      if(j%2===0){
        const g=place(.294*r,t,1.284);
        g.box(0,0,.218,.211,0,.212,0xebebe2);
        g.box(0,.112,.187,.012,.062,.139,0x256577,reflective);
      }
    }
    for(let j=0;j<(detail?3:2);j++){
      const a=angle+j*pi/2;
      stool(place(r+.339,a,0))
    }
  }
  for(let row of [[7.77,-10.08,2.71,2.42,0],[5.045,-15.836,2.887,1.377,1],
    [4.617,-21.572,2.207,1.431,2],[10.979,-20.149,2.436,1.04,3],[17.718,-20.01,2.524,2.48,4],
    [15.664,-12.91,2.648,2.53,5],[17.827,-6.396,2.726,1.722,6],[9.846,-2.357,2.297,2.622,7]])bench(...row);
  for(let angle of [148,158,168,178,188,198,208,307,318,329,341,11,22,33,44]){
    const t=angle*deg,f=local(...polar(15.717,t,0),t+pi/2);
    f.box(0,0,2.575,.996,0,.874,0xe6dfd4);
    f.box(0,0,2.621,1.085,.874,.054,white);
    screen(f.place(-.334,0,.929),.353);
    f.box(.473,-.088,.517,.461,.933,.41,0xdedcd6);
    f.box(.473,.156,.317,.038,1.11,.148,teal,reflective);
  }
}
