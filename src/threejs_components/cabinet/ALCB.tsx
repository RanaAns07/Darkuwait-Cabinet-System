import { Gltf, useGLTF, useTexture } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { Ground } from '../ground/Ground';
import { Mesh, Raycaster, Vector2, MeshPhysicalMaterial, Vector3, MeshStandardMaterial, Color } from 'three';
import { gsap } from "gsap"
import { useProductStore } from '../../store';

export function Model(props: any) {
  const [mesh, setMesh] = useState<Mesh | null>(null);
  const droppedModel = useProductStore((select) => select.droppedModel);
  const setSeletedMesh = useProductStore((select) => select.setSeletedMesh);
  const setSelectedMaterial = useProductStore((select) => select.setSelectedMaterial);
  const selectedMaterial: any = useProductStore((select) => select.selectedMaterial);
  const width = useProductStore((select) => select.width);
  const height = useProductStore((select) => select.height);
  const depth = useProductStore((select) => select.depth);
  const roomSize: any = useProductStore((select) => select.roomSize);
  const isclickedMaterialCategory = useProductStore((select) => select.isclickedMaterialCategory);
  const setIsclickedMaterialCategory = useProductStore((select) => select.setIsclickedMaterialCategory);
  const setIsClickRoom = useProductStore((select) => select.setIsClickRoom);

  const room = useGLTF(`/models/room/room_new1.glb`)
  console.log(droppedModel);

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
      // normalMap: "./texture/Wood/Wood005_2K_NormalGL.jpg",
      // roughnessMap: "./texture/Wood/Wood005_2K_Roughness.png",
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

  // const fabricTexture = useTexture({
  //   normalMap: "./texture/Wood/Wood005_2K_NormalGL.jpg",
  //   roughnessMap: "./texture/Wood/Wood005_2K_Roughness.png",
  //   map: "./texture/material1/F029702_50x50.jpg_1670403439.jpg_1670561488.jpg",
  // });

  // const atlasMaterial = new MeshStandardMaterial
  //   ({
  //     ...fabricTexture,
  //     metalness: 0.5,
  //     // roughness: 0.9,
  //   });

  // const woodTexture = useTexture({
  //   normalMap: "./texture/Wood/Wood005_2K_NormalGL.jpg",
  //   roughnessMap: "./texture/Wood/Wood005_2K_Roughness.png",
  //   map: "./texture/Wood/Wood005_2K_Color.jpg",
  // }
  // );

  // const eaggerMaterial = new MeshStandardMaterial
  //   ({
  //     ...woodTexture,
  //     roughness: 0.7,
  //     metalness: 0.6
  //   });

  // const leatherTexture = useTexture({
  //   normalMap: "./texture/Wood/Wood005_2K_NormalGL.jpg",
  //   roughnessMap: "./texture/Wood/Wood005_2K_Roughness.png",
  //   map: "./texture/material3/F066301_50X50.jpg_1670406117.jpg",
  // }
  // );

  // const cleafMaterial = new MeshPhysicalMaterial
  //   ({
  //     ...leatherTexture,
  //     color: "", roughness: 0.3
  //   });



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
      // setSelectedMaterial("")
      setIsclickedMaterialCategory("");
      const targetObject: any = intersects[0].object;
      if (targetObject.parent.parent.name !== "placedModel") {
        setSeletedMesh("null");
        setIsClickRoom(true);
        // gsap.to(camera.position, {
        //   x: -6,
        //   y: 1.5,
        //   z: 0,
        //   duration: 1,
        //   onUpdate: () => camera.lookAt(0, 0, 0),
        // })
        return;
      }
      setSeletedMesh(targetObject.name);
      setMesh(targetObject);
      moveCameraToMesh(intersects[0].object, intersects[0].object.name, intersects[0].point);
    } else {
      setSeletedMesh('undefined');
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

  const handleClickModel = () => {
    console.log("model clicled!!");

  }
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
      {/* <mesh position={[0.5, 0, 0.5]} castShadow>
        <boxGeometry args={[8, 8, 0.1]} />
        <MetalMaterial />
      </mesh>
      <mesh position={[4.7, 0, -3.5]} rotation={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[8, 8, 0.1]} />
        <MetalMaterial />
      </mesh>
      <mesh position={[-3.2, 0, -3.5]} rotation={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[8, 8, 0.1]} />F&&
        <MetalMaterial />
      </mesh> */}
      <group scale={[roomSize.width / 600, roomSize.height / 285, roomSize.length / 600]} >
        <primitive object={room.scene} />
      </group>
      {/* {
        droppedModel[0] ?
          (
            <group name={"leftModel"}>
              <Gltf src={`/models/cabinets/cabinet1.glb`} position={[3, 0, 0]} scale={[width / 100, height / 240, depth / 60]} />
            </group>) : null
      }
      {
        droppedModel[1] ?
          <group name={"rightModel"}>
            <Gltf src={`/models/cabinets/cabinet2.glb`} position={[-3, 0, 0]} scale={[width / 100, height / 240, depth / 60]} />
          </group> : null
      } */}
      {
        droppedModel.map((item: any, index: any) => {
          console.log("imported models: ", item);
          return (
            <group name={"placedModel"} onClick={handleClickModel}>
              <Gltf src={`/models/cabinets/${item.id}.glb`} position={item.position} scale={[width, height / 240, depth / 60]} />
            </group>
          )
        }
        )
      }
    </group>
  );
}

