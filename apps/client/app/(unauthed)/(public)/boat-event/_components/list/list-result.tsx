import { VesselSearchForm } from "@client/server/api/schemas/vessel/vessel-search";
import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import VesselList from "../vessel-list";

type Props = {
  queryParams?: VesselSearchForm;
  pageSize?: number;
  title?: string;
};

export function ListResult({ queryParams, pageSize = 6, title }: Props) {
  const [currentPage, setCurrentPage] = useState(0);
  const [sortBy, setSortBy] = useState<string | undefined>(undefined);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const searchParams = useSearchParams();
  const vesselName = searchParams.get("vesselName") || "";
  const numberOfGuestRaw = searchParams.get("numberOfGuest");
  const numberOfGuest = numberOfGuestRaw ? Number(numberOfGuestRaw) : undefined;

  const { data, isLoading, error } = api.vessel.listLatest.useQuery(
    {
      pagination: { pageIndex: currentPage, pageSize },
      sort: sortBy ? { sortBy, sortOrder } : undefined,
      filters: {
        vesselStatus: "ACTIVATED",
        vesselSearchForm: {
          ...queryParams,
          vesselName,
          numberOfGuest,
        },
      },
    },
    {
      enabled: !!queryParams,
    }
  );

  const totalPages = data?.meta?.pagination?.pageCount ?? 0;
  const totalItems = data?.meta?.pagination?.total ?? 0;

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleSortChange = (sort: string) => {
    if (sort === "default") {
      setSortBy(undefined);
      setSortOrder("asc");
    } else {
      const [order] = sort.split("-");
      setSortBy(sort);
      setSortOrder(order as "asc" | "desc");
    }
    // Reset to first page when sorting changes
    setCurrentPage(0);
  };

  if (!queryParams) {
    return <div className="text-gray-500">Please fill in the form to see results.</div>;
  }

  if (error) return <div>Error loading boats.</div>;

  return (
    <div>
      {isLoading ? (
        <LoadingSpinner size="lg" />
      ) : (
        <div className="px-8 md:px-16 py-8 md:py-10">
          <VesselList
            data={data?.data ?? []}
            pageSize={pageSize}
            title={title}
            onSortChange={handleSortChange}
            currentSort={sortBy || "default"}
            event={queryParams.event}
          />

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 0}
                className="p-2 bg-white rounded shadow hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={20} />
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index}
                    onClick={() => handlePageChange(index)}
                    className={`px-3 py-1 rounded ${
                      index === currentPage
                        ? "bg-red-600 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>

              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages - 1}
                className="p-2 bg-white rounded shadow hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}

          {/* Results Info */}
          <div className="text-center text-gray-600 mt-4">
            Showing {data?.data?.length ?? 0} of {totalItems} results
            {totalPages > 1 && ` (Page ${currentPage + 1} of ${totalPages})`}
          </div>
        </div>
      )}
    </div>
  );
}
