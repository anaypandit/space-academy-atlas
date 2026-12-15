import * as T from './three.js';

// A room has its own lighting and depth, so the enclosing campus shell never
// cuts through a wall, a desk or the media surfaces inside the room.
const project = `
 varying vec3 world;
 varying float finish;
 varying vec3 tint;
 attribute vec3 pigment;
 attribute float surface;
 void main(){
   world=position;
   tint=pigment;
   finish=surface;
   gl_Position=projectionMatrix*vec4(position,1.);
 }`;

// The same floor contact applies to tiled image surfaces and solid meshes.
// A world-aligned field keeps furniture anchored when the viewer turns.
const contacts=`
 uniform vec3 contactBox;
 uniform sampler2D contactField;
 uniform float floorZ;
 float grounded(vec3 p,float normalZ){
   float z=abs(p.z-floorZ);
   if(z>.24||normalZ<.05)return 1.;
   vec2 coord=(p.xy-contactBox.xy)/(2.*contactBox.z)+.5;
   vec2 d=abs(coord-.5);
   float mask=(1.-smoothstep(.41,.5,max(d.x,d.y)))*(1.-smoothstep(.035,.24,z));
   float amount=texture2D(contactField,coord).r;
   return 1.-amount*.87*mask*normalZ;
 }
`;
const shade = `
 ${contacts}
 varying vec3 world;
 varying float finish;
 varying vec3 tint;
 uniform vec3 eye;
 uniform vec2 viewport;
 uniform mat4 unproject;
 uniform highp sampler2D indoorDepth;
 #ifdef POLISHED_FLOOR
 uniform bool reflectedPass;
 uniform sampler2D reflectionMap;
 uniform vec3 sunsetAt;
 uniform float sunsetPower;
 #endif
 uniform float warmth;
 uniform float exposure;
 uniform float radius;
 uniform vec4 lights[8];
 uniform vec3 hues[8];
 uniform vec3 center;
 uniform vec3 span;

 float hash(vec2 p){
   vec3 a=fract(p.xyx*.1031);
   a+=dot(a,a.zyx+33.33);
   return fract((a.x+a.y)*a.z);
 }
 float noise(vec2 p){
   vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),
              mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
 }
 // Depth prepass and reconstruction use the actual tour matrix, including
 // the optical shift of each matching photograph. Samples stay in metres.
 float obscurance(vec3 p,vec3 n,float distanceToEye){
   vec2 uv=gl_FragCoord.xy/viewport;
   vec2 pixel=1./viewport;
   float disk=clamp(radius/max(.35,distanceToEye),3.,96.);
   float a=hash(floor(gl_FragCoord.xy)) * 6.28318;
   vec2 axis=vec2(cos(a),sin(a));
   mat2 rotate=mat2(-.73737,.67549,-.67549,-.73737);
   float sum=0.;
   for(int j=0;j<14;j++){
     float t=(float(j)+.42)/14.;
     axis=rotate*axis;
     vec2 coord=uv+axis*pixel*(1.45+disk*t*t);
     float z=texture2D(indoorDepth,coord).x;
     if(z>=.999998||min(coord.x,coord.y)<.001||max(coord.x,coord.y)>.999)continue;
     vec4 point=unproject*vec4(vec3(coord,z)*2.-1.,1.);
     vec3 v=point.xyz/point.w-p;
     float d=length(v);
     float o=clamp((dot(n,v)-.0028)/max(.009,d)-.055,0.,1.);
     sum+=o*(1.-smoothstep(.015,.82,d));
   }
   return clamp(1.-sum*.215,.275,1.);
 }
 void main(){
   #ifdef POLISHED_FLOOR
   if(reflectedPass&&world.z<=floorZ+.003)discard;
   #endif
   vec3 N=normalize(cross(dFdx(world),dFdy(world)));
   vec3 toEye=eye-world;
   vec3 V=normalize(toEye);
   if(dot(N,V)<0.)N=-N;
   vec3 R=reflect(-V,N);
   float fresnel=pow(clamp(1.-dot(V,N),0.,1.),4.);
   #ifdef CLEAR_PANEL
    vec3 a=mix(tint,vec3(.65,.78,.88),.38+.16*R.z);
    float window=smoothstep(-.12,.78,R.z)*(.6+.4*abs(R.x));
    vec3 reflected=mix(vec3(.15,.20,.26),vec3(.82,.9,1.),window);
    gl_FragColor=vec4(mix(a,reflected,.28+.25*fresnel),.103+.36*fresnel);
    #include <colorspace_fragment>
    return;
   #endif
   float d=length(toEye);
   #ifdef POLISHED_FLOOR
   // The mirrored pass sees the underside of objects and a different depth field.
   float ambient=reflectedPass?1.:obscurance(world,N,d);
   #else
   float ambient=obscurance(world,N,d);
   #endif
   if(abs(world.z-floorZ)<.24)ambient*=grounded(world,N.z);
   vec2 uv=abs(N.z)>.58?world.xy:(abs(N.x)>abs(N.y)?world.yz:world.xz);
   float detail=1.-smoothstep(.006,.14,length(fwidth(uv)));
   float grain=noise(uv*62.)-.5;
   vec3 base=tint;
   vec3 lightColor=mix(vec3(.94,.98,1.06),vec3(1.09,.96,.86),warmth);
   vec3 towardsCenter=(center-world)/max(span,vec3(1.));
   float rim=clamp(length(towardsCenter)*.41,0.,1.);
   float pool=1.-.17*rim*rim;
   float up=.55+.31*max(0.,N.z)+.13*max(0.,dot(N,normalize(vec3(-.4,-.25,.66))));
   vec3 irradiance=pool*(up*lightColor+.103+.081*N.x+.044*N.y);
   // The room is lit both by ceiling diffusers and bounced light from the
   // floor. Short gradients prevent large walls from reading as flat paint.
   float high=smoothstep(floorZ+.15,floorZ+4.,world.z);
   irradiance*=mix(.89,1.05,high)+.055*max(0.,N.z);
   vec3 gleam=vec3(0.);
   for(int j=0;j<8;j++){
     vec3 L=lights[j].xyz-world;
     float dist2=dot(L,L);
     float falloff=lights[j].w/(1.5+dist2);
     L=normalize(L);
     float facing=max(0.,dot(N,L));
     irradiance+=hues[j]*(facing+.04)*min(.43,falloff);
     gleam+=hues[j]*min(1.,2.2*falloff)*pow(max(.0,dot(L,R)),19.);
   }
   float wallFade=smoothstep(0.,.38,world.z-floorZ);
   irradiance*=mix(.77,1.,max(wallFade,abs(N.z)));
   float metallic=float(abs(finish-7.)<.1||abs(finish-13.)<.1);
   if(abs(finish-19.)<.1){
     vec2 coords=vec2(dot(uv,vec2(1.,.07)),uv.y);
     float fiber=noise(coords*vec2(43.,1.7))+.48*noise(coords*vec2(157.,5.));
     base*=mix(1.,.74+.34*fiber,.5+.5*detail);
   }else if(abs(finish-6.)<.1||abs(finish-2.)<.1){
     base*=.54+.46*noise(uv*4.)+.37*noise(uv*38.)+.23*grain;
   }else if(abs(finish-13.)<.1||abs(finish-14.)<.1||abs(finish-1.)<.1){
     base=mix(base,vec3(.18,.24,.36),.1+.45*fresnel);
   }else if(abs(finish-8.)<.1){
     vec2 a=uv*vec2(3.,11.);
     a.x+=.5*mod(floor(a.y),2.);
     base*=.8+.32*hash(floor(a));
   }else base*=1.+grain*.052*detail;
   float spec=.032+.3*metallic+.11*fresnel;
   if(metallic>.5){
     // Soft light bands on curved metal, with a cooler sky-facing edge.
     float band=smoothstep(-.14,.5,R.z);
     float line=pow(max(0.,1.-abs(R.z-.38)*6.),2.);
     vec3 reflection=mix(vec3(.10,.085,.072),vec3(.66,.74,.84),band);
     reflection+=vec3(.59,.55,.44)*line*(.5+.5*R.y);
     base=mix(base,reflection*(.52+.69*base),.19+.26*fresnel);
   }
   vec3 color=base*irradiance*ambient*exposure;
   color+=(gleam*spec+vec3(.035,.045,.06)*fresnel*(metallic+.23))*ambient;
   #ifdef POLISHED_FLOOR
   if(!reflectedPass&&abs(finish-16.)<.1&&abs(world.z-floorZ)<.005){
    // The surface is slightly rougher across the long axis of the stone.
    // Use a small, elongated footprint which widens toward the horizon.
    vec2 texel=1./vec2(textureSize(reflectionMap,0));
    float grainA=noise(uv*vec2(12.,28.))-.5;
    float gloss=noise(uv*vec2(.34,.84));
    vec2 dr=texel*vec2(.46,1.6)*(.42+.85*fresnel+.36*gloss);
    vec2 st=gl_FragCoord.xy/viewport+dr*vec2(grain,grainA);
    vec3 sampleColor=texture2D(reflectionMap,st).rgb*.28;
    sampleColor+=.21*(texture2D(reflectionMap,st+dr).rgb+texture2D(reflectionMap,st-dr).rgb);
    dr*=vec2(-1.32,2.26);
    sampleColor+=.15*(texture2D(reflectionMap,st+dr).rgb+texture2D(reflectionMap,st-dr).rgb);
    float amount=(.105+.45*fresnel)*(.89+.18*gloss);
    color=mix(color,sampleColor*vec3(1.095,1.03,.99)*ambient,amount);
    color+=gleam*vec3(.21,.156,.116)*ambient;
    // Sample the low sun across a wider patch of stone, attenuating
    // the glint wherever the actual reflection is obstructed.
    vec3 dir=normalize(sunsetAt-world);
    vec3 spread=(R-dir)*vec3(33.,33.,9.);
    float glint=exp(-dot(spread,spread))*(.85+.36*grainA);
    color+=vec3(1.,.512,.226)*glint*sunsetPower*warmth*
     smoothstep(.17,.74,sampleColor.r)*(.73+.28*noise(uv*vec2(17.,2.)))*ambient;
   }
   #endif
   if(abs(finish-18.)<.1)color=base*mix(1.19,1.43,warmth)+.022;
   if(abs(finish-11.)<.1)color=vec3(1.32,.88,.46);
   if(abs(finish-10.)<.1)color=vec3(.82,1.03,1.22);
   color*=.99+.02*hash(gl_FragCoord.xy);
   color=color*(1.+.27*color)/(1.+.42*color);
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
 }`;

