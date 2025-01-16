import { create } from "zustand";

export interface IndexSlice {
  isCreated: boolean,
  isOrbitState: boolean;
  isLoading: boolean;
  selectedLan: string;
  setIsCreated: (isCreated: boolean) => void;
  setIsOrbitState: (isOrbitState: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;
  setSelectedLan: (selectedLetters: string) => void;

}

export const useIndexStore = create<IndexSlice>((set) => ({
  isCreated: false,
  isOrbitState: false,
  isLoading: false,
  selectedLan: "English",
  setIsCreated: (isCreated: boolean) => set({ isCreated }),
  setIsOrbitState: (isOrbitState: boolean) => set({ isOrbitState }),
  setIsLoading: (isLoading: boolean) => set({ isLoading }),
  setSelectedLan: (selectedLan: string) => set({ selectedLan }),
}));