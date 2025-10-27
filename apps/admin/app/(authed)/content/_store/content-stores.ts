import { QueryContent, queryContentSchema } from "@admin/server/api/schemas/content/content";
import { createStore } from "zustand/vanilla";

export type ContentTableState = QueryContent;

export type ContentTableActions = {
  setPagination: (pagination: QueryContent["pagination"]) => void;
  setSort: (sort?: QueryContent["sort"]) => void;
  setFilters: (filters: Partial<QueryContent["filters"]>) => void;
};

export type ContentTableStore = ContentTableState & ContentTableActions;

export const defaultInitState: ContentTableState = {
  pagination: queryContentSchema.shape.pagination.parse({}),
  sort: queryContentSchema.shape.sort.parse(undefined),
  filters: queryContentSchema.shape.filters.parse({}),
};

export const createContentTableStore = (initState: ContentTableState = defaultInitState) => {
  return createStore<ContentTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: QueryContent["pagination"]) => set({ pagination }),
    setSort: (sort?: QueryContent["sort"]) => set({ sort }),
    setFilters: (filters: Partial<QueryContent["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
