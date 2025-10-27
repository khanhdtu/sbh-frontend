"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type CateringTableStore, createCateringTableStore } from "./catering-store";

export type CateringTableStoreApi = ReturnType<typeof createCateringTableStore>;

export const CateringTableStoreContext = createContext<CateringTableStoreApi | undefined>(
  undefined
);

export interface CateringTableStoreProviderProps {
  children: ReactNode;
}

export const CateringTableStoreProvider = ({ children }: CateringTableStoreProviderProps) => {
  const storeRef = useRef<CateringTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createCateringTableStore();
  }

  return (
    <CateringTableStoreContext.Provider value={storeRef.current}>
      {children}
    </CateringTableStoreContext.Provider>
  );
};

export const useCateringTableStore = <T,>(selector: (store: CateringTableStore) => T): T => {
  const beverageTableStoreContext = useContext(CateringTableStoreContext);

  if (!beverageTableStoreContext) {
    throw new Error(`useCateringTableStore must be used within CateringTableStoreProvider`);
  }

  return useStore(beverageTableStoreContext, selector);
};