// Estimate the emitting area of each diffuser, then merge nearby samples.
// Screens and small indicators contribute less than overhead luminaires.
function fixtures(geometry,room) {
 const {position:p,surface:kind,pigment:color}=geometry.attributes;
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),cross=a.clone(),normal=a.clone();
 const cells=new Map();
 for(let i=0;i<p.count;i+=3){
  const m=kind.getX(i);
  if(m!==18&&m!==11&&m!==10)continue;
  a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
  const area=cross.subVectors(b,a).cross(normal.subVectors(c,a)).length()*.5;
  // Very large luminous triangles are backdrops and window horizons.
  if(area>180)continue;
  const power=Math.min(8,area)*(color.getX(i)*.26+color.getY(i)*.64+color.getZ(i)*.1);
  if(power<.0002)continue;
  const pos=a.add(b).add(c).multiplyScalar(1/3);
  const key=[pos.x,pos.y,pos.z].map(k=>Math.floor(k/3)).join(',');
  if(!cells.has(key))cells.set(key,{xyz:new T.Vector3(),rgb:new T.Vector3(),s:0});
  const cell=cells.get(key);
  cell.s+=power;
  cell.xyz.addScaledVector(pos,power);
  cell.rgb.addScaledVector(b.fromBufferAttribute(color,i),power)
 }
 const eye=new T.Vector3(...room.eye);
 const tops=[...cells.values()];
 for(const cell of tops){
  cell.xyz.multiplyScalar(1/cell.s);
  cell.score=Math.min(cell.s,10)/(10+cell.xyz.distanceToSquared(eye));
 }
 tops.sort((a,b)=>b.score-a.score);
 const lights=[],hues=[];
 for(let j=0;j<8;j++){
  const cell=tops[j];
  if(cell){
   lights.push(new T.Vector4(...cell.xyz.toArray(),Math.min(3.8,.16+Math.sqrt(cell.s)*1.44)));
   hues.push(cell.rgb.multiplyScalar(.67/cell.s).addScalar(.33))
  }else{lights.push(new T.Vector4(0,0,0,0));hues.push(new T.Vector3())}
 }
 return {lights,hues}
}
export function setupRoom(group,room,panels,site) {
 const data=group.userData, u=data.u, main=group.children[0];
 data.indoor=true;data.room=room;data.displays=[];
 const bounds=main.geometry.boundingBox;
 const {lights,hues}=fixtures(main.geometry,room);
 Object.assign(u,{
  unproject:{value:new T.Matrix4()},indoorDepth:{value:null},radius:{value:500},
  floorZ:{value:room.floor??0},exposure:{value:room.fill??1},
  lights:{value:lights},hues:{value:hues},
  center:{value:bounds.getCenter(new T.Vector3())},span:{value:bounds.getSize(new T.Vector3())}
 });
 for(const mesh of group.children){
  const pane=mesh.material.defines?.GLAZED;
  if(mesh!==main&&!pane)continue;
  mesh.material.dispose();
  mesh.material=new T.ShaderMaterial({
   side:T.DoubleSide,transparent:!!pane,depthWrite:!pane,forceSinglePass:true,
   uniforms:u,defines:{...(pane?{GLAZED:1,CLEAR_PANEL:1}:{}),...(room.mirrorFloor?{POLISHED_FLOOR:1}:{})},
   vertexShader:project,fragmentShader:shade
  });
 }
 if(room.mirrorFloor){
  u.sunsetAt={value:new T.Vector3(...(room.sunPosition??[0,0,1]))};
  u.sunsetPower={value:room.sunPosition?.length===3?1:0};
  data.floorMirror=new T.Matrix4().makeScale(1,1,-1).setPosition(0,0,2*u.floorZ.value);
  data.cameraPose=new T.Matrix4()
 }
 data.ground.visible=false;
 const depthScene=new T.Scene();
 const occluder=new T.Mesh(main.geometry,new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}));
 occluder.frustumCulled=false;
 depthScene.add(occluder);
 data.depthScene=depthScene;
 for(const [src,vertices] of panels){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices.position,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(vertices.uv,2));
  const screen=new T.Mesh(geometry,new T.MeshBasicMaterial({
   color:0x1d3041,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }));
  // The low textile surfaces share this material path with monitors.
  // Give the textiles the same contact shading as adjacent solid floors.
  const floor=room.floor??0;
  if(vertices.position.some((v,i)=>i%3===2&&Math.abs(v-floor)<.1)){
   screen.material.onBeforeCompile=shader=>{
    for(const name of ['contactField','contactBox','floorZ'])shader.uniforms[name]=u[name];
    shader.vertexShader='varying vec3 localPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPoint=position;');
    shader.fragmentShader='varying vec3 localPoint;\n'+contacts+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 plane=normalize(cross(dFdx(localPoint),dFdy(localPoint)));
     outgoingLight*=grounded(localPoint,abs(plane.z));
     #include <opaque_fragment>`);
   };
  }
  if(room.sunPosition&&vertices.position.some(v=>Math.abs(v)>300)){
   // Only the distant panoramic sky receives a halo. Architecture and
   // trees occlude the sun naturally in both the normal and reflected view.
   screen.material.onBeforeCompile=shader=>{
    for(const name of ['eye','sunsetAt','warmth'])shader.uniforms[name]=u[name];
    shader.vertexShader='varying vec3 skyPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skyPoint=position;');
    shader.fragmentShader='varying vec3 skyPoint; uniform vec3 eye; uniform vec3 sunsetAt; uniform float warmth;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
       // The horizon strip folds into a point at the zenith. Blend into a
       // continuous overhead patch of the same cloud image before the UVs
       // pinch. Use dome coordinates so a turn or mirror pass keeps it fixed.
       #ifdef USE_MAP
        vec3 dome=normalize(skyPoint);
        vec2 zenithUV=vec2(.46,.855)+dome.xy*vec2(.21,.153);
        vec3 zenith=mix(vec3(.044,.102,.239),texture2D(map,zenithUV).rgb,.18);
        outgoingLight=mix(outgoingLight,zenith,smoothstep(.475,.705,dome.z));
       #endif
       vec3 delta=(normalize(skyPoint-eye)-normalize(sunsetAt-eye))*vec3(.79,.79,1.13);
       float d=dot(delta,delta);
       vec3 glow=vec3(1.,.505,.202)*exp(-d*88.)*.71+vec3(1.,.346,.071)*exp(-d*19.)*.27;
       outgoingLight+=warmth*glow+vec3(.27,.19,.078)*exp(-d*630.);
       #include <opaque_fragment>`);
   }
  }
  screen.frustumCulled=false;
  group.add(screen);
  const image=site.gallery.find(i=>i.src===src||i.full===src||i.full?.endsWith('/'+src));
  data.displays.push({screen,source:image?.full||src,fallback:image?.src||src});
 }
 return group
}
export function connectDisplays(model,map){
 const data=model.userData;
 data.alive=true;
 const loader=new T.TextureLoader();
 for(const {screen,source,fallback} of data.displays) {
  function load(src){
   const image=loader.load(src,t=>{
    if(!data.alive){t.dispose();return}
    t.anisotropy=4;
    t.colorSpace=T.SRGBColorSpace;
    screen.material.map=t;screen.material.color.set(0xffffff);
    screen.material.needsUpdate=true;
    map.triggerRepaint()
   },undefined,()=>{
    image.dispose();
    if(data.alive&&src!==fallback)load(fallback)
   });
  }
  load(source)
 }
}
export function drawRoom(layer,width,height){
 const {renderer,camera,model,scene}=layer;
 const {u,depthScene,sky}=model.userData;
 const eye=layer.walk.eye;
 const stamp=u.localBox.value;
 if(stamp.z<1||Math.hypot(eye.x-stamp.x,eye.y-stamp.y)>stamp.z*.36){
  stamp.set(eye.x,eye.y,layer.room.site==='fl'?54:28);
  model.userData.effects(stamp);
 }
 const size=Math.min(1,1920/Math.max(width,height));
 const w=Math.round(size*width),h=Math.round(size*height);
 if(!layer.roomDepth){
  const t=layer.roomDepth=new T.WebGLRenderTarget(w,h);
  t.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 }
 const target=layer.roomDepth;
 if(target.width!==w||target.height!==h)target.setSize(w,h);
 u.radius.value=.5*width/Math.tan(layer.walk.fov*Math.PI/360)*.44;
 u.viewport.value.set(width,height);
 u.unproject.value.copy(camera.projectionMatrix).invert();
 u.skyInverse.value.copy(u.unproject.value);
 sky.visible=true;
 renderer.setRenderTarget(target);
 renderer.clear(false,true,false);
 renderer.render(depthScene,camera);
 renderer.setRenderTarget(null);
 renderer.setViewport(0,0,width,height);
 u.indoorDepth.value=target.depthTexture;
 // Reuse the exterior light atlas only on trees or planting in the distance.
 u.depthField.value=layer.depth.depthTexture;
 // Reuse the atlas reflection target. The mirrored camera has the same
 // optical shift as the actual stop, even during a drag or comparison.
 const {floorMirror,cameraPose}=model.userData;
 if(floorMirror){
  const projection=camera.projectionMatrix;
  cameraPose.copy(projection);
  u.reflectionMap.value=null;
  u.reflectedPass.value=true;
  u.eye.value.z=2*u.floorZ.value-eye.z;
  projection.multiply(floorMirror);
  u.skyInverse.value.copy(projection).invert();
  renderer.setRenderTarget(layer.reflection);
  try{
   renderer.setClearColor(0x393e45,1);
   renderer.clear(true,true,false);
   renderer.render(scene,camera)
  }finally{
   renderer.setRenderTarget(null);
   renderer.setViewport(0,0,width,height);
   projection.copy(cameraPose);
   u.eye.value.copy(eye);
   u.skyInverse.value.copy(u.unproject.value);
   u.reflectedPass.value=false;
   u.reflectionMap.value=layer.reflection.texture
  }
 }
 renderer.setClearColor(0x99c3eb,1);
 renderer.clear(true,true,false);
 renderer.render(scene,camera)
}
export function releaseRoom(model){
 const data=model.userData;
 data.alive=false;
 data.depthScene.children[0].material.dispose();
 for(const {screen} of data.displays)screen.material.map?.dispose();
 data.u.typeface.value?.dispose();
 data.u.contactField.value?.dispose();
 for(const part of model.children){part.geometry.dispose();part.material.dispose()}
}
