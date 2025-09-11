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
  const [cameraPosition, setCameraPosition] = useState([0, 1, -7]);
  const [cameraTarget, setCameraTarget] = useState([0, 2, -5]);
  const MATERIAL_ITEMS = useIndexStore((select: any) => select.MATERIAL_ITEMS);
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
    return flagWall
  }

  const [dynamicCameraLimits, setDynamicCameraLimits] = useState({
    xMin: -1 * roomSize.width * 3.8 / 600,
    xMax: roomSize.width * 3.8 / 600,
    yMin: 0.5,
    yMax: roomSize.height * 3 / 285,
    zMin: 1 - 1 * roomSize.length * 7.8 / 600,
    zMax: 0,
  });
  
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
        count: Number(cabinetDataByName.childObjInfo.Shelf) || 0,
        material: cabinetDataByName.materialInfo.Shelf
      },
      door: {
        count: Number(cabinetDataByName.childObjInfo.Door) || 0,
        material: cabinetDataByName.materialInfo.Door
      },
      drawer: {
        count: Number(cabinetDataByName.childObjInfo.Drawer) || 0,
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
    return intersects;
  }

  // Neue Funktion zur sicheren Positionierung hinzufügen
  const ensureSafePosition = (x: number, y: number, z: number, objectWidth: number = 0.6): [number, number, number] => {
    // Raumgrenzen berechnen
    const bounds = {
      frontWallZ: 0,
      backWallZ: -1 * roomSize.length * 7.6 / 600 + 0.5,
      leftWallX: roomSize.width * 7.8 / 600 / 2 - 0.7,
      rightWallX: -1 * roomSize.width * 7.8 / 600 / 2 + 0.5
    };
    
    // Objektgröße
    const objectHalfWidth = 0.15;
    const safeDistance = 0.0;
    
    // X-Position korrigieren (links/rechts)
    const safeLeftLimit = bounds.leftWallX - objectHalfWidth - safeDistance;
    const safeRightLimit = bounds.rightWallX + objectHalfWidth + safeDistance;
    
    let safeX = x;
    
    if (safeX > safeLeftLimit) {
      safeX = safeLeftLimit;
    } 
    else if (safeX < safeRightLimit) {;
      safeX = safeRightLimit;
    }
    
    return [safeX, y, z];
  };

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

    if (intersects[0].object.userData.meshKey === undefined && draggedModel) {
      setWidth(1);
      setHeight(240);
      setDepth(60);
      const info: any = setCorrectPosRot(intersects);
      if (info !== null) {
        const droppedModelInfo: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel);
        const darBaseCategory = MATERIAL_ITEMS.find((cat: any) => cat.name === "DAR BASE");
        const defaultMaterial = {
          name: darBaseCategory?.textures[0]?.name || "Default",
          url: darBaseCategory?.textures[0]?.textureSrc || "",
          category: "DAR BASE"
        };

        setPlacedModels([...placedModels, {
          uuid: uuid,
          id: droppedModelInfo.id,
          components: Object.fromEntries(Object.entries(droppedModelInfo.childObjInfo)
            .filter(([key, value]: any) => ['Frame', 'Shelf', 'Drawer', 'Door'].includes(key) && value > 0)
            .map(([key]) => [key, 1])), // 0 -> 1 ändern!
          materials: Object.fromEntries(Object.entries(droppedModelInfo.childObjInfo)
            .filter(([key, value]: any) => ['Frame', 'Shelf', 'Drawer', 'Door'].includes(key) && value > 0)
            .map(([key]) => [key, defaultMaterial])) // Standard-Material für alle Teile
        }])

        const flagWall = chooseWall(intersects);
        switch (flagWall) {
          case 0:
            if (RaycastToPoint([info.position - 0.5, 1, -1]).length === 1 && RaycastToPoint([info.position + 0.5, 1, -1]).length === 1) {
              // Sichere Position berechnen
              const [safeX, safeY, safeZ] = ensureSafePosition(info.position, 0, -0.57);
              setDroppedModel([...droppedModel, { id: draggedModel, position: [safeX, safeY, safeZ], rotation: info.rotation, uuid: uuid }]);
              adjustPrice(uuid);
            } 
            
            break;
          case 1:
            if (RaycastToPoint([info.position - 0.5, 1, -1 * roomSize.length * 7.8 / 600 + 0.5]).length === 1 && RaycastToPoint([info.position + 0.5, 1, -1 * roomSize.length * 7.8 / 600 + 0.5]).length === 1) {
              const [safeX, safeY, safeZ] = ensureSafePosition(info.position, 0, -1 * roomSize.length * 7.6 / 600 + 0.5);
              setDroppedModel([...droppedModel, { id: draggedModel, position: [safeX, safeY, safeZ], rotation: info.rotation, uuid: uuid }]);
              adjustPrice(uuid);
            }
            break;
          case 2:
            if (RaycastToPoint([roomSize.width * 7.8 / 600 / 2 - 0.7, 1, info.position - 0.5]).length === 1 && RaycastToPoint([roomSize.width * 7.8 / 600 / 2 - 0.7, 1, info.position + 0.5]).length === 1) {
              const [safeX, safeY, safeZ] = ensureSafePosition(roomSize.width * 7.8 / 600 / 2 - 0.7, 0, info.position);
              setDroppedModel([...droppedModel, { id: draggedModel, position: [safeX, safeY, safeZ], rotation: info.rotation, uuid: uuid }]);
              adjustPrice(uuid);
            }
            break;
          default:
            if (RaycastToPoint([-1 * roomSize.width * 7.8 / 600 / 2 + 0.5, 1, info.position - 0.5]).length === 1 && RaycastToPoint([-1 * roomSize.width * 7.8 / 600 / 2 + 0.5, 1, info.position + 0.5]).length === 1) {
              const [safeX, safeY, safeZ] = ensureSafePosition(-1 * roomSize.width * 7.8 / 600 / 2 + 0.5, 0, info.position);
              setDroppedModel([...droppedModel, { id: draggedModel, position: [safeX, safeY, safeZ], rotation: info.rotation, uuid: uuid }]);
              adjustPrice(uuid);
            }
            break;
        }
        setShowCuboidCollider([...showCuboidCollider, true]);
        setDraggedModel("");
        return;
      } else {
        setSeletedMesh("undefined");
      }
    }
  };
  const handleDragOver = (event: any) => {
    if (event.type === "touchmove") {
      event.stopImmediatePropagation();
    } else event.preventDefault();
  };

  useEffect(() => {
    if (isOrbitState === false) {
      setIsOrbitState(true)
      const newModelLocationInfo: any = info;
      setDraggedModel(newModelLocationInfo.id);
    }
  }, [info])
  useEffect(() => {
    window.addEventListener("drop", handleDrop);
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("touchmove", handleDragOver);
    window.addEventListener("touchend", handleDrop);
    return () => {
      window.removeEventListener("drop", handleDrop);
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("touchmove", handleDragOver);
      window.removeEventListener("touchend", handleDrop);
    };
  });

  useEffect(() => {
    const handleCameraUpdate = (event: any) => {
      const { position, target } = event.detail;
      if (camera && position) {
        camera.position.set(position[0], position[1], position[2]);
        camera.updateProjectionMatrix();
      }
    };

    window.addEventListener('updateCamera', handleCameraUpdate);
    return () => window.removeEventListener('updateCamera', handleCameraUpdate);
  }, [camera]);

  const getDynamicLimits = () => {
    const room3DWidth = roomSize.width * 7.8 / 600;
    const room3DLength = roomSize.length * 7.8 / 600;
    
    return {
      maxDistance: Math.max(room3DWidth, room3DLength) - 5,
      minDistance: 0.5,
      xMin: -room3DWidth / 2 - 1,    
      xMax: room3DWidth / 2 + 1,     
      zMin: -room3DLength - 1,       
      zMax: -0.5,                    
      yMin: 0.3,
      yMax: 15
    };
  };

  const limits = getDynamicLimits();

  return (
    <>
      <OrbitControls
        camera={camera}
        enabled={isOrbitState}
        target={[0, 2, -5]}
        makeDefault
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={Math.PI / 2}     
        maxDistance={limits.maxDistance}
        minDistance={limits.minDistance}
        screenSpacePanning={true}
        enablePan={true}                 
        enableRotate={true}             
        enableZoom={true}     
        onStart={() => setOrbitControlState(true)}
        onEnd={() => setOrbitControlState(false)}
        onChange={(e: any) => {
          const pos = e.target.object.position;
          
          const oldPos = { x: pos.x, y: pos.y, z: pos.z };
          
          // Begrenzung anwenden
          pos.x = Math.max(limits.xMin, Math.min(limits.xMax, pos.x));
          pos.z = Math.max(limits.zMin, Math.min(limits.zMax, pos.z));
          pos.y = 2;
        }}
      />
      <PerspectiveCamera makeDefault fov={50} position={[0, 1, -7]} />
      <directionalLight
        color={"rgb(255, 255, 255)"}
        intensity={1.8}
        position={[3, 2, -9]}
        isDirectionalLight
      />
      <ambientLight intensity={1} />
      <Model orbitControlState={orbitControlState} />
    </>
  );
};

export default Scene;