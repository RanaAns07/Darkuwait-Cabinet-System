import { create } from "zustand";
// export type DoorMaterial = "Fabric" | "Leather" | "LeatherMaterial" | "FabricMaterial";
export type FrameMaterial = "Atlas" | "Eagger" | "Cleaf" | "Glass";
export type Price = {
  categories: [
    {
      category: "Atlas",
      components: {
        doors: number,
        frame: number,
        shelves: number,
        drawers: number
      }
    },
    {
      category: "Eagger",
      components: {
        doors: number,
        frame: number,
        shelves: number,
        drawers: number
      }
    },
    {
      category: "Cleaf",
      components: {
        doors: number,
        frame: number,
        shelves: number,
        drawers: number
      }
    },
    {
      category: "Glass",
      components: {
        doors: number,
        frame: number,
        shelves: number,
        drawers: number
      }
    },
  ]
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
    categories: [
      {
        category: "Atlas",
        components: {
          doors: 0,
          frame: 0,
          shelves: 0,
          drawers: 0
        }
      },
      {
        category: "Eagger",
        components: {
          doors: 0,
          frame: 0,
          shelves: 0,
          drawers: 0
        }
      },
      {
        category: "Cleaf",
        components: {
          doors: 0,
          frame: 0,
          shelves: 0,
          drawers: 0
        }
      },
      {
        category: "Glass",
        components: {
          doors: 0,
          frame: 0,
          shelves: 0,
          drawers: 0
        }
      },
    ]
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
