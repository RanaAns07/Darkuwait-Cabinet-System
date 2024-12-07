import React, { Suspense } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ConfigPanel from "./pages/ConfigPanel/ConfigPanel";
import Scene from "./threejs_components";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
function App() {
  return (
    <>
      <ConfigPanel />
      <Canvas shadows>
        {/* <Environment
          background preset="sunset" blur={1}
        /> */}
        <Suspense fallback={<div>Loading...</div>}>
          <Scene />
        </Suspense>
      </Canvas>
    </>
  );
}
export default App;
