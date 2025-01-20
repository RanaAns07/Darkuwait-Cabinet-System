import React, { Suspense, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ConfigPanel from "./pages/ConfigPanel/ConfigPanel";
import Scene from "./threejs_components";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Preload, useGLTF, useProgress, useTexture } from "@react-three/drei";
import { EffectComposer, N8AO, Outline, Selection, TiltShift2, ToneMapping } from "@react-three/postprocessing";
import { cabinetConfig, COUNTBYCATEGORY } from "./config/cabinetConfig";

import { Loader } from "./threejs_components/loader/Loader";
import { Loadpin } from "./threejs_components/loader/Loadpin";
import { useIndexStore } from "./store/indexSlice";
// import { CABINET_ITEMS } from "./config/cabinetConfig";
// import { LiveChat } from 'providesupport-live-chat-window-react';
// import { ThemeProvider } from 'styled-components';
import ChatBot from "react-chatbotify";
import LanguageSelection from "./pages/ConfigPanel/LanguageSelection";
import Tour from "./pages/ConfigPanel/Joyride";
function App() {
  console.log("-------------------------------");
  const setCABINET_ITEMS = useIndexStore((select: any) => select.setCABINET_ITEMS);
  // const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSelectedLan, setIsSelectedLan] = useState(false);

  cabinetConfig().then((designModels) => {
    setCABINET_ITEMS(designModels);
  }
  );

  const chatSteps = [
    {
      id: '0',
      message: 'Hey Geek!',

      // This calls the next id
      // i.e. id 1 in this case
      trigger: '1',
    }, {
      id: '1',

      // This message appears in
      // the bot chat bubble
      message: 'Please write your username',
      trigger: '2'
    }, {
      id: '2',

      // Here we want the user
      // to enter input
      user: true,
      trigger: '3',
    }, {
      id: '3',
      message: " hi {previousValue}, how can I help you?",
      trigger: 4
    }, {
      id: '4',
      options: [

        // When we need to show a number of
        // options to choose we create alist
        // like this
        { value: 1, label: 'View Courses' },
        { value: 2, label: 'Read Articles' },

      ],
      end: true
    }
  ];

  function LoadingScreen({ isInitialLoading }: any) {
    return (
      isInitialLoading && (
        <Loader />
      )
    )
  }

  function CanvasLoader() {
    const { progress, total, loaded, item } = useProgress()
    // setIsInitialLoading(true);
    // setIsLoading(true);
    console.log("supense start");
    console.log(item, "  ", loaded, ' loaded of ', total, '/progress: ', progress);
    if (parseFloat(progress.toFixed(0)) >= 100) {
      console.log("% is over 100");
      // setIsInitialLoading(false)
      console.log("supense end");
      // setIsLoading(false);
      // setIsInitialLoading(false);
      return <LoadingScreen isInitialLoading={false} />;
    }
    return <LoadingScreen isInitialLoading={true} />;
  }

  return (
    <>
      <Loadpin />
      <div style={{ position: "absolute", right: "0%", bottom: "0%" }}>
        <ChatBot />
      </div>
      <LanguageSelection isSelectedLan={isSelectedLan} setIsSelectionLan={setIsSelectedLan} />
      <Tour isSelectedLan={isSelectedLan} setIsSelectionLan={setIsSelectedLan} />

      {/* <LoadingScreen isInitialLoading={isInitialLoading} /> */}
      {/* <ComponentLoading isLoading={isLoading} /> */}
      <Suspense fallback={<CanvasLoader />}>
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
            {/* <Effects /> */}
            {/* <Bvh> */}
            <Scene />
            {/* </Bvh> */}
          </Selection>
        </Canvas>
        <ConfigPanel />
      </Suspense>
    </>
  );
}

function Effects() {
  const { size } = useThree()
  return (
    <EffectComposer stencilBuffer enableNormalPass={false} autoClear={false} multisampling={4}>
      <N8AO halfRes aoSamples={5} aoRadius={0.4} distanceFalloff={0.75} intensity={0.8} />
      <TiltShift2 samples={3} blur={0.01} />
      {/* <ToneMapping /> */}
    </EffectComposer>
  )
}

export default App;
