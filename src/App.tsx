import React, { Suspense, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ConfigPanel from "./pages/ConfigPanel/ConfigPanel";
import Scene from "./threejs_components";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Preload, useGLTF, useProgress, useTexture } from "@react-three/drei";
import { EffectComposer, N8AO, Outline, Selection, TiltShift2, ToneMapping } from "@react-three/postprocessing";
import { cabinetConfig, COUNTBYCATEGORY } from "./config/cabinetConfig";
import Joyride from "react-joyride";
import { Loader } from "./threejs_components/loader/Loader";
import { Loadpin } from "./threejs_components/loader/Loadpin";
import { useIndexStore } from "./store/indexSlice";
// import { LiveChat, LiveChatButton } from 'providesupport-live-chat-window-react';
function App() {
  const isLoading = useIndexStore((select) => select.isLoading);
  const setIsLoading = useIndexStore((select) => select.setIsLoading);

  // for (let i = 0; i < CABINET_ITEMS.length; i++) {
  // console.log(CABINET_ITEMS[i].modelUrl);
  // useGLTF.preload(CABINET_ITEMS[i].modelUrl);
  // useTexture.preload(CABINET_ITEMS[i].thumbnailSrc);
  // }

  // const preloadTextures = (category: string, subCategory: string, count: number) => {
  //   for (let i = 1; i <= count; i++) {
  //     useTexture.preload(`/texture/${category}/${subCategory}/${subCategory} (${i}).jpg`);
  //   }
  // };

  // Iterate over COUNTBYCATEGORY to preload all textures
  // for (const category in COUNTBYCATEGORY) {
  //   if (COUNTBYCATEGORY.hasOwnProperty(category)) {
  //     const subCategories = (COUNTBYCATEGORY as any)[category];
  //     for (const subCategory in subCategories) {
  //       if (subCategories.hasOwnProperty(subCategory)) {
  //         const count = subCategories[subCategory];
  //         preloadTextures(category, subCategory, count);
  //       }
  //     }
  //   }
  // }

  cabinetConfig();

  const [runTour, setRunTour] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const steps: any = [
    {
      target: 'Canvas',
      placement: 'center',
      title: 'DAR design',
      content: 'Welcome to DAR Design platform!',
      disableBeacon: true,
      status: 'warning'
    },
    {
      target: '.keybind',
      placement: 'left',
      title: 'CABINETS DESIGNS',
      content: 'This is the where you can drag and drop the cabinets model.',
      disableBeacon: true,
    },

    {
      target: '.roomSizeBtn',
      placement: 'top',
      title: 'ROOM SIZE ADJUSTMENT BUTTON',
      content: 'You can adjust room size (width, length, height) in here.',
      disableBeacon: true,
    },
    {
      target: '.left-sidebar-container',
      placement: 'right',
      title: 'LEFT SIDEBAR PART',
      content: 'You can adjust cabient measurement (width, length, height) in here.',
      disableBeacon: true,
    },
    {
      target: '.overlay2',
      placement: 'right',
      title: 'TOTAL PRICE SHOW PART',
      content: 'You can see the total price that can be changed based on your preferences of the selected material and measurement of the cabinet itself',
      disableBeacon: true,
    },
    {
      target: '.payBtn',
      placement: 'right',
      title: 'PAYMENT BUTTON',
      content: 'You can pay by clicking on this button and an electronic bill will be sent to you.',
      disableBeacon: true,
    },
    // {
    //   target: '.priceDetail',
    //   placement: 'right',
    //   title: 'DETAILED PRICE SHOW TOOGLE',
    //   content: 'You can see the total price that be changed by your operation on the work space real',
    //   disableBeacon: true,
    // },
  ];

  function LoadingScreen({ isInitialLoading }: any) {
    return (
      isInitialLoading && (
        <Loader />
      )
    )
  }
  function ComponentLoading({ isLoading }: any) {
    return (
      isLoading && (
        <Loadpin />
      )
    )
  }

  function CanvasLoader() {
    const { progress, total, loaded, item, } = useProgress()
    console.log(item, ' current ', loaded, ' loaded of ', total, 'progress: ', progress);
    if (parseFloat(progress.toFixed(0)) >= 100) {
      setIsInitialLoading(false)
    }
    return null
  }

  return (
    <>
      {/* <LiveChat company="DAR" /> */}
      {/* <LiveChatButton style={{ border: '3px solid orange', borderRadius: '40px', boxShadow: '1px 2px 9px grey' }} /> */}
      <LoadingScreen isInitialLoading={isInitialLoading} />
      <ComponentLoading isLoading={isLoading} />

      {
        true && (
          <Joyride
            steps={steps}
            run={runTour}
            showProgress={true}
            disableOverlayClose
            continuous
            showSkipButton
            disableScrollParentFix
            spotlightClicks={false}
            styles={{
              options: {
                zIndex: 120,
                arrowColor: "#5caeab",
                backgroundColor: "#5caeab",
                overlayColor: "rgba(92, 174, 171, .3)",
                primaryColor: "#5caeab",
                textColor: "#fff",
              },
              buttonBack: {
                color: "#fff",
              },
              spotlight: {
                borderRadius: "20px",
                padding: "10px",
                zIndex: 1000,
                fontSize: "1.2em",
              },
            }}
            callback={(data: any) => {
              const { status } = data;
              if (status === 'finished' || status === 'skipped') {
                setRunTour(false); // stop the tour on finish or skip
              }
            }}
          />)
      }
      <ConfigPanel />
      <Canvas
        // shadows
        // flat
        dpr={[1, 1.5]}
      >
        <Preload all />
        <Suspense fallback={<CanvasLoader />}>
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
        </Suspense>
      </Canvas>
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
