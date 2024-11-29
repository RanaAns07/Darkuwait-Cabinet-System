import { create } from "zustand";

export type MainMaterial = "Fabric" | "Leather";
export type FrameMaterial = "Wood" | "Metal";

interface ConfiguratorState {
  width: number;
  height: number;
  depth: number;
  color: string;
  mainMaterial: MainMaterial;
  frameMaterial: FrameMaterial;
  draggedModel: string;
  droppedModel: string;
  price: number;
  setWidth: (width: number) => void;
  setHeight: (height: number) => void;
  setDepth: (depth: number) => void;
  setColor: (color: string) => void;
  setMainMaterial: (material: MainMaterial) => void;
  setFrameMaterial: (material: FrameMaterial) => void;
  setDraggedModel: (model: string) => void;
  setDroppedModel: (model: string) => void;
  setPrice: (price: number) => void;
}

export const useProductStore = create<ConfiguratorState>((set) => ({
  width: 50,
  height: 50,
  depth: 50,
  color: "#fa0505",
  mainMaterial: "Fabric",
  frameMaterial: "Wood",
  draggedModel: "",
  droppedModel: "",
  price: 0,
  setWidth: (width: number) => set({ width }),
  setHeight: (height: number) => set({ height }),
  setDepth: (depth: number) => set({ depth }),
  setColor: (color: string) => set({ color }),
  setMainMaterial: (mainMaterial: MainMaterial) => set({ mainMaterial }),
  setFrameMaterial: (frameMaterial: FrameMaterial) => set({ frameMaterial }),
  setDraggedModel: (model: string) => set({ draggedModel: model }),
  setDroppedModel: (model: string) => set({ droppedModel: model }),
  setPrice: (price: number) => set({ price }),
}));
