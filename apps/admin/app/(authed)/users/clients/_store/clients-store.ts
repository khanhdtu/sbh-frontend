import { queryAdminSchema } from "@admin/server/api/schemas/admin";
import { QueryClient, queryClientSchema } from "@admin/server/api/schemas/client";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type ClientsTableState = QueryClient;

export type ClientsTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryClient["filters"]>) => void;
};

export type ClientsTableStore = ClientsTableState & ClientsTableActions;

export const defaultInitState: ClientsTableState = {
  pagination: queryClientSchema.shape.pagination.parse({}),
  sort: queryClientSchema.shape.sort.parse({
    sortBy: "createdAt",
    sortOrder: "desc",
  }),
  filters: queryAdminSchema.shape.filters.parse({}),
};

export const createClientsTableStore = (initState: ClientsTableState = defaultInitState) => {
  return createStore<ClientsTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryClient["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
