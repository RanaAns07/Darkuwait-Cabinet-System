import { Gltf, useGLTF, useTexture } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { Ground } from '../ground/Ground';
import { Mesh, Raycaster, Vector2, MeshPhysicalMaterial, Vector3, MeshStandardMaterial, Color } from 'three';
import { gsap } from "gsap"
import { useProductStore } from '../../store';
import React from 'react';

export function Model(props: any) {
  const [mesh, setMesh] = useState<Mesh | null>(null);
  const droppedModel = useProductStore((select) => select.droppedModel);
  const setSelectedMesh = useProductStore((select) => select.setSelectedMesh);
  const clickedModel = useProductStore((select) => select.clickedModel);
  const setClickedModel = useProductStore((select) => select.setClickedModel);
  const setSelectedMaterial = useProductStore((select) => select.setSelectedMaterial);
  const selectedMaterial: any = useProductStore((select) => select.selectedMaterial);
  const width = useProductStore((select) => select.width);
  const height = useProductStore((select) => select.height);
  const depth = useProductStore((select) => select.depth);
  const roomSize: any = useProductStore((select) => select.roomSize);
  const clickedComponent: any = useProductStore((select) => select.clickedComponent);
  const isclickedMaterialCategory = useProductStore((select) => select.isclickedMaterialCategory);
  const setIsclickedMaterialCategory = useProductStore((select) => select.setIsclickedMaterialCategory);
  const setIsClickRoom = useProductStore((select) => select.setIsClickRoom);

  const room = useGLTF(`/models/room/room_new1.glb`)


  let texture: any;
  // const glassMaterial = new MeshPhysicalMaterial({
  //   ...texture,
  //   metalness: .9,
  //   roughness: .9,
  //   envMapIntensity: 0.9,
  //   clearcoat: 0.1,
  //   transparent: true,
  //   opacity: .5,
  //   reflectivity: 0.2,
  //   ior: 12,
  //   thickness: 13,
  //   color: "#a1dff0"
  //   // transmission:0.01
  // })

  if (selectedMaterial !== "") {
    texture = useTexture({
      map: `./texture/${selectedMaterial.replace(/[^a-zA-Z]/g, '')}/${selectedMaterial}.jpg`,
    });
  } else {
    texture = {};
  }
  const appliedMatrial = new MeshStandardMaterial
    ({
      ...texture,
      metalness: 0.9,
      roughness: 0.9,
    });
  useEffect(() => {
    mesh ? mesh.material = appliedMatrial : null;
    setMesh(mesh)
  }, [selectedMaterial])

  const { scene, camera } = useThree();
  const raycaster = useRef(new Raycaster());
  const mouse = useRef(new Vector2());

  const moveCameraToMesh = (mesh: { getWorldPosition: (arg0: Vector3) => void; }, name: any, raycastPoint: any) => {
    const targetPosition = raycastPoint;
    // gsap.to(camera.position, {
    //   x: targetPosition.x - 2,
    //   y: targetPosition.y,
    //   z: targetPosition.z,
    //   duration: 1,
    //   onUpdate: () => camera.lookAt(targetPosition.x, targetPosition.y - 1, targetPosition.z),
    // })
  }

  const handleRaycastPointer = (event: any) => {
    event.stopPropagation();
    mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.current.setFromCamera(mouse.current, camera);
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    if (intersects.length > 0) {
      setIsclickedMaterialCategory("");
      const targetObject: any = intersects[0].object;
      if (targetObject.parent.parent.name !== "placedModel") {
        setSelectedMesh("null");
        setIsClickRoom(true);
        return;
      }
      setSelectedMesh(targetObject.name);
      setMesh(targetObject);
      moveCameraToMesh(intersects[0].object, intersects[0].object.name, intersects[0].point);
    } else {
      setSelectedMesh('undefined');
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
      if ((targetObj.parent.parent.name === "placedModel" && props.orbitControlState === false)) {
        targetObj.material = targetObj.material.clone();
        targetObj.material.color = new Color("red")
      }
    }
  }
  const handleRaycastPointerOut = (event: any) => {
    event.stopPropagation();
    mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.current.setFromCamera(mouse.current, camera);
    const intersects = raycaster.current.intersectObjects(scene.children, true);
    if (intersects.length > 0) {
      const targetObj: any = intersects[0].object;
      if (targetObj.parent.parent.name === "placedModel")
        targetObj.material.color = new Color("white")
    }
  }
  const handleClickModel = (e: any, item: any) => {
    setSelectedMesh(item);
    setClickedModel(e.eventObject);
  }
  let tempClickedModel: any = null;
  useEffect(() => {
    if (clickedModel !== null && clickedModel.children) {
      clickedModel.children[0].children.map((item: any, index: any) => {
        item.material = item.material.clone();
        item.material.color = new Color("white")
      })
      const meshTemp = clickedModel.children[0].children.find((mesh: any) => mesh.name === clickedComponent)
      meshTemp.material = meshTemp.material.clone();
      meshTemp.material.color = new Color("red");
      tempClickedModel = clickedComponent;
      setMesh(meshTemp);
    }
  }, [clickedComponent])

  return (
    <group
      {...props}
      dispose={null}

      position={[0, 0.015, 0]}
      rotation={[0, Math.PI / 2, 0]}
      onDoubleClick={handleRaycastPointer}
      onPointerEnter={handleRaycastPointerHover}
      onPointerLeave={handleRaycastPointerOut}
    >
      <Ground />
      <group scale={[roomSize.width / 600, roomSize.height / 285, roomSize.length / 600]} >
        <primitive object={room.scene} />
      </group>
      {
        droppedModel.map((item: any, index: any) => {
          return (
            <group name={"placedModel"} key={item} onClick={(e) => handleClickModel(e, item)}>
              <Gltf src={`/models/cabinets/${item.id}.glb`} position={item.position} scale={[width, height / 240, depth / 60]} />
            </group>
          )
        }
        )
      }
    </group>
  );
}

