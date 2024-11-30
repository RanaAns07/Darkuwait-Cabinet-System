import { create } from "zustand";

// export type DoorMaterial = "Fabric" | "Leather" | "LeatherMaterial" | "FabricMaterial";
export type FrameMaterial = "Wood" | "Metal" | "Fabric" | "Leather";

interface ConfiguratorState {
  width: number;
  height: number;
  depth: number;
  color: string;
  doorMaterial: FrameMaterial;
  frameMaterial: FrameMaterial;
  handleMaterial: FrameMaterial;
  draggedModel: string;
  droppedModel: string;
  price: number;
  setWidth: (width: number) => void;
  setHeight: (height: number) => void;
  setDepth: (depth: number) => void;
  setColor: (color: string) => void;
  setDoorMaterial: (material: FrameMaterial) => void;
  setFrameMaterial: (material: FrameMaterial) => void;
  setHandleMaterial: (material: FrameMaterial) => void;
  setDraggedModel: (model: string) => void;
  setDroppedModel: (model: string) => void;
  setPrice: (price: number) => void;
}

export const useProductStore = create<ConfiguratorState>((set) => ({
  width: 100,
  height: 240,
  depth: 60,
  color: "#fa0505",
  doorMaterial: "Metal",
  frameMaterial: "Metal",
  handleMaterial: "Metal",
  draggedModel: "",
  droppedModel: "",
  price: 0,
  setWidth: (width: number) => set({ width }),
  setHeight: (height: number) => set({ height }),
  setDepth: (depth: number) => set({ depth }),
  setColor: (color: string) => set({ color }),
  setDoorMaterial: (doorMaterial: FrameMaterial) => set({ doorMaterial }),
  setFrameMaterial: (frameMaterial: FrameMaterial) => set({ frameMaterial }),
  setHandleMaterial: (handleMaterial: FrameMaterial) => set({ handleMaterial }),
  setDraggedModel: (model: string) => set({ draggedModel: model }),
  setDroppedModel: (model: string) => set({ droppedModel: model }),
  setPrice: (price: number) => set({ price }),
}));
