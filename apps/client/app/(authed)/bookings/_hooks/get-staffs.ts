import { api } from "@client/trpc/react";
import { useMemo } from "react";

interface UseStaffsOptions {
  enabled?: boolean;
}

interface UseStaffsReturn {
  staffs: any[];
  isLoading: boolean;
  error: any;
  refetch: () => void;
}

export function useStaffs(options: UseStaffsOptions = {}): UseStaffsReturn {
  const { enabled = true } = options;

  // Get all staffs with pagination
  const { data, isLoading, error, refetch } = api.staff.list.useQuery(
    {
      pagination: {
        pageIndex: 0,
        pageSize: 1000, // Get all staffs
      },
      filters: {
        name: "", // No name filter
      },
    },
    {
      enabled,
    }
  );

  // Filter only activated staffs
  const staffs = useMemo(() => {
    if (!data?.data) return [];
    return data.data.filter((staff: any) => staff.isActive === true);
  }, [data?.data]);

  return {
    staffs,
    isLoading,
    error,
    refetch,
  };
}
