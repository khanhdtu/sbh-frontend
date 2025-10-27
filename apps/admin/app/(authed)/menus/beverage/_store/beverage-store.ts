import {
  QueryMenuBeverage,
  queryMenuBeverageSchema,
} from "@admin/server/api/schemas/menus-beverage";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type BeverageTableState = QueryMenuBeverage;

export type BeverageTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryMenuBeverage["filters"]>) => void;
};

export type BeverageTableStore = BeverageTableState & BeverageTableActions;

export const defaultInitBeverageState: BeverageTableState = {
  pagination: queryMenuBeverageSchema.shape.pagination.parse({}),
  sort: queryMenuBeverageSchema.shape.sort.parse({
    sortBy: "createdAt",
    sortOrder: "desc",
  }),
  filters: queryMenuBeverageSchema.shape.filters.parse({}),
};

export const createBeverageTableStore = (
  initState: BeverageTableState = defaultInitBeverageState
) => {
  return createStore<BeverageTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryMenuBeverage["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
