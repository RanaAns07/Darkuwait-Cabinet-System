import { create } from "zustand";

export interface BottomBarSlice {
    selectedMesh: string,
    isclickedMaterialCategory: string;
    selectedMaterial: string;
    isSelectedMaterial: boolean;
    setSelectedMesh: (selectedMesh: string) => void;
    setIsclickedMaterialCategory: (isclickedMaterialCategory: string) => void;
    setSelectedMaterial: (selectedMaterial: string) => void;
    setIsSelectedMaterial: (isSelectedMaterial: boolean) => void;
}

export const useBottomBarStore = create<BottomBarSlice>((set) => ({
    selectedMesh: "null",
    isclickedMaterialCategory: "",
    selectedMaterial: "Atlas (3)",
    isSelectedMaterial: false,
    setSelectedMesh: (selectedMesh: string) => set({ selectedMesh }),
    setIsclickedMaterialCategory: (isclickedMaterialCategory: string) => set({ isclickedMaterialCategory }),
    setSelectedMaterial: (selectedMaterial: string) => set({ selectedMaterial }),
    setIsSelectedMaterial: (isSelectedMaterial: boolean) => set({ isSelectedMaterial }),
}));