import { Gltf, Html, PivotControls, Preload, useGLTF, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Physics, RigidBody, useFixedJoint, CuboidCollider } from "@react-three/rapier"
import { Ground } from "../ground/Ground";
import { v4 as uuidv4 } from "uuid"
import * as THREE from "three"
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
// function Box(props: any) {
//   const modelRef: any = useRef();

//   const handleCabinetClick = (e: any) => {
//     const formattedArray = Array(props.modelCount).fill(false);
//     formattedArray[props.modelID] = true;
//     props.setClickOutline(formattedArray);
//     if (!props.clickOutline) props.setSelectedMesh("null");
//     props.handleClickModel(e, props.item);
//   };


//   return (
//     <Select enabled={props.clickOutline[props.modelID]} >
//       <mesh {...props} onClick={handleCabinetClick} >
//         <group name={"placedModel"}>
//           <Gltf ref={modelRef} src={`/models/cabinets/${props.item.id}.glb`} uuid={props.item.uuid} />
//         </group>
//       </mesh>
//     </Select>
//   );
// }
export function Model(props: any) {
  const [mesh, setMesh] = useState<Mesh | null>(null);
  const [selectedID, setSelectedID] = useState(null)
  const [selectedModelID, setSelectedModelID] = useState(null)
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
      console.log("target obj uuid:", targetObject.parent.parent.parent.parent.item.uuid);

      const name = targetObject.parent.parent.parent.parent.item.id;
      const count = CABINET_ITEMS.find((ele: any) => ele.id == name).childObjInfo[targetObject.name]
      price = { name: name, uuid: targetObject.parent.parent.parent.parent.item.uuid, component: targetObject.name, count: count }
      setPrice(price);
      setIsDoubleClickedModel(true);
      setSelectedMesh(targetObject.name);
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
    <>
      <Preload all />
      {/* <PerformanceMonitor onDecline={() => set(true)} /> */}
      {/* <Environment background preset="apartment" blur={1} /> */}
      {/* {debug && <Perf position="bottom-right" />} */}
      {/* <PerformanceMonitor onDecline={() => set(true)} /> */}
      {/* {enabled && <SoftShadows {...config} samples={bad ? Math.min(6, samples) : samples} />} */}
      {/* <OrbitControls
        maxPolarAngle={Math.PI / 2}
        makeDefault
        ref={orbitref}
        enableDamping={true} // Smooth movement
        dampingFactor={0.05} // Damping inertia
        zoomSpeed={0.4} // Smooth zoom
        maxDistance={50} // Limit maximum zoom out
        minDistance={1}
      /> */}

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
              // setModels={setModels}
              >
                <group name={"placedModel"} >
                  <Gltf
                    src={`/models/cabinets/${item.id}.glb`}
                    onPointerEnter={handleRaycastPointerHover}
                    onPointerLeave={handleRaycastPointerOut}
                    onDoubleClick={handleRaycastPointer}
                  />
                  <CuboidCollider
                    args={[0.55, 1.3, 0.6]}
                    position={[0, 1.3, 0.1]}
                  // mass={1}
                  // friction={1}
                  // restitution={0.1}
                  // restitution={1}
                  />

                </group>
              </Movable>
            </>
          )
        })}
      </Physics>
      {/* </Stage> */}
      <Preload all />

    </>
  )
}


