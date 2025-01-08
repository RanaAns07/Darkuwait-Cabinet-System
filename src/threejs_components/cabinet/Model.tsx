import { Gltf, Preload, useGLTF, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { Physics, RigidBody, CuboidCollider } from "@react-three/rapier"
import { Ground } from "../ground/Ground";
import { Mesh, Raycaster, Vector2, MeshStandardMaterial, Color, MeshPhysicalMaterial, } from "three";
import { useModelStore } from "../../store/modelSlice";
import { useBottomBarStore } from "../../store/bottomBarSlice";
import { useConfiguratorStore } from "../../store/configuratorSlice";
import { URL } from "../../const/urls";
import { CABINET_ITEMS } from "../../config/cabinetConfig";
import { Movable } from "./Movable";
import { isMobile, isTablet, isDesktop, isBrowser } from 'react-device-detect';
export function Model(props: any) {
  const [mesh, setMesh] = useState<Mesh | null>(null);
  const [selectedID, setSelectedID] = useState(null)
  const [selectedModelID, setSelectedModelID] = useState(null)
  const droppedModel = useModelStore((select) => select.droppedModel);
  const setSelectedMesh = useBottomBarStore((select) => select.setSelectedMesh);
  let price: any = useConfiguratorStore((select) => select.price);
  const clickedModel = useModelStore((select) => select.clickedModel);
  const setClickedModel = useModelStore((select) => select.setClickedModel);
  const setPrice = useConfiguratorStore((select) => select.setPrice);
  const setIsDoubleClickedModel = useModelStore((select) => select.setIsDoubleClickedModel);
  const selectedMaterial: any = useBottomBarStore((select) => select.selectedMaterial);
  const width = useConfiguratorStore((select) => select.width);
  const height = useConfiguratorStore((select) => select.height);
  const depth = useConfiguratorStore((select) => select.depth);
  const roomSize: any = useConfiguratorStore((select) => select.roomSize);
  const clickedComponent: any = useModelStore((select) => select.clickedComponent);
  const setIsclickedMaterialCategory = useBottomBarStore((select) => select.setIsclickedMaterialCategory);
  const setClickOutline = useModelStore((select) => select.setClickOutline);
  const clickOutline = useModelStore((select) => select.clickOutline);
  const room = useGLTF(URL.ROOM_MODEL);
  let texture: any;
  const glassMaterial = new MeshPhysicalMaterial({
    metalness: 0.9,
    roughness: 0.9,
    envMapIntensity: 0.9,
    clearcoat: 0.1,
    transparent: true,
    opacity: 0.5,
    reflectivity: 0.2,
    ior: 12,
    thickness: 13,
    color: "#a1dff0",
  });
  const metalMaterial = new MeshPhysicalMaterial({
    metalness: 1,
    roughness: 0,
    reflectivity: 0.2,
    thickness: 13,
  });
  if (selectedMaterial !== "") {
    texture = useTexture({ map: `./texture/${selectedMaterial.replace(/[^a-zA-Z]/g, "")}/${selectedMaterial}.jpg` });
  } else {
    texture = {};
  }
  let appliedMatrial: any;
  switch (selectedMaterial) {
    case "Glass (1)":
      appliedMatrial = glassMaterial;
      break;
    case "Glass (2)":
      appliedMatrial = metalMaterial;
      break;
    default:
      appliedMatrial = new MeshStandardMaterial({
        ...texture,
        metalness: 0.8,
        roughness: 0.2,
        clearcoat: 0.1,
        reflectivity: 0.2,
        ior: 12,
      });
      break;
  }
  useEffect(() => {
    mesh ? (mesh.material = appliedMatrial) : null;
    setMesh(mesh);
  }, [selectedMaterial]);
  const { scene, camera } = useThree();
  const raycaster = useRef(new Raycaster());
  const mouse = useRef(new Vector2());

  const handleRaycastPointer = (event: any) => {
    event.stopPropagation();
    mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    console.log("event.type", event);

    // if (event.type === "touchend") {
    //   event.stopImmediatePropagation();
    //   mouse.current.x = (event.changedTouches[0].clientX / window.innerWidth) * 2 - 1;
    //   mouse.current.y = -(event.changedTouches[0].clientY / window.innerHeight) * 2 + 1;
    // } else {
    //   event.preventDefault();
    //   mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
    //   mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    // }
    raycaster.current.setFromCamera(mouse.current, camera);
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    console.log("intersects.length", intersects.length);

    if (intersects.length > 0) {
      setClickOutline(clickOutline.fill(false));
      setIsclickedMaterialCategory("");
      const targetObject: any = intersects[0].object;
      if (targetObject.parent.parent.name !== "placedModel") {
        setIsDoubleClickedModel(false);
        setSelectedMesh("null");
        return;
      }
      const name = targetObject.parent.parent.parent.parent.item.id;
      const count = CABINET_ITEMS.find((ele: any) => ele.id == name).childObjInfo[targetObject.name]
      price = { name: name, uuid: targetObject.parent.parent.parent.parent.item.uuid, component: targetObject.name, count: count }
      setPrice(price);
      setIsDoubleClickedModel(true);
      setSelectedMesh(targetObject.name);
      setMesh(targetObject);
    } else {
      setSelectedMesh("undefined");
    }
  };
  const handleRaycastPointerHover = (event: any) => {
    if (isBrowser) {
      event.stopPropagation();
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
      raycaster.current.setFromCamera(mouse.current, camera);
      const intersects = raycaster.current.intersectObjects(scene.children, true);
      if (intersects.length > 0) {
        const targetObj: any = intersects[0].object;
        if (
          targetObj?.parent?.parent?.name === "placedModel" &&
          props.orbitControlState === false
        ) {
          targetObj.material = targetObj.material.clone();
          targetObj.material.color = new Color("red");
        }
      }
    }
  };
  const handleRaycastPointerOut = (event: any) => {
    if (isBrowser) {
      event.stopPropagation();
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
      raycaster.current.setFromCamera(mouse.current, camera);
      const intersects = raycaster.current.intersectObjects(scene.children, true);
      if (intersects.length > 0) {
        const targetObj: any = intersects[0].object;
        if (targetObj?.parent?.parent?.name === "placedModel")
          targetObj.material.color = new Color("white");
      }
    }
  };


  let tempClickedModel: any = null;
  useEffect(() => {
    if (clickedModel !== null && clickedModel.children) {
      clickedModel.children[0].children[0].children.map(
        (item: any, index: any) => {
          item.material = item.material.clone();
          item.material.color = new Color("white");
        }
      );
      const meshTemp = clickedModel.children[0].children[0].children.find(
        (mesh: any) => mesh.name === clickedComponent
      );
      meshTemp.material = meshTemp.material.clone();
      meshTemp.material.color = new Color("red");
      tempClickedModel = clickedComponent;
      setMesh(meshTemp);
    }
  }, [clickedComponent]);

  const [touchTimeout, setTouchTimeout] = useState(0);

  const handleLongTouchStart = (e: any) => {
    if (isMobile || isTablet) {
      const timeout = setTimeout(() => {
        // Handle long touch action here
        console.log("Long touch detected!");
        handleRaycastPointer(e); // Example of what you might want to do
      }, 1000); // 1000ms (1 second) for long touch
      setTouchTimeout(timeout);
    }
  };

  const handleLongTouchEnd = (e: any) => {
    if (isMobile || isTablet) {
      if (touchTimeout) {
        clearTimeout(touchTimeout);
        setTouchTimeout(0);
      }
    }
  };

  return (
    <>
      <Preload all />
      <Physics timeStep="vary">
        <group
          scale={[
            roomSize.width / 600,
            roomSize.height / 285,
            roomSize.length / 600,
          ]}
        >
          <RigidBody type="fixed" colliders="trimesh" >
            <Ground />
            <primitive object={room.scene} />
          </RigidBody>
        </group>
        {droppedModel.map((item: any, index: any) => {
          const cabnetWdth = CABINET_ITEMS.find((ele: any) => ele.id === item.id).width;
          return (
            <>
              <Movable
                item={item}
                rotation={item.rotation}
                position={item.position}
                scale={[width, height / 240, depth / 60]}
                modelIndex={index}
                setSelectedModelID={setSelectedModelID}
                selectedID={selectedID}
                setSelectedID={setSelectedID}
                setMesh={setMesh}
                droppedModel={droppedModel}
                setIsDoubleClickedModel={setIsDoubleClickedModel}
                scene={scene}
                clickOutline={clickOutline}
                setClickOutline={setClickOutline}
                setSelectedMesh={setSelectedMesh}
                clickedModel={clickedModel}
                setClickedModel={setClickedModel}
              >
                <group name={"placedModel"} >
                  <Gltf
                    src={`/models/cabinets/${item.id}.glb`}
                    onPointerEnter={handleRaycastPointerHover}
                    onPointerLeave={handleRaycastPointerOut}
                    onPointerDown={handleLongTouchStart}
                    onPointerUp={handleLongTouchEnd}
                    onDoubleClick={handleRaycastPointer}
                  />
                  <CuboidCollider
                    args={[0.55 * cabnetWdth, 1.3, 0.6]}
                    position={[0, 1.3, 0.1]}
                  />
                </group>
              </Movable>
            </>
          )
        })}
      </Physics>
    </>
  )
}

