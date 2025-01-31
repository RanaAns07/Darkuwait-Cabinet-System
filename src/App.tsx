import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Environment, Preload, useGLTF, useProgress, useTexture } from "@react-three/drei";
// import { EffectComposer, N8AO, Outline, Selection, TiltShift2, ToneMapping } from "@react-three/postprocessing";
import { materialConfig } from "./config/cabinetConfig";
import Root from "./Root";
// import { isMobile, isTablet, isDesktop, isBrowser } from 'react-device-detect';
import { useIndexStore } from "./store/indexSlice";
import { getAllDesignModels } from "./api/modelApi"
import { Loader } from "./threejs_components/loader/Loader";
let flag = false;
const CACHE_KEY = 'resources-loaded-v1'; // Version your cache
function App() {
  console.log("-----------------  App  --------------");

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

  // const handleFullscreenToggle = async () => {
  //   if (!isInstalled && deferredPrompt) {
  //     // Show install prompt
  //     try {
  //       // Show the prompt
  //       const result = await (deferredPrompt as any).prompt();
  //       console.log('Install prompt result:', result);
  //       // Reset the deferred prompt variable
  //       setDeferredPrompt(null);
  //     } catch (error) {
  //       console.error('Error showing install prompt:', error);
  //       alert('To use fullscreen, please add this app to your home screen');
  //     }
  //   } else if (!isInstalled) {
  //     alert('To use fullscreen, please add this app to your home screen');
  //   }
  // };

  const setCABINET_ITEMS = useIndexStore((select: any) => select.setCABINET_ITEMS);
  const setMATERIAL_ITEMS = useIndexStore((select: any) => select.setMATERIAL_ITEMS);
  const [isInitialLoading, setIsInitialLoading] = useState(false);

  // async function preloadGltf(modelUrl: any) {
  //   return new Promise<void>((resolve) => {
  //     console.log("model preloading start");
  //     useGLTF.preload(modelUrl);
  //   });
  // }
  const BATCH_SIZE = 3;

  const preloadInBatches = async (items: any[], preloadFunction: Function) => {
    for (let i = 0; i < items.length; i += BATCH_SIZE) {
      const batch = items.slice(i, i + BATCH_SIZE);
      await Promise.all(batch.map(item => preloadFunction(item)));
    }
  };

  const preloadImage = (src: string) => new Promise((resolve, reject) => {
    console.log("image preloading start");
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    // Force cache
    img.crossOrigin = 'anonymous';
    img.src = src;
  });

  const preloadGLTF = (url: string) => {
    return new Promise((resolve, reject) => {
      try {
        useGLTF.preload(url);
        console.log(`Model loaded: ${url}`);
        resolve(true);
      } catch (error) {
        reject(error);
      }
    });
  };

  const preloadTexture = (url: string) => {
    return new Promise((resolve, reject) => {
      try {
        useTexture.preload(url);
        console.log(`Texture loaded: ${url}`);
        resolve(true);
      } catch (error) {
        reject(error);
      }
    });
  };

  // const cabinetConfig = async () => {
  //   setIsInitialLoading(true);
  //   try {
  //     console.log("preload start!");
  //     const isInitialLoad = !localStorage.getItem(CACHE_KEY);
  //     const designModels = await getAllDesignModels();
  //     const materialList = await materialConfig();
  //     if (true) {
  //       console.log('Initial load - preloading all resources...');
  //       // Step 1: Preload GLTF models sequentially
  //       // for (const item of designModels) {
  //       //   // await new Promise<void>((resolve) => {
  //       //   //   console.log(`Preloading model: ${item.modelUrl}`);
  //       //   //   useGLTF.preload(item.modelUrl);
  //       //   //   resolve(); // Resolve after triggering the preload
  //       //   // });
  //       //   await preloadGltf(item.modelUrl)
  //       // }
  //       await preloadInBatches(designModels, (item: any) => {
  //         console.log(`Preloading models: ${item.modelUrl}`);
  //         preloadGLTF(item.modelUrl);
  //       });

  //       // for (const item of designModels) {
  //       //   await preloadImage(item.thumbnailSrc);
  //       // }

  //       await preloadInBatches(designModels, async (item: any) => {
  //         console.log(`Preloading thumbnails: ${item.thumbnailSrc}`);
  //         await preloadImage(item.thumbnailSrc);
  //       });

  //       // Step 3: Preload textures sequentially (without awaiting here)
  //       // for (const element of materialList) {
  //       //   for (const texture of element.textures) {
  //       //     await new Promise<void>((resolve) => {
  //       //       console.log(`Preloading texture: ${texture.textureSrc}`);
  //       //       useTexture.preload(texture.textureSrc);
  //       //       resolve(); // Resolve after triggering the preload
  //       //     });
  //       //   }
  //       // }
  //       for (const element of materialList) {
  //         await preloadInBatches(element.textures, (texture: any) => {
  //           console.log(`Preloading texture: ${texture.textureSrc}`);
  //           preloadTexture(texture.textureSrc);
  //         });
  //       }

  //       for (const element of materialList) {
  //         // for (const texture of element.textures) {
  //         //   await preloadImage(texture.textureSrc);
  //         // }
  //         await preloadInBatches(element.textures, async (texture: any) => {
  //           console.log(`Preloading texture thumbnails: ${texture.textureSrc}`);
  //           await preloadImage(texture.textureSrc);
  //         });
  //       }
  //       localStorage.setItem(CACHE_KEY, 'true');
  //     } else {
  //       console.log('Resources already cached - using browser cache');
  //     }

  //     // Set state after all preloading is finished
  //     await setMATERIAL_ITEMS(materialList);
  //     await setCABINET_ITEMS(designModels);

  //     // Optionally wait a bit before finishing
  //     await new Promise(resolve => setTimeout(resolve, 1000));

  //     return designModels;
  //   } catch (error) {
  //     console.error("Error in cabinetConfig:", error);
  //   } finally {
  //     setIsInitialLoading(false);
  //   }
  // };

  const cabinetConfig = async () => {
    setIsInitialLoading(true);
    console.log("get in useeeffect");
    try {
      const designModels = await getAllDesignModels();
      const materialList = await materialConfig();
      const preloadImage = (src: string) => new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        // Force cache
        img.crossOrigin = 'anonymous';
        img.src = src;
      });
      for (const item of designModels) {
        await useGLTF.preload(item.modelUrl);
      }
      for (const item of designModels)
        await preloadImage(item.thumbnailSrc)
      for (const element of materialList) {
        for (const texture of element.textures) {
          await useTexture.preload(texture.textureSrc);
        }
      }
      for (const element of materialList) {
        for (const texture of element.textures) {
          await preloadImage(texture.textureSrc)
        }
      }

      await setMATERIAL_ITEMS(materialList);
      await setCABINET_ITEMS(designModels);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return designModels;
    } catch (error) {
      console.error("Error in cabinetConfig:", error);
    } finally {
      setIsInitialLoading(false);
    }
  };

  // try {
  //   const designModels = await getAllDesignModels();
  //   const materialList = await materialConfig();

  //   let loadedCount = 0;
  //   const totalItems = designModels.length * 2 + // models and thumbnails
  //     materialList.reduce((acc: any, element: any) => acc + element.textures.length, 0); // textures

  //   const updateProgress = () => {
  //     loadedCount++;
  //     const progress = Math.round((loadedCount / totalItems) * 100);
  //     // You can update your loading progress here
  //     console.log(`Loading progress: ${progress}%`);
  //   };

  //   const preloadImage = (src: string) => {
  //     return new Promise((resolve, reject) => {
  //       const img = new Image();
  //       img.onload = () => {
  //         updateProgress();
  //         resolve(img);
  //       };
  //       img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
  //       img.src = src;
  //     });
  //   };

  //   const texturePromises = materialList.flatMap((element: any) =>
  //     element.textures.map(async (texture: any) => {
  //       await useTexture.preload(texture.textureSrc);
  //       updateProgress();
  //     })
  //   );

  //   const modelPromises = designModels.map(async (item: any) => {
  //     await useGLTF.preload(item.modelUrl);
  //     updateProgress();
  //   });

  //   const thumbnailPromises = designModels.map((item: any) =>
  //     preloadImage(item.thumbnailSrc)
  //   );

  //   await Promise.all([
  //     ...texturePromises,
  //     ...modelPromises,
  //     ...thumbnailPromises
  //   ]);

  //   await setMATERIAL_ITEMS(materialList);
  //   await setCABINET_ITEMS(designModels);

  //   await new Promise(resolve => setTimeout(resolve, 1000));
  //   return designModels;
  // } catch (error) {
  //   console.error("Error in cabinetConfig:", error);
  // } finally {
  //   setIsInitialLoading(false);
  // }
  // }
  useEffect(() => {
    if (flag === false) {
      flag = true;
      cabinetConfig();
    }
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
