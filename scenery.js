import * as T from './three.js';

const pots=[[2,58,623,574],[629,58,1248,574],[4,649,624,1166],[627,693,1253,1138]];
// Plant size and UV trim are shared by the visible and shadow passes.
export function gardenInstances(data){
 const g=new T.InstancedBufferGeometry();
 const items=[],dimensions=[],framesUV=[];
 for(const item of data){
   const [x,y,z,w,h,id,variation]=item;
   const [l,t,r,b]=pots[id];
   const W=1254,H=1254;
   items.push(x,y,z,id);
   dimensions.push(w,h,variation,.8+.28*variation);
   framesUV.push(l/W,1-b/H,(r-l)/W,(b-t)/H)
 }
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));
 g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('base',new T.InstancedBufferAttribute(new Float32Array(items),4));
 g.setAttribute('sizing',new T.InstancedBufferAttribute(new Float32Array(dimensions),4));
 g.setAttribute('trim',new T.InstancedBufferAttribute(new Float32Array(framesUV),4));
 g.instanceCount=data.length;
 return g
}
export const plantVertex=`
 attribute vec4 base;
 attribute vec4 sizing;
 attribute vec4 trim;
 varying vec2 sceneUv;
 varying vec2 plantUv;
`;
export const plantTransform=`
   // Orient the card to camera right, even when its root is directly under
   // the eye. With steep views expose the spread of the foliage, centered
   // about the planting bed. Sun-facing silhouettes stay camera-independent.
   vec2 right=normalize(baking?vec2(solar.y,-solar.x):vec2(projectionMatrix[0].x,projectionMatrix[1].x));
   vec2 forward=vec2(-right.y,right.x);
   float mirror=sizing.z<.5?1.:-1.;
   vec3 delta=eye-base.xyz;
   float rise=smoothstep(.03,.96,delta.z/max(.001,length(delta)));
   float lean=baking?position.y*.18:(.5-position.y)*.78*rise;
   p=vec3(base.xy+(right*position.x+forward*lean)*sizing.x,base.z+sizing.y*position.y);
   albedo=vec3(sizing.w);
   kind=9.;
   plantUv=vec2(position.x*mirror+.5,position.y);
   sceneUv=trim.xy+plantUv*trim.zw;
`;
export const plantFragment=`
   vec4 cut=texture2D(garden,sceneUv);
 if(cut.a<.42)discard;
`;

// Shared lettering atlas. These are actual world-space quads, viewed through
// the same perspective lens and depth buffer as the rest of the architecture.
export function lettering(signs){
 const g=new T.BufferGeometry(),xyz=[],st=[],colors=[];
 let i=0;
 const words=Array.from(new Set(signs.map(o=>o.text)));
 const W=1024,step=Math.min(128,Math.floor(4096/words.length)),H=step*words.length;
 for(let {x,y,z,width,height,a,hex,text} of signs){
  i=words.indexOf(text);let [r,b,c]=new T.Color(hex).toArray();
  for(const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
    xyz.push(x+(u-.5)*width*Math.cos(a),y+(u-.5)*width*Math.sin(a),z+height*(v-.5));
    st.push(u,1-(i+.985-.97*v)/words.length);colors.push(r,b,c)
  }
  i++;
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(st,2));
 g.setAttribute('pigment',new T.Float32BufferAttribute(colors,3));
 if(typeof document==='undefined')return [g,null];
 const el=document.createElement('canvas');el.width=W;el.height=H;
 const ctx=el.getContext('2d');
 for(const [index,text] of words.entries()){
   ctx.save();ctx.translate(0,index*step);
   ctx.fillStyle='#ffffff';ctx.font='500 146px Inter, system-ui, sans-serif';
   let measure=ctx.measureText(text);
   const h=measure.actualBoundingBoxAscent+measure.actualBoundingBoxDescent;
   ctx.scale((W-12)/Math.max(1,measure.width),.89*step/Math.max(h,1));
   ctx.fillText(text,5,measure.actualBoundingBoxAscent+h*.066);ctx.restore()
 }
 let t=new T.CanvasTexture(el);t.anisotropy=8;return [g,t]
}

