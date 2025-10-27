import {
  QueryEventHoliday,
  queryEventHolidaySchema,
} from "@admin/server/api/schemas/event-holiday";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type EventsTableState = QueryEventHoliday;

export type EventsTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryEventHoliday["filters"]>) => void;
};

export type EventsTableStore = EventsTableState & EventsTableActions;

export const defaultInitState: EventsTableState = {
  pagination: queryEventHolidaySchema.shape.pagination.parse({}),
  sort: queryEventHolidaySchema.shape.sort.parse(undefined),
  filters: queryEventHolidaySchema.shape.filters.parse({}),
};

export const createEventsTableStore = (initState: EventsTableState = defaultInitState) => {
  return createStore<EventsTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryEventHoliday["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
