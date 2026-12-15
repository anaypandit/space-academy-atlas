// Houston interiors, from Texas Space Commission views 9 and 13. Dimensions
// are estimates in metres. +Z is up and a viewer on +Y sees +X on the right.
const {PI, sin, cos, atan2, hypot, abs, max, min, sqrt, pow} = Math;
const tau=2*PI, deg=PI/180, sides=[-1,1];
const ink=0x262631, iron=0x424049, steel=0xa39c92, brass=0xb58b55;
const ivory=0xeee6d9, paper=0xfff5e7, oak=0xdab282, honey=0xc39362;
const blue=0x202c55, midnight=0x171d35, silk=0xd9c6ad, stone=0xc7b4a1;
const bookColors=[0x483739,0x20212f,0xbb7042,0x334162,0xe7ddd0,0x3d4f49,0x8a4542];
const leaves=[0x344727,0x80903a,0x587b36,0x416633,0x5f802e,0x2d4c24];
const signPower=(x,n)=>Math.sign(x)*abs(x)**n;
const mix=(a,b,t)=>a+(b-a)*t;

function tools(api) {
  const {axis,quad,tri,slab,rect,oval,disk,withFinish,azBeam,rnd,marks,screenPanel} = api;
  const matte=draw=>withFinish(9,draw), wood=draw=>withFinish(19,draw);
  const metal=draw=>withFinish(7,draw), glow=draw=>withFinish(18,draw);
  const glass=draw=>withFinish(13,draw), clear=draw=>withFinish(17,draw);
  // Bottom faces matter when the camera can look up from under a cabinet.
  function box(x,y,w,d,z,h,c,a=0,top=c) {
    slab(x,y,w,d,z,h,c,a,top);
    if (h>0) quad(...rect(x,y,w,d,a,z),c);
  }
  const beam=(p,q,r,c,n=6)=>azBeam(p,q,r,c,n);
  function round(x,y,z,r,h,c,n=16) {
    disk(x,y,r,r,z,h,c,0,c,n);
    if (h>0) cap(oval(x,y,r,r,z,0,n),c);
  }
  function cap(row,c) {
    for (let i=1;i<row.length-1;i++) tri(row[0],row[i],row[i+1],c);
  }
  function join(row,next,c) {
    for(let i=0;i<row.length;i++) {
      const j=(i+1)%row.length;
      quad(row[i],row[j],next[j],next[i],c);
    }
  }
  const ring=(n,p)=>Array.from({length:n},(_,i)=>p(tau*i/n));
  function soft(x,y,z,rx,ry,rz,c,a=0,power=.55,n=20,m=8) {
    let prev;
    for(let j=0;j<=m;j++) {
      const v=(j/m-.5)*PI;
      const s=j===0||j===m ? 0 : pow(cos(v),power);
      const h=z+rz*signPower(sin(v),power);
      const row=ring(n,t=>axis(x,y,s*rx*signPower(cos(t),power),s*ry*signPower(sin(t),power),a,h));
      if(prev) join(prev,row,c);
      prev=row;
    }
  }
  const ball=(x,y,z,rx,ry,rz,c,n=10,m=6,a=0)=>soft(x,y,z,rx,ry,rz,c,a,1,n,m);
  function spindle(p,q,r,s,color,n=9) {
    const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
    const a=atan2(dy,dx),b=atan2(dz,hypot(dx,dy));
    const section=([x,y,z],radius)=>ring(n,t=>{
      const w=radius*cos(t),v=radius*sin(t);
      return [x-w*sin(a)-v*sin(b)*cos(a),y+w*cos(a)-v*sin(b)*sin(a),z+v*cos(b)];
    });
    const base=section(p,r),top=section(q,s);
    join(base,top,color);cap(top,color);cap(base,color);
  }
  function shadow(x,y,w,d,strength=.73,a=0) {
    marks.push([x,y,w,d,strength,a]);
  }
  // Imagery is limited to the content of objects such as desktop displays,
  // prints, and menus. The wall and furniture behind each object are solid.
  function art(which,corners,source) {
    const H=which===13 ? 1424 : 1436;
    const uv=source.map(([x,y])=>[x/2554,y/H]);
    screenPanel('plates/tx/tx'+which+'.webp',corners,uv);
  }
  function photo(x,y,z,w,h,a,which,coords,frame=iron,border=.014) {
    const p=(u,d,v)=>axis(x,y,u,d,a,z+v);
    const [u,v]=p(0,-.014,0);
    box(u,v,w+border*2,.028,h*-0.5+z-border,h+2*border,frame,a);
    art(which,[p(-w/2,.003,h/2),p(w/2,.003,h/2),p(w/2,.003,-h/2),p(-w/2,.003,-h/2)],coords);
  }
  function library(x,y,z,a,count,s=1) {
    let next=0;
    for(let i=0;i<count;i++) {
      const w=s*(.021+.038*rnd()),d=s*(.13+.05*rnd()),h=s*(.17+.142*rnd());
      const [u,v]=axis(x,y,next+w*.5,0,a,z);
      const [X,Y]=axis(u,v,0,d/2+.001,a,z);
      const c=bookColors[Math.floor(bookColors.length*rnd())];
      box(u,v,w,d,z,h,c,a,i%4?paper:c);
      box(X,Y,w*.8,.0028,z+h*.76,.013*s,brass,a);
      if(i%3===1) box(X,Y,w*.7,.0029,z+.019*s,.026*s,ivory,a);
      next+=w+.003*s;
    }
  }
  function leaf(x,y,z,len,w,heading,drop,color) {
    const tip=(u,v,h)=>axis(x,y,u*len,v*w,heading,z+len*h-u*drop);
    const A=tip(0,0,0),B=tip(.49,0,.17),C=tip(1,0,0);
    for(const k of sides) {
      const D=tip(.31,k*.5,.115),E=tip(.7,k*.38,.08);
      tri(A,D,B,color);quad(D,E,C,B,color);
    }
  }
  function plant(x,y,z,s=1,trail=0,pot=ivory,drop=1) {
    const center=z+.17*s;
    spindle([x,y,z],[x,y,center],.065*s,.097*s,pot,14);
    round(x,y,center,.102*s,.014*s,pot,14);
    round(x,y,center+.014*s,.093*s,.007*s,0x3c2e21,14);
    for(let i=0;i<26;i++) {
      const a=i*2.4,h=s*(.03+.15*rnd()),r=.036*s*rnd();
      const X=x+cos(a)*r,Y=y+sin(a)*r;
      beam([x,y,center],[X,Y,center+h],.0036*s,0x485d2d,4);
      leaf(X,Y,center+h,s*(.09+.16*rnd()),s*(.044+.06*rnd()),a,
           s*(-.09+.19*rnd()),leaves[i%leaves.length]);
    }
    if(!trail)return;
    for(let i=0;i<4;i++) {
      let q=[x,y,center];
      const length=10+i*3;
      for(let j=0;j<=length;j++) {
        const x1=trail*(-1.583+.028*sin(j*.83+i)),y1=y+(y>3.4?.115:0)+.052*(i-1)+.036*sin(.51*j);
        const z1=center+.064-.058*j*(i===3?1.44:1)*drop;
        const o=[x1,y1,z1];beam(q,o,.0033,0x4e5027,4);
        leaf(...o,.066+rnd()*.043,.076,i+2.04*j,.102,leaves[(i+j)%leaves.length]);
        q=o;
      }
    }
  }

  return {matte,wood,metal,glow,glass,clear,box,beam,round,cap,join,ring,soft,ball,
          spindle,shadow,art,photo,library,plant};
}

