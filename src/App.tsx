import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Environment, Preload, useGLTF, useProgress, useTexture } from "@react-three/drei";
import { EffectComposer, N8AO, Outline, Selection, TiltShift2, ToneMapping } from "@react-three/postprocessing";
import { materialConfig } from "./config/cabinetConfig";
import Root from "./Root";
import { isMobile, isTablet, isDesktop, isBrowser } from 'react-device-detect';
import { useIndexStore } from "./store/indexSlice";
import { getAllDesignModels } from "./api/modelApi";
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


  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    // Listen for fullscreenchange event
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  const enterFullscreen = async () => {
    try {
      const elem: any = document.documentElement;

      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if (elem.webkitRequestFullscreen) { // iOS Safari
        await elem.webkitRequestFullscreen();
      }

      // Hide browser UI
      if (document.documentElement.style.setProperty) {
        document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
      }

      setIsFullscreen(true);
    } catch (err) {
      console.error('Fullscreen failed:', err);
    }
  };

  console.log("-------------------------------");
  const setCABINET_ITEMS = useIndexStore((select: any) => select.setCABINET_ITEMS);
  const setMATERIAL_ITEMS = useIndexStore((select: any) => select.setMATERIAL_ITEMS);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const cabinetConfig = async () => {
    setIsInitialLoading(true);
    try {
      const designModels = await getAllDesignModels();
      const materialList = await materialConfig();
      designModels.forEach((item: any) => {
        useGLTF.preload(item.modelUrl);
      });
      materialList.forEach((element: any) => {
        element.textures.forEach((texture: any) => {
          useTexture.preload(texture.textureSrc);
        });
      });

      await setCABINET_ITEMS(designModels);
      await setMATERIAL_ITEMS(materialList);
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

  // const handleFullScreenBtn = () => {
  //   if (isClickedFullScreenBtn === null) { setIsClickedFullScreenBtn(true); return; }
  //   setIsClickedFullScreenBtn(!isClickedFullScreenBtn);

  // }

  return (
    <>
      <div id="fullscreenIcon" onClick={enterFullscreen}>&#x26F6;</div>
      <Root isInitialLoading={isInitialLoading} />
    </>
  )
}

export default App;