// Separate sky and environment maps, so panes, steel, and ponds share the
// same horizon as the viewer. The light-facing longitude is in both captures.
export const radiance=`
uniform sampler2D skyAtlas;
uniform float climate;
uniform float summit;
uniform bool demAvailable;
uniform float downtown;
uniform float launch;
uniform bool touring;
uniform float skyPower;
uniform float dusk;
uniform bool starry;
uniform bool winter;
uniform bool amber;
uniform bool hasSky;
vec3 heavens(vec3 dir){
 float altitude=asin(clamp(dir.z,-1.,1.));
 vec2 s=normalize(solar);
 float az=atan(dir.x*s.y-dir.y*s.x,dot(dir.xy,s));
 vec2 st=vec2(.601+az*.15915494,max(.503,.5+altitude*.31830989));
 // Unwrap longitude derivatives at the back seam of the panorama. A
 // one-turn UV jump would otherwise force alternating coarse mip levels.
 vec2 sx=dFdx(st),sy=dFdy(st);
 sx.x-=round(sx.x);sy.x-=round(sy.x);
 vec3 jpg=textureGrad(skyAtlas,st,sx,sy).rgb;
 vec3 zenith=mix(vec3(.063,.292,.685),vec3(.047,.187,.49),warmth);
 float fade=exp(-5.1*max(0.,dir.z));
 vec3 horizon=mix(vec3(.94,.925,.865),vec3(1.24,.82,.60),warmth);
 vec3 blue=mix(zenith,horizon,fade);
 vec3 sky=pow(jpg,vec3(2.2))*vec3(1.05,1.14,1.30);
 float glare=pow(max(.0,dot(dir,normalize(vec3(solar,1.)))),4.);
 float weight=hasSky?(.55+.24*warmth)*skyPower:0.;
 sky=mix(blue,sky,weight);
 sky+=vec3(1.,.67,.35)*glare*warmth*(.13+.13*fade);
 sky+=vec3(.25,.135,.071)*pow(glare,7.);
 if(skyPower<.5&&amber)sky=mix(sky,blue*vec3(.58,.95,1.12),.52*smoothstep(.03,.55,dir.z));
 vec3 twilight=mix(vec3(.09,.137,.31),vec3(1.12,.51,.28),exp(-8.7*max(0.,dir.z)));
 if(starry)return mix(vec3(.003,.007,.024),vec3(.087,.115,.195),exp(-11.*max(dir.z,0.)));
 if(winter)sky=mix(sky,blue*vec3(.91,1.02,1.16),.68);
 return mix(sky,sky*vec3(.18,.24,.44)+twilight*.39,dusk);
}
`;
export function surroundings(u){
 u.skyInverse={value:new T.Matrix4()};
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  side:T.DoubleSide,depthTest:true,depthFunc:T.LessEqualDepth,depthWrite:false,uniforms:u,
  vertexShader:`varying vec2 ndc;void main(){ndc=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader:`
  varying vec2 ndc;
  uniform mat4 skyInverse;
  uniform vec3 eye;
  uniform vec2 solar;
  uniform float warmth;
  ${radiance}
  float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.zyx+33.33);return fract((a.x+a.y)*a.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  float ridge(vec2 p){
    return noise(p)*.47+noise(p*2.29)*.255+noise(p*5.7)*.15+noise(p*12.6)*.074+noise(p*28.)*.037+noise(p*74.)*.014;
  }
  void main(){
    vec4 q=skyInverse*vec4(ndc,.66,1.);
    vec3 r=normalize(q.xyz/q.w-eye);
    vec3 color=heavens(r);
    float elev=r.z+eye.z/10500.;
    if(elev<.28){
      for(int j=0;j<3;j++){
       float k=float(j);
       vec2 d=normalize(r.xy)*(5.+k*6.)+k*37.;
       float hill=ridge(d);
       float high=(demAvailable?.017:summit)*(.25+hill)*(.94-.28*k);
       float ridgeLine=high+.004-k*.001;
       float dr=clamp((ridgeLine-elev)*1100.,0.,1.);
       vec3 tone=mix(vec3(.315,.405,.57),vec3(.43,.329,.337),warmth);
       float slope=.51+.31*noise(d*5.4+r.zz*66.)+.135*noise(d*16.+r.zz*210.);
       float detail=.88+.25*noise(d*67.+r.zz*360.)+.055*noise(d*202.+r.zz*790.);
       vec3 face=tone*(.73+.32*slope)*detail;
       face=mix(face,vec3(.84,.83,.84),smoothstep(.107,.188,elev+.034*hill+.023*noise(d*21.))*smoothstep(.1,.23,summit));
       face=mix(face,vec3(.181,.218,.238),k*.23);
       color=mix(color,face,dr*.84);
      }
      float treeLine=.002+.008*noise(r.xy*51.)+.005*noise(r.xy*470.);
      // The Philadelphia study looks towards Center City at dusk. Use the
      // illustrated skyline as distant scenery, never as parcel buildings.
      if(downtown>.5&&r.y<-.72&&eye.z<211.){
       float f=1396./(-r.y);
       float x=527.+f*r.x+eye.x*.23;
       float y=751.-f*r.z-.23*(eye.z-32.65);
       if(y>566.&&y<768.){
        float idx=floor(x/17.7);
        float u=mod(x,17.7)/17.7;
        float top=700.+45.*hash(vec2(idx,1.));
        float fac=hash(vec2(idx,4.));
        float width=17.7;
        float metal=.0,crownLight=.0,blue=.0;
        // Left bank apartment towers and the right-hand office cluster.
        for(int i=0;i<10;i++){
         vec4 block=i==0?vec4(40.,27.,696.,.28):i==1?vec4(232.,26.,699.,.55):
          i==2?vec4(190.,25.,711.,.87):i==3?vec4(806.,28.,723.,.42):
          i==4?vec4(835.,27.,700.,.76):i==5?vec4(871.,23.,653.,.31):
          i==6?vec4(888.,24.,653.,.74):i==7?vec4(907.,28.,715.,.33):
          i==8?vec4(946.,29.,696.,.55):vec4(994.,27.,696.,.89);
         float a=abs(x-block.x)/(block.y*.5);
         if(a>1.||y<block.z)continue;
         if(i>4&&i<7&&a>.85&&y<670.)continue;
         if(i>7&&y<714.&&a>.76)continue;
         width=block.y;fac=block.w;top=block.z;
         u=.5+(x-block.x)/width;
         if(i==4)crownLight=max(crownLight,step(y,704.));
         if(i==5||i==6){
          metal=max(metal,1.-smoothstep(.34,.95,abs(x-882.+(y-653.)*.066)));
          crownLight=max(crownLight,step(mod(y-652.,16.),1.3)*.67);
         }
        }
        if(x>871.&&x<892.&&y>=624.&&y<659.){
         float a=(x-871.)/21.;
         top=624.;u=a;fac=.68;
         crownLight=step(y,637.-a*3.);
         metal=step(.91,fract(a*7.));
        }
        if(abs(x-882.)<2.83&&y>=595.&&y<628.){
         top=595.;u=(x-879.)/6.;fac=.38;
         crownLight=step(y,598.);
        }
        // Stepped roof and paired diagonal light bands on the two crowns.
        for(int i=0;i<3;i++){
         float X=i==0?835.:i==1?947.:993.;
         float Y=i==0?701.:i==1?699.:698.;
         float h=Y-y;
         float wide=i==0?13.:11.;
         float rise=i==0?11.:i==1?31.:21.;
         float d=abs(x-X)/wide;
         if(h>0.&&h<rise*(1.-d)){
          top=Y-rise;u=.5+(x-X)/(2.*wide);fac=.42;
          float band=h+rise*d*.43;
          blue=step(.82,fract(band/7.));
          metal=.6;
         }
         if(h>=rise-.6&&h<rise+16.&&abs(x-X)<.73){
          top=Y-rise-16.;u=.16;fac=.22;crownLight=.48+.52*step(rise+13.,h);
         }
        }
        if(y>=top){
         vec2 pane=vec2(u*width/3.8,(y-top)/4.97);
         float row=step(.28,fract(pane.x))*step(.47,fract(pane.y));
         float light=row*step(.75,hash(floor(pane)+fac*18.));
         vec3 tint=mix(vec3(.017,.028,.064),vec3(.082,.107,.15),fac);
         tint*=mix(.67,1.31,step(.47,u))*(.76+.38*row);
         tint+=metal*vec3(.095,.093,.13)+blue*vec3(.29,.51,1.01);
         tint+=max(crownLight,light*warmth*.82)*vec3(1.05,.59,.21);
         color=mix(color,tint,(1.-smoothstep(63.,209.,eye.z))*(.69+.29*warmth));
        }
       }
      }
      color=mix(color,mix(vec3(.15,.2,.136),vec3(.22,.19,.146),climate)+noise(r.xy*122.)*.035,.82*(1.-smoothstep(treeLine-.002,treeLine+.002,elev)));
    }
    vec3 atmosphere=mix(vec3(.49,.58,.69),vec3(.72,.58,.46),warmth);
    color=mix(atmosphere,color,smoothstep(-.021,.034,elev));
    if(launch>0.&&r.x>.9&&r.z>0.&&r.z<.125){
      float h=r.z/.107;
      float width=.00065+.010*pow(max(.0,1.-h),1.4);
      float center=.005*pow(h,3.)+.0025*sin(h*7.)*(1.-h);
      float n=noise(r.yz*161.)*.7+noise(r.yz*423.)*.21+noise(r.yz*874.)*.09;
      float f=1.-smoothstep(.31,1.52,abs(r.y-center)/width+.95*(n-.48));
      color=mix(color,vec3(1.12,1.005,.923)*(.55+.67*n),.83*f*smoothstep(0.,.13,h)*(1.-smoothstep(.968,1.,h)));
      color+=vec3(1.35,.69,.17)*exp(-length(vec2(r.y-center,(h-.99)*.044))*770.);
    }
    if(starry){
      float horizon=smoothstep(.012,.068,elev);
      color=mix(color*vec3(.076,.11,.23),color,horizon);
      vec2 sphere=r.xy/(1.1+max(.0,r.z));
      float cloud=exp(-12.*abs(dot(r,normalize(vec3(.34,-.84,.43)))));
      color+=vec3(.043,.049,.099)*ridge(sphere*11.)*cloud*horizon;
      for(int j=0;j<2;j++){
       vec2 t=sphere*(j==0?175.:76.);
       vec2 id=floor(t);
       float m=hash(id+14.);
       vec2 c=vec2(hash(id+2.),hash(id+5.))*.76+.12;
       float radius=length(fract(t)-c);
       float flux=exp(-radius*radius*(j==0?180.:410.))*smoothstep(.926,1.,m);
       color+=mix(vec3(.48,.65,1.),vec3(1.,.92,.78),hash(id+7.))*flux*horizon;
      }
    }
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`
 }));
 sky.frustumCulled=false;sky.renderOrder=99;return sky
}
// Reserve the top row and bottom caption in CSS pixels. Use the same
// projection in the pointer handler to keep the point under the cursor.
export function planFrame(plan,w,h){
 const top=Math.min(h*.21,78),bottom=Math.min(h*.255,108);
 const belowTools=(h-bottom+top)/2+plan.height*w/(2*plan.width)<h-263;
 const side=belowTools?14:Math.min(w*.17,w<580?56:76);
 const span=Math.max(plan.width*w/(w-2*side),plan.height*w/(h-top-bottom));
 return {span,shift:(top-bottom)/h}
}
export function localPerspective({eye,yaw,pitch,fov,shift=0,shiftX=0,compareAspect,room,plan,planZoom=1},w,h){
 const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.sin(pitch),q=Math.cos(pitch);
 const view=new T.Matrix4().set(c,s,0,0,-s*p,c*p,q,0,-s*q,c*q,-p,0,0,0,0,1);
 view.multiply(new T.Matrix4().makeTranslation(-eye.x,-eye.y,-eye.z));
 const near=room?(room.site==='fl'?.17:.072):Math.min(62,Math.max(.145,eye.z*.044)),far=room?7000:39000,asp=w/h;
 // Widen the starting view in narrow rooms on phones. Preserve both zoom
 // limits and the original lens for comparisons with the published artwork.
 if(room?.portraitFov&&!compareAspect&&asp<1){
  const t=Math.min(1,(1-asp)*2);
  const weight=fov<room.fov?(fov-19)/(room.fov-19):(110-fov)/(110-room.fov);
  fov+=(room.portraitFov-room.fov)*t*weight
 }
 // On tall phones, fit all four parking arcs without losing the terminal.
 if(plan===true&&!compareAspect){
  const span=Math.max(480,760*asp/.765),adj=Math.max(.82,Math.min(1.29,Math.pow(asp/1.6,.49)));
  fov=fov/50.773*2*Math.atan(span/(2*eye.z*adj))*180/Math.PI
 }
 if(plan?.width&&!compareAspect){
  const frame=planFrame(plan,w,h);
  const span=frame.span*planZoom;
  const adj=Math.max(.82,Math.min(1.29,Math.pow(asp/1.6,.49)));
  const zoom=Math.tan(fov*Math.PI/360)/Math.tan(Math.PI/6);
  fov=2*Math.atan(span*zoom/(2*(plan.heightAtOpen||2010)*adj))*180/Math.PI
 }
 const hw=near*Math.tan(fov*Math.PI/360)*(compareAspect?1:Math.max(.82,Math.min(1.29,Math.pow(asp/1.6,.49))));
 // Some architectural plates have independent X and Y scales or
 // shifted lenses. The ordinary tour always uses square pixels.
 const hh=hw/asp*(compareAspect?(plan?.aspectScale??1):1);
 shift=plan?.width&&!compareAspect?planFrame(plan,w,h).shift:shift*(compareAspect?asp/compareAspect:Math.min(1.14,Math.sqrt(asp/1.55)));
 return new T.Matrix4().makePerspective(-hw*(1+shiftX),hw*(1-shiftX),hh*(1+shift),hh*(-1+shift),near,far).multiply(view)
}

// USGS 3DEP is sampled in a north-aligned Mercator rectangle 60 km across.
// Taper relief out below the proposed flat building pad. Keep it in the same
// coordinate frame as the aerial texture even at rotated sites.
export function relief(heights,angle,extent,pad=0){
 const N=257,dist=60000/N;
 const g=new T.PlaneGeometry((N-1)*dist,(N-1)*dist,N-1,N-1);
 const p=g.attributes.position,ca=Math.cos(angle),sa=Math.sin(angle);
 const radius=Math.max(260,extent*.36,pad+dist);
 // Some coastal tiles have one or two corrupt border samples over open
 // water. Require a level interior and an otherwise level edge within
 // three cells. Read the original grid throughout so repairs never spread.
 function edgeHeight(x,y,value){
  const last=N-1;
  const level=heights[Math.max(1,Math.min(last-1,y))*N+Math.max(1,Math.min(last-1,x))];
  if(Math.abs(value-level)<2)return value;
  let exceptions=0;
  for(let v=Math.max(0,y-3);v<=Math.min(last,y+3);v++){
   for(let u=Math.max(0,x-3);u<=Math.min(last,x+3);u++){
    if(heights[v*N+u]===level)continue;
    if(u>0&&u<last&&v>0&&v<last)return value;
    if(++exceptions>2)return value;
   }
  }
  return level
 }
 for(let j=0;j<N*N;j++){
  const x=p.getX(j),y=-p.getY(j),r=Math.hypot(x,y);
  const t=Math.min(1,Math.max(0,(r-radius)/(radius*1.84)));
  const drop=Math.max(0,r-4300);
  const col=j%N,row=(j-col)/N;
  let z=heights?.[j]||0;
  if(heights&&(col===0||row===0||col===N-1||row===N-1))z=edgeHeight(col,row,z);
  const ground=z*t*t*(3-2*t)-drop*drop/12742000;
  p.setXYZ(j,ca*x+sa*y,-sa*x+ca*y,ground)
 }
 // Recover the same two triangles as PlaneGeometry, including the
 // rotation, tapered campus pad and repaired heights above.
 g.userData.heightAt=(x,y)=>{
  const gx=(ca*x-sa*y)/dist+(N-1)/2,gy=(sa*x+ca*y)/dist+(N-1)/2;
  if(gx<0||gy<0||gx>N-1||gy>N-1)return 0;
  const i=Math.min(N-2,Math.floor(gx)),j=Math.min(N-2,Math.floor(gy));
  const a=j*N+i,u=gx-i,v=gy-j;
  const b=p.getZ(a+1),c=p.getZ(a+N);
  return u+v<=1?(1-u-v)*p.getZ(a)+u*b+v*c:
   (u+v-1)*p.getZ(a+N+1)+(1-v)*b+(1-u)*c
 };
 return g
}


// One 2-channel ground light map per active site. Stamping in world space
// keeps wheels and plantings in contact with uneven or layered paving.
// The green channel carries warm spill from low landscape lights.
export function groundEffects(u,trees,gardens,marks){
 const size=1536, pixels=new Uint8Array(size*size*2);
 const map=new T.DataTexture(pixels,size,size,T.RGFormat);
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 map.generateMipmaps=true;
 u.contactField.value=map;
 const data=marks.slice();
 for(const [x,y,r] of trees){
   data.push([x,y,.59*r,.49*r,.36],[x,y,1.47*r,1.12*r,.127])
 }
 for(const [x,y,z,w,h] of gardens)if(z<1.45)data.push([x,y,.69*w,.66*w,.49]);
 const field=u.contactBox.value;
 let cached=false;
 return function paint(box){
   const half=box.z;
   if(cached&&field.z===half&&Math.hypot(field.x-box.x,field.y-box.y)<half*.12)return;
   cached=true;field.copy(box);
   const scale=size/(2*half);
   pixels.fill(0);
   for(const [x,y,rx,ry,power,angle=0,channel=0] of data){
     const cx=(x-box.x)*scale+size*.5-.5,cy=(y-box.y)*scale+size*.5-.5;
     const radius=Math.max(rx,ry)*scale+1;
     if(cx+radius<0||cy+radius<0||cx-radius>=size||cy-radius>=size)continue;
     const c=Math.cos(angle),s=Math.sin(angle);
     const w=1/Math.max(.9,rx*scale),h=1/Math.max(.9,ry*scale);
     const x1=Math.min(size-1,Math.ceil(cx+radius)),y1=Math.min(size-1,Math.ceil(cy+radius));
     const x0=Math.max(0,Math.trunc(cx-radius)),y0=Math.max(0,Math.trunc(cy-radius));
     const value=power*255*Math.min(1,rx*ry*scale*scale*1.4);
     for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
       const dx=i-cx,dy=j-cy;
       const ax=(dx*c+dy*s)*w,ay=(dy*c-dx*s)*h;
       const d=1.-ax*ax-ay*ay;
       if(d<=0)continue;
       const off=2*(j*size+i)+channel;
       pixels[off]=Math.min(255,pixels[off]+value*d*d*(1.-pixels[off]/255))
     }
   }
   map.needsUpdate=true
 }
}
