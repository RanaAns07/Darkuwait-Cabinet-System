import { Html, useProgress } from "@react-three/drei"
import { useFrame } from '@react-three/fiber'
import { useRef } from "react"
import { useThree, } from "@react-three/fiber"
import { useIndexStore } from "../../store/indexSlice"
// import "./style.css"
export function ModelLoader() {
  const setIsLoading = useIndexStore(select => select.setIsLoading);
  const { progress, total, loaded, item } = useProgress()
  setIsLoading(true);
  if (parseFloat(progress.toFixed(0)) >= 100) {
    setIsLoading(false);
  }
  // const camera = useThree(state => state.camera)
  // const meshRef = useRef<THREE.Group>(null!)
  // useFrame(() => { meshRef.current.lookAt(camera.position) })

  return (null
    // <group position={[0, 1, 0]} ref={meshRef} >
    //   <Html transform castShadow>
    //     <div className="custom-loader"></div>
    //   </Html>
    // </group>

    // <div className="scene">
    //   <div className="cube-wrapper">
    //     <div className="cube">
    //       <div className="cube-faces">
    //         <div className="cube-face shadow"></div>
    //         <div className="cube-face bottom"></div>
    //         <div className="cube-face top"></div>
    //         <div className="cube-face left"></div>
    //         <div className="cube-face right"></div>
    //         <div className="cube-face back"></div>
    //         <div className="cube-face front"></div>
    //       </div>
    //     </div>
    //   </div>
    //   <div style={{ position: "absolute", color: "white" }}>
    //     Loading...
    //   </div>
    // </div>
  )
}