import { QueryStaff, queryStaffSchema } from "@admin/server/api/schemas/staff";
import { createStore } from "zustand/vanilla";

export type StaffTableState = QueryStaff;

export type StaffTableActions = {
  setPagination: (pagination: QueryStaff["pagination"]) => void;
  setSort: (sort?: QueryStaff["sort"]) => void;
  setFilters: (filters: Partial<QueryStaff["filters"]>) => void;
};

export type StaffTableStore = StaffTableState & StaffTableActions;

export const defaultInitState: StaffTableState = {
  pagination: queryStaffSchema.shape.pagination.parse({}),
  sort: queryStaffSchema.shape.sort.parse(undefined),
  filters: queryStaffSchema.shape.filters.parse({}),
};

export const createStaffTableStore = (initState: StaffTableState = defaultInitState) => {
  return createStore<StaffTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: QueryStaff["pagination"]) => set({ pagination }),
    setSort: (sort?: QueryStaff["sort"]) => set({ sort }),
    setFilters: (filters: Partial<QueryStaff["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
