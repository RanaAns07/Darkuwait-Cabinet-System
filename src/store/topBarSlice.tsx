import { create } from "zustand";

export interface TopBarSlice {
    isDeleted: boolean,
    setIsDeleted: (isDeleted: boolean) => void;
}

export const useTopBarStore = create<TopBarSlice>((set) => ({
    isDeleted: false,
    setIsDeleted: (isDeleted: boolean) => set({ isDeleted }),
}));