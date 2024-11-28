import { create } from 'zustand'

export type MainMaterial = 'Fabric' | 'Leather'
export type FrameMaterial = 'Wood' | 'Metal'

interface ConfiguratorState {
  color: string
  mainMaterial: MainMaterial
  frameMaterial: FrameMaterial
  draggedModel: string
  droppedModel: string
  setColor: (color: string) => void
  setMainMaterial: (material: MainMaterial) => void
  setFrameMaterial: (material: FrameMaterial) => void
  setDraggedModel: (model: string) => void
  setDroppedModel: (model: string) => void
}

export const useProductStore = create<ConfiguratorState>((set) => ({
  color: '#fa0505',
  mainMaterial: 'Fabric',
  frameMaterial: 'Wood',
  draggedModel: '',
  droppedModel: '',
  setColor: (color: string) => set({ color }),
  setMainMaterial: (mainMaterial: MainMaterial) => set({ mainMaterial }),
  setFrameMaterial: (frameMaterial: FrameMaterial) => set({ frameMaterial }),
  setDraggedModel: (model: string) => set({ draggedModel: model }),
  setDroppedModel: (model: string) => set({ droppedModel: model })
}))