import { useState, useMemo } from "react";
import { api } from "@admin/trpc/react";
import { User } from "@workspace/schemas/api-response";

interface UseSearchClientsOptions {
  debounceTime?: number;
  enabled?: boolean;
}

interface UseSearchClientsReturn {
  clients: User[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export function useSearchClients(options: UseSearchClientsOptions = {}): UseSearchClientsReturn {
  const { enabled = true } = options;
  const [searchQuery, setSearchQuery] = useState("");

  // Always fetch all clients initially
  const {
    data: clientsData,
    isLoading,
  } = api.clientUser.list.useQuery(
    {
      filters: {}, // No filters - get all clients
      pagination: {
        pageIndex: 0,
        pageSize: 100, // Get more clients
      },
    },
    {
      enabled: enabled,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Filter clients locally based on search query
  const filteredClients = useMemo(() => {
    if (!clientsData?.data) {
      return [];
    }

    if (!searchQuery.trim()) return clientsData.data;

    return clientsData.data.filter(client =>
      client.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.companyName?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [clientsData?.data, searchQuery]);

  const clients = filteredClients;

  return {
    clients,
    isLoading,
    searchQuery,
    setSearchQuery,
  };
}
