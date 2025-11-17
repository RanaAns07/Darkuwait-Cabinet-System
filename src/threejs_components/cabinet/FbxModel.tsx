import { useFBX } from '@react-three/drei'
import { useMemo, useEffect, useCallback } from 'react'
import { TextureLoader, RepeatWrapping, MeshStandardMaterial, Box3, Vector3, BufferAttribute } from 'three'
import { ThreeEvent, useThree } from '@react-three/fiber'

interface Cabinet {
  modelUrl: string
  width: number
}

interface Item {
  uuid: string
  id?: string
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
  const { invalidate } = useThree() // Force render update
  
  // Function to generate UV coordinates for meshes that don't have them
  const generateUVCoordinates = useCallback((geometry: any) => {
    if (geometry.attributes.uv) {
      return; // Already has UVs
    }
    
    const positions = geometry.attributes.position;
    if (!positions) return;
    
    const vertexCount = positions.count;
    const uvs = new Float32Array(vertexCount * 2);
    
    // Compute bounding box for planar mapping
    geometry.computeBoundingBox();
    const bbox = geometry.boundingBox;
    if (!bbox) return;
    
    const size = new Vector3();
    bbox.getSize(size);
    const min = bbox.min;
    
    // Generate planar UV mapping based on bounding box
    // Use XZ plane projection for cabinet panels/frames
    for (let i = 0; i < vertexCount; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      
      // Planar mapping: project onto XZ plane (top view)
      const u = (x - min.x) / (size.x || 1);
      const v = (z - min.z) / (size.z || 1);
      
      uvs[i * 2] = u;
      uvs[i * 2 + 1] = 1 - v; // Flip V coordinate
    }
    
    geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
    geometry.attributes.uv.needsUpdate = true;
  }, []);

