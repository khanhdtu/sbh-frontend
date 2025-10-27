// src/providers/counter-store-provider.tsx
"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { ExtrasTableStore, createExtrasTableStore } from "./extras-store";

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

export type ExtrasTableStoreApi = ReturnType<typeof createExtrasTableStore>;

export const ExtrasTableStoreContext = createContext<ExtrasTableStoreApi | undefined>(undefined);

export interface ExtrasTableStoreProviderProps {
  children: ReactNode;
}

export const ExtrasTableStoreProvider = ({ children }: ExtrasTableStoreProviderProps) => {
  const storeRef = useRef<ExtrasTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createExtrasTableStore();
  }

  return (
    <ExtrasTableStoreContext.Provider value={storeRef.current}>
      {children}
    </ExtrasTableStoreContext.Provider>
  );
};

export const useExtrasTableStore = <T,>(selector: (store: ExtrasTableStore) => T): T => {
  const extrasTableStoreContext = useContext(ExtrasTableStoreContext);

  if (!extrasTableStoreContext) {
    throw new Error(`useExtrasTableStore must be used within ExtrasTableStoreProvider`);
  }

  return useStore(extrasTableStoreContext, selector);
};
