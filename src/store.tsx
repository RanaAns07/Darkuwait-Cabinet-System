import { create } from "zustand";
// export type DoorMaterial = "Fabric" | "Leather" | "LeatherMaterial" | "FabricMaterial";
export type FrameMaterial = "Atlas" | "Eagger" | "Cleaf" | "Glass";
export type Price = {
  Frame: number,
  Door: number,
  Handle: number,
  Drawer: number,
  Shelf: number,
  Hang: number,
}
interface ConfiguratorState {
  width: number;
  height: number;
  depth: number;
  color: string;
  selectedMaterial: string;
  draggedModel: string;
  droppedModel: string[];
  price: Price;
  isOrbitState: boolean;
  selectedMesh: string;
  modelComponents: string[],
  setWidth: (width: number) => void;
  setHeight: (height: number) => void;
  setDepth: (depth: number) => void;
  setColor: (color: string) => void;
  setSelectedMaterial: (selectedMaterial: string) => void;
  setDraggedModel: (model: string) => void;
  setDroppedModel: (model: string[]) => void;
  setPrice: (price: Price) => void;
  setIsOrbitState: (isOrbitState: boolean) => void;
  setSeletedMesh: (selectedMesh: string) => void;
  setModelComponents: (modelComponents: string[]) => void;
}
export const useProductStore = create<ConfiguratorState>((set) => ({
  width: 100,
  height: 240,
  depth: 60,
  color: "#fa0505",
  selectedMaterial: "",
  draggedModel: "",
  droppedModel: [],
  price: {
    Frame: 0,
    Door: 0,
    Handle: 0,
    Drawer: 0,
    Shelf: 0,
    Hang: 0
  },
  isOrbitState: false,
  selectedMesh: "null",
  modelComponents: [],
  setWidth: (width: number) => set({ width }),
  setHeight: (height: number) => set({ height }),
  setDepth: (depth: number) => set({ depth }),
  setColor: (color: string) => set({ color }),
  setSelectedMaterial: (selectedMaterial: string) => set({ selectedMaterial }),
  setDraggedModel: (model: string) => set({ draggedModel: model }),
  setDroppedModel: (droppedModel: string[]) => set({ droppedModel }),
  setPrice: (price: Price) => set({ price }),
  setIsOrbitState: (isOrbitState: boolean) => set({ isOrbitState }),
  setSeletedMesh: (selectedMesh: string) => set({ selectedMesh }),
  setModelComponents: (modelComponents: string[]) => set({ modelComponents }),
}));
