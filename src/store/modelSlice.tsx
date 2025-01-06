import { create } from "zustand";

export interface ModelSlice {
    droppedModel: object[];
    clickedModel: any;
    isDoubleClickedModel: boolean,
    clickedComponent: string;
    clickOutline: boolean[];
    setDroppedModel: (model: object[]) => void;
    setClickedModel: (clickedModel: any) => void;
    setIsDoubleClickedModel: (isDoubleClickedModel: boolean) => void;
    setClickedComponent: (clickedComponent: string) => void;
    setClickOutline: (clickOutline: boolean[]) => void;
}

export const useModelStore = create<ModelSlice>((set) => ({
    droppedModel: [],
    clickedModel: null,
    isDoubleClickedModel: false,
    clickedComponent: "",
    clickOutline: [],
    setDroppedModel: (droppedModel: object[]) => set({ droppedModel }),
    setClickedModel: (clickedModel: string) => set({ clickedModel }),
    setIsDoubleClickedModel: (isDoubleClickedModel: boolean) => set({ isDoubleClickedModel }),
    setClickedComponent: (clickedComponent: string) => set({ clickedComponent }),
    setClickOutline: (clickOutline: boolean[]) => set({ clickOutline }),
}));