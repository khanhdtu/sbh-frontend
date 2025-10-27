import { QueryAdmin, queryAdminSchema } from "@admin/server/api/schemas/admin";
import { createStore } from "zustand/vanilla";

export type AdminsTableState = QueryAdmin;

export type AdminsTableActions = {
  setPagination: (pagination: QueryAdmin["pagination"]) => void;
  setSort: (sort?: QueryAdmin["sort"]) => void;
  setFilters: (filters: Partial<QueryAdmin["filters"]>) => void;
};

export type AdminsTableStore = AdminsTableState & AdminsTableActions;

export const defaultInitState: AdminsTableState = {
  pagination: queryAdminSchema.shape.pagination.parse({}),
  sort: queryAdminSchema.shape.sort.parse(undefined),
  filters: queryAdminSchema.shape.filters.parse({}),
};

export const createAdminsTableStore = (initState: AdminsTableState = defaultInitState) => {
  return createStore<AdminsTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: QueryAdmin["pagination"]) => set({ pagination }),
    setSort: (sort?: QueryAdmin["sort"]) => set({ sort }),
    setFilters: (filters: Partial<QueryAdmin["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
