import { QueryEvent, queryEventSchema } from "@admin/server/api/schemas/event";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type EventsTableState = QueryEvent;

export type EventsTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryEvent["filters"]>) => void;
};

export type EventsTableStore = EventsTableState & EventsTableActions;

export const defaultInitState: EventsTableState = {
  pagination: queryEventSchema.shape.pagination.parse({}),
  sort: queryEventSchema.shape.sort.parse(undefined),
  filters: queryEventSchema.shape.filters.parse({}),
};

export const createEventsTableStore = (initState: EventsTableState = defaultInitState) => {
  return createStore<EventsTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryEvent["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
