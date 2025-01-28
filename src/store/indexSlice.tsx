import { create } from "zustand";

export interface IndexSlice {
  isCreated: boolean,
  isOrbitState: boolean;
  isLoading: boolean;
  selectedLan: string;
  CABINET_ITEMS: [];
  MATERIAL_ITEMS: [];
  placedModels: [];
  currentIndex: number;
  setIsCreated: (isCreated: boolean) => void;
  setIsOrbitState: (isOrbitState: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;
  setSelectedLan: (selectedLan: string) => void;
  setCABINET_ITEMS: (CABINET_ITEMS: []) => void;
  setMATERIAL_ITEMS: (MATERIAL_ITEMS: []) => void;
  setPlacedModels: (placedModels: []) => void;
  setCurrentIndex: (currentIndex: number) => void;

}

export const useIndexStore = create<IndexSlice>((set) => ({
  isCreated: false,
  isOrbitState: false,
  isLoading: false,
  selectedLan: "English",
  CABINET_ITEMS: [],
  MATERIAL_ITEMS: [],
  placedModels: [],
  currentIndex: 0,
  setIsCreated: (isCreated: boolean) => set({ isCreated }),
  setIsOrbitState: (isOrbitState: boolean) => set({ isOrbitState }),
  setIsLoading: (isLoading: boolean) => set({ isLoading }),
  setSelectedLan: (selectedLan: string) => set({ selectedLan }),
  setCABINET_ITEMS: (CABINET_ITEMS: []) => set({ CABINET_ITEMS }),
  setMATERIAL_ITEMS: (MATERIAL_ITEMS: []) => set({ MATERIAL_ITEMS }),
  setPlacedModels: (placedModels: []) => set({ placedModels }),
  setCurrentIndex: (currentIndex: number) => set({ currentIndex }),
}));