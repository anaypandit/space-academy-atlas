// The curved dormitory bay in Penn State's Pittsburgh submission.
// Coordinates, the unseen entry wall and the hillside beyond the tram are
// estimated from the perspective of the published room. Dimensions in metres.
const {sin, cos, hypot, PI} = Math, TAU = 2 * PI;
export const rooms = [{
  site:'pittsburgh', photo:36, title:'Shared dorm room',
  eye:[0,0,1.35], target:[0,-4.08,1.35], fov:71.8, portraitFov:105, shift:-.085,
  fill:1.12, floor:0, ceiling:2.69, bounds:[-1.72,-3.29,2.31,2.16],
  build(api) {
    const {tri,quad,rect,connect,slab,axis,disk,azBeam,signage,withFinish,screenPanel,rnd} = api;
    const finish = (m,draw)=>withFinish(m,draw);
    const face = (a,b,c,d,col,m=9)=>finish(m,()=>quad(a,b,c,d,col));
    const triangle = (a,b,c,col,m=9)=>finish(m,()=>tri(a,b,c,col));
    const beam = (a,b,r,c,m=9,n=6)=>finish(m,()=>azBeam(a,b,r,c,n));
    const box = (x,y,w,d,z,h,c,m=9,a=0,top=c)=>finish(m,()=>{
      slab(x,y,w,d,z,h,c,a,top);
      if(h>0)quad(...rect(x,y,w,d,a,z),c)
    });
    const add = (p,q,k=1)=>[p[0]+k*q[0],p[1]+k*q[1],p[2]+k*q[2]];
    const diff = (p,q)=>add(p,q,-1);
    const mix = (p,q,k)=>add(p,diff(q,p),k);
    const unit = p=>p.map(v=>v/hypot(...p));
    const cross = ([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
    const point = (x,y,z)=>[x,y,z];
    const shape = (rows,col,map=point,n=12,m=9,exponent=1)=>finish(m,()=>{
      let last;
      const curve=t=>exponent===1?t:Math.sign(t)*Math.abs(t)**exponent;
      for(const [z,rx,ry,dx=0,dy=0,tint=col] of rows){
        const loop=Array.from({length:n},(_,i)=>{
          const a=i*TAU/n;
          return map(dx+rx*curve(cos(a)),dy+ry*curve(sin(a)),z,a)
        });
        if(last)connect(last,loop,tint);
        last=loop
      }
    });
    const bulb = (p,w,d,h,c,n=10,m=9,exponent=1)=>{
      const rows=[];
      const unitPow=t=>Math.sign(t)*Math.abs(t)**exponent;
      for(let i=0;i<=6;i++){
        const a=PI*(i/6-.5),s=i===0||i===6?0:unitPow(cos(a));
        rows.push([p[2]+h*unitPow(sin(a)),w*s,d*s,p[0],p[1]])
      }
      shape(rows,c,point,n,m,exponent)
    };
    const taper = (a,b,rows,c,m=9,n=10)=>{
      const axis=unit(diff(b,a)),side=unit(cross(axis,Math.abs(axis[2])>.96?[1,0,0]:[0,0,1])),normal=cross(axis,side);
      shape(rows,c,(x,y,t)=>add(add(mix(a,b,t),side,x),normal,y),n,m)
    };
    const tube = (a,b,r,c,m=9,n=10)=>taper(a,b,[[0,0,0],[0,r,r],[1,r,r],[1,0,0]],c,m,n);
    const rail = (pts,r,c,m=9,n=5)=>{
      for(let j=1;j<pts.length;j++)beam(pts[j-1],pts[j],r,c,m,n)
    };
    const sample = list=>list[Math.floor(rnd()*list.length)];
    const oak=0xc59467,oakLight=0xe1b78c,oakDark=0x956344,wood=0xb77d50;
    const warm=0xf2e9d7,navy=0x182540,gold=0xe5ae4b,rim=0x463d39,frame=0x2e2829;
    const carbon=0x1d2029,steel=0x85888c,blue=0x334669,ice=0xe1edff;
    const H=2.69,left=-2.14,right=2.813,back=2.616;
    const edge=x=>-4.134+.071*(x+.42)**2;
    const sill=(x,z,y=0)=>[x,edge(x)+y,z];
    // The glazing is faceted between the wide structural mullions. Both
    // faces of the roof and the edge of the concrete floor follow the curve.
    const posts=[left,-1.709,-.53,.771,2.016,right];
    box((left+right)/2,back+.06,right-left+.26,.12,-.142,H+.354,0xd2bca6);
    for(const x of [left-.048,right+.048]){
      const a=edge(x)-.038;
      box(x,(back+a)/2,.099,back-a,-.134,H+.244,0xe3d3be);
      box(x===left-.048?x+.073:x-.073,(back+a)/2,.073,back-a,0,.088,0x815d43,19);
    }
    for(let k=0;k<posts.length;k++){
      const x=posts[k],a=Math.atan(.142*(x+.42));
      box(x,edge(x),.087,.153,-.112,H+.222,frame,7,a);
      box(x,edge(x)+.079,.059,.016,.041,H-.056,rim,7,a);
      box(x-.028,edge(x)+.09,.009,.016,.079,H-.138,0x756c62,7,a);
      if(!k)continue;
      const u=posts[k-1];
      for(let j=0;j<6;j++){
        const s=u+(x-u)*j/6,t=u+(x-u)*(j+1)/6;
        const run=(z,Z,d,D,c,m=9)=>face(sill(s,z,d),sill(t,z,d),sill(t,Z,D),sill(s,Z,D),c,m);
        face(sill(s,0),sill(t,0),[t,back,0],[s,back,0],0xb9aa9c);
        face(sill(s,H),sill(t,H),[t,back,H],[s,back,H],j%4===2?0xb79f8c:0xb9a18e,19);
        run(.04,H-.028,.002,.002,0x849cb3,17);
        run(-.114,.098,.079,.079,rim,7);
        run(.097,.097,.079,-.163,0x735d4c,7);
        run(.079,.084,.082,.082,0xcab9a6,7);
        run(H-.065,H+.112,.077,.077,frame,7);
        run(H-.067,H-.067,.077,-.185,rim,7);
        run(H-.057,H-.049,.08,.08,0x665341,7);
        run(H-.049,H-.119,-.064,-.108,0x6d5846,7);
        run(H-.118,H-.118,-.107,-.842,0xc0a78e,19);
        run(H-.121,H+.101,-.842,-.842,0x93816a);
        run(.012,.012,0,-.317,0xa79479);
        run(.012,-.232,-.317,-.317,0x9b8065)
      }
    }
    // Thin construction joints give the exposed slab a readable scale.
    for(const x of [-1.39,-.407,.71,1.971])box(x,(back+edge(x))/2,.004,back-edge(x),H-.002,.001,0x836e5e);
    for(const y of [-2.79,-1.22,.341,1.928])box(.33,y,4.94,.004,H-.0025,.002,0x9b806a);
    // Polished concrete flags, rug, bound hem and woven crossing threads.
    for(let j=0;j<7;j++){
      const x=-2.116+.748*j;
      box(x,-.334,.004,5.884,.001,.001,0x948778)
    }
    for(let j=0;j<8;j++)box(.337,-3.211+j*.776,4.949,.004,.001,.001,0xa09184);
    box(.08,-1.365,2.501,3.656,.003,.014,0x625047);
    box(.08,-1.365,2.478,3.632,.017,.001,0x7b675b);
    for(let j=0;j<82;j++)box(-1.137+j*.03,-1.365,.004,3.614,.0182,0,j%4===0?0x62534e:0x877364);
    for(let j=0;j<132;j++)box(.08,-3.158+j*.0273,2.443,.004,.0183,0,j%3===0?0x635550:0x938274);
    for(let j=0;j<3;j++)for(let s of [-1,1]){
      box(.08+s*(1.17+j*.022),-1.365,.005,3.591,.0184,0,0x4c413c);
      box(.08,-1.365+s*(1.724+j*.022),2.395,.007,.0186,0,0x594a42)
    }
    // Bright raked sunlight between the four deep window uprights.
    for(const [l,r] of [[-1.612,-.61],[-.447,.701],[.856,1.788]]){
      const corner=(x,y,z)=>[x-.446*(y+3.518),y,z];
      face(corner(l,-3.907,.004),corner(r,-3.907,.004),corner(r,-3.196,.004),corner(l,-3.196,.004),0xe4d5c0)
    }
    for(const [l,r] of [[-.991,-.508],[-.406,.39],[.58,1.294]]){
      const stripe=(x,y,z)=>[x-.407*(y+3.181),y,z];
      const d=l<-.9?-2.805:l<0?-1.463:-.57;
      face(stripe(l,-3.176,.0189),stripe(r,-3.176,.0189),stripe(r,d,.0189),stripe(l,d,.0189),0xbda48b);
      for(let i=0;i<34;i++){
        const y=-3.17+(d+3.179)*i/34;
        face(stripe(l,y,.019),stripe(r,y,.019),stripe(r,y+.006,.019),stripe(l,y+.006,.019),i%3===0?0x9d8573:0xcdba9f)
      }
    }

    function bed(x,head,facing){
      const loc=(u,v,z)=>[x+u,head+facing*v,z];
      const timber=(u,v,w,d,z,h,c=oak)=>box(x+u,head+facing*v,w,d,z,h,c,19);
      const inward=-Math.sign(x);
      timber(0,1.034,.978,2.075,.049,.329,oakDark);
      timber(0,1.034,1.016,2.083,.354,.074,oak);
      timber(0,-.027,1.047,.074,.04,1.141,wood);
      timber(0,-.018,.989,.102,.077,1.053,oakLight);
      timber(0,.025,.97,.033,.646,.459,0x976649);
      for(const k of [-1,1])for(const v of [.042,2.039])timber(k*.461,v,.085,.086,.004,.411,wood);
      for(let j=0;j<3;j++){
        const v=.386+.652*j;
        timber(.491*inward,v,.036,.642,.059,.276,j%2===0?oakLight:oak);
        timber(.515*inward,v,.019,.109,.299,.019,oakDark);
        beam(loc(.535*inward,v-.055,.304),loc(.535*inward,v+.055,.304),.007,rim,7)
      }
      // Fitted sheet curves over a sprung mattress and hangs below the rail.
      bulb(loc(0,1.039,.544),.505,1.037,.128,0xebe5d8,22,9,.213);
      const fabric=(u,v,sag,wave)=>{
        const edge=Math.max(0,Math.abs(u)-.436);
        const fold=.011*sin(v*31+u*3.1)+.008*sin(v*63+.7*cos(u*12));
        return loc(u+Math.sign(u)*Math.min(.023,edge*.14)*sin(24*v),v,
          sag+wave*fold-16.3*edge*edge+.008*sin(u*9+v*.9))
      };
      const cover=(from,to,z,w,tiers,tint,border)=>{
        const cols=24;
        const p=(i,j)=>{
          const t=i/cols,u=w*Math.sin((t-.5)*PI),v=from+(to-from)*j/tiers;
          const a=fabric(u,v,z,1);
          const puff=.016-.011*Math.cos((t*10+3)*TAU)-.006*Math.cos(j*.5*PI);
          a[2]+=puff*(1-Math.min(1,Math.abs(u/.5)**6))-.019*Math.max(0,3-j);
          return a
        };
        for(let j=0;j<tiers;j++)for(let i=0;i<cols;i++){
          const c=border&&(j===tiers-6||j===tiers-4)?gold:border&&j===tiers-5?0xb57b3a:tint;
          const a=p(i,j),b=p(i+1,j),d=p(i,j+1),e=p(i+1,j+1);
          face(a,b,e,d,c);
          if(j===0||j===tiers-1){
            const u=j===0?a:d,v=j===0?b:e;
            face(u,v,add(v,[0,0,-.042]),add(u,[0,0,-.042]),tint)
          }
          if(i===0||i===cols-1){
            const u=i===0?a:b,v=i===0?d:e;
            face(u,v,add(v,[0,0,-.022]),add(u,[0,0,-.022]),tint)
          }
        }
      };
      cover(.112,2.069,.682,.551,23,0xf4f0e8,false);
      cover(.339,2.039,.723,.579,41,navy,true);
      // Fine quilt channels, side piping and a turned gold stripe.
      for(let i=0;i<13;i++){
        const u=(i/12-.5)*.901;
        const pts=Array.from({length:24},(_,j)=>fabric(u,.443+1.567*j/23,.745,1));
        rail(pts,.0023,0x46526e,9,4)
      }
      for(let j=0;j<20;j++){
        const v=.431+j*.0824,t=j%3===0?0x1f2f51:0x273655;
        const pts=Array.from({length:12},(_,k)=>fabric(inward*(.43+.154*k/11),v,.739,1));
        rail(pts,.003,t,9,4)
      }
      for(let j=0;j<4;j++){
        const v=(facing>0?.949:1.724)+j*.039;
        const pts=Array.from({length:37},(_,k)=>fabric(.581*sin(PI*(k/36-.5)),v,.747,1));
        rail(pts,.007,gold,9,4)
      }
      // Pillow sections taper at the seams and lean back against the headboard.
      function pillow(u,v,h,w,r,c,lean){
        const map=(a,b,z)=>loc(u+a,v+b+lean*(h-z),z+.011*Math.cos(9*a));
        shape([[h-r,0,0],[h-r*.963,w*.904,.036],[h-r*.757,w*.974,.086],[h-.056,w,.12],
          [h+.049,w,.122],[h+r*.76,w*.96,.091],[h+r*.981,w*.88,.037],[h+r,0,0]],c,map,18,9,.435);
        for(let k of [-1,1]){
          const p=Array.from({length:13},(_,j)=>{
            const a=(j/12-.5)*2;
            return map(w*a*.904,.046,h+k*r*(.911+.09*a*a))
          });
          rail(p,.004,c===gold?0xffcf66:0xe3d6c6,9,4)
        }
      }
      pillow(0,.154,.922,.463,.222,0xe1dbd1,.263);
      pillow(-.209,.266,.859,.226,.177,gold,.231);
      pillow(.208,.284,.87,.239,.188,navy,.187);
    }
    bed(2.213,-3.314,1);
    bed(-1.529,.178,-1);

    // Entry, reading lights and the two residents' maple wardrobes.
    box(.167,2.567,1.159,.076,0,2.292,rim);
    box(.167,2.511,1.032,.067,.009,2.217,oak,19);
    for(let j=0;j<5;j++)box(.169,2.465,1.013,.017,.289+j*.423,.009,wood,19);
    box(.537,2.444,.067,.055,.882,.235,steel,7);
    beam([.537,2.389,1.036],[.382,2.389,1.036],.02,rim,7,8);
    for(const s of [-1,1]){
      const cx=s===-1?-1.171:1.689;
      box(cx,2.219,1.382,.714,0,2.52,oakDark,19);
      for(let j=0;j<2;j++){
        box(cx+(j-.5)*.677,1.829,.669,.065,.084,2.389,j===0?wood:oak,19);
        box(cx+(j-.5)*.139,1.754,.023,.072,.83,.743,rim,7);
        box(cx+(j-.5)*.67,1.786,.659,.023,2.019,.013,oakDark,19)
      }
      box(cx,1.803,1.349,.063,2.494,.024,0xffdfa2,18);
      const tableY=s<0?.58:-.786;
      box(cx,tableY,.614,.452,.074,.352,oakDark,19);
      box(cx,tableY,.639,.486,.421,.052,oakLight,19);
      for(let i=0;i<3;i++)box(cx,tableY+.004,.294,.202,.474+.044*i,.041,[blue,warm,0xa87448][i],9,.035*i);
      const arm=[[cx+.15,tableY-.117,.488],[cx+.15,tableY-.117,.74],[cx-.035,tableY-.103,.933]];
      rail(arm,.014,carbon,7,8);
      tube([cx-.021,tableY-.103,.932],[cx-.041,tableY-.034,.851],.074,carbon,7,12);
      tube([cx-.041,tableY-.034,.852],[cx-.042,tableY-.029,.841],.065,0xffdfab,18,12);
      finish(18,()=>disk(cx,.964,.101,.101,H-.034,.001,0xffe0b1,0,0xffdeb2,18));
    }
    // A second desk occupies the return beside the wardrobe. Its shallow
    // shelves and framed astronomy prints are visible when the camera turns.
    {
      const y=.637;
      box(2.454,y,.71,1.451,.708,.061,oak,19,0,oakLight);
      for(const s of [-1,1])box(2.471,y+s*.668,.632,.064,.012,.715,wood,19);
      box(2.714,y,.071,1.339,.595,.113,oakDark,19);
      box(2.618,y,.354,1.527,1.881,.053,oak,19);
      box(2.482,y,.028,1.372,1.868,.018,0xffedca,18);
      for(let j=0;j<9;j++){
        const h=.192+.084*sin(j*.8),b=y-.51+j*.053;
        box(2.669,b,.203,.048,1.936,h,[navy,0x9c5c40,warm,0x918979][j%4]);
        box(2.565,b,.009,.041,1.956,.011,gold)
      }
      bulb([2.673,y+.415,2.051],.106,.103,.124,0x778c99,12,9,.477);
      for(let j=0;j<14;j++){
        const a=j*TAU/14,p=[2.673,y+.415,2.146],q=add(p,[.136*cos(a),.138*sin(a),.217+.128*sin(j*2)]);
        beam(p,q,.003,0x5b6a2a,2,4);
        const v=add(mix(p,q,.757),[.033,.021,-.016]);
        triangle(mix(p,q,.418),v,q,0x5d6d36,2);
        triangle(mix(p,q,.36),add(v,[-.065,-.035,.011]),q,0x798239,2)
      }
      box(2.651,y,.093,.073,.769,.425,0x333944,7);
      box(2.629,y,.168,.302,.771,.018,steel,7);
      box(2.586,y,.04,.71,.912,.439,carbon,7);
      box(2.563,y,.008,.674,.936,.392,0x192c47,18);
      const glass=(t,h)=>[2.549,y+t,1.133+h];
      for(let j=0;j<18;j++)for(let k=0;k<5;k++){
        const u=-.311+j*.035;
        beam(glass(u,-.169+k*.076),glass(u+.009,-.169+k*.076),.001,0x637690,18,4)
      }
      for(let j=0;j<3;j++){
        const orbit=(i)=>glass(.221*cos(i*TAU/35),(.151-.03*j)*sin(i*TAU/35)+.064*cos(i*TAU/35+j*.56));
        for(let i=0;i<35;i++)beam(orbit(i),orbit(i+1),.0019,j%2?gold:0x81cddc,18,4)
      }
      bulb(glass(0,0),.012,.074,.074,0x5794ad,12);
      box(2.306,y,.173,.434,.77,.017,carbon);
      for(let j=0;j<5;j++)box(2.251+.029*j,y,.021,.414,.789,.002,0x4b4e56);
      bulb([2.324,y-.313,.791],.048,.035,.023,carbon,8);
      for(let j=0;j<3;j++)box(2.387,y+.488,.196,.171,.771+.018*j,.017,[warm,navy,oakLight][j],9,j*.11);
      beam([2.336,y+.389,.828],[2.359,y+.554,.833],.005,blue);
      box(1.952,y,.096,.092,.072,.316,steel,7);
      bulb([1.952,y,.419],.22,.212,.062,0x2f3b53,12,9,.539);
      for(let j=0;j<5;j++){
        const a=j*TAU/5;
        beam([1.952,y,.117],[1.952+.248*cos(a),y+.248*sin(a),.026],.021,frame,7)
      }
      for(let s of [-1,1])rail([[1.961,y+s*.141,.401],[1.762,y+s*.174,.416],[1.702,y+s*.174,.859]],.013,steel,7);
      bulb([1.708,y,.734],.053,.203,.197,0x28354c,12,9,.618)
    }
    function lunarPrint(y,z,phase){
      const x=left+.068,wall=(u,v,d=0)=>[x+.031+d,y-u,z+v];
      box(x-.026,y,.066,1.227,z-.398,.796,oakDark,19);
      box(x+.016,y,.011,1.176,z-.368,.736,warm);
      box(x+.027,y,.006,1.099,z-.331,.662,navy);
      for(let j=0;j<69;j++){
        const p=wall(sin(2.177*j)*.514,cos(j*.699)*.297,.003);
        triangle(p,add(p,[0,.003,0]),add(p,[0,.001,.006]),0xffedcc)
      }
      for(let j=-2;j<=2;j++){
        const u=j*.204;
        for(let i=0;i<23;i++){
          const orbit=(k,d,c=1)=>wall(u+.082*c*cos(k*TAU/23),.082*sin(k*TAU/23),d);
          triangle(wall(u,0,.003),orbit(i,.003),orbit(i+1,.003),0x34445b);
          const A=i*TAU/23,B=A+TAU/23;
          const shade=(a,f)=>wall(u+.082*f*Math.abs(cos(a)),.082*sin(a),.009);
          if(cos((A+B)*.5)>0)face(shade(A,1),shade(A,-.49*j),shade(B,-.49*j),shade(B,1),j===0?0xf1c667:0xded8c8)
        }
      }
      for(let s of [-1,1])beam(wall(-.471,.229*s,.005),wall(.471,.229*s,.005),.002,0xc7a35f,7);
      signage(phase,...wall(0,.161,.012),.424,.039,-PI/2,0xf3d69a)
    }
    lunarPrint(-.421,1.724,'LUNAR PHASES');
    // Recessed maple study bay with a shelf light, drawers and a return.
    box(-2.067,-2.911,.142,1.772,0,2.565,wood,19);
    box(-1.937,-3.659,.382,.322,0,2.527,oak,19);
    box(-1.846,-3.482,.18,.035,.095,2.417,0xb88356,19);
    box(-1.744,-3.483,.026,.032,1.017,.204,0x6f4c38,7);
    box(-1.979,-2.727,.077,1.406,.733,1.805,0xc5996a,19);
    for(const z of [1.431,1.909,2.49]){
      box(-1.856,-2.737,.331,1.502,z,.043,oak,19,0,oakLight);
      box(-1.681,-2.737,.022,1.482,z+.005,.029,oakDark,19);
      if(z<2.2)box(-1.72,-2.732,.028,1.369,z-.013,.014,0xffd194,18)
    }
    box(-1.692,-2.791,.917,1.511,.703,.061,oak,19,0,oakLight);
    box(-1.703,-3.439,.684,.21,.019,.683,wood,19);
    box(-1.796,-2.282,.553,.406,.044,.636,oakDark,19);
    for(let j=0;j<3;j++){
      box(-1.514,-2.289,.033,.392,.057+.196*j,.19,oak,19);
      beam([-1.48,-2.339,.159+.196*j],[-1.48,-2.238,.159+.196*j],.009,frame,7)
    }
    // The laptop faces the desk chair. Only the orbit plot
    // on its display uses the small matching part of the published image.
    {
      const x=-1.638,y=-2.601,angle=-.759;
      const local=(u,v,z)=>axis(x,y,u,v,angle,z);
      const part=(u,v,w,d,z,h,c,m=9)=>{
        const [X,Y]=local(u,v,z);box(X,Y,w,d,z,h,c,m,angle)
      };
      const view=(u,t,k=0)=>local(u,-.113-.076*t+k,.789+.261*t);
      const plane=(u,v,w,h,k,c,m)=>face(view(u,v,k),view(u+w,v,k),view(u+w,v+h,k),view(u,v+h,k),c,m);
      part(0,0,.429,.281,.766,.019,0x545457,7);
      part(0,-.028,.395,.139,.785,.002,carbon);
      part(0,.087,.149,.074,.787,.001,0x828183,7);
      for(let j=0;j<5;j++)for(let i=0;i<14;i++){
        if(j===4&&i>=4&&i<10)continue;
        part((i-6.5)*.027,-.079+.025*j,.024,.021,.788,.004,0x393a45)
      }
      part(0,.021,.141,.019,.788,.004,0x393a45);
      plane(-.215,0,.43,1,0,carbon);
      plane(-.215,0,.43,1,-.013,0x424550,7);
      plane(-.201,.057,.402,.894,.003,0x162e42,18);
      for(let k of [-1,1])face(view(.215*k,0),view(.215*k,1),view(.215*k,1,-.013),view(.215*k,0,-.013),0x64666d,7);
      face(view(-.215,1),view(.215,1),view(.215,1,-.013),view(-.215,1,-.013),steel,7);
      screenPanel('plates/pa/pa-brochure-36.png',[view(-.2,.948,.007),view(.2,.948,.007),view(.2,.062,.007),view(-.2,.062,.007)],
        [[1,301],[48,295],[58,335],[10,343]].map(([u,v])=>[u/640,v/518]));
      beam(local(-.186,-.117,.788),local(.182,-.117,.788),.014,carbon,7,8);
      part(0,-.22,.048,.035,.764,.052,rim);
      rail([local(-.19,.001,.778),[-1.939,-2.405,.773],[-1.994,-2.511,.78],[-1.986,-2.724,.808]],.004,carbon)
    }
    for(let i=0;i<3;i++)box(-1.634,-3.153,.246,.188,.765+i*.036,.034,[navy,wood,warm][i],9,.071*(i+1));
    box(-1.484,-3.133,.124,.097,.768,.004,0xecddbb,9,-.17);
    beam([-1.504,-3.145,.78],[-1.409,-3.051,.782],.004,navy);
    tube([-1.799,-3.29,.767],[-1.799,-3.29,.887],.053,rim,7);
    for(let k=0;k<5;k++){
      const a=k*TAU/5;
      beam([-1.799,-3.29,.82],[-1.799+.049*cos(a),-3.29+.042*sin(a),.965+.027*cos(a)],.006,k%2?blue:gold)
    }
    // Desk lamp with a slim illuminated hood.
    const foot=[-1.882,-3.011,.771];
    tube(foot,add(foot,[0,0,.015]),.084,steel,7,12);
    rail([foot,[-1.89,-3.019,1.041],[-1.742,-3.071,1.111]],.009,carbon,7);
    box(-1.766,-3.062,.123,.264,1.11,.017,0x373b3f,7);
    box(-1.766,-3.062,.107,.226,1.105,.006,0xffedbf,18);
    // Spaceflight memorabilia on the open shelving.
    {
      const u=-1.808,v=-2.664;
      bulb([u,v,2.093],.139,.144,.151,0xe5d8c0,16,9,.79);
      bulb([u+.065,v+.032,2.094],.12,.141,.104,0x2b2422,16,13,.64);
      bulb([u+.082,v+.043,2.086],.111,.129,.086,0x121822,16,13,.67);
      tube([u,v,1.964],[u,v,1.993],.145,rim,7,18);
      tube([u,v,1.938],[u,v,1.967],.148,warm,7,18);
      for(let k of [-1,1])tube([u,v+k*.12,2.084],[u,v+k*.148,2.084],.055,warm,7,10);
      for(let j=0;j<3;j++)beam([u+.168,v+.034+j*.022,2.13],[u+.172,v+.048+j*.022,2.146],.004,0xcfcdb8,7,4);
      const X=-1.801,Y=-2.816;
      box(X,Y,.137,.23,1.526,.074,0xe6dfcd,7);
      box(X,Y,.145,.235,1.509,.022,0x888483,7);
      for(let k of [-1,1])for(let i=-1;i<=1;i++){
        const p=[X+.088*k,Y+.111*i,1.511];
        tube(add(p,[-.023,0,0]),add(p,[.023,0,0]),.035,carbon,7,8);
        tube(p,add(p,[.03*k,0,0]),.018,steel,7,8)
      }
      beam([X,Y-.074,1.583],[X,Y-.074,1.697],.01,warm,7);
      box(X,Y-.074,.076,.042,1.674,.047,0xdad4cc,7);
      for(let i of [-1,1])box(X+.041,Y-.074+i*.009,.004,.009,1.688,.009,frame);
      bulb([-1.81,-3.197,2.046],.11,.096,.093,0x68544b,10);
      // Trailing foliage bends round the upper shelf and into the light.
      for(let k=0;k<14;k++){
        let p=[-1.807,-3.217+.104*cos(k),2.084];
        for(let j=0;j<11;j++){
          const v=2.133-.0092*j*j*(.364+.603*rnd());
          const end=[-1.817+.204*Math.min(1,j*.313)+.019*sin(k+j),p[1]+.036*cos(k+j*.47),Math.min(v,p[2]+.042)];
          beam(p,end,.0023,0x4e5229,2,4);
          const a=(k+j)*2.51,c=sample([0x63702d,0x424f1c,0x83852a,0x73832a]);
          const blade=add(end,[.048*cos(a),.051*sin(a),-.05]);
          const spine=add(mix(end,blade,.48),[.013,0,.012]);
          for(let s of [-1,1]){
            const side=add(spine,[-.021*sin(a)*s,.018*cos(a)*s,-.009]);
            triangle(end,side,spine,c,2);triangle(spine,side,blade,c,2)
          }
          p=end
        }
      }
    }

    // Five-spoke rolling chair with padded mesh back and inset lumbar pad.
    {
      const x=-.769,y=-2.149;
      const seat=(u,v,z)=>[x+u,y+v,z];
      for(let j=0;j<5;j++){
        const a=j*TAU/5+.27,leg=seat(.317*cos(a),.317*sin(a),.071);
        beam(seat(0,0,.113),leg,.024,carbon,7,7);
        tube(add(leg,[0,0,-.014]),add(leg,[0,0,.016]),.025,rim);
        tube(add(leg,[-.021,0,-.028]),add(leg,[.021,0,-.028]),.038,carbon,9,9)
      }
      tube(seat(0,0,.091),seat(0,0,.391),.035,0x46434a,7,10);
      tube(seat(0,0,.094),seat(0,0,.212),.049,carbon,7,10);
      bulb(seat(0,0,.412),.248,.244,.046,0x28262b,14,9,.487);
      bulb(seat(0,0,.458),.246,.241,.048,0x474044,14,9,.486);
      for(let j of [-1,1]){
        rail([seat(.058,.124*j,.402),seat(.212,.179*j,.446),seat(.225,.175*j,.636),seat(.294,j*.151,.857)],.017,carbon,7,7);
      }
      const rest=(u,t)=>seat(.236+.089*t*t-.053*u*u,.192*u,.474+.379*t-.025*u*u);
      for(let i=0;i<10;i++){
        let u=i*.2-1,v=u+.2;
        for(let j=0;j<9;j++){
          const t=j/9,w=t+1/9;
          face(rest(u,t),rest(v,t),rest(v,w),rest(u,w),j%2===1?0x49413d:0x4f4744)
        }
        for(let t of [0,1])beam(rest(u,t),rest(v,t),.016,0x28262a)
      }
      for(const k of [-1,1])for(let j=0;j<9;j++)beam(rest(k,j/9),rest(k,(j+1)/9),.014,carbon);
      box(x+.247,y,.038,.254,.531,.086,0x373436,7)
    }

    // Keep the original seed offset for the trees outside the window.
    for(let i=0;i<66;i++)rnd();
    // Outside the glazing, the guideway, suspended cabin, pavilion and
    // successive belts of autumn woodland occupy different depths.
    const sky=(i,z)=>[104*sin(i*TAU/56),-104*cos(i*TAU/56),z];
    const colors=[0xfff6e8,0xf6f2ef,0xe9f3fa,0xddebf7,0xcddfee,0xb8d2ec,0xabc9e5,0xa6c8e6];
    for(let i=0;i<56;i++){
      const column=[-37,2,7,13,19,29,43,61,125];
      for(let j=0;j<colors.length;j++){
        const z=column[j],h=column[j+1];
        face(sky(i,z),sky(i+1,z),sky(i+1,h),sky(i,h),colors[j],18)
      }
      triangle(sky(i,-37),sky(i+1,-37),[0,0,-37],0x626343);
      triangle(sky(i,125),sky(i+1,125),[0,0,125],0xb5cdf3,18)
    }
    const ground=(x,d)=>-10.281+.074*d+.151*Math.max(0,d-18)+.054*Math.max(0,x)+.84*sin(x*.113)+1.18*cos(x*.072+d*.042);
    for(let j=0;j<13;j++)for(let i=-10;i<10;i++){
      const hill=(m,k)=>{
        const x=m*4.7,d=4.8+k*5.75;
        return [x,-d,ground(x,d)]
      };
      face(hill(i,j),hill(i+1,j),hill(i+1,j+1),hill(i,j+1),sample([0x67562c,0x594d31,0x837144,0x826b36]),6)
    }
    const autumn=[0x9e812b,0xc38b40,0xd7ac42,0xb45a30,0x8b8335,0xd6983d,0xdbb436,0x7e7933,0x7f6c3b,0x464f37];
    const haze=[0xc0985c,0xc0986c,0x96935b,0x878163,0xd6b85e,0xcb9158,0xa0a064,0x708059];
    function crown(x,y,z,r,col,n=5){
      const apex=[x-r*.12,y+r*.079,z+r*.757],foot=[x,y,z-r*.79],ring=[];
      for(let i=0;i<n;i++){
        const a=TAU*(i+.227)/n,R=r*(.738+.3*rnd());
        ring.push([x+R*cos(a),y+R*sin(a),z+r*(rnd()*.44-.16)])
      }
      finish(2,()=>{
        for(let i=0;i<n;i++){
          const a=ring[i],b=ring[(i+1)%n];
          tri(a,b,apex,col,1);tri(b,a,foot,col,.51)
        }
      })
    }
    for(let j=0;j<15;j++){
      const d=7.75+j*4.593;
      for(let i=-35;i<=35;i++){
        const x=(i+.82*rnd())*d/39,D=d+.911*rnd(),r=.61+.019*d+.446*rnd();
        const z=ground(x,D)+1.881+.846*rnd()+d*.079;
        crown(x,-D,z,r,sample(j>9?haze:autumn));
        if(j<10){
          const c=sample(autumn);
          crown(x-.27*r,-D+.66*r,z+.28*r,.551*r,c);
          crown(x+.27*r,-D+.46*r,z+.583*r,.44*r,c,4)
        }
      }
    }
    // Nearby branches frame the distant hillside without flattening the view.
    function tree(x,y,z,r){
      beam([x,y,-11.1],[x+.14,y,z-.17*r],.11,0x4f3929);
      for(let i=0;i<8;i++){
        const a=i*TAU/8+.16,base=[x+.086,y,z-r*(.826+.064*i)];
        const tip=[x+.84*r*cos(a),y+.88*r*sin(a),z+r*(.596*rnd()-.357)];
        const elbow=add(mix(base,tip,.569),[0,0,-.153]);
        rail([base,elbow,tip],.033,0x523b2b,9,5);
        for(let j=0;j<6;j++){
          const A=a+TAU*j/6,t=add(tip,[r*.251*cos(A),r*.225*sin(A),r*(rnd()*.364-.147)]);
          beam(elbow,t,.009,0x5d402b,9,4);
          crown(...t,.191*r,sample(autumn));
          for(let k=0;k<3;k++)crown(t[0]+r*(rnd()-.5)*.312,t[1]+r*(rnd()-.5)*.289,t[2]+r*(rnd()-.5)*.328,.071*r,sample(autumn),4)
        }
      }
    }
    tree(-2.346,-5.862,2.503,1.439);
    tree(-1.612,-7.587,-.015,1.403);
    tree(1.784,-7.964,-.322,1.332);
    tree(4.121,-9.347,-.828,1.961);

    // Concrete piers, guide rails and the curved glass research pavilion.
    const railPos=(x,q=0,z=0)=>[x,-20+.716*x+q,2.09+.103*x+z];
    for(let x=-17;x<10;x+=.6){
      const run=(a,b,h,H,c)=>face(railPos(x,a,h),railPos(x+.601,a,h),railPos(x+.601,b,H),railPos(x,b,H),c,7);
      run(.409,.409,-.264,.071,0xc2c1ba);
      run(.409,-.409,.071,.071,0xe1ded4);
      run(.41,-.41,-.264,-.264,0x686d73);
      run(.416,.416,-.199,-.173,0x535866);
      run(.416,.416,.053,.09,0xe8eff8);
      beam(railPos(x,.446,-.094),railPos(x+.61,.446,-.094),.037,0xa1a1a1,7)
    }
    for(const x of [-13.03,-6.66,-.287,6.079,9.86]){
      const a=railPos(x,0,-.28);
      tube([a[0],a[1],-13],a,.248,0x87827b,9,10);
      taper(railPos(x,0,-.708),railPos(x,0,-.242),[[0,.261,.261],[1,.434,.471]],0xb1aaa2,9,10)
    }
    const pavilion=(a,r,z)=>[8.711+r*cos(a),-10.8+r*sin(a),z];
    for(let i=0;i<24;i++){
      const a=3.989-i*.116,b=a-.116;
      const band=(r,R,z,h,c,m=9)=>face(pavilion(a,r,z),pavilion(b,r,z),pavilion(b,R,h),pavilion(a,R,h),c,m);
      for(const z of [.077,2.833]){
        band(3.85,3.85,z,z+.582,0xc3c1bd,7);
        band(3.893,3.893,z+.519,z+.592,0xe8e8e3,7);
        band(3.85,0,z,z,0x8a7865);
        band(3.85,0,z+.563,z+.563,0xd2d2d3)
      }
      band(3.713,3.713,.651,2.84,i%3===0?0x547288:0x6b8392,13);
      band(3.738,3.738,1.605,1.657,0x506073,7);
      band(3.76,3.76,2.409,2.457,0xcac2af,7);
      beam(pavilion(a,3.773,.644),pavilion(a,3.773,2.841),.052,0x323441,7);
      if(i%4===1)tube(pavilion(a,3.449,-12.1),pavilion(a,3.449,.102),.139,0x93908c,9,9)
    }
    // The tram is a small, round glazed volume suspended from the beam.
    {
      const x=1.966,y=-17.408,z=1.055,C=(u,v,h)=>[x+u,y+v,z+h];
      shape([[-.846,0,0],[-.808,.614,.543],[-.703,.937,.859],[-.59,1.083,.964],
        [-.441,1.14,1.017],[-.432,0,0]],0xb09a74,C,24,7);
      shape([[.501,1.13,1.006],[.593,1.036,.943],[.687,.964,.787],[.734,.71,.609],[.758,0,0]],0xc0c5ce,C,24,7);
      shape([[-.47,1.15,1.023],[-.084,1.214,1.082],[.292,1.169,1.055],[.504,1.133,1.008]],0x4f7890,C,24,17);
      for(const h of [-.472,.509]){
        shape([[h-.044,1.151,1.024],[h+.041,1.15,1.022]],0x3b414c,C,24,7);
        shape([[h-.014,1.158,1.031],[h+.014,1.158,1.031]],gold,C,24,7)
      }
      for(let i=0;i<10;i++){
        const a=i*TAU/10;
        rail([C(1.14*cos(a),1.02*sin(a),-.519),C(1.21*cos(a),1.083*sin(a),-.086),C(1.132*cos(a),1.013*sin(a),.535)],.028,0x30373d,7)
      }
      for(const k of [-1,1])rail([C(k*.379,0,.664),C(k*.302,-.089,.966),C(k*.303,-1.061,1.043)],.055,0x393c45,7,8);
      box(x,y-.861,.951,.53,z+.908,.174,0x373b47,7)
    }

  }
}];
