"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { ContentTableStore, createContentTableStore } from "./content-stores";

export type ContentTableStoreApi = ReturnType<typeof createContentTableStore>;

export const ContentTableStoreContext = createContext<ContentTableStoreApi | undefined>(undefined);

export interface ContentTableStoreProviderProps {
  children: ReactNode;
}

export const ContentTableStoreProvider = ({ children }: ContentTableStoreProviderProps) => {
  const storeRef = useRef<ContentTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createContentTableStore();
  }

  return (
    <ContentTableStoreContext.Provider value={storeRef.current}>
      {children}
    </ContentTableStoreContext.Provider>
  );
};

export const useContentTableStore = <T,>(selector: (store: ContentTableStore) => T): T => {
  const contentTableStoreContext = useContext(ContentTableStoreContext);

  if (!contentTableStoreContext) {
    throw new Error(`useContentTableStore must be used within ContentTableStoreProvider`);
  }

  return useStore(contentTableStoreContext, selector);
};
