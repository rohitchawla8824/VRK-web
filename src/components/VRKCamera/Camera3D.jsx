import React, {useRef,useEffect} from 'react'

export default function Camera3D({poster='/vrk/VRK-camera.png',className=''}) {
  const ref=useRef(null)
  useEffect(()=>{
    const el=ref.current
    let stopped=false,cleanup
    import('./viewer.mjs').then(({mountCamera})=>{
      if(!stopped) cleanup=mountCamera(el,el.closest('[data-vrk-hero]')||el)
    }).catch(err=>console.warn('Camera preview using PNG',err))
    return ()=>{stopped=true;cleanup?.()}
  },[])
  return <div ref={ref} role="img" aria-label="Outdoor security camera"
    className={className} style={{position:'relative',width:'100%',maxWidth:530,aspectRatio:'1',margin:'auto'}}>
    <img src={poster} alt="" style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'contain',pointerEvents:'none'}}/>
    <span className="vrk-camera-poster-retouch" aria-hidden="true" />
  </div>
}
