// src/providers/counter-store-provider.tsx
"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type EventsTableStore, createEventsTableStore } from "./events-store";

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

// src/providers/counter-store-provider.tsx

export type EventsTableStoreApi = ReturnType<typeof createEventsTableStore>;

export const EventsTableStoreContext = createContext<EventsTableStoreApi | undefined>(undefined);

export interface EventsTableStoreProviderProps {
  children: ReactNode;
}

export const EventsTableStoreProvider = ({ children }: EventsTableStoreProviderProps) => {
  const storeRef = useRef<EventsTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createEventsTableStore();
  }

  return (
    <EventsTableStoreContext.Provider value={storeRef.current}>
      {children}
    </EventsTableStoreContext.Provider>
  );
};

export const useEventsTableStore = <T,>(selector: (store: EventsTableStore) => T): T => {
  const eventsTableStoreContext = useContext(EventsTableStoreContext);

  if (!eventsTableStoreContext) {
    throw new Error(`useEventsTableStore must be used within EventsTableStoreProvider`);
  }

  return useStore(eventsTableStoreContext, selector);
};
