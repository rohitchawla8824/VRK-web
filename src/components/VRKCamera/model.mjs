import * as T from 'three'
import {RoundedBoxGeometry as Box} from 'three/addons/geometries/RoundedBoxGeometry.js'
export function buildCamera(){
const pi=Math.PI, mat=(color,roughness=.45,metalness=.06)=>new T.MeshStandardMaterial({color,roughness,metalness})
const white=mat(0xe9ecf1),shade=mat(0xc4cad3),black=mat(0x191e28),rim=mat(0x333946,.31),dark=mat(0x080b10),metal=mat(0x8894a4,.28,.4),glass=mat(0x122d52,.17,.31),blue=mat(0x265793,.2),yellow=mat(0xffdf82),bulb=mat(0xf5f7ff)
const leds=[yellow,bulb]
function add(parent,obj,x,y,z){parent?.add(obj);obj.position.set(x,y,z);return obj}
function group(p,name,x=0,y=0,z=0){let g=add(p,new T.Group(),x,y,z);g.name=name;return g}
const body=group(null,'Thinkwill PTZ'),pan=group(body,'Pan',0,-.86,0),tilt=group(pan,'Tilt',0,-.83,0)
function mesh(p,g,m,x,y,z){return add(p,new T.Mesh(g,m),x,y,z)}
function box(p,m,x,y,z,w,h,d,r){return mesh(p,new Box(w,h,d,4,r),m,x,y,z)}
function round(p,m,x,y,z,r,h,r2=r){return mesh(p,new T.CylinderGeometry(r,r2,h,64),m,x,y,z)}
function disk(p,m,x,y,z,r,h){let o=round(p,m,x,y,z,r,h);o.rotation.x=pi/2;return o}
function ball(p,m,x,y,z,w,h,d){let o=mesh(p,new T.SphereGeometry(1,48,32),m,x,y,z);o.scale.set(w,h,d);return o}
function ring(p,m,x,y,z,r,t){return mesh(p,new T.TorusGeometry(r,t,10,56),m,x,y,z)}
// Fixed wall plate and support
box(body,white,0,.00,-1.99,1.51,.99,.22,.104)
box(body,shade,0,0,-2.11,1.42,.92,.06,.025)
box(body,white,0,.24,-.99,1.28,.42,1.99,.14)
box(body,white,0,-.018,-1.54,.72,.37,.94,.14).rotation.x=-.44
for(const s of [-1,1]){
 for(const v of [-1,1]) disk(body,shade,s*.632,v*.35,-1.884,.056,.022)
 const a=group(body,'Antenna '+s,s*.735,.227,-1.435)
 a.rotation.z=-s*.061
 round(a,white,0,0,0,.154,.226).rotation.z=pi/2
 box(a,white,0,1.065,0,.205,2.34,.253,.101)
}
round(body,white,0,.269,0,.732,.36,.761)
round(body,white,0,.07,0,.767,.18,.99)
round(body,white,0,-.423,0,.99,.82,1.035)
round(body,shade,0,-.849,0,1.034,.032)
round(pan,dark,0,-.017,0,1.002,.037)
round(pan,black,0,-.111,0,1.0,.16,.855)
for(const s of [-1,1]){
 box(pan,black,s*.708,-.50,-.005,.315,.83,.91,.156)
 round(pan,black,s*.715,-.81,0,.478,.288).rotation.z=pi/2
 round(pan,rim,s*.86,-.81,0,.21,.022).rotation.z=pi/2
 round(pan,black,s*.876,-.81,0,.186,.023).rotation.z=pi/2
}
ball(tilt,black,0,0,0,.755,.78,.823)
box(tilt,black,0,0,.505,1.31,1.315,.633,.31)

function plate(w,h,r,z,m){
 let sh=new T.Shape();sh.moveTo(-w/2+r,-h/2);sh.lineTo(w/2-r,-h/2)
 for(let i=0;i<4;i++){let a=(i-1)*pi/2;sh.absarc((i==0||i==1?1:-1)*(w/2-r),(i==0||i==3?-1:1)*(h/2-r),r,a,a+pi/2,false)}
 sh.closePath();mesh(tilt,new T.ExtrudeGeometry(sh,{depth:.024,bevelThickness:.012,bevelSize:.012,bevelSegments:3}),m,0,0,z)
}
plate(1.254,1.254,.30,.851,dark)
plate(1.03,.437,.055,.89,rim);plate(.967,.374,.04,.93,dark)
for(const s of [-1,1]) for(let i=0;i<4;i++){
 let x=(i-1.5)*.229,y=s*.392
 disk(tilt,rim,x,y,.896,.111,.037)
 ring(tilt,metal,x,y,.922,.087,.014)
 disk(tilt,shade,x,y,.918,.072,.011)
 disk(tilt,black,x,y,.928,.052,.018)
 box(tilt,i==0||i==3?yellow:bulb,x,y,.944,.064,.064,.023,.01)
}
disk(tilt,rim,0,0,.966,.185,.035)
ring(tilt,black,0,0,.989,.151,.023)
ball(tilt,glass,0,0,.982,.139,.139,.05)
ring(tilt,blue,0,0,1.018,.094,.007)
disk(tilt,dark,0,0,1.03,.062,.012)
ball(tilt,bulb,-.047,.055,1.031,.021,.015,.009)
ball(tilt,blue,.044,-.029,1.04,.016,.013,.005)
disk(tilt,rim,0,-.542,.897,.023,.018)
return {body,pan,tilt}
}
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
