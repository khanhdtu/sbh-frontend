import { create } from "zustand";

interface UnsavedChangesState {
  isDirty: boolean;
  showAlert: boolean;
  onConfirmCallback?: () => void;
  setDirty: (isDirty: boolean) => void;
  setShowAlert: (show: boolean) => void;
  setOnConfirmCallback: (callback: () => void) => void;
  reset: () => void;
}

export const useUnsavedChanges = create<UnsavedChangesState>((set) => ({
  isDirty: false,
  showAlert: false,
  onConfirmCallback: undefined,
  setDirty: (isDirty) => set({ isDirty }),
  setShowAlert: (showAlert) => set({ showAlert }),
  setOnConfirmCallback: (callback) => set({ onConfirmCallback: callback }),
  reset: () => {
    set({ isDirty: false, showAlert: false, onConfirmCallback: undefined });
  },
}));
