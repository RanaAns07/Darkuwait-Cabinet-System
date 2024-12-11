import { useEffect, Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Loader } from "./loader/Loader";
import { Model } from "./cabinet/ALCB";
import { useProductStore } from "../store";
import { objectPrice } from "../config/price";

const Scene = () => {
  const { scene, camera } = useThree();
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const setDroppedModel = useProductStore((select) => select.setDroppedModel);
  const droppedModel = useProductStore((select) => select.droppedModel);
  const setWidth = useProductStore((select) => select.setWidth);
  const setHeight = useProductStore((select) => select.setHeight);
  const setDepth = useProductStore((select) => select.setDepth);
  const setSeletedMesh = useProductStore((select) => select.setSeletedMesh);
  const draggedModel = useProductStore((select) => select.draggedModel);
  const [orbitControlState, setOrbitControlState] = useState(false);
  const handleDrop = (event: any) => {
    event.preventDefault();
    mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.current.setFromCamera(mouse.current, camera);
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    if (intersects.length > 0) {
      if (intersects[0].object.userData.meshKey === undefined) {
        setWidth(100);
        setHeight(240);
        setDepth(60);
        // setPrice({
        //   Frame: objectPrice.Frame.price.eagger,
        //   Door: objectPrice.Door.price.eagger,
        //   Handle: objectPrice.Handle.price.eagger,
        //   Drawer: objectPrice.Drawer.price.eagger,
        //   Shelf: objectPrice.Shelf.price.eagger,
        //   Hang: objectPrice.Hang.price.eagger,
        // });
        intersects[0].point.z <= 0
          ? setDroppedModel([draggedModel, droppedModel[1]])
          : setDroppedModel([droppedModel[0], draggedModel]);
        return;
      } else {
        setSeletedMesh("undefined");
      }
    } else {
      console.log("No mesh intersected.");
    }
  };
  const handleDragOver = (event: any) => {
    event.preventDefault();
  };
  useEffect(() => {
    window.addEventListener("drop", handleDrop);
    window.addEventListener("dragover", handleDragOver);

    return () => {
      window.removeEventListener("drop", handleDrop);
    };
  });

  return (
    <>
      <OrbitControls
        target={[5, 0, 0]}
        makeDefault
        maxPolarAngle={1.5}
        minPolarAngle={1.35}
        // minAzimuthAngle={-1.8}
        // maxAzimuthAngle={-1.3}
        enableDamping={true}
        dampingFactor={0.05}
        zoomSpeed={0.2}
        maxDistance={13}
        minDistance={1}
        onStart={() => setOrbitControlState(true)}
        onEnd={() => setOrbitControlState(false)}
      />
      <PerspectiveCamera makeDefault fov={50} position={[-7, 1, 0]} />
      {/* <color args={[117 / 255, 121 / 255, 129 / 255]} attach="background" /> */}
      {/* <directionalLight color={"white"} intensity={6} position={[-5, 2, 4]} /> */}
      <spotLight
        color={"#ffac4d"}
        intensity={60}
        angle={2}
        penumbra={1}
        distance={6}
        position={[-1, 4, 0]}
        castShadow
        shadow-bias={-0.0001}
      />
      <spotLight
        color={"#ffac4d"}
        intensity={60}
        angle={2}
        distance={6}
        penumbra={1}
        position={[-1, 4, -5]}
        castShadow
        shadow-bias={-0.0001}
      />
      <spotLight
        color={"#ffac4d"}
        intensity={60}
        angle={2}
        distance={6}
        penumbra={1}
        position={[-1, 4, 4]}
        castShadow
        shadow-bias={-0.0001}
      />
      <Suspense fallback={<Loader />}>
        <Model orbitControlState={orbitControlState} />
      </Suspense>
    </>
  );
};

export default Scene;
