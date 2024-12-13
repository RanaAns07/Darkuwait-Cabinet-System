import { useEffect, Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Loader } from "./loader/Loader";
import { Model } from "./cabinet/ALCB";
import { useProductStore } from "../store";
import { objectPrice } from "../config/price";
import { CABINET_ITEMS } from "../config/cabinetConfig";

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
  const setGaps = useProductStore((select) => select.setGaps);
  const gaps: any = useProductStore((select) => select.gaps);
  const roomSize: any = useProductStore((select) => select.roomSize);
  const [orbitControlState, setOrbitControlState] = useState(false);

  console.log("gaps_final: ", gaps);
  const getGap = (id: any, position: any) => {
    let areas: any = [];
    let droppedModelTmp: any = []
    droppedModelTmp = structuredClone(droppedModel);
    droppedModelTmp = [...droppedModelTmp, { id: id, position: position }]
    droppedModelTmp.sort((a: any, b: any) => a.position[0] - b.position[0]);
    console.log("droppedModel tmp: ", droppedModelTmp);
    droppedModelTmp.map((item: any, index: any) => {
      const cabinetInfoById: any = CABINET_ITEMS.find((ele: any) => ele.id == item.id)

      console.log("selectedCabbinet", cabinetInfoById);
      areas = [...areas, { id: item.id, area: { xmin: item.position[0] - cabinetInfoById.width / 2, xmax: item.position[0] + cabinetInfoById.width / 2 } }]  // areas = ([...areas, {xmin: item.position[0]-cabinetInfoById.width/2, xmax:item.position[0]+cabinetInfoById.width/2}]);
    })
    console.log("areas : ", areas);
    let calculatedGaps: any[] = [];
    if (areas.length > 1) {
      calculatedGaps.push({ xmin: -1 * roomSize.width / 600 * 7.6 / 2, xmax: areas[0].area.xmin });

      // Calculate gaps between consecutive areas
      for (let i = 0; i < areas.length - 1; i++) {
        calculatedGaps.push({
          xmin: areas[i].area.xmax,
          xmax: areas[i + 1].area.xmin,
        });
      }

      // Add gap after the last area
      calculatedGaps.push({ xmin: areas[areas.length - 1].area.xmax, xmax: roomSize.width / 600 * 7.6 / 2 });
    } else if (areas.length === 1) {

      // Only one area, so gaps are on either side
      calculatedGaps = [
        { xmin: -1 * roomSize.width / 600 * 7.6 / 2, xmax: areas[0].area.xmin },
        { xmin: areas[0].area.xmax, xmax: roomSize.width / 600 * 7.6 / 2 },
      ];
    } else {
      // No areas, entire range is a gap
      calculatedGaps = [{ xmin: -1 * roomSize.width / 600 * 7.6 / 2, xmax: roomSize.width / 600 * 7.6 / 2 }];
    }

    // Update state with the calculated gaps
    console.log("Calculated gaps: ", calculatedGaps);
    setGaps(calculatedGaps);
    return calculatedGaps
  }

  const handleDrop = (event: any) => {
    event.preventDefault();
    mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.current.setFromCamera(mouse.current, camera);
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    if (intersects.length > 0) {
      console.log("mesh key: ", intersects[0].object);
      if (intersects[0].object.userData.meshKey === undefined) {
        setWidth(1);
        setHeight(240);
        setDepth(60);
        const droppedModelWidth: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel)?.width;
        const droppedModelArea: any = { xmin: -1 * intersects[0].point.z - droppedModelWidth / 2, xmax: -1 * intersects[0].point.z + droppedModelWidth / 2 };
        if (gaps.length < 2) {
          console.log("<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<")
          if ((gaps[0].xmax >= droppedModelArea.xmax) && (gaps[0].xmin <= droppedModelArea.xmin))
            setDroppedModel([{ id: draggedModel, position: [-1 * intersects[0].point.z, 0, 0] }])
          getGap(draggedModel, [-1 * intersects[0].point.z, 0, 0]);
        }
        console.log("tracked position:", intersects[0].point.z, 0, 0);
        console.log("gaps >>>>>>>>>>>> ", gaps);
        console.log("positioned model", droppedModelArea)
        gaps.map((item: any, index: any) => {
          console.log("========================================", item);
          console.log("droppedmodel", droppedModelArea.xmax, droppedModelArea.xmin)
          if ((item.xmax >= droppedModelArea.xmax) && (item.xmin <= droppedModelArea.xmin)) {
            // if (((item.xmax - droppedModelArea.xmax) <= 0.5) && (droppedModelArea.xmax - item.xmax) <= 0.5) {
            //   if ((item.xmax - droppedModelArea.xmax) > (droppedModelArea.xmin - item.xmin)) {
            //     setDroppedModel([...droppedModel, { id: draggedModel, position: [-1 * intersects[0].point.z - (droppedModelArea.xmin - item.xmin), 0, 0] }])
            //   } else {
            //     setDroppedModel([...droppedModel, { id: draggedModel, position: [-1 * intersects[0].point.z + item.xmax - droppedModelArea.xmax, 0, 0] }])
            //   }
            // } else if ((item.xmax - droppedModelArea.xmax) <= 0.5) {
            //   setDroppedModel([...droppedModel, { id: draggedModel, position: [-1 * intersects[0].point.z + item.xmax - droppedModelArea.xmax, 0, 0] }])
            // } else if ((droppedModelArea.xmin - item.xmin) <= 0.5) {
            //   setDroppedModel([...droppedModel, { id: draggedModel, position: [-1 * intersects[0].point.z - (droppedModelArea.xmin - item.xmin), 0, 0] }])
            // } else {
            setDroppedModel([...droppedModel, { id: draggedModel, position: [-1 * intersects[0].point.z, 0, 0] }])
            // }
            console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>")
            getGap(draggedModel, [-1 * intersects[0].point.z, 0, 0]);
          }
        })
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
        target={[-5, 2, 0]}
        // makeDefault
        // maxPolarAngle={1.5}
        // minPolarAngle={1.35}
        // minAzimuthAngle={-1.8}
        // maxAzimuthAngle={-1.3}
        // enableDamping={true}
        // dampingFactor={0.05}
        // zoomSpeed={0.2}
        // maxDistance={13}
        // minDistance={1}

        // minPolarAngle={0}
        // maxPolarAngle={Math.PI / 2.5}
        // minDistance={1}
        // maxDistance={10}
        // screenSpacePanning={false}

        onStart={() => setOrbitControlState(true)}
        onEnd={() => setOrbitControlState(false)}
      />
      <PerspectiveCamera makeDefault fov={50} position={[-6, 2, 0]} />
      {/* <color args={[117 / 255, 121 / 255, 129 / 255]} attach="background" /> */}
      <directionalLight color={"white"} intensity={2} position={[-5, 2, 4]} shadow-radius={10} isDirectionalLight />
      {/* <spotLight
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
      /> */}
      <Suspense fallback={<Loader />}>
        <Model orbitControlState={orbitControlState} />
      </Suspense>
    </>
  );
};

export default Scene;
