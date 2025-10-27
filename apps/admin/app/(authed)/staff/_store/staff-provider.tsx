"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type StaffTableStore, createStaffTableStore } from "./staff-store";

export type StaffTableStoreApi = ReturnType<typeof createStaffTableStore>;

export const StaffTableStoreContext = createContext<StaffTableStoreApi | undefined>(undefined);

export interface StaffTableStoreProviderProps {
  children: ReactNode;
}

export const StaffTableStoreProvider = ({ children }: StaffTableStoreProviderProps) => {
  const storeRef = useRef<StaffTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createStaffTableStore();
  }

  return (
    <StaffTableStoreContext.Provider value={storeRef.current}>
      {children}
    </StaffTableStoreContext.Provider>
  );
};

export const useStaffTableStore = <T,>(selector: (store: StaffTableStore) => T): T => {
  const staffTableStoreContext = useContext(StaffTableStoreContext);

  if (!staffTableStoreContext) {
    throw new Error(`useStaffTableStore must be used within StaffTableStoreProvider`);
  }

  return useStore(staffTableStoreContext, selector);
};
