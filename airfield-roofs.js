// Industrial roofs around Ellington. Local u and v follow each roof on
// plate 6, in drawing pixels. Heights are estimates from the apron view.
export function roofProfile(api, frame, w, d, z, paint, shape) {
  const {tri,quad,disk,arc,withFinish}=api;
  const unit=.58, A=w/2,B=d/2;
  const white=0xeee5d5, flashing=0xc4bdb1, grey=0x979591, shadow=0x666263;
  const p=(u,v,h)=>frame.p(u*unit,v*unit,z+h);
  const box=(u,v,a,b,h,t,c,top=c)=>frame.box(u*unit,v*unit,a*unit,b*unit,z+h,t,c,top);
  const pad=(u,v,a,b,h,c)=>box(u,v,a,b,h,0,c);
  const rim=(x,y,width,depth,h,t,col=white)=>{
    for (const k of [-1,1]) {
      box(x,y+k*(depth-.58)/2,width,.58,h,t,col);
      box(x+k*(width-.58)/2,y,.58,depth-1.16,h,t,col);
    }
  };
  // The two sides of each gable meet at a raised seam. Separate eaves,
  // gable infill and cap keep the shed legible below the horizon.
  function gable(x,y,width,depth,base,rise,color,vents=0) {
    const a=width/2,b=depth/2;
    const q=(i,j)=>p(x+i,y+j,base+rise*(1-Math.abs(j)/(b+.49)));
    for(const k of [-1,1]) {
      const end=k*a,edge=k*(b+.49);
      tri(q(end,-b),q(end,b),q(end,0),color);
      quad(q(-a-.41,0),q(a+.41,0),q(a+.41,edge),q(-a-.41,edge),color);
      box(x,y+edge,width+.88,.23,base-.21,.24,flashing,white);
      for(let j=0;j<vents;j++){
        const u=width*((j+.5)/vents-.5);
        box(x+u,y+k*b*.51,1.13,1.36,base+rise*.35,.58,grey,white);
      }
    }
    box(x,y,width+.89,.42,base+rise-.047,.102,white);
  }
  function hip(){
    const e=Math.max(0,A-B),h=1.09;
    for(const k of [-1,1]){
      quad(p(-A,k*B,0),p(A,k*B,0),p(e,0,h),p(-e,0,h),paint);
      tri(p(k*A,-B,0),p(k*A,B,0),p(k*e,0,h),paint);
      for(const side of [-1,1]){
        const i=k*A,j=side*B;
        quad(p(i,j,.043),p(i-k*.39,j,.043),p(k*e-k*.39,0,h+.043),p(k*e,0,h+.043),flashing);
      }
    }
    box(0,0,w+.65,d+.65,-.16,.16,flashing,white);
    
  }
  // Sections of plant enclosure with a solid curb, a recessed centre,
  // visible louvres and a narrow cap rail.
  function housing(x,y,width,depth,base=.28,rise=.89){
    box(x,y,width,depth,base,rise,grey,shadow);
    const n=Math.max(1,Math.round(width/5.3));
    for(let i=0;i<n;i++){
      const u=x+width*((i+.5)/n-.5);
      box(u,y,width/n-.58,depth-.67,base+rise,.079,0xa59989,0x918b81);
      pad(u,y,width/n-.97,depth*.26,base+rise+.102,0x646361);
    }
    rim(x,y,width,depth,base+rise,.27);
  }
  function duct(u,v,width,depth,base=.28) {
    box(u,v,width,depth,base,.55,0x837e7b,flashing);
    pad(u,v,width*.68,depth*.63,base+.565,0x625e60);
  }
  function drum(x,y,r,base,rise){
    const [u,v]=frame.xy(x*unit,y*unit);
    disk(u,v,r*unit,r*unit,z+base,rise,grey,0,0xb2a294,24);
    arc(u,v,r*unit-.117,.22,z+base+rise,.15,white);
  }
  withFinish(9,()=>{
    if(shape==='gable'||shape==='ridge'||shape==='annex'){
      gable(0,0,w,d,0,shape==='annex'?.47:1.12,paint,shape==='ridge'?6:0);
      return;
    }
    if(shape==='court'){
      // Around the five-building court, the hips terminate against a
      // rectangular plant well. The two end blocks have square wells.
      hip();
      const l=w>50?w*.53:14,b=14.2;
      box(0,0,l,b,.54,1.17,grey,0x766458);
      rim(0,0,l,b,1.71,.37);
      const n=w>50?3:2;
      for(let j=0;j<n;j++){
        const x=(l-1.9)*((j+.5)/n-.5),r=(l-1.9)/n;
        box(x,0,r-.45,b-2.14,1.71,.18,shadow,0x907e76);
        for(const side of [-1,1])duct(x,side*3.1,r-1.54,4.1,1.89);
        box(x,0,r,1.1,1.89,.44,white);
      }
      return;
    }
    // The flat roofs share the same coping detail, with equipment and
    // upper volumes traced separately for each building.
    box(0,0,w+.48,d+.48,0,.28,flashing,paint);
    rim(0,0,w+.48,d+.48,.28,.28,white);
    switch(shape){
      case 'steps':
        box(-25,-22,48,40,.28,.87,0xbdb5a9,0xe3dbcd);
        rim(-25,-22,48,40,1.15,.22,flashing);
        box(28,-1,54,.49,.28,.19,grey,white);
        for(const i of [-34,-9,9,34,49]){
          const h=i<0?1.15:.28;
          duct(i,-31,3.35,4.01,h);duct(i,-11,3.4,3.95,h);
          duct(i,31,4.5,3.81);
        }
        housing(-35,29,17,4.7);housing(9,29,12,4.7);
        break;
      case 'solar':
        // The short right-hand roof is separated by a raised cross seam.
        box(37,0,38,d-2,.28,.42,flashing,0xdad2bf);
        box(17.9,0,.75,d,.29,.62,grey,white);
        for(const [u,l,n,h] of [[-16,56,12,.28],[36,29,6,.70]]){
          housing(u,-21,l*.68,6.8,h);
          box(u,8,l,21,h,.21,grey,shadow);
          for(const side of [-1,1])for(let j=0;j<n;j++){
            const dx=u+l*((j+.5)/n-.5);
            box(dx,8+side*5.12,l/n-.27,9.92,h+.21,.16,0x91989d,0x526079);
            pad(dx,8+side*5.12,l/n-.33,.15,h+.381,0xb7b9c5);
          }
        }
        for(const u of [-21,-9,6,34])duct(u,29,3.4,3.7,u>18?.7:.28);
        break;
      case 'waterfront':
        housing(-16,0,19,6);
        box(19,-1,14.6,21,.28,1.1,shadow,0xb59c89);
        rim(19,-1,14.6,21,1.38,.29,white);
        box(19,-3,9.8,9.5,1.38,.58,grey,0xd1aa63);
        duct(19,5.9,7.2,3.9,1.38);
        break;
      case 'porch':
        for (const x of [-11,0,11])duct(x,1.4,4,3);
        break;
      case 'entrance':
        for(let j=0;j<2;j++)for(let i=0;i<3;i++)duct(-22+i*22,-7+j*17,3.1,3.6);
        housing(30,-13,8,12);
        break;
      case 'west':
        pad(0,-d*.25,w-1.12,d*.49,.292,0x8e8f99);
        box(0,0,w-.6,.72,.28,.21,white);
        housing(2,-10,48,15,.28,.54);
        box(2,-9.7,4.3,15.4,.82,.33,white);
        for(const x of [-32,29])duct(x,-17,4,6);
        for(const x of [-35,-22,-9,6,21,34])duct(x,8,2.45,2.48);
        for(const x of [-31,-1,31])duct(x,20,2.32,2.64);
        break;
      case 'north':
        box(-24,13,44,27,.28,.79,grey,0xd1beb1);
        rim(-24,13,44,27,1.07,.26);
        box(-14,13,.63,27,1.07,.25,flashing);
        housing(-21,-23,29,7.6);
        for(const x of [16,35])for(let i=0;i<3;i++)duct(x,-23+13*i,3.47,4.3);
        break;
      case 'workshop':
        box(-3,5,27,31,.28,.77,grey,0xd3c7b4);
        rim(-3,5,27,31,1.05,.26,flashing);
        housing(-9,11,8,9,1.05);
        for(const x of [-25,23])for(const y of [-18,0,18])duct(x,y,4,4);
        break;
      case 'plant':
        // The two upper drums sit on different roof levels.
        box(0,-d*.22,w-1,d*.53,.28,1.09,flashing,0xb99d8c);
        box(0,d*.048,w-1,1.3,.28,1.32,white);
        drum(32,-17,10,.28,2.42);
        drum(-35,23,8.3,.28,1.51);
        housing(3,11,16,6);
        housing(39,24,9,12);
        for(const [v,l,h] of [[-32,59,1.37],[-16,52,1.37],[29,45,.28]]){
          const u=v>0?0:-9;
          box(u,v,l,6.9,h,.25,grey,0x636472);
          for(let i=0;i<12;i++)pad(u+l*((i+.5)/12-.5),v,l/12-.27,6.45,h+.266,0x4d5367);
        }
        break;
      case 'drum':
        drum(0,4,11.7,.28,1.94);
        break;
      case 'paired':
        for(const side of [-1,1])housing(side*w*.19,0,w*.2,d*.25);
        break;
      case 'bars':
        for(const k of [-1,1]){
          const v=k*d*.26;
          box(0,v,w*.64,4.3,.28,.28,grey,0x45455a);
          for(let i=-3;i<=3;i++)pad(i*w*.09,v,w*.08,3.92,.584,0x777384);
        }
        housing(0,0,w*.54,6.2);
        break;
      case 'offset':
        housing(-w*.094,0,w*.57,7.1);
        for(const k of [-1,1])box(-w*.086,d*k*.19,w*.6,3,.28,.36,grey,0x77707a);
        break;
      case 'elbow':
        housing(8,2,w*.46,6.1);
        housing(-w*.19,-9,w*.43,5.3);
        housing(w*.32,-9,w*.14,5.3);
        duct(-w*.29,6.4,w*.16,d*.29);
        box(1,-3,1.5,8,.28,.61,white);
        break;
      case 'well':
      case 'courtWing': {
        const a=w*.47,b=d*.43;
        box(3,0,a,b,.28,.14,shadow,0x675663);
        rim(3,0,a,b,.42,.93);
        housing(3,-.5*b-4.5,a*.8,5);
        for(const k of [-1,1])duct(3+k*(.5*a+4),0,5.72,b*.75);
        if(shape==='courtWing'){
          housing(0,2,w*.64,4.55,.42);
          for(const j of [-1,1])box(j*w*.31,0,1.6,d*.5,.28,.86,white);
          housing(0,d*.37,w*.48,3.5);
        }
        break;
      }
      case 'long':
        box(4,0,w*.64,.42,.28,.25,shadow);
        for(const x of [-w*.15,w*.18])box(x,0,.5,4.7,.28,.25,grey);
        break;
    }
  });
}
