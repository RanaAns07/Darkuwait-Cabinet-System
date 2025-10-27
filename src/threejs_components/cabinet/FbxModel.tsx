import { useFBX } from '@react-three/drei'
import { useMemo, useEffect } from 'react'
import { TextureLoader, RepeatWrapping, MeshStandardMaterial, Box3, Vector3 } from 'three'
import { ThreeEvent } from '@react-three/fiber'

interface Cabinet {
  modelUrl: string
  width: number
}

interface Item {
  uuid: string
}

interface FBXModelProps {
  cabinet: Cabinet
  item: Item
  onPointerEnter?: (event: ThreeEvent<PointerEvent>) => void
  onPointerLeave?: (event: ThreeEvent<PointerEvent>) => void
  onPointerDown?: (event: ThreeEvent<PointerEvent>) => void
  onPointerUp?: (event: ThreeEvent<PointerEvent>) => void
  onDoubleClick?: (event: ThreeEvent<MouseEvent>) => void
  getModelMaterial: (uuid: string, componentName: string) => string | null | undefined
}

const FBXModel: React.FC<FBXModelProps> = ({ 
  cabinet, 
  item, 
  onPointerEnter, 
  onPointerLeave, 
  onPointerDown, 
  onPointerUp, 
  onDoubleClick, 
  getModelMaterial 
}) => {
  const fbx = useFBX(cabinet.modelUrl)
  
  const clonedFbx = useMemo(() => {
    const cloned = fbx.clone()
    
    // Clone all materials to prevent sharing between instances
    cloned.traverse((child: any) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone()
      }
    })
    
    // Reset any existing scale first
    cloned.scale.set(1, 1, 1)
    cloned.updateMatrixWorld(true)
    
    // Calculate the bounding box to get the actual model size
    const box = new Box3().setFromObject(cloned)
    const size = new Vector3()
    box.getSize(size)
    
    console.log('Original model size:', size.x, size.y, size.z)
    console.log('Target cabinet width:', cabinet.width)
    
    // Scale the model to match the cabinet width
    if (size.x > 0) {
      const scale = cabinet.width / size.x
      console.log('Calculated scale:', scale)
      cloned.scale.set(0.01, 0.01, 0.01)
    }
    
    cloned.rotation.y = -Math.PI
    
    return cloned
  }, [fbx, cabinet.width])

  useEffect(() => {
    if (!clonedFbx) return

    const textureLoader = new TextureLoader()
    
    // Apply materials to this specific model
    clonedFbx.traverse((child: any) => {
      if (child.isMesh) {
        const componentName = child.name
        const materialUrl = getModelMaterial(item.uuid, componentName)
        
        if (materialUrl) {
          // Load and apply texture
          textureLoader.load(
            materialUrl, 
            (texture) => {
              texture.wrapS = texture.wrapT = RepeatWrapping
              texture.repeat.set(1, 1)
              
              // Create a NEW material for this mesh
              child.material = new MeshStandardMaterial({
                map: texture,
                metalness: 0.1,
                roughness: 0.4,
              })
              
              // Force material update
              child.material.needsUpdate = true
            },
            undefined,
            (error) => {
              console.error('Error loading texture for', componentName, ':', error)
            }
          )
        }
      }
    })
    
    // Cleanup function to dispose textures and materials
    return () => {
      clonedFbx.traverse((child: any) => {
        if (child.isMesh && child.material) {
          // Dispose texture
          if (child.material.map) {
            child.material.map.dispose()
          }
          // Dispose material
          child.material.dispose()
        }
      })
    }
  }, [clonedFbx, item.uuid, getModelMaterial])

  return (
    <primitive
      object={clonedFbx}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onDoubleClick={onDoubleClick}
    />
  )
}

export default FBXModel