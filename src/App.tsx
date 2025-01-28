import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Environment, Preload, useGLTF, useProgress, useTexture } from "@react-three/drei";
import { EffectComposer, N8AO, Outline, Selection, TiltShift2, ToneMapping } from "@react-three/postprocessing";
import { materialConfig } from "./config/cabinetConfig";
import Root from "./Root";
import { isMobile, isTablet, isDesktop, isBrowser } from 'react-device-detect';
import { useIndexStore } from "./store/indexSlice";
import { getAllDesignModels } from "./api/modelApi"
function App() {
  // const [isClickedFullScreenBtn, setIsClickedFullScreenBtn]: any = useState(null);

  // window.addEventListener("load", () => {
  //   var doc: any = window.document;
  //   var docEl: any = doc.documentElement;
  //   var requestFullScreen =
  //     docEl.requestFullscreen ||
  //     docEl.mozRequestFullScreen ||
  //     docEl.webkitRequestFullScreen ||
  //     docEl.msRequestFullscreen;
  //   var cancelFullScreen =
  //     doc.exitFullscreen ||
  //     doc.mozCancelFullScreen ||
  //     doc.webkitExitFullscreen ||
  //     doc.msExitFullscreen;
  //   if (
  //     !doc.fullscreenElement &&
  //     !doc.mozFullScreenElement &&
  //     !doc.webkitFullscreenElement &&
  //     !doc.msFullscreenElement
  //   ) {
  //     requestFullScreen.call(docEl);
  //   } else {
  //     cancelFullScreen.call(doc);
  //   }
  // })

  // var doc: any = window.document;
  // var docEl: any = doc.documentElement;
  // var requestFullScreen =
  //   docEl.requestFullscreen ||
  //   docEl.mozRequestFullScreen ||
  //   docEl.webkitRequestFullScreen ||
  //   docEl.msRequestFullscreen;
  // var cancelFullScreen =
  //   doc.exitFullscreen ||
  //   doc.mozCancelFullScreen ||
  //   doc.webkitExitFullscreen ||
  //   doc.msExitFullscreen;
  // useEffect(() => {
  //   if (isClickedFullScreenBtn === true
  //     // !doc.fullscreenElement &&
  //     // !doc.mozFullScreenElement &&
  //     // !doc.webkitFullscreenElement &&
  //     // !doc.msFullscreenElement
  //   ) {
  //     console.log("true");
  //     requestFullScreen.call(docEl);
  //   } else if (isClickedFullScreenBtn === false) {
  //     console.log("false");
  //     cancelFullScreen.call(doc);
  //   }
  // }, [isClickedFullScreenBtn])


  // const toggleFullscreen = () => {
  //   if (!document.fullscreenElement) {
  //     if (document.documentElement.requestFullscreen) {
  //       document.documentElement.requestFullscreen();
  //     } else if ((document.documentElement as any).mozRequestFullScreen) {
  //       (document.documentElement as any).mozRequestFullScreen();
  //     } else if ((document.documentElement as any).webkitRequestFullscreen) {
  //       (document.documentElement as any).webkitRequestFullscreen();
  //     } else if ((document.documentElement as any).msRequestFullscreen) {
  //       (document.documentElement as any).msRequestFullscreen();
  //     }
  //   } else {
  //     if (document.exitFullscreen) {
  //       document.exitFullscreen();
  //     } else if ((document as any).mozCancelFullScreen) {
  //       (document as any).mozCancelFullScreen();
  //     } else if ((document as any).webkitExitFullscreen) {
  //       (document as any).webkitExitFullscreen();
  //     } else if ((document as any).msExitFullscreen) {
  //       (document as any).msExitFullscreen();
  //     }
  //   }
  // };

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Listen for the beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e: any) => {
      // Prevent Chrome 67 and earlier from automatically showing the prompt
      e.preventDefault();
      // Stash the event so it can be triggered later
      setDeferredPrompt(e);
    });

    // Listen for successful install
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });
  }, []);

  const handleFullscreenToggle = async () => {
    if (!isInstalled && deferredPrompt) {
      // Show install prompt
      try {
        // Show the prompt
        const result = await (deferredPrompt as any).prompt();
        console.log('Install prompt result:', result);
        // Reset the deferred prompt variable
        setDeferredPrompt(null);
      } catch (error) {
        console.error('Error showing install prompt:', error);
        alert('To use fullscreen, please add this app to your home screen');
      }
    } else if (!isInstalled) {
      alert('To use fullscreen, please add this app to your home screen');
    }
  };

  console.log("-------------------------------");
  const setCABINET_ITEMS = useIndexStore((select: any) => select.setCABINET_ITEMS);
  const setMATERIAL_ITEMS = useIndexStore((select: any) => select.setMATERIAL_ITEMS);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const cabinetConfig = async () => {
    setIsInitialLoading(true);
    //   try {
    //     const designModels = await getAllDesignModels();
    //     const materialList = await materialConfig();
    //     const image = new Image();
    //     await materialList.forEach((element: any) => {
    //       element.textures.forEach(async (texture: any) => {
    //         await useTexture.preload(texture.textureSrc);
    //       });
    //     });
    //     await designModels.forEach(async (item: any) => {
    //       image.src = item.thumbnailSrc;
    //       await useGLTF.preload(item.modelUrl);
    //     });
    //     await setMATERIAL_ITEMS(materialList);
    //     await setCABINET_ITEMS(designModels);
    //     await new Promise(resolve => setTimeout(resolve, 1000));
    //     return designModels;
    //   } catch (error) {
    //     console.error("Error in cabinetConfig:", error);
    //   } finally {
    //     setIsInitialLoading(false);
    //   }
    // };


    try {
      const designModels = await getAllDesignModels();
      const materialList = await materialConfig();


      // Process textures
      const texturePromises = materialList.flatMap((element: any) =>
        element.textures.map(async (texture: any) => {
          await useTexture.preload(texture.textureSrc);
        })
      );

      // Process design models
      const modelPromises = designModels.map(async (item: any) => {
        const image = new Image();
        image.src = item.thumbnailSrc;
        await useGLTF.preload(item.modelUrl);
      });

      // Wait for all texture and model promises to resolve
      await Promise.all([...texturePromises, ...modelPromises]);

      // Set items after all promises have resolved
      await setMATERIAL_ITEMS(materialList);
      await setCABINET_ITEMS(designModels);

      // Optional delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      return designModels;
    } catch (error) {
      console.error("Error in cabinetConfig:", error);
    } finally {
      setIsInitialLoading(false);
    }
  }
  useEffect(() => {
    cabinetConfig();
  }, [])

  // const handleFullScreenBtn = () => {
  //   if (isClickedFullScreenBtn === null) { setIsClickedFullScreenBtn(true); return; }
  //   setIsClickedFullScreenBtn(!isClickedFullScreenBtn);
  // }

  return (
    <>
      {/* <div id="fullscreenIcon" onClick={handleFullscreenToggle}>&#x26F6;</div> */}
      <Root isInitialLoading={isInitialLoading} />
    </>
  )
}

export default App;
