import { QueryVessel, queryVesselSchema } from "@client/server/api/schemas/vessel/vessel";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type VesselsTableState = QueryVessel;

export type VesselsTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryVessel["filters"]>) => void;
};

export type VesselsTableStore = VesselsTableState & VesselsTableActions;

export const defaultInitState: VesselsTableState = {
  pagination: queryVesselSchema.shape.pagination.parse({}),
  sort: queryVesselSchema.shape.sort.parse(undefined),
  filters: queryVesselSchema.shape.filters.parse({}),
};

export const createVesselsTableStore = (initState: VesselsTableState = defaultInitState) => {
  return createStore<VesselsTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryVessel["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
