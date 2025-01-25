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
  const [isClickedFullScreenBtn, setIsClickedFullScreenBtn]: any = useState(null);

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

  var doc: any = window.document;
  var docEl: any = doc.documentElement;
  var requestFullScreen =
    docEl.requestFullscreen ||
    docEl.mozRequestFullScreen ||
    docEl.webkitRequestFullScreen ||
    docEl.msRequestFullscreen;
  var cancelFullScreen =
    doc.exitFullscreen ||
    doc.mozCancelFullScreen ||
    doc.webkitExitFullscreen ||
    doc.msExitFullscreen;
  useEffect(() => {
    if (isClickedFullScreenBtn === true
      // !doc.fullscreenElement &&
      // !doc.mozFullScreenElement &&
      // !doc.webkitFullscreenElement &&
      // !doc.msFullscreenElement
    ) {
      console.log("true");
      requestFullScreen.call(docEl);
    } else if (isClickedFullScreenBtn === false) {
      console.log("false");
      cancelFullScreen.call(doc);
    }
  }, [isClickedFullScreenBtn])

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

  const handleFullScreenBtn = () => {
    if (isClickedFullScreenBtn === null) { setIsClickedFullScreenBtn(false); return; }
    setIsClickedFullScreenBtn(!isClickedFullScreenBtn);

  }

  return (
    <>
      <div id="fullscreenIcon" onClick={() => handleFullScreenBtn()}>&#x26F6;</div>
      <Root isInitialLoading={isInitialLoading} />
    </>
  )
}

export default App;
