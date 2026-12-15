import {connectDisplays,drawRoom,releaseRoom} from './room-renderer.js?v=9';
import * as T from './three.js';
import {outdoorFloor} from './movement.js?v=9';
import {groundEffects,relief,gardenInstances,lettering,plantVertex,plantTransform,plantFragment,radiance,surroundings,localPerspective} from './scenery.js?v=9';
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
uniform vec3 eye;
#ifdef DETAIL
 ${plantVertex}
#endif
#ifdef LETTERS
 varying vec2 signUv;
#endif
#ifdef FOLIAGE
 attribute vec4 plant;
 attribute vec3 species;
 varying vec4 leafUv;
 varying vec3 canopyNormal;
 varying vec3 crownEdge;
#endif
void main(){
 vec3 p=position;
 #ifdef DETAIL
 ${plantTransform}
 #elif defined(LETTERS)
   albedo=pigment;kind=9.;signUv=uv;
 #elif defined(FOLIAGE)
   float c=cos(plant.w),s=sin(plant.w);
   // In steep views let the upper canopy cover the three side cards. The
   // crown remains centered over the same trunk through the transition.
   vec3 toEye=eye-vec3(plant.xy,1.43*plant.z*species.x);
   float above=baking?0.:smoothstep(.72,.97,toEye.z/max(.001,length(toEye)));
   // Only the seven crown triangles have vertices between the base
   // and top of each full-height card. Keep growth inside its radius.
   bool cap=position.z>.01&&position.z<2.34;
   // When flying through the inside of a crown, avoid drawing a
   // billboard through the lens. Leave the trunk visible at ground level.
   float top=2.35*plant.z*species.x;
   float radius=plant.z*mix(.11,1.,smoothstep(.13,.31,eye.z/top));
   vec3 gap=vec3(toEye.xy,1.75*(eye.z-clamp(eye.z,0.,top*.92)));
   float viewCover=smoothstep(1.01,1.23,length(gap)/radius);
   crownEdge=vec3(cap?position.xy:vec2(0.),viewCover);
   p.xy*=cap?1.+.23*above:1.-.68*above;
   p.z*=cap?1.+.072*above:1.-.25*above;
   p.xy=mat2(c,s,-s,c)*p.xy*plant.z+plant.xy;
   canopyNormal=vec3((p.xy-plant.xy)/plant.z,p.z-1.43);
   p.z*=plant.z*species.x;
   albedo=species.y*vec3(.78,.94,.74);
   float second=step(1.5,species.z);
   vec2 trimStart=vec2(.5*mod(species.z,2.0),mix(.553,.012,second));
   vec2 st=uv;
   if(cap){
    vec2 crop=species.z>2.5?vec2(.89,.55):species.z>1.5?vec2(.62,.87):vec2(.97,.77);
    st=mix(uv,vec2(.5,species.z>2.5?.75:.663)+(uv-vec2(.5,.585))*crop,above);
   }
   leafUv=vec4(trimStart+st*vec2(.5,mix(.447,.537,second)),st);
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
uniform float airfield;
uniform float waterfront;
uniform float warmth;
uniform bool reflectedPass;
uniform float mirrorZ;
uniform bool reflectionReady;
uniform sampler2D reflectionMap;
uniform vec2 viewport;
${radiance}
uniform sampler2D campusImage;
uniform sampler2D regionPhoto;
uniform bool regionLoaded;
uniform float siteExtent;
uniform float rotation;
uniform float shadeFill;
uniform bool nearReady;
uniform vec3 localBox;
uniform sampler2D nearShadow;
uniform sampler2D contactField;
uniform vec3 contactBox;
uniform float localPixel;
#ifdef DETAIL
 varying vec2 sceneUv;
 varying vec2 plantUv;
 uniform sampler2D garden;
#endif
#ifdef LETTERS
 uniform sampler2D typeface;
 varying vec2 signUv;
#endif
uniform vec2 vista;
#ifdef FOLIAGE
 varying vec4 leafUv;
 varying vec3 canopyNormal;
 varying vec3 crownEdge;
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
float pcf(vec2 st,vec3 p,float bias,sampler2D sunMap,float pixel){
 if(any(greaterThan(abs(st-.5),vec2(.498))))return 1.;
 float z=.9925-(p.z+bias)/360.;
 float value=0.;
 vec2 px=st/pixel-.5;
 vec2 i=(floor(px)+.5)*pixel;
 vec2 f=fract(px);
 // Bilinear percentage-closer filtering.
 float v1=step(z,texture2D(sunMap,i).r);
 float v2=step(z,texture2D(sunMap,i+vec2(pixel,0.)).r);
 float v3=step(z,texture2D(sunMap,i+vec2(0.,pixel)).r);
 float v4=step(z,texture2D(sunMap,i+vec2(pixel)).r);
 value=mix(mix(v1,v2,f.x),mix(v3,v4,f.x),f.y);
 return value;
}
float visibility(vec3 p,vec3 N){
 float u=lightBox.z*texel*2.;
 vec3 q=p+N*u*.57;
 float a=pcf(projected(q),q,.14+u*.61,depthField,texel);
 if(!nearReady)return a;
 float r=localBox.z*localPixel*2.;
 vec3 t=p+N*r*.69;
 vec2 st=(t.xy-t.z*solar-localBox.xy)/(2.*localBox.z)+.5;
 float weight=1.-smoothstep(.39,.483,max(abs(st.x-.5),abs(st.y-.5)));
 if(weight<.0001)return a;
 float bias=.022+r*.60;
 float b=pcf(st,t,bias,nearShadow,localPixel);
 float c=(pcf(st+localPixel*vec2(.77,.22),t,bias,nearShadow,localPixel)
         +pcf(st+localPixel*vec2(-.22,.77),t,bias,nearShadow,localPixel)
         +pcf(st+localPixel*vec2(-.77,-.22),t,bias,nearShadow,localPixel)
         +pcf(st+localPixel*vec2(.22,-.77),t,bias,nearShadow,localPixel))*.25;
 return mix(a,b*.43+.57*c,weight);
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
 vec2 xx=dir.xy;
 float skyline=.043+.052*noise(xx*34.)+.012*noise(xx*120.);
 vec3 sky=heavens(dir);
 vec3 earth=mix(vec3(.037,.058,.044),vec3(.242,.228,.185),noise(xx*63.+uv*.013));
 return mix(earth,sky,smoothstep(skyline-.10,skyline+.082,h));
}
vec2 contact(vec3 p){
 if(p.z>1.48||reflectedPass)return vec2(0.);
 vec2 st=(p.xy-contactBox.xy)/(2.*contactBox.z)+.5;
 vec2 d=abs(st-.5);
 float weight=1.-smoothstep(.414,.497,max(d.x,d.y));
 return texture2D(contactField,st).rg*weight*(1.-smoothstep(.61,1.48,p.z));
}
vec3 groundLight(vec3 c,vec2 light){
 return c*(1.-.87*light.x)+vec3(1.,.545,.216)*light.y*warmth*warmth*(.52+dusk*1.74);
}
void main(){
 if(reflectedPass&&(vPos.z<mirrorZ+.006||abs(kind-5.)<.4||abs(kind-16.)<.4))discard;
 #ifdef DETAIL
  ${plantFragment}
 #endif
 #ifdef LETTERS
  if(baking)discard;
  float opacity=texture2D(typeface,signUv).a;
  if(opacity<.44)discard;
  gl_FragColor=vec4(albedo+vec3(.015,.034,.054),1.);
  #include <colorspace_fragment>
  return;
 #endif
 #ifdef FOLIAGE
  // In the two right-hand atlas cells the trunks are offset from the
  // image center. Align the roots of all three cards without moving leaves.
  vec2 sampleUv=leafUv.xy;
  if(sampleUv.x>.5){
   float offset=sampleUv.y>.55?.071*(1.-smoothstep(.16,.34,leafUv.w)):.025*(1.-smoothstep(.34,.48,leafUv.w));
   sampleUv.x-=offset*2.*leafUv.z*(1.-leafUv.z);
  }
  // A tree-local, irregular leaf boundary hides the straight triangle
  // edges. Filter out fine detail as individual crowns recede.
  float radius=length(crownEdge.xy),lod=1.-smoothstep(.022,.14,length(fwidth(crownEdge.xy)));
  vec4 leaf=texture2D(boughs,sampleUv);
  if(leaf.a<.42)discard;
  if(touring&&!baking&&!reflectedPass&&crownEdge.z<1.&&crownEdge.z<hash(floor(gl_FragCoord.xy)))discard;
  if(!baking&&radius>.43){
   vec2 q=crownEdge.xy+albedo.rg*15.;
   float edge=.641+.183*(noise(q*8.)-.5)+lod*(.148*(noise(q*24.)-.5)+.093*(noise(q*65.)-.5));
   if(radius>edge)discard;
  }
 #endif
 #ifdef GLAZED
  if(baking)discard;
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
 #ifdef GLAZED
   // Clear curtain wall over a separately modelled room. Grazing angles
   // return sky, the perpendicular view admits more of the lit interior.
   vec3 reflected=environment(R,p.xy);
   float t=pow(1.-min(1.,abs(dot(ray,N))),3.);
   vec3 tint=mix(albedo,reflected*vec3(1.04,.96,1.03),.76);
   tint+=vec3(1.,.74,.41)*pow(max(.0,dot(R,L)),185.);
   float fresnel=.39+.53*t;
   #ifdef CLEAR_LAKE
    // Low-iron glazing in the open galleries transmits more light.
    if(abs(p.x)<51.&&p.y>109.&&p.y<195.)fresnel=.17+.74*t;
   #endif
   gl_FragColor=vec4(tint,fresnel);
   #include <colorspace_fragment>
   return;
 #endif
 float detail=1.-smoothstep(.72,4.2,length(fwidth(p)));
 float unit=lightBox.z*texel*2.;
 float vis=1.,occl=0.;
 #ifdef GROUND
 if(!touring||length(eye-p)<=900.){
 #endif
   vis=visibility(p,N);
   occl=reflectedPass?.19*(1.-vis):ao(p);
 #ifdef GROUND
 }
 #endif
 #ifdef GROUND
   if(touring){
    float c=cos(rotation),s=sin(rotation);
    vec2 coords=mat2(c,-s,-s,-c)*p.xy/siteExtent+.5;
    float dist=length(p-eye);
    vec2 uvA=coords;
    vec2 farUv=(coords-.5)*(siteExtent/16500.)+.5;
    vec3 region=pow(texture2D(regionPhoto,clamp(farUv,.001,.999)).rgb,vec3(2.2));
    vec3 satellite=pow(texture2D(campusImage,clamp(uvA,.001,.999)).rgb,vec3(2.2));
    vec3 terrain=mix(vec3(.16,.22,.092)*texture2D(groundMap,p.xy/11.).g*2.,vec3(.53,.37,.23)*texture2D(aridMap,p.xy/15.).r*1.83,climate);
    float edge=smoothstep(.42,.495,max(abs(coords.x-.5),abs(coords.y-.5)));
    float distant=smoothstep(.417,.5,max(abs(farUv.x-.5),abs(farUv.y-.5)));
    float slope=max(0.,dot(N,normalize(vec3(-solar,1.))));
    float crag=clamp(.77+(.5-slope)*.51+.11*noise(p.xy*.007),.43,1.);
    vec3 rock=mix(vec3(.087,.12,.135),vec3(.198,.166,.155),climate)*crag;
    vec3 outlying=mix(region,rock,distant);
    vec3 ground=mix(terrain,mix(satellite,regionLoaded?outlying:terrain,edge),smoothstep(17.,109.,dist));
    if(!regionLoaded)ground=mix(ground,rock,distant);
    ground*=mix(vec3(1.06),vec3(1.18,.94,.84),warmth)*(.44+vis*.56)*(1.-occl*.37);
    ground=groundLight(ground,contact(p));
    // Above campus altitude the entire city would otherwise be hidden
    // by the ground-level fog. Keep a soft falloff toward the horizon.
    float altitude=smoothstep(285.,1170.,eye.z);
    float density=mix(.000117,.000042,airfield)*mix(1.,.128,altitude);
    float haze=1.-exp(-density*dist);
    vec3 purple=mix(vec3(.42,.515,.642),vec3(.667,.539,.485),warmth);
    if(p.z>130.)haze*=1.-.54*smoothstep(130.,1050.,p.z);
    ground=mix(ground,purple,haze);
    if(winter)ground=mix(ground,vec3(.66,.76,.91)*(.51+.49*vis),.67);
    if(starry)ground*=vec3(.16,.22,.48);
    if(dusk>0.){
     float night=dusk*smoothstep(50.,320.,dist);
     float cool=dot(ground,vec3(.26,.64,.1));
     vec3 blueHour=ground*vec3(.13,.19,.42)+vec3(.021,.046,.11)*(.46+cool*1.3);
     // Preserve brighter linear features on the actual aerial at dusk.
     float glints=smoothstep(.26,.6,cool)*smoothstep(.63,.92,noise(p.xy*.17));
     ground=mix(ground,blueHour+vec3(.72,.36,.095)*glints*.16,night);
    }
    if(airfield>.5){
     float farSide=smoothstep(320.,2100.,dist);
     float light=warmth*farSide*smoothstep(-.3,.88,dot(normalize(-ray.xy),normalize(solar)));
     ground=ground*mix(vec3(1.),vec3(1.10,.95,.85),light)+vec3(.132,.047,.018)*light;
    }
    ground=mix(ground,purple,.63*smoothstep(22000.,31000.,dist));
    gl_FragColor=vec4(ground,1.);
    #include <colorspace_fragment>
    return;
   }
   float alpha=min(.72,(1.-vis)*mix(.35,.49,warmth)+occl*.19+contact(p).x*.42);
   if(alpha<.002)discard;
   gl_FragColor=vec4(.024,.03,.044,alpha);
   #include <colorspace_fragment>
   return;
 #endif
 vec3 col=albedo;
 vec3 spec=vec3(0.);
 float b=0.;
 #ifdef DETAIL
   vec3 paint=pow(cut.rgb,vec3(2.2));
   float rim=smoothstep(.29,.51,abs(plantUv.x-.5));
   col=paint*albedo*mix(vec3(.42,.49,.64),vec3(1.03,.99,.95),vis);
   col*=mix(vec3(1.),vec3(1.17,.91,.74),warmth);
   col*=.57+.43*smoothstep(.0,.21,plantUv.y);
   col+=rim*warmth*vec3(.073,.04,.011)*vis;
 #elif defined(FOLIAGE)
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
 }else if(kind<1.5||(kind>13.5&&kind<14.5)){
  // Individual curtain-wall bays, metal mullions and sky reflection.
  vec2 cell=vec2(uv.x/2.14,uv.y/4.22);
  vec2 h=floor(cell);
  float drape=hash(h);
  vec2 pane=fract(cell);
  float bars=max(seam(cell.x,.017),seam(cell.y,.015));
  if(kind>13.5)bars*=.41;
  float jasper=hash(h+83.);
  float lit=step(.79-warmth*.35,jasper)*(.28+.48*drape);
  float curtain=step(.72,drape)*step(.50,pane.y);
  vec3 room=mix(vec3(.018,.045,.065),vec3(.32,.20,.12),lit);
  room+=lit*vec3(1.1,.7,.29)*smoothstep(.84,.87,pane.y);
  room+=vec3(.1,.092,.083)*curtain;
  vec3 refl=environment(normalize(R+vec3(.025*(drape-.5),0.,.022*(jasper-.5))),uv);
  room+=lit*vec3(.36,.17,.036)*length(vista);
  // Perspective-correct window recess. Trace the near wall, floor and
  // ceiling of each bay, leaving a darker return against lit offices.
  vec3 I=normalize(vec3(dot(ray,normalize(vec3(N.y,-N.x,.00001))),ray.z,-abs(dot(ray,N))-.004));
  vec2 side=mix(pane,1.-pane,step(vec2(.0),I.xy));
  vec2 depth=side*vec2(2.14,4.22)/max(abs(I.xy),vec2(.001));
  float t=min(min(depth.x,depth.y),3.8/-I.z);
  vec3 hit=vec3(pane*vec2(2.14,4.22),0.)+I*t;
  float ceilingLight=(1.-smoothstep(.065,.072,abs(fract(hit.z*.43)-.5)))*smoothstep(4.1,4.22,hit.y);
  float louvers=seam(hit.y*7.,.036)*step(.69,drape);
  room+=lit*(vec3(.24,.15,.075)*ceilingLight+vec3(.042,.04,.033)*louvers);
  room*=.76+.39*step(1.2,t);
  float interior=lit*(.53+.57*smoothstep(.26,.93,pane.y));
  float ceiling=smoothstep(.65,.87,pane.y)*(1.-smoothstep(.895,.97,pane.y));
  float mullion=1.-smoothstep(.4,.57,abs(N.z));
  float glow=mix(.061,interior*(.61+.49*ceiling),.40+.6*detail);
  float lightBand=smoothstep(.73,.76,pane.y)*(1.-smoothstep(.79,.86,pane.y));
  emission+=warmth*mullion*(1.-bars)*vec3(1.19,.605,.218)*(glow*.83+lit*lightBand*.127);
  col=mix(room+col*.22,vec3(.19,.22,.225),bars);
  spec=mix(refl*(.25+.31*F+.036*jasper)*vec3(.69,.92,1.),vec3(.025),bars);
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
  float grain=texture2D(stoneMap,uv/6.).g;
  col*=.23+.54*grit+mottle*.55+.43*grain;
  col*=.83+.21*noise(uv*.39)+.14*noise(uv*1.68);
  spec+=vec3(.045,.044,.052)*F*(.47+grain);
 }else if(kind<5.5){
  // Sample the light-space height field along the reflected ray to pick up dark banks.
  vec2 ripple=vec2(noise(uv*.29),noise(uv.yx*.51))-.5;
  vec3 r=normalize(R+vec3(ripple*.095,0.));
  float shore=0.;
  for(int j=1;j<=7;j++){
    
   float d=1.5*float(j)+.54*float(j*j);
    vec3 samplePos=p+r*d;
    float surfaceZ=(.9925-texture2D(depthField,projected(samplePos)).r)*360.;
    shore=max(shore,smoothstep(.25,4.1,surfaceZ-samplePos.z)*(1.-.012*d));
  }
  col=col*vec3(.27,.49,.70)*(.9+ripple.x*.37)*(1.-.42*shore);
  spec=environment(r,uv)*vec3(.58,.78,1.)*(.06+.5*F)*(.3+.7*vis)*(1.-.84*shore)+vec3(1.,.83,.58)*min(1.,5.*pow(max(.0,dot(r,L)),450.));
  // A second, mirrored camera pass draws the actual facades and tree crowns in the water.
  // An elevated basin cannot use a mirror projected across the lake below.
  if(!reflectedPass&&reflectionReady&&abs(p.z-mirrorZ)<1.){
   vec2 jitter=(vec2(noise(p.xy*1.3),noise(p.xy*vec2(.7,2.1)))-.5);
   vec2 st=gl_FragCoord.xy/viewport+(ripple*.0033+jitter*.0018)*vec2(.8,1.9);
   vec4 mirror=texture2D(reflectionMap,st);
   float strength=.45+.38*F;
   vec3 horizon=heavens(r)*mix(vec3(.58,.74,.85),vec3(.82,.86,.98),F);
   spec=mix(spec,horizon*(.11+.51*F),.86*(1.-mirror.a));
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
  vec2 bricks=vec2(uv.x/.38,uv.y/.134);
  bricks.x+=mod(floor(bricks.y),2.)*.5;
  col*=.61+grit*.19+mottle*1.22;
  col*=.8+.32*hash(floor(bricks));
  col=mix(col,vec3(.37,.34,.32),.53*max(seam(bricks.x,.022),seam(bricks.y,.031)));
 }else if(kind>11.5&&kind<12.5){
  vec2 rib=vec2(uv.x/4.3,p.z/.64);
  float seams=max(seam(rib.y,.017),seam(rib.x,.004));
  col*=.72+.24*grit+.11*hash(floor(rib))-.38*seams;
  spec=environment(R,uv)*vec3(.26,.13,.093)*(.5+F)+vec3(1.44,.76,.47)*pow(max(.0,dot(R,L)),39.);
 }else if(kind>12.5&&kind<13.5){
  vec3 e=environment(R,uv);
  col*=.34;
  spec=e*mix(vec3(.10,.14,.17),vec3(.82,.83,.88),smoothstep(.12,.68,albedo.r))*(.72+F*.43);
  spec+=pow(max(.0,dot(R,L)),126.)*vec3(2.2,1.91,1.64);
 }else if(kind>19.5&&kind<20.5){
  // Reflected daylight through the two ends of the bridge light well.
  float pool=1.-smoothstep(.65,11.9,abs(p.x+.055*(p.y-171.)));
  col*=.39;
  emission=albedo*(.076+pool*(.67+.47*warmth))*(1.-.88*dusk);
 }else if(kind>18.5&&kind<19.5){
  float grain=noise(uv*vec2(31.,.72))+.53*noise(uv*vec2(177.,3.4));
  float joint=seam(uv.x*3.1,.017);
  col*=.68+.37*grain+.16*noise(uv.yx*.86)-.25*joint;
  spec+=vec3(.065,.044,.025)*pow(max(dot(reflect(-ray,N),L),0.),22.);
 }else if(kind>17.5&&kind<18.5){
  // Frosted interior panels and indirect illumination.
  emission=albedo*(.49+.48*warmth)*(.88+.17*noise(uv*.38));
  col*=.45;
 }else if(kind>15.5&&kind<16.5){
  vec2 st=uv/vec2(2.1,1.18);
  float polished=.51+noise(uv*.87)*.35+.14*grit;
  col*=.63+.28*texture2D(pavingMap,uv/8.).r+.07*noise(uv*2.);
  col*=1.-.28*max(seam(st.x,.006),seam(st.y,.009));
  vec3 reflection=heavens(R);
  if(reflectionReady&&!reflectedPass){
   vec4 mirrored=texture2D(reflectionMap,gl_FragCoord.xy/viewport);
   reflection=mix(reflection,mirrored.rgb,mirrored.a);
  }
  spec+=reflection*(.029+.135*F)*polished;
 }else if(kind>14.5){
  vec2 panel=uv/vec2(2.86,1.21);
  col*=.68+grit*.14+mottle*.83+.12*hash(floor(panel));
  col*=1.-.28*max(seam(panel.x,.006),seam(panel.y,.008));
 }else{
  col*=.80+.16*grit+.10*mottle;
 }
 vec3 sun=mix(vec3(.85,.789,.70),vec3(1.39,.78,.337),warmth);
 // Tone low-angle sunlight on the airfield separately from the
 // high-albedo arches. This keeps the grass close to the USGS footprint.
 if(airfield>.5){
  vec3 exposure=kind<2.5?vec3(.305,.40,.47):kind<4.5?vec3(.42,.47,.61):vec3(.73,.78,.91);
  sun*=mix(vec3(.87),exposure,warmth);
 }
 vec3 sky=mix(vec3(.232,.285,.34),vec3(.335,.367,.432),max(N.z,0.));
 sky*=mix(vec3(1.),vec3(.56,.63,.775),warmth);
 vec3 bounce=vec3(.078,.064,.046)*(1.-abs(N.z));
 if(shadeFill>0.)sky+=vec3(.32,.355,.387)*shadeFill;
 col=col*(sky+sun*direct*vis+bounce)*mix(vec3(1.),vec3(.38,.4,.59),dusk)*(1.-occl*.37);
 col+=spec*(.51+.49*vis)+emission*(1.+.36*dusk);
 if(kind<1.5||(kind>6.5&&kind<17.5)){
   // Raking highlights on glass, aluminum and stone.
   float sheen=pow(max(dot(L,R),0.),36.);
   col+=warmth*vec3(1.,.56,.21)*vis*(sheen*.37+.14*F);
 }
 #ifdef CLEAR_LAKE
  // Cool aluminum panels stay distinct from the warm soffits at sunset.
  if(p.z>4.&&kind<.5&&N.z>.68){
   col*=mix(vec3(1.),vec3(.68,.91,1.19),warmth);
   col+=vec3(.02,.045,.066)*max(0.,N.z-.4)*(1.-dusk);
  }
  if(kind>14.5&&kind<15.5){
   col*=mix(vec3(1.),vec3(.75,.93,1.17),warmth);
  }
  if(p.y>345.&&p.y<438.&&abs(p.x)<58.&&p.z>1.&&p.z<23.9&&abs(N.y)<.2){
   float edge=exp(-.79*abs(mod(436.58-p.y,9.64)-1.74));
   col+=warmth*vec3(.68,.304,.07)*(.022+.44*edge);
  }
  if(p.y>109.&&p.y<195.&&abs(p.x)<52.&&p.z>8.5&&p.z<19.6&&kind>13.5&&kind<14.5){
   col+=vec3(.14,.079,.043)*warmth;
  }
 #endif
 if(kind>4.5&&kind<5.5&&length(vista)>.1&&p.z<1.){
   float glint=pow(clamp(dot(normalize(R.xy),vista),0.,1.),864.)*smoothstep(.1,.23,R.z)*(1.-smoothstep(.58,.9,R.z));
   float streak=.4*noise(vec2(dot(p.xy,vista)*1.12,dot(p.yx,vista)*.97))+.6*noise(uv*1.8);
   streak=mix(.46,streak,1.-smoothstep(.18,.96,length(fwidth(uv))));
   col+=vec3(1.,.74,.49)*glint*(.023+pow(streak,2.)*.68)*(.33+.67*vis);
 }
 if(kind>9.5&&kind<11.5)col=kind>10.5?vec3(1.,.67,.27):vec3(.78,.95,1.);
 if(p.z<1.48&&abs(N.z)>.6&&(kind<4.5||kind>5.5))col=groundLight(col,contact(p));
 // Feather only the surrounding coastal surface into the same aerial
 // used by the terrain. Keep buildings, paths, seawalls and the moat crisp.
 if(waterfront>0.&&p.z<.24&&abs(N.z)>.9&&textureSize(campusImage,0).x>1){
  float fade=0.;
  if(waterfront>3.5){
   // The two ends of the Schuylkill, kept clear of the campus quays.
   if(kind>4.5&&kind<5.5)fade=max(smoothstep(2980.,3175.,-p.y),smoothstep(2120.,2400.,p.y));
  }else if(waterfront>2.5){
   // Tempe Town Lake continues west of the modeled shoreline.
   if(p.y< -250.)fade=smoothstep(1620.,1920.,-p.x);
  }else if(p.z<.152){
   float south=waterfront>1.5?p.y+190.:p.y;
   float edge=max(abs(p.x),max(-p.y,south));
   fade=smoothstep(516.,683.,edge);
   if(kind>4.5){
    fade=max(fade,.73*smoothstep(138.,639.,length(p.xy)));
    // A short sloping inlet passes beneath the bridge into the bayou.
    if(waterfront>1.5&&kind<5.5)fade*=1.-smoothstep(.136,.152,p.z);
   }
  }
  if(fade>0.){
   float c=cos(rotation),s=sin(rotation);
   vec2 uvA=mat2(c,-s,-s,-c)*p.xy/siteExtent+.5;
   vec3 sat=pow(texture2D(campusImage,clamp(uvA,.001,.999)).rgb,vec3(2.2));
   if(touring&&regionLoaded){
    float border=smoothstep(.42,.495,max(abs(uvA.x-.5),abs(uvA.y-.5)));
    vec2 farUV=(uvA-.5)*(siteExtent/16500.)+.5;
    sat=mix(sat,pow(texture2D(regionPhoto,farUV).rgb,vec3(2.2)),border);
   }
   sat*=mix(vec3(1.),vec3(1.06,.88,.74),warmth)*(.44+.56*vis);
   col=mix(col,sat,fade*smoothstep(22.,135.,length(eye-p)));
  }
 }
 col*=1.+.022*(hash(floor(gl_FragCoord.xy))-.5);
 #endif
 if(winter){
   float snow=0.;
   float drift=noise(p.xy*.62)+.19*noise(p.xy*3.);
   #ifdef FOLIAGE
    snow=smoothstep(.26,1.14,drift+.47*normalize(canopyNormal).z)*.86;
   #elif defined(DETAIL)
    snow=smoothstep(.35,1.,plantUv.y)*.65;
   #else
    float cover=kind>1.5&&kind<2.5?.96:kind<.5||p.z>2.?.82:.23;
    if(kind<4.5||kind>5.5) snow=cover*smoothstep(.54,.88,abs(N.z))*(.7+.27*drift);
   #endif
   col=mix(col,vec3(.77,.84,.97)*(.5+.5*vis)*(1.-occl*.35),snow);
 }
 if(starry)col=col*mix(vec3(.24,.31,.57),vec3(1.),smoothstep(.36,.81,max(col.r,col.g)));
 float aerialFactor=mix(1.,.135,smoothstep(285.,1170.,eye.z));
 float air=touring?1.-exp(-.000095*aerialFactor*length(eye-p)):smoothstep(150.,3000.,length(eye-p))*(.022+.062*warmth);
 if(airfield>.5) {
   air*=.15;
   float farView=smoothstep(60.,350.,eye.z);
   float amberLight=warmth*farView;
   float up=max(0.,N.z);
   // Washed aprons, white anodised roof panels, mown fields and anodised
   // edges catch different amounts of low-angle light across the site.
   if(kind>1.5&&kind<2.5){
     float roll=sin(p.x*.43+.34*noise(p.xy*.04));
     float stalk=noise(p.xy*vec2(.095,.03));
     col*=vec3(1.0,.98,.92)*(.88+.043*roll+.32*stalk);
     col+=vec3(.009,.005,.003)*warmth*up*vis;
   }
   if(kind>2.5&&kind<4.5){
     vec2 sampleAt=p.xy*vec2(.013,.045);
     float coarse=noise(sampleAt)*.36+noise(p.xy*.024)*.64;
     col*=.839+.35*coarse;
     if(kind<3.5){
       col+=vec3(.022,.017,.015)*warmth*up*vis;
       float wear=noise(p.xy*vec2(.04,.011)+1.75)*.34+noise(p.xy*vec2(.15,.17))*.23;
       col*=.86+.47*wear;
     }
   }
   col*=mix(vec3(1.),vec3(1.03,1.,1.05),amberLight);
   if(kind>4.5&&kind<5.5)col+=vec3(.27,.145,.083)*amberLight*max(0.,dot(-ray.xy,normalize(solar)));
   if(kind<1.5||kind>6.5){
    float roof=smoothstep(1.,12.,p.z);
    float arch=1.-smoothstep(115.,149.,length(p.xy));
    vec3 pearl=vec3(.26,.16,.092)*up+vec3(.114,.047,.014);
    col+=pearl*roof*amberLight*arch*.62;
   }
   col*=mix(vec3(1.02,1.02,1.01),vec3(1.065,1.09,1.12),warmth);
   if(p.z<.80&&kind<5.5){
    vec2 stamp=contact(p);
    col+=vec3(.43,.18,.055)*warmth*stamp.y*(.82+.15*farView);
    // Keep contact below wheels and poles in the light pools.
    col*=1.-.72*stamp.x;
   }
   // Ellington's outer ground, airstrips and canals meet the exact
   // boundary of the drawing. Fade those margins into the same aerial
   // as the terrain, including paving above the grass at the north end.
   if(p.z<.41&&abs(N.z)>.9&&kind>1.5&&(kind<6.5||abs(kind-9.)<.5)&&textureSize(campusImage,0).x>1){
    vec2 q=p.xy/.9+vec2(1237.,779.);
    float west=1.-smoothstep(-6.,112.,q.x);
    float north=1.-smoothstep(4.,128.,q.y);
    float east=smoothstep(2476.,2640.,q.x);
    float southernEdge=2028.+.316*clamp(q.x-1582.,0.,538.);
    float south=smoothstep(southernEdge-148.,southernEdge-8.,q.y);
    // The south-west strip ends short of the treatment ponds. Its
    // apron turns into a diagonal bank beyond the crossing.
    float edge=1432.+.375*clamp(q.y-1628.,0.,400.);
    float shoulder=kind>2.5&&kind<4.5?23.:110.;
    float join=smoothstep(1375.,1473.,q.y)*(1.-smoothstep(0.,shoulder,q.x-edge));
    float mask=max(max(north,south),max(max(west,east),join));
    if(mask>0.){
     float c=cos(rotation),s=sin(rotation);
     vec2 uvA=mat2(c,-s,-s,-c)*p.xy/siteExtent+.5;
     vec3 sat=pow(texture2D(campusImage,clamp(uvA,.001,.999)).rgb,vec3(2.2));
     if(touring&&regionLoaded){
      float border=smoothstep(.42,.495,max(abs(uvA.x-.5),abs(uvA.y-.5)));
      vec2 farUV=(uvA-.5)*(siteExtent/16500.)+.5;
      sat=mix(sat,pow(texture2D(regionPhoto,farUV).rgb,vec3(2.2)),border);
     }
     sat*=touring?mix(vec3(1.06),vec3(1.18,.94,.84),warmth):vec3(.94);
     col=mix(col,sat*(.44+.56*vis),mask*smoothstep(18.,105.,length(eye-p)));
    }
   }
   if(kind>6.5&&kind<7.5)col+=vec3(.08,.070,.065)*warmth*max(0.,N.z);
 }
 float forward=pow(max(dot(normalize(vec3(solar,.6)),-ray),0.),10.);
 col+=warmth*vec3(1.,.55,.21)*forward*mix(.049,.018,airfield);
 vec3 airColor=mix(mix(vec3(.45,.53,.63),vec3(.78,.52,.34),warmth),vec3(.07,.13,.28),dusk);
 col=mix(col,airColor,air);
 col=mix(vec3(dot(col,vec3(.22,.71,.07))),col,1.05);
 #if defined(DETAIL) || defined(FOLIAGE)
 col*=mix(vec3(1.),vec3(.35,.36,.51),dusk);
 #endif
 if(touring){
  col*=vec3(1.132,1.09,1.15);
  col=col*(1.+.319*col)/(1.+.583*col);
 }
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
function loadSheet(name,map){
 if(textures[name])return textures[name];
 let t=new T.TextureLoader().load('materials/'+name+'.webp',()=>map.triggerRepaint());
 t.anisotropy=4;return textures[name]=t;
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
  for(const t of [i,(i+1)%7,null]){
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
 const values={airfield:site.id==='ellington'?1:0,waterfront:site.id==='monroe'?1:site.id==='la'?2:site.id==='tempe'?3:site.id==='philadelphia'?4:0,solar,lightBox:new T.Vector3(offset.x,offset.y,span),eye:new T.Vector3(),baking:false,depthField:null,groundMap:null,pavingMap:null,stoneMap:null,aridMap:null,boughs:null,texel:1/2048,warmth:.14,rotation:angle,touring:false,skyAtlas:null,hasSky:false,amber:false,dusk:0,starry:false,winter:false,skyPower:site.id==='mesa'?.32:1,
  nearReady:false,nearShadow:null,contactBox:new T.Vector3(),contactField:null,localBox:new T.Vector3(),localPixel:1/2048,
  climate:['NV','AZ','CO','UT'].includes(site.code)&&site.id!=='flagstaff'?1:0,
  summit:site.id==='flagstaff'?.22:site.id==='mesa'?.054:['CO','NV','UT','WA'].includes(site.code)?.164:['WV','PA','CA','AL','TN'].includes(site.code)?.078:.01,
  launch:site.id==='fl'?1:0,downtown:site.id==='philadelphia'?1:0,siteExtent:site.extent,campusImage:null,regionPhoto:null,regionLoaded:false,demAvailable:false,shadeFill:0,garden:null,typeface:null,reflectedPass:false,mirrorZ:0,reflectionReady:false,reflectionMap:null,viewport:new T.Vector2(),vista:site.id==="tx"?new T.Vector2(0,-1):site.id==="fl"?new T.Vector2(1,0):new T.Vector2(0,0)};
 for(let k in values)uniforms[k]={value:values[k]};
 return uniforms
}
// Group actual horizontal water and polished stone by elevation. An upright
// blue sign or a small piece of trim is never a reason to redraw a campus.
function reflectors(geometry){
 const {position,surface}=geometry.attributes, xyz=position.array,kind=surface.array;
 const planes=new Map(),point=new T.Vector3();
 for(let i=0,j=0;i<kind.length;i+=3,j+=9){
  if(kind[i]!==5&&kind[i]!==16)continue;
  const z=xyz[j+2];
  if(Math.abs(xyz[j+5]-z)>.001||Math.abs(xyz[j+8]-z)>.001)continue;
  const area=Math.abs((xyz[j+3]-xyz[j])*(xyz[j+7]-xyz[j+1])-(xyz[j+6]-xyz[j])*(xyz[j+4]-xyz[j+1]))*.5;
  if(area<.00001)continue;
  const key=Math.round(z*1000);
  if(!planes.has(key))planes.set(key,{z,area:0,cells:new Map()});
  const plane=planes.get(key);
  plane.area+=area;
  const tile=Math.floor((xyz[j]+xyz[j+3]+xyz[j+6])/384)+4096*Math.floor((xyz[j+1]+xyz[j+4]+xyz[j+7])/384);
  if(!plane.cells.has(tile))plane.cells.set(tile,new T.Box3());
  const box=plane.cells.get(tile);
  for(let k=j;k<j+9;k+=3)box.expandByPoint(point.fromArray(xyz,k))
 }
 return [...planes.values()].filter(p=>p.area>20).sort((a,b)=>b.area-a.area).map(p=>({
  z:p.z,area:p.area,bounds:Array.from(p.cells.values(),b=>b.expandByScalar(.045))
 }))
}
// Pick one stable plane per viewpoint. Nearby reflecting pools take priority
// over distant rivers, including when both are visible in a ground-level view.
function reflectionHeight(planes,eye){
 let z=0,score=-1;
 for(const plane of planes){
  const influence=eye?Math.min(...plane.bounds.map(b=>b.distanceToPoint(eye))):0;
  const n=Math.sqrt(plane.area)/(1+influence*influence*.0008);
  if(n>score){score=n;z=plane.z}
 }
 return z
}

export function buildObject(site,geometry,trees,{gardens=[],signs=[],marks=[],panes=[]}={}){
 geometry.computeBoundingBox();
 const box3=geometry.boundingBox.clone();
 let pad=0;
 for(const [x,y,r,scale] of trees){
  box3.expandByPoint(new T.Vector3(x-r,y-r,0));
  box3.expandByPoint(new T.Vector3(x+r,y+r,2.35*r*scale));
  pad=Math.max(pad,Math.hypot(x,y)+r)
 }
 const root=new T.Group(),u=common(site,box3);
 function part(g,defines={}){
  if(site.id==='tx')defines.CLEAR_LAKE=1;
  const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:u,defines,side:T.DoubleSide,transparent:!!defines.GROUND,depthWrite:!defines.GROUND,forceSinglePass:true}));
  m.frustumCulled=false;root.add(m);return m
 }
 part(geometry);
 if(trees.length)part(canopy(trees),{FOLIAGE:1});
 if(gardens.length)part(gardenInstances(gardens),{DETAIL:1});
 if(signs.length){
   const [g,atlas]=lettering(signs);u.typeface.value=atlas;
   part(g,{LETTERS:1})
 }
 if(panes.length){
   const glass=new T.BufferGeometry(),buffer=new T.InterleavedBuffer(new Float32Array(panes),7);
   glass.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0));
   glass.setAttribute('pigment',new T.InterleavedBufferAttribute(buffer,3,3));
   glass.setAttribute('surface',new T.InterleavedBufferAttribute(buffer,1,6));
   const facade=part(glass,{GLAZED:1});
   facade.material.transparent=true;facade.material.depthWrite=false;
   facade.renderOrder=3
 }
 const box=u.lightBox.value;
 const g=new T.PlaneGeometry(box.z*2,box.z*2);
 g.translate(box.x,box.y,.014);
 const ground=part(g,{GROUND:1});
 const sky=surroundings(u);sky.visible=false;root.add(sky);
 const effects=groundEffects(u,trees,gardens,marks);
 const planes=reflectors(geometry);
 const bounds=planes.flatMap(p=>p.bounds);
 // Include the tree canopy and small fittings above the opaque roofs.
 const ceiling=box3.max.z+12;
 root.userData={u,ground,sky,effects,pad,planes,bounds,water:planes.length>0,ceiling};
 return root
}
// Use only frames MapLibre already requested during an approach. One resident
// image upload or program link per frame, on the selected exterior's renderer.
// Nothing here fetches data, draws pixels, queues callbacks or retains old sites.
function prepareFlight(layer,gl){
 const {renderer,model,prepare,scene,camera}=layer;
 if(!layer.map.isMoving()||document.hidden||navigator.connection?.saveData||
    gl.isContextLost()||!renderer.extensions.has('KHR_parallel_shader_compile')){
  layer.prepare=null;return
 }
 if(prepare.wait>0){prepare.wait--;return}
 if(!prepare.depth){
  const {u,ground,sky}=model.userData;
  prepare.screen=model.children.filter(m=>m!==sky);
  prepare.depth=prepare.screen.filter(m=>m!==ground);
  prepare.images=[...Object.values(layer.maps),u.skyAtlas.value].filter(t=>
   layer.pendingImages.has(t)&&t.image?.complete&&t.image.naturalWidth>0);
 }
 if(prepare.images.length){
  const image=prepare.images.shift();
  layer.pendingImages.delete(image);
  renderer.resetState();
  renderer.initTexture(image);
  return
 }
 // In Three r170 compile() queues the same parallel links as compileAsync()
 // without polling materials that a new selection may already have disposed.
 // The depth and screen passes use different output color spaces.
 if(prepare.depth.length){
  renderer.resetState();
  renderer.setViewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
  try{
   renderer.setRenderTarget(layer.depth);
   renderer.compile(prepare.depth.shift(),camera,scene)
  }finally{renderer.setRenderTarget(null)}
 }else{
  renderer.compile(prepare.screen.shift(),camera,scene);
  if(!prepare.screen.length)layer.prepare=null
 }
}
// The host reserves the far end of the depth buffer for its map layers.
// The shadow samplers and room unprojection both use standard device depth.
// Preserve the map range when returning control to MapLibre.
function fullDepth(gl,draw){
 const range=gl.getParameter(gl.DEPTH_RANGE);
 if(range[0]===0&&range[1]===1){draw();return}
 gl.depthRange(0,1);
 try{draw()}finally{gl.depthRange(range[0],range[1])}
}
// Narrow the empty depth range in front of the campus from above.
// Stretch only clip Z about the far plane, preserving screen positions,
// perspective and picking. Leave the original lens inside the scene.
function aerialDepth(projection,inverse,eye,ceiling){
 const gap=eye.z-ceiling;
 if(gap<=0)return;
 const inv=inverse.elements,m=projection.elements;
 // Steepest vertical drop per unit of clip W across all four lens corners.
 const fall=i=>eye.z*inv[i+1]-inv[i];
 const steepest=fall(14)+Math.abs(fall(2))+Math.abs(fall(6));
 if(steepest<=0)return;
 const span=-(m[2]*eye.x+m[6]*eye.y+m[10]*eye.z+m[14]);
 // New near W is at most span*k/2. Keep it below the closest geometry.
 const k=Math.min(32,1.65*gap/(steepest*span));
 if(k>1)for(let i=2;i<16;i+=4)m[i]=m[i+1]+k*(m[i]-m[i+1])
}
export function modelLayer(make){
 return {
  id:'campus',type:'custom',renderingMode:'3d',enabled:true,
  onAdd(map,gl){
   this.map=map;this.camera=new T.Camera();this.scene=new T.Scene();
   this.renderer=new T.WebGLRenderer({canvas:map.getCanvas(),context:gl,antialias:true});
   this.renderer.autoClear=false;
   const n=map.getContainer().clientWidth<900?2048:3072;
   // Every frame uses the same lighting, reflections and occlusion, including
   // gestures, eased movement and automatic orbiting.
   this.nearTarget=null;
   const target=new T.WebGLRenderTarget(n,n);
   target.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType);
   this.depth=target;
   const nMirror=map.getContainer().clientWidth<740?512:1024;
   this.reflection=new T.WebGLRenderTarget(nMirror,nMirror,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   this.inverseLens=new T.Matrix4();
   this.reflectMatrix=new T.Matrix4().makeScale(1,1,-1);
   this.frustum=new T.Frustum();
   this.mirrorPose=new T.Matrix4();
   this.reflectDirty=true;
   map.on('move',()=>{this.reflectDirty=true});
   this.maps={groundMap:loadImage('aerial_grass_rock',map),stoneMap:loadImage('asphalt_02',map),pavingMap:loadImage('concrete_pavement',map),aridMap:loadImage('grass_path_2',map),boughs:null};
   this.maps.boughs=loadSheet('crowns',map);
   this.maps.garden=loadSheet('garden',map);
   this.sunsets=[loadImage('sky-day',map),loadImage('sky-sun',map)];
   this.pendingImages=new Set([...Object.values(this.maps),...this.sunsets]);
   const refresh=()=>{this.dirty=true;this.reflectDirty=true;map.triggerRepaint()};
   for(const t of [...Object.values(this.maps),...this.sunsets]){
     if(t.image?.complete)continue;
     const waitForLoad=()=>{if(t.image)refresh();else if(tries++<75)setTimeout(waitForLoad,130)};
     let tries=0;waitForLoad()
   }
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
   this.golden=golden;
   this.direction=direction;
   const az=(this.walk?(this.walk.sun??(this.walk.startYaw*180/Math.PI+52))+(golden?0:-84):direction+(golden?15:-42)-this.angle)*Math.PI/180;
   u.skyAtlas.value=this.sunsets[golden?1:0];
   u.amber.value=golden;u.dusk.value=golden?(this.walk?.dusk||0):0;
   u.starry.value=!!this.walk?.night&&golden;u.winter.value=!!this.walk?.winter;
   const length=golden?2.30:1.15;
   u.solar.value.set(Math.sin(az)*length,-Math.cos(az)*length);
   u.warmth.value=u.winter.value?.07:golden?.95:.115;
   this.dirty=true;this.reflectDirty=true;this.map.triggerRepaint()
  },
  changeRoom(room){
   if(this.room===room||(!this.room&&!room))return;
   if(this.room){
    this.scene.remove(this.model);
    releaseRoom(this.model);
    this.model=this.outside;
    this.outside=null;
    this.scene.add(this.model);
   }
   this.room=room;
   if(room){
    this.outside=this.model;
    this.scene.remove(this.outside);
    this.model=make(this.site,room);
    for(const k in this.maps)this.model.userData.u[k].value=this.maps[k];
    this.scene.add(this.model);
    connectDisplays(this.model,this.map)
   }else if(this.roomDepth){
    this.roomDepth.dispose();this.roomDepth=null
   }
   this.dirty=true;this.reflectDirty=true;
  },
  set(site){
   this.changeRoom(null);
   this.prepare=null;
   this.site=site;
   this.angle=site?.angle||0;
   if(site&&site.id===this.current&&this.model)return;
   this.current=site?.id;
   this.walk=null;
   if(this.model){this.model.userData.u.typeface.value?.dispose();this.model.userData.u.contactField.value.dispose();this.model.userData.u.campusImage.value?.dispose();
     this.model.userData.u.regionPhoto.value?.dispose();
     this.model.userData.terrain?.dispose();
     this.model.userData.mapGround?.dispose();
     this.model.userData.alive=false;this.scene.remove(this.model);this.model.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});this.model=null}
   if(site){
    const p=maplibregl.MercatorCoordinate.fromLngLat(site.coord,0),s=p.meterInMercatorCoordinateUnits();
    this.matrix=new T.Matrix4().makeTranslation(p.x,p.y,p.z).multiply(new T.Matrix4().makeRotationZ(site.angle*Math.PI/180)).scale(new T.Vector3(s,s,s));
    this.model=make(site);
    this.prepare={wait:2};
    this.setMirror();
    const u=this.model.userData.u;
    for(let k in this.maps)u[k].value=this.maps[k];
    if((this.current==='ellington'||u.waterfront.value)&&!u.campusImage.value){
     u.campusImage.value=new T.TextureLoader().load('terrain/'+this.current+'.jpg?v=9',()=>this.map.triggerRepaint())
    }
    this.scene.add(this.model);this.dirty=true;this.reflectDirty=true
   }
   this.map.triggerRepaint()
  },
  setMirror(eye){
   const {u,planes}=this.model.userData;
   const z=reflectionHeight(planes,eye);
   u.mirrorZ.value=z;
   this.reflectMatrix.setPosition(0,0,2*z);
   this.reflectDirty=true
  },
  visit(walk){
   if(!this.model)return;
   this.prepare=null;
   this.changeRoom(walk?.room||null);
   const {u,ground,sky}=this.model.userData;
   this.walk=walk;u.touring.value=!!walk;this.setMirror(walk?.eye);
   const env=this.model.userData;
   sky.visible=false;
   if(env.indoor){this.lighting(this.golden,this.direction);return}
   if(!env.mapGround)env.mapGround=ground.geometry;
   if(walk&&!env.terrain){
    env.alive=true;
    env.terrain=new T.PlaneGeometry(60000,60000);
    const site=this.current;
    u.regionPhoto.value=new T.TextureLoader().load('region/'+site+'.webp',t=>{
      if(!env.alive){t.dispose();return}
      t.anisotropy=6;u.regionLoaded.value=true;this.map.triggerRepaint()
    });
    fetch('region/'+site+'.bin').then(r=>r.ok?r.arrayBuffer():null).then(bytes=>{
      if(!env.alive||bytes?.byteLength!==132098)return;
      const grid=relief(new Int16Array(bytes),u.rotation.value,u.siteExtent.value,env.pad);
      grid.computeBoundingBox();
      if(ground.geometry===env.terrain)ground.geometry=grid;
      // The visitor may have moved onto a hill while the grid loaded.
      // A room opened in the meantime has its own unrelated coordinates.
      if(this.model?.userData===env&&this.walk&&!this.room){
       const eye=this.walk.eye;
       eye.z=Math.max(eye.z,outdoorFloor(grid,eye))
      }
      env.terrain.dispose();env.terrain=grid;
      u.demAvailable.value=true;this.map.triggerRepaint()
    }).catch(()=>{ /* Aerial photography is also valid on the flat fallback. */ })
   }
   ground.geometry=walk?env.terrain:env.mapGround;
   ground.material.depthWrite=!!walk;
   ground.material.transparent=!walk;
   ground.material.needsUpdate=true;
   if(walk){
    const n=this.map.getContainer().clientWidth<740?1536:2560;
    if(!this.nearTarget){
     this.nearTarget=new T.WebGLRenderTarget(n,n);
     this.nearTarget.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType);
    }
    u.localPixel.value=1/this.nearTarget.width;
    u.shadeFill.value=walk.fill||0;
    // An aerial camera can be hundreds of metres from the buildings.
    // Keep a single stable light field over the actual site in this case.
    this.aerial=walk.eye.z>80;
    if(this.aerial){
     if(this.current==='ellington')u.localBox.value.set(0,-12,552);
     else u.localBox.value.copy(u.lightBox.value)
    }else{
     const span=Math.max(65,Math.min(250,walk.eye.z*2.3+68));
     u.localBox.value.set(walk.eye.x+Math.sin(walk.yaw)*span*.37,walk.eye.y-Math.cos(walk.yaw)*span*.37,span)
    }
    if(!u.campusImage.value)u.campusImage.value=new T.TextureLoader().load('terrain/'+this.current+'.jpg?v=9',()=>this.map.triggerRepaint())
   }else u.shadeFill.value=0;
   this.lighting(this.golden,this.direction)
  },
  render(gl,args){
   if(!this.model||!this.enabled)return;
   if(!this.walk&&this.map.getZoom()<10.5){
    if(this.prepare)prepareFlight(this,gl);
    return
   }
   this.prepare=null;
   const renderer=this.renderer,{u,ground,sky}=this.model.userData;
   const projection=this.camera.projectionMatrix;
   if(this.walk){
     projection.copy(localPerspective(this.walk,this.map.getContainer().clientWidth||gl.drawingBufferWidth,this.map.getContainer().clientHeight||gl.drawingBufferHeight));
     u.eye.value.copy(this.walk.eye)
   }else{
     projection.fromArray(args.defaultProjectionData.mainMatrix).multiply(this.matrix);
     const eye=new T.Vector4(0,0,1,0).applyMatrix4(this.inverseLens.copy(projection).invert());
     u.eye.value.set(eye.x/eye.w,eye.y/eye.w,eye.z/eye.w);
   }
   if(!this.room){
     const ceiling=Math.max(this.model.userData.ceiling,ground.geometry.boundingBox?.max.z||0);
     if(u.eye.value.z>ceiling){
       if(this.walk)this.inverseLens.copy(projection).invert();
       aerialDepth(projection,this.inverseLens,u.eye.value,ceiling)
     }
   }
   u.hasSky.value=!!u.skyAtlas.value?.image;
   sky.visible=false;
   renderer.resetState();
   // MapLibre owns the canvas. Resync Three after a resize as restoring
   // an offscreen target otherwise reuses an obsolete viewport.
   renderer.setViewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);

   if(this.room){
    fullDepth(gl,()=>drawRoom(this,gl.drawingBufferWidth,gl.drawingBufferHeight));
    return
   }
   // An uninterrupted flight can now descend from a plan to a courtyard.
   // Use a small hysteresis band to avoid rebaking in successive frames.
   if(this.walk&&this.aerial!==(u.eye.value.z>(this.aerial?70:90))){
    this.aerial=!this.aerial;
    if(this.aerial){
     if(this.current==='ellington')u.localBox.value.set(0,-12,552);
     else u.localBox.value.copy(u.lightBox.value)
    }else u.localBox.value.set(u.eye.value.x,u.eye.value.y,180);
    this.dirty=true;this.reflectDirty=true
   }
   // Follow the eye only after it leaves the high resolution coverage.
   // Reuse the exact same world-aligned map on every intervening frame.
   if(this.walk&&!this.aerial&&Math.hypot(u.eye.value.x-u.localBox.value.x,u.eye.value.y-u.localBox.value.y)>u.localBox.value.z*.64){
     u.localBox.value.x=u.eye.value.x;u.localBox.value.y=u.eye.value.y;
     this.dirty=true;this.reflectDirty=true
   }
   if(this.dirty){
    fullDepth(gl,()=>{
     this.model.userData.effects(this.walk?u.localBox.value:u.lightBox.value);
     u.baking.value=true;ground.visible=false;sky.visible=false;u.depthField.value=null;u.nearShadow.value=null;u.nearReady.value=false;
     renderer.setRenderTarget(this.depth);renderer.clear(true,true,false);
     renderer.render(this.scene,this.camera);
     renderer.setRenderTarget(null);
     u.texel.value=1/this.depth.width;u.depthField.value=this.depth.depthTexture;
     if(this.walk&&(!this.aerial||this.current==='ellington')){
      const saved=u.lightBox.value.clone(),local=u.localBox.value;
      u.lightBox.value.copy(local);
      renderer.setRenderTarget(this.nearTarget);renderer.clear(true,true,false);
      renderer.render(this.scene,this.camera);
      renderer.setRenderTarget(null);
      u.lightBox.value.copy(saved);u.nearShadow.value=this.nearTarget.depthTexture;u.nearReady.value=true
     }
     u.baking.value=false;ground.visible=true;this.dirty=false;
    });
   }
   u.viewport.value.set(gl.drawingBufferWidth,gl.drawingBufferHeight);
   // Keep the same mirror on every frame of every drag, with no idle timer.
   // Skip this pass only when no reflector can intersect the view frustum.
   const {bounds}=this.model.userData;
   this.frustum.setFromProjectionMatrix(projection);
   u.reflectionReady.value=bounds.some(box=>this.frustum.intersectsBox(box));
   if(u.reflectionReady.value&&(this.reflectDirty||!projection.equals(this.mirrorPose))){
     this.mirrorPose.copy(projection);
     const eyeZ=u.eye.value.z;
     u.reflectedPass.value=true;u.reflectionMap.value=null;
     projection.multiply(this.reflectMatrix);ground.visible=false;
     u.eye.value.z=2*u.mirrorZ.value-eyeZ;
     renderer.setRenderTarget(this.reflection);
     renderer.setClearColor(0x000000,0);renderer.clear(true,true,false);
     renderer.render(this.scene,this.camera);
     renderer.setRenderTarget(null);
     projection.copy(this.mirrorPose);ground.visible=true;
     u.reflectedPass.value=false;u.eye.value.z=eyeZ;
     u.reflectionMap.value=this.reflection.texture;this.reflectDirty=false
   }
   if(this.walk){
     sky.visible=true;
     u.skyInverse.value.copy(projection).invert();
     renderer.setClearColor(0x8fc2e0,1);renderer.clear(true,true,false)
   }
   renderer.render(this.scene,this.camera)
  }
 }
}
