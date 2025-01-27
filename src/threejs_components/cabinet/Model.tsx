import { Gltf, Preload, useGLTF, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import { Physics, RigidBody, CuboidCollider } from "@react-three/rapier"
import { Ground } from "../ground/Ground";
import { Mesh, Raycaster, Vector2, MeshStandardMaterial, Color, MeshPhysicalMaterial, RepeatWrapping, ShaderMaterial, } from "three";
import { useModelStore } from "../../store/modelSlice";
import { useBottomBarStore } from "../../store/bottomBarSlice";
import { useConfiguratorStore } from "../../store/configuratorSlice";
import { URLs } from "../../const/urls";
import { Movable } from "./Movable";
import { isMobile, isTablet, isDesktop, isBrowser } from 'react-device-detect';
import { ModelLoader } from "../loader/ModelLoader";
import { useIndexStore } from "../../store/indexSlice";
import { toast } from "react-toastify";
export function Model(props: any) {
  const [mesh, setMesh] = useState<Mesh | null>(null);
  const [selectedID, setSelectedID] = useState(null)
  const [selectedModelID, setSelectedModelID] = useState(null)
  const droppedModel = useModelStore((select: any) => select.droppedModel);
  const CABINET_ITEMS = useIndexStore((select: any) => select.CABINET_ITEMS);
  const MATERIAL_ITEMS = useIndexStore((select: any) => select.MATERIAL_ITEMS);
  const setSelectedMesh = useBottomBarStore((select: any) => select.setSelectedMesh);
  const selectedMesh = useBottomBarStore((select: any) => select.selectedMesh);
  let price: any = useConfiguratorStore((select: any) => select.price);
  let showCuboidCollider = useModelStore((select: any) => select.showCuboidCollider);
  const clickedModel = useModelStore((select: any) => select.clickedModel);
  const setClickedModel = useModelStore((select: any) => select.setClickedModel);
  const setPrice = useConfiguratorStore((select: any) => select.setPrice);
  const setIsDoubleClickedModel = useModelStore((select: any) => select.setIsDoubleClickedModel);
  const selectedMaterial: any = useBottomBarStore((select: any) => select.selectedMaterial);
  const setSelectedMaterial: any = useBottomBarStore((select: any) => select.setSelectedMaterial);
  const width = useConfiguratorStore((select: any) => select.width);
  const height = useConfiguratorStore((select: any) => select.height);
  const depth = useConfiguratorStore((select: any) => select.depth);
  const roomSize: any = useConfiguratorStore((select: any) => select.roomSize);
  const clickedComponent: any = useModelStore((select: any) => select.clickedComponent);
  const setClickedComponent: any = useModelStore((select: any) => select.setClickedComponent);
  const setClickOutline = useModelStore((select: any) => select.setClickOutline);
  const clickOutline = useModelStore((select: any) => select.clickOutline);
  const isClickedApplyAll = useConfiguratorStore((select: any) => select.isClickedApplyAll);
  const setIsClickedApplyAll = useConfiguratorStore((select: any) => select.setIsClickedApplyAll);
  const setIsclickedMaterialCategory = useBottomBarStore((select: any) => select.setIsclickedMaterialCategory);
  const room = useGLTF(URLs.ROOM_MODEL);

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
  const texture = useTexture({ map: selectedMaterial ? selectedMaterial : MATERIAL_ITEMS[0].textures[0].textureSrc });
  // texture.map.matrixAutoUpdate = true;
  // texture.map.needsUpdate = true;
  // texture.map.anisotropy = 16;
  // texture.map.rotation = Math.PI;
  texture.map.wrapS = texture.map.wrapT = RepeatWrapping;
  texture.map.repeat.set(1, 1);
  // try {
  //   texture = useTexture({ map: `/texture/${isclickedMaterialCategory}/${materialKind}/${selectedMaterial}.jpg` });
  // } catch (error) {
  //   console.log(error);
  //   texture = {};
  // } finally {
  //   texture = texture || {};
  // }
  let appliedMatrial: any;
  switch (selectedMaterial) {
    case "Glass (1)":
      appliedMatrial = glassMaterial;
      break;
    case "Glass (2)":
      appliedMatrial = metalMaterial;
      break;
    default:
      // appliedMatrial = new ShaderMaterial({
      //   uniforms: {
      //     texture: { value: texture }, // Your texture
      //     contrast: { value: 2.0 }, // Increase this value for higher contrast
      //   },
      //   vertexShader: `
      //   varying vec2 vUv;
      //   void main() {
      //     vUv = uv;
      //     gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      //   }
      // `,
      //   fragmentShader: `
      //   uniform sampler2D texture;
      //   uniform float contrast;
      //   varying vec2 vUv;
      //   void main() {
      //     vec4 texColor = texture2D(texture, vUv);
      //     texColor.rgb = (texColor.rgb - 0.5) * contrast + 0.5; // Apply contrast adjustment
      //     gl_FragColor = texColor;
      //   }
      // `
      // })

      appliedMatrial = new MeshStandardMaterial({
        ...texture,
        metalness: 0.1,
        roughness: 0.4,
        flatShading: true
      });
      break;
  }
  useEffect(() => {
    console.log("selectedMaterial", selectedMaterial);

    if (isClickedApplyAll === true) {
      const avaModels = clickedModel?.parent?.parent?.parent?.children;
      for (let i = 5; i < avaModels.length; i++) {
        avaModels[i]?.children[0]?.children[1]?.children[0]?.children[0]?.children.map((item: any) => {
          if (item.name === selectedMesh)
            item.material = appliedMatrial;
        });
      }
      setIsClickedApplyAll(false);
    }
  }, [isClickedApplyAll])
  useEffect(() => {
    if (!selectedMaterial) return;
    mesh ? (mesh.material = appliedMatrial) : null;
    setMesh(mesh);
    // setSelectedMaterial("");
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
      const targetObject: any = intersects[0].object;
      if (targetObject.parent.parent.name !== "placedModel") {
        setIsDoubleClickedModel(false);
        setSelectedMesh("null");
        return;
      }
      const name = targetObject.parent.parent.parent.parent.item.id;
      const count = Number(CABINET_ITEMS.find((ele: any) => ele.id == name).childObjInfo[targetObject.name])
      price = { name: name, uuid: targetObject.parent.parent.parent.parent.item.uuid, component: targetObject.name, count: count }
      setPrice(price);
      setIsDoubleClickedModel(true);
      setIsclickedMaterialCategory("Lux");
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
    if (!clickedComponent) return
    if (clickedModel !== null && clickedModel.children) {
      clickedModel?.children[0]?.children[0]?.children.map(
        (item: any, index: any) => {
          item.material = item.material.clone();
          item.material.color = new Color("white");
        }
      );
      const meshTemp = clickedModel.children[0].children[0].children.find(
        (mesh: any) => mesh.name === clickedComponent
      );
      if (meshTemp) {
        meshTemp.material = meshTemp?.material?.clone();
        meshTemp.material.color = new Color("red");
        tempClickedModel = clickedComponent;
        setMesh(meshTemp);
      } else { toast(`There is no ${clickedComponent} in selected model.`) }
    }
    setClickedComponent("")
  }, [clickedComponent]);

  const [touchTimeout, setTouchTimeout] = useState(0);

  const handleLongTouchStart = (e: any) => {
    if (isMobile || isTablet) {
      const timeout: any = setTimeout(() => {
        // Handle long touch action here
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
      {/* <Preload all /> */}
      <Physics timeStep="vary"  >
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
          const cabinet = CABINET_ITEMS.find((ele: any) => ele.id === item.id);
          return (
            <>

              <Movable
                key={item.uuid}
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
                <group name={"placedModel"} key={item.uuid}>
                  {/* <Suspense fallback={<ModelLoader />}> */}
                  <Gltf castShadow receiveShadow
                    src={cabinet.modelUrl}
                    onPointerEnter={handleRaycastPointerHover}
                    onPointerLeave={handleRaycastPointerOut}
                    onPointerDown={handleLongTouchStart}
                    onPointerUp={handleLongTouchEnd}
                    onDoubleClick={handleRaycastPointer}
                  />
                  {

                    (<CuboidCollider
                      key={item.uuid}
                      args={[0.55 * cabinet.width, 1.3, 0.6]}
                      position={[0, 1.3, 0]}
                    />)
                  }
                  {/* </Suspense> */}
                </group>
              </Movable>
            </>
          )
        })}
      </Physics>
    </>
  )
}

