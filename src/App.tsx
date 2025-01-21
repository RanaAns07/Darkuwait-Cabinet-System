import React, { Suspense, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Environment, Preload, useGLTF, useProgress, useTexture } from "@react-three/drei";
import { EffectComposer, N8AO, Outline, Selection, TiltShift2, ToneMapping } from "@react-three/postprocessing";
import { COUNTBYCATEGORY, materialConfig } from "./config/cabinetConfig";
import Root from "./Root";
// import { CABINET_ITEMS } from "./config/cabinetConfig";
// import { LiveChat } from 'providesupport-live-chat-window-react';
// import { ThemeProvider } from 'styled-components';
import { useIndexStore } from "./store/indexSlice";
import { getAllDesignModels } from "./api/modelApi";
function App() {
  console.log("-------------------------------");
  const setCABINET_ITEMS = useIndexStore((select: any) => select.setCABINET_ITEMS);
  const setMATERIAL_ITEMS = useIndexStore((select: any) => select.setMATERIAL_ITEMS);
  const [isInitialLoading, setIsInitialLoading] = useState(false);

  // const [isInitialLoading, setIsInitialLoading] = useState(true);
  // const [isSelectedLan, setIsSelectedLan] = useState(false);
  // const [isAssetLoaded, setIsAssetLoaded] = useState(false);


  // const getData = async () => {
  const cabinetConfig = async () => {
    setIsInitialLoading(true);

    try {
      // First fetch all design models
      const designModels = await getAllDesignModels();
      const materialList = await materialConfig();

      // console.log("COUNTBYCATEGORY!", COUNTBYCATEGORY);

      // Create preload promises array
      // const preloadPromises = designModels.map((item: any) => {
      //   return new Promise(() => {
      //     useGLTF.preload(item.modelUrl);
      //   });
      // });

      // // Wait for all models to be actually loaded
      // await Promise.all(preloadPromises);

      designModels.forEach((item: any) => {
        useGLTF.preload(item.modelUrl);
      });
      materialList.forEach((element: any) => {
        element.textures.forEach((texture: any) => {
          useTexture.preload(texture.textureSrc);
        });
      });

      // Update state only after all models are loaded
      await setCABINET_ITEMS(designModels);
      await setMATERIAL_ITEMS(materialList);

      // Small delay to ensure state updates are processed
      await new Promise(resolve => setTimeout(resolve, 100));

      setIsInitialLoading(false);
      return designModels;

    } catch (error) {
      console.error("Error in cabinetConfig:", error);
      setIsInitialLoading(false);
    }
  };
  useEffect(() => {
    cabinetConfig();
  }, [])
  // if (data) {
  // setIsAssetLoaded(true);
  // }
  // }

  // useEffect(() => {
  //   getData();
  // }, []);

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

  // function LoadingScreen({ isInitialLoading }: any) {
  //   return (
  //     isInitialLoading && (
  //       <Loader />
  //     )
  //   )
  // }

  // function CanvasLoader() {
  //   // const { progress, total, loaded, item } = useProgress()
  //   // // setIsInitialLoading(true);
  //   // // setIsLoading(true);
  //   // console.log("isAssetLoaded", isAssetLoaded)
  //   // console.log("supense start");
  //   // console.log(item, "  ", loaded, ' loaded of ', total, '/progress: ', progress);
  //   // if (parseFloat(progress.toFixed(0)) >= 100 && isAssetLoaded === true) {
  //   //   console.log("% is over 100");
  //   //   console.log("supense end");
  //   //   setIsInitialLoading(false);
  //   // }
  //   // return null
  //   return <LoadingScreen isInitialLoading={true} />
  // }

  // return (
  //   <>
  //     {true && (
  //       <>
  //         <Loadpin />
  //         <div style={{ position: "absolute", right: "0%", bottom: "0%" }}>
  //           <ChatBot />
  //         </div>
  //         <LanguageSelection isSelectedLan={isSelectedLan} setIsSelectionLan={setIsSelectedLan} />
  //         <Tour isSelectedLan={isSelectedLan} setIsSelectionLan={setIsSelectedLan} />
  //         {/* <ComponentLoading isLoading={isLoading} /> */}
  //         <Suspense fallback={<CanvasLoader />}>
  //           <Canvas shadows flat dpr={[1, 1.5]}>
  //             <Preload all />
  //             <Environment
  //               files="./hdr/evening_road_01_puresky_4k.hdr"
  //               blur={0}
  //               background
  //               backgroundIntensity={0.5}
  //               environmentIntensity={0.5}
  //             />
  //             <Selection>
  //               {/* <Effects /> */}
  //               {/* <Bvh> */}
  //               <Scene />
  //               {/* </Bvh> */}
  //             </Selection>
  //           </Canvas>
  //           <ConfigPanel />
  //         </Suspense>
  //       </>
  //     )
  //     }
  //   </>
  // );

  return (
    <Root isInitialLoading={isInitialLoading} />
  )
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

export default App;
