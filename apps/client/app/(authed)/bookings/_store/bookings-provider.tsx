"use client";

import { type ReactNode, createContext, useContext, useRef } from "react";
import { useStore } from "zustand";

import { type BookingsTableStore, createBookingsTableStore } from "./bookings-store";

export type BookingsTableStoreApi = ReturnType<typeof createBookingsTableStore>;

export const BookingsTableStoreContext = createContext<BookingsTableStoreApi | undefined>(
  undefined
);

export interface BookingsTableStoreProviderProps {
  children: ReactNode;
}

export const BookingsTableStoreProvider = ({ children }: BookingsTableStoreProviderProps) => {
  const storeRef = useRef<BookingsTableStoreApi | null>(null);
  if (storeRef.current === null) {
    storeRef.current = createBookingsTableStore();
  }

  return (
    <BookingsTableStoreContext.Provider value={storeRef.current}>
      {children}
    </BookingsTableStoreContext.Provider>
  );
};

export const useBookingsTableStore = <T,>(selector: (store: BookingsTableStore) => T): T => {
  const bookingsTableStoreContext = useContext(BookingsTableStoreContext);

  if (!bookingsTableStoreContext) {
    throw new Error(`useBookingsTableStore must be used within BookingsTableStoreProvider`);
  }

  return useStore(bookingsTableStoreContext, selector);
};
