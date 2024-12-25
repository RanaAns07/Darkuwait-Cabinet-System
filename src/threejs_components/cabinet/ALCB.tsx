import { Gltf, useGLTF, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { Ground } from "../ground/Ground";
import {
  Mesh,
  Raycaster,
  Vector2,
  Vector3,
  MeshStandardMaterial,
  Color,
  MeshPhysicalMaterial,
} from "three";
import { useProductStore } from "../../store";
import {
  Selection,
  Select,
  EffectComposer,
  Outline,
} from "@react-three/postprocessing";
import { URL } from "../../const/urls";
import { CABINET_ITEMS } from "../../config/cabinetConfig";
function Box(props: any) {
  const modelRef: any = useRef();

  const handleCabinetClick = (e: any) => {
    console.log("modelRef", modelRef);
    const formattedArray = Array(props.modelCount).fill(false);
    formattedArray[props.modelID] = true;
    props.setClickOutline(formattedArray);
    if (!props.clickOutline) props.setSelectedMesh("null");
    props.handleClickModel(e, props.item);
  };
  return (
    <Select enabled={props.clickOutline[props.modelID]}>
      <mesh {...props} onClick={handleCabinetClick}>
        <group name={"placedModel"}>
          <Gltf ref={modelRef} src={`/models/cabinets/${props.item.id}.glb`} uuid={props.item.uuid} />
        </group>
      </mesh>
    </Select>
  );
}
export function Model(props: any) {
  const [mesh, setMesh] = useState<Mesh | null>(null);
  const droppedModel = useProductStore((select) => select.droppedModel);
  const setSelectedMesh = useProductStore((select) => select.setSelectedMesh);
  let price: any = useProductStore((select) => select.price);
  const clickedModel = useProductStore((select) => select.clickedModel);
  const setClickedModel = useProductStore((select) => select.setClickedModel);
  const setPrice = useProductStore((select) => select.setPrice);
  const setIsDoubleClickedModel = useProductStore((select) => select.setIsDoubleClickedModel);
  const selectedMaterial: any = useProductStore(
    (select) => select.selectedMaterial
  );
  const width = useProductStore((select) => select.width);
  const height = useProductStore((select) => select.height);
  const depth = useProductStore((select) => select.depth);
  const roomSize: any = useProductStore((select) => select.roomSize);
  const clickedComponent: any = useProductStore(
    (select) => select.clickedComponent
  );
  const setIsclickedMaterialCategory = useProductStore(
    (select) => select.setIsclickedMaterialCategory
  );
  const setIsClickRoom = useProductStore((select) => select.setIsClickRoom);
  const setClickOutline = useProductStore((select) => select.setClickOutline);
  const clickOutline = useProductStore((select) => select.clickOutline);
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
    texture = useTexture({
      map: `./texture/${selectedMaterial.replace(
        /[^a-zA-Z]/g,
        ""
      )}/${selectedMaterial}.jpg`,
    });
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
        metalness: 0.9,
        roughness: 0.9,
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
    console.log("double clicked event: ", event);

    mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.current.setFromCamera(mouse.current, camera);
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    if (intersects.length > 0) {
      setClickOutline(clickOutline.fill(false));
      setIsclickedMaterialCategory("");
      const targetObject: any = intersects[0].object;

      if (targetObject.parent.parent.name !== "placedModel") {
        setIsDoubleClickedModel(false);
        setSelectedMesh("null");
        // setIsClickRoom(true);
        return;
      }
      console.log("double clicked raycaster pointer obj: ", targetObject);

      const name = targetObject.parent.parent.parent.item.id;
      const count = CABINET_ITEMS.find((ele: any) => ele.id == name).childObjInfo[targetObject.name]
      console.log("----------------- count ===================", name, targetObject.name, count);

      price = { name: name, uuid: targetObject.parent.uuid, component: targetObject.name, count: count }
      setPrice(price);
      setIsDoubleClickedModel(true);
      setSelectedMesh(targetObject.name);
      console.log("-------------------", targetObject);

      setMesh(targetObject);
      // moveCameraToMesh(intersects[0].object, intersects[0].object.name, intersects[0].point);
    } else {
      setSelectedMesh("undefined");
      console.log("No mesh intersected.");
    }
  };

  const handleRaycastPointerHover = (event: any) => {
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
  };
  const handleRaycastPointerOut = (event: any) => {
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
  };
  const handleClickModel = (e: any, item: any) => {
    setIsDoubleClickedModel(false)
    setSelectedMesh(item);
    console.log("check the event when clicked", e, item);
    setClickedModel(e.eventObject);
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

  return (
    <group
      {...props}
      dispose={null}
      position={[0, 0.015, 0]}
      rotation={[0, Math.PI / 2, 0]}
      onDoubleClick={handleRaycastPointer}
      // onPointerDown={handleRaycastPointer}
      onPointerEnter={handleRaycastPointerHover}
      onPointerLeave={handleRaycastPointerOut}
    >
      <Ground />
      <group
        scale={[
          roomSize.width / 600,
          roomSize.height / 285,
          roomSize.length / 600,
        ]}
      >
        <primitive object={room.scene} />
      </group>
      <Selection>
        <EffectComposer multisampling={8} autoClear={false}>
          <Outline blur edgeStrength={100} width={1000} />
        </EffectComposer>
        {droppedModel.map((item: any, index: any) => {
          return (
            <Box
              // position={item.position}
              position={item.position}
              rotation={item.rotation}
              key={index}
              scale={[width, height / 240, depth / 60]}
              handleClickModel={(e: any) => handleClickModel(e, item)}
              item={item}
              modelID={index}
              setSelectedMaterial={setSelectedMesh}
              setClickOutline={setClickOutline}
              clickOutline={clickOutline}
              modelCount={droppedModel.length}
            />
          );
        })}
      </Selection>
    </group>
  );
}
