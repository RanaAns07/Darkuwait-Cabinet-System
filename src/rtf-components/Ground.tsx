import { MeshReflectorMaterial, Reflector } from "@react-three/drei";
import { useTexture } from "@react-three/drei";
import { RepeatWrapping } from "three";

export function Ground() {
  //const textures = useTexture({ normalMap: './SurfaceImperfections_Normal.jpeg', roughnessMap: './SurfaceImperfections_Roughness.jpeg' })

  //textures.normalMap.repeat.set(3, 3);
  //textures.normalMap.wrapS = RepeatWrapping
  //textures.normalMap.wrapT = RepeatWrapping

  return (
    <mesh rotation-x={-Math.PI * 0.5} castShadow receiveShadow>
      <planeGeometry args={[30, 30]} />
      <MeshReflectorMaterial
        envMapIntensity={0}
        //normalMap={textures.normalMap}
        //normalScale={[2, 2]}
        //roughnessMap={textures.roughnessMap}
        dithering={true}
        color={[0.015, 0.015, 0.015]}
        roughness={0.7}
        blur={[100, 40]} // Blur ground reflections (width, heigt), 0 skips blur
        mixBlur={3} // How much blur mixes with surface roughness (default = 1)
        mixStrength={60} // Strength of the reflections
        mixContrast={0.9} // Contrast of the reflections
        resolution={1024} // Off-buffer resolution, lower=faster, higher=better quality, slower
        mirror={0} // Mirror environment, 0 = texture colors, 1 = pick up env colors
        depthScale={0.01} // Scale the depth factor (0 = no depth, default = 0)
        minDepthThreshold={0.9} // Lower edge for the depthTexture interpolation (default = 0)
        maxDepthThreshold={1} // Upper edge for the depthTexture interpolation (default = 0)
        depthToBlurRatioBias={0.25} // Adds a bias factor to the depthTexture before calculating the blur amount [blurFactor = blurTexture * (depthTexture + bias)]. It accepts values between 0 and 1, default is 0.25. An amount > 0 of bias makes sure that the blurTexture is not too sharp because of the multiplication with the depthTexture
        //debug={0}
        reflectorOffset={0.2} // Offsets the virtual camera that projects the reflection. Useful when the reflective surface is some distance from the object's origin (default = 0)
      />
    </mesh>  )
}