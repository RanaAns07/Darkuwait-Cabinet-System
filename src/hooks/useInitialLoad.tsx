// hooks/useInitialLoad.ts
import { useEffect, useRef } from 'react';
import { useDraftStore } from '../store/draftStore';
import { useConfiguratorStore } from '../store/configuratorSlice';
import { useModelStore } from '../store/modelSlice';
import { useIndexStore } from '../store/indexSlice';
import { useOrderStore } from '../store/orderStore';
import { getUserData } from '../helpers/jwtHelper';

export const useInitialLoad = (setComputedPrice?: (price: any) => void) => {
  const { loadLatestDraft, isLoaded } = useDraftStore();
  const isInitialLoadComplete = useRef(false);
  
  // All stores to update when loading
  const setWidth = useConfiguratorStore((state: any) => state.setWidth);
  const setHeight = useConfiguratorStore((state: any) => state.setHeight);
  const setDepth = useConfiguratorStore((state: any) => state.setDepth);
  const setRoomSize = useConfiguratorStore((state: any) => state.setRoomSize);
  const setPrice = useConfiguratorStore((state: any) => state.setPrice);
  
  // ✅ FIX: Direkt aus Store holen ohne Bedingung
  //const setComputedPrice = useConfiguratorStore((state: any) => state.setComputedPrice);
  //const setComputedPrice = useConfiguratorStore((state: any) => state.setComputedPrice) || (() => {});
  
  const setDroppedModel = useModelStore((state: any) => state.setDroppedModel);
  const setPlacedModels = useIndexStore((state: any) => state.setPlacedModels);
  const setOrderData = useOrderStore((state: any) => state.setOrderData);

  // ✅ FIX: Funktion zur verzögerten 3D-Material-Aktualisierung
  const triggerMaterialUpdate = (placedModels: any[]) => {
    // Mehrere Versuche mit steigenden Delays
    const delays = [100, 500, 1000, 2000];
    
    delays.forEach(delay => {
      setTimeout(() => {
        placedModels.forEach((model: any) => {
          if (model.materials) {
            window.dispatchEvent(new CustomEvent('forceModelUpdate', {
              detail: {
                uuid: model.uuid,
                materials: model.materials
              }
            }));
          }
        });
      }, delay);
    });
  };

  useEffect(() => {
    const loadInitialDesign = async () => {
      // Skip if already loaded
      if (isLoaded || isInitialLoadComplete.current) return;
      
      isInitialLoadComplete.current = true;

      // Get user ID
      const userData = getUserData();
      const userId = userData?.sub;
      
      if (!userId) {
        console.warn('No user ID found, skipping initial load');
        return;
      }
      
      try {
        const orderData = await loadLatestDraft(userId);
        
        if (orderData) {
          // ✅ FIX: Restore configuration
          if (orderData.designDetails?.sizeDetails) {
            const { width, height, depth } = orderData.designDetails.sizeDetails;
            if (width) setWidth(width / 60); // Convert back from stored format
            if (height) setHeight(height);
            if (depth) setDepth(depth);
          }

          // ✅ FIX: Restore room size
          if (orderData.designDetails?.roomSize) {
            setRoomSize(orderData.designDetails.roomSize);
          }

          // ✅ FIX: Restore models
          if (orderData.fullModelData && Array.isArray(orderData.fullModelData)) {
            setDroppedModel(orderData.fullModelData);
            
            // ✅ DAS HINZUFÜGEN: GLOBAL_OBJECT_POSITIONS beim Laden setzen
            orderData.fullModelData.forEach((model: any) => {
              if (model.uuid && model.position) {
                window.dispatchEvent(new CustomEvent('setGlobalPosition', {
                  detail: {
                    uuid: model.uuid,
                    position: { x: model.position[0], y: model.position[1], z: model.position[2] }
                  }
                }));
              }
            });
          }
 
          // ✅ FIX: Restore placed models MIT Materialien
          if (orderData.placedModels && Array.isArray(orderData.placedModels)) {
            setPlacedModels(orderData.placedModels);
            
            // Trigger 3D material updates nach kurzer Verzögerung
            triggerMaterialUpdate(orderData.placedModels);
          }
          
          // ✅ FIX: Restore computed price
          console.log("🔍 FULL orderData:", orderData);
          console.log("🔍 orderData.computedPrice:", orderData.computedPrice);
          console.log("🔍 setComputedPrice function exists:", !!setComputedPrice);

          if (setComputedPrice) {
            setComputedPrice(orderData.computedPrice);
            console.log("✅ setComputedPrice called with:", orderData.computedPrice); 
          } else {
            console.log("❌ setComputedPrice function not provided!");
          }

          // Set complete order data
          setOrderData(orderData);

          // Prüfen ob UUIDs übereinstimmen:
          orderData.fullModelData?.forEach((dropped: any) => {
            const placed = orderData.placedModels?.find((p: any) => p.uuid === dropped.uuid);
          });
          

        } else {
          console.log('ℹ️ No previous design found - starting fresh');
        }
      } catch (error) {
        console.error('❌ Failed to load initial design:', error);
      }
    };

    loadInitialDesign();
  }, [isLoaded]); // NUR isLoaded als Dependency!

  

  return {
    isLoading: !isLoaded
  };
};