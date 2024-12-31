import { useEffect, Suspense, useRef, useState, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, PositionMesh } from "@react-three/drei";
import { Loader } from "./loader/Loader";
import { Model } from "./cabinet/ALCB";
import { useProductStore } from "../store";
import { CABINET_ITEMS } from "../config/cabinetConfig";
import { v4 as uuidv4 } from "uuid"

const Scene = () => {
  const { scene, camera } = useThree();
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const setDroppedModel = useProductStore((select) => select.setDroppedModel);
  const droppedModel = useProductStore((select) => select.droppedModel);
  const setWidth = useProductStore((select) => select.setWidth);
  const setHeight = useProductStore((select) => select.setHeight);
  const setDepth = useProductStore((select) => select.setDepth);
  const setSeletedMesh = useProductStore((select) => select.setSelectedMesh);
  const draggedModel = useProductStore((select) => select.draggedModel);
  const setDraggedModel = useProductStore((select) => select.setDraggedModel);
  const cabinetWidthScopeArray0: any = useProductStore((select) => select.cabinetWidthScopeArray0);
  const setCabinetWidthScopeArray0 = useProductStore((select) => select.setCabinetWidthScopeArray0);
  const cabinetWidthScopeArray1: any = useProductStore((select) => select.cabinetWidthScopeArray1);
  const setCabinetWidthScopeArray1 = useProductStore((select) => select.setCabinetWidthScopeArray1);
  const cabinetWidthScopeArray2: any = useProductStore((select) => select.cabinetWidthScopeArray2);
  const setCabinetWidthScopeArray2 = useProductStore((select) => select.setCabinetWidthScopeArray2);
  const cabinetWidthScopeArray3: any = useProductStore((select) => select.cabinetWidthScopeArray3);
  const setCabinetWidthScopeArray3 = useProductStore((select) => select.setCabinetWidthScopeArray3);
  const roomSize: any = useProductStore((select) => select.roomSize);
  const setClickOutline: any = useProductStore((select) => select.setClickOutline);
  const clickOutline: any = useProductStore((select) => select.clickOutline);
  const setPriceData: any = useProductStore((select) => select.setPriceData);
  const setNewUuid: any = useProductStore((select) => select.setNewUuid);
  const newUuid: any = useProductStore((select) => select.newUuid);
  const setIsCreated: any = useProductStore((select) => select.setIsCreated);
  const isCreated: any = useProductStore((select) => select.isCreated);
  const [orbitControlState, setOrbitControlState] = useState(false);
  const [info, setInfo] = useState({});
  const isOrbitState: any = useProductStore((select) => select.isOrbitState);
  const setIsOrbitState: any = useProductStore((select) => select.setIsOrbitState);
  useEffect(() => {
    setCabinetWidthScopeArray0([{ min: -1 * roomSize.width * 7.6 / 600 / 2, max: -1 * roomSize.width * 7.6 / 600 / 2 }, { min: roomSize.width * 7.6 / 600 / 2, max: roomSize.width * 7.6 / 600 / 2 }]);
    setCabinetWidthScopeArray1([{ min: -1 * roomSize.width * 7.6 / 600 / 2, max: -1 * roomSize.width * 7.6 / 600 / 2 }, { min: roomSize.width * 6 / 600 / 2, max: roomSize.width * 6 / 600 / 2 }]);
    setCabinetWidthScopeArray1([{ min: -1 * roomSize.width * 7.6 / 600, max: -1 * roomSize.width * 7.6 / 600 }, { min: 0, max: 0 }]);
    setCabinetWidthScopeArray1([{ min: -1 * roomSize.width * 7.6 / 600, max: -1 * roomSize.width * 7.6 / 600 }, { min: 0, max: 0 }]);

  }, [roomSize])
  const chooseWall = (intersects: any) => {
    const faceWallDistance = Math.abs(intersects[0].point.z);
    const backWallDistance = Math.abs(intersects[0].point.z + roomSize.length * 7.8 / 600);
    const leftWallDistance = Math.abs(intersects[0].point.x - roomSize.width * 7.8 / 600 / 2);
    const rightWallDistance = Math.abs(roomSize.width * 7.8 / 600 / 2 + intersects[0].point.x);
    const flagWall = [faceWallDistance, backWallDistance, leftWallDistance, rightWallDistance].indexOf(Math.min(faceWallDistance, backWallDistance, leftWallDistance, rightWallDistance));
    return flagWall  // 0: face wall  1: back wall  2: left wall 3: right wall
  }
  const cabinetWidthScope = (intersects: any) => {
    const flagWall = chooseWall(intersects);
    const droppedModelWidth: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel)?.width;
    if (flagWall === 0) {
      return { min: -1 * intersects[0].point.z - droppedModelWidth / 2, max: -1 * intersects[0].point.z + droppedModelWidth / 2 };
    }
    if (flagWall === 1) {
      return { min: -1 * intersects[0].point.z - droppedModelWidth / 2, max: -1 * intersects[0].point.z + droppedModelWidth / 2 };
    }
    if (flagWall === 2) {
      return { min: intersects[0].point.x - droppedModelWidth / 2, max: intersects[0].point.x + droppedModelWidth / 2 };
    }
    if (flagWall === 3) {
      return { min: intersects[0].point.x - droppedModelWidth / 2, max: intersects[0].point.x + droppedModelWidth / 2 };
    }
  }

  const isDoubledModel = (intersects: any) => {
    const flagWall = chooseWall(intersects);
    if (flagWall === 0) {
      const x = cabinetWidthScopeArray0.sort((a: any, b: any) => a.min - b.min);
      const y = -1 * intersects[0].point.z;
      return x.some((range: any) => y >= range.min && y <= range.max) ? false : x.findIndex((range: any) => y < range.min) === -1 ? x.length : x.findIndex((range: any) => y < range.min);
    }
    if (flagWall === 1) {
      const x = cabinetWidthScopeArray1.sort((a: any, b: any) => a.min - b.min);
      const y = -1 * intersects[0].point.z;
      return x.some((range: any) => y >= range.min && y <= range.max) ? false : x.findIndex((range: any) => y < range.min) === -1 ? x.length : x.findIndex((range: any) => y < range.min);
    }
    if (flagWall === 2) {
      const x = cabinetWidthScopeArray2.sort((a: any, b: any) => a.min - b.min);
      const y = intersects[0].point.x;
      return x.some((range: any) => y >= range.min && y <= range.max) ? false : x.findIndex((range: any) => y < range.min) === -1 ? x.length : x.findIndex((range: any) => y < range.min);
    }
    if (flagWall === 3) {
      const x = cabinetWidthScopeArray3.sort((a: any, b: any) => a.min - b.min);
      const y = intersects[0].point.x;
      return x.some((range: any) => y >= range.min && y <= range.max) ? false : x.findIndex((range: any) => y < range.min) === -1 ? x.length : x.findIndex((range: any) => y < range.min);
    }
  }

  const computeSpace = (index: any, flagWall: any) => {
    if (flagWall === 0)
      return Math.abs(cabinetWidthScopeArray0[index].min - cabinetWidthScopeArray0[index - 1].max);
    if (flagWall === 1)
      return Math.abs(cabinetWidthScopeArray1[index].min - cabinetWidthScopeArray1[index - 1].max);
    if (flagWall === 2)
      return Math.abs(cabinetWidthScopeArray2[index].min - cabinetWidthScopeArray2[index - 1].max);
    if (flagWall === 3)
      return Math.abs(cabinetWidthScopeArray3[index].min - cabinetWidthScopeArray3[index - 1].max);
  }

  const finalCheckModelPlaceable = (intersects: any) => {
    const flagWall = chooseWall(intersects);
    const checkDoubled = isDoubledModel(intersects);
    if (checkDoubled !== false) {
      let spaceBetweenTwoCabinet: any = computeSpace(checkDoubled, flagWall);
      const droppedModelWidth: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel)?.width;
      if (spaceBetweenTwoCabinet >= droppedModelWidth)
        return checkDoubled;
      else
        return false;
    } else return false;
  }

  const setCorrectPosRot = (intersects: any) => {

    const droppedModelWidth: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel)?.width;
    const flagWall = chooseWall(intersects);
    // const indexOfGap: any = finalCheckModelPlaceable(intersects);
    let casted2DPoint: any, rotation: any;
    let tempPosition: any, tempPositionL: any;
    // if (indexOfGap !== false) {
    if (flagWall === 0) {
      casted2DPoint = intersects[0].point.x
      rotation = [0, 0, 0]
      // tempPosition = cabinetWidthScopeArray0[indexOfGap];
      // tempPositionL = cabinetWidthScopeArray0[indexOfGap - 1];
    }
    if (flagWall === 1) {
      casted2DPoint = intersects[0].point.x
      rotation = [0, 180 * Math.PI / 180, 0]
      // tempPosition = cabinetWidthScopeArray1[indexOfGap];
      // tempPositionL = cabinetWidthScopeArray1[indexOfGap - 1];

    }
    if (flagWall === 2) {
      casted2DPoint = intersects[0].point.z
      rotation = [0, 90 * Math.PI / 180, 0]
      // tempPosition = cabinetWidthScopeArray2[indexOfGap];
      // tempPositionL = cabinetWidthScopeArray2[indexOfGap - 1];
    }
    if (flagWall === 3) {
      casted2DPoint = intersects[0].point.z
      rotation = [0, -90 * Math.PI / 180, 0]
      // tempPosition = cabinetWidthScopeArray3[indexOfGap];
      // tempPositionL = cabinetWidthScopeArray3[indexOfGap - 1];
    }

    return { position: casted2DPoint, rotation: rotation };

    // const spaceBetweenSideModel: any = computeSpace(indexOfGap, flagWall);
    // if (casted2DPoint > tempPosition.min - spaceBetweenSideModel / 2) {
    //   if (casted2DPoint >= tempPosition.min - droppedModelWidth / 2 - 0.2) {
    //     return { position: tempPosition.min - droppedModelWidth / 2, rotation: rotation };
    //   }
    //   if (casted2DPoint < tempPosition.min - droppedModelWidth / 2 - 0.2) {
    //     return { position: casted2DPoint, rotation: rotation };
    //   }
    // } else {
    //   if (casted2DPoint <= tempPositionL.max + droppedModelWidth / 2 + 0.2) {
    //     return { position: tempPositionL.max + droppedModelWidth / 2, rotation: rotation };
    //   }
    //   if (casted2DPoint > tempPositionL.max + droppedModelWidth / 2 + 0.2) {
    //     return { position: casted2DPoint, rotation: rotation };
    //   }
    // }
    // } else return null;
  }

  const handleDrop = (event: any) => {
    if (event.type === "touchend") {
      event.stopImmediatePropagation();
      mouse.current.x =
        (event.changedTouches[0].clientX / window.innerWidth) * 2 - 1;
      mouse.current.y =
        -(event.changedTouches[0].clientY / window.innerHeight) * 2 + 1;
    } else {
      event.preventDefault();
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }
    const uuid = uuidv4()
    raycaster.current.setFromCamera(mouse.current, camera);
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    if (intersects.length > 0 && intersects.length < 2) {
      setDraggedModel("");
      if (intersects[0].object.userData.meshKey === undefined) {
        setWidth(1);
        setHeight(240);
        setDepth(60);
        const info: any = setCorrectPosRot(intersects)  // number of posiition: available placement ,  false: unavailable placement
        if (info !== null) {
          const droppedModelWidth: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel)?.width;
          const flagWall = chooseWall(intersects);                        // 0: face wall  1: back wall  2: left wall 3: right wall
          const cabinetScope = cabinetWidthScope(intersects); //  example output: {2.5 3.5}

          // setNewUuid(uuid);
          switch (flagWall) {
            case 0:
              // cabinetWidthScopeArray0.push({ min: info.position - droppedModelWidth / 2, max: info.position + droppedModelWidth / 2 });
              // setCabinetWidthScopeArray0(cabinetWidthScopeArray0);
              setDroppedModel([...droppedModel, { id: draggedModel, position: [info.position, 0.1, -1], rotation: info.rotation, uuid: uuid }])
              break;
            case 1:
              // cabinetWidthScopeArray1.push({ min: info.position - droppedModelWidth / 2, max: info.position + droppedModelWidth / 2 });
              // setCabinetWidthScopeArray1(cabinetWidthScopeArray1);
              setDroppedModel([...droppedModel, { id: draggedModel, position: [info.position, 0.1, -1 * roomSize.length * 7.8 / 600 + 0.5], rotation: info.rotation, uuid: uuid }])
              break;
            case 2:
              // cabinetWidthScopeArray2.push({ min: info.position - droppedModelWidth / 2, max: info.position + droppedModelWidth / 2 });
              // setCabinetWidthScopeArray2(cabinetWidthScopeArray2);
              setDroppedModel([...droppedModel, { id: draggedModel, position: [roomSize.width * 7.8 / 600 / 2 - 0.7, 0.1, info.position], rotation: info.rotation, uuid: uuid }])
              break;
            default:
              // cabinetWidthScopeArray3.push({ min: info.position - droppedModelWidth / 2, max: info.position + droppedModelWidth / 2 });
              // setCabinetWidthScopeArray3(cabinetWidthScopeArray3);
              setDroppedModel([...droppedModel, { id: draggedModel, position: [-1 * roomSize.width * 7.8 / 600 / 2 + 0.5, 0.1, info.position], rotation: info.rotation, uuid: uuid }])
              break;
          }
          const cabinetDataByName: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel);

          setPriceData({
            name: draggedModel,
            uuid: uuid,
            frame: {
              count: 1,
              material: cabinetDataByName.materialInfo.Frame
            },
            shelf: {
              count: cabinetDataByName.childObjInfo.Shelf,
              material: cabinetDataByName.materialInfo.Shelf
            },
            door: {
              count: cabinetDataByName.childObjInfo.Door,
              material: cabinetDataByName.materialInfo.Door
            },
            drawer: {
              count: cabinetDataByName.childObjInfo.Drawer,
              material: cabinetDataByName.materialInfo.Drawer
            }
          })
          setIsCreated(!isCreated);

          setClickOutline([...clickOutline, false]);
          return;
        } else {
          setSeletedMesh("undefined");
        }
      } else {
        console.log("No mesh intersected.");
      }
    };
  }

  const handleDragOver = (event: any) => {
    // event.preventDefault();
    if (event.type === "touchmove") {
      event.stopImmediatePropagation();
    } else event.preventDefault();
  };

  const [flag, setFlag] = useState(false);
  useEffect(() => {
    if (isOrbitState === false) {
      setIsOrbitState(true)
      const newModelLocationInfo: any = info;
      setDraggedModel(newModelLocationInfo.id);
      setFlag(true);

      // const droppedModelWidth: any = CABINET_ITEMS.find((ele: any) => ele.id == newModelLocationInfo.id)?.width;
      // let isDoubled: any;
      // let newArea: any;
      // let computeSpace: any;
      // let tempPosition: any, tempPositionL: any, rotation: any, casted2DPoint: any;
      // let lastInfo: any;

      // if (newModelLocationInfo.prevRotation[1] = 0) {
      //   setCabinetWidthScopeArray0(cabinetWidthScopeArray0.filter((ele: any) => ele.min !== newModelLocationInfo.prevPosition[0] - droppedModelWidth / 2))
      // }
      // if (newModelLocationInfo.prevRotation[1] = 180 * Math.PI / 180) {
      //   setCabinetWidthScopeArray1(cabinetWidthScopeArray1.filter((ele: any) => ele.min !== newModelLocationInfo.prevPosition[0] - droppedModelWidth / 2))
      // }
      // if (newModelLocationInfo.prevRotation[1] = 90 * Math.PI / 180) {
      //   setCabinetWidthScopeArray2(cabinetWidthScopeArray2.filter((ele: any) => ele.min !== newModelLocationInfo.prevPosition[2] - droppedModelWidth / 2))
      // }
      // if (newModelLocationInfo.prevRotation[1] = -90 * Math.PI / 180) {
      //   setCabinetWidthScopeArray3(cabinetWidthScopeArray3.filter((ele: any) => ele.min !== newModelLocationInfo.prevPosition[2] - droppedModelWidth / 2))
      // }
      // setDroppedModel(droppedModel.filter((item: any) => item.position !== newModelLocationInfo.prevPosition))

      // if (newModelLocationInfo.rotation[1] = 0) {
      //   newArea = { min: newModelLocationInfo.position[0] - droppedModelWidth / 2, max: newModelLocationInfo.position[0] + droppedModelWidth / 2 };
      //   isDoubled = newModelLocationInfo.position[0] >= (cabinetWidthScopeArray0[cabinetWidthScopeArray0.length - 1].min + cabinetWidthScopeArray0[cabinetWidthScopeArray0.length - 1].max) / 2 && cabinetWidthScopeArray0.length - 1;
      //   computeSpace = Math.abs(cabinetWidthScopeArray0[isDoubled].min - cabinetWidthScopeArray0[isDoubled - 1].max);
      //   rotation = [0, 0, 0]
      //   tempPosition = cabinetWidthScopeArray0[isDoubled];
      //   tempPositionL = cabinetWidthScopeArray0[isDoubled - 1];
      //   casted2DPoint = newModelLocationInfo.position[0];
      //   if (computeSpace >= droppedModelWidth) {
      //     if (casted2DPoint > tempPosition.min - computeSpace / 2) {
      //       if (casted2DPoint >= tempPosition.min - droppedModelWidth / 2 - 0.2) {
      //         lastInfo = { position: tempPosition.min - droppedModelWidth / 2, rotation: rotation };
      //       }
      //       if (casted2DPoint < tempPosition.min - droppedModelWidth / 2 - 0.2) {
      //         lastInfo = { position: casted2DPoint, rotation: rotation };
      //       }
      //     }
      //     if (casted2DPoint < tempPosition.min - computeSpace / 2) {
      //       if (casted2DPoint <= tempPositionL.max + droppedModelWidth / 2 + 0.2) {
      //         lastInfo = { position: tempPositionL.max + droppedModelWidth / 2, rotation: rotation };
      //       }
      //       if (casted2DPoint > tempPositionL.max + droppedModelWidth / 2 + 0.2) {
      //         lastInfo = { position: casted2DPoint, rotation: rotation };
      //       }
      //     }
      //   }
      //   cabinetWidthScopeArray0.push({ min: lastInfo.position - droppedModelWidth / 2, max: lastInfo.position + droppedModelWidth / 2 });
      //   setCabinetWidthScopeArray0(cabinetWidthScopeArray0);
      //   setDroppedModel([...droppedModel, { id: newModelLocationInfo.id, position: [lastInfo.position, 0, 0], rotation: lastInfo.rotation }])
      // }
      // if (newModelLocationInfo.rotation[1] = 180 * Math.PI / 180) {
      //   newArea = { min: newModelLocationInfo.position[0] - droppedModelWidth / 2, max: newModelLocationInfo.position[0] + droppedModelWidth / 2 };
      //   isDoubled = newModelLocationInfo.position[0] >= (cabinetWidthScopeArray1[cabinetWidthScopeArray1.length - 1].min + cabinetWidthScopeArray1[cabinetWidthScopeArray1.length - 1].max) / 2 && cabinetWidthScopeArray1.length - 1;
      //   computeSpace = Math.abs(cabinetWidthScopeArray1[isDoubled].min - cabinetWidthScopeArray1[isDoubled - 1].max);
      //   rotation = [0, 180 * Math.PI / 180, 0]
      //   tempPosition = cabinetWidthScopeArray1[isDoubled];
      //   tempPositionL = cabinetWidthScopeArray1[isDoubled - 1];
      //   casted2DPoint = newModelLocationInfo.position[0];
      //   if (computeSpace >= droppedModelWidth) {
      //     if (casted2DPoint > tempPosition.min - computeSpace / 2) {
      //       if (casted2DPoint >= tempPosition.min - droppedModelWidth / 2 - 0.2) {
      //         lastInfo = { position: tempPosition.min - droppedModelWidth / 2, rotation: rotation };
      //       }
      //       if (casted2DPoint < tempPosition.min - droppedModelWidth / 2 - 0.2) {
      //         lastInfo = { position: casted2DPoint, rotation: rotation };
      //       }
      //     }
      //     if (casted2DPoint < tempPosition.min - computeSpace / 2) {
      //       if (casted2DPoint <= tempPositionL.max + droppedModelWidth / 2 + 0.2) {
      //         lastInfo = { position: tempPositionL.max + droppedModelWidth / 2, rotation: rotation };
      //       }
      //       if (casted2DPoint > tempPositionL.max + droppedModelWidth / 2 + 0.2) {
      //         lastInfo = { position: casted2DPoint, rotation: rotation };
      //       }
      //     }
      //   }
      //   cabinetWidthScopeArray1.push({ min: lastInfo.position - droppedModelWidth / 2, max: lastInfo.position + droppedModelWidth / 2 });
      //   setCabinetWidthScopeArray1(cabinetWidthScopeArray1);
      //   setDroppedModel([...droppedModel, { id: newModelLocationInfo.id, position: [lastInfo.position, 0, -1 * roomSize.length * 7.8 / 600], rotation: lastInfo.rotation }])
      // }
      // if (newModelLocationInfo.rotation[1] = 90 * Math.PI / 180) {
      //   newArea = { min: newModelLocationInfo.position[2] - droppedModelWidth / 2, max: newModelLocationInfo.position[2] + droppedModelWidth / 2 };
      //   isDoubled = newModelLocationInfo.position[2] >= (cabinetWidthScopeArray2[cabinetWidthScopeArray2.length - 1].min + cabinetWidthScopeArray2[cabinetWidthScopeArray2.length - 1].max) / 2 && cabinetWidthScopeArray2.length - 1;
      //   computeSpace = Math.abs(cabinetWidthScopeArray2[isDoubled].min - cabinetWidthScopeArray2[isDoubled - 1].max);
      //   rotation = [0, 90 * Math.PI / 180, 0]
      //   tempPosition = cabinetWidthScopeArray2[isDoubled];
      //   tempPositionL = cabinetWidthScopeArray2[isDoubled - 1];
      //   casted2DPoint = newModelLocationInfo.position[2];
      //   if (computeSpace >= droppedModelWidth) {
      //     if (casted2DPoint > tempPosition.min - computeSpace / 2) {
      //       if (casted2DPoint >= tempPosition.min - droppedModelWidth / 2 - 0.2) {
      //         lastInfo = { position: tempPosition.min - droppedModelWidth / 2, rotation: rotation };
      //       }
      //       if (casted2DPoint < tempPosition.min - droppedModelWidth / 2 - 0.2) {
      //         lastInfo = { position: casted2DPoint, rotation: rotation };
      //       }
      //     }
      //     if (casted2DPoint < tempPosition.min - computeSpace / 2) {
      //       if (casted2DPoint <= tempPositionL.max + droppedModelWidth / 2 + 0.2) {
      //         lastInfo = { position: tempPositionL.max + droppedModelWidth / 2, rotation: rotation };
      //       }
      //       if (casted2DPoint > tempPositionL.max + droppedModelWidth / 2 + 0.2) {
      //         lastInfo = { position: casted2DPoint, rotation: rotation };
      //       }
      //     }
      //   }
      //   cabinetWidthScopeArray2.push({ min: lastInfo.position - droppedModelWidth / 2, max: lastInfo.position + droppedModelWidth / 2 });
      //   setCabinetWidthScopeArray2(cabinetWidthScopeArray2);
      //   setDroppedModel([...droppedModel, { id: newModelLocationInfo.id, position: [roomSize.width * 7.8 / 600 / 2, 0, lastInfo.position], rotation: lastInfo.rotation }])
      // }
      // if (newModelLocationInfo.rotation[1] = -90 * Math.PI / 180) {
      //   newArea = { min: newModelLocationInfo.position[2] - droppedModelWidth / 2, max: newModelLocationInfo.position[2] + droppedModelWidth / 2 };
      //   isDoubled = newModelLocationInfo.position[2] >= (cabinetWidthScopeArray3[cabinetWidthScopeArray3.length - 1].min + cabinetWidthScopeArray3[cabinetWidthScopeArray3.length - 1].max) / 2 && cabinetWidthScopeArray3.length - 1;
      //   computeSpace = Math.abs(cabinetWidthScopeArray3[isDoubled].min - cabinetWidthScopeArray3[isDoubled - 1].max);
      //   rotation = [0, -90 * Math.PI / 180, 0]
      //   tempPosition = cabinetWidthScopeArray3[isDoubled];
      //   tempPositionL = cabinetWidthScopeArray3[isDoubled - 1];
      //   casted2DPoint = newModelLocationInfo.position[2];
      //   if (computeSpace >= droppedModelWidth) {
      //     if (casted2DPoint > tempPosition.min - computeSpace / 2) {
      //       if (casted2DPoint >= tempPosition.min - droppedModelWidth / 2 - 0.2) {
      //         lastInfo = { position: tempPosition.min - droppedModelWidth / 2, rotation: rotation };
      //       }
      //       if (casted2DPoint < tempPosition.min - droppedModelWidth / 2 - 0.2) {
      //         lastInfo = { position: casted2DPoint, rotation: rotation };
      //       }
      //     }
      //     if (casted2DPoint < tempPosition.min - computeSpace / 2) {
      //       if (casted2DPoint <= tempPositionL.max + droppedModelWidth / 2 + 0.2) {
      //         lastInfo = { position: tempPositionL.max + droppedModelWidth / 2, rotation: rotation };
      //       }
      //       if (casted2DPoint > tempPositionL.max + droppedModelWidth / 2 + 0.2) {
      //         lastInfo = { position: casted2DPoint, rotation: rotation };
      //       }
      //     }
      //   }
      //   cabinetWidthScopeArray3.push({ min: lastInfo.position - droppedModelWidth / 2, max: lastInfo.position + droppedModelWidth / 2 });
      //   setCabinetWidthScopeArray3(cabinetWidthScopeArray3);
      //   setDroppedModel([...droppedModel, { id: newModelLocationInfo.id, position: [-1 * roomSize.width * 7.8 / 600 / 2, 0, lastInfo.position], rotation: lastInfo.rotation }])
      // }
    }
  }, [info])

  // useEffect(() => {
  //   if (!draggedModel || !flag) return;
  //   const newModelLocationInfo: any = info;
  //   console.log("newmodellcoationInfo:", info);
  //   const newInfo: any = setCorrectPosRot(newModelLocationInfo.intersects)  // number of posiition: available placement ,  false: unavailable placement
  //   console.log("new position's correctInfo: ", newInfo);
  //   if (isDoubledModel(newModelLocationInfo.intersects) === false)
  //     setDroppedModel(droppedModel);
  //   if (newInfo !== null) {
  //     const droppedModelWidth: any = CABINET_ITEMS.find((ele: any) => ele.id == draggedModel)?.width;
  //     const flagWall = chooseWall(newModelLocationInfo.intersects);                        // 0: face wall  1: back wall  2: left wall 3: right wall
  //     const cabinetScope = cabinetWidthScope(newModelLocationInfo.intersects); //  example output: {2.5 3.5}
  //     switch (flagWall) {
  //       case 0:
  //         let newCabinetWidthScopeArray0 = cabinetWidthScopeArray0.map((item: any) => {
  //           if (item.min === newModelLocationInfo.prevPosition - droppedModelWidth / 2)
  //             return { min: newInfo.position - droppedModelWidth / 2, max: newInfo.position + droppedModelWidth / 2 }
  //           else return item
  //         })
  //         setCabinetWidthScopeArray0(newCabinetWidthScopeArray0);
  //         // cabinetWidthScopeArray0.push({ min: newInfo.position - droppedModelWidth / 2, max: newInfo.position + droppedModelWidth / 2 });
  //         // setCabinetWidthScopeArray0(cabinetWidthScopeArray0);
  //         // setDroppedModel([...droppedModel, { id: draggedModel, position: [newInfo.position, 0, 0], rotation: newInfo.rotation }])
  //         let newDroppedModel0 = droppedModel.map((model: any) => {
  //           if (model.position === newModelLocationInfo.prevPosition)
  //             return { ...model, position: [newInfo.position, 0, 0], rotation: newInfo.rotation }
  //           else return model
  //         })
  //         setDroppedModel(newDroppedModel0)
  //         break;
  //       case 1:
  //         let newCabinetWidthScopeArray1 = cabinetWidthScopeArray1.map((item: any) => {
  //           if (item.min === newModelLocationInfo.prevPosition - droppedModelWidth / 2)
  //             return { min: newInfo.position - droppedModelWidth / 2, max: newInfo.position + droppedModelWidth / 2 }
  //           else return item
  //         })
  //         setCabinetWidthScopeArray1(newCabinetWidthScopeArray1);
  //         // cabinetWidthScopeArray1.push({ min: newInfo.position - droppedModelWidth / 2, max: newInfo.position + droppedModelWidth / 2 });
  //         // setCabinetWidthScopeArray1(cabinetWidthScopeArray1);
  //         let newDroppedModel1 = droppedModel.map((model: any) => {
  //           if (model.position === newModelLocationInfo.prevPosition)
  //             return { ...model, position: [newInfo.position, 0, -1 * roomSize.length * 7.8 / 600], rotation: newInfo.rotation }
  //           else return model
  //         })
  //         setDroppedModel(newDroppedModel1)
  //         // setDroppedModel([...droppedModel, { id: draggedModel, position: [newInfo.position, 0, -1 * roomSize.length * 7.8 / 600], rotation: newInfo.rotation }])
  //         break;
  //       case 2:
  //         let newCabinetWidthScopeArray2 = cabinetWidthScopeArray2.map((item: any) => {
  //           if (item.min === newModelLocationInfo.prevPosition - droppedModelWidth / 2)
  //             return { min: newInfo.position - droppedModelWidth / 2, max: newInfo.position + droppedModelWidth / 2 }
  //           else return item
  //         })
  //         setCabinetWidthScopeArray2(newCabinetWidthScopeArray2);
  //         // cabinetWidthScopeArray2.push({ min: newInfo.position - droppedModelWidth / 2, max: newInfo.position + droppedModelWidth / 2 });
  //         let newDroppedModel2 = droppedModel.map((model: any) => {
  //           if (model.position === newModelLocationInfo.prevPosition)
  //             return { ...model, position: [roomSize.width * 7.8 / 600 / 2, 0, newInfo.position], rotation: newInfo.rotation }
  //           else return model
  //         })
  //         setDroppedModel(newDroppedModel2)
  //         // setDroppedModel([...droppedModel, { id: draggedModel, position: [roomSize.width * 7.8 / 600 / 2, 0, newInfo.position], rotation: newInfo.rotation }])
  //         break;
  //       default:
  //         let newCabinetWidthScopeArray3 = cabinetWidthScopeArray3.map((item: any) => {
  //           if (item.min === newModelLocationInfo.prevPosition - droppedModelWidth / 2)
  //             return { min: newInfo.position - droppedModelWidth / 2, max: newInfo.position + droppedModelWidth / 2 }
  //           else return item
  //         })
  //         // cabinetWidthScopeArray3.push(newCabinetWidthScopeArray3);
  //         setCabinetWidthScopeArray3(newCabinetWidthScopeArray3);
  //         let newDroppedModel3 = droppedModel.map((model: any) => {
  //           if (model.position === newModelLocationInfo.prevPosition)
  //             return { ...model, position: [-1 * roomSize.width * 7.8 / 600 / 2, 0, newInfo.position], rotation: newInfo.rotation }
  //           else return model
  //         })
  //         setDroppedModel(newDroppedModel3)
  //         // setDroppedModel([...droppedModel, { id: draggedModel, position: [-1 * roomSize.width * 7.8 / 600 / 2, 0, newInfo.position], rotation: newInfo.rotation }])
  //         break;
  //     }
  //   }
  //   setDraggedModel("");
  //   setFlag(false);
  // }, [draggedModel, flag])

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

  return (
    <>
      <OrbitControls
        enabled={isOrbitState}
        target={[0, 2, -5]}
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
      <PerspectiveCamera makeDefault fov={50} position={[0, 2, -7]} />
      <directionalLight
        color={"white"}
        intensity={2}
        position={[-5, 2, 4]}
        shadow-radius={10}
        isDirectionalLight
      />
      <Suspense fallback={<Loader />}>
        <Model orbitControlState={orbitControlState} setInfo={setInfo} />
      </Suspense>
    </>
  );
};

export default Scene;
