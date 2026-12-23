export class CPU {
domElement=document.createElement('canvas')
ctx=this.domElement.getContext('2d')
setPixelRatio(){}
setSize(w,h){let s=Math.min(1.25,2000/Math.max(w,h));this.domElement.width=w*s;this.domElement.height=h*s;this.img=this.ctx.createImageData(this.domElement.width,this.domElement.height);this.z=new Float32Array(this.img.width*this.img.height)}
setAnimationLoop(cb){let tick=n=>{cb(n);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
render(scene,camera){
const {width:w,height:h,data}=this.img,depth=this.z,s=h/(camera.top*2)
let key=scene.children[0].rotation.toArray().join()+','+w+','+h
scene.traverse(o=>{if(o.name==='Pan'||o.name==='Tilt')key+=o.rotation.toArray().join();if(o.material)key+=o.material.emissive.r})
if(this.last===key)return
this.last=key
data.fill(0);depth.fill(-100);scene.updateMatrixWorld()
scene.traverse(o=>{
if(!o.isMesh)return
let g=o.geometry,p=g.attributes.position.array,n=g.attributes.normal.array,idx=g.index?.array,m=o.matrixWorld.elements,mat=o.material
let v=o.buffer??=new Float32Array(p.length/3*4),col=mat.color.clone().convertLinearToSRGB(),R=col.r*255,G=col.g*255,B=col.b*255
if(mat.emissive.r){R=G=B=440}
let a=1/Math.hypot(m[0],m[1],m[2]),b=1/Math.hypot(m[4],m[5],m[6]),c=1/Math.hypot(m[8],m[9],m[10])
for(let j=0,i=0;j<p.length;j+=3,i+=4){
let x=p[j],y=p[j+1],z=p[j+2]
v[i]=w/2+s*(m[0]*x+m[4]*y+m[8]*z+m[12])
v[i+1]=h/2-s*(m[1]*x+m[5]*y+m[9]*z+m[13])
v[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14]
x=n[j]*a;y=n[j+1]*b;z=n[j+2]*c
let l=m[0]*x+m[4]*y+m[8]*z,u=m[1]*x+m[5]*y+m[9]*z,f=m[2]*x+m[6]*y+m[10]*z
v[i+3]=.65+.43*Math.max(0,-.56*l+.58*u+.55*f)+.3*Math.max(0,l+.3*u)+.28*Math.pow(Math.max(0,-.34*l+.36*u+.868*f),24)
}
for(let k=0;k<(idx?.length??p.length/3);k+=3){
let A=4*(idx?idx[k]:k),B1=4*(idx?idx[k+1]:k+1),C=4*(idx?idx[k+2]:k+2)
let x=v[A],y=v[A+1],dx=v[B1]-x,dy=v[B1+1]-y,ex=v[C]-x,ey=v[C+1]-y,det=dx*ey-dy*ex
if(det>=-1e-7)continue
let x0=Math.max(0,Math.ceil(Math.min(x,v[B1],v[C]))),x1=Math.min(w-1,Math.max(x,v[B1],v[C])),y0=Math.max(0,Math.ceil(Math.min(y,v[B1+1],v[C+1]))),y1=Math.min(h-1,Math.max(y,v[B1+1],v[C+1]))
for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
let q=((i-x)*ey-(j-y)*ex)/det,r=((j-y)*dx-(i-x)*dy)/det,t=1-q-r
if(q<-.0001||r<-.0001||t<-.0001)continue
let z=t*v[A+2]+q*v[B1+2]+r*v[C+2],pt=j*w+i
if(z<depth[pt])continue
depth[pt]=z
let br=t*v[A+3]+q*v[B1+3]+r*v[C+3],spec=Math.max(0,br-1.04)*88
pt*=4;data[pt]=R*br+spec;data[pt+1]=G*br+spec;data[pt+2]=B*br+spec;data[pt+3]=255
}
}
})
this.ctx.putImageData(this.img,0,0)
}
}
