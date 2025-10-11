// hooks/useAutoSave.ts
import { useEffect, useRef, useCallback } from 'react';
import { useDraftStore } from '../store/draftStore';
import { useConfiguratorStore } from '../store/configuratorSlice';
import { useModelStore } from '../store/modelSlice';
import { useIndexStore } from '../store/indexSlice';
import { getUserData } from '../helpers/jwtHelper';

// Debounce delay in milliseconds
const SAVE_DELAY = 500;

export const useAutoSave = (computedPrice: any) => {
  const saveTimeoutRef = useRef<NodeJS.Timeout>();

  // Draft Store
  const { saveDraft, isAutoSaving } = useDraftStore();

  // Configuration Store
  const width = useConfiguratorStore((state: any) => state.width);
  const height = useConfiguratorStore((state: any) => state.height);
  const depth = useConfiguratorStore((state: any) => state.depth);
  const roomSize = useConfiguratorStore((state: any) => state.roomSize);

  // Model Store
  const droppedModel = useModelStore((state: any) => state.droppedModel);
  const seletedModel = useModelStore((state: any) => state.seletedModel);

  // Index Store
  const placedModels = useIndexStore((state: any) => state.placedModels);

  // Get current user ID
  const getUserId = useCallback(() => {
    const userData = getUserData();
    return userData?.sub || null;
  }, []);

  // useAutoSave.ts - createOrderData Funktion anpassen
  const createOrderData = useCallback(() => {
    const userData = getUserData();
    const userId = userData?.sub;

    // ✅ Aktuelle Positionen aus GLOBAL_OBJECT_POSITIONS holen
    const modelsWithCurrentPositions = droppedModel?.map((model: any) => {
      const globalPos = (window as any).GLOBAL_OBJECT_POSITIONS?.[model.uuid];


      if (globalPos) {
        return {
          ...model,
          position: [globalPos.x, globalPos.y, globalPos.z]
        };
      }

      return model;
    }) || [];

    return {
      orderInfo: {
        orderId: "draft",
        orderDate: new Date().toLocaleDateString('de-DE'),
        orderTime: new Date().toLocaleTimeString('de-DE'),
        orderStatus: "Draft"
      },
      customerInfo: {
        fullName: (userData as any)?.fullName || (userData as any)?.name || "Draft User",
        phoneNumber: "N/A",
        email: (userData as any)?.email || (userData as any)?.mail || "N/A",
      },
      designDetails: {
        designId: "draft",
        cabinetCount: modelsWithCurrentPositions.length,
        materials: {
          category: "N/A",
          selectedComponent: "N/A",
        },
        sizeDetails: {
          width: width * 60 || 0,
          height: height || 0,
          depth: depth || 0
        },
        roomSize: roomSize || { width: 0, height: 0, length: 0 }
      },
      fullModelData: modelsWithCurrentPositions?.map((model: any) => ({
        ...model,
        // URLs entfernen, nur IDs/Namen behalten
        materials: model.materials ? Object.fromEntries(
          Object.entries(model.materials).map(([key, material]: [string, any]) => [
            key,
            {
              name: material.name,
              category: material.category,
              // URL NICHT speichern!
            }
          ])
        ) : undefined
      })) || [],
      placedModels: placedModels?.map((model: any) => ({
        ...model,
        materials: model.materials ? Object.fromEntries(
          Object.entries(model.materials).map(([key, material]: [string, any]) => [
            key,
            {
              name: material.name,
              category: material.category,
              // URL NICHT speichern!
            }
          ])
        ) : undefined
      })) || [],
      computedPrice: computedPrice,
      lastModified: new Date().toISOString()
    };
  }, [width, height, depth, roomSize, computedPrice, droppedModel, placedModels]);

  // Debounced save function
  const debouncedSave = useCallback(() => {
    const userId = getUserId();
    if (!userId) {
      console.warn('No user ID found, skipping auto-save');
      return;
    }

    // ✅ NUR SPEICHERN WENN PREIS BERECHNET WURDE
    const hasModels = droppedModel?.length > 0;
    const hasValidPrice = computedPrice?.Total && computedPrice.Total > 0;

    if (hasModels && !hasValidPrice) {
      return;
    }

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout
    saveTimeoutRef.current = setTimeout(async () => {
      const orderData = createOrderData();
      /*console.log('🔄 Auto-saving design...', {
        userId,
        cabinetCount: droppedModel?.length || 0,
        totalPrice: computedPrice?.Total || 0,
        placedModelsWithMaterials: placedModels?.filter((m: any) => m.materials).length || 0
      });*/
      await saveDraft(userId, orderData);
    }, SAVE_DELAY);
  }, [getUserId, createOrderData, saveDraft, droppedModel?.length, computedPrice?.Total, placedModels]);



  // Watch for changes and trigger auto-save
  useEffect(() => {
    // Only auto-save if we have meaningful data
    const hasData = droppedModel?.length > 0 ||
      width !== 1 ||
      height !== 240 ||
      depth !== 55;

    if (hasData && !isAutoSaving) {
      debouncedSave();
    }

    // Cleanup timeout on unmount
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [
    // Configuration changes
    width, height, depth, roomSize,
    // Model changes  
    droppedModel, placedModels,
    // Price changes
    computedPrice,
    // Dependencies
    debouncedSave, isAutoSaving
  ]);

  useEffect(() => {
    // In useAutoSave.tsx im handleForceAutoSave:
    const handleForceAutoSave = () => {
      console.log("🚀 FORCED AUTO-SAVE triggered");
      console.log("Current droppedModel in force save:", droppedModel);

      const orderData = createOrderData();
      console.log("Order data to save:", orderData.fullModelData);

      const userId = getUserId();
      if (userId) {
        saveDraft(userId, orderData);
      }
    };

    window.addEventListener('forceAutoSave', handleForceAutoSave);
    return () => window.removeEventListener('forceAutoSave', handleForceAutoSave);
  }, [createOrderData, getUserId, saveDraft]);

  // Manual save function
  const manualSave = useCallback(async () => {
    const userId = getUserId();
    if (!userId) return false;

    const orderData = createOrderData();
    const designId = await saveDraft(userId, orderData);
    return !!designId;
  }, [getUserId, createOrderData, saveDraft]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    isAutoSaving,
    manualSave,
    hasUnsavedChanges: !!saveTimeoutRef.current
  };
};