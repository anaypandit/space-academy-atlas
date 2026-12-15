// The three ASU studies share local metric coordinates with the Mesa model.
// Each room is built on demand. Only active displays reuse the source artwork.
const pi = Math.PI, tau = 2*pi, {sin,cos} = Math;

export const rooms = [
 {
  site:'mesa', photo:5, title:'Mission Operations Center',
  eye:[367, 184.7, 3.065], target:[367, 171.41, 3.325], fov:72, shift:0, fill:1,
  floor:1.19, ceiling:4.65, bounds:[360.36,172.09,373.64,186.59],
  build(api) {
   const {tri,quad,slab,disk,connect,azBeam,withFinish,screenPanel,signage}=api;
   // Mission Operations Center. Interior study, with the view aligned to the
   // luminous ceiling oval and staggered console rows in the Mesa rendering.
   const x0=367,y0=184.7,z0=1.19;
   const p=(u,d,h)=>[x0+u,y0-d,z0+h];
   const box=(x,d,w,l,z,h,c,m=9)=>withFinish(m,()=>slab(x0+x,y0-d,w,l,z0+z,h,c));
   const rod=(a,b,r,c,n=5,m=9)=>withFinish(m,()=>azBeam(p(...a),p(...b),r,c,n));
   const panel=(points,c,m=9)=>withFinish(m,()=>quad(...points.map(v=>p(...v)),c));
   const sign=(s,x,d,z,w,h,a=0,color=0xe2f1fa)=>signage(s,...p(x,d,z),w,h,a,color);
   const soot=0x151624,grape=0x484251, shell=0xc9c1c2,linen=0xe6d9cf,wood=0xbcb1ac,glow=0xffe4c1;
   // Overhead diffuser and concentric, recessed cove lights.
   box(0,6,25,31,-.065,.065,0x968e96);
   box(0,6.2,25,31,3.57,.12,0x786975);
   panel([[-9,-5.04,3.563],[9,-5.04,3.563],[9,16.75,3.563],[-9,16.75,3.563]],0x756675);
   box(0,-5.001,22,.17,0,3.63,0x49414d);
   box(0,16.69,23,.14,0,3.57,0xbda8a0);
   const ovalPoint=(t,r,z,k=1)=>[r*k*cos(t),7.68+r*sin(t),z];
   function ring(r,R,h,H,c,m=9,k=1,n=88){
    for(let i=0;i<n;i++){
     const a=i*tau/n,b=(i+1)*tau/n;
     panel([ovalPoint(a,r,h,k),ovalPoint(b,r,h,k),ovalPoint(b,R,H,k),ovalPoint(a,R,H,k)],c,m)
    }
   }
   withFinish(18,()=>disk(x0,y0-7.68,4.246,4.246,z0+3.562,0,0xd2d8e4,0,0xd2d8e4,88));
   ring(3.144,3.684,3.56,3.56,0xcdd5e2,18);
   ring(3.684,4.186,3.56,3.56,0xc7ccdb,18);
   ring(.012,4.183,3.551,3.551,0xb5bfd9,17);
   ring(4.19,4.19,3.48,3.568,0x3a3440);
   ring(4.19,4.241,3.48,3.48,0x393342);
   ring(4.241,5.195,3.48,3.48,0x736375);
   ring(4.276,4.308,3.467,3.467,glow,18);
   ring(5.195,5.233,3.48,3.462,0xffd9ab,18);
   ring(5.233,5.253,3.462,3.462,0xffead6,18);
   ring(5.253,5.46,3.465,3.52,0x775f63);
   ring(5.46,6.61,3.52,3.526,0x886e71);
   ring(6.61,6.664,3.526,3.526,0xffebd1,18);
   ring(6.664,7.36,3.526,3.55,0xa58b86);
   // Satin light baffles above the gallery recesses and the carpeted control well.
   ring(.01,6.68,.011,.011,0x4e4856,9,.62);
   ring(6.66,6.74,.012,.012,0x665961,9,.62);
   ring(7.51,7.59,.013,.013,glow,18,.70);
   for(let side of [-1,1]){
    box(side*8.41,6.16,.19,18.9,.014,3.55,shell);
    box(side*8.26,6.16,.16,18.9,.022,.11,0x3e3843);
    box(side*6.77,16.21,4.5,.41,.022,3.52,0xd7bba9,19);
    box(side*6.13,15.88,.03,.04,.031,3.51,0x6d554b,9);
    box(side*6.13,15.81,3.31,.46,3.36,.13,glow,18);
    for(let i=0;i<7;i++)box(side*6.69,11.29+i*.55,.018,.17,.027,.013,glow,18);
    for(let j=0;j<3;j++)box(side*(5.19+j*.96),15.93,.025,.082,.018,3.45,0x5e4c4a);
    const profile=[[4.72,0],[4.74,.16],[5.13,1.92],[5.22,2.14],[5.35,2.26],[5.56,2.33],[5.82,2.35],[6.01,2.34],[6.21,2.28],[6.37,2.08],[6.44,1.81],[6.98,0]];
    for(let i=1;i<profile.length;i++){
     const [u,h]=profile[i-1],[U,H]=profile[i],a=side*u,b=side*U;
     panel([[a,13.83,h],[b,13.83,H],[b,13.83,3.56],[a,13.83,3.56]],shell);
     panel([[a,13.83,h],[b,13.83,H],[b,14.83,H],[a,14.83,h]],0xb49d98);
     rod([a,14.27,h],[b,14.27,H],.032,glow,5,18);
     rod([a,14.75,h],[b,14.75,H],.023,glow,5,18)
    }
    box(side*7.73,14,1.5,.29,.02,3.55,shell);
    box(side*5.49,14.71,2.6,.075,3.14,.083,glow,18);
    box(side*8.254,10.07,.092,8.31,.08,3.44,0xddd2cb);
    
   }
   box(0,14.12,9.48,.72,.04,3.52,shell);
   box(0,13.73,8.76,.11,.027,.106,0x493a37);
   for(let t=-6;t<=6;t++)box(t*.69,13.724,.02,.03,.097,1.31,0x7b6770);
   // A faceted rear video wall. Its sloping jambs mirror the portal geometry.
   for(let side of [-1,1]){
    const edge=[[4.33,1.17],[4.54,1.19],[4.671,1.34],[5.14,3.06],[5.15,3.27],[5.08,3.43],[4.94,3.49]];
    for(let j=1;j<edge.length;j++){
     const [u,v]=edge[j-1],[U,V]=edge[j];
     panel([[0,13.54,v],[side*u,13.54,v],[side*U,13.54,V],[0,13.54,V]],0x261f2b);
     panel([[side*u,13.54,v],[side*u,13.81,v],[side*U,13.81,V],[side*U,13.54,V]],0x664952)
    }
   }
   // Map instruments and lunar feeds from the submitted artwork, independent
   // of viewpoint. Each screen has its own recessed frame and backing panel.
   const feeds={
    telemetry:[[380,376],[587,386],[587,500],[380,504]],
    tracking:[[592,388],[810,388],[810,501],[592,501]],
    sampling:[[814,388],[1014,379],[1014,481],[814,491]],
    horizon:[[1054,715],[1269,726],[1269,828],[1054,809]],
    terrain:[[165,721],[354,711],[354,801],[165,805]],
    orbit:[[509,703],[651,703],[651,802],[509,803]],
    science:[[748,703],[898,704],[898,802],[748,800]],
    status:[[1243,357],[1308,352],[1308,454],[1243,454]],
    surface:[[0,359],[154,376],[154,453],[0,454]],
    lander:[[816,389],[915,386],[915,441],[816,445]]
   };
   function display(x,d,z,w,h,a,feedsOn,big=false){
    const ca=cos(a),sa=sin(a),frame=big?.052:.018;
    const point=(s,t,r=.005)=>{
     const u=(s-.5)*w;
     return p(x+ca*u-sa*r,d-sa*u-ca*r,z+t*h)
    };
    withFinish(9,()=>slab(x0+x+sa*(frame+.008),y0-d-ca*(frame+.008),w+2*frame,2*frame,z0+z-frame,h+2*frame,0x131621,a,0x3f4350));
    withFinish(18,()=>quad(point(0,0,0),point(1,0,0),point(1,1,0),point(0,1,0),0x192032));
    const windows=Array.isArray(feedsOn)?feedsOn:[[feedsOn,1]];
    let left=0;
    for(let [feed,right] of windows){
     const gap=right===1?0:.008/w;
     const corners=[point(left,1),point(right-gap,1),point(right-gap,0),point(left,0)];
     screenPanel('plates/az/az10.webp',corners,feeds[feed].map(([x,y])=>[x/1400,y/905]));
     left=right
    }
   }
   const instruments=[
    [['telemetry',.44],['terrain',1]],[['orbit',.407],['telemetry',.579],['science',1]],[['horizon',.578],['lander',1]],
    [['telemetry',.506],['terrain',1]],[['orbit',.487],['science',1]],'horizon','tracking','telemetry','tracking',
    'science','sampling','terrain','telemetry','tracking','horizon','orbit'
   ];
   for(let i=-1;i<=1;i++)display(i*3.025,13.31-.154*Math.abs(i),1.33,2.985,1.78,i*.088,['telemetry','tracking','sampling'][i+1],true);
   for(let k of [-1,1]){
    const a=k*1.39;
    const wallPt=(u,h,off)=>[k*7.54+u*cos(a)-off*sin(a),9.71-u*sin(a)-off*cos(a),h];
    const corners=[[-3.41,.46],[-3.61,.55],[-3.69,.71],[-3.69,3.04],[-3.59,3.23],[-3.4,3.3],[3.4,3.3],[3.59,3.23],[3.69,3.04],[3.69,.71],[3.61,.55],[3.41,.46]];
    withFinish(9,()=>slab(x0+k*7.54+.198*sin(a),y0-9.71-.198*cos(a),7.94,.28,z0+.026,3.47,shell,a));
    for(let j=0;j<corners.length;j++){
     const A=wallPt(...corners[j],-.014),B=wallPt(...corners[(j+1)%corners.length],-.014);
     withFinish(9,()=>tri(p(...A),p(...B),p(...wallPt(0,1.6,-.014)),0x352735));
     rod(A,B,.028,glow,5,18)
    }
    display(k*7.54,9.71,.83,6.51,2.18,a,k<0?[['tracking',.47],['surface',1]]:[['status',.168],['horizon',1]],true)
   }
   // Gallery behind the observer. The glass looks through to a second
   // console, with suspended repeater screens on the opposite wall.
   box(0,-2.132,7.5,.086,0,.865,0x6e5a59,19);
   box(0,-2.11,7.56,.221,.836,.065,linen,7);
   box(0,-2.147,7.5,.17,2.679,.892,0x6e5a59,19);
   box(0,-2.102,7.491,.12,2.676,.052,glow,18);
   box(0,-2.063,7.511,.071,3.442,.122,0x5b4c56);
   box(0,-2.001,7.519,.036,3.477,.031,glow,18);
   for(let j=0;j<4;j++){
    const x=(j-2)*1.874;
    panel([[x,-2.133,.86],[x+1.874,-2.133,.86],[x+1.874,-2.133,2.709],[x,-2.133,2.709]],0x416079,17);
    box(x,-2.138,.036,.113,.866,1.837,0x493e48,7);
    box(x,-2.067,.013,.033,.909,1.766,0x99888b,7)
   }
   for(let k of [-1,1]){
    box(k*3.749,-3.585,.146,3.011,0,3.55,shell);
    box(k*5.99,-2.218,4.49,.124,0,3.566,0xaf8371,19);
    box(k*5.99,-2.129,4.49,.072,.031,.131,0x56434c);
    for(let j=0;j<35;j++){
     const x=k*(3.827+.127*j);
     box(x,-2.103,.054,.131,.155,3.298,j%4===0?0x9a705e:0xc59680,19)
    }
    box(k*5.99,-2.015,4.511,.116,3.405,.092,0xe2c0a2,19);
    box(k*5.99,-1.999,4.486,.128,3.399,.023,glow,18);
    box(k*2.78,-3.31,.742,2.119,0,.872,0x594657,9);
    box(k*2.78,-3.31,.773,2.158,.871,.056,wood,19);
    for(let j=0;j<4;j++)box(k*2.78,-2.433-j*.497,.616,.022,.892,.084,0xa1a4a9,7);
    box(k*1.63,-3.459,2.992,.394,3.431,.068,0xe6e4da,18);
    // Recessed double doors, handles and a recessed wall display.
    const u=k*8.199;
    box(u,1.19,.131,2.357,0,2.741,0x4a454c,7);
    for(let side of [-1,1]){
     const d=1.19+side*.548;
     box(k*8.099,d,.074,1.08,.015,2.644,0xb88a70,19);
     box(k*8.041,d+side*.162,.057,.412,.771,1.512,0x262b3e,7);
     box(k*8.005,d+side*.162,.007,.349,.805,1.445,0x445a70,13);
     box(k*8.025,d-side*.427,.068,.027,.835,.446,0x605655,7);
     rod([k*7.964,d-side*.428,.841],[k*7.964,d-side*.428,1.282],.023,0xc1bfc2,8,7);
     box(k*8.04,d,.032,1.08,.023,.076,0x4a3c49,7)
    }
    box(k*8.057,1.193,.183,.543,2.826,.211,0x17453e);
    sign('EXIT',k*7.953,1.193,2.938,.345,.097,k*pi/2,0xc2f9ee);
    box(k*8.246,4.292,.103,3.209,.099,3.35,0x65525b,19);
    box(k*8.178,4.294,.102,3.164,.143,.543,0xa67a6a,19);
    box(k*8.121,4.294,.143,3.177,.684,.058,linen,7);
    box(k*8.121,4.294,.093,3.201,2.682,.043,glow,18);
    display(k*8.109,4.294,1.077,2.846,1.349,k*pi/2,k===1?'sampling':'tracking',true);
    box(k*8.051,2.003,.449,8.179,3.367,.186,0x61535c);
    box(k*7.824,2.003,.042,8.181,3.361,.044,glow,18);
    box(k*6.807,2.136,.027,8.03,.005,.003,glow,18);
    for(let d of [-1.403,-.885,2.572,5.973])box(k*8.264,d,.078,.039,.085,3.288,0x5b4c56);
    for(let j=0;j<6;j++){
     const x=k*(4.126+j*.421);
     box(x,-1.367,.293,.239,3.493,.078,0x4c3a46);
     box(x,-1.367,.172,.185,3.488,.005,glow,18)
    }
   }
   sign('MISSION OPERATIONS',0,-2.041,3.032,2.961,.211,pi);
   box(0,-3.075,4.554,.678,.723,.069,0xc8b7b0,19);
   box(0,-3.236,4.516,.103,.119,.616,0x3d3447);
   box(0,-3.277,4.438,.021,.69,.023,0x8898b4,18);
   for(let j=-1;j<=1;j++){
    const x=1.49*j;
    box(x,-3.217,.082,.067,.758,.507,0x202333);
    box(x,-3.231,.324,.167,.79,.024,0x282735);
    display(x,-3.155,.94,1.135,.499,pi,['science','tracking','terrain'][j+1]);
    display(x*1.38,-4.833,1.675,1.958,.993,pi,['horizon','telemetry','sampling'][j+1],true);
    box(x,-3.059,.47,.153,.794,.019,0x363340);
    for(let k=0;k<4;k++)box(x,-3.107+.031*k,.449,.012,.815,.006,0x737487);
    box(x+.33,-3.055,.062,.105,.794,.024,0x312e37);
    box(x,-2.54,.423,.406,.397,.078,0x393346);
    box(x,-2.384,.436,.052,.436,.572,0x443c4c);
    box(x,-2.536,.067,.07,.098,.313,0x828184,7);
    for(let f=0;f<5;f++)rod([x,-2.54,.114],[x+.249*sin(f*tau/5),-2.54+.249*cos(f*tau/5),.031],.026,0x534c59,5)
   }
   for(let k of [-1,1])box(k*2.183,-3.071,.082,.668,0,.73,0xae8065,19);

   // Swivel chairs with a curved back, shaped upholstery and five casters.
   function taskChair(x,d,yaw,j){
    const C=cos(yaw),S=sin(yaw);
    const q=(u,t,h)=>[x+C*u+S*t,d-S*u+C*t,h];
    const beam=(a,b,r,c,n=6)=>rod(q(...a),q(...b),r,c,n);
    const at=(u,t,h)=>p(...q(u,t,h));
    const boxAt=(u,t,w,l,z,h,c)=>{
     const [X,Y,Z]=at(u,t,z);withFinish(9,()=>slab(X,Y,w,l,Z,h,c,yaw))
    };
    const fabric=j%3===1?0x413744:0x322f41;
    const cushion=profile=>{
     let prev;
     for(const [t,z,w,l] of profile){
      const rim=Array.from({length:16},(_,i)=>at(w*sin(i*tau/16),t+l*cos(i*tau/16),z));
      if(prev)withFinish(9,()=>connect(prev,rim,fabric));
      prev=rim
     }
    };
    boxAt(0,0,.391,.382,.381,.036,soot);
    cushion([[.008,.399,0,0],[.009,.413,.24,.225],[.012,.461,.253,.246],[.019,.476,.218,.217],[.019,.479,0,0]]);
    cushion([[-.187,.395,0,0],[-.187,.421,.189,.044],[-.192,.52,.237,.064],[-.218,.85,.226,.047],[-.222,.91,.211,.051],[-.222,.942,.179,.024],[-.222,.948,0,0]]);
    beam([-.17,-.273,.788],[.17,-.273,.788],.009,0x252533,4);
    beam([0,-.231,.342],[0,-.231,.68],.037,soot);
    beam([0,-.231,.349],[0,0,.367],.029,soot);
    beam([0,0,.109],[0,0,.391],.034,0x868a95,8);
    beam([0,0,.096],[0,0,.245],.045,0x353442,8);
    for(let f=0;f<5;f++){
     const u=.284*sin(f*tau/5),v=.284*cos(f*tau/5);
     beam([0,0,.149],[u,v,.069],.023,0x373442);
     beam([u-.024,v,.047],[u+.024,v,.047],.034,soot,8)
    }
   }
   // Wraparound worktops are built up from their actual swept profiles, with
   // an ivory edge, charcoal partition, recessed task light and leg clearance.
   for(let row=0;row<4;row++){
    const D=[2.84,5.48,8.02,10.64][row],span=[2.533,2.491,3.27,3.28][row];
    const desk=(t,b,z)=>[t,D-.067*t*t+b,z],n=16;
    const profile=[[-.669,.753],[-.677,.726],[-.677,.697],[-.623,.666],[.095,.666],[.095,.12],[.326,.12],[.326,1.107],[.269,1.161],[.2,1.168],[.149,1.124],[.149,.821],[.084,.763]];
    const colors=[linen,wood,0x524756,0x493f46,0x4d424e,0x4b4153,grape,grape,0xc5b8b5,wood,grape,0xbdb8b9,0xc4bbbe];
    for(let j=0;j<n;j++){
     const u=span*(j*2/n-1),v=span*((j+1)*2/n-1);
     for(let i=0;i<profile.length;i++){
      const a=profile[i],b=profile[(i+1)%profile.length];
      panel([desk(u,...a),desk(v,...a),desk(v,...b),desk(u,...b)],colors[i])
     }
    }
    for(let k of [-1,1]){
     const u=k*span;
     // The inner face closes the desk. A second, offset cap closes the aisle side.
     const edge=[[-.67,.05],[-.689,.656],[-.674,.832],[-.45,1.04],[-.256,1.145],[.261,1.188],[.335,1.109],[.335,.04]];
     for(let i=0;i<edge.length;i++){
      const a=edge[i],b=edge[(i+1)%edge.length];
      for(const x of [u,u+k*.094])withFinish(9,()=>tri(p(...desk(x,.082,.626)),p(...desk(x,...a)),p(...desk(x,...b)),grape));
      panel([desk(u,...a),desk(u,...b),desk(u+k*.094,...b),desk(u+k*.094,...a)],0xdbd2ce)
     }
    }
    const count=row<2?3:5,spacing=[1.534,1.49,1.208,1.186][row];
    for(let i=0;i<count;i++){
     const index=[0,3,6,11][row]+i,slot=i-Math.floor(count*.5);
     const x=spacing*slot,depth=D-.067*x*x,a=.131*x,w=row<2?1.116:.996,h=.324;
     taskChair(x-.927*sin(a),depth-.927*cos(a),a,index);
     const r=(u,t,z)=>[x+cos(a)*u+sin(a)*t,depth+cos(a)*t-sin(a)*u,z];
     const part=(u,t,l,b,z,g,c,m=9)=>{
      const [X,Y,Z]=p(...r(u,t,z));withFinish(m,()=>slab(X,Y,l,b,Z,g,c,a))
     };
     part(0,.046,.063,.061,.763,.315,0x353746);part(0,.024,.267,.18,.765,.017,0x373846);
     display(x,depth,row===0?.877:.883,w,h,a,instruments[index]);
     part(0,-.41,.448,.147,.764,.025,0x252330);
     for(let j=0;j<5;j++)part(0,-.461+j*.026,.422,.016,.79,.004,j===2?0x434350:0x383944);
     if(row===0)for(let j=0;j<14;j++)part(j*.03-.19,-.408,.004,.134,.795,.001,0x202031);
     part(.29,-.419,.057,.098,.767,.041,0x282838);
     part(.29,-.421,.009,.023,.808,.005,0x8f8d98);
     if(row<2?i!==1:index%3!==2){
      const k=row<2?(i===0?1:-1):(i%2?1:-1),bx=(row<2?.799:.546)*k;
      part(bx,-.158,.233,.174,.768,.084,0x312e3b);
      part(bx-.09,-.159,.053,.192,.829,.044,0x23212a);
      part(bx-.09,-.089,.063,.061,.855,.039,0x35303e);
      part(bx-.09,-.232,.061,.052,.854,.038,0x35303e);
      let layer=0;
      const pane=(u,t,l,b,c)=>{
       layer+=.00029;
       const pt=(x,y)=>r(bx+x,-.209+y,.85+y*.63+layer);
       panel([pt(u,t),pt(u+l,t),pt(u+l,t+b),pt(u,t+b)],c,18)
      };
      pane(-.048,.008,.153,.131,0x343240);
      pane(-.031,.056,.117,.064,0x537489);
      pane(-.022,.097,.082,.012,0x9ecae2);
      if(row<2){
       for(let m=0;m<4;m++)for(let j=0;j<3;j++)pane(-.045+m*.021,.015+j*.012,.013,.006,0xadabb8);
       let prev=[bx-.09,-.236,.779];
       for(let j=1;j<=8;j++){
        const t=j*pi/8,next=[bx-.155+.065*cos(t),-.236-.13*sin(t),.778];
        rod(r(...prev),r(...next),.0065,0x1e1e28,4);prev=next
       }
      }
     }
    }
   }
  }
 },
 {
  site:'mesa', photo:6, title:'Lunar robotics lab',
  eye:[54, -13.6, 6], target:[54, -29, 6.96], fov:86, shift:0, fill:0.98,
  floor:4.3, ceiling:11.47, circle:[54,-23,10.5],
  build(api) {
   const {tri,quad,slab,disk,connect,azBeam,withFinish,screenPanel,rnd,signage,axis}=api;
   // Lunar robotics training floor, inside the central venue. The four video
   // feeds follow the curved wall and use the same published image as the tour.
   const X=54,Y=-23,Z=4.3,slate=0x303541,ink=0x1b1e27,nickel=0x969ba4,silver=0xcbd0d9,pearl=0xe4e7ec,cyan=0x65d4ff;
   const P=(x,y,z)=>[X+x,Y+y,Z+z];
   const B=(p,q,r,c,m=9,n=6)=>withFinish(m,()=>azBeam(p,q,r,c,n));
   const bar=(x1,y1,z1,x2,y2,z2,r,c,m,n)=>B(P(x1,y1,z1),P(x2,y2,z2),r,c,m,n);
   const box=(x,y,w,d,z,h,c,m=9,a=0)=>withFinish(m,()=>slab(X+x,Y+y,w,d,Z+z,h,c,a));
   const Q=(a,b,c,d,color,m=9)=>withFinish(m,()=>quad(a,b,c,d,color));
   const loop=(t,rx,ry,h)=>P(rx*sin(t),-ry*cos(t),h);
   const moonX=8.2,moonY=5.54;
   const arcPt=(t,d,z)=>loop(t,moonX+d,moonY+d,z);
   const wall=(t,r,z)=>loop(t,r,r,z);
   const band=(pt,lo,hi,c,m=9,from=0,to=tau,n=72)=>{
    for(let i=0;i<n;i++){
     let a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;
     Q(pt(a,lo),pt(b,lo),pt(b,hi),pt(a,hi),c,m)
    }
   };
   const annulus=(pt,z,r,R,c,m=9)=>band((t,u)=>pt(t,u,z),r,R,c,m);
   // Segmented metal floor, safety glazing and observation galleries.
   withFinish(9,()=>disk(X,Y,11.45,11.45,Z-1.52,.116,0x2d3037,0,ink,94));
   withFinish(9,()=>disk(X,Y,11.45,11.45,Z+8.18,.28,0x4f515f,0,0x84858d,98));
   for(let j=0;j<92;j++){
    const a=j*tau/92,b=(j+1)*tau/92,d=arcPt(a,.28,.004),e=wall(a,11.34,.004);
    Q(arcPt(a,.28,0),arcPt(b,.28,0),wall(b,11.34,0),wall(a,11.34,0),j%3===1?0x626875:0x666d7b,7);
    if(j%2===1)B(d,e,.011,ink);
    Q(wall(a,11.24,-1.52),wall(b,11.24,-1.52),wall(b,11.24,8.23),wall(a,11.24,8.23),0x505562);
    Q(wall(a,11.14,.14),wall(b,11.14,.14),wall(b,11,2.94),wall(a,11,2.94),j%5===0?0xadb1bd:0xc6cbd4,7);
    if(j%2===0)B(wall(a,11.14,.14),wall(a,11,2.94),.014,slate);
    if(j%7===1)B(wall(a,10.65,6.19),wall(a,10.65,8.15),.041,0x656874);
    if(j%3===0){
     B(wall(a,11.02,8.162),wall(a,8.42,8.162),.011,ink);
     B(wall(a,10.86,5.38),wall(a,10.86,5.92),.026,0x4b505b)
    }
   }
   band((t,z)=>wall(t,10.95,z),.02,.24,slate);
   band((t,z)=>wall(t,10.884,z),.26,.291,0xb9cde6,18);
   band((t,z)=>wall(t,10.99,z),2.91,3.07,0x606974,7);
   band((t,z)=>wall(t,11.13,z),3.08,5.22,0x92775d,19);
   // The visible ring in AZ11 projects in front of the timber lining,
   // carrying a deep fascia and a dark return above the window band.
   band((t,z)=>wall(t,10.67,z),5.30,6.43,0xb1b8c4,7);
   annulus(wall,5.30,10.67,11.24,0x363845);
   annulus(wall,6.43,10.67,11.24,0x555867);
   band((t,z)=>wall(t,10.66,z),6.402,6.45,0xc7d8ff,18);
   // Recessed equipment niches with rounded, stepped steel reveals.
   for(let n=-3;n<=4;n++){
    const t=n*pi/4;
    const panel=(r,l,h,c,m=9,w=.267)=>band((a,z)=>wall(a,r,z),l,h,c,m,t-w,t+w,12);
    panel(11.01,1.01,2.36,0x777f8e);
    panel(10.96,1.061,2.32,0xe2e4eb,7,.261);
    panel(10.91,1.137,2.24,ink,9,.247);
    panel(10.88,1.191,2.18,0x373e50,9,.241);
    panel(10.91,3.44,4.94,0x353d49,7,.24);
    panel(10.88,3.55,4.8,0x262b36,9,.23);
    for(let i=-2;i<=2;i++){
     let a=t+i*.091;
     let p=wall(a,10.825,1.24),v=wall(a,10.825,2.15);
     B(p,v,.023,0x595e66);
     if(i%2===0){
      let x=10.79*sin(a),y=-10.79*cos(a);
      box(x,y,.41,.24,1.23,.27,0x6d7580,9,a);
      box(x,y,.313,.26,1.32,.089,0x303951,9,a)
     }
    }
    panel(10.64,1.17,2.211,0x1f3649,17,.245);
    // Deep equipment bays follow the changing wall tangent. A pair of
    // glazed doors interrupts the wood panels behind the observation deck.
    const station=(a,u,z,d=0)=>axis(X,Y,u,d-10.85,a,Z+z);
    const block=(a,u,z,d,w,l,h,c,m=9)=>{
     const [x,y]=station(a,u,z,d);
     box(x-X,y-Y,w,l,z,h,c,m,a)
    };
    const led=(a,u,z,w,c=0xbbdefe)=>block(a,u,z,.207,w,.013,.012,c,18);
    panel(10.77,2.116,2.134,0x96accc,18,.227);
    panel(10.766,1.176,1.217,0x1b283c,7,.231);
    panel(10.743,3.527,3.598,0x939cac,7,.229);
    panel(10.731,4.71,4.759,0x6a7489,7,.229);
    for(let j=-2;j<=2;j++){
     const a=t+j*.091;
     B(wall(a,10.715,3.555),wall(a,10.715,4.714),.018,0x5c6470);
     if(j%2===0){
      // Keypad units with small pilot lights and an articulated sample arm.
      for(let k=0;k<3;k++)led(a,.061*k-.051,1.375,.039,k===2?0x76ceb2:0x617f9f);
      block(a,.012,1.496,.071,.23,.132,.041,0x69758b,7);
      B(station(a,0,1.512,.089),station(a,-.03,1.638,.081),.025,silver,7);
      B(station(a,-.03,1.638,.081),station(a,-.166,1.704,.109),.021,nickel,7);
      B(station(a,-.166,1.704,.109),station(a,-.197,1.633,.109),.014,ink,7);
      block(a,-.185,1.529,.098,.096,.074,.073,0x766f72);
      block(a,-.122,1.511,.092,.233,.129,.019,0x515a6e,7);
     }else{
      block(a,-.248,1.227,.052,.317,.138,.308,0x545c70,7);
      for(let i=0;i<4;i++)block(a,-.248,1.252+i*.073,.137,.273,.033,.042,0x232934);
      block(a,-.249,1.568,.059,.162,.091,.215,0xa5aab1,7);
      block(a,-.224,1.621,.11,.049,.021,.087,0x222a3e,13)
     }
    }
    if(Math.abs(n)>1){
     const monitor=(a,crop)=>{
      const corner=(x,z)=>station(a,x,z,.151);
      block(a,0,1.497,.084,.596,.087,.394,ink,7);
      block(a,0,1.81,.036,.048,.041,.322,0x697888,7);
      screenPanel('plates/az/az11.webp',[corner(-.272,1.867),corner(.272,1.867),corner(.272,1.524),corner(-.272,1.524)],crop.map(([x,y])=>[x/1400,y/905]));
      led(a,.195,1.509,.027)
     };
     for(const j of [-1,1]){
      const crop=j===1?[[944,314],[1192,275],[1192,422],[944,432]]:[[454,314],[692,327],[692,438],[454,431]];
      monitor(t+j*.047,crop)
     }
    }
    if(n===2||n===-3){
     const a=t+pi/8;
     block(a,0,.009,.132,1.995,.139,2.692,ink,7);
     for(let k of [-1,1]){
      block(a,.466*k,.015,.234,.91,.106,2.58,0xa1a9ba,7);
      block(a,.466*k,.095,.295,.876,.036,2.44,0xbfc6d2,7);
      block(a,.563*k,.883,.329,.474,.042,1.351,0x475a73,7);
      block(a,.563*k,.92,.356,.422,.035,1.271,0x20364c,13);
      block(a,.12*k,.818,.376,.061,.083,.479,0x525967,7);
      B(station(a,.123*k,.888,.428),station(a,.123*k,1.232,.428),.022,pearl,7);
      block(a,.468*k,.055,.318,.89,.045,.067,0x38383e,9);
      block(a,.468*k,2.483,.319,.833,.022,.022,0xbbd6f5,18)
     }
     block(a,0,2.738,.119,.649,.113,.187,0x274d4a);
     signage('EXIT',...station(a,0,2.832,.181),.331,.094,a,0xd1fff2)
    }

    const u=t+pi/8;
    band((a,z)=>wall(a,10.95,z),.27,2.96,0x947359,19,u-.062,u+.062,4);
    for(let j=0;j<5;j++){
     const z=.735+j*.412;
     band((a,h)=>wall(a,10.933,h),z,z+.009,0x694936,9,u-.062,u+.062,4)
    }
   }
   // Suspended panorama with inset imagery and a thin blue edge light.
   const screenR=10.19,ang=1.133;
   const bezel=(r,l,h,c,m,w)=>band((t,z)=>wall(t,r,z),l,h,c,m,-w,w,32);
   bezel(10.43,2.86,6.51,0x404555,9,ang+.036);
   bezel(10.31,2.89,6.49,0x777e89,7,ang+.027);
   bezel(10.24,2.99,6.38,0x152334,9,ang+.014);
   bezel(10.224,3.049,6.341,0x5780a1,18,ang+.002);
   const screenAngle=s=>ang*(2*s-1)*(1+.122*(1-(2*s-1)**2));
   const screen=(s,t)=>wall(screenAngle(s),screenR,6.296-3.19*t);
   const imageUV=(s,t)=>{
    const x=198+1000*s,k=(2*s-1)**2;
    return [x/1400,((1-t)*(325-57*k)+t*(444-18*k))/905]
   };
   for(let i=0;i<24;i++){
    const a=i/24,b=(i+1)/24;
    screenPanel('plates/az/az11.webp',[screen(a,0),screen(b,0),screen(b,1),screen(a,1)],[imageUV(a,0),imageUV(b,0),imageUV(b,1),imageUV(a,1)]);
    if(i%6===0)B(wall(screenAngle(a),10.15,3.079),wall(screenAngle(a),10.15,6.335),.036,0x3a5267)
   }
   for(let i=-3;i<=3;i++){
    const a=ang*i/3;
    B(wall(a,10.36,6.45),wall(a,10.36,8.23),.038,slate)
   }
   // The diffuser and all its muntins terminate at the same ellipse.
   // A recessed reveal and rolled lower lip follow its entire perimeter.
   const rx=7.47,ry=2.78,wellY=-2.86;
   const roof=(a,t,z)=>P((rx+t)*sin(a),wellY-(ry+t)*cos(a),z);
   for(let j=0;j<78;j++){
    const a=j*tau/78,b=(j+1)*tau/78;
    Q(roof(a,0,8.142),roof(b,0,8.142),roof(b,.02,7.586),roof(a,.02,7.586),0xcfd7e3,9);
    Q(roof(a,.02,7.586),roof(b,.02,7.586),roof(b,.08,7.55),roof(a,.08,7.55),0xe3e7f1,18);
    Q(roof(a,.08,7.55),roof(b,.08,7.55),wall(b,11.29,7.95),wall(a,11.29,7.95),0x525665);
    if(j%3===0)B(roof(a,.08,7.54),wall(a,11.26,7.938),.013,0x383b46)
   }
   withFinish(10,()=>disk(X,Y+wellY,rx+.02,ry+.02,Z+8.134,.028,0xf6f9ff,0,0xf8ffff,92));
   for(let j=-6;j<=6;j++){
    const x=j*1.135,r=ry*Math.sqrt(1-(x/rx)**2);
    bar(x,wellY-r,8.122,x,wellY+r,8.122,.017,0x989da6)
   }
   for(let j=-3;j<=3;j++){
    const y=j*.704,r=rx*Math.sqrt(1-(y/ry)**2);
    bar(-r,wellY+y,8.122,r,wellY+y,8.122,.014,0xa8acb8)
   }
   // Shallow test bed and containment ring.
   band((a,z)=>arcPt(a,-.016,z),-1.31,.085,0x616470);
   annulus(arcPt,.094,-.019,.198,0xb8bfce,7);
   annulus(arcPt,.039,.198,.29,ink);
   annulus(arcPt,.049,.29,.417,0xbfc3cc,7);
   band((a,z)=>arcPt(a,.18,z),0,.104,0x545866);
   const side=pi*.579;
   band((a,z)=>arcPt(a,.082,z),.09,.781,0x676979,9,-side,side,54);
   band((a,z)=>arcPt(a,.049,z),.737,.794,0xc2cada,18,-side,side,54);
   band((a,z)=>arcPt(a,.081,z),.098,.991,0x668294,17,side,tau-side,38);
   for(let j=0;j<54;j++){
    const a=side+(tau-side*2)*j/54,b=side+(tau-side*2)*(j+1)/54;
    B(arcPt(a,.081,.992),arcPt(b,.081,.992),.009,0x808c9a);
    if(j%11===1)B(arcPt(a,.081,.1),arcPt(a,.081,.992),.007,nickel,7)
   }
   // Displaced regolith. Two impact basins slope toward raised, broken rims.
   const sq=t=>t*t;
   const bell=(x,y,u,v,rx,ry)=>Math.exp(-sq((x-u)/rx)-sq((y-v)/ry));
   function soil(x,y){
    let h=-.263+.041*sin(x*3+.74*cos(y*4))+.026*cos(y*6.36+x*.73)+.016*sin(x*12+y*14);
    for(let [u,v,r] of [[2.27,2.32,1.33],[-1.94,-2.45,1.47],[-5.51,.89,.92]]){
     const d=Math.hypot(x-u,y-v)/r;
     h+=r*(.18*Math.exp(-sq((d-1)*6.4))-.383*Math.exp(-sq(d/.81)))
    }
    h+=.673*bell(x,y,4.68,-3.1,1.39,1.185)+.49*bell(x,y,-3.97,-3.2,1.9,1.32)+.31*bell(x,y,.1,-4.67,1.52,.94);
    return h
   }
   const gray=n=>{n=clamp8(n);return (n<<16)+((n+2)<<8)+n+8};
   const clamp8=n=>Math.round(Math.max(24,Math.min(244,n)));
   function rockColor(x,y){
    const s=(soil(x+.043,y+.012)-soil(x-.043,y-.012))/.086;
    return gray(172+28*sin(x*.58)*cos(y*.36)+34*soil(x,y)+36*s+21*rnd()-101*bell(x,y,-1.58,3.28,1.003,.717)-76*bell(x,y,-4.29,.83,.807,.36)-46*bell(x,y,2.08,-1.77,1.18,.77))
   }
   const N=135;
   let previous;
   for(let i=0;i<=48;i++){
    const row=[];
    for(let j=0;j<N;j++){
     const a=(j+.34*rnd())*tau/N,t=i===0?0:i===48?1:(i+.32*rnd())/48;
     const x=t*moonX*cos(a),y=t*moonY*sin(a);
     row.push(P(x,y,soil(x,y)+(i?.033*(rnd()-.5):0)))
    }
    if(previous)for(let j=0;j<N;j++){
     const a=row[j],b=row[(j+1)%N];
     Q(previous[j],previous[(j+1)%N],b,a,rockColor(a[0]-X,a[1]-Y),6)
    }
    previous=row
   }
   function rock(x,y,s){
    const base=soil(x,y)-.41*s,t=tau*rnd();
    let top=P(x+s*.18,y-.09*s,base+s*(.97+.38*rnd()));
    const rim=[];
    for(let j=0;j<6;j++){
     const q=t+j*tau/6,r=s*(.58+.54*rnd());
     rim.push(P(x+r*cos(q),y+.74*r*sin(q),base+s*(.43+.41*rnd())))
    }
    for(let i=0;i<6;i++){
     const a=rim[i],b=rim[(i+1)%6];
     const shade=gray(92+rnd()*64+24*sin(i+t));
     withFinish(6,()=>{tri(a,b,top,shade);tri(a,b,P(x,y,base-s),shade)})
    }
   }
   for(let [x,y,s] of [[-3.21,4.37,.49],[-2.53,4.26,.29],[.61,-.35,.16],[.46,-3.53,.4],[-.41,-3.33,.45],[3.69,.03,.34],[3.19,2.41,.21]])rock(x,y,s);
   for(let j=0;j<368;j++){
    const t=rnd()*tau,r=.96*Math.sqrt(rnd()),x=r*moonX*cos(t),y=r*moonY*sin(t);
    if(Math.abs(x+1.55)<1.27&&Math.abs(y-3)<.99)continue;
    if(Math.abs(x+4.229)<.78&&Math.abs(y-.76)<.5)continue;
    if(x>1.317&&x<3.62&&y>-3&&y<-.81)continue;
    rock(x,y,.022+.137*rnd()**3)
   }

   // Fixed landing sites let the suspension meet the ground even across the
   // impact ridges. Dimensions of the chassis are in its own local frame.
   function chassis(x,y,a){
    const pt=(u,v,h)=>P(x+u*cos(a)-v*sin(a),y+v*cos(a)+u*sin(a),h);
    const alt=(u,v)=>{
     const [xp,yp]=pt(u,v,0);
     return soil(xp-X,yp-Y)
    };
    const block=(u,v,w,d,z,h,c,m=9)=>{
     const [xp,yp]=pt(u,v,0);
     box(xp-X,yp-Y,w,d,z,h,c,m,a)
    };
    const tube=(p,q,r,c,m=9,n=8)=>B(pt(...p),pt(...q),r,c,m,n);
    // Turned parts, with closed end caps for the wheels and optical glass.
    const axle=(u,v,z,offsets,col)=>{
     let last;
     for(const [offset,r,tint=col] of offsets){
      let ring=Array.from({length:18},(_,i)=>pt(u+r*cos(i*tau/18),v+offset,z+r*sin(i*tau/18)));
      if(last)withFinish(7,()=>connect(last,ring,tint));
      last=ring
     }
    };
    return {pt,block,alt,tube,axle}
   }
   // Six-wheel survey rover, with rocker arms, grousers and a mast camera.
   {
    const {pt,block,alt,tube,axle}=chassis(-1.52,3.18,-.68);
    const h=alt(0,0)+.121,brass=0xb99559,tire=0x222630,gunmetal=0x484b54;
    block(0,0,.98,.74,h-.038,.11,slate);
    block(-.038,0,.97,.683,h+.067,.26,0xb8b8bb,7);
    block(-.038,0,.987,.693,h+.322,.034,silver,7);
    block(-.038,0,.908,.609,h+.36,.008,0x737987,7);
    for(let s of [-1,1]){
     block(-.031,s*.337,.92,.048,h+.038,.036,gunmetal,7);
     block(-.031,s*.35,.925,.035,h+.302,.026,gunmetal,7);
     for(let j=0;j<3;j++){
      const x=-.35+.321*j;
      block(x,.349*s,.284,.038,h+.098,.175,pearl,7);
      block(x,.372*s,.22,.01,h+.131,.085,0xb0b4bf);
      for(let k=-1;k<=1;k+=2)block(x+.094*k,.383*s,.009,.011,h+.098,.014,slate)
     }
     for(let j=0;j<4;j++){
      block(-.527,s*.14,.028,.23,h+.113+.042*j,.022,gunmetal,7);
      block(-.555,s*.14,.036,.225,h+.122+.042*j,.011,nickel,7)
     }
     block(-.435,.314*s,.102,.099,h+.335,.052,brass,7);
     block(.404,.302*s,.085,.081,h+.338,.051,pearl,7);
     // The wheel on each end has a steering motor and an exposed fork.
     tube([-.137,.329*s,h+.138],[-.137,.435*s,h+.138],.082,gunmetal);
     axle(-.137,.45*s,h+.138,[[0,0],[0,.054],[.014*s,.054],[.014*s,0]],silver);
     for(let j=-1;j<=1;j++){
      const x=.632*j,v=.503*s,z=alt(x,v)+.154;
      axle(x,v,z,[[-.086,0],[-.086,.125],[-.071,.157],[.071,.157],[.086,.125],[.086,0]],tire);
      axle(x,v,z,[[.086*s,.106],[.089*s,.091,gunmetal],[.09*s,.069],[.101*s,.066],[.101*s,0,0x545960]],ink);
      axle(x,v,z,[[.102*s,.045],[.113*s,.032],[.113*s,0]],nickel);
      for(let k=0;k<16;k++){
       const track=(r,t,w)=>pt(x+r*cos(t),v+w,z+r*sin(t)),a=k*tau/16;
       // The raised chevrons wrap around both shoulders of the tire.
       for(let q of [-.075,.075]){
        Q(track(.161,a-.04,q),track(.161,a+.06,q),track(.165,a+.158,0),track(.165,a+.058,0),gunmetal,7);
        Q(track(.157,a-.04,q),track(.161,a-.04,q),track(.165,a+.058,0),track(.157,a+.058,0),slate,7)
       }
       if(k%2===0){
        const u=x+.079*cos(a),l=z+.079*sin(a);
        tube([u,v+.088*s,l],[u,v+.099*s,l],.007,nickel,7,5)
       }
      }
      const mount=[x,.422*s,z+.238],elbow=[j===1?.11:-.322,.428*s,h+.069];
      tube([x,v,z],[x,v-.127*s,z],.065,slate);
      tube([x,v-.117*s,z],mount,.032,nickel,7);
      tube(mount,[x,.418*s,z+.286],.068,gunmetal,7);
      tube(mount,elbow,.038,silver,7);
      tube([x,.424*s,z+.206],[elbow[0],.427*s,h+.015],.019,gunmetal);
      tube(elbow,[-.137,.422*s,h+.138],.034,pearl,7);
      if(j===0)tube([x,.414*s,z+.225],[-.195,.432*s,h+.098],.023,brass,7)
     }
    }
    // Instrument deck, cable looms, sample bays, antenna and camera head.
    for(let i=0;i<4;i++){
     const u=-.336+.18*i,v=i%2===0?.176:-.158;
     block(u,v,.154,.204,h+.356,.066,pearl,7);
     block(u-.009,v,.12,.178,h+.421,.011,i===0?brass:slate,7);
     for(let j=-2;j<=2;j++)block(u-.01,v+.032*j,.096,.012,h+.432,.012,nickel,7)
    }
    for(let u of [-.354,-.229]){
     let prev;
     for(let i=0;i<=9;i++){
      let a=pi*i/9,p=[u+.024*sin(a),.07+.143*cos(a),h+.394+.102*sin(a)];
      if(prev)tube(prev,p,.009,u<-.25?brass:ink);
      prev=p
     }
    }
    tube([-.414,-.234,h+.378],[-.414,-.234,h+.56],.012,silver,7);
    block(-.414,-.234,.094,.088,h+.515,.092,slate);
    block(.383,.194,.117,.126,h+.346,.116,gunmetal);
    tube([.382,.193,h+.433],[.382,.193,h+.935],.028,silver,7,10);
    for(let j=0;j<4;j++){
     const z=h+.449+j*.133;
     tube([.382,.193,z],[.382,.193,z+.025],.038,j===2?brass:nickel,7)
    }
    block(.382,.192,.118,.19,h+.855,.079,slate);
    block(.382,.192,.19,.245,h+.921,.118,pearl,7);
    block(.375,.191,.204,.251,h+1.032,.013,silver,7);
    for(let j=-1;j<=1;j++){
     let v=.19+j*.075;
     tube([.288,v,h+.97],[.248,v,h+.97],.031,slate);
     block(.246,v,.011,.038,h+.954,.038,j===1?0x8a3938:0x294462,13)
    }
   }
   // Articulated quadruped. The two diagonals are at opposite phases of a step.
   {
    const {block,alt,tube,axle}=chassis(-4.23,.76,-.19),h=alt(0,0)+.533;
    block(0,0,.916,.306,h-.032,.158,ink);
    block(.009,0,.803,.345,h+.027,.125,pearl,7);
    block(.016,0,.568,.286,h+.15,.021,silver,7);
    block(-.47,0,.07,.262,h+.009,.127,0x464c5c);
    block(-.507,0,.018,.257,h+.024,.095,ink);
    for(let s of [-1,1]){
     block(-.52,s*.086,.012,.042,h+.059,.034,cyan,18);
     block(.045,s*.178,.275,.009,h+.083,.035,0x464c5c);
     for(let j=-1;j<=1;j++){
      const u=.37*j,v=.219*s,toe=u+.04-.111*s*j,ground=alt(toe,v);
      const shoulder=[u,v,h+.065],knee=[u+.207+.064*j*s,v*1.146,ground+.283],ankle=[toe,v,ground+.038];
      axle(u,v,h+.065,[[-s*.095,0],[-s*.095,.105],[s*.033,.105],[s*.044,.077,nickel],[s*.044,0,ink]],pearl);
      tube(shoulder,knee,.064,pearl,7);
      tube(knee,[knee[0]-.06,knee[1],knee[2]+.07],.067,nickel,7);
      tube(knee,ankle,.022,slate,7);
      axle(knee[0],knee[1],knee[2],[[-.04,0],[-.04,.059],[.04,.059],[.04,0]],ink);
      tube(ankle,[toe-.021,v,ground-.019],.037,ink,9,8)
     }
    }
    for(let j=-2;j<=2;j++)block(j*.082,0,.044,.158,h+.171,.01,nickel,7)
   }
   // Flexible probe. Each linked bellows segment follows the regolith surface.
   {
    const curve=t=>{
     const u=1.537+1.311*(1-sin(pi*t))+.54*t,y=-1.16-1.52*t+.129*sin(2*pi*t);
     return P(u,y,soil(u,y)+.117+.089*t**13)
    };
    for(let i=0;i<42;i++){
     const t=i/42,k=i%8;
     B(curve(t),curve(t+1/42),k<2?.098:k%2?.121:.111,k<2?ink:k%2?pearl:nickel,7,12);
     if(k===0)B(curve(t),curve(t+.007),.102,slate,9,12)
    }
    const [x,y,z]=curve(1);
    box(x-X,y-Y,.228,.195,z-Z-.112,.226,slate,7);
    box(x-X,y-Y+.098,.136,.011,z-Z-.065,.092,ink);
    for(let s of [-1,1])box(x-X+.045*s,y-Y+.109,.026,.014,z-Z-.033,.022,cyan,18);
    B(curve(0),curve(.016),.13,slate,7,12)
   }
   // Transparent instrument panels sit on brackets fixed to the rail.
   // Orient each display along the tangent of the elliptical test bed.
   function controls(a,r,rectangular=false){
    const [x,y]=arcPt(pi-a,.081,0);
    const yaw=Math.atan2(-(moonY+.081)*sin(a),(moonX+.081)*cos(a));
    const point=(u,d,z)=>axis(x,y,u,d,yaw,Z+z);
    const mount=(u,d,z,w,l,h,c,m=7)=>{
     const [cx,cy]=point(u,d,z);
     box(cx-X,cy-Y,w,l,z,h,c,m,yaw);
    };
    const w=r*(rectangular?1.28:1.62),h=r*(rectangular?.965:1.14);
    mount(0,0,.956,.275,.097,.065,slate);
    mount(0,0,1.02,w*2+.041,.065,.032,nickel);
    mount(0,.036,1.024,w*1.7,.01,.009,cyan,18);
    for(const k of [-1,1]){
     mount(k*w,0,1.052,.014,.024,h*2,slate);
     mount(.105*k,0,.086,.029,.038,.894,nickel)
    }
    mount(0,0,1.052+h*2,w*2+.014,.025,.012,nickel);
    const v=(u,z,d=.008)=>point(r*u,d,1.052+h+z*r);
    Q(point(-w,0,1.052),point(w,0,1.052),point(w,0,1.052+2*h),point(-w,0,1.052+2*h),0x52718b,17);
    const trace=(p,q,t=.004,c=cyan)=>B(p,q,t,c,18,4);
    const edge=(S,T,w,h,c=0x356e89)=>Q(v(S,T),v(S+w,T),v(S+w,T+h),v(S,T+h),c,17);
    if(rectangular){
     for(let k of [-1,1]){
      trace(v(-1.26,.941*k),v(1.26,.941*k));
      trace(v(k*1.26,-.932),v(k*1.26,.932),.0026);
      trace(v(k*1.266,.935),v(k*.676,.935),.0066,0x99e9ff)
     }
     for(let i=0;i<3;i++){
      let u=-1.135+i*.811;
      edge(u,.186,.587,.433);
      for(let j=0;j<4;j++)trace(v(u,.633-j*.111),v(u+.238+j*.068,.633-j*.111),.0028)
     }
     for(let i=0;i<20;i++){
      let u=-1.158+.116*i,l=-.375+.132*sin(i*.68);
      trace(v(u,-.708),v(u,l),.0029,i%4?0x56accb:cyan)
     }
    }else{
     for(let j=0;j<4;j++){
      const n=48,R=1-j*.14;
      for(let i=0;i<n;i++){
       const p=(k,d=0)=>v((R+d)*cos(k*tau/n),(R+d)*sin(k*tau/n));
       if((i+j*9)%(14+j)>j+1)trace(p(i),p(i+1),j===1?.0037:.0024,j%2===0?0x4a99bf:cyan);
       if(j===0&&i%2===0)trace(p(i,.036),p(i,i%6===0?.112:.069),.0028);
       if(j===3)withFinish(17,()=>tri(v(0,0),p(i),p(i+1),0x508aab))
      }
     }
     for(let k of [-1,1])trace(v(.976*k,.291),v(1.593*k,.291),.0035)
    }
   }
   controls(-.347,.251,true);
   controls(.203,.21);
   controls(.377,.164);
  }
 },
 {
  site:'mesa', photo:8, title:'Lecture theater',
  eye:[67, 317.42, 3.55], target:[67, 305.1, 3.55], fov:83, shift:0.224, fill:0.92,
  floor:1.205, ceiling:4.35, bounds:[58.9,305.36,75.1,320.02], circle:[67,312,8.1],
  build(api) {
   const {tri,quad,axis,slab,disk,signage,azBeam,withFinish,screenPanel}=api;
   // A radial lecture theater inside Mesa's eastern copper-shell pavilion.
   // All dimensions below are in metres from its common centre.
   const px=67,py=312,floor=1.205,stage=1.465,soffit=4.395;
   const P=(u,v,z)=>[px+u,py+v,z];
   const Q=(a,b,c,d,color,kind=9,l=1)=>withFinish(kind,()=>quad(a,b,c,d,color,l));
   const block3=(x,y,w,d,z,h,c,m=9,a=0,top=c)=>withFinish(m,()=>slab(px+x,py+y,w,d,z,h,c,a,top));
   const line=(a,b,r,c,m=7,n=4)=>withFinish(m,()=>azBeam(a,b,r,c,n));
   const ink=(s,x,y,z,w,h,c=0xecf5ff,a=0)=>signage(s,...P(x,y,z),w,h,a,c);
   const polar=(t,r,z,w=0)=>P(r*sin(t)+w*cos(t),-r*cos(t)+w*sin(t),z);
   const front=(x,y,z,w,h,c,m=9)=>Q(P(x-w/2,y,z-h/2),P(x+w/2,y,z-h/2),P(x+w/2,y,z+h/2),P(x-w/2,y,z+h/2),c,m);
   const floorMat=0xdad8d4,flax=0xd69d71,deskWood=0xecc496,trim=0x392e35,caseColor=0x1f2431;
   const cove=0xffd7a1;
   // Rear and side walls have a continuous acoustic treatment, separated
   // by narrow shadow reveals. The aisles end at the paired timber doors.
   block3(0,.56,18.1,16.36,1.117,floor-1.117,floorMat,9);
   for(let j=0;j<10;j++){
    let x=(j-4.5)*.86;
    block3(x,-7.26,.857,.11,floor,soffit-floor,0xefe3d9,9);
   }
   for(const side of [-1,1]){
    const panel=(u,v,x,y,j,wood=false)=>{
     const a=side*u,b=side*x,w=Math.hypot(x-u,y-v),d=Math.atan2(side*(y-v),x-u);
     const pt=(r,z,k=0)=>P(a+(b-a)*r-k*sin(d),v+(y-v)*r+k*cos(d),z);
     Q(pt(0,floor),pt(1,floor),pt(1,soffit+.16),pt(0,soffit+.16),wood?[0xb47854,0xc08057,0xc88a60][j%3]:[0xe1bca0,0xe8bea1,0xe4b89a][j%3],wood?19:9);
     Q(pt(0,floor,.006),pt(.009/w,floor,.006),pt(.009/w,soffit,.006),pt(0,soffit,.006),wood?0x5a4036:0x946450);
     Q(pt(0,floor,.014),pt(1,floor,.014),pt(1,1.313,.014),pt(0,1.313,.014),0x64483a,19);
     Q(pt(0,4.311,.024),pt(1,4.311,.024),pt(1,4.364,.024),pt(0,4.364,.024),0xffdfb9,18);
     Q(pt(0,4.353,.026),pt(1,4.353,.026),pt(1,4.389,.026),pt(0,4.389,.026),0xffc47c,11);
     if(wood&&j===0)line(pt(.066,1.26,.09),pt(.066,4.39,.09),.041,0x57372a,9);
    };
    for(const [u,v,x,y,n,isWood] of [[4.294,-7.25,6.42,-5.97,5,true],[6.42,-5.97,8.66,-2.04,6,false],[8.66,-2.04,8.66,5.16,9,false],[8.66,5.16,6.57,8.45,6,true],[6.57,8.45,0,8.45,8,false]]){
     for(let j=0;j<n;j++)panel(u+(x-u)*j/n,v+(y-v)*j/n,u+(x-u)*(j+1)/n,v+(y-v)*(j+1)/n,j,isWood);
    }
    for(let y of [-.72,4.15]){
     block3(side*8.602,y,.072,1.654,floor,2.555,trim,9);
     for(let k of [-1,1]){
      block3(side*8.557,y+k*.388,.075,.765,floor,2.495,flax,19);
      block3(side*8.502,y+k*.565,.016,.176,2.43,.99,0x436272,18);
      line(P(8.482*side,y+k*.087,2.19),P(8.482*side,y+k*.087,2.62),.018,0xd5c8b6,7);
     }
     block3(side*8.53,y,.11,.422,3.915,.18,0x185047,9);
     ink('EXIT',side*8.456,y,4,.294,.101,0xcaf7e1,side*pi/2);
    }
   }
   // The ceiling is open in the middle. A continuous perimeter slab
   // bridges the radial blades to the angled walls without covering the well.
   function sector(t,u,r,z,R,Z,c,m=19){
    Q(polar(t,r,z),polar(u,r,z),polar(u,R,Z),polar(t,R,Z),c,m)
   }
   for(let i=0;i<96;i++){
    let t=tau*i/96,u=t+tau/96;
    sector(t,u,5.656,soffit,12.56,soffit,0x966345);
    sector(t,u,5.656,soffit-.086,5.656,soffit+.24,0xe3a06b);
    sector(t,u,5.656,soffit-.086,5.735,soffit-.086,0xf0bf96,18);
    sector(t,u,5.735,soffit-.086,5.735,soffit,0xba865a);
    sector(t,u,5.49,soffit+.024,5.647,soffit+.024,cove,11);
    if(i%4===1){
     const [x,y]=polar(t,6.59,soffit);
     withFinish(9,()=>disk(x,y,.103,.103,soffit-.017,.014,0x543f35,0,0x543f35,10));
     withFinish(18,()=>disk(x,y,.069,.069,soffit-.021,0,0xffe8be,0,0xffe8be,10));
    }
   }
   // Steam-bent ash fins. Each has a radial face and two deeper cheeks.
   // The lamp recess is offset behind the inner tips of the fins.
   const ribs=111,well=2.19,shape=[];
   // Two tangent cubic arcs round both the visible lower return and the
   // upper shoulder. The backing follows the same bend between every fin.
   const bend=(a,b,c,d)=>{
    for(let j=shape.length?1:0;j<=12;j++){
     const t=j/12,v=1-t;
     shape.push(a.map((x,k)=>v**3*x+3*t*v*v*b[k]+3*t*t*v*c[k]+t**3*d[k]));
    }
   };
   bend([5.668,4.328],[4.19,4.33],[4.08,4.36],[3.453,4.871]);
   bend([3.453,4.871],[2.826,5.382],[2.43,5.48],[well,6.55]);
   const ribPoint=(t,j,back,side=0)=>{
    const i=shape[j],prev=shape[Math.max(0,j-1)],next=shape[Math.min(shape.length-1,j+1)];
    const dr=prev[0]-next[0],dz=next[1]-prev[1],len=Math.hypot(dr,dz);
    return polar(t,i[0]+dz*back/len,i[1]+dr*back/len,side*(.027+.005*(1-j/shape.length)));
   };
   for(let k=0;k<ribs;k++){
    const t=k*tau/ribs,u=t+tau/ribs,oak=[0xf7ccaa,0xf6c9a7,0xe9ba9b,0xf4c4a0][(k*11)%4];
    const a=(j,b,v)=>ribPoint(t,j,b,v);
    for(let i=0;i<shape.length-1;i++){
     const glow=i===0;
     Q(a(i,0,-1),a(i,0,1),a(i+1,0,1),a(i+1,0,-1),glow?0xffe5bd:oak,glow?18:19);
     for(let side of [-1,1])Q(a(i,0,side),a(i,.192,side),a(i+1,.192,side),a(i+1,0,side),glow?0xffc888:0xc18461,glow?18:19);
     Q(a(i,.182,0),a(i+1,.182,0),ribPoint(u,i+1,.182),ribPoint(u,i,.182),
       glow?0xed9954:[0x996446,0xa06849,0x925f43][k%3],glow?18:19);
    }
    let j=shape.length-1;
    Q(a(j,0,-1),a(j,0,1),a(j,.184,1),a(j,.184,-1),0x966245,19);
    sector(t,u,well-.012,6.481,well+.21,6.604,0x976144);
    sector(t,u,well-.012,6.481,well-.012,6.553,0xffdd94,18);
    sector(t,u,well-.012,6.553,well-.012,6.907,0xebeef4,9);
   }
   // Deep white roof baffles, glazed circular light well and luminous diffuser.
   withFinish(10,()=>disk(px,py,well,well,6.887,0,0xe4f2ff,0,0xe4f2ff,96));
   withFinish(17,()=>disk(px,py,well,well,6.852,0,0xc8e4f2,0,0xc8e4f2,96));
   for(let k=-3;k<=3;k++){
    const x=k*.506,h=Math.sqrt(well**2-x*x);
    block3(x,0,.041,h*2,6.55,.319,0xdbe1e7,9);
    block3(x,0,.036,h*2,6.543,.009,0x526170,7);
    block3(x,0,.012,h*1.94,6.539,.009,0xf7ffff,18);
   }
   for(let y of [-1.08,0,1.08]){
    const h=Math.sqrt(well**2-y*y);
    block3(0,y,h*2,.018,6.821,.033,0x809cab,7);
   }

   // Recessed multimedia wall, maple stage, rack, confidence monitor,
   // speakers, lectern and an auxiliary table for presentation equipment.
   block3(0,-7.274,8.74,.128,floor,3.27,0xb5937e,9);
   block3(0,-5.76,8.59,2.888,floor,stage-floor,0xbc8567,19,0,0xf4dcc6);
   for(let j=0;j<44;j++){
    const edge=(i,z)=>P(4.295*sin(i*pi/44-pi*.5),-4.319+.564*cos(i*pi/44-pi*.5),z);
    withFinish(19,()=>tri(P(0,-4.321,stage),edge(j,stage),edge(j+1,stage),0xf4dcc6));
    // The stage light is inlaid between two runs of maple.
    Q(edge(j,floor),edge(j+1,floor),edge(j+1,floor+.018),edge(j,floor+.018),0xc78e6d,19);
    Q(edge(j,floor+.035),edge(j+1,floor+.035),edge(j+1,stage),edge(j,stage),0xc78e6d,19);
    Q(edge(j,floor+.018),edge(j+1,floor+.018),edge(j+1,floor+.035),edge(j,floor+.035),0xfcc187,18);
   }
   block3(0,-7.056,6.254,.208,2.079,1.947,caseColor,9);
   front(0,-6.949,3.047,6.133,1.837,0x272c3b,18);
   front(2.119,-6.942,3.023,1.875,1.774,0xdbeeff,18);
   front(0,-6.93,3.876,6.131,.157,0x444c66,18);
   ink('ORBITAL MECHANICS     /     TRAJECTORY SIMULATION',-1.769,-6.919,3.878,2.302,.074);
   ink('MESA     /     ASTRODYNAMICS',2.275,-6.92,3.874,1.267,.065);
   ink('PERIGEE   /   APOGEE',-2.052,-6.929,3.667,1.121,.079);
   ink('TRANSFER ORBIT',-.492,-6.929,3.673,1.077,.079);
   ink('v² = μ (2/r − 1/a)',.671,-6.929,3.491,.756,.112);
   ink('T² = 4π² a³ / μ',.671,-6.929,3.167,.748,.118);
   ink('E = −μ / 2a',.657,-6.929,2.856,.667,.126);
   ink('r = a (1 − e cos E)',.643,-6.929,2.574,.822,.115);
   ink('FLIGHT DYNAMICS',2.005,-6.921,3.665,1.37,.079,0x17263d);
   ink('Orbital position over time',2.09,-6.922,3.45,1.337,.09,0x364255);
   ink('Orbital period',2.07,-6.922,2.53,.891,.081,0x323d53);
   const graph=(x,z,w,h,n,fn,color,thick=.014,y=-6.897)=>{
    function g(k,s){return P(x+w*k/n,y,z+h*fn(k/n)+s*thick*.5)}
    for(let i=0;i<n;i++)Q(g(i,-1),g(i+1,-1),g(i+1,1),g(i,1),color,18)
   };
   for(const [x,z,w,h] of [[-2.81,2.89,1.55,.611],[-2.81,2.245,1.55,.529],[-1.11,2.683,1.22,.854],[1.426,2.73,1.426,.551]]){
    const c=x>1?.0:1,edge=c?0xdfdfdf:0x374b61;
    front(x,-6.925,z+h*.5,.012,h,edge,18);
    front(x+w*.5,-6.925,z,w,.016,edge,18);
    for(let i=0;i<=4;i++){
     front(x+w*.5,-6.924,z+h*i/4,w,.006,edge,18);
     front(x+w*i/4,-6.924,z+h*.5,.005,h,edge,18);
    }
    graph(x,z,w,h,33,t=>.071+.831*t*t,edge,.021);
    graph(x,z,w,h,32,t=>.061+.33*(1-cos(t*10))+.204*t,c?0x7fd4f3:0x963f41,.016,-6.888);
    graph(x,z,w,h,19,t=>.157+.732*t+.09*sin(t*41),c?0xfac394:0x295f79,.014,-6.886);
   }
   ink('VELOCITY    /    TIME',-.522,-6.913,2.407,1.11,.097);
   // Use the curved source display for the rack's miniature confidence monitor.
   // Keep the full-size lecture graphics as sharp, geometric plots and text.
   for(let side of [-1,1]){
    let x=4.18*side;
    block3(x,-6.914,.46,.413,3.122,.881,0x121421,9);
    front(x,-6.699,3.568,.355,.799,0x27242c);
    for(let k=0;k<7;k++)front(x,-6.689,3.249+k*.11,.358,.014,0x17151a);
    front(x,-6.681,3.179,.051,.016,0x79acdf,10);
    // Back-lit emblems in the angled acoustic panels.
    const th=side*1.003,ox=side*7.473,oy=-3.827;
    const logo=(x,z,d=.02)=>axis(px+ox,py+oy,x,d,th,z+3.622);
    const dot=(x,z,d,r,c)=>{
     for(let i=0;i<29;i++){
      const edge=j=>logo(x+r*cos(tau*j/29),z+r*sin(tau*j/29),d);
      withFinish(9,()=>tri(logo(x,z,d),edge(i),edge(i+1),c));
     }
    };
    if(side<0){
     dot(0,0,.014,.347,0x143064);
     for(let i=0;i<24;i++){
      let orbit=j=>logo(.27*cos(tau*j/24)+.114*sin(tau*j/24),-.309*cos(tau*j/24)+.079*sin(tau*j/24),.022);
      line(orbit(i),orbit(i+1),.005,0xc6d5fa,9);
     }
     withFinish(9,()=>tri(logo(-.275,-.221,.028),logo(.431,.263,.028),logo(.245,.049,.028),0xed422a));
     ink('NASA',ox-sin(th)*.046,oy+cos(th)*.046,3.642,.531,.141,0xeff9ff,th);
    }else{
     for(let j=0;j<3;j++){
      let s=1-.102*j,h=.018*j+.02;
      withFinish(9,()=>tri(logo(-s*.323,-s*.356,h),logo(s*.323,-s*.356,h),logo(0,s*.416,h),j===1?0xbdbfc7:0x122337));
     }
     withFinish(18,()=>{for(let k of [-1,1])tri(logo(-.181*k,-.152,.079),logo(0,.269,.079),logo(0,-.036,.079),k===1?0xeff2f6:0x8092b1)});
     ink('SPACE FORCE',ox-sin(th)*.088,oy+cos(th)*.088,3.38,.423,.063,0xeeeae3,th);
    }
   }
   block3(1.927,-4.82,.729,.55,stage,.041,0x443530);
   block3(1.927,-4.82,.685,.503,stage+.041,1.019,0xe3ae80,19);
   block3(1.927,-4.82,.815,.656,stage+1.06,.054,deskWood,19);
   block3(1.92,-4.89,.471,.34,2.581,.026,caseColor);
   block3(1.92,-4.749,.462,.038,2.593,.218,caseColor,9);
   line(P(2.183,-4.816,2.593),P(2.219,-4.983,2.883),.014,trim);
   line(P(2.219,-4.983,2.883),P(2.188,-5.051,2.929),.021,caseColor);
   block3(3.118,-5.615,.757,.739,stage,.874,0x2c2830,9,0,0x4b484a);
   for(let i=0;i<5;i++){
    let h=stage+.166+i*.146;
    front(3.118,-5.231,h,.66,.122,i%2?0x383440:0x131b26);
    front(3.078,-5.222,h,.396,.046,0x406190,18);
    front(3.381,-5.218,h,.039,.026,0x93bafa,10);
   }
   block3(3.08,-5.574,.065,.073,stage+.869,.262,caseColor);
   block3(3.08,-5.555,.48,.068,stage+1.01,.301,caseColor);
   front(3.08,-5.507,stage+1.166,.422,.256,0x2b374b,18);
   for(let k=0;k<4;k++)front(3.08,-5.50,stage+1.21-.043*k,.33,.012,0x9fd6f4,18);
   screenPanel('plates/az/az13.webp',[
    P(2.874,-5.493,2.754),P(3.286,-5.493,2.754),P(3.286,-5.493,2.51),P(2.874,-5.493,2.51)
   ],[[504,530],[685,535],[685,639],[504,643]].map(([x,y])=>[x/1400,y/905]));
   block3(-2.899,-5.805,1.66,.57,stage+.695,.053,0xd8b794,19);
   for(let j of [-1,1]){
    line(P(-2.89+j*.547,-5.81,stage),P(-2.89+j*.547,-5.81,stage+.698),.037,0x494854);
    block3(-2.89+j*.547,-5.81,.079,.548,stage,.061,caseColor,7);
    block3(-2.825+j*.245,-5.81,.307,.22,stage+.749,j===1?.013:.083,j===1?0xe7e5db:caseColor,9);
   }

   // Concentric terraces follow the arc of the stage. Stepped aisles
   // separate each half of the hall from the side walls and each other.
   const cy=-4.82;
   const fan=(t,r,z,w=0)=>P(r*sin(t)+w*cos(t),cy+r*cos(t)-w*sin(t),z);
   for(let j=0;j<4;j++){
    const r=3.66+j*1.421,z=floor+j*.235,n=[4,6,8,9][j];
    const start=Math.asin([.765,.784,.825,.974][j]/r),end=[1.256,1.312,1.286,1.159][j];
    for(let i=0;i<56;i++){
     const a=(i/28-1)*1.278,b=((i+1)/28-1)*1.278;
     let l=r-.441,h=r+1.011;
     if(j!==0){
      Q(fan(a,l,z),fan(b,l,z),fan(b,h,z),fan(a,h,z),0xd3d0cc);
      Q(fan(a,l,z),fan(b,l,z),fan(b,l,z-.236),fan(a,l,z-.236),0xb5967b,19);
      Q(fan(a,l+.015,z+.005),fan(b,l+.015,z+.005),fan(b,l+.044,z+.005),fan(a,l+.044,z+.005),0x958475);
      if(i===27||i===28)Q(fan(a,l-.008,z-.096),fan(b,l-.008,z-.096),fan(b,l-.008,z-.116),fan(a,l-.008,z-.116),0xfbc383,18);
     }
    }
    for(let side of [-1,1]){
     const angle=i=>side*(start+i*(end-start)/n),level=z;
     
     for(let i=0;i<n;i++){
      const t=angle(i+.5),a=angle(i),b=angle(i+1);
      const lift=Math.max(0,i-2)*(j*.029),z=level+lift,h=z+.751;
      // Keep the outer seats level on low radial plinths.
      if(lift>0){
       const lo=r-.432,hi=r+.972;
       for(let k=0;k<4;k++){
        const A=a+(b-a)*k/4,B=a+(b-a)*(k+1)/4;
        Q(fan(A,lo,z),fan(B,lo,z),fan(B,hi,z),fan(A,hi,z),0xd6d4d1);
        for(let r of [lo,hi])Q(fan(A,r,level),fan(B,r,level),fan(B,r,z),fan(A,r,z),0xb5967b,19)
       }
       for(let angle of [a,b])Q(fan(angle,lo,level),fan(angle,hi,level),fan(angle,hi,z),fan(angle,lo,z),0xab8064,19)
      }
      const pose=(u,v,w)=>fan(t,r+v,z+w,u);
      const at=(u,v,w,d,s,H,col,m=9)=>{let [X,Y,Z]=pose(u,v,s);block3(X-px,Y-py,w,d,Z,H,col,m,-t)};
      const run=(p,q,R,H,c,m)=>Q(fan(a,p,q),fan(b,p,q),fan(b,R,H),fan(a,R,H),c,m);
      run(r-.306,h,r+.291,h,deskWood,19);
      run(r-.306,h-.058,r+.291,h-.058,0x775340,19);
      run(r+.291,h,r+.291,h-.058,0xb27851,19);
      run(r-.306,h,r-.306,h-.058,0xc48e60,19);
      run(r-.286,h-.058,r-.286,z+.189,0xcc9169,19);
      run(r-.281,h+.001,r-.281,h+.059,0x946243,19);
      run(r-.306,h+.055,r-.281,h+.059,0xedbf93,19);
      for(let u of i===0?[a,b]:[b]){
       const [X,Y]=fan(u,r,0);
       block3(X-px,Y-py,.058,.592,z,.717,0xd59b70,19,-u,deskWood);
      }
      at(0,.557,.469,.465,.393,.064,0x665248,9);
      at(0,.554,.455,.421,.455,.045,0x9e8a78,9);
      at(0,.563,.078,.076,0,.395,0x584841,7);
      at(0,.562,.381,.374,0,.028,0x3a3740,7);
      at(0,.779,.396,.065,.428,.381,0xb07b54,19);
      at(0,.767,.437,.061,.74,.212,0xebbb90,19);
      if(j===0||i%3===0)at(0,.743,.381,.04,.641,.264,0x755649);
      // Hinged laptops with display surrounds, trackpad and keyboard,
      // interspersed with paper notebooks, pens and table cable glands.
      const laptop=(i+3*j+side)%5!==1||i===0;
      if(laptop){
       const b=.183,c=.222,d=.093;
       at(0,.029,.371,.259,.756,.017,0x73787e,7);
       at(0,.153,.141,.056,.773,.003,0xaaa9a8,7);
       at(0,.022,.325,.14,.773,.002,caseColor);
       for(let g=0;g<4;g++)at(0,-.032+.029*g,.305,.007,.776,0,g?0x535864:0x75777c,9);
       const screen=(x,v,offset=0)=>pose(x,-.102-d*v+offset,.765+v*c);
       const rectOn=(l,k,w,h,color,offset,m=18)=>Q(screen(l,k,offset),screen(l+w,k,offset),screen(l+w,k+h,offset),screen(l,k+h,offset),color,m);
       rectOn(-b,0,2*b,1,0x1a1c24,0,9);
       rectOn(-b+.012,.085,2*b-.024,.854,[0xc0e3ff,0xe7edf0,0xcfe4f5][(i+j)%3],.005);
       rectOn(-b+.012,.866,2*b-.024,.072,0x59718b,.007);
       for(let k=0;k<3;k++)rectOn(-.163+k*.012,.887,.007,.025,[0xd78e7d,0xeddba3,0x9bd6cd][k],.008);
       rectOn(-.08,.883,.166,.031,0xabbccb,.008);
       const mode=(i+j+side+2)%5;
       if(mode===0||mode===3){
        // Detail views of charts on the lecture display.
        const crop=mode===0?[[510,539],[693,543],[692,634],[510,634]]:[[799,539],[889,535],[889,610],[799,610]];
        screenPanel('plates/az/az13.webp',[
         screen(-.161,.85,.011),screen(.162,.85,.011),screen(.162,.115,.011),screen(-.161,.115,.011)
        ],crop.map(([x,y])=>[x/1400,y/905]))
       }else{
        rectOn(-.117,.12,.241,.712,0xf0f5f9,.008);
        rectOn(-.096,.724,.108,.039,0x4c6988,.01);
        for(let k=0;k<8;k++)rectOn(-.096,.654-k*.059,k%3===2?.126:.185+.015*cos(k*3),.009,0x90a3b8,.01);
        if(mode===2){
         rectOn(-.011,.413,.121,.237,0xc6dde9,.012);
         for(let k=0;k<6;k++)rectOn(-.005+k*.019,.427,.011,.121+.085*sin(k*1.314),0x517296,.014)
        }
       }
       // Lid, camera, hinges and individually separated keyboard rows.
       rectOn(-b,0,2*b,1,0x4f515e,-.011,7);
       rectOn(-.027,.446,.054,.126,0xa3b0b6,-.014,7);
       rectOn(-.005,.969,.01,.018,0x738caa,.009,7);
       for(let k of [-1,1]){
        Q(screen(k*b,0,-.011),screen(k*b,1,-.011),screen(k*b,1,0),screen(k*b,0,0),0x424451,7);
        at(.141*k,-.106,.061,.035,.766,.022,0x51505e,7)
       }
       Q(screen(-b,1,-.011),screen(b,1,-.011),screen(b,1,0),screen(-b,1,0),0x494c57,7);
       if(j>1&&i<3)for(let k=0;k<12;k++)at(-.136+k*.0247,.021,.0019,.132,.7765,.001,0x24242e,9);
      }else{
       at(0,.016,.347,.292,.752,.021,0x563832,9);
       at(0,.021,.331,.28,.773,.008,0xe4ddcc,9);
      }
      at(.311,-.116,.091,.052,.752,.004,0x917762,7);
      if((i+j)%4===1)at(.269,.152,.093,.176,.752,.014,0x1c242d,9);
      else if(j>=2&&i%3===0)line(pose(-.23,.115,.765),pose(-.325,.011,.765),.008,0x22384a);
     }
    }
   }
   // The rear landing continues to the doors behind the observer.
   block3(0,6.168,13.99,4.648,floor,.697,0xb69678,19,0,0xd6d4d2);

   const landing=floor+.697;
   // Landing, acoustic battens and the glazed crossover door behind the aisle.
   block3(0,8.302,2.392,.103,landing,2.129,trim,7);
   block3(0,8.201,.669,.118,4.074,.169,0x20473e);
   ink('EXIT',0,8.133,4.163,.338,.09,0xd0f8dd,pi);
   for(let k of [-1,1]){
    const x=k*.556;
    block3(x,8.23,1.094,.083,landing,2.062,0xbc805c,19);
    block3(x,8.188,1.067,.036,landing+.03,1.995,flax,19);
    block3(x,8.159,1.009,.022,landing+.041,.097,0x7d695e,7);
    block3(x+.179*k,8.159,.339,.047,landing+.835,1.038,0x352c35,7);
    block3(x+.179*k,8.124,.289,.017,landing+.86,.992,0x426071,13);
    block3(.136*k,8.143,.062,.076,landing+.695,.477,0x825740,7);
    line(P(.136*k,8.086,landing+.699),P(.136*k,8.086,landing+1.169),.02,0xc7b5a5,7,8);
    block3(k*3.891,8.366,5.327,.099,landing,2.338,0x6e493d,19);
    block3(k*3.891,8.236,5.338,.059,landing+.053,.078,0x805940,19);
    block3(k*3.891,8.219,5.338,.041,landing+.144,.015,0xf1b371,18);
    for(let j=0;j<49;j++){
     const u=k*(1.269+.108*j);
     block3(u,8.269,.059,.128,landing+.125,2.18,[0xd19771,0xc9906d,0xc78963,0xe4a67d][j%4],19)
    }
    // The steps return from the gallery to the lower side doors.
    for(let j=0;j<4;j++){
     const u=k*(7.134+.262*j),z=landing-.143*(j+1);
     block3(u,4.395,.265,1.095,floor,z-floor,0xa58269,19,0,0xd6d4d2);
     block3(u+k*.106,4.395,.022,.991,z,.005,0xe5af76,18);
    }
    for(let y of [3.961,4.904]){
     for(let j of [0,1])line(P(k*(6.991+.936*j),y,landing-.554*j),P(k*(6.991+.936*j),y,landing+.826-.554*j),.021,0x82695c,7,8);
     line(P(k*6.973,y,landing+.831),P(k*7.982,y,landing+.243),.028,0x936f56,19,8);
     line(P(k*6.976,y,landing+.469),P(k*7.937,y,landing-.089),.014,0xa99182,7)
    }
    for(let j=0;j<3;j++){
     const x=k*(2.242+j*1.517);
     withFinish(7,()=>disk(px+x,py+7.699,.119,.119,soffit-.025,.014,trim,0,trim,12));
     withFinish(18,()=>disk(px+x,py+7.699,.091,.091,soffit-.029,0,cove,0,cove,12))
    }
   }
  }
 },
];
