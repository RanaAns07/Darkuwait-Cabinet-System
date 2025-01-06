import { useLoader } from "@react-three/fiber";
import * as THREE from 'three'
import { useConfiguratorStore } from "../../store/configuratorSlice";
export function Ground() {
  const texture = useLoader(THREE.TextureLoader, './texture/Floor/E040.jpg')
  texture.wrapS = THREE.RepeatWrapping; // Repeat horizontally
  texture.wrapT = THREE.RepeatWrapping; // Repeat vertically
  texture.repeat.set(14, 14); // Adjust the repetition scale
  const roomSize: any = useConfiguratorStore((select) => select.roomSize);

  return (
    <mesh rotation-x={-Math.PI * 0.5} castShadow receiveShadow position={[0, 0.01, -4]} >
      <planeGeometry args={[8.4, 10]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}