import * as T from 'three'
import {CPU} from './cpu.mjs'
import {buildCamera} from './model.mjs'
import {aim,scan} from './motion.mjs'

export function mountCamera(host,trackArea=host){
  const scene=new T.Scene(), view=new T.OrthographicCamera(-3,3,3,-3,.1,50)
  const model=buildCamera()
  model.body.rotation.set(-.068,-.26,0)
  model.body.position.y=.08
  scene.add(model.body,new T.HemisphereLight(0xffffff,0xb5bfce,1.2))
  for(const [x,y,z,p] of [[-4,6,5,1.65],[4,2,-4,2],[2,-1,3,.5]]){
    const light=new T.DirectionalLight(0xffffff,p)
    light.position.set(x,y,z)
    scene.add(light)
  }
  view.position.z=12
  let renderer
  try{
    const canvas=document.createElement('canvas')
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
    if(context)renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  }catch{}
  renderer??=new CPU()
  const canvas=renderer.domElement, reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const fallback=host.querySelector('img')
  canvas.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y'
  canvas.setAttribute('aria-hidden','true')
  host.append(canvas)
  let frame=0,last=0,elapsed=0,visible=true,until=0,x=0,y=2,a=0,b=2
  function resize(){
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    const ratio=w/h,top=Math.max(2.86,1.68/ratio)
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
    renderer.setSize(w,h,false)
    Object.assign(view,{left:-top*ratio,right:top*ratio,top,bottom:-top})
    view.updateProjectionMatrix()
    last=0
    start()
  }
  function tick(now){
    frame=0
    if(!visible||document.hidden||!host.clientWidth||!host.clientHeight)return
    const dt=last?Math.min((now-last)/1000,.08):0
    last=now
    if(reduced.matches){a=0;b=2}
    else{
      if(now>until){elapsed+=dt;[x,y]=scan(elapsed)}
      const k=1-Math.exp(-dt*(now<until?7:4))
      a+=(x-a)*k;b+=(y-b)*k
    }
    aim(model,a,b)
    renderer.render(scene,view)
    if(fallback)fallback.style.visibility='hidden'
    if(!reduced.matches)start()
  }
  function start(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
  function wake(){last=0;start()}
  function follow(e){
    if(reduced.matches)return
    const bounds=canvas.getBoundingClientRect()
    const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
    x=clamp(15+(e.clientX-bounds.left-bounds.width*.5)*145/bounds.width,-62,62)
    y=clamp((e.clientY-bounds.top-bounds.height*.6)*65/bounds.height,-9,28)
    until=performance.now()+3000
    start()
  }
  const observer=new ResizeObserver(resize)
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()})
  observer.observe(host);visibility.observe(host)
  trackArea.addEventListener('pointermove',follow,{passive:true})
  trackArea.addEventListener('pointerdown',follow,{passive:true})
  reduced.addEventListener('change',wake)
  document.addEventListener('visibilitychange',wake)
  resize()
  return ()=>{
    cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect()
    trackArea.removeEventListener('pointermove',follow)
    trackArea.removeEventListener('pointerdown',follow)
    reduced.removeEventListener('change',wake)
    document.removeEventListener('visibilitychange',wake)
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
    renderer.dispose?.();canvas.remove()
    if(fallback)fallback.style.visibility='visible'
  }
}
