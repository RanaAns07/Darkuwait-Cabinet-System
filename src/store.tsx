import { BlendingEquation } from "three";
import { create } from "zustand";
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
  isClickRoom: boolean;
  clickedComponent: string;
  clickedModel: any;
  clickOutline: boolean[];
  cabinetWidthScopeArray0: object[],
  cabinetWidthScopeArray1: object[],
  cabinetWidthScopeArray2: object[],
  cabinetWidthScopeArray3: object[],
  setWidth: (width: number) => void;
  setHeight: (height: number) => void;
  setDepth: (depth: number) => void;
  setColor: (color: string) => void;
  setSelectedMaterial: (selectedMaterial: string) => void;
  setDraggedModel: (draggedModel: string) => void;
  setDroppedModel: (model: object[]) => void;
  setPrice: (price: Price) => void;
  setIsOrbitState: (isOrbitState: boolean) => void;
  setSelectedMesh: (selectedMesh: string) => void;
  setModelComponents: (modelComponents: string[]) => void;
  setIsclickedMaterialCategory: (modelComponents: string) => void;
  setIsSelectedMaterial: (isSelectedMaterial: boolean) => void;
  setClickedComponent: (clickedComponent: string) => void;
  setRoomSize: (roomSize: object) => void;
  setIsClickRoom: (gaps: boolean) => void;
  setClickedModel: (clickedModel: any) => void;
  setClickOutline: (clickOutline: boolean[]) => void;
  setCabinetWidthScopeArray0: (cabinetWidthScopeArray0: object[]) => void;
  setCabinetWidthScopeArray1: (cabinetWidthScopeArray1: object[]) => void;
  setCabinetWidthScopeArray2: (cabinetWidthScopeArray2: object[]) => void;
  setCabinetWidthScopeArray3: (cabinetWidthScopeArray3: object[]) => void;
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
  isClickRoom: false,
  clickedComponent: "",
  clickedModel: null,
  clickOutline: [],
  cabinetWidthScopeArray0: [{ min: -3.8, max: -3.8 }, { min: 3.8, max: 3.8 }],
  cabinetWidthScopeArray1: [{ min: -3.8, max: -3.8 }, { min: 2, max: 2 }],
  cabinetWidthScopeArray2: [{ min: -7.6, max: -7.6 }, { min: 0, max: 0 }],
  cabinetWidthScopeArray3: [{ min: -7.6, max: -7.6 }, { min: 0, max: 0 }],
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
  setIsClickRoom: (isClickRoom: boolean) => set({ isClickRoom }),
  setClickedComponent: (clickedComponent: string) => set({ clickedComponent }),
  setClickedModel: (clickedModel: string) => set({ clickedModel }),
  setClickOutline: (clickOutline: boolean[]) => set({ clickOutline }),
  setCabinetWidthScopeArray0: (cabinetWidthScopeArray0: object[]) => set({ cabinetWidthScopeArray0 }),
  setCabinetWidthScopeArray1: (cabinetWidthScopeArray1: object[]) => set({ cabinetWidthScopeArray1 }),
  setCabinetWidthScopeArray2: (cabinetWidthScopeArray2: object[]) => set({ cabinetWidthScopeArray2 }),
  setCabinetWidthScopeArray3: (cabinetWidthScopeArray3: object[]) => set({ cabinetWidthScopeArray3 }),
}));
