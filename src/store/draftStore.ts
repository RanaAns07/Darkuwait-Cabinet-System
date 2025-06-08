// store/draftStore.ts
import { create } from 'zustand';

interface DraftState {
  // Current Design State
  currentDesignId: string | null;
  isLoaded: boolean;
  
  // Auto-Save State
  isAutoSaving: boolean;
  lastSaved: Date | null;
  saveError: string | null;
  
  // Actions
  setCurrentDesignId: (id: string | null) => void;
  setIsLoaded: (loaded: boolean) => void;
  setAutoSaving: (saving: boolean) => void;
  setLastSaved: (date: Date) => void;
  setSaveError: (error: string | null) => void;
  
  // API Functions
  saveDraft: (userId: string, orderData: any) => Promise<string | null>;
  loadLatestDraft: (userId: string) => Promise<any>;
  deleteDraft: (userId: string) => Promise<boolean>; // ✅ NEU: Delete Funktion hinzugefügt
  
  // Reset
  resetDraft: () => void;
}

export const useDraftStore = create<DraftState>((set, get) => ({
  // Initial State
  currentDesignId: null,
  isLoaded: false,
  isAutoSaving: false,
  lastSaved: null,
  saveError: null,

  // Setters
  setCurrentDesignId: (id) => set({ currentDesignId: id }),
  setIsLoaded: (loaded) => set({ isLoaded: loaded }),
  setAutoSaving: (saving) => set({ isAutoSaving: saving }),
  setLastSaved: (date) => set({ lastSaved: date }),
  setSaveError: (error) => set({ saveError: error }),

  // Save Draft to Backend
  saveDraft: async (userId: string, orderData: any) => {
    const { currentDesignId } = get();
    set({ isAutoSaving: true, saveError: null });

    try {
      const url = currentDesignId
        ? `https://darkw.ai/api/design/${currentDesignId}` // Update existing
        : `https://darkw.ai/api/design`; // Create new

      const method = currentDesignId ? 'PUT' : 'POST';
      const body = currentDesignId
        ? { orderData }
        : { userId, orderData };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Save failed: ${response.status}`);
      }

      const result = await response.json();
      const designId = result._id;

      set({
        currentDesignId: designId,
        lastSaved: new Date(),
        isAutoSaving: false,
        saveError: null
      });

      return designId;
    } catch (error: any) {
      set({
        isAutoSaving: false,
        saveError: error.message || 'Save failed'
      });
      console.error('Draft save error:', error);
      return null;
    }
  },

  // Load Latest Draft from Backend
  loadLatestDraft: async (userId: string) => {
    set({ saveError: null });

    try {
      const response = await fetch(`https://darkw.ai/api/design/latest/${userId}`);

      if (response.status === 404) {
        // No draft found - that's okay
        set({ isLoaded: true });
        return null;
      }

      if (!response.ok) {
        throw new Error(`Load failed: ${response.status}`);
      }

      const draft = await response.json();
      set({
        currentDesignId: draft._id,
        lastSaved: new Date(draft.updatedAt),
        isLoaded: true,
        saveError: null
      });

      return draft.orderData;
    } catch (error: any) {
      set({
        saveError: error.message || 'Load failed',
        isLoaded: true
      });
      console.error('Draft load error:', error);
      return null;
    }
  },

  // ✅ NEU: Delete Draft from Backend
  deleteDraft: async (userId: string) => {
    const { currentDesignId } = get();
    
    try {
      // Falls wir eine currentDesignId haben, diese verwenden, sonst über userId löschen
      const url = currentDesignId 
        ? `https://darkw.ai/api/design/${currentDesignId}`
        : `https://darkw.ai/api/design/user/${userId}`;

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        console.log('✅ Draft successfully deleted for user:', userId);
        
        // State nach erfolgreichem Löschen zurücksetzen
        set({
          currentDesignId: null,
          lastSaved: null,
          saveError: null
        });
        
        return true;
      } else {
        console.error('❌ Failed to delete draft:', response.status);
        return false;
      }
    } catch (error) {
      console.error('❌ Error deleting draft:', error);
      return false;
    }
  },

  // Reset all draft state
  resetDraft: () => set({
    currentDesignId: null,
    isLoaded: false,
    isAutoSaving: false,
    lastSaved: null,
    saveError: null,
  }),
}));