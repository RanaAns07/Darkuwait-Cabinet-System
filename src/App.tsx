import React, { Suspense, useContext, useLayoutEffect, useMemo } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ConfigPanel from "./pages/ConfigPanel/ConfigPanel";
import Scene from "./threejs_components";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bvh, Environment } from "@react-three/drei";
import { easing } from "maath"
// import { SSGIEffect, HBAOEffect, MotionBlurEffect, VelocityDepthNormalPass } from 'realism-effects'
import { EffectComposer, EffectComposerContext, N8AO, Outline, SMAA, TiltShift2, ToneMapping, Selection } from "@react-three/postprocessing"
function App() {
  // const RealismEffects = () => {
  //   const { scene, camera, composer } = useContext(EffectComposerContext)
  //   // const velocityDepthNormalPass: any = useMemo(() => new VelocityDepthNormalPass(scene, camera), [scene, camera])
  //   useLayoutEffect(() => {
  //     composer.addPass(velocityDepthNormalPass)
  //     return () => {
  //       composer.removePass(velocityDepthNormalPass)
  //     }
  //   }, [velocityDepthNormalPass, composer])
  //   const ssgiEffect: any = useMemo(() => new ssgiEffect(scene, camera, velocityDepthNormalPass), [scene, camera, velocityDepthNormalPass])
  //   return <primitive object={ssgiEffect} />
  // }
  function Effects() {
    const { size } = useThree()
    // useFrame((state: any, delta: any) => {
    //   easing.damp3(state.camera.position, [state.pointer.x, 1 + state.pointer.y / 2, 8 + Math.atan(state.pointer.x * 2)], 0.3, delta)
    //   state.camera.lookAt(state.camera.position.x * 0.9, 0, -4)
    // })
    return (
      <EffectComposer stencilBuffer enableNormalPass={false} autoClear={false} multisampling={10}>
        <N8AO halfRes aoSamples={2} aoRadius={0.2} distanceFalloff={0.8} intensity={0.3} />
        <Outline visibleEdgeColor={1} hiddenEdgeColor={0} width={size.width * 1.25} edgeStrength={1} />
        <TiltShift2 samples={11} blur={0.01} />
        <ToneMapping />
      </EffectComposer>
    )
  }
  return (
    <>
      <ConfigPanel />
      <Canvas shadows flat dpr={[1, 1.5]} gl={{ antialias: false }}>
        {/* <ambientLight intensity={0.2 * Math.PI} color={"#fcd4a9"} /> */}

        <Environment files="./hdr/evening_road_01_puresky_4k.hdr" blur={0} background backgroundIntensity={0.5} environmentIntensity={0.5} />
        {/* <EffectComposer> */}
        {/* <RealismEffects /> */}
        {/* <SMAA /> */}
        {/* </EffectComposer> */}
        <Suspense fallback={<div>Loading...</div>}>
          <Bvh firstHitOnly>
            <Selection>
              <Effects />
              <Scene />
            </Selection>
          </Bvh>
        </Suspense>
      </Canvas>
    </>
  );
}
export default App;
