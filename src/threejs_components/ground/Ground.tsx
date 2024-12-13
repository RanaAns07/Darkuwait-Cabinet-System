import { MeshReflectorMaterial, Reflector } from "@react-three/drei";
import { useTexture } from "@react-three/drei";
import { useLoader } from "@react-three/fiber";
import { MeshStandardMaterial, RepeatWrapping } from "three";
import * as THREE from 'three'
import { useProductStore } from "../../store";
export function Ground() {
  const texture = useLoader(THREE.TextureLoader, './texture/Floor/E040.jpg')
  texture.wrapS = THREE.RepeatWrapping; // Repeat horizontally
  texture.wrapT = THREE.RepeatWrapping; // Repeat vertically
  texture.repeat.set(14, 14); // Adjust the repetition scale
  const roomSize: any = useProductStore((select) => select.roomSize);
  // const fabricTexture = useTexture({
  //   // normalMap: "./texture/Wood/Wood005_2K_NormalGL.jpg",
  //   // roughnessMap: "./texture/Wood/Wood005_2K_Roughness.png",
  //   map: "./texture/Floor/E040.jpg",
  // });

  // return <meshStandardMaterial
  //   {...fabricTexture}
  //   metalness={0.6}
  // // roughness={0.7}
  // />
  return (
    <mesh rotation-x={-Math.PI * 0.5} castShadow receiveShadow position={[0, 0.01, -4]} scale={[roomSize.width / 600, roomSize.length / 600, 1]}>
      {/* Geometry */}
      <planeGeometry args={[8.4, 10]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}

// export function Ground() {
//   return (
//     <mesh rotation-x={-Math.PI * 0.5} castShadow receiveShadow position={[0, 0.01, 0]}>
//       <planeGeometry args={[15, 15]} />
//       <LeatherMaterial />
//     </mesh>)
// }