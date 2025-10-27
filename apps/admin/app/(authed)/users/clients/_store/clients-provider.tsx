// src/providers/counter-store-provider.tsx
"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type ClientsTableStore, createClientsTableStore } from "./clients-store";

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

export type ClientsTableStoreApi = ReturnType<typeof createClientsTableStore>;

export const ClientsTableStoreContext = createContext<ClientsTableStoreApi | undefined>(undefined);

export interface ClientsTableStoreProviderProps {
  children: ReactNode;
}

export const ClientsTableStoreProvider = ({ children }: ClientsTableStoreProviderProps) => {
  const storeRef = useRef<ClientsTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createClientsTableStore();
  }

  return (
    <ClientsTableStoreContext.Provider value={storeRef.current}>
      {children}
    </ClientsTableStoreContext.Provider>
  );
};

export const useClientsTableStore = <T,>(selector: (store: ClientsTableStore) => T): T => {
  const clientsTableStoreContext = useContext(ClientsTableStoreContext);

  if (!clientsTableStoreContext) {
    throw new Error(`useClientsTableStore must be used within ClientsTableStoreProvider`);
  }

  return useStore(clientsTableStoreContext, selector);
};