const residence = {
  site:'tx',photo:8,title:'Student residence',
  eye:[0,6.01,1.50],target:[0,0,1.50],fov:80.4,shift:0,fill:1,
  bounds:[-2.00,.16,2.00,6.91],floor:0,ceiling:2.97,
  build(api) {
    const {tri,quad,axis,disk,rnd,tree,shrub,lampPool,signage,marks} = api;
    const {matte,wood,metal,glow,glass,clear,box,beam,round,join,ring,soft,ball,
           shadow,art,photo,library,plant}=tools(api);
    const wall=0xe5d8c9, trim=0xd2cbc1, navy=0x1e2648;
    const w=2.08, H=3, back=7.08;
    // The front wall is pierced all the way through. Its inner reveal and
    // upholstered sill both follow the same circular opening.
    function windowWall() {
      const R=1.288, angles=[];
      for(let j=0;j<120;j++) angles.push(tau*j/120);
      for(const k of sides) for(const s of sides) angles.push((atan2(k*1.5,s*w)+tau)%tau);
      angles.sort((a,b)=>a-b);
      const inner=(t,y,r)=>[r*cos(t),y,1.5+r*sin(t)];
      const edge=angles.map(t=>inner(t,.002,min(w/abs(cos(t)),1.5/abs(sin(t)))));
      const rim=(y,r)=>angles.map(t=>inner(t,y,r));
      join(edge,rim(.002,R),wall);
      join(rim(.002,R),rim(.023,1.271),trim);
      join(rim(.023,1.271),rim(.023,1.252),paper);
      glow(()=>join(rim(.023,1.252),rim(-.048,1.206),0xf5f5ef));
      join(rim(-.048,1.206),rim(-.246,1.198),paper);
      metal(()=>join(rim(-.246,1.198),rim(-.275,1.19),steel));
      join(rim(-.275,1.19),rim(-.314,1.26),wall);
      join(edge.map(([x,y,z])=>[x,-.314,z]),rim(-.314,1.26),trim);
      const bench=(theta,depth,r)=>inner(theta,depth,r);
      let prev;
      for(let i=0;i<=44;i++) {
        const t=(-119+i*89/44)*deg;
        const end=sin(PI*i/44)**.34, ridges=.009*sin(i*2.3);
        const p=(y,d)=>bench(t,y,1.236-end*d);
        const section=[p(-.285,0),p(-.289,.081),p(-.25,.124),p(-.11,.152+ridges),
          p(.111,.145+ridges),p(.155,.125),p(.176,.088),p(.165,.034),p(.104,0)];
        if(prev) {
          join(prev,section,0x34455c);
          beam(prev[5],section[5],.0045,0x738396,4);
        }
        prev=section;
      }
    }
    function courtyard() {
      // A cloud strip at the far horizon, behind the complete garden scene.
      quad([-57,-59,39],[57,-59,39],[57,-59,-2],[-57,-59,-2],0xd5efff);
      art(9,[[-35,-58.97,20],[35,-58.97,20],[35,-58.97,1.2],[-35,-58.97,1.2]],
        [[1126,471],[1362,471],[1362,547],[1126,547]]);
      box(0,-27,92,53,-1.22,.20,0x738947);
      box(0,-30,45,12,-1.02,1,0x718547);
      box(0,-24.78,35,2.18,-.11,.11,0xe3d4b8);
      for(let i=0;i<22;i++) {
        const x=(i-10)*1.6;
        if(i!==10 && i!==14) tree(x,-29-rnd()*4,.221+.119*rnd());
      }
      // An actual water garden: slab, glints, emergent reeds, lilies, stones.
      disk(-.52,-13.6,6.21,9.08,-1.03,.29,0x7f9b81,0,0x7f9b81,68);
      glass(()=>disk(-.52,-13.6,5.54,8.39,-.72,0,0x609fb4,0,0x609fb4,76));
      for(let j=0;j<137;j++) {
        const t=rnd()*tau,r=sqrt(rnd()),x=-.52+cos(t)*r*5.24,y=-13.6+sin(t)*r*8.25;
        box(x,y,.13+rnd()*.84,.019+.06*rnd(),-.71,.004,j%4 ? 0x85abb8 : 0xdde9e0,sin(t)*.32);
        if(r>.8 && j%2) disk(x,y,.167,.101,-.698,0,0x739562,t,0x739562,9);
      }
      for(let j=0;j<84;j++) {
        const t=tau*j/84,x=-.52+5.96*cos(t),y=-13.6+8.82*sin(t);
        if(j%4===0)ball(x,y,-.688,.48,.37,.21,0x978e78,7,4);
        shrub(x,y,-.79,.88+rnd(),.52+.34*rnd(),j%4);
        for(let k=0;k<11;k++) {
          const U=x+(rnd()-.5)*.74,V=y+(rnd()-.5)*.93;
          const h=.3+rnd()*.84;
          tri([U-.024,V,-.77],[U+.054,V,-.74],[U+.13*sin(j*k),V+.11,-.74+h],leaves[(j+k)%6]);
        }
      }
      for(let i=0;i<24;i++) shrub((rnd()-.5)*8.2,-4.65+rnd(),-1.03,.65,.74+rnd()*.53,i%4);
      // TX9 shows the same room module across the pond. Carry the actual
      // width, floor pitch and through-wall reveal into the terraced wing.
      function suite(x,y,z,terrace) {
        const half=w, h=H, r=1.26,mid=z+h/2;
        // Recess the circular infill behind the shared suite piers and slab edges.
        const opening=(t,R,d=0)=>[x+R*cos(t),y-.024+d,mid+R*sin(t)];
        const angles=Array.from({length:32},(_,j)=>tau*j/32);
        for(const a of sides)for(const b of sides)angles.push((atan2(b*h/2,a*half)+tau)%tau);
        angles.sort((a,b)=>a-b);
        const rim=(d,R=r)=>angles.map(t=>opening(t,R,d));
        const edge=angles.map(t=>opening(t,min(half/abs(cos(t)),h/2/abs(sin(t)))));
        join(edge,rim(0),0xbabac0);
        join(rim(0),rim(-.06,1.19),steel);
        join(rim(-.06,1.19),rim(-.314,1.20),ivory);
        box(x,y-1.57,2*w-.1,.12,z,h,0xc29867);
        for(const s of sides)box(x+(w-.055)*s,y-back/2,.11,back,z+.14,h-.30,0xb7b7b8);
        box(x,y-back/2,2*w,back,z,.14,stone);
        box(x,y-back/2,2*w,back,z+h-.16,.16,stone);
        box(x,y-.95,1.85,.67,z+.73,.117,0xaf8859);
        box(x-.49,y-.85,.58,.105,z+.86,.473,ink);
        box(x-.69,y-1.49,.24,.145,z+.832,1.627,honey);
        box(x+1.31,y-.142,.062,.082,z+1.11,1.31,steel);
        box(x-w+.011,y-.044,.022,.077,z,.995*h,0x796f67);
        box(x,y-.034,2*w-.01,.097,z+h-.078,.053,0x887d74);
        box(x+.58,y-.87,.49,.15,z+.86,.39,0x425460);
        if(x>1){
          box(x-.92,y-1.16,.105,.141,z+.78,1.12,brass);
          box(x-.92,y-1.16,.388,.41,z+1.74,.279,0xffdeb1);
        }
        box(x,y-1.44,1.68,.12,z+2.25,.107,paper);
        if(terrace) {
          box(x,y-.48,2*w,.96,z+h,.14,stone);
          clear(()=>quad([x-w,y,z+h],[x+w,y,z+h],[x+w,y,z+h+.91],[x-w,y,z+h+.91],0xb0c5ca));
          metal(()=>{
            box(x,y,2*w,.048,z+h+.91,.042,steel);
            for(const a of [-1,0,1])box(x+a*(w-.015),y,.036,.043,z+h,.91,steel);
          });
        }
        for(let i=0;i<5;i++){
          const X=x+(rnd()-.5)*3.1,high=1+rnd()*.47;
          if(terrace)shrub(X,y-.61,z+h+.14,.77,high,i%4===0?0:3);
        }
      }
      // The leading bays project in alternating courses. A roof garden
      // occupies each exposed shoulder, including the recessed central bay.
      const fronts=[
        [-51,-48,-50,-46,-44,-47],
        [-48,-52,-48,-43.5,-47],
        [null,-49,-44,-47,-43],
        [null,null,null,-48,-46]
      ];
      for(const [j,row] of fronts.entries())for(const [i,y] of row.entries()) {
        if(y==null)continue;
        const above=fronts[j+1]?.[i];
        suite(-1.48+2*w*i+(j===0?-.56:j===2?.34:0),y,j*H-1.02,above==null||above<y-1);
      }
      glass(()=>box(-8.9,-41.5,10.56,2.98,-.4,4.17,0x7f9daa));
      for(let i=0;i<19;i++)box(-13.99+.58*i,-39.97,.072,.169,-.49,4.34,0x566875);
    }
    function bed(side) {
      const x=1.542*side,near=3.532,far=1.46;
      for(let j=-1;j<=1;j++)shadow(x,2.5+j*.678,.857,.869,.728);
      wood(()=>{
        box(x,2.5,1.035,2.07,.267,.117,oak);
        box(x,far,1.048,.052,.038,.716,honey,0,oak);
        box(x,near,1.052,.043,.246,.145,oak);
        for(const y of [far+.045,near-.06]) for(const k of sides) {
          box(x+k*.49,y,.053,.067,.005,.3,honey);
          shadow(x+k*.49,y,.133,.151,.78);
        }
      });
      soft(x,2.501,.446,.511,1.006,.087,0xf8f4f1,0,.20,32,8);
      // Wrapped duvet with a rounded head fold, draping edges and piping.
      const fabric=(t,v)=> {
        const u=.534*signPower(sin(t),.295), top=cos(t);
        const y=1.961+v*1.556;
        const wrinkle=.0064*sin(v*46+3*u)+.0023*cos(v*74+u*17);
        const hem=.027*Math.exp(-((v-.034)**2)*1212)+.017*Math.exp(-((v-.088)**2)*600);
        const drop=.061*max(0,(v-.951)/.049)**2;
        return [x+u+wrinkle*.7,y+.012*sin(u*11)*pow(1-v,6),
          .377+.197*signPower(top,.446)+wrinkle+hem-drop];
      };
      let prev;
      for(let j=0;j<=42;j++) {
        const v=j/42;
        const row=Array.from({length:31},(_,i)=>fabric((i-15)/15*1.609,v));
        if(prev)for(let i=1;i<row.length;i++) {
          quad(prev[i-1],prev[i],row[i],row[i-1],j<3?0x293058:navy);
        }
        if(j===0||j===42) {
          const edge=row.map(([u,Y])=>[u,Y,j===0?.494:.363]);
          for(let i=1;i<row.length;i++)quad(edge[i-1],edge[i],row[i],row[i-1],midnight);
        }
        prev=row;
      }
      soft(x-side*.026,1.748,.604,.422,.289,.105,0x252c51,-side*.016,.564,28,10);
      const seam=ring(32,t=>[x-side*.026+.42*signPower(cos(t),.57),1.748+.288*signPower(sin(t),.57),.605]);
      seam.forEach((p,i)=>beam(p,seam[(i+1)%seam.length],.004,0x465076,4));
      // Small original planetary plush with stitched eyes and two antennae.
      if(side>0) {
        const X=1.808,Y=1.994;
        ball(X,Y,.652,.106,.087,.102,0xb17b50,15,8);
        ball(X,Y+.015,.759,.107,.084,.079,0x80986a,18,9);
        soft(X,Y,.704,.114,.096,.028,0xc99165,0,.79,14,5);
        for(const s of sides) {
          const x1=X+s*.094;
          ball(x1,Y+.044,.677,.032,.041,.062,0x95694a,8,5);
          ball(X+s*.039,Y+.09,.755,.021,.012,.024,0x1e1e24,9,5);
          ball(X+s*.039+.004,Y+.102,.765,.004,.004,.004,paper,7,3);
          beam([X+s*.051,Y,.803],[X+s*.09,Y,.859],.004,0x677d4b);
          ball(X+s*.09,Y,.861,.014,.014,.014,0xcc9a57,9,4);
        }
      }
    }

    function rollingChair(x,y,a) {
      const p=(u,v,h)=>axis(x,y,u,v,a,h);
      shadow(x,y,.544,.478,.504);
      round(x,y,.073,.062,.415,0x35343d,12);
      for(let j=0;j<5;j++) {
        const t=tau*j/5;
        const X=x+.319*cos(t),Y=y+.319*sin(t);
        beam([x,y,.152],[X,Y,.092],.021,ink,6);
        beam([X,Y,.094],[X,Y,.042],.014,steel);
        ball(X,Y,.046,.047,.029,.046,ink,9,5,t);
        shadow(X,Y,.09,.084,.85);
      }
      soft(x,y,.471,.255,.249,.053,ink,a,.411,16,6);
      let last;
      for(let j=0;j<=13;j++) {
        const u=(j/13-.5)*.485,v=-.247+u*u*.94;
        const section=[p(u,v,.449),p(u,v-.037,.705),p(u,v-.115,1.037),
          p(u,v-.055,1.049),p(u,v+.024,.721),p(u,v+.047,.468)];
        if(last)join(last,section,j===1||j===13?ink:0x3c3941);
        if(j===0||j===13)for(let i=1;i<5;++i)tri(section[0],section[i],section[i+1],ink);
        last=section;
      }
      for(const k of sides) {
        const [u,v]=p(k*.249,.047,.635);
        beam(p(k*.184,.022,.43),p(k*.249,.047,.667),.021,iron);
        soft(u,v,.673,.038,.126,.021,ink,a,.45,12,5);
      }
      beam(p(0,-.217,.434),p(0,-.324,.969),.028,ink,6);
    }

    function station(side) {
      const sx=side*1.75,s=side<0;
      shadow(sx,.714,.622,.969,.497);
      wood(()=>{
        box(sx,.746,.658,1.414,.778,.043,oak);
        box(sx,1.386,.65,.062,.024,.764,honey);
        box(side*1.91,.346,.308,.66,.068,.716,oak);
        for(let i=0;i<3;i++) {
          box(side*1.75,.359,.023,.61,.079+i*.232,.224,honey);
          metal(()=>box(side*1.732,.359,.029,.172,.232+i*.232,.016,steel));
        }
      });
      const a=(s?-51:77)*deg;
      const X=s?-1.819:1.882,Y=s?.827:.77;
      const p=(u,v,h)=>axis(X,Y,u,v,a,h);
      const color=s?ink:steel;
      metal(()=>{
        box(X,Y,.286,.201,.822,.016,color,a);
        box(X,Y,.058,.035,.834,.329,color,a);
        box(X,Y,.168,.042,1.11,.15,color,a);
        const [u,v]=p(0,.056,1.139);
        box(u,v,.687,.066,.929,.416,ink,a);
      });
      const [u,v]=p(0,.092,1.135);
      photo(u,v,1.14,.651,.38,a,9,s ? [[660,771],[832,766],[832,866],[660,886]] :
                                        [[1781,764],[1866,773],[1865,891],[1779,870]],ink,.009);
      const A=s?-1.622:1.57,B=s?.884:.621,theta=s?-1.164:1.39;
      box(A,B,.328,.134,.823,.012,ink,theta);
      for(let i=0;i<5;i++)for(let j=0;j<13;j++) {
        const [x,y]=axis(A,B,(j-6)*.022,(i-2)*.023,theta,0);
        box(x,y,.019,.019,.835,.003,(i+j)%6?0x4b4850:0x66626a,theta);
      }
      ball(A+side*.053,B+.24,.842,.041,.056,.025,ink);
      beam(p(0,-.046,1.115),p(0,-.115,.835),.005,ink);
      if(s) {
        round(-1.965,1.265,.823,.041,.247,0x302c39,15);
        metal(()=>round(-1.965,1.265,1.064,.035,.04,iron,15));
        round(-1.965,1.265,1.11,.023,.018,ink,12);
        box(-1.692,1.307,.228,.122,.822,.018,midnight,.063);
        box(-1.692,1.307,.208,.113,.84,.012,0x716a86,.063);
        rollingChair(-1.129,.877,2.11);
      } else {
        round(1.995,1.235,.822,.048,.127,ink);
        for(let i=0;i<8;i++) {
          const t=i*2.4;
          beam([1.995,1.235,.837],[1.995+.06*cos(t),1.235+.057*sin(t),.996+rnd()*.06],
            .004,[brass,midnight,iron][i%3],6);
        }
        plant(1.763,.182,.823,1.05);
        rollingChair(1.109,.841,-1.97);
      }
    }

    function cabinet(k) {
      const left=k<0,a=k*PI/2;
      // Continuous grain-matched casework and inset cork boards.
      box(k*2.125,back/2,.096,back,0,H,0x614f40);
      wood(()=>{
        for(let j=0;j<10;j++) {
          const d=.704;
          box(k*2.078,d*(j+.5),.036,d-.006,0,H,oak);
          box(k*2.06,d*j,.01,.005,.016,H-.027,0x997654);
        }
        box(k*1.853,2.79,.423,.032,1.57,1.424,oak);
        for(const [z,y1,y2] of [[1.578,1.37,3.57],[2.102,1.99,2.79],[2.63,1.37,2.79]]) {
          const count=Math.ceil((y2-y1)/.77);
          for(let j=0;j<count;j++) {
            const d=(y2-y1)/count;
            box(k*1.86,y1+d*(j+.5),.425,d-.008,z,z>2.6?.364:.506,oak);
            box(k*1.651,y1+d*j,.006,.006,z,z>2.6?.364:.506,0x906d51);
          }
        }
      });
      for(const h of [1.555,2.078,2.607]) {
        box(1.847*k,1.788,.446,3.578,h,.022,ivory);
        box(1.62*k,1.788,.009,3.577,h+.001,.02,trim);
        glow(()=>box(1.693*k,.684,.026,1.319,h-.007,.008,0xffebcb));
      }
      box(k*2.043,1.788,.023,.641,.484,1.072,0xbc8d62);
      for(const y of [1.467,2.109])box(k*2.027,y,.026,.014,.476,1.082,steel);
      const pics=left ? [
        [1.893,1.31,.292,.26,[[479,733],[538,733],[538,827],[479,835]]],
        [1.873,1.015,.27,.196,[[480,854],[530,849],[530,917],[479,930]]],
        [1.588,1.182,.13,.134,[[552,803],[576,803],[576,844],[552,846]]]
      ]:[
        [1.913,1.292,.254,.263,[[2019,742],[2071,739],[2071,837],[2017,834]]],
        [1.627,1.155,.17,.169,[[1973,800],[2005,804],[2005,865],[1973,863]]],
        [1.615,.899,.119,.094,[[1987,914],[2002,914],[2002,943],[1986,941]]]
      ];
      for(const [y,z,d,h,uv] of pics) {
        photo(k*2.009,y,z,d,h,a,9,uv,ivory,.007);
        ball(k*2.001,y,z+h/2-.014,.006,.008,.008,brass,6,4);
      }
      const y1=left?1.605:1.922;
      box(k*2.022,y1,.011,.214,.851,.215,ivory);
      for(let j=0;j<6;j++) {
        box(k*2.014,y1,.005,.187,.88+j*.031,.002,steel);
        box(k*2.014,y1-.088+.033*j,.005,.002,.874,.17,trim);
      }
      const row=(y,z,n)=>library(k*1.775,y,z,a,n,1);
      if(left) {
        plant(-1.84,.381,1.578);
        plant(-1.78,.592,2.101,.978);
        row(1.35,2.101,9);row(3.51,2.101,6);
        ball(-1.746,2.937,2.218,.116,.116,.116,0x5b4b4d,17,10);
        for(let j=0;j<27;j++) {
          const t=2.39996*j,v=(j+.5)/13.5-1,r=.109*sqrt(1-v*v);
          const R=.011+.008*(1+sin(j*1.14));
          ball(-1.746+r*cos(t),2.937+r*sin(t),2.218+.11*v,R,R,R,j%2?0x706263:0x443944,7,4);
        }
        plant(-1.796,3.493,2.63,.889,1);
        plant(-1.771,3.049,2.63,.821,1,ivory,.211);
      } else {
        plant(1.78,.187,1.578,.95,0);
        row(.47,2.101,11);row(2.943,2.101,7);
        ball(1.775,.975,1.676,.087,.087,.096,ivory,13,8);
        photo(1.735,.677,1.746,.17,.235,a,9,[[479,733],[538,733],[538,827],[479,835]],ivory,.012);
        plant(1.825,1.626,2.102,1.051,0,honey);
        plant(1.758,1.887,2.102,.934,-1,honey,.387);
        plant(1.748,3.27,2.632,.8);
      }
      const varY=left?.902:1.21;
      for(let i=0;i<4;i++)box(k*1.782,varY,.184,.221,2.101+i*.032,.028,bookColors[i+2]);
      wood(()=>{
        for(let i=0;i<4;i++) {
          const y=4.581+i*.71;
          shadow(k*1.828,y,.412,.548,.741);
          box(k*1.828,y,.455,.701,.055,2.927,oak);
          metal(()=>{
            box(k*1.581,y+.289,.038,.02,.754,.509,brass);
            box(k*1.594,y+.289,.021,.05,.705,.606,steel);
          });
        }
      });
    }

    matte(()=>{
      box(0,back/2,w*2,back,-.135,.135,0xdacdbd);
      wood(()=>box(0,back/2,w*2,back,H,.113,oak));
      for(let i=0;i<7;i++) {
        box(0,1.023*i,4.15,.003,.001,.0009,0xc8b9a7);
      }
      windowWall(); courtyard();
      for (const side of sides) {
        cabinet(side);station(side);bed(side);
      }
      // Flatwoven jute rug, with two alternating directions of the weave.
      box(0,3.167,1.647,3.252,.002,.012,0xbd9976);
      for(let i=-75;i<=75;i++) {
        box(i*.0108,3.167,.006,3.244,.014,.0016,i%3?0xae8b6d:0xd8b793);
      }
      for(let i=0;i<197;i++) {
        box(0,1.546+i*.01644,1.628,.006,.0157,.0018,i%4?0xd8b99a:0xac896a);
      }
      for(const k of sides)box(k*.811,3.167,.023,3.256,.016,.004,0xa47e5b);
      shadow(-1.11,back-.281,.666,.419,.73);
      lampPool(.039,1.105,1.61,.74);
      marks.push([-.243,1.846,1.025,.682,.72,-.235,1]);
      marks.push([-.847,2.616,.194,1.386,.71,.224,1]);
      // Vestibule, visible after turning around from the study desks.
      box(0,back+.083,4.16,.176,0,H,wall);
      wood(()=>{
        box(0,back-.03,1.078,.113,.011,2.405,honey);
        for(const s of sides)box(.56*s,back-.042,.053,.129,0,2.465,oak);
        box(0,back-.042,1.16,.129,2.406,.06,oak);
        box(-1.11,back-.281,.932,.451,.058,.341,oak);
      });
      soft(-1.11,back-.281,.423,.46,.225,.059,navy,0,.30,16,6);
      metal(()=>{
        box(.405,back-.092,.079,.046,.907,.231,steel);
        beam([.398,back-.148,1.03],[.217,back-.148,1.03],.017,steel,8);
        beam([.408,back-.087,1.03],[.398,back-.148,1.03],.02,steel,8);
        box(.839,back-.024,.143,.046,1.154,.202,ivory);
      });
      for(let i=0;i<4;i++) {
        beam([-1.4+i*.185,back-.001,1.66],[-1.4+i*.185,back-.117,1.72],.017,brass,7);
      }
      box(0,back-.096,.298,.012,1.61,.149,blue);
      signage('B  ·  214',0,back-.104,1.688,.188,.051,PI,ivory);
      for(const k of sides) {
        box(1.24*k,5.15,.084,2.94,2.96,.043,brass);
        glow(()=>box(1.24*k,5.15,.052,2.91,2.952,.009,paper));
      }
    });
  }
};

