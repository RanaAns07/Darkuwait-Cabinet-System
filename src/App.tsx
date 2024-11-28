import React, { useState, Suspense, useEffect, useRef } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import { Canvas, useThree, } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { Ground } from './rtf-components/Ground'
//import { Model } from './components/Aster_Luxury_Armchair'
//import { Model } from './components/MyChair'
import { Model } from './rtf-components/ALCB'
import { Configurator } from './components/Configurator'
import { Loader } from './rtf-components/Loader'
import { useProductStore } from './store'
import Sidebar from './components/Sidebar'
import * as THREE from 'three'

function ProductConfigurator() {
  // const { camera, scene, raycaster, pointer } = useThree()
  // raycaster.setFromCamera(pointer, camera)
  // const intersects = raycaster.intersectObjects(scene.children, true);
  // if (intersects.length > 0) {
  //     const { point } = intersects[0];
  //     // onDropModel(modelData, point);
  //     console.log(point);
  //   }
  // console.log(scene.children, raycaster);

  return <>
    <OrbitControls target={[0, 0.35, 0]} maxPolarAngle={1.45} />
    <PerspectiveCamera makeDefault fov={50} position={[-5, 1, -3]} />
    <color args={[0, 0, 0]} attach='background' />
    <spotLight
      //
      color={[0.8, 0.8, 0.8]}
      intensity={2}
      angle={1}
      penumbra={0.5}
      position={[5, 5, 0]}
      castShadow
      shadow-bias={-0.0001}
    />
    <spotLight
      //
      color={[0.8, 0.8, 0.8]}
      intensity={3}
      angle={1}
      penumbra={0.5}
      position={[-5, 4, 0]}
      castShadow
      shadow-bias={-0.0001}
    />
    <Suspense fallback={<Loader />}>
      <Model />
    </Suspense>
    <Ground />

  </>
}

function App() {
  // const {scene, camera} = useThree();
  const sceneRef: any = useRef();
  const cameraRef: any = useRef();
  const setDroppedModel = useProductStore(select => select.setDroppedModel)
  // const sceneRef = useRef<HTMLCanvasElement | null>(null);
  // const sceneRef = useRef <THREE.Scene> (null);
  const raycaster: any = new THREE.Raycaster();
  const pointer = useRef(new THREE.Vector2());


  const draggedModel = useProductStore(select => select.draggedModel)
  const onpointerup = (event: any) => {
    event.preventDefault();
    setDroppedModel(draggedModel)
    // raycaster.setFromCamera(pointer, cameraRef)

    console.log(draggedModel);

    // const intersects = raycaster.current.intersectObjects(sceneRef.current.children, true);

    // if (intersects.length > 0) {
    //   const { point } = intersects[0];
    //   // onDropModel(modelData, point);
    //   console.log(point);
    // }
  }
  const [toggleBtn, setToggleBtn] = useState(false)

  function handledragOver(event: any): void {
    event.preventDefault();
  }

  const handlePointerMove = (e: any) => {
    pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  // function handleDrop(event: React.DragEvent, model: any): void {
  //   console.log("===================== dragged model ===============", draggedModel);
  //   event.preventDefault();
  // }
  // useEffect(() => {
  //   window.addEventListener('drop', onpointerup, false);
  //   // Cleanup function to remove the event listener
  //   return () => {
  //     window.removeEventListener('drop', onpointerup, false);
  //   };
  // }, [track]); // Run once on mount and cleanup on unmount



  return (
    <>
      <div className={toggleBtn ? "toggleBtn active keybind" : "toggleBtn keybind"} onClick={() => setToggleBtn(!toggleBtn)}>
        <img src={'/public/image/icon/icon1.png'} width={30} />
      </div>
      <div className={toggleBtn ? "sidebarR active" : "sidebarR"}>
        <Sidebar />
      </div>
      <Suspense fallback={<div>Loading...</div>}>
        <Configurator />
        <Canvas shadows onDrop={(event) => onpointerup(event)} onDragOver={(event) => handledragOver(event)} onMouseMove={handlePointerMove}
          onCreated={({ scene: canvasScene, camera: canvasCamera }) => {
            sceneRef.current = canvasScene;
            cameraRef.current = canvasCamera;
          }}

        >
          <ProductConfigurator />
        </Canvas>
      </Suspense>
    </>
  )
}
export default App