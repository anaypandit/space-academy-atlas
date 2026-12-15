// Test the finished mesh once, before generating either plant instances or
// their shadows. Site-specific planting code cannot see paths, shoreline
// changes or buildings added later in the same model. Index the roots, not
// the faces: the former are far fewer and looked up only during construction.
export function fitPlanting(geometry,trees,gardens,panes){
 const {position,surface,pigment}=geometry.attributes;
 const p=position.array,k=surface.array,c=pigment.array;
 const count=trees.length+gardens.length,nt=trees.length;
 if(!count)return;
 const cells=new Map(),cell=x=>Math.floor(x/12);
 const x=new Float32Array(count),y=new Float32Array(count),top=new Float32Array(count);
 const ground=new Int32Array(count).fill(-1),height=new Float32Array(count).fill(-Infinity);
 const blocked=new Uint8Array(count);
 let tallest=0;
 for(let i=0;i<count;i++){
  const tree=i<nt,a=tree?trees[i]:gardens[i-nt];
  // Container planting belongs to its own roof, ledge or inside courtyard.
  if(!tree&&a[2]>1)continue;
  x[i]=a[0];y[i]=a[1];
  top[i]=tree?a[2]*a[3]*2.35:a[2]+a[4];
  tallest=Math.max(tallest,top[i]);
  const key=cell(x[i])+65536*cell(y[i]);
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push(i)
 }
 clearFacades(p,panes,trees,cells,cell,blocked);
 for(let t=0;t<p.length;t+=9){
  const z=p[t+2],z1=p[t+5],z2=p[t+8];
  if(Math.min(z,z1,z2)>tallest)continue;
  const X=p[t],Y=p[t+1],dx=p[t+3]-X,dy=p[t+4]-Y,ex=p[t+6]-X,ey=p[t+7]-Y;
  const det=dx*ey-ex*dy;
  if(Math.abs(det)<.001)continue;
  const a=X+Math.min(0,dx,ex),b=X+Math.max(0,dx,ex);
  const d=Y+Math.min(0,dy,ey),e=Y+Math.max(0,dy,ey);
  const left=cell(a),right=cell(b),front=cell(d),back=cell(e);
  for(let m=left;m<=right;m++)for(let n=front;n<=back;n++){
   const group=cells.get(m+n*65536);
   if(!group)continue;
   for(const i of group){
    if(blocked[i]||x[i]<a||x[i]>b||y[i]<d||y[i]>e)continue;
    const rx=x[i]-X,ry=y[i]-Y,u=(rx*ey-ry*ex)/det,v=(ry*dx-rx*dy)/det;
    if(u<-.000001||v<-.000001||u+v>1.000001)continue;
    const level=z+(z1-z)*u+(z2-z)*v;
    // Ignore narrow trim, planted earth and canopies above the crown.
    if(level>2.35){
     if(level<top[i]&&Math.abs(det)>.16&&k[t/3]!==2&&k[t/3]!==6)blocked[i]=1
    }else if(level>=height[i]-.000001){
     height[i]=level;
     ground[i]=t
    }
   }
  }
 }
 // Some older sites use the same finish for stone and arid soil or for
 // water and earth at a stream bank. Check the actual tint before pruning.
 const srgb=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055));
 function clear(i){
  if(blocked[i])return false;
  const t=ground[i];
  if(t<0)return true;
  const kind=k[t/3],r=c[t],g=c[t+1],b=c[t+2];
  if(kind===5&&b>r){
   // Only authored, rooted shoreline reeds can occupy shallow water.
   return i>=nt&&gardens[i-nt][7]===true&&Math.abs(gardens[i-nt][2]-height[i])<.18
  }
  if(i>=nt){
   const [, ,z,,h]=gardens[i-nt];
   if(z>height[i]+.38||h<1.25)return true
  }
  if(kind===4)return srgb(Math.max(r,g,b))-srgb(Math.min(r,g,b))>19;
  if(kind===3||kind===7&&height[i]>.65)return height[i]<=.17||r<=.275;
  return true
 }
 for(const plants of [trees,gardens]){
  const start=plants===trees?0:nt;
  let kept=0;
  for(let i=0;i<plants.length;i++)if(clear(start+i))plants[kept++]=plants[i];
  plants.length=kept
 }
}
// High vertical wall faces have no area from overhead, but an adjacent
// crown can still poke through an office window. Check horizontal slices
// of large walls against the central part of each crown, allowing tips
// to touch and trees to grow beneath elevated canopies.
function clearFacades(positions,panes,trees,cells,cell,blocked){
 let margin=0,tall=0;
 for(const t of trees){
  margin=Math.max(margin,t[2]*.41);
  tall=Math.max(tall,t[2]*t[3]*2.35*.87)
 }
 if(!margin)return;
 function scan(p,stride){
  if(!p)return;
  for(let a=0;a<p.length;a+=stride*3){
   const b=a+stride,c=b+stride;
   const za=p[a+2],zb=p[b+2],zc=p[c+2];
   const low=Math.min(za,zb,zc),high=Math.max(za,zb,zc);
   if(high<2||low>tall||high-low<1.7)continue;
   const x=p[a],y=p[a+1],u=p[b],v=p[b+1],m=p[c],n=p[c+1];
   const dx=u-x,dy=v-y,dz=zb-za,ex=m-x,ey=n-y,ez=zc-za;
   const nx=dy*ez-ey*dz,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex;
   const area=nx*nx+ny*ny;
   if(area<36||nz*nz>.02*area)continue;
   const x0=Math.min(x,u,m),x1=Math.max(x,u,m);
   const y0=Math.min(y,v,n),y1=Math.max(y,v,n);
   if((x1-x0)**2+(y1-y0)**2<1.1)continue;
   const L=za===low?a:zb===low?b:c,H=za===high?a:zb===high?b:c,M=a+b+c-L-H;
   const start=cell(x0-margin),end=cell(x1+margin);
   const front=cell(y0-margin),back=cell(y1+margin);
   for(let row=front;row<=back;row++)for(let col=start;col<=end;col++){
    const list=cells.get(row*65536+col);
    if(!list)continue;
    for(const i of list){
     if(i>=trees.length||blocked[i])continue;
     const t=trees[i],X=t[0],Y=t[1],h=t[2]*t[3]*2.35;
     const R=Math.min(.41,Math.max(.2,high/h-.09))*t[2];
     if(X<x0-R||X>x1+R||Y<y0-R||Y>y1+R)continue;
     const bottom=Math.max(low,h*.156),top=Math.min(high,h*.82);
     if(top-bottom<.78)continue;
     const distance=nx*(X-x)+ny*(Y-y)+nz*((bottom+top)*.5-za);
     if(distance*distance>(R+.071*(top-bottom))**2*area)continue;
     for(let j=0;j<3;j++){
      const z=bottom+(top-bottom)*(.15+j*.35);
      const A=z<p[M+2]?L:M,B=A===L?M:H;
      const f=(z-low)/(high-low),g=(z-p[A+2])/(p[B+2]-p[A+2]);
      const qx=p[L]+(p[H]-p[L])*f,qy=p[L+1]+(p[H+1]-p[L+1])*f;
      const lineX=p[A]+(p[B]-p[A])*g-qx,lineY=p[A+1]+(p[B+1]-p[A+1])*g-qy;
      const sx=X-qx,sy=Y-qy;
      const w=Math.max(0,Math.min(1,(sx*lineX+sy*lineY)/(lineX*lineX+lineY*lineY||1)));
      if((sx-w*lineX)**2+(sy-w*lineY)**2<R*R){blocked[i]=1;break}
     }
    }
   }
  }
 }
 scan(positions,3);
 scan(panes,7)
}
