import {
  QueryMenuCatering,
  queryMenuCateringSchema,
} from "@admin/server/api/schemas/menus-catering";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type CateringTableState = QueryMenuCatering;

export type CateringTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryMenuCatering["filters"]>) => void;
};

export type CateringTableStore = CateringTableState & CateringTableActions;

export const defaultInitCateringState: CateringTableState = {
  pagination: queryMenuCateringSchema.shape.pagination.parse({}),
  sort: queryMenuCateringSchema.shape.sort.parse({
    sortBy: "createdAt",
    sortOrder: "desc",
  }),
  filters: queryMenuCateringSchema.shape.filters.parse({}),
};

export const createCateringTableStore = (
  initState: CateringTableState = defaultInitCateringState
) => {
  return createStore<CateringTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryMenuCatering["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
