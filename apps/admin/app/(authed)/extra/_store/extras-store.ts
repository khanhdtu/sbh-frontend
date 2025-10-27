import { QueryExtra, queryExtraSchema } from "@admin/server/api/schemas/extra";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type ExtrasTableState = QueryExtra;

export type ExtrasTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryExtra["filters"]>) => void;
};

export type ExtrasTableStore = ExtrasTableState & ExtrasTableActions;

export const defaultInitState: ExtrasTableState = {
  pagination: queryExtraSchema.shape.pagination.parse({}),
  sort: queryExtraSchema.shape.sort.parse(undefined),
  filters: queryExtraSchema.shape.filters.parse({}),
};

export const createExtrasTableStore = (initState: ExtrasTableState = defaultInitState) => {
  return createStore<ExtrasTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryExtra["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