const commons = {
  site:'tx',photo:12,title:'Student commons',
  eye:[0,0,1.65],target:[0,-15,1.65],fov:80.36,shift:.255,fill:1.09,
  bounds:[-16.57,-34.42,16.57,5.66],floor:0,ceiling:7.45,
  build(api) {
    const {tri,quad,axis,signage,tree,shrub,rnd}=api;
    const {matte,wood,metal,glow,glass,clear,box,beam,round,cap,join,ring,soft,ball,
           spindle,art,photo,shadow}=tools(api);
    const roof=7.49, deck=4.87, mist=0xe3edf1, maple=0xc69d73, soot=0x332b2b;
    const club={x:-10.91,y:-13.10,r:5.35,facing:40*deg};
    const salon={x:10.76,y:-13.06,r:5.00,facing:143*deg};
    const museum={x:-8.48,y:-25.92,r:4.73,facing:60*deg};
    const cafe={x:6.37,y:-25.23,r:5.89,facing:106*deg};
    const location=(c,t,r,z)=>[c.x+r*cos(t),c.y+r*sin(t),z];
    const tangent=t=>t-PI/2;
    const turn=(c,t,r)=>[c.x+r*cos(t),c.y+r*sin(t)];
    // Sections swept about a vertical axis form balcony fascias, curving
    // shopfronts, curved seating, gallery glass and recessed strip lights.
    function sweep(c,profile,color,start=0,end=tau,count=0) {
      const n=count||max(4,Math.round((end-start)*8.1));
      let prev;
      for(let i=0;i<=n;i++) {
        const t=mix(start,end,i/n);
        const row=profile.map(([r,h])=>location(c,t,r,h));
        if(prev) join(prev,row,color);
        if((i===0||i===n)&&end-start<tau-.0001)cap(row,color);
        prev=row;
      }
    }
    const band=(c,r0,r1,z0,z1,color,start=0,end=tau,count=0)=>
      sweep(c,[[r0,z0],[r1,z0],[r1,z1],[r0,z1]],color,start,end,count);
    function window(c,r,bottom,top,a,b,n) {
      clear(()=>{
        let last;
        for(let i=0;i<=n;i++) {
          const t=mix(a,b,i/n);
          const pair=[location(c,t,r,bottom),location(c,t,r,top)];
          if(last)quad(last[0],last[1],pair[1],pair[0],mist);
          last=pair;
        }
      });
    }
    function title(c,t,r,z,txt,w,h,color=paper) {
      signage(txt,...location(c,t,r,z),w,h,tangent(t),color);
    }
    // A continuous curved band of image panels, aligned to its actual
    // supporting wall and subdivided at the same angular stations.
    function bandDisplay(c,r,bottom,top,a,b,n,uv,inside=false,which=13) {
      const point=(u,h)=>location(c,mix(a,b,inside?u:1-u),r,h);
      const unit=(i,j,u)=>uv[i].map((x,k)=>mix(x,uv[j][k],u));
      for(let i=1;i<=n;i++) {
        const u=(i-1)/n,v=i/n;
        art(which,[point(u,top),point(v,top),point(v,bottom),point(u,bottom)],
          [unit(0,1,u),unit(0,1,v),unit(3,2,v),unit(3,2,u)]);
      }
    }

    // Each round pavilion opens to a planted light well. The ceiling runs
    // up to the well, with actual circular cut-outs and exposed edge beams.
    function lightWell(c,left,right,rear,front) {
      const {x,y,r}=c;
      const angles=Array.from({length:80},(_,i)=>tau*i/80);
      for(const X of [left,right])for(const Y of [rear,front])angles.push((atan2(Y-y,X-x)+tau)%tau);
      angles.sort((a,b)=>a-b);
      const outer=angles.map(t=>location(c,t,
        min(((cos(t)>0?right:left)-x)/cos(t),((sin(t)>=0?front:rear)-y)/sin(t)),roof));
      const inner=angles.map(t=>location(c,t,r-.09,roof));
      wood(()=>{
        join(outer,inner,maple);
        join(outer.map(([u,v])=>[u,v,roof+.22]),inner.map(([u,v])=>[u,v,roof+.22]),oak);
        band(c,r-.16,r+.075,roof-.297,roof+.27,maple);
        band(c,r-.224,r-.137,roof-.294,roof-.241,oak);
        round(x,y,deck-.39,r,.39,maple,80);
        band(c,r-.51,r+.012,deck,deck+.15,oak);
      });
      round(x,y,deck,.96*r,.008,0xb69673,52);
      band(c,r-.48,r-.028,deck+.15,deck+.174,0x4c3d2c);
      glow(()=>band(c,r-.046,r+.021,deck-.394,deck-.367,0xffe7be));
      const members=c===club||c===salon?10:12;
      for(let i=0;i<members;i++) {
        const t=c.facing+(i+.5)*tau/members;
        const [u,v]=turn(c,t,r-.106);
        const [x0,y0]=turn(c,t,c!==museum&&cos(t-c.facing)>.2?r+.018:r-.106);
        shadow(x0,y0,.283,.292,.672);
        round(x0,y0,0,.068,deck-.36,oak,8);
        round(u,v,deck+.146,.067,roof-deck-.41,oak,8);
        metal(()=>round(x0,y0,0,.077,.046,brass,8));
      }
      window(c,r-.098,deck+.146,roof-.256,0,tau,52);
      // Perimeter planting troughs and clusters of taller trees beyond.
      for(let i=0;i<60;i++) {
        const t=tau*i/60;
        const [X,Y]=turn(c,t,r-.265);
        shrub(X,Y,deck+.166,.84+rnd()*.55,.325+rnd()*.512,i%5===1?0:3);
        if(i%6===0) {
          const [U,V]=turn(c,t,r-.53);
          shrub(U,V,deck+.16,1.074,1.016+rnd()*.4,0);
        }
      }
      for(let i=0;i<7;i++) {
        const t=c.facing+.8+i*.735;
        const [u,v]=turn(c,t,r-1.35);
        round(u,v,deck+.009,.469,.43,ivory,10);
        beam([u,v,deck+.43],[u,v,deck+2.078],.037,0x685445,6);
        for(const k of sides) {
          beam([u,v,deck+1.01],[u+.366*k,v+.07*k,deck+2.182],.021,0x675643,5);
          shrub(u+.27*k,v,deck+1.123,1.613,1.789+1.032*rnd(),3);
        }
      }
      // TX3 shows four open courts in the commons roof. A curb and coping
      // surround each sky opening, with no lid above the planting.
      band(c,r-.13,r+.12,roof+.26,roof+.73,ivory);
      metal(()=>band(c,r-.153,r+.14,roof+.73,roof+.784,steel));
    }

    function hall() {
      wood(()=>{
        box(0,-14.29,33.72,40.88,-.19,.19,0xdbb58c);
        for(let j=-55;j<=55;j++) {
          const x=j*.307;
          box(x,-14.29,.005,40.82,.0008,0,0xb28f72);
          for(let k=0;k<(abs(j)<27?7:4);k++) {
            const y=5.96-((j+55)*.709)%4.2-k*4.19;
            if(y>-34.51)box(x+.152,y,.304,.005,.0008,0,0xb28f72);
          }
        }
        box(0,2.576,33.72,6.86,roof,.22,maple);
        // Trim each longitudinal girder to the two annular headers on
        // its side of the gallery instead of crossing a light well.
        for(const x of [-6.13,-2.93,1.48,4.72]) {
          let end=6.04;
          const segment=start=>box(x,(end+start)/2,.176,end-start,roof-.28,.324,0xb58c63);
          for(const c of x<0?[club,museum]:[salon,cafe]) {
            const d=c.r**2-(x-c.x)**2;
            if(d<=0)continue;
            segment(c.y+sqrt(d));
            end=c.y-sqrt(d);
          }
          segment(-34.744);
        }
        for(const k of sides) {
          box(16.92*k,-14.294,.204,40.89,0,roof,oak);
          box(16.795*k,-14.294,.092,40.89,0,.13,brass);
          for(let i=0;i<20;i++)box(16.8*k,5.618-i*2.048,.066,.034,.134,roof-.14,honey);
        }
      });
      lightWell(club,-16.86,0,-19.09,-.854);
      lightWell(salon,0,16.86,-19.09,-.854);
      lightWell(museum,-16.86,0,-34.74,-19.09);
      lightWell(cafe,0,16.86,-34.74,-19.09);
      // Front and rear glazed elevations and double-scale portal framing.
      for(const y of [-34.677,6.02]) {
        clear(()=>quad([-16.84,y,0],[16.84,y,0],[16.84,y,roof],[-16.84,y,roof],mist));
        wood(()=>{
          for(const h of [0,3.43,roof-.441])box(0,y,33.71,.242,h,h===0?.178:.28,oak);
          for(let i=-8;i<=8;i++)box(i*2.087,y,.134,.216,0,roof,oak);
          box(0,y,33.72,.31,roof-.172,.176,maple);
        });
        for(const k of sides) {
          metal(()=>{
            box(k*1.044,y,.039,.13,.121,3.33,steel);
            box(k*.12,y+(y>0?-.15:.15),.031,.04,.73,1.072,brass);
          });
        }
      }
      // Actual garden and pedestrian paths outside both glazed walls.
      for(const k of sides) {
        const edge=k===-1?-34.73:6.23;
        box(0,edge+17*k,92,34,-.31,.25,0x82915a);
        box(0,edge+12*k,3.91,24,-.06,.06,0xd5c7ae);
        box(0,edge+5.57*k,71,2.31,-.055,.057,0xd5c7ae);
        for(let j=-16;j<=16;j++) {
          const x=1.76*j,y=edge+k*(7.6+rnd()*8.43);
          if(abs(j)>1) {
            tree(x,y,.67+rnd()*.55);
            shrub(x,edge+(2.006+1.27*rnd())*k,0,2.65,1.29+rnd(),abs(j)%2);
          }
        }
        const y=edge+16.2*k;
        glass(()=>box(0,y,71,2.4,-.05,4.26,0x8ca4ac));
        wood(()=>{
          box(0,y,72,3.63,4.18,.58,maple);
          for(let j=-11;j<=11;j++)box(j*3.19,y-1.24*k,.173,.261,0,4.24,oak);
        });
      }
    }

    function clubInterior() {
      const c=club,{x,y,r,facing:a}=c;
      const voidBlack=0x1b1829,indigo=0x29243c;
      const A=-34*deg,B=135*deg;
      band(c,r-.328,r,3.314,deck-.388,indigo,A,B,40);
      bandDisplay(c,r+.013,3.326,deck-.403,A,B,40,
        [[4,529],[451,539],[451,618],[4,608]]);
      title(c,a,r+.049,4.269,'S P A C E   C L U B',1.76,.181,0xffede9);
      metal(()=>band(c,r-.219,r+.018,3.291,3.319,brass,A,B,40));
      // The left pavilion is an open planetarium, with raised tiers, a
      // concave projection surface and a separate outer marquee.
      const start=140*deg,end=323*deg;
      band(c,r-.22,r-.042,.011,deck-.388,voidBlack,start,end,46);
      round(x,y,.002,r-.201,.025,0x39313e,44);
      const images=[
        [start,181*deg,10,9,[[660,771],[832,766],[832,866],[660,886]]],
        [181*deg,288*deg,24,13,[[223,647],[3,645],[3,787],[223,776]]],
        [288*deg,end,9,9,[[1781,764],[1866,773],[1865,891],[1779,870]]]
      ];
      for(const [left,right,count,which,uv] of images) {
        band(c,4.341,4.517,.278,3.97,ink,left,right,count);
        bandDisplay(c,4.326,.343,3.916,left,right,count,uv,true,which);
        round(...turn(c,left,4.285),.023,.037,3.954,steel,8);
      }
      band(c,4.023,4.689,.022,.261,iron,start,end);
      glow(()=>band(c,4.015,4.048,.154,.176,0xc5a8ff,start+.005,end-.005));
      for(let i=0;i<3;i++) {
        const radius=1.16+i*1.13,base=.03+.165*i;
        const start=a-.918,end=a+.918;
        band(c,radius-.68,radius+.521,.021,base+.08,indigo,start,end,16);
        sweep(c,[[radius-.363,base+.074],[radius+.444,base+.07],
          [radius+.458,base+.80],[radius+.388,base+.87],[radius+.244,base+.87],
          [radius+.157,base+.478],[radius-.291,base+.471],[radius-.369,base+.417]],
          i===2?0x493752:indigo,start,end,17);
        for(let k=0;k<=i+1;k++) {
          const t=mix(start+.145,end-.145,k/(i+1));
          const [X,Y]=turn(c,t,radius-.672);
          round(X,Y,base+.073,.037,.606,steel,8);
          round(X,Y,base+.674,.274,.042,honey,10);
          round(X,Y,base+.72,.052,.074,paper,9);
          if(k%2===1) {
            round(X,Y,base+.79,.024,.143,brass,7);
            glow(()=>round(X,Y,base+.924,.095,.091,0xffdbab,12));
          }
        }
      }
      for(const k of sides) {
        const angle=a+k*1.293;
        window(c,r-.115,.036,3.277,angle-.326,angle+.326,12);
        for(let i=-2;i<=2;i++)round(...turn(c,angle+i*.163,r-.121),.008,.019,3.318,brass,6);
      }
    }

    function salonInterior() {
      const c=salon,{x,y,r,facing:a}=c;
      round(x,y,.002,r+.093,.124,maple,56);
      wood(()=>{
        band(c,r-.471,r,3.111,deck-.388,0xc79d74);
        band(c,r-.27,r-.046,.119,3.47,oak,a+1.59,a+4.672);
        round(x,y,3.134,r-.354,.157,oak,42);
      });
      title(c,a,r+.028,3.967,'LAUNCH CUT',1.929,.254,ink);
      // Two interlocking loops and tapered shears form the salon emblem.
      const P=(u,h)=>axis(...turn(c,a,r+.064),u,0,tangent(a),h);
      for(const s of sides) {
        const loop=ring(16,t=>P(s*(.165+.072*cos(t)),4.195+.069*sin(t)));
        loop.forEach((p,i)=>beam(p,loop[(i+1)%16],.011,ink,5));
        beam(P(s*.109,4.237),P(-s*.078,4.363),.016,ink,5);
        tri(P(-s*.053,4.338),P(-s*.089,4.335),P(-s*.217,4.466),ink);
      }
      for(let i=0;i<5;i++) {
        const t=a+PI+(i-2)*.488,face=t+PI/2;
        const p=(u,v,z)=>axis(...turn(c,t,4.171),u,v,face,z);
        const block=(u,v,w,d,z,h,color)=>box(...p(u,v,0).slice(0,2),w,d,z,h,color,face);
        wood(()=>{
          block(0,-.117,1.995,.212,.121,3,oak);
          block(0,.258,1.987,.61,.186,.745,honey);
          block(0,.323,1.994,.708,.924,.075,ivory);
          for(let j=0;j<3;j++)block(.651*(j-1),.576,.634,.02,.218,.682,oak);
        });
        metal(()=>block(-.235,.002,1.359,.052,1.01,1.921,brass));
        glass(()=>block(-.235,.038,1.205,.024,1.044,1.85,0x839293));
        for(const k of sides)glow(()=>block(-.235+k*.629,.063,.036,.032,1.028,1.899,paper));
        for(let j=0;j<3;j++){
          block(.681,.137,.466,.299,1.222+.542*j,.054,ivory);
          for(let k=-1;k<=1;k++) {
            const [X,Y,z]=p(.692+k*.114,.162,1.276+.542*j);
            const h=.107+.121*rnd();
            round(X,Y,z,.043,h,[brass,ink,0x5b3624][(j+k+1)%3],6);
            round(X,Y,z+h,.024,.036,iron,6);
          }
        }
        const [X,Y]=p(-.217,1.474,.124);
        shadow(X,Y,.529,.473,.756);
        metal(()=>{
          round(X,Y,.126,.29,.042,steel,14);
          round(X,Y,.159,.067,.42,iron,10);
          block(-.217,1.473,.667,.58,.522,.063,steel);
          block(-.217,1.021,.395,.192,.309,.036,steel);
          beam(p(-.217,1.072,.325),p(-.217,1.353,.539),.022,iron);
          for(const k of sides) {
            const u=-.217+k*.339;
            beam(p(u,1.308,.562),p(u,1.308,.836),.016,steel);
            block(u,1.487,.056,.385,.808,.055,ink);
          }
        });
        soft(X,Y,.631,.307,.317,.074,ink,face,.417,12,5);
        const [U,V]=p(-.217,1.752,1);
        soft(U,V,.926,.29,.052,.316,0x3d3635,face,.395,12,5);
      }
      for(let j of [-1,1]) {
        const t=a+j*1.005;
        window(c,r-.12,.127,3.108,t-.535,t+.535,12);
        for(let i=-2;i<=2;i++)round(...turn(c,t+i*.262,r-.132),.127,.019,2.997,brass,6);
      }
    }

    function cafeteria() {
      const c=cafe,{x,y,r,facing:a}=c;
      wood(()=>{
        band(c,r-.469,r,3.379,deck-.384,maple);
        band(c,r-.237,r-.073,.013,3.87,oak,a+1.504,a+4.787);
        round(x,y,3.39,r-.208,.158,oak,48);
      });
      title(c,a,r+.028,3.791,'ORBIT  CAFE',1.787,.263);
      // Concave service counter with fluted fronts and brass kick rail.
      const A=.847,B=2.601;
      wood(()=>{
        band(c,2.206,3.066,.04,1.016,honey,A,B,28);
        band(c,2.098,3.255,1.008,1.099,0xf1d3a9,A,B,28);
        for(let i=0;i<51;i++) {
          const t=mix(A,B,i/50);
          box(...turn(c,t,3.067),.035,.032,.136,.761,0xb48253,t);
        }
        box(x,y-2.51,7.68,.649,.026,.908,honey);
        box(x,y-2.42,7.751,.777,.93,.091,ivory);
        box(x,y-2.845,7.8,.158,1.023,2.372,maple);
        for(let j=-7;j<=7;j++)box(x+j*.513,y-2.751,.026,.051,1.073,2.27,honey);
      });
      metal(()=>band(c,3.065,3.077,.053,.135,brass,A,B,28));
      glow(()=>band(c,3.069,3.119,.944,.982,0xffd99e,A,B,28));
      photo(x-.482,y-2.688,2.349,.856,1.137,0,13,
        [[1686,824],[1723,824],[1723,876],[1686,876]],soot,.032);
      photo(x+1.23,y-2.688,2.349,2.298,1.137,0,13,
        [[1739,824],[1839,823],[1839,875],[1739,876]],soot,.032);
      for(let i=0;i<5;i++) {
        const X=x-3.24+i*.406;
        wood(()=>box(X,y-2.359,.386,.583,1.019,.711,soot));
        box(X,y-2.042,.295,.034,1.114,.352,steel);
        metal(()=>round(X,y-1.995,1.212,.051,.264,brass,8));
        round(X,y-2.334,1.731,.123,.167,ink,8);
      }
      for(let i=0;i<12;i++) {
        const angle=mix(A+.036,B-.032,i/11);
        const [X,Y]=turn(c,angle,2.819);
        round(X,Y,1.102,.066,.112,paper,8);
        round(X,Y,1.217,.059,.002,0x482b1e,8);
        const [sx,sy]=turn(c,angle,3.607);
        shadow(sx,sy,.415,.411,.477);
        round(sx,sy,.678,.214,.075,0x604335,10);
        for(const k of sides)for(const l of sides)
          beam([sx+.151*k,sy+.144*l,.003],[sx+.103*k,sy+.1*l,.697],.017,soot,5);
        if(i%2===0||i===11) {
          const t=angle+.031;
          const [U,V]=turn(c,t,3.394);
          const z=3.072-.041*(i%4);
          beam([U,V,z],[U,V,3.412],.008,brass,4);
          round(U,V,z-.091,.044,.098,brass,7);
          glow(()=>ball(U,V,z-.21,.181,.181,.181,0xffeac6,11,6));
        }
      }
      for(let j=0;j<=3;j++)shrub(x-3.54+.09*j,y-1.15,0,1.222,2.21+.35*rnd(),j%3);
    }

    // The museum's hanging studies and its exhibits below are freestanding
    // dimensional pieces, visible from both floors and from underneath.
    function orbitalStudy(x,y,z,s,tilt,suspended) {
      const p=(u,v,h)=>[x+s*(u*cos(tilt)+h*sin(tilt)),y+s*v,z+s*(h*cos(tilt)-u*sin(tilt))];
      const polar=(t,r,h)=>p(r*cos(t),r*sin(t),h);
      const n=28;
      const section=(r,h)=>ring(n,t=>polar(t,r,h));
      const shades=[0xb0aba8,0xc3beba,0xc8c4bd,0xb3aeab,0xd3cfc9,0xc7c3be];
      metal(()=>{
        const floor=section(.376,-.539);
        cap(floor,0x4a3d36);
        join(floor,section(.68,-.49),0x82664f);
        join(section(.68,-.49),section(.755,-.424),0x9a7658);
        join(section(.755,-.424),section(.749,-.377),0x4b423d);
        let low=section(.749,-.377);
        for(let j=0;j<3;j++) {
          const next=section(.749-.165*(j+1),-.377+.311*(j+1));
          for(let k=0;k<n;k++) {
            const l=(k+1)%n;
            quad(low[k],low[l],next[l],next[k],shades[Math.floor(rnd()*shades.length)]);
            if(k%3===0)beam(low[k],next[k],.004*s,iron,4);
          }
          if(!j||j===2)join(next,section(.755-.165*(j+1),-.369+.311*(j+1)),0x68615e);
          low=next;
        }
        const upper=section(.252,.57);
        join(low,upper,0xb09980);
        join(upper,section(.174,.676),0x5b4a41);
        cap(section(.174,.676),iron);
        spindle(p(0,0,.675),p(0,0,.711),.093*s,.108*s,brass,12);
        for(let i=0;i<5;i++) {
          const t=tau*i/5+.213;
          const panel=(a,b,h,d,col)=>{
            const r=Z=>.749-.165*(Z+.377)/.311+d;
            quad(polar(t-a,r(h),h),polar(t+a,r(h),h),
                polar(t+b,r(h+.168),h+.168),polar(t-b,r(h+.168),h+.168),col);
          };
          panel(.157,.147,.018,.012,iron);panel(.127,.112,.024,.018,0x24222a);
          panel(.084,.09,-.304,.012,i%2?brass:iron);
          spindle(polar(t,.431,-.522),polar(t,.431,-.554),.054*s,.061*s,iron,9);
          if(suspended&&i%2===0) {
            const A=polar(t,.298,.456);
            beam(A,[A[0],A[1],roof],.0047,iron,4);
          }
        }
      });
    }
    function suspendedModel(x,y,z,h,slender) {
      const r=h*(slender?.048:.057);
      beam([x,y,z+h],[x,y,roof],.0037,iron,4);
      metal(()=>{
        const profile=slender?[[0,.88],[.106,.88],[.112,1],[.44,1],[.586,.746],
            [.767,.718],[.872,.477],[.922,.296],[.94,.108],[1,.069]]:
          [[0,.99],[.074,.95],[.419,.947],[.489,.937],[.706,.857],[.872,.816],[.904,.749],[1,.345]];
        let last;
        for(const [Z,R] of profile) {
          const layer=ring(16,t=>[x+r*R*cos(t),y+r*R*sin(t),z+h*Z]);
          if(last)join(last,layer,Z>.94?ink:ivory);
          else cap(layer,iron);
          last=layer;
        }
        cap(last,steel);
        for(const [f,w,S] of [[.014,.039,1.023],[.341,.054,1],[.438,.018,.99],[.697,.058,.908]]) {
          const radius=(slender&&f>.5?.764:S)*r;
          round(x,y,z+h*f,radius,h*w,ink,14);
          for(let j=0;j<6;j++) {
            const theta=tau*j/6;
            if(f===.438)continue;
            const [u,v]=axis(x,y,radius*.965,0,theta,0);
            box(u,v,.091*r,.3*r,z+h*(f===.014?f:f-.047),h*(f===.014?.141:.055),ink,theta);
          }
        }
        for(const k of sides)for(const j of sides) {
          const [X,Y]=[x+r*.44*k,y+r*.434*j];
          spindle([X,Y,z],[X,Y,z-h*.024],r*.125,r*.25,iron,7);
        }
      });
    }
    function gallery() {
      const c=museum,{x,y,r,facing:a}=c;
      wood(()=>{
        band(c,r-.37,r,3.882,deck-.386,maple);
        round(x,y,3.856,r-.233,.166,honey,50);
      });
      title(c,a,r+.028,4.141,'SPACE ARTIFACT MUSEUM',3.165,.20);
      band(c,r-.273,r-.061,.009,3.946,0x38302c,a+1.406,a+4.818);
      round(x,y,.002,r-.21,.056,0x504136,43);
      const [X,Y]=turn(c,a,1.423);
      wood(()=>round(X,Y,.056,1.211,.347,oak,28));
      round(X,Y,.402,.875,.371,iron,18);
      orbitalStudy(X,Y,1.594,1.486,0,false);
      for(const k of sides) {
        const [U,V]=turn(c,a+k*1.309,2.538);
        round(U,V,.051,.754,.187,steel,16);
        round(U,V,2.516,.772,.085,brass,16);
        glow(()=>round(U,V,2.502,.631,.032,paper,14));
        const cabinet={x:U,y:V};
        window(cabinet,.742,.23,2.52,0,tau,16);
        for(let j=0;j<4;j++)round(...turn(cabinet,tau*j/4,.742),.218,.014,2.331,brass,5);
        orbitalStudy(U,V,1.079,.773,k*.19,false);
        const t=a+k*2.32;
        const [u,v]=turn(c,t,r-.732);
        photo(u,v,1.864,1.071,1.987,t+PI/2,13,
          [[933,806],[971,806],[971,898],[933,898]],iron,.062);
        for(let j=0;j<4;j++) {
          const t=a+k*(.631+j*.289);
          const [u,v]=turn(c,t,r-.072);
          round(u,v,.021,.033,3.892,brass,6);
        }
        window(c,r-.076,.123,3.862,a+k*1.044-.456,a+k*1.044+.456,11);
      }
      suspendedModel(-2.559,-11.322,3.925,2.326,false);
      suspendedModel(1.061,-14.535,5.371,1.755,true);
      orbitalStudy(-.725,-11.379,4.91,.97,.396,true);
    }

    function rover(x,y,a,s,placard) {
      const base=.201,r=(placard?1.164:1.291)*s;
      shadow(x,y,1.43*r,1.47*r,.771);
      // The wheel contacts are on top of the display, above the room's
      // ground shadow field. Continue the grain over the shaded portions.
      function shade(X,Y,z,w,d,strength,n) {
        const row=scale=>ring(n,t=>axis(X,Y,w*scale*cos(t),d*scale*sin(t),a,z+.0011));
        const tint=b=>[16,8,0].reduce((v,j)=>v|(Math.round((oak>>j&255)*(1-b*strength))<<j),0);
        let last=row(.37);
        cap(last,tint(1));
        for(let j=1;j<=5;j++) {
          const next=row(mix(.37,1,j/5));
          join(last,next,tint(((5.5-j)/5)**1.14));
          last=next;
        }
      }
      wood(()=>{
        round(x,y,.002,r,.186,maple,46);
        round(x,y,.189,r-.01,.012,oak,45);
        shade(x,y,base,.946*s,.677*s,.194,16);
      });
      metal(()=>round(x,y,.007,r+.002,.012,brass,44));
      const p=(u,v,h)=>axis(x,y,u*s,v*s,a,base+h*s);
      const block=(u,v,z,w,d,h,col)=>box(...p(u,v,0).slice(0,2),w*s,d*s,base+z*s,h*s,col,a);
      const rod=(A,B,r,c)=>beam(p(...A),p(...B),r*s,c,6);
      function wheel(u,v,k) {
        const shell=(t,depth,r)=>p(u+r*cos(t),v+k*depth,.194+r*sin(t));
        wood(()=>shade(...p(u,v,.002),.151*s,.156*s,.343,8));
        const row=(d,r)=>ring(16,t=>shell(t,d,r));
        const inside=row(-.105,.187),outside=row(.105,.187),hub=row(.118,.117);
        cap(inside,ink);join(inside,outside,soot);join(outside,hub,iron);cap(hub,0x292224);
        for(let i=0;i<16;i++) {
          const t=tau*i/16;
          quad(shell(t,-.106,.194),shell(t+.113,-.106,.194),
               shell(t+.182,.107,.194),shell(t+.069,.107,.194),i%2?0x776b61:0x63584e);
          if(i%2===0)quad(shell(t,.12,.035),shell(t+.146,.12,.035),
                           shell(t+.066,.12,.161),shell(t-.101,.12,.161),steel);
        }
        spindle(p(u,v+k*.11,.194),p(u,v+k*.144,.194),.056*s,.043*s,0x976941,10);
      }
      metal(()=>{
        block(-.019,0,.377,1.052,.693,.25,0x8b6e53);
        block(-.047,0,.323,.797,.563,.086,iron);
        block(0,0,.603,1.13,.756,.043,ivory);
        for(const k of sides) {
          for(const u of [-.726,0,.716])wheel(u,k*.512,k);
          for(const [u,v] of [[-.726,-.518],[0,-.321],[.716,.139]]) {
            rod([u,.497*k,.194],[v,.463*k,.493],.033,iron);
            rod([v,.463*k,.493],[v,.262*k,.49],.039,steel);
            block(u,.408*k,.112,.094,.059,.156,0x7c573a);
          }
          rod([-.531,.449*k,.487],[.185,.435*k,.564],.03,steel);
          rod([.185,.435*k,.564],[.405,.355*k,.347],.026,iron);
          for(let j=0;j<3;j++) {
            const u=-.376+j*.357;
            block(u,.352*k,.404,.341,.037,.22,j===1?paper:0xd0c9ba);
            block(u-.11,.375*k,.435,.048,.016,.053,iron);
            block(u+.12,.376*k,.564,.035,.013,.033,steel);
          }
          for(let j=0;j<4;j++) {
            rod([-.477,.211*k,.34+j*.052],[-.677,.24*k,.363+j*.052],.011,brass);
            block(-.682,.136*k,.35+j*.052,.08,.214,.024,iron);
          }
        }
        block(.551,0,.359,.062,.54,.304,ivory);
        for(let j=0;j<3;j++)block(.587,-.223+.057*j,.525,.015,.034,.112,ink);
        block(.529,.243,.438,.173,.194,.091,steel);
        rod([.553,.281,.433],[.778,.279,.317],.039,iron);
        rod([.775,.281,.319],[.797,-.136,.351],.036,steel);
        rod([.797,-.136,.351],[.683,-.344,.45],.034,soot);
        spindle(p(.63,-.319,.426),p(.676,-.365,.461),.073*s,.056*s,brass,8);
        block(.573,-.295,.423,.134,.106,.177,steel);
        block(.289,.17,.648,.133,.105,.221,steel);
        rod([.289,.17,.827],[.289,.17,1.156],.03,ivory);
        rod([.334,.173,.82],[.334,.173,1.14],.012,iron);
        block(.314,.17,1.131,.166,.31,.144,ivory);
        block(.319,.17,1.272,.18,.321,.022,steel);
        for(const k of sides) {
          spindle(p(.399,.17+.081*k,1.211),p(.438,.17+.081*k,1.211),.05*s,.054*s,ink,10);
          glass(()=>spindle(p(.438,.17+.081*k,1.211),p(.448,.17+.081*k,1.211),.036*s,.037*s,0x273140,10));
        }
        block(-.381,.168,.644,.148,.191,.077,iron);
        rod([-.412,.17,.707],[-.473,.174,.988],.008,iron);
        block(-.027,-.228,.652,.161,.174,.067,steel);
        block(-.043,-.224,.719,.107,.121,.044,0x86704e);
        for(let i=0;i<6;i++) {
          const u=-.478+i*.07;
          rod([u,-.294,.649],[u,-.294,.759],.013,iron);
          rod([u,-.294,.759],[u,-.212,.76],.014,brass);
        }
      });
      if(placard) {
        const X=x+.482,Y=y+.831;
        box(X,Y,.139,.091,base,.381,maple);
        const plate=[[X-.121,Y-.051,.763],[X+.121,Y-.051,.763],[X+.121,Y+.067,.494],[X-.121,Y+.067,.494]];
        quad(...plate,soot);
        art(13,plate.map(([u,v,z])=>[u,v+.003,z]),[[2184,1108],[2233,1108],[2261,1170],[2211,1170]]);
      }
    }
    function rovers() {
      rover(-5.27,-7.983,72*deg,1.054,false);
      rover(4.088,-7.625,177*deg,.957,true);
    }

    function lounge() {
      const sand=0xdecbbc,cream=0xefded0;
      const rugX=-.515,rugY=-7.376;
      box(rugX,rugY,4.434,3.758,.002,.014,0xc5a892,.066);
      shadow(-.497,-8.329,1.533,.793,.893,.045);
      shadow(-1.143,-7.359,.721,.663,.872,.118);
      shadow(.737,-6.879,1.052,.871,.821,.221);
      shadow(-.362,-6.99,.649,.514,.89,.078);
      for(let i=0;i<203;i++) {
        const [x,y]=axis(rugX,rugY,(i-101)*.02164,0,.066,.018);
        box(x,y,.008,3.713,.017,0,i%3?0xccaf99:0xd1b6a0,.066);
      }
      for(let i=0;i<142;i++) {
        const [x,y]=axis(rugX,rugY,0,(i-70.5)*.026,.066,.018);
        box(x,y,4.389,.01,.018,0,i%3?0xbea28b:0xc1a289,.066);
      }
      for(const k of sides) {
        const [x,y]=axis(rugX,rugY,k*2.196,0,.066,.019);
        box(x,y,.02,3.744,.018,.006,0xae917c,.066);
      }
      // The low, rounded sectional wraps three sides of the reading group.
      soft(-.511,-8.391,.225,1.043,.418,.207,sand,.024,.475,26,8);
      soft(-.56,-8.623,.518,1.041,.242,.304,cream,.024,.516,28,8);
      soft(-1.396,-8.218,.466,.168,.377,.19,sand,-.176,.599,16,6);
      soft(-1.133,-7.357,.236,.472,.427,.218,sand,.127,.593,18,8);
      soft(.685,-6.951,.233,.538,.371,.213,sand,2.33,.543,21,8);
      soft(1.016,-6.77,.366,.401,.412,.35,cream,.26,.635,22,8);
      soft(.439,-6.577,.214,.218,.306,.197,sand,.227,.667,16,7);
      // Day pack and a woven shoulder loop beside the near seat.
      soft(.998,-7.484,.269,.189,.139,.251,0x433027,-.37,.637,12,6);
      soft(.948,-7.37,.208,.166,.045,.124,0x654837,-.37,.52,11,5);
      for(const k of sides)beam([.998+k*.102,-7.462,.463],[.988,-7.443,.582],.014,0x513b31);
      const x=-.32,y=-6.99;
      wood(()=>{
        round(x,y,.024,.294,.327,0xd7b997,26);
        round(x,y,.348,.339,.043,0xebd5b7,28);
        round(x-.267,y-.031,.025,.122,.354,oak,13);
      });
      round(x-.117,y,.391,.066,.122,0xaf7750,14);
      round(x-.117,y,.513,.061,.001,soot,14);
      for(let i=0;i<=6;i++) {
        const f=t=>[x-.173-.039*cos(t),y,.459+.034*sin(t)];
        beam(f((i/7-.5)*PI),f(((i+1)/7-.5)*PI),.006,0xaf7750,5);
      }
      box(x+.091,y,.204,.161,.393,.018,blue,.208,paper);
      box(x+.091,y,.205,.162,.412,.003,0x35456b,.208);
      glass(()=>round(x+.104,y-.016,.415,.059,.081,0x758298,11));
    }

    function lowLibrary(x,y,a) {
      shadow(x,y,1.443,.46,.862,a);
      const P=(u,v,h)=>axis(x,y,u,v,a,h);
      const unit=(u,v,w,d,z,h,col)=>box(...P(u,v,0).slice(0,2),w,d,z,h,col,a);
      wood(()=>{
        for(let i=0;i<4;i++)unit((i-1.5)*.663,0,.035,.419,.031,.943,oak);
        unit(0,-.203,2.019,.022,.045,.932,honey);
        for(const z of [.059,.354,.645,.947])unit(0,0,2.025,.425,z,.035,oak);
      });
      for(let j=0;j<3;j++)for(let k=-1;k<=1;k++) {
        const base=[.094,.389,.68][j];
        if((k+j)%3===0) {
          for(let i=0;i<4;i++)unit(k*.663+.073,0,.3,.161,base+i*.041,.038,bookColors[i+j]);
          continue;
        }
        for(let i=0;i<7;i++) {
          const center=k*.663-.258+i*.057,h=.141+rnd()*.111;
          unit(center,.051,.052,.194,base,h,bookColors[(i+j)%7]);
          if(i%2===0)quad(P(center-.022,.15,base+h*.63),P(center+.022,.15,base+h*.63),
            P(center+.022,.15,base+h*.735),P(center-.022,.15,base+h*.735),ivory);
        }
      }
      const [X,Y]=P(.304,0,0);
      round(X,Y,.982,.109,.017,brass,9);
      round(X,Y,.998,.018,.135,brass,7);
      glow(()=>ball(X,Y,1.174,.103,.103,.087,paper,9,5));
    }

    function treePot(x,y,s=1) {
      shadow(x,y,.631*s,.582*s,.759);
      spindle([x,y,.015],[x,y,.49*s],.303*s,.386*s,0xd6cabb,13);
      round(x,y,.489*s,.362*s,.018,soot,13);
      for(let i=0;i<5;i++) {
        const t=i*2.33,r=.216*s;
        shrub(x+cos(t)*r,y+sin(t)*r,.487*s,.496*s,.234*s,1);
      }
      const origin=[x,y,.507*s],fork=[x+.051,y-.076,1.608*s];
      beam(origin,fork,.045*s,0x684728,7);
      for(let j=0;j<8;j++) {
        const t=j*2.347;
        const tip=[x+cos(t)*.406*s,y+sin(t)*.438*s,(2.196+rnd()*.556)*s];
        beam(fork,tip,.022*s,0x63442c,5);
        shrub(tip[0],tip[1],tip[2]-.311*s,(.94+.472*rnd())*s,(.869+.473*rnd())*s,3);
      }
    }

    function loungeChair(x,y,a) {
      shadow(x,y,.559,.55,.597,a);
      for(const k of sides)for(const j of sides) {
        shadow(...axis(x,y,k*.269,j*.232,a,0).slice(0,2),.115,.117,.74);
        beam(axis(x,y,k*.269,j*.232,a,.021),axis(x,y,k*.20,j*.19,a,.361),.026,maple,5);
      }
      soft(x,y,.382,.357,.322,.104,silk,a,.618,11,5);
      const [X,Y]=axis(x,y,0,-.232,a,.585);
      soft(X,Y,.615,.336,.116,.243,0xe7d8c9,a,.619,12,5);
    }
    function readingNook(x,y,a,carpet=true) {
      const P=(u,v,h)=>axis(x,y,u,v,a,h);
      if(carpet)box(x,y,3.757,2.229,.002,.012,0xc8ae95,a);
      for(const k of sides)loungeChair(...P(k*1.028,.113,0).slice(0,2),a+k*1.372);
      loungeChair(...P(.1,-.698,0).slice(0,2),a+.202);
      shadow(x,y,.511,.512,.788);
      wood(()=>{
        round(x,y,.014,.212,.337,0xbe9568,13);
        round(x,y,.352,.378,.036,oak,17);
      });
      box(x+.117,y,.158,.223,.389,.022,midnight,.433,paper);
      round(x-.116,y+.065,.389,.049,.094,soot,9);
    }

    function circulation() {
      const x=-1.846,y=-19.978,r=3.042;
      wood(()=>{
        round(x,y,3.167,r,.315,oak,48);
        round(x,y,3.089,r-.089,.081,0xe1c59d,46);
        for(let i=0;i<3;i++) {
          const t=i*tau/3+.214;
          round(x+(r-.164)*cos(t),y+(r-.164)*sin(t),0,.067,3.166,maple,10);
        }
      });
      metal(()=>beam([x,y,2.106],[x,y,3.121],.013,brass,6));
      glow(()=>{
        ball(x,y,2.083,.547,.547,.138,0xffebc6,16,5);
        round(x,y,3.064,r-.364,.022,0xffecd2,42);
      });
      lowLibrary(-2.876,-17.49,-.064);
      lowLibrary(5.216,-13.747,.277);
      lowLibrary(-7.114,-9.673,-.175);
      treePot(-5.907,-10.244,1.057);
      treePot(5.582,-11.437,.864);
      treePot(1.054,-21.843,.891);
      readingNook(-4.633,-11.536,-.209);
      readingNook(3.521,-11.627,.173);
      readingNook(-.164,-14.692,-.304,false);
      for(let j=0;j<3;j++) {
        const x=-3.037+(j-1)*.633;
        soft(x,-14.086,.229,.417,.372,.224,silk,j*.151,.647,12,5);
      }
      // Paired reading areas and concourse doors continue behind the entry
      // camera, keeping the entire space visitable after turning around.
      for(const k of sides) {
        treePot(k*3.341,4.709,.846);
        lowLibrary(k*4.612,4.176,PI);
        readingNook(k*5.552,2.14,PI-.271*k);
        treePot(k*10.719,-2.764,1.061);
        readingNook(k*12.238,.286,PI-.497*k);
        const side=k*16.663;
        wood(()=>{
          box(side,.261,.271,3.076,0,3.379,honey);
          box(side-k*.139,.258,.027,2.6,.037,2.811,maple);
        });
        metal(()=>{
          for(const j of sides)box(side-k*.177,.261+.14*j,.046,.031,.711,1.16,steel);
          box(side-k*.157,.261,.018,.024,.021,2.826,soot);
        });
        for(let j=0;j<4;j++) {
          const y=3.576-j*2.797,x=8.104*k;
          round(x,y,roof-.057,.17,.062,steel,10);
          glow(()=>round(x,y,roof-.063,.142,.009,paper,10));
        }
      }
    }

    matte(()=>{
      hall();
      clubInterior();
      salonInterior();
      cafeteria();
      gallery();
      rovers();
      lounge();
      circulation();
    });
  }
};
export const rooms = [residence,commons];
