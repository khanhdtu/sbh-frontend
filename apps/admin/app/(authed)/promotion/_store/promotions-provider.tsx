"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type PromotionsTableStore, createPromotionsTableStore } from "./promotions-store";

export type PromotionsTableStoreApi = ReturnType<typeof createPromotionsTableStore>;

export const PromotionsTableStoreContext = createContext<PromotionsTableStoreApi | undefined>(
  undefined
);

export interface PromotionsTableStoreProviderProps {
  children: ReactNode;
}

export const PromotionsTableStoreProvider = ({ children }: PromotionsTableStoreProviderProps) => {
  const storeRef = useRef<PromotionsTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createPromotionsTableStore();
  }

  return (
    <PromotionsTableStoreContext.Provider value={storeRef.current}>
      {children}
    </PromotionsTableStoreContext.Provider>
  );
};

export const usePromotionsTableStore = <T,>(selector: (store: PromotionsTableStore) => T): T => {
  const promotionsTableStoreContext = useContext(PromotionsTableStoreContext);

  if (!promotionsTableStoreContext) {
    throw new Error(`usePromotionsTableStore must be used within PromotionsTableStoreProvider`);
  }

  return useStore(promotionsTableStoreContext, selector);
};
