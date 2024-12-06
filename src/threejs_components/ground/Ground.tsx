import { MeshReflectorMaterial, Reflector } from "@react-three/drei";
import { useTexture } from "@react-three/drei";
import { RepeatWrapping } from "three";

export function Ground() {
  return (
    <mesh rotation-x={-Math.PI * 0.5} castShadow receiveShadow>
      <planeGeometry args={[30, 30]} />
      <MeshReflectorMaterial
        envMapIntensity={0}
        dithering={true}
        color={[0.015, 0.015, 0.015]}
        roughness={0.7}
        blur={[100, 40]}
        mixBlur={3}
        mixStrength={60}
        mixContrast={0.9}
        resolution={1024}
        mirror={0}
        depthScale={0.01}
        minDepthThreshold={0.9}
        maxDepthThreshold={1}
        depthToBlurRatioBias={0.25}
        reflectorOffset={0.2}
      />
    </mesh>)
}