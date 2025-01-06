import { create } from "zustand";

export interface IndexSlice {
  isCreated: boolean,
  isOrbitState: boolean;
  setIsCreated: (isCreated: boolean) => void;
  setIsOrbitState: (isOrbitState: boolean) => void;

}

export const useIndexStore = create<IndexSlice>((set) => ({
  isCreated: false,
  isOrbitState: false,
  setIsCreated: (isCreated: boolean) => set({ isCreated }),
  setIsOrbitState: (isOrbitState: boolean) => set({ isOrbitState }),
}));