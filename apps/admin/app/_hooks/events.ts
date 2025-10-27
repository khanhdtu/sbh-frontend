import { api } from "@admin/trpc/react";

export function useEvents(type?: string) {
  const { data: events, isLoading, error } = api.event.get_all.useQuery({ type });

  return {
    events: events?.data || [],
    isLoading,
    error,
  };
}
