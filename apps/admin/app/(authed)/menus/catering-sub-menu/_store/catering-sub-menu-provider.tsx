"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import {
  type CateringSubmenuTableStore,
  createCateringSubmenuTableStore,
} from "./catering-sub-menu-store";

export type CateringSubmenuTableStoreApi = ReturnType<typeof createCateringSubmenuTableStore>;

export const CateringSubmenuTableStoreContext = createContext<
  CateringSubmenuTableStoreApi | undefined
>(undefined);

export interface CateringSubmenuTableStoreProviderProps {
  children: ReactNode;
}

export const CateringSubmenuTableStoreProvider = ({
  children,
}: CateringSubmenuTableStoreProviderProps) => {
  const storeRef = useRef<CateringSubmenuTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createCateringSubmenuTableStore();
  }

  return (
    <CateringSubmenuTableStoreContext.Provider value={storeRef.current}>
      {children}
    </CateringSubmenuTableStoreContext.Provider>
  );
};

export const useCateringSubmenuTableStore = <T,>(
  selector: (store: CateringSubmenuTableStore) => T
): T => {
  const cateringSubmenuTableStoreContext = useContext(CateringSubmenuTableStoreContext);

  if (!cateringSubmenuTableStoreContext) {
    throw new Error(
      `useCateringSubmenuTableStore must be used within CateringSubmenuTableStoreProvider`
    );
  }

  return useStore(cateringSubmenuTableStoreContext, selector);
};
