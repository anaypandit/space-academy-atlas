import * as T from './three.js';

// Each instance knows its own foot elevation, rectangular trim within the
// texture sheet and natural size. The sun camera sees a perpendicular cutout
// at the same point so the shadows always stay on the pavement.
const frames=[
 [1,131,212,770],[219,144,417,769],[376,130,699,768],[635,159,857,770],
 [792,137,1145,766],[1094,129,1318,769],[1271,158,1607,768],[1558,131,1774,769]
];

const pots=[[2,58,623,574],[629,58,1248,574],[4,649,624,1166],[627,693,1253,1138]];
export function entourage(data,people){
 const g=new T.InstancedBufferGeometry();
 const items=[],dimensions=[],framesUV=[];
 const attrs={};
 for(const item of data){
   let [x,y,z,w,h,id,variation]=item;
   if(people){id=w;h*=1.77;w=h*(frames[id][2]-frames[id][0])/(frames[id][3]-frames[id][1])}
   const [l,t,r,b]=(people?frames:pots)[id];
   const W=people?1774:1254,H=people?887:1254;
   items.push(x,y,z,id);
   dimensions.push(w,h,variation,people?item[5]:.8+.28*variation);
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
export const peopleVertex=`
 attribute vec4 base;
 attribute vec4 sizing;
 attribute vec4 trim;
 varying vec2 sceneUv;
 varying vec2 actorUv;
 varying float figure;
`;
export const peopleTransform=`
   vec2 forward=baking?solar:eye.xy-base.xy;
   vec2 right=normalize(vec2(forward.y,-forward.x));
   float mirror=sizing.z<.5?1.:-1.;
   float lean=0.;
   #ifndef PEOPLE
   lean=position.y*.18*sizing.x;
   #endif
   p=vec3(base.xy+right*position.x*sizing.x+normalize(forward)*lean,base.z+sizing.y*position.y);
   albedo=vec3(sizing.w);
   kind=9.;
   actorUv=vec2(position.x*mirror+.5,position.y);
   sceneUv=trim.xy+actorUv*trim.zw;
   figure=base.w;
`;
export const peopleFragment=`
 #ifdef PEOPLE
   vec4 cut=texture2D(walkers,sceneUv);
   // Split neighboring silhouettes in the transparent gaps, measured from
   // the upper left of the source atlas. Mirrored instances use the same UVs.
   float x=1774.*sceneUv.x, y=887.*(1.-sceneUv.y);
   int pose=int(figure+.5);
   float ab=y<430.?419.:(y<576.?410.:373.);
   float bc=y<540.?622.:(y<700.?665.:698.);
   float cd=y<540.?874.:(y<700.?822.:784.);
   float de=y<579.?1075.:1154.;
   float ef=y<635.?1322.:1266.;
   float fg=y<570.?1559.:1610.;
   if(pose==1 && x>=ab)discard;
   if(pose==2 && (x<ab || x>=bc))discard;
   if(pose==3 && (x<bc || x>=cd))discard;
   if(pose==4 && (x<cd || x>=de))discard;
   if(pose==5 && (x<de || x>=ef))discard;
   if(pose==6 && (x<ef || x>=fg))discard;
   if(pose==7 && x<fg)discard;
 #else
   vec4 cut=texture2D(garden,sceneUv);
 #endif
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
uniform bool amber;
uniform bool hasSky;
vec3 heavens(vec3 dir){
 float altitude=asin(clamp(dir.z,-1.,1.));
 vec2 s=normalize(solar);
 float az=atan(dir.x*s.y-dir.y*s.x,dot(dir.xy,s));
 vec2 st=vec2(.601+az*.15915494,max(.503,.5+altitude*.31830989));
 vec3 jpg=texture2D(skyAtlas,st).rgb;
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
      float city=0.;
      if(downtown>0.){
       float dist=dot(normalize(r.xy),vec2(.04,-.999));
       float w=smoothstep(.86,1.,dist);
       float block=floor(atan(r.x,r.y)*96.);
       city=(.012+pow(hash(vec2(block,23.)),2.)*.114)*w*downtown;
       city=max(city,max(.0,.159-abs(r.x-.035)*6.7)*w);
       if(elev<city)color=mix(vec3(.22,.28,.36),vec3(.51,.58,.62),hash(vec2(block,82.)));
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
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`
 }));
 sky.frustumCulled=false;sky.renderOrder=99;return sky
}
export function localPerspective({eye,yaw,pitch,fov,shift,compareAspect},w,h){
 const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.sin(pitch),q=Math.cos(pitch);
 const view=new T.Matrix4().set(c,s,0,0,-s*p,c*p,q,0,-s*q,c*q,-p,0,0,0,0,1);
 view.multiply(new T.Matrix4().makeTranslation(-eye.x,-eye.y,-eye.z));
 const near=Math.min(21,Math.max(.145,eye.z*.032)),far=39000,asp=w/h;
 const hw=near*Math.tan(fov*Math.PI/360)*(compareAspect?1:Math.max(.82,Math.min(1.29,Math.pow(asp/1.6,.49))));
 const hh=hw/asp;
 shift*=compareAspect?asp/compareAspect:Math.min(1.14,Math.sqrt(asp/1.55));
 return new T.Matrix4().makePerspective(-hw,hw,hh*(1+shift),hh*(-1+shift),near,far).multiply(view)
}

// USGS 3DEP is sampled in a north-aligned Mercator rectangle 60 km across.
// Taper relief out below the proposed flat building pad. Keep it in the same
// coordinate frame as the aerial texture even at rotated sites.
export function relief(heights,angle,extent,pad=0){
 const N=257,dist=60000/N;
 const g=new T.PlaneGeometry((N-1)*dist,(N-1)*dist,N-1,N-1);
 const p=g.attributes.position,ca=Math.cos(angle),sa=Math.sin(angle);
 const radius=Math.max(260,extent*.36,pad+dist);
 // At tile boundaries a lone invalid elevation can form a vertical spike.
 // Limit this repair to isolated end samples with three low neighbours.
 for(let i=2*N-1;i<N*(N-1);i+=N){
  const ref=Math.max(heights[i-N],heights[i+N],heights[i-1]);
  if(heights[i]-ref>500)heights[i]=heights[i-1]
 }
 for(let j=0;j<N*N;j++){
  const x=p.getX(j),y=-p.getY(j),r=Math.hypot(x,y);
  const t=Math.min(1,Math.max(0,(r-radius)/(radius*1.84)));
  const drop=Math.max(0,r-4300);
  const ground=(heights?.[j]||0)*t*t*(3-2*t)-drop*drop/12742000;
  p.setXYZ(j,ca*x+sa*y,-sa*x+ca*y,ground)
 }
 return g
}


// One 2-channel ground light map per active site. Stamping in world space
// keeps feet, wheels and plantings in contact with uneven or layered paving.
// The green channel carries warm spill from low landscape lights.
export function groundEffects(u,trees,crowd,gardens,marks){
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
 for(const [x,y,z,k,s] of crowd)if(z<1.48)data.push([x,y,.56*s,.48*s,.64]);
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
