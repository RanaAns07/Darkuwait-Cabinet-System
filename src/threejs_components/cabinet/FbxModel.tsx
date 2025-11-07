import { useFBX } from '@react-three/drei'
import { useMemo, useEffect, useCallback } from 'react'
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

  const applyMaterials = useCallback(() => {
    if (!clonedFbx) return

    const textureLoader = new TextureLoader()
    
    // Apply materials to this specific model
    clonedFbx.traverse((child: any) => {
      if (child.isMesh) {
        const componentName = child.name
        const materialUrl = getModelMaterial(item.uuid, componentName)
        
        // Dispose existing material first
        if (child.material) {
          if (child.material.map) {
            child.material.map.dispose()
          }
          child.material.dispose()
        }
        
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
        } else {
          // No material URL - use default material
          child.material = new MeshStandardMaterial({
            color: 0xcccccc,
            metalness: 0.1,
            roughness: 0.4,
          })
        }
      }
    })
  }, [clonedFbx, item.uuid, getModelMaterial])

  useEffect(() => {
    applyMaterials()
    
    // Cleanup function to dispose textures and materials
    return () => {
      if (clonedFbx) {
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
    }
  }, [applyMaterials, clonedFbx])
  
  // Listen to history restore events to force material updates
  useEffect(() => {
    const handleHistoryRestoreMaterials = (event: any) => {
      console.log('🔄 History restore materials event received, updating materials for', item.uuid)
      const restoredPlacedModels = event.detail?.placedModels || []
      const restoredModel = restoredPlacedModels.find((m: any) => m.uuid === item.uuid)
      
      if (!clonedFbx) return
      
      const textureLoader = new TextureLoader()
      
      // Apply materials from the restored snapshot directly
      clonedFbx.traverse((child: any) => {
        if (child.isMesh) {
          const componentName = child.name
          const materialUrl = restoredModel?.materials?.[componentName]?.url || null
          
          // Dispose existing material first
          if (child.material) {
            if (child.material.map) {
              child.material.map.dispose()
            }
            child.material.dispose()
          }
          
          if (materialUrl) {
            console.log(`🔄 Restoring material for ${componentName}: ${materialUrl}`)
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
          } else {
            // No material URL - use default material
            console.log(`🔄 No material found for ${componentName}, using default`)
            child.material = new MeshStandardMaterial({
              color: 0xcccccc,
              metalness: 0.1,
              roughness: 0.4,
            })
          }
        }
      })
    }
    
    window.addEventListener('historyRestoreMaterials', handleHistoryRestoreMaterials)
    return () => window.removeEventListener('historyRestoreMaterials', handleHistoryRestoreMaterials)
  }, [clonedFbx, item.uuid])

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