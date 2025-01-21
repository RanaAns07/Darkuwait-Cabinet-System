import React, { Suspense, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ConfigPanel from "./pages/ConfigPanel/ConfigPanel";
import Scene from "./threejs_components";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Preload, useGLTF, useProgress, useTexture } from "@react-three/drei";
import { EffectComposer, N8AO, Outline, Selection, TiltShift2, ToneMapping } from "@react-three/postprocessing";

import { Loader } from "./threejs_components/loader/Loader";
import { Loadpin } from "./threejs_components/loader/Loadpin";
import { useIndexStore } from "./store/indexSlice";
import ChatBot from "react-chatbotify";
import LanguageSelection from "./pages/ConfigPanel/LanguageSelection";
import Tour from "./pages/ConfigPanel/Joyride";
function Root({ isInitialLoading }: any) {
  const [isSelectedLan, setIsSelectedLan] = useState(false);
  const CABINET_ITEMS = useIndexStore((select: any) => select.CABINET_ITEMS);

  // const chatSteps = [
  //   {
  //     id: '0',
  //     message: 'Hey Geek!',

  //     // This calls the next id
  //     // i.e. id 1 in this case
  //     trigger: '1',
  //   }, {
  //     id: '1',

  //     // This message appears in
  //     // the bot chat bubble
  //     message: 'Please write your username',
  //     trigger: '2'
  //   }, {
  //     id: '2',

  //     // Here we want the user
  //     // to enter input
  //     user: true,
  //     trigger: '3',
  //   }, {
  //     id: '3',
  //     message: " hi {previousValue}, how can I help you?",
  //     trigger: 4
  //   }, {
  //     id: '4',
  //     options: [

  //       // When we need to show a number of
  //       // options to choose we create alist
  //       // like this
  //       { value: 1, label: 'View Courses' },
  //       { value: 2, label: 'Read Articles' },

  //     ],
  //     end: true
  //   }
  // ];




  return (
    <>
      {CABINET_ITEMS?.length > 0 &&
        <>
          <Loader isInitialLoading={isInitialLoading} />
          <Loadpin />
          <LanguageSelection isSelectedLan={isSelectedLan} setIsSelectedLan={setIsSelectedLan} />
          <Tour isSelectedLan={isSelectedLan} setIsSelectionLan={setIsSelectedLan} />
          <ConfigPanel />
          <div style={{ position: "absolute", right: "0%", bottom: "0%" }}>
            <ChatBot />
          </div>
          <Canvas shadows flat dpr={[1, 1.5]}>
            <Preload all />
            <Environment
              files="./hdr/evening_road_01_puresky_4k.hdr"
              blur={0}
              background
              backgroundIntensity={0.5}
              environmentIntensity={0.5}
            />
            <Selection>
              <Scene />
            </Selection>
          </Canvas>
        </>}
    </>
  );
}

// function Effects() {
//   const { size } = useThree()
//   return (
//     <EffectComposer stencilBuffer enableNormalPass={false} autoClear={false} multisampling={4}>
//       <N8AO halfRes aoSamples={5} aoRadius={0.4} distanceFalloff={0.75} intensity={0.8} />
//       <TiltShift2 samples={3} blur={0.01} />
//       {/* <ToneMapping /> */}
//     </EffectComposer>
//   )
// }

export default Root;
