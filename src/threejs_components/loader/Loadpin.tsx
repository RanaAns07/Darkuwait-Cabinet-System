
import "./style.css"
export function Loadpin() {
  //   const camera = useThree(state => state.camera)
  //   const meshRef = useRef<THREE.Group>(null!)
  //   useFrame(() => { meshRef.current.lookAt(camera.position) })

  return (
    // <group position={[0, 1, 0]} ref={meshRef} >
    //   <Html transform castShadow>
    //     <div className="custom-loader"></div>
    //   </Html>
    // </group>

    <div className="gifContainer">
      {/* <div className="cube-wrapper">
        <div className="cube">
          <div className="cube-faces">
            <div className="cube-face shadow"></div>
            <div className="cube-face bottom"></div>
            <div className="cube-face top"></div>
            <div className="cube-face left"></div>
            <div className="cube-face right"></div>
            <div className="cube-face back"></div>
            <div className="cube-face front"></div>
          </div>
        </div>
      </div> */}
      <img src="/gif/34-PM-unscreen-1736858072306.gif" style={{ width: "250px" }} />
      {/* <div style={{ bottom: "30%" }}> */}
      {/* Loading... */}
      {/* </div> */}
    </div>
  )
}