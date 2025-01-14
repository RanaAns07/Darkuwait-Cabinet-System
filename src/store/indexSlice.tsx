import { create } from "zustand";

export interface IndexSlice {
  isCreated: boolean,
  isOrbitState: boolean;
  isLoading: boolean;
  setIsCreated: (isCreated: boolean) => void;
  setIsOrbitState: (isOrbitState: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;

}

export const useIndexStore = create<IndexSlice>((set) => ({
  isCreated: false,
  isOrbitState: false,
  isLoading: false,
  setIsCreated: (isCreated: boolean) => set({ isCreated }),
  setIsOrbitState: (isOrbitState: boolean) => set({ isOrbitState }),
  setIsLoading: (isLoading: boolean) => set({ isLoading }),
}));