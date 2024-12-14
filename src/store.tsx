import { BlendingEquation } from "three";
import { create } from "zustand";
// export type DoorMaterial = "Fabric" | "Leather" | "LeatherMaterial" | "FabricMaterial";
export type FrameMaterial = "Atlas" | "Eagger" | "Cleaf" | "Glass";
export type Price = {
  categories: [
    {
      category: "A";
      components: {
        doors: number;
        frame: number;
        shelves: number;
        drawers: number;
      };
    },
    {
      category: "B";
      components: {
        doors: number;
        frame: number;
        shelves: number;
        drawers: number;
      };
    },
    {
      category: "C";
      components: {
        doors: number;
        frame: number;
        shelves: number;
        drawers: number;
      };
    }
    // {
    //   category: "D";
    //   components: {
    //     doors: number;
    //     frame: number;
    //     shelves: number;
    //     drawers: number;
    //   };
    // }
  ];
};
interface ConfiguratorState {
  width: number;
  height: number;
  depth: number;
  color: string;
  selectedMaterial: string;
  draggedModel: string;
  droppedModel: object[];
  price: Price;
  isOrbitState: boolean;
  selectedMesh: string;
  modelComponents: string[];
  isclickedMaterialCategory: string;
  isSelectedMaterial: boolean;
  roomSize: object;
  gaps: object[];
  isClickRoom: boolean;
  clickedComponent: string;
  clickedModel: any;
  clickOutline: boolean[];
  setWidth: (width: number) => void;
  setHeight: (height: number) => void;
  setDepth: (depth: number) => void;
  setColor: (color: string) => void;
  setSelectedMaterial: (selectedMaterial: string) => void;
  setDraggedModel: (model: string) => void;
  setDroppedModel: (model: object[]) => void;
  setPrice: (price: Price) => void;
  setIsOrbitState: (isOrbitState: boolean) => void;
  setSelectedMesh: (selectedMesh: string) => void;
  setModelComponents: (modelComponents: string[]) => void;
  setIsclickedMaterialCategory: (modelComponents: string) => void;
  setIsSelectedMaterial: (isSelectedMaterial: boolean) => void;
  setClickedComponent: (clickedComponent: string) => void;
  setRoomSize: (roomSize: object) => void;
  setGaps: (gaps: object[]) => void;
  setIsClickRoom: (gaps: boolean) => void;
  setClickedModel: (clickedModel: any) => void;
  setClickOutline: (clickOutline: boolean[]) => void;
}
export const useProductStore = create<ConfiguratorState>((set) => ({
  width: 1,
  height: 240,
  depth: 60,
  color: "#fa0505",
  selectedMaterial: "Atlas (3)",
  draggedModel: "",
  droppedModel: [],
  price: {
    categories: [
      {
        category: "A",
        components: {
          doors: 0,
          frame: 0,
          shelves: 0,
          drawers: 0,
        },
      },
      {
        category: "B",
        components: {
          doors: 0,
          frame: 0,
          shelves: 0,
          drawers: 0,
        },
      },
      {
        category: "C",
        components: {
          doors: 0,
          frame: 0,
          shelves: 0,
          drawers: 0,
        },
      },
      // {
      //   category: "D",
      //   components: {
      //     doors: 0,
      //     frame: 0,
      //     shelves: 0,
      //     drawers: 0,
      //   },
      // },
    ],
  },
  isOrbitState: false,
  selectedMesh: "null",
  isclickedMaterialCategory: "",
  modelComponents: [],
  isSelectedMaterial: false,
  roomSize: {
    width: 600,
    height: 285,
    length: 600
  },
  gaps: [{ xmin: -3.8, xmax: 3.8 }],
  isClickRoom: false,
  clickedComponent: "",
  clickedModel: null,
  clickOutline: [],
  setWidth: (width: number) => set({ width }),
  setHeight: (height: number) => set({ height }),
  setDepth: (depth: number) => set({ depth }),
  setColor: (color: string) => set({ color }),
  setSelectedMaterial: (selectedMaterial: string) => set({ selectedMaterial }),
  setDraggedModel: (model: string) => set({ draggedModel: model }),
  setDroppedModel: (droppedModel: object[]) => set({ droppedModel }),
  setPrice: (price: Price) => set({ price }),
  setIsOrbitState: (isOrbitState: boolean) => set({ isOrbitState }),
  setSelectedMesh: (selectedMesh: string) => set({ selectedMesh }),
  setModelComponents: (modelComponents: string[]) => set({ modelComponents }),
  setIsclickedMaterialCategory: (isclickedMaterialCategory: string) => set({ isclickedMaterialCategory }),
  setIsSelectedMaterial: (isSelectedMaterial: boolean) => set({ isSelectedMaterial }),
  setRoomSize: (roomSize: object) => set({ roomSize }),
  setGaps: (gaps: object[]) => set({ gaps }),
  setIsClickRoom: (isClickRoom: boolean) => set({ isClickRoom }),
  setClickedComponent: (clickedComponent: string) => set({ clickedComponent }),
  setClickedModel: (clickedModel: string) => set({ clickedModel }),
  setClickOutline: (clickOutline: boolean[]) => set({ clickOutline }),
}));