  const clonedFbx = useMemo(() => {
    const cloned = fbx.clone()
    
    // Clone all materials to prevent sharing between instances
    // AND generate UV coordinates for meshes that don't have them
    cloned.traverse((child: any) => {
      if (child.isMesh) {
        if (child.material) {
          child.material = child.material.clone()
        }
        // CRITICAL: Generate UV coordinates if missing (for Cabinet 7 Frame/Shelf meshes)
        if (child.geometry && !child.geometry.attributes.uv) {
          generateUVCoordinates(child.geometry);
        }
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
  }, [fbx, cabinet.width, generateUVCoordinates])

  const applyMaterials = useCallback(() => {
    if (!clonedFbx) return

    const textureLoader = new TextureLoader()
    
    // Ensure all meshes have UV coordinates before applying textures
    clonedFbx.traverse((child: any) => {
      if (child.isMesh && child.geometry && !child.geometry.attributes.uv) {
        generateUVCoordinates(child.geometry);
      }
    });
    
    // ✅ CRITICAL FIX FOR CABINET 7: Mapping table for mesh names to component names
    const getComponentNameForCabinet7 = (rawName: string): string => {
      const normalizedName = rawName.toLowerCase().trim();
      
      // Door-related meshes
      if (normalizedName.includes("door") || 
          normalizedName.includes("leftdoor") || 
          normalizedName.includes("rightdoor") ||
          normalizedName.includes("doordoor")) {
        return "Door";
      }
      
      // Handle-related meshes
      if (normalizedName.includes("handle") || 
          normalizedName.includes("hang")) {
        return "Handle";
      }
      
      // Hinge-related meshes
      if (normalizedName.includes("hinge")) {
        return "Hinge";
      }
      
      // Frame/Shelf/Panel meshes (all use Frame texture)
      if (normalizedName.includes("shelf") || 
          normalizedName.includes("frame") || 
          normalizedName.includes("panel") ||
          normalizedName.includes("leftpanel") ||
          normalizedName.includes("rightpanel") ||
          normalizedName.includes("cube") ||
          normalizedName.includes("plane")) {
        return "Frame";
      }
      
      // Drawer meshes
      if (normalizedName.includes("drawer")) {
        return "Drawer";
      }
      
      // Default fallback to Frame
      return "Frame";
    };
    
    // Apply materials to this specific model
    clonedFbx.traverse((child: any) => {
      if (child.isMesh) {
        // Map mesh names to component names for Cabinet 7/10
        let componentName = child.name;
        if (item.id === "CABIENT7" || item.id === "CABIENT10") {
          componentName = getComponentNameForCabinet7(child.name);
          console.log(`🔍 Cabinet ${item.id} Mesh: "${child.name}" → "${componentName}"`);
        }
        
        const materialUrl = getModelMaterial(item.uuid, componentName)
        
        if (materialUrl) {
          console.log(`✅ Found material for ${componentName}: ${materialUrl.substring(0, 50)}...`);
        } else {
          console.log(`⚠️ No material URL for ${componentName}, using default material`);
        }
        
        // Store old material reference - dispose it INSIDE texture callback to prevent race conditions
        const oldMaterial = child.material;
        
        if (materialUrl) {
          // Load and apply texture
          textureLoader.load(
            materialUrl, 
            (texture) => {
              // Configure texture properties FIRST
              texture.wrapS = texture.wrapT = RepeatWrapping
              texture.repeat.set(1, 1)
              texture.flipY = false // Important for some textures
              // Use SRGBColorSpace for newer Three.js versions, or sRGBEncoding for older
              if ('colorSpace' in texture) {
                (texture as any).colorSpace = 'srgb'; // Newer Three.js (r152+)
              } else if ('encoding' in texture) {
                (texture as any).encoding = 3001; // Older Three.js (sRGBEncoding = 3001)
              }
              texture.needsUpdate = true
              
              // Verify texture loaded
              if (!texture.image) {
                console.error(`❌ Texture image not loaded for ${componentName}`);
                return;
              }
              
              console.log(`📦 Texture loaded for ${componentName}:`, {
                width: texture.image.width,
                height: texture.image.height,
                url: materialUrl.substring(0, 50) + '...'
              });
              
              // NOW dispose old material (right before assigning new one) to prevent race condition
              if (oldMaterial) {
                if (oldMaterial.map) {
                  oldMaterial.map.dispose();
                }
                oldMaterial.dispose();
              }
              
              // Create a NEW material for this mesh with texture (each mesh gets its own instance)
              const newMaterial = new MeshStandardMaterial({
                map: texture,
                color: 0xffffff, // White ensures texture displays properly
                metalness: 0.1,
                roughness: 0.4,
              })
              
              // Assign the new material to THIS specific mesh
              child.material = newMaterial
              
              // Force all updates
              child.material.needsUpdate = true
              if (child.material.map) {
                child.material.map.needsUpdate = true
              }
              
              // Verify the material is actually on the mesh
              if (child.material !== newMaterial) {
                console.error(`❌ Material assignment failed for ${child.name}!`);
              }
              
              // Force mesh to update
              child.visible = true
              child.matrixWorldNeedsUpdate = true
              if (child.geometry) {
                child.geometry.computeBoundingBox()
                child.geometry.computeBoundingSphere()
                
                // CRITICAL FIX: Generate UV coordinates if missing
                if (!child.geometry.attributes.uv) {
                  console.warn(`⚠️ Mesh "${child.name}" has NO UV coordinates! Generating them...`);
                  generateUVCoordinates(child.geometry);
                } else {
                  console.log(`✅ Mesh "${child.name}" has UV coordinates`);
                }
              }
              
              // Force render update
              invalidate()
              
              // Verify material state after assignment
              setTimeout(() => {
                const hasMap = !!child.material?.map;
                const mapUrl = child.material?.map?.image?.src || 'N/A';
                console.log(`✅ Texture applied to ${componentName} (${child.name}):`, {
                  component: componentName,
                  meshName: child.name,
                  textureUrl: materialUrl.substring(0, 50) + '...',
                  hasMap: hasMap,
                  mapUrl: mapUrl.substring(0, 50) + '...',
                  materialColor: child.material?.color?.getHexString(),
                  textureWidth: texture.image?.width,
                  textureHeight: texture.image?.height,
                  materialId: child.material?.uuid
                });
              }, 100);
            },
            (progress) => {
              // Progress callback - can be used for loading indicators
              if (progress.lengthComputable) {
                const percentComplete = (progress.loaded / progress.total) * 100;
                console.log(`📥 Loading texture for ${componentName}: ${percentComplete.toFixed(0)}%`);
              }
            },
            (error) => {
              console.error(`❌ Error loading texture for ${componentName}:`, error)
              console.error(`❌ Failed URL: ${materialUrl}`)
            }
          )
        } else {
          // No material URL - use default material
          child.material = new MeshStandardMaterial({
            color: 0xcccccc,
            metalness: 0.1,
            roughness: 0.4,
          })
          console.log(`⚠️ No material URL for ${componentName}, using default material`);
        }
      }
    })
  }, [clonedFbx, item.uuid, item.id, getModelMaterial, generateUVCoordinates, invalidate])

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
  
  // Listen for material updates when placedModels changes
  useEffect(() => {
    const handleForceModelUpdate = (event: any) => {
      if (event.detail?.uuid === item.uuid) {
        console.log('🔄 Force model update received for', item.uuid);
        // Re-apply materials when forced update is received
        setTimeout(() => {
          applyMaterials();
        }, 100);
      }
    };
    
    window.addEventListener('forceModelUpdate', handleForceModelUpdate);
    return () => {
      window.removeEventListener('forceModelUpdate', handleForceModelUpdate);
    };
  }, [item.uuid, applyMaterials])
  
  // Listen to history restore events to force material updates
  useEffect(() => {
    const handleHistoryRestoreMaterials = (event: any) => {
      console.log('🔄 History restore materials event received, updating materials for', item.uuid)
      const restoredPlacedModels = event.detail?.placedModels || []
      const restoredModel = restoredPlacedModels.find((m: any) => m.uuid === item.uuid)
      
      if (!clonedFbx) return
      
      const textureLoader = new TextureLoader()
      
      // ✅ CRITICAL FIX FOR CABINET 7: Mapping table for mesh names to component names
      const getComponentNameForCabinet7Restore = (rawName: string): string => {
        const normalizedName = rawName.toLowerCase().trim();
        
        if (normalizedName.includes("door") || 
            normalizedName.includes("leftdoor") || 
            normalizedName.includes("rightdoor") ||
            normalizedName.includes("doordoor")) {
          return "Door";
        }
        if (normalizedName.includes("handle") || normalizedName.includes("hang")) {
          return "Handle";
        }
        if (normalizedName.includes("hinge")) {
          return "Hinge";
        }
        if (normalizedName.includes("shelf") || 
            normalizedName.includes("frame") || 
            normalizedName.includes("panel") ||
            normalizedName.includes("leftpanel") ||
            normalizedName.includes("rightpanel") ||
            normalizedName.includes("cube") ||
            normalizedName.includes("plane")) {
          return "Frame";
        }
        if (normalizedName.includes("drawer")) {
          return "Drawer";
        }
        return "Frame";
      };
      
      // Apply materials from the restored snapshot directly
      clonedFbx.traverse((child: any) => {
        if (child.isMesh) {
          // Map mesh names to component names for Cabinet 7/10
          let componentName = child.name;
          if (item.id === "CABIENT7" || item.id === "CABIENT10") {
            componentName = getComponentNameForCabinet7Restore(child.name);
          }
          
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
  }, [clonedFbx, item.uuid, item.id])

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