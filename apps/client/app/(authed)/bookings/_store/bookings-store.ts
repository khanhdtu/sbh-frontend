import { QueryBooking, queryBookingSchema } from "@client/server/api/schemas/booking";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type BookingTableState = QueryBooking;

export type BookingTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryBooking["filters"]>) => void;
};

export type BookingsTableStore = BookingTableState & BookingTableActions;

export const defaultInitState: BookingTableState = {
  pagination: queryBookingSchema.shape.pagination.parse({}),
  sort: queryBookingSchema.shape.sort.parse(undefined),
  filters: queryBookingSchema.shape.filters.parse({}),
};

export const createBookingsTableStore = (initState: BookingTableState = defaultInitState) => {
  return createStore<BookingsTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryBooking["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
