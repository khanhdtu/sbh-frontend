import {
  QueryMenuCateringSubmenu,
  queryMenuCateringSubmenuSchema,
} from "@admin/server/api/schemas/catering-sub-menu";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type CateringSubmenuTableState = QueryMenuCateringSubmenu;

export type CateringSubmenuTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryMenuCateringSubmenu["filters"]>) => void;
};

export type CateringSubmenuTableStore = CateringSubmenuTableState & CateringSubmenuTableActions;

export const defaultInitCateringSubmenuState: CateringSubmenuTableState = {
  pagination: queryMenuCateringSubmenuSchema.shape.pagination.parse({}),
  sort: queryMenuCateringSubmenuSchema.shape.sort.parse({
    sortBy: "createdAt",
    sortOrder: "desc",
  }),
  filters: queryMenuCateringSubmenuSchema.shape.filters.parse({}),
};

export const createCateringSubmenuTableStore = (
  initState: CateringSubmenuTableState = defaultInitCateringSubmenuState
) => {
  return createStore<CateringSubmenuTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryMenuCateringSubmenu["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
