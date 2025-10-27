import { QueryPromotion, queryPromotionSchema } from "@admin/server/api/schemas/promotion";
import { Pagination, Sort } from "@workspace/schemas/pagination";
import { createStore } from "zustand/vanilla";

export type PromotionsTableState = QueryPromotion;

export type PromotionsTableActions = {
  setPagination: (pagination: Pagination) => void;
  setSort: (sort?: Sort) => void;
  setFilters: (filters: Partial<QueryPromotion["filters"]>) => void;
};

export type PromotionsTableStore = PromotionsTableState & PromotionsTableActions;

export const defaultInitPromotionState: PromotionsTableState = {
  pagination: queryPromotionSchema.shape.pagination.parse({}),
  sort: queryPromotionSchema.shape.sort.parse({
    sortBy: "createdAt",
    sortOrder: "desc",
  }),
  filters: queryPromotionSchema.shape.filters.parse({}),
};

export const createPromotionsTableStore = (
  initState: PromotionsTableState = defaultInitPromotionState
) => {
  return createStore<PromotionsTableStore>()((set) => ({
    ...initState,
    setPagination: (pagination: Pagination) => set({ pagination }),
    setSort: (sort?: Sort) => set({ sort }),
    setFilters: (filters: Partial<QueryPromotion["filters"]>) =>
      set((state) => ({ filters: { ...state.filters, ...filters } })),
  }));
};
