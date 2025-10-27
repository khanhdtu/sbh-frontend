// src/providers/counter-store-provider.tsx
"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type AdminsTableStore, createAdminsTableStore } from "./admins-store";

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

export type AdminsTableStoreApi = ReturnType<typeof createAdminsTableStore>;

export const AdminsTableStoreContext = createContext<AdminsTableStoreApi | undefined>(undefined);

export interface AdminsTableStoreProviderProps {
  children: ReactNode;
}

export const AdminsTableStoreProvider = ({ children }: AdminsTableStoreProviderProps) => {
  const storeRef = useRef<AdminsTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createAdminsTableStore();
  }

  return (
    <AdminsTableStoreContext.Provider value={storeRef.current}>
      {children}
    </AdminsTableStoreContext.Provider>
  );
};

export const useAdminsTableStore = <T,>(selector: (store: AdminsTableStore) => T): T => {
  const adminsTableStoreContext = useContext(AdminsTableStoreContext);

  if (!adminsTableStoreContext) {
    throw new Error(`useAdminsTableStore must be used within AdminsTableStoreProvider`);
  }

  return useStore(adminsTableStoreContext, selector);
};
