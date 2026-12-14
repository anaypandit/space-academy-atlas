import * as T from './three.js';
// The sun pass stores an orthographic depth field, independent of camera motion.
// Shadows land on the map and on the other roofs. The translucent ground only
// darkens the map at contact points and inside cast shadows.
const vertex=`
attribute vec3 pigment;
attribute float surface;
varying vec3 vPos;
varying vec3 albedo;
varying float kind;
uniform vec2 solar;
uniform vec3 lightBox;
uniform bool baking;
#ifdef FOLIAGE
 attribute vec4 plant;
 attribute vec3 species;
 varying vec2 leafUv;
 varying vec3 canopyNormal;
#endif
void main(){
 vec3 p=position;
 #ifdef FOLIAGE
   float c=cos(plant.w),s=sin(plant.w);
   p.xy=mat2(c,s,-s,c)*position.xy*plant.z+plant.xy;
   canopyNormal=vec3((p.xy-plant.xy)/plant.z,position.z-1.43);
   p.z*=plant.z*species.x;
   albedo=species.y*vec3(.78,.94,.74);
   leafUv=uv*.5+vec2(mod(species.z,2.0),floor(species.z*.5))*.5;
   kind=9.;
 #else
   albedo=pigment;kind=surface;
 #endif
 vPos=p;
 if(baking){
   vec2 coord=(p.xy-p.z*solar-lightBox.xy)/lightBox.z;
   gl_Position=vec4(coord,.985-p.z/180.,1.);
 }else{
   gl_Position=projectionMatrix*vec4(p,1.);
 }
}`;
const fragment=`
varying vec3 vPos;
varying vec3 albedo;
varying float kind;
uniform sampler2D depthField;
uniform sampler2D groundMap;
uniform sampler2D pavingMap;
uniform sampler2D stoneMap;
uniform sampler2D aridMap;
uniform vec3 eye;
uniform vec2 solar;
uniform vec3 lightBox;
uniform bool baking;
uniform float texel;
uniform float warmth;
uniform bool reflectedPass;
uniform bool reflectionReady;
uniform sampler2D reflectionMap;
uniform vec2 viewport;
uniform bool moving;
uniform vec2 vista;
#ifdef FOLIAGE
 varying vec2 leafUv;
 varying vec3 canopyNormal;
 uniform sampler2D boughs;
#endif
float hash(vec2 p){
 vec3 m=fract(vec3(p.xyx)*.1031);
 m+=dot(m,m.yzx+33.33);
 return fract((m.x+m.y)*m.z);
}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
}
float seam(float n,float width){
 float dx=max(.0001,fwidth(n));
 return (1.-smoothstep(width,width+dx*.75,abs(fract(n+.5)-.5)))*(1.-smoothstep(.22,.76,dx));
}
vec2 projected(vec3 p){return ((p.xy-p.z*solar-lightBox.xy)/lightBox.z)*.5+.5;}
float visibility(vec3 p,float bias){
 vec2 st=projected(p);
 float z=.9925-(p.z+bias)/360.;
 float value=0.;
 vec2 px=st/texel-.5;
 vec2 i=(floor(px)+.5)*texel;
 vec2 f=fract(px);
 // Bilinear percentage-closer filtering.
 float v1=step(z,texture2D(depthField,i).r);
 float v2=step(z,texture2D(depthField,i+vec2(texel,0.)).r);
 float v3=step(z,texture2D(depthField,i+vec2(0.,texel)).r);
 float v4=step(z,texture2D(depthField,i+vec2(texel)).r);
 value=mix(mix(v1,v2,f.x),mix(v3,v4,f.x),f.y);
 return value;
}
float ao(vec3 p){
 vec2 st=projected(p);
 float val=0.;
 for(int j=0;j<8;j++){
   float t=float(j)*2.39996;
   vec2 ofs=vec2(cos(t),sin(t))*(1.2+.87*float(j));
   float z=(.9925-texture2D(depthField,st+ofs/(lightBox.z*2.)).r)*360.;
   val+=smoothstep(1.,7.,z-p.z);
 }
 return val*.125;
}
vec3 environment(vec3 dir,vec2 uv){
 float h=dir.z;
 float skyline=.055+.08*noise(dir.xy*33.)+.03*noise(dir.xy*123.);
 vec3 sky=mix(mix(vec3(1.05,.91,.77),vec3(1.37,.66,.285),warmth),mix(vec3(.19,.45,.78),vec3(.075,.18,.345),warmth),pow(max(0.,h),.53));
 float sunset=max(0.,dot(dir,normalize(vec3(solar,1.))));
 sky+=warmth*vec3(1.,.56,.22)*(pow(sunset,12.)*.52+pow(sunset,92.)*2.2);
 float clouds=moving?.12:noise(dir.xy*5.+uv*.002)*.18+noise(dir.xy*16.)*.08;
 sky+=smoothstep(.12,.23,clouds)*.19;
 vec3 earth=mix(vec3(.045,.075,.058),vec3(.24,.25,.22),noise(dir.xy*63.+uv*.013));
 return mix(earth,sky,smoothstep(skyline-.12,skyline+.09,h));
}
void main(){
 #ifdef FOLIAGE
  vec4 leaf=texture2D(boughs,leafUv);
  if(leaf.a<.42)discard;
 #endif
 if(baking){gl_FragColor=vec4(1.);return;}
 vec3 p=vPos;
 vec3 ray=normalize(eye-p);
 vec3 N=normalize(cross(dFdx(p),dFdy(p)));
 if(dot(N,ray)<0.)N=-N;
 vec3 L=normalize(vec3(solar,1.));
 float direct=max(.0,dot(N,L));
 vec3 R=reflect(-ray,N);
 float F=pow(clamp(1.-dot(ray,N),0.,1.),4.);
 float detail=1.-smoothstep(.72,4.2,length(fwidth(p)));
 float unit=lightBox.z*texel*2.;
 float vis=visibility(p+N*unit*.65,.21+unit*.86);
 if(reflectedPass&&p.z<.81)discard;
 float occl=moving||reflectedPass?.19*(1.-vis):ao(p);
 #ifdef GROUND
   float alpha=(1.-vis)*mix(.35,.49,warmth)+occl*.19;
   if(alpha<.002)discard;
   gl_FragColor=vec4(.024,.03,.044,alpha);
   #include <colorspace_fragment>
   return;
 #endif
 vec3 col=albedo;
 vec3 spec=vec3(0.);
 float b=0.;
 #ifdef FOLIAGE
   vec3 crown=pow(leaf.rgb,vec3(2.1))*albedo;
   float facing=max(0.,dot(normalize(canopyNormal),L));
   float foliageLight=.38+(.32+facing*.56)*vis;
   crown*=mix(vec3(.72,.83,.95),vec3(1.1,1.02,.97),facing);
   vec3 edge=normalize(canopyNormal);
   float rim=pow(1.-abs(dot(edge,ray)),2.5);
   col=crown*foliageLight*(1.-occl*.37);
   col*=mix(vec3(1.),mix(vec3(.51,.57,.72),vec3(1.72,1.03,.53),facing),warmth);
   col+=vec3(.225,.126,.033)*warmth*rim*vis*max(edge.z,0.);
 #else
 vec2 uv=p.xy;
 if(abs(N.z)<.6){
   uv=vec2(abs(N.x)>abs(N.y)?p.y:p.x,p.z);
 }
 vec2 tile=uv*.028;
 float grit=texture2D(stoneMap,tile).r*2.86;
 float mottle=noise(uv*.17)*.115+noise(uv*.044)*.14;
 vec3 emission=vec3(0.);
 if(kind<.5){
  // Weathered, ribbed standing seam and low-slope roof finishes.
  col*=.72+.18*grit+mottle*.78;
  float panel=max(seam(uv.y/1.35,.012),seam(uv.x/13.,.003));
  col*=1.-.125*panel;
  float specular=pow(max(0.,dot(R,L)),18.)*.23;
  spec=(.032+F*.08)*environment(R,uv)+specular*vec3(.92,.82,.68);
 }else if(kind<1.5){
  // Individual curtain-wall bays, metal mullions and sky reflection.
  vec2 cell=vec2(uv.x/2.14,uv.y/4.22);
  vec2 h=floor(cell);
  float drape=hash(h);
  vec2 pane=fract(cell);
  float bars=max(seam(cell.x,.024),seam(cell.y,.019));
  float jasper=hash(h+83.);
  float lit=step(.79-warmth*.35,jasper)*(.28+.48*drape);
  float curtain=step(.72,drape)*step(.50,pane.y);
  vec3 room=mix(vec3(.018,.045,.065),vec3(.32,.20,.12),lit);
  room+=lit*vec3(1.1,.7,.29)*smoothstep(.84,.87,pane.y);
  room+=vec3(.1,.092,.083)*curtain;
  vec3 refl=environment(normalize(R+vec3(.025*(drape-.5),0.,.022*(jasper-.5))),uv);
  room+=lit*vec3(.36,.17,.036)*length(vista);
  float interior=lit*(.53+.57*smoothstep(.26,.93,pane.y));
  float ceiling=smoothstep(.65,.87,pane.y)*(1.-smoothstep(.895,.97,pane.y));
  float mullion=1.-smoothstep(.4,.57,abs(N.z));
  emission+=warmth*mullion*(1.-bars)*vec3(1.21,.54,.165)*mix(.074,interior*(.67+.69*ceiling),.40+.6*detail);
  col=mix(room+col*.22,vec3(.19,.22,.225),bars);
  spec=mix(refl*(.17+.24*F+.025*jasper)*vec3(.69,.92,1.),vec3(.025),bars);
  spec+=vec3(1.1,.85,.51)*pow(max(dot(R,L),0.),190.)*.6;
  float smoothGlass=smoothstep(.36,.65,abs(N.z));
  float m=max(seam(p.x/2.6,.021),seam(p.y/3.5,.019));
  vec3 skylight=mix(albedo*.58,vec3(.47,.52,.56),m);
  col=mix(col,skylight,smoothGlass);
  spec=mix(spec,environment(R,p.xy)*(.12+.24*F),smoothGlass);
  col=mix(col,mix(albedo*.35+vec3(.016,.019,.022),albedo*.62,smoothGlass),.8*(1.-detail));
 }else if(kind<2.5){
  vec3 turf=texture2D(groundMap,uv/53.).rgb;
  float fern=texture2D(groundMap,uv.yx/138.).g;
  col*=clamp(.01+1.58*turf.g+.83*fern+.21*(grit-.6),.37,1.46)*mix(vec3(.81,.91,.83),vec3(1.13,1.06,.98),noise(uv*.032));
  float variation=noise(uv*.064)+noise(uv*.28)*.47;
  col*=mix(vec3(.68,.77,.61),vec3(1.35,1.19,.89),variation*.67);
  col*=1.-.05*step(.5,fract(uv.x/15.));
 }else if(kind<3.5){
  float slabs=texture2D(pavingMap,uv/9.).r*1.96;
  col*=.31+slabs*.50+grit*.08+mottle*.91;
  col*=1.-.16*max(seam(uv.x/3.8,.005),seam(uv.y/3.8,.005));
 }else if(kind<4.5){
  col*=.26+.66*grit+mottle*.55;
 }else if(kind<5.5){
  // Sample the light-space height field along the reflected ray to pick up dark banks.
  vec2 ripple=vec2(noise(uv*.29),noise(uv.yx*.51))-.5;
  vec3 r=normalize(R+vec3(ripple*.095,0.));
  float shore=0.;
  for(int j=1;j<=7;j++){
    if(moving&&j>4)break;
   float d=1.5*float(j)+.54*float(j*j);
    vec3 samplePos=p+r*d;
    float surfaceZ=(.9925-texture2D(depthField,projected(samplePos)).r)*360.;
    shore=max(shore,smoothstep(.25,4.1,surfaceZ-samplePos.z)*(1.-.012*d));
  }
  col=col*vec3(.27,.49,.70)*(.9+ripple.x*.37)*(1.-.42*shore);
  spec=environment(r,uv)*vec3(.58,.78,1.)*(.06+.5*F)*(.3+.7*vis)*(1.-.84*shore)+vec3(1.,.83,.58)*min(1.,5.*pow(max(.0,dot(r,L)),450.));
  // A second, mirrored camera pass draws the actual facades and tree crowns in the water.
  if(!reflectedPass&&reflectionReady){
   vec2 jitter=(vec2(noise(p.xy*1.3),noise(p.xy*vec2(.7,2.1)))-.5);
   vec2 st=gl_FragCoord.xy/viewport+(ripple*.0033+jitter*.0018)*vec2(.8,1.9);
   vec4 mirror=texture2D(reflectionMap,st);
   float strength=.42+.34*F;
   spec=mix(spec,mirror.rgb*vec3(.84,.92,.95)*strength,mirror.a);
   col*=1.-.6*mirror.a;
  }
 }else if(kind<6.5){
  float dry=texture2D(aridMap,tile).g*2.;
  col*=.21+.61*dry+.09*grit+mottle;
 }else if(kind<7.5){
  float metal=seam(uv.y/1.1,.019);
  col*=.825+.14*grit+.07*metal;
  spec=environment(R,uv)*(.059+.22*F)+vec3(.96,.89,.72)*pow(max(.0,dot(R,L)),31.)*.59;
 }else if(kind<8.5){
  col*=.52+grit*.19+mottle*1.4;
  col*=1.-.21*max(seam(uv.x/2.6,.01),seam(uv.y/.55,.015));
 }else{
  col*=.80+.16*grit+.10*mottle;
 }
 vec3 sun=mix(vec3(.85,.789,.70),vec3(1.39,.78,.337),warmth);
 vec3 sky=mix(vec3(.232,.285,.34),vec3(.335,.367,.432),max(N.z,0.));
 sky*=mix(vec3(1.),vec3(.56,.63,.775),warmth);
 vec3 bounce=vec3(.078,.064,.046)*(1.-abs(N.z));
 col=col*(sky+sun*direct*vis+bounce)*(1.-occl*.37);
 col+=spec*(.51+.49*vis)+emission;
 if(kind<1.5||kind>6.5){
   // Raking highlights on glass, aluminum and stone.
   float sheen=pow(max(dot(L,R),0.),36.);
   col+=warmth*vec3(1.,.56,.21)*vis*(sheen*.37+.14*F);
 }
 if(kind>4.5&&kind<5.5&&length(vista)>.1){
   float glint=pow(clamp(dot(normalize(R.xy),vista),0.,1.),864.)*smoothstep(.1,.23,R.z)*(1.-smoothstep(.58,.9,R.z));
   float streak=.4*noise(vec2(dot(p.xy,vista)*1.12,dot(p.yx,vista)*.97))+.6*noise(uv*1.8);
   streak=mix(.46,streak,detail);
   col+=vec3(1.,.74,.49)*glint*(.023+pow(streak,2.)*.68)*(.33+.67*vis);
 }
 if(kind>9.5)col=kind>10.5?vec3(1.,.67,.27):vec3(.78,.95,1.);
 col*=1.+.022*(hash(floor(gl_FragCoord.xy))-.5);
 #endif
 float air=smoothstep(150.,3000.,length(eye-p))*(.022+.062*warmth);
 float forward=pow(max(dot(normalize(vec3(solar,.6)),-ray),0.),10.);
 col+=warmth*vec3(1.,.55,.21)*forward*.049;
 col=mix(col,mix(vec3(.45,.53,.63),vec3(.78,.52,.34),warmth),air);
 col=mix(vec3(dot(col,vec3(.22,.71,.07))),col,1.05);
 gl_FragColor=vec4(clamp(col*1.055-.009,vec3(.001),vec3(1.)),1.);
 #include <colorspace_fragment>
}`;
const textures={};
function loadImage(name,map){
 if(textures[name])return textures[name];
 const t=new T.TextureLoader().load('materials/'+name+'.jpg',()=>map.triggerRepaint());
 t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;
 return textures[name]=t;
}
// One reusable foliage atlas: two deciduous crowns, conifers, palms.
function crowns(){
 if(textures.trees)return textures.trees;
 const c=document.createElement('canvas');c.width=c.height=1024;
 const k=c.getContext('2d');let seed=503;
 const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 function twig(x,y,u,v,width,color){
  k.strokeStyle=color;k.lineWidth=width;k.beginPath();k.moveTo(x,y);k.lineTo(u,v);k.stroke()
 }
 for(let i=0;i<4;i++){
  k.save();k.translate((i%2)*512,(1-Math.floor(i/2))*512);
  k.beginPath();k.rect(2,2,508,508);k.clip();
  twig(256,510,250,i===3?124:202,i===3?13:17,'#5d4b39');
  if(i===3){
   for(let j=0;j<28;j++){
    let a=j*2.4,h=70+next()*116,r=116+next()*129;
    for(let l=0;l<34;l++){
     let u=l/34,x=250+Math.cos(a)*r*u,y=135-h*u+u*u*167+Math.sin(a)*80*u;
     for(let s of [-1,1])twig(x,y,x+s*(25+17*next())*(1-u*.8),y+23*next()+10,4+6*next(),'hsl('+(76+next()*15)+',38%,'+(19+next()*28)+'%)')
    }
   }
  }else{
   for(let j=0;j<180;j++){
    const t=next()*Math.PI*2,r=Math.sqrt(next());
    let x=256+r*Math.cos(t)*193,y=202+r*Math.sin(t)*155;
    if(i===2){y=380-j*1.83;x=254+Math.cos(t)*y*.45*r}
    twig(253,Math.min(y+87,402),x,y,5,'#565339');
    let L=19+next()*14-y*.017;
    for(let z=0;z<79;z++){
      const a=next()*6.2832,rad=next()**.6*(i===2?36:47);
      const v=x+Math.cos(a)*rad,u=y+Math.sin(a)*rad*.79;
      k.fillStyle='hsl('+(i===0?85:i===1?70:102)+', '+(21+next()*23)+'%,'+(L+(u<y?7:0)+next()*14)+'%)';
      k.beginPath();k.arc(v,u,2+next()*9,0,6.29);k.fill()
    }
   }
  }
  k.restore()
 }
 const t=new T.CanvasTexture(c);t.anisotropy=4;return textures.trees=t
}
function canopy(data){
 const g=new T.InstancedBufferGeometry(),pts=[],uv=[];
 for(let side=0;side<3;side++){
  let a=Math.PI/3*side;
  for(let [x,y] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
   pts.push(x*Math.cos(a),x*Math.sin(a),y*2.35);
   uv.push(x*.495+.5,.009+y*.982);
  }
 }
 // Crown cover from overhead, with an irregular perimeter that tapers into the side branches.
 for(let i=0;i<7;i++){
  for(let t of [i,i+1,null]){
   let x=t===null?0:Math.sin(t*Math.PI*2/7),y=t===null?0:Math.cos(t*Math.PI*2/7);
   pts.push(x*.81,y*.81,t===null?2.03:1.35+.125*Math.sin(t*4));uv.push(x*.46+.5,.585+y*.395)
  }
 }
 const attr=(name,items,n)=>g.setAttribute(name,new T.Float32BufferAttribute(items,n));
 attr('position',pts,3);attr('uv',uv,2);
 const plants=[],styles=[];
 for(let [x,y,r,tall,angle,light,variant] of data){
  plants.push(x,y,r,angle);styles.push(tall,light,variant)
 }
 g.setAttribute('plant',new T.InstancedBufferAttribute(new Float32Array(plants),4));
 g.setAttribute('species',new T.InstancedBufferAttribute(new Float32Array(styles),3));
 g.instanceCount=data.length;return g
}
function common(site,box){
 const angle=site.angle*Math.PI/180;
 const solar=site.id==='tx'?new T.Vector2(.59,-1.36):new T.Vector2(-1.04,.64).rotateAround(new T.Vector2(),-angle);
 const offset=new T.Vector3();box.getCenter(offset);
 const span=Math.max(box.max.x-box.min.x,box.max.y-box.min.y)/2+Math.max(65,box.max.z*2.84);
 const uniforms={};
 const values={solar,lightBox:new T.Vector3(offset.x,offset.y,span),eye:new T.Vector3(),baking:false,depthField:null,groundMap:null,pavingMap:null,stoneMap:null,aridMap:null,boughs:null,texel:1/2048,warmth:.14,moving:false,reflectedPass:false,reflectionReady:false,reflectionMap:null,viewport:new T.Vector2(),vista:site.id==="tx"?new T.Vector2(0,-1):site.id==="fl"?new T.Vector2(1,0):new T.Vector2(0,0)};
 for(let k in values)uniforms[k]={value:values[k]};
 return uniforms
}
export function buildObject(site,geometry,trees){
 geometry.computeBoundingBox();
 const root=new T.Group(),u=common(site,geometry.boundingBox);
 function part(g,defines={}){
  const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:u,defines,side:T.DoubleSide,transparent:!!defines.GROUND,depthWrite:!defines.GROUND,forceSinglePass:true}));
  m.frustumCulled=false;root.add(m);return m
 }
 part(geometry);
 if(trees.length)part(canopy(trees),{FOLIAGE:1});
 const box=u.lightBox.value;
 const g=new T.PlaneGeometry(box.z*2,box.z*2);
 g.translate(box.x,box.y,.014);
 const ground=part(g,{GROUND:1});
 root.userData={u,ground,water:geometry.attributes.surface.array.includes(5)};
 return root
}
export function modelLayer(make){
 return {
  id:'campus',type:'custom',renderingMode:'3d',enabled:true,
  onAdd(map,gl){
   this.map=map;this.camera=new T.Camera();this.scene=new T.Scene();
   this.renderer=new T.WebGLRenderer({canvas:map.getCanvas(),context:gl,antialias:true});
   this.renderer.autoClear=false;
   const n=map.getContainer().clientWidth<900?2048:3072;
   // Zero-duration gestures and orbit emit a move-end on every frame.
   // Restore accurate contact shadows only once the camera actually settles.
   let timer;
   map.on('move',()=>{
    if(!this.model||!this.enabled)return;
    this.model.userData.u.moving.value=true;clearTimeout(timer);
    timer=setTimeout(()=>{
     if(this.model){this.model.userData.u.moving.value=false;map.triggerRepaint()}
    },125)
   });
   const target=new T.WebGLRenderTarget(n,n);
   target.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType);
   this.depth=target;
   const nMirror=map.getContainer().clientWidth<740?512:1024;
   this.reflection=new T.WebGLRenderTarget(nMirror,nMirror,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   this.reflectMatrix=new T.Matrix4().makeScale(1,1,-1).setPosition(0,0,.62);
   this.reflectDirty=true;
   map.on('move',()=>{this.reflectDirty=true});
   this.maps={groundMap:loadImage('aerial_grass_rock',map),stoneMap:loadImage('asphalt_02',map),pavingMap:loadImage('concrete_pavement',map),aridMap:loadImage('grass_path_2',map),boughs:null};
   const prepare=()=>{this.maps.boughs=crowns()};
   if(window.requestIdleCallback)window.requestIdleCallback(prepare,{timeout:1250});
   else setTimeout(prepare,200);
  },
  // Raycast only once, at drag start, against the same geometry and projection
  // that produced the visible frame. Ignore ground shadows and foliage cards.
  pick(u,v){
   if(!this.enabled||!this.model||this.dirty||this.map.getZoom()<10.5)return null;
   const eye=this.model.userData.u.eye.value;
   const clipRay=new T.Vector3(2*u-1,1-2*v,0);
   clipRay.applyMatrix4(this.camera.projectionMatrix.clone().invert()).sub(eye).normalize();
   const mesh=this.model.children[0];
   const ray=new T.Raycaster(eye,clipRay);
   const hit=ray.intersectObject(mesh,false)[0];
   if(!hit||hit.point.z<.45)return null;
   return hit.point.clone().applyMatrix4(this.matrix)
  },
  lighting(golden,direction){
   if(!this.model)return;
   const u=this.model.userData.u;
   const az=(direction+(golden?15:-42)-this.angle)*Math.PI/180;
   const length=golden?2.30:1.15;
   u.solar.value.set(Math.sin(az)*length,-Math.cos(az)*length);
   u.warmth.value=golden?.95:.115;
   this.dirty=true;this.reflectDirty=true;this.map.triggerRepaint()
  },
  set(site){
   this.angle=site?.angle||0;
   if(site&&site.id===this.current&&this.model)return;
   this.current=site?.id;
   if(site&&!this.maps.boughs)this.maps.boughs=crowns();
   if(this.model){this.scene.remove(this.model);this.model.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});this.model=null}
   if(site){
    const p=maplibregl.MercatorCoordinate.fromLngLat(site.coord,0),s=p.meterInMercatorCoordinateUnits();
    this.matrix=new T.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(new T.Matrix4().makeRotationZ(site.angle*Math.PI/180)).scale(new T.Vector3(s,s,s));
    this.model=make(site);
    const u=this.model.userData.u;
    for(let k in this.maps)u[k].value=this.maps[k];
    this.scene.add(this.model);this.dirty=true;this.reflectDirty=true
   }
   this.map.triggerRepaint()
  },
  render(gl,args){
   if(!this.model||!this.enabled||this.map.getZoom()<10.5)return;
   const renderer=this.renderer,{u,ground}=this.model.userData;
   const projection=this.camera.projectionMatrix.fromArray(args.defaultProjectionData.mainMatrix).multiply(this.matrix);
   const eye=new T.Vector4(0,0,1,0).applyMatrix4(projection.clone().invert());
   u.eye.value.set(eye.x/eye.w,eye.y/eye.w,eye.z/eye.w);
   renderer.resetState();
   if(this.dirty){
    u.baking.value=true;ground.visible=false;u.depthField.value=null;
    renderer.setRenderTarget(this.depth);renderer.clear(true,true,false);
    renderer.render(this.scene,this.camera);
    renderer.setRenderTarget(null);
    u.texel.value=1/this.depth.width;u.depthField.value=this.depth.depthTexture;
    u.baking.value=false;ground.visible=true;this.dirty=false;
   }
   u.viewport.value.set(gl.drawingBufferWidth,gl.drawingBufferHeight);
   u.reflectionReady.value=this.model.userData.water&&!u.moving.value&&this.map.getZoom()>=14;
   if(u.reflectionReady.value&&this.reflectDirty){
     const saved=projection.clone();
     u.reflectedPass.value=true;u.reflectionMap.value=null;
     projection.multiply(this.reflectMatrix);ground.visible=false;
     u.eye.value.z=.62-u.eye.value.z;
     renderer.setRenderTarget(this.reflection);
     renderer.setClearColor(0x000000,0);renderer.clear(true,true,false);
     renderer.render(this.scene,this.camera);
     renderer.setRenderTarget(null);
     projection.copy(saved);ground.visible=true;
     u.reflectedPass.value=false;u.eye.value.z=.62-u.eye.value.z;
     u.reflectionMap.value=this.reflection.texture;this.reflectDirty=false
   }
   renderer.render(this.scene,this.camera)
  }
 }
}
