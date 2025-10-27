"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type BeverageTableStore, createBeverageTableStore } from "./beverage-store";

export type BeverageTableStoreApi = ReturnType<typeof createBeverageTableStore>;

export const BeverageTableStoreContext = createContext<BeverageTableStoreApi | undefined>(
  undefined
);

export interface BeverageTableStoreProviderProps {
  children: ReactNode;
}

export const BeverageTableStoreProvider = ({ children }: BeverageTableStoreProviderProps) => {
  const storeRef = useRef<BeverageTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createBeverageTableStore();
  }

  return (
    <BeverageTableStoreContext.Provider value={storeRef.current}>
      {children}
    </BeverageTableStoreContext.Provider>
  );
};

export const useBeverageTableStore = <T,>(selector: (store: BeverageTableStore) => T): T => {
  const beverageTableStoreContext = useContext(BeverageTableStoreContext);

  if (!beverageTableStoreContext) {
    throw new Error(`useBeverageTableStore must be used within BeverageTableStoreProvider`);
  }

  return useStore(beverageTableStoreContext, selector);
};
