import React, { useState, useEffect, Suspense } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { Environment, OrbitControls, PerspectiveCamera } from "@react-three/drei";

//3D components
import { Loader } from "./loader/Loader";
import { Model } from "./cabinet/ALCB";
import { Ground } from "./ground/Ground";

//store
import { useProductStore } from "../store";

const Scene = () => {
  //create the pointer
  const pointer = new THREE.Vector2();

  //set the dropped model to store
  const setDroppedModel = useProductStore((select) => select.setDroppedModel);
  const setWidth = useProductStore((select) => select.setWidth);
  const setHeight = useProductStore((select) => select.setHeight);
  const setDepth = useProductStore((select) => select.setDepth);
  const setFrameMaterial = useProductStore((select) => select.setFrameMaterial);
  const setDoorMaterial = useProductStore((select) => select.setDoorMaterial);
  const setHandleMaterial = useProductStore((select) => select.setHandleMaterial);

  const draggedModel = useProductStore((select) => select.draggedModel);

  const handleDrop = (event: any) => {
    event.preventDefault();
    setWidth(100);
    setHeight(240);
    setDepth(60);
    setFrameMaterial("Metal");
    setDoorMaterial("Metal");
    setHandleMaterial("Metal");
    setDroppedModel(draggedModel);
  };

  const handleDragOver = (event: any) => {
    event.preventDefault();
  };

  const handleMove = (event: any) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  };
  return (
    <>
      <Canvas
        shadows
        onDrop={(event) => handleDrop(event)}
        onDragOver={(event) => handleDragOver(event)}
        onMouseMove={(event) => handleMove(event)}
      >
        <Suspense fallback={<div>Loading...</div>}>
          {/* <Environment background preset="sunset" blur={0.2} /> */}

          <OrbitControls target={[0, 0.35, 0]} maxPolarAngle={1.45} />
          <PerspectiveCamera makeDefault fov={50} position={[-5, 1, -3]} />
          <color args={[0, 0, 0]} attach="background" />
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
        </Suspense>
      </Canvas>
    </>
  );
};

export default Scene;
