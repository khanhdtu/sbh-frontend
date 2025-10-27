import { QueryCustomWharf, queryCustomWharfSchema } from "@admin/server/api/schemas/wharf";
import { createStore } from "zustand/vanilla";

export type CustomWharfTableState = QueryCustomWharf;

export type CustomWharfTableActions = {
  setPagination: (pagination: QueryCustomWharf["pagination"]) => void;
  setSort: (sort?: QueryCustomWharf["sort"]) => void;
  setFilters: (filters: Partial<QueryCustomWharf["filters"]>) => void;
};

export type CustomWharfTableStore = CustomWharfTableState & CustomWharfTableActions;

export const defaultInitState: CustomWharfTableState = {
  pagination: queryCustomWharfSchema.shape.pagination.parse({}),
  sort: queryCustomWharfSchema.shape.sort.parse(undefined),
  filters: queryCustomWharfSchema.shape.filters.parse({}),
};

export const createCustomWharfTableStore = (
  initState: CustomWharfTableState = defaultInitState
) => {
  return createStore<CustomWharfTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: QueryCustomWharf["pagination"]) => set({ pagination }),
    setSort: (sort?: QueryCustomWharf["sort"]) => set({ sort }),
    setFilters: (filters: Partial<QueryCustomWharf["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
