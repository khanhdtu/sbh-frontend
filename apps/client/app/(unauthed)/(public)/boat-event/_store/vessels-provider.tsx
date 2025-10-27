// src/providers/counter-store-provider.tsx
"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type VesselsTableStore, createVesselsTableStore } from "./vessels-store";

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

export type VesselsTableStoreApi = ReturnType<typeof createVesselsTableStore>;

export const VesselsTableStoreContext = createContext<VesselsTableStoreApi | undefined>(undefined);

export interface VesselsTableStoreProviderProps {
  children: ReactNode;
}

export const VesselsTableStoreProvider = ({ children }: VesselsTableStoreProviderProps) => {
  const storeRef = useRef<VesselsTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createVesselsTableStore();
  }

  return (
    <VesselsTableStoreContext.Provider value={storeRef.current}>
      {children}
    </VesselsTableStoreContext.Provider>
  );
};

export const useVesselsTableStore = <T,>(selector: (store: VesselsTableStore) => T): T => {
  const vesselsTableStoreContext = useContext(VesselsTableStoreContext);

  if (!vesselsTableStoreContext) {
    throw new Error(`useVesselsTableStore must be used within VesselsTableStoreProvider`);
  }

  return useStore(vesselsTableStoreContext, selector);
};
