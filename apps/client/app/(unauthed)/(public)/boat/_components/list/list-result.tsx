import { VesselSearchForm } from "@client/server/api/schemas/vessel/vessel-search";
import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@workspace/ui/components/pagination";
import { cn } from "@workspace/ui/lib/utils";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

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

  const searchState = { vesselName, numberOfGuest, ...queryParams };

  useEffect(() => {
    setCurrentPage(0);
  }, [JSON.stringify(searchState)]);

  if (!queryParams) {
    return <div className="text-gray-500">Please fill in the form to see results.</div>;
  }

  if (error) return <div>Error loading boats.</div>;

  return (
    <div>
      {isLoading ? (
        <LoadingSpinner size="lg" />
      ) : (
        <div className="py-10 px-4">
          <VesselList
            data={data?.data ?? []}
            pageSize={pageSize}
            title={title}
            onSortChange={handleSortChange}
            currentSort={sortBy || "default"}
          />

          {/* Pagination Controls */}
          {totalPages && totalPages > 1 && (
            <div className="mt-12 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      className={cn(
                        "font-medium size-10 text-light-gray",
                        currentPage && currentPage > 1 && "bg-white border-1 border-white-stroke"
                      )}
                      onClick={handlePrevPage}
                      isActive={Boolean(currentPage && currentPage > 1)}
                    />
                  </PaginationItem>

                  {(() => {
                    const currentPageNum = currentPage + 1; // Convert to 1-based
                    const pages = [];

                    // Always show first page
                    pages.push(
                      <PaginationItem key={1}>
                        <PaginationLink
                          className={cn(
                            "bg-white border-1 border-white-stroke size-10",
                            currentPageNum === 1 && "text-red border-red"
                          )}
                          onClick={() => handlePageChange(0)}
                          isActive={currentPageNum === 1}
                        >
                          1
                        </PaginationLink>
                      </PaginationItem>
                    );

                    // Show ellipsis if current page is far from start
                    if (currentPageNum > 3) {
                      pages.push(
                        <PaginationItem key="ellipsis-start">
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }

                    // Show pages around current page
                    const startPage = Math.max(2, currentPageNum - 1);
                    const endPage = Math.min(totalPages - 1, currentPageNum + 1);

                    for (let i = startPage; i <= endPage; i++) {
                      if (i !== 1 && i !== totalPages) {
                        // Skip if already shown or will be shown
                        pages.push(
                          <PaginationItem key={i}>
                            <PaginationLink
                              className={cn(
                                "bg-white border-1 border-white-stroke size-10",
                                currentPageNum === i && "text-red border-red"
                              )}
                              onClick={() => handlePageChange(i - 1)}
                              isActive={currentPageNum === i}
                            >
                              {i}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      }
                    }

                    // Show ellipsis if current page is far from end
                    if (currentPageNum < totalPages - 2) {
                      pages.push(
                        <PaginationItem key="ellipsis-end">
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }

                    // Always show last page (if more than 1 page)
                    if (totalPages > 1) {
                      pages.push(
                        <PaginationItem key={totalPages}>
                          <PaginationLink
                            className={cn(
                              "bg-white border-1 border-white-stroke size-10",
                              currentPageNum === totalPages && "text-red border-red"
                            )}
                            onClick={() => handlePageChange(totalPages - 1)}
                            isActive={currentPageNum === totalPages}
                          >
                            {totalPages}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    }

                    return pages;
                  })()}

                  <PaginationItem>
                    <PaginationNext
                      className={cn(
                        "font-medium size-10 text-light-gray",
                        currentPage &&
                          currentPage < totalPages &&
                          "bg-white border-1 border-white-stroke"
                      )}
                      onClick={handleNextPage}
                      isActive={Boolean(currentPage && currentPage < totalPages)}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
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
