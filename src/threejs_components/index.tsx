import { useEffect, Suspense, useRef, useState, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Loader } from "./loader/Loader";
import { Model } from "./cabinet/Model";
import { useModelStore } from "../store/modelSlice";
import { useSideBarStore } from "../store/SideBarSlice";
import { useBottomBarStore } from "../store/bottomBarSlice";
import { useConfiguratorStore } from "../store/configuratorSlice";
import { useIndexStore } from "../store/indexSlice";
import { v4 as uuidv4 } from "uuid"
import { Vector3 } from "three";
import { ModelLoader } from "./../threejs_components/loader/ModelLoader"
import { Bloom, DepthOfField, EffectComposer } from "@react-three/postprocessing";
const Scene = () => {
  const { scene, camera } = useThree();
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const setDroppedModel = useModelStore((select: any) => select.setDroppedModel);
  const CABINET_ITEMS = useIndexStore((select: any) => select.CABINET_ITEMS);
  const droppedModel = useModelStore((select: any) => select.droppedModel);
  const setWidth = useConfiguratorStore((select: any) => select.setWidth);
  const setHeight = useConfiguratorStore((select: any) => select.setHeight);
  const setDepth = useConfiguratorStore((select: any) => select.setDepth);
  const setSeletedMesh = useBottomBarStore((select: any) => select.setSelectedMesh);
  const draggedModel = useSideBarStore((select: any) => select.draggedModel);
  const setDraggedModel = useSideBarStore((select: any) => select.setDraggedModel);
  const roomSize: any = useConfiguratorStore((select: any) => select.roomSize);
  const setClickOutline: any = useModelStore((select: any) => select.setClickOutline);
  const clickOutline: any = useModelStore((select: any) => select.clickOutline);
  const setPriceData: any = useConfiguratorStore((select: any) => select.setPriceData);
  const setIsCreated: any = useIndexStore((select: any) => select.setIsCreated);
  const setPlacedModels: any = useIndexStore((select: any) => select.setPlacedModels);
  const placedModels: any = useIndexStore((select: any) => select.placedModels);
  const [orbitControlState, setOrbitControlState] = useState(false);
  const [info, setInfo] = useState({});
  const isOrbitState: any = useIndexStore((select: any) => select.isOrbitState);
  const setIsOrbitState: any = useIndexStore((select: any) => select.setIsOrbitState);
  const setShowCuboidCollider = useModelStore((select: any) => select.setShowCuboidCollider);
  const showCuboidCollider = useModelStore((select: any) => select.showCuboidCollider);
  const cameraLimits = {
    xMin: -1 * roomSize.width * 3.8 / 600,
    xMax: roomSize.width * 3.8 / 600,
    yMin: 0.5,
    yMax: roomSize.height * 3 / 285,
    zMin: 1 - 1 * roomSize.length * 7.8 / 600,
    zMax: 0,
  };

  const chooseWall = (intersects: any) => {
    const faceWallDistance = Math.abs(intersects[0].point.z);
    const backWallDistance = Math.abs(intersects[0].point.z + roomSize.length * 7.8 / 600);
    const leftWallDistance = Math.abs(intersects[0].point.x - roomSize.width * 7.8 / 600 / 2);
    const rightWallDistance = Math.abs(roomSize.width * 7.8 / 600 / 2 + intersects[0].point.x);
    const flagWall = [faceWallDistance, backWallDistance, leftWallDistance, rightWallDistance].indexOf(Math.min(faceWallDistance, backWallDistance, leftWallDistance, rightWallDistance));
    return flagWall  // 0: face wall  1: back wall  2: left wall 3: right wall
  }

  const adjustPrice = (uuid: any) => {
    const cabinetDataByName: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel);
    setPriceData({
      name: draggedModel,
      uuid: uuid,
      frame: {
        count: 1,
        material: cabinetDataByName.materialInfo.Frame
      },
      shelf: {
        count: Number(cabinetDataByName.childObjInfo.Shelf),
        material: cabinetDataByName.materialInfo.Shelf
      },
      door: {
        count: Number(cabinetDataByName.childObjInfo.Door),
        material: cabinetDataByName.materialInfo.Door
      },
      drawer: {
        count: Number(cabinetDataByName.childObjInfo.Drawer),
        material: cabinetDataByName.materialInfo.Drawer
      }
    });
    setIsCreated(true);
    setClickOutline([...clickOutline, false]);
  }
  const setCorrectPosRot = (intersects: any) => {
    const flagWall = chooseWall(intersects);
    let casted2DPoint: any, rotation: any;
    if (flagWall === 0) {
      casted2DPoint = intersects[0].point.x
      rotation = [0, 0, 0]
    }
    if (flagWall === 1) {
      casted2DPoint = intersects[0].point.x
      rotation = [0, 180 * Math.PI / 180, 0]
    }
    if (flagWall === 2) {
      casted2DPoint = intersects[0].point.z
      rotation = [0, 90 * Math.PI / 180, 0]
    }
    if (flagWall === 3) {
      casted2DPoint = intersects[0].point.z
      rotation = [0, -90 * Math.PI / 180, 0]
    }
    return { position: casted2DPoint, rotation: rotation };
  }
  function RaycastToPoint(point: any) {
    const targetPoint = new THREE.Vector3(...point);
    const rayOrigin = camera.position;
    const direction = targetPoint.clone().sub(rayOrigin).normalize();
    raycaster.current.ray.origin.copy(rayOrigin);
    raycaster.current.ray.direction.copy(direction);
    raycaster.current.camera = camera;
    const validObjects = scene.children.filter(obj => !(obj instanceof THREE.LineSegments));
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    // var distance = 100;
    // var pointB = new THREE.Vector3();
    // pointB.addVectors(rayOrigin, direction.multiplyScalar(distance));
    // var geometry = new THREE.BufferGeometry();
    // geometry.setFromPoints([rayOrigin, pointB]);
    // var material = new THREE.LineBasicMaterial({ color: 0xff0000 });
    // var line = new THREE.Line(geometry, material);
    // scene.add(line);
    return intersects;
  }
  const handleDrop = (event: any) => {
    if (!camera || !scene) return;
    raycaster.current.camera = camera;
    if (event.type === "touchend") {
      event.stopImmediatePropagation();
      mouse.current.x = (event.changedTouches[0].clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.changedTouches[0].clientY / window.innerHeight) * 2 + 1;
    } else {
      event.preventDefault();
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }
    const uuid = uuidv4();
    raycaster.current.setFromCamera(mouse.current, camera);
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    // if (intersects.length > 0 && intersects.length < 2) {

    if (intersects[0].object.userData.meshKey === undefined && draggedModel) {
      setWidth(1);
      setHeight(240);
      setDepth(60);
      const info: any = setCorrectPosRot(intersects);
      if (info !== null) {
        const droppedModelInfo: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel);
        const flagWall = chooseWall(intersects);
        switch (flagWall) {
          case 0:
            if (RaycastToPoint([info.position - 0.5, 1, -1]).length === 1 && RaycastToPoint([info.position + 0.5, 1, -1]).length === 1) {
              setDroppedModel([...droppedModel, { id: draggedModel, position: [info.position, 0.1, -1], rotation: info.rotation, uuid: uuid }]);
              adjustPrice(uuid);
            }
            break;
          case 1:
            if (RaycastToPoint([info.position - 0.5, 1, -1 * roomSize.length * 7.8 / 600 + 0.5]).length === 1 && RaycastToPoint([info.position + 0.5, 1, -1 * roomSize.length * 7.8 / 600 + 0.5]).length === 1) {
              setDroppedModel([...droppedModel, { id: draggedModel, position: [info.position, 0.1, -1 * roomSize.length * 7.6 / 600 + 0.5], rotation: info.rotation, uuid: uuid }])
              adjustPrice(uuid);
            }
            break;
          case 2:
            if (RaycastToPoint([roomSize.width * 7.8 / 600 / 2 - 0.7, 1, info.position - 0.5]).length === 1 && RaycastToPoint([roomSize.width * 7.8 / 600 / 2 - 0.7, 1, info.position + 0.5]).length === 1) {
              setDroppedModel([...droppedModel, { id: draggedModel, position: [roomSize.width * 7.8 / 600 / 2 - 0.7, 0.1, info.position], rotation: info.rotation, uuid: uuid }])
              adjustPrice(uuid);
            }
            break;
          default:
            if (RaycastToPoint([-1 * roomSize.width * 7.8 / 600 / 2 + 0.5, 1, info.position - 0.5]).length === 1 && RaycastToPoint([-1 * roomSize.width * 7.8 / 600 / 2 + 0.5, 1, info.position + 0.5]).length === 1) {
              setDroppedModel([...droppedModel, { id: draggedModel, position: [-1 * roomSize.width * 7.8 / 600 / 2 + 0.5, 0.1, info.position], rotation: info.rotation, uuid: uuid }])
              adjustPrice(uuid);
            }
            break;
        }
        setShowCuboidCollider([...showCuboidCollider, true]);
        setPlacedModels([...placedModels, {
          uuid: uuid,
          id: droppedModelInfo.id,
          // components: {
          //   Frame: droppedModelInfo.childObjInfo.Frame === 0 ? undefined : 0,
          //   Shelf: droppedModelInfo.childObjInfo.Shelf === 0 ? undefined : 0,
          //   Drawer: droppedModelInfo.childObjInfo.Drawer === 0 ? undefined : 0,
          //   Door: droppedModelInfo.childObjInfo.Door === 0 ? undefined : 0,
          // },
          components: Object.fromEntries(Object.entries(droppedModelInfo.childObjInfo)
            .filter(([key, value]: any) => ['Frame', 'Shelf', 'Drawer', 'Door'].includes(key) && value > 0)
            .map(([key]) => [key, 0])) // Set the value to 0 for included components


        }])
        console.log(Object.fromEntries(Object.entries(droppedModelInfo.childObjInfo)
          .filter(([key, value]: any) => ['Frame', 'Shelf', 'Drawer', 'Door'].includes(key) && value > 0)
          .map(([key]) => [key, 0])));

        const output = placedModels.map((c: any) => ({ id: c.id, components: Object.fromEntries(Object.entries(c.childObjInfo).filter(([k, v]: any) => ['Frame', 'Drawer', 'Door', 'Shelf'].includes(k) && v > 0).map(([k, v]) => [k, 0])) }));
        setDraggedModel("");
        return;
      } else {
        setSeletedMesh("undefined");
      }
    }
  };
  const handleDragOver = (event: any) => {
    event.preventDefault();
    if (event.type === "touchmove") {
      event.stopImmediatePropagation();
    } else event.preventDefault();
  };
  // const handleClick = (event: any) => {
  //   event.preventDefault();
  //   ("afjafjdaf", event);

  // };
  useEffect(() => {
    if (isOrbitState === false) {
      setIsOrbitState(true)
      const newModelLocationInfo: any = info;
      setDraggedModel(newModelLocationInfo.id);
    }
  }, [info])
  useEffect(() => {
    window.addEventListener("drop", handleDrop);
    // window.addEventListener("click", handleClick);
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("touchmove", handleDragOver);
    window.addEventListener("touchend", handleDrop);
    return () => {
      window.removeEventListener("drop", handleDrop);
      window.removeEventListener("dragover", handleDragOver);
      // window.removeEventListener("click", handleClick);
      window.removeEventListener("touchmove", handleDragOver);
      window.removeEventListener("touchend", handleDrop);
    };
  });

  // const applyCameraLimits = () => {
  //   let position = cameraRef?.current?.position;
  //   position.x = Math.min(Math.max(position.x, cameraLimits.xMin), cameraLimits.xMax);
  //   position.y = Math.min(Math.max(position.y, cameraLimits.yMin), cameraLimits.yMax);
  //   position.z = Math.min(Math.max(position.z, cameraLimits.zMin), cameraLimits.zMax);
  //   setCameraPosition(position); // Update state for re-render if necessary
  // };
  return (
    <>
      <OrbitControls
        camera={camera}
        enabled={isOrbitState}
        target={[0, 2, -5]}
        makeDefault
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={0}
        maxDistance={Math.max(roomSize.width, roomSize.length) * 0.01}
        minDistance={0}
        screenSpacePanning={true}
        onStart={() => setOrbitControlState(true)}
        onEnd={() => setOrbitControlState(false)}
        onChange={(e: any) => {
          const newPosition = e.target.object.position.clone();
          newPosition.x = Math.max(cameraLimits.xMin, Math.min(cameraLimits.xMax, newPosition.x));
          newPosition.y = Math.max(cameraLimits.yMin, Math.min(cameraLimits.yMax, newPosition.y));
          newPosition.z = Math.max(cameraLimits.zMin, Math.min(cameraLimits.zMax, newPosition.z));
          e.target.object.position.copy(newPosition);
        }}
      />
      <PerspectiveCamera makeDefault fov={50} position={[0, 1, -7]} />
      <directionalLight
        color={"rgb(255, 255, 231)"}
        intensity={0.5}
        position={[-5, 2, -4]}
        // shadow-radius={18}
        isDirectionalLight
      />
      <directionalLight
        color={"rgb(255, 255, 231)"}
        intensity={0.5}
        position={[5, 2, 4]}
        // shadow-radius={18}
        isDirectionalLight
      />
      <directionalLight
        color={"rgb(255, 255, 231)"}
        intensity={0.5}
        position={[-5, 2, 4]}
        // shadow-radius={18}
        isDirectionalLight
      />
      <directionalLight
        color={"rgb(255, 255, 231)"}
        intensity={0.5}
        position={[5, 2, -4]}
        // shadow-radius={18}
        isDirectionalLight
      />
      <ambientLight intensity={0.2} />
      {/* <EffectComposer enableNormalPass> */}
      {/* <Bloom luminanceThreshold={1} mipmapBlur luminanceSmoothing={0.025} levels={6} intensity={2} /> */}
      {/* <DepthOfField target={new Vector3(0, 0, 13)} focalLength={0.3} bokehScale={15} height={700} /> */}
      {/* </EffectComposer> */}
      <Model orbitControlState={orbitControlState} />
    </>
  );
};

export default Scene;