function Movable({ selectedID, setSelectedID, modelIndex, setSelectedModelID, children, ...props }: any) {
  // const { selectedID, setSelectedID } = useContext(RigidContext)
  const setIsOrbitState = useProductStore((select) => select.setIsOrbitState);
  const setSelectedMesh = useProductStore((select) => select.setSelectedMesh);

  const clickedModel = useProductStore((select) => select.clickedModel);
  const clickedComponent = useProductStore((select) => select.clickedComponent);
  const setClickedModel = useProductStore((select) => select.setClickedModel);
  const setClickOutline = useProductStore((select) => select.setClickOutline);
  const clickOutline = useProductStore((select) => select.clickOutline);

  const cabinetWidthScopeArray0: any = useProductStore((select) => select.cabinetWidthScopeArray0);
  const setCabinetWidthScopeArray0 = useProductStore((select) => select.setCabinetWidthScopeArray0);
  const cabinetWidthScopeArray1: any = useProductStore((select) => select.cabinetWidthScopeArray1);
  const setCabinetWidthScopeArray1 = useProductStore((select) => select.setCabinetWidthScopeArray1);
  const cabinetWidthScopeArray2: any = useProductStore((select) => select.cabinetWidthScopeArray2);
  const setCabinetWidthScopeArray2 = useProductStore((select) => select.setCabinetWidthScopeArray2);
  const cabinetWidthScopeArray3: any = useProductStore((select) => select.cabinetWidthScopeArray3);
  const setCabinetWidthScopeArray3 = useProductStore((select) => select.setCabinetWidthScopeArray3);
  const width = useProductStore((select) => select.width);
  const height = useProductStore((select) => select.height);
  const isDropped = useProductStore((select) => select.isDropped);
  const setIsDropped = useProductStore((select) => select.setIsDropped);
  const setDraggedModel = useProductStore((select) => select.setDraggedModel);
  const [targetRotation, setTargetRotation] = useState(new THREE.Quaternion());

  const draggedModel = useProductStore((select) => select.draggedModel);
  const setDroppedModel = useProductStore((select) => select.setDroppedModel);
  const isCreated = useProductStore((select) => select.isCreated);

  const id = useMemo(() => uuidv4(), [])

  const [matrix] = useState(() => {
    const position = props.position || [0, 0, 0]
    const rotation = props.rotation || [0, 0, 0]
    const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(rotation[0], rotation[1], rotation[2]))
    const matrix = new THREE.Matrix4()
    matrix.compose(new THREE.Vector3(position[0], position[1], position[2]), quaternion, new THREE.Vector3(1, 1, 1))
    return matrix
  })
  const [vec] = useState(() => new THREE.Vector3())
  const rot = new THREE.Quaternion()
  const scl = new THREE.Vector3()
  const obj: any = useRef()
  const pointer: any = useRef()
  const [xAxis, setXAxis] = useState(true)
  const [yAxis, setYAxis] = useState(true)
  const [zAxis, setZAxis] = useState(true)
  // A fixed constraint chaining the empty rigid body to the object rigid body
  useFixedJoint(pointer, obj, [
    [0, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 0],
    [0, 0, 0, 1]
  ])

  const handleClick = (e: any) => {

    e.stopPropagation();
    props.setIsDoubleClickedModel(false)
    const formattedArray = Array(props.modelCount).fill(false);
    formattedArray[modelIndex] = true;
    setClickOutline(formattedArray);
    if (!props.clickOutline) setSelectedMesh("null");
    console.log("props.item", props.item);

    setSelectedMesh(props.item);
    setClickedModel(e.eventObject.children[1]);

    setSelectedModelID(modelIndex)
    setSelectedID(selectedID ? null : id)
  }
  let tempClickedModel: any = null;
  useEffect(() => {
    console.log("useEffect: ", clickedModel, clickedModel?.children?.length);

    if (clickedModel !== null && !clickedModel?.children?.length) {
      clickedModel?.children?.[0]?.children?.[0]?.children?.map(
        (item: any, index: any) => {
          item.material = item.material.clone();
          item.material.color = new THREE.Color("white");
        }
      );
      const meshTemp = clickedModel?.children?.[0]?.children?.[0]?.children.find(
        (mesh: any) => mesh.name === clickedComponent
      );
      meshTemp.material = meshTemp.material.clone();
      meshTemp.material.color = new THREE.Color("red");
      tempClickedModel = clickedComponent;
      props.setMesh(meshTemp);
    }
  }, [clickedComponent]);
  useEffect(() => {
    if (isDropped && obj.current) {
      // Get the raw Rapier rigid body
      // const rigidBody = obj.current.colliderSet.raw;

      // if (rigidBody !== undefined) {
      //   // Get all colliders in the scene
      //   const colliderSet = rigidBody.collider(0).parent().colliderSet();

      //   // Check for intersections with all other colliders
      //   for (let i = 0; i < colliderSet.len(); i++) {
      //     const collider = colliderSet.at(i);

      //     // Skip checking against our own collider
      //     if (collider === rigidBody.collider(0)) continue;

      //     // Check for intersection
      //     if (rigidBody.collider(0).intersects(collider)) {
      //       setDroppedModel(props.droppedModel.filter((item: any) => item.id !== draggedModel));
      //       setDraggedModel("");
      //       setIsDropped(false);
      //       break;
      //     }
      //   }
      // }
    }
  }, [isDropped])

  const handleRotateBtnClick = (degree: any) => {
    const currentRot = (2 * Math.acos(obj.current?.rotation().w) * (180 / Math.PI) + degree) % 360;
    const newQuaternion = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(currentRot));
    obj.current?.setRotation(newQuaternion);
    const newMatrix = new THREE.Matrix4();
    newMatrix.compose(
      obj.current?.translation() || new THREE.Vector3(),
      newQuaternion,
      new THREE.Vector3(1, 1, 1)
    );
    matrix.copy(newMatrix);
    console.log("clicked 45: ", currentRot);
  }

  const center = useRef(new THREE.Vector3());
  // useEffect(() => {
  //   if (obj.current) {
  //     // Calculate the bounding box
  //     const boundingBox = new THREE.Box3().setFromObject(obj.current);
  //     console.log("BOUNDING BOX:", boundingBox);

  //     boundingBox.getCenter(center.current);

  //     // Translate the object to center it
  //     obj.current.position.sub(center.current);

  //     // Set the pivot controls matrix to use the centered position
  //     matrix.compose(
  //       center.current,
  //       new THREE.Quaternion(),
  //       new THREE.Vector3(1, 1, 1)
  //     );
  //   }
  // }, []);



  useEffect(() => {
    console.log("created at first");

    handleClick
  }, [isCreated])



  console.log("final dropped model", modelIndex);



  return (
    <>
      {id === selectedID && (
        <PivotControls

          lineWidth={2}
          axisColors={["black", "#292828", "black"]}

          // offset={[0, 0, -0.5]}
          annotations
          opacity={0.4}
          matrix={matrix}
          scale={1}
          activeAxes={[xAxis, false, zAxis]}
          depthTest={false}

          onDragStart={(e) => {
            setIsOrbitState(false)
            // if (e.directions[0].x = -1) {
            setCabinetWidthScopeArray0(cabinetWidthScopeArray0.filter((item: any) => item.min !== e.origin.x - width / 2));
            // }
            // if (e.directions[0].x = 1) {
            setCabinetWidthScopeArray1(cabinetWidthScopeArray1.filter((item: any) => item.min !== e.origin.x - width / 2));
            // }
            // if (e.directions[0].z = -1) {
            setCabinetWidthScopeArray2(cabinetWidthScopeArray2.filter((item: any) => item.min !== e.origin.z - length / 60 / 2));
            // }
            // if (e.directions[0].x = 1) {
            setCabinetWidthScopeArray3(cabinetWidthScopeArray3.filter((item: any) => item.min !== e.origin.z - length / 60 / 2));
            // }
          }}

          onDrag={(local) => {
            local.decompose(vec, rot, scl)
            obj.current?.setRotation(rot)
            pointer.current?.setNextKinematicTranslation(vec)
            // useFrame(() => pointer.current?.setNextKinematicTranslation.lerp(vec, 0.1));
          }}

          onDragEnd={() => {
            matrix.setPosition(vec.copy(obj.current?.translation()))
            setIsOrbitState(true)
          }}
        >
          {/* <Html distanceFactor={4} >
            <button className="htmlContent1" onClick={() => { handleRotateBtnClick(45) }} >45"</button>
          </Html> */}
          <Html distanceFactor={4}>
            <button className="htmlContent2" onClick={() => { handleRotateBtnClick(90) }}>90"</button>
          </Html>
          {/* <Html distanceFactor={4}>
            <button className="htmlContent3" onClick={() => { handleRotateBtnClick(180) }}>180"</button>
          </Html> */}
        </PivotControls >
      )
      }
      <Select enabled={clickOutline[modelIndex]}>
        <group onClick={handleClick} {...props} >
          <RigidBody canSleep={false} type="kinematicPosition" ref={pointer} />
          <RigidBody
            ref={obj}
            {...(id != selectedID ? { type: "fixed" } : { type: "dynamic" })}
            ccd
            canSleep={false}
            colliders={false}
            enabledRotations={[false, false, false]}
          // onIntersectionEnter={() => {
          //   // if (isDropped === true) {

          //   setDroppedModel(props.droppedModel.filter((item: any) => item.id !== draggedModel));
          //   setDraggedModel("");
          //   setIsDropped(false);
          //   // }
          // }}
          // restitution={0.1}
          // friction={0.5}
          // angularDamping={0.9}
          // linearDamping={0.9}
          >
            {children}
          </RigidBody>
        </group>
      </Select>
    </>
  )
}

