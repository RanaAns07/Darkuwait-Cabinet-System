import { BlendingEquation } from "three";
import { create } from "zustand";
export type FrameMaterial = "Atlas" | "Egger" | "Cleaf" | "Glass";
interface ConfiguratorState {
  width: number;
  height: number;
  depth: number;
  color: string;
  selectedMaterial: string;
  draggedModel: string;
  droppedModel: object[];
  price: any;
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
  priceData: object,
  newUuid: string,
  isDeleted: boolean,
  isCreated: boolean,
  isDoubleClickedModel: boolean,
  isDropped: boolean,
  setWidth: (width: number) => void;
  setHeight: (height: number) => void;
  setDepth: (depth: number) => void;
  setColor: (color: string) => void;
  setSelectedMaterial: (selectedMaterial: string) => void;
  setDraggedModel: (draggedModel: string) => void;
  setDroppedModel: (model: object[]) => void;
  setPrice: (price: any) => void;
  setIsOrbitState: (isOrbitState: boolean) => void;
  setSelectedMesh: (selectedMesh: string) => void;
  setIsCreated: (isCreated: boolean) => void;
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
  setPriceData: (priceData: object[]) => void;
  setNewUuid: (newUuid: string) => void;
  setIsDeleted: (isDeleted: boolean) => void;
  setIsDoubleClickedModel: (isDoubleClickedModel: boolean) => void;
  setIsDropped: (isDropped: boolean) => void;
}
export const useProductStore = create<ConfiguratorState>((set) => ({
  width: 1,
  height: 240,
  depth: 60,
  color: "#fa0505",
  selectedMaterial: "Atlas (3)",
  draggedModel: "",
  droppedModel: [],

  price: {},
  isOrbitState: false,
  isCreated: false,
  selectedMesh: "null",
  isclickedMaterialCategory: "",
  modelComponents: [],
  isSelectedMaterial: false,
  isDeleted: false,
  roomSize: {
    width: 600,
    height: 285,
    length: 600
  },
  isClickRoom: false,
  isDoubleClickedModel: false,
  clickedComponent: "",
  clickedModel: null,
  clickOutline: [],
  newUuid: "",
  cabinetWidthScopeArray0: [{ min: -3.8, max: -3.8 }, { min: 3.8, max: 3.8 }],
  cabinetWidthScopeArray1: [{ min: -3.8, max: -3.8 }, { min: 2, max: 2 }],
  cabinetWidthScopeArray2: [{ min: -7.6, max: -7.6 }, { min: 0, max: 0 }],
  cabinetWidthScopeArray3: [{ min: -7.6, max: -7.6 }, { min: 0, max: 0 }],
  priceData: {
    name: "",
    Frame: {
      Count: 0,
      Material: ""
    },
    Door: {
      Count: 0,
      Material: ""
    },
    Drawer: {
      Count: 0,
      Material: ""
    }
  },
  isDropped: false,
  setWidth: (width: number) => set({ width }),
  setHeight: (height: number) => set({ height }),
  setDepth: (depth: number) => set({ depth }),
  setColor: (color: string) => set({ color }),
  setSelectedMaterial: (selectedMaterial: string) => set({ selectedMaterial }),
  setDraggedModel: (model: string) => set({ draggedModel: model }),
  setDroppedModel: (droppedModel: object[]) => set({ droppedModel }),
  setPrice: (price: any) => set({ price }),
  setIsOrbitState: (isOrbitState: boolean) => set({ isOrbitState }),
  setSelectedMesh: (selectedMesh: string) => set({ selectedMesh }),
  setIsCreated: (isCreated: boolean) => set({ isCreated }),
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
  setPriceData: (priceData: object[]) => set({ priceData }),
  setNewUuid: (newUuid: string) => set({ newUuid }),
  setIsDeleted: (isDeleted: boolean) => set({ isDeleted }),
  setIsDoubleClickedModel: (isDoubleClickedModel: boolean) => set({ isDoubleClickedModel }),
  setIsDropped: (isDropped: boolean) => set({ isDropped }),

}));
