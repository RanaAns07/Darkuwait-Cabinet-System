import React, { Suspense, useContext, useLayoutEffect, useMemo } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ConfigPanel from "./pages/ConfigPanel/ConfigPanel";
import Scene from "./threejs_components";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bvh, Environment, Preload, useGLTF } from "@react-three/drei";
import { easing } from "maath";
import * as THREE from "three";
import {
  EffectComposer,
  EffectComposerContext,
  N8AO,
  Outline,
  SMAA,
  TiltShift2,
  ToneMapping,
  Selection,
} from "@react-three/postprocessing";
import { CABINET_ITEMS } from "./config/cabinetConfig";
function App() {
  CABINET_ITEMS.forEach((prev: any) => {
    useGLTF.preload(`/models/cabinets/${prev.id}.glb`)
  })
  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <ConfigPanel />
        <Canvas
          shadows
          flat
          dpr={[1, 1.5]}
        >
          <Environment
            files="./hdr/evening_road_01_puresky_4k.hdr"
            blur={0}
            background
            backgroundIntensity={0.5}
            environmentIntensity={0.5}
          />
          <Preload all />
          <Selection>
            {/* <Bvh> */}
            <Scene />
            {/* </Bvh> */}
          </Selection>
        </Canvas>
      </Suspense>
    </>
  );
}
export default App;
