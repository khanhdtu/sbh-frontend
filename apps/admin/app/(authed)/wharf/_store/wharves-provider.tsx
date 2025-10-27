// src/providers/counter-store-provider.tsx
"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type CustomWharfTableStore, createCustomWharfTableStore } from "./wharves-store";

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

export type CustomWharfTableStoreApi = ReturnType<typeof createCustomWharfTableStore>;

export const CustomWharfTableStoreContext = createContext<CustomWharfTableStoreApi | undefined>(
  undefined
);

export interface CustomWharfTableStoreProviderProps {
  children: ReactNode;
}

export const CustomWharfTableStoreProvider = ({ children }: CustomWharfTableStoreProviderProps) => {
  const storeRef = useRef<CustomWharfTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createCustomWharfTableStore();
  }

  return (
    <CustomWharfTableStoreContext.Provider value={storeRef.current}>
      {children}
    </CustomWharfTableStoreContext.Provider>
  );
};

export const useCustomWharfTableStore = <T,>(selector: (store: CustomWharfTableStore) => T): T => {
  const customWharfTableStoreContext = useContext(CustomWharfTableStoreContext);

  if (!customWharfTableStoreContext) {
    throw new Error(`useCustomWharfTableStore must be used within CustomWharfTableStoreProvider`);
  }

  return useStore(customWharfTableStoreContext, selector);
};
