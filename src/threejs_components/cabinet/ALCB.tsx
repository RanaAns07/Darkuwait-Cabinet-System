import React, { useRef } from "react";
import { useGLTF, useTexture } from "@react-three/drei";
import { ColorRepresentation, MirroredRepeatWrapping } from "three";
import { RepeatWrapping } from "three";
import { WrapAroundEnding } from "three";
import { MeshStandardMaterial } from "three";
import { useProductStore } from "../../store";
// import { Cabinet1 } from './cabinets/Cabinet1'
function WoodMaterial() {
  const woodTexture = useTexture({
    normalMap: "./Wood/Wood005_2K_NormalGL.jpg",
    roughnessMap: "./Wood/Wood005_2K_Roughness.png",
    map: "./Wood/Wood005_2K_Color.jpg",
  });
  return <meshStandardMaterial {...woodTexture} />;
}

function LeatherMaterial() {
  const leatherTexture = useTexture({
    normalMap: "./FabricLeather/FabricLeatherBuffaloRustic001_NRM_1K.jpg",
    roughnessMap:
      "./FabricLeather/FabricLeatherBuffaloRustic001_roughness_1K.jpg",
    map: "./FabricLeather/FabricLeatherBuffaloRustic001_COL_VAR1_1K_mono_my.jpg",
  });
  return (
    <meshStandardMaterial
      {...leatherTexture}
      // color={color}
      metalness={0}
      roughness={0.7}
    />
  );
}

function FabricMaterial() {
  const fabricTexture = useTexture({
    normalMap: "./FabricPlain/FabricPlainGreyFlat015_NRM_1K.png",
    map: "./FabricPlain/FabricPlainGreyFlat015_COL_1K.jpg",
  });

  return (
    <meshStandardMaterial
      {...fabricTexture}
      // color={color}
      metalness={0}
      roughness={0.9}
    />
  );
}

function MetalMaterial() {
  return <meshStandardMaterial color={"white"} roughness={0.3} metalness={1} />;
}

export function Model(props: any) {
  // values taken from Zustand global store
  const color = useProductStore((state) => state.color);
  const doorMaterial = useProductStore((select) => select.doorMaterial);
  const frameMaterial = useProductStore((select) => select.frameMaterial);
  const handleMaterial = useProductStore((select) => select.handleMaterial);
  const droppedModel = useProductStore((select) => select.droppedModel);
  const width = useProductStore((select) => select.width);
  const height = useProductStore((select) => select.height);
  const depth = useProductStore((select) => select.depth);
  let nodes: any = null, materials: any = null
  if (droppedModel) {
    const gltf: any = useGLTF(`/models/cabinets/${droppedModel}.glb`);
    ({ nodes, materials } = gltf);
  }
  console.log(frameMaterial, doorMaterial, handleMaterial)
  return (
    <group
      {...props}
      dispose={null}
      position={[0, 0.015, 0]}
      rotation={[0, Math.PI / 2, 0]}
    >
      {/* Wall */}
      <mesh position={[0.5, 0, 0.5]} castShadow>
        <boxGeometry args={[8, 8, 0.1]} />
        <MetalMaterial />
      </mesh>
      <mesh position={[4.7, 0, -3.5]} rotation={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[8, 8, 0.1]} />
        <MetalMaterial />
      </mesh>
      <mesh position={[-3.2, 0, -3.5]} rotation={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[8, 8, 0.1]} />
        <MetalMaterial />
      </mesh>

      {/* Box model */}
      {/* <Cabinet1 matrix = {[2,5,3]}/> */}

      {
        droppedModel ? (
          // <primitive
          //   object={gltf.scene}
          //   scale={[width / 50, height / 50, depth / 50]}
          // />

          Object.keys(nodes).map((key) => {
            const node = nodes[key];
            // Ensure it's a mesh
            if (node.isMesh) {console.log(key)
              return (
                <mesh key={key} geometry={node.geometry} rotation={node.rotation} scale={[node.scale.x * width / 100, node.scale.y * depth / 60, node.scale.z * height / 240]} >
                  {/* Dynamically modify material */}
                  {key === "Door" ?
                    (
                      doorMaterial === 'Wood' ? <WoodMaterial /> : doorMaterial === 'Metal' ? <MetalMaterial /> : doorMaterial === 'Leather' ? <LeatherMaterial /> : <FabricMaterial />
                    )
                    : key === "Frame" ? (
                      frameMaterial === 'Wood' ? <WoodMaterial /> : frameMaterial === 'Metal' ? <MetalMaterial /> : frameMaterial === 'Leather' ? <LeatherMaterial /> : <FabricMaterial />
                    ) : (
                      handleMaterial === 'Wood' ? <WoodMaterial /> : handleMaterial === 'Metal' ? <MetalMaterial /> : handleMaterial === 'Leather' ? <LeatherMaterial /> : <FabricMaterial />
                    )}
                </mesh>
              );
            }

            return null;
          })
        ) : null
      }
    </group>
  );
}
