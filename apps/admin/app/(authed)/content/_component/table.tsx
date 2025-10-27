import { getEventName } from "@admin/app/utils/event";
import { AllowedSortField } from "@admin/server/api/schemas/content/content";
import { api } from "@admin/trpc/react";
import { createColumnHelper } from "@tanstack/react-table";
import { Content, ContentType, EventHoliday, PageMap, PageType } from "@workspace/schemas/content";
import { DataTable } from "@workspace/ui/components/data-table";
import { ContentStatus } from "@workspace/ui/components/status";
import { useTable } from "@workspace/ui/hooks/use-table";
import { format } from "date-fns";
import { ComponentPropsWithRef, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";

import { useContentType } from "../_hooks/content-type";
import { useContentTableStore } from "../_store/content-provider";
import WithActivatedContentAction from "./action";

const col = createColumnHelper<Content>();

// Create a proper React component for the status cell
function StatusCell({ content }: { content: Content }) {
  const [type] = useContentType();
  return (
    <div className="flex items-center justify-between">
      {content.isHidden ? (
        <ContentStatus status="hidden" />
      ) : (
        <ContentStatus status={content.state} />
      )}
      <WithActivatedContentAction content={content} type={type} />
    </div>
  );
}

export const contentColumns = [
  col.accessor("releasedAt", {
    header: "Publish At",
    cell: ({ getValue }) => {
      return getValue() ? format(getValue() as Date, "MMM dd yyyy - hh:mm a") : "-";
    },
  }),
  col.accessor("updatedAt", {
    header: "Last Modified At",
    cell: ({ getValue }) => {
      return getValue() ? format(getValue(), "MMM dd yyyy - hh:mm a") : "-";
    },
  }),
  col.accessor("lastEditedBy.name", {
    header: "Last Modified By",
    id: "last_edited_by",
  }),
  col.accessor("createdAt", {
    header: "Created At",
    cell: ({ getValue }) => {
      return getValue() ? format(getValue(), "MMM dd yyyy - hh:mm a") : "-";
    },
  }),
  col.display({
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusCell content={row.original} />,
  }),
];

type Props = ComponentPropsWithRef<"div"> & {
  type: ContentType;
};

export default function ContentTable({ className, type, ...props }: Props) {
  const queryParams = useContentTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );

  const columns = useMemo(() => {
    if (type === "blog") {
      return [
        col.accessor("blogPost.title", {
          header: "Title",
          id: "blog_title",
        }),
        ...contentColumns,
      ];
    }
    if (type === "vessel") {
      return [
        col.accessor("vesselPost.vessel.vesselName", {
          header: "Vessel Name",
          id: "vessel_name",
        }),
        ...contentColumns,
      ];
    }
    if (type === "service") {
      return [
        col.accessor("servicePost.extra.extra_name", {
          header: "Service Name",
          id: "service_name",
        }),
        ...contentColumns,
      ];
    }
    if (type === "event") {
      return [
        col.display({
          header: "Event Name",
          id: "event_name",
          cell: ({ row }) => {
            const getEvent = (event: EventHoliday | undefined) => {
              if (!event) return "";
              return getEventName(event.name ?? "");
            };
            return getEvent(row.original.eventPost?.event);
          },
        }),
        ...contentColumns,
      ];
    }
    if (type === "other") {
      return [
        col.accessor("otherPost.type", {
          id: "other_type",
          header: "Type",
          cell: ({ getValue }) => {
            return PageMap[getValue() as PageType] ?? "-";
          },
        }),
        ...contentColumns,
      ];
    }
    return contentColumns;
  }, [type]);

  const { data, isLoading, error } = api.content.list.useQuery(queryParams);

  const memoData = useMemo(() => data?.data ?? [], [data]);

  const { table } = useTable({
    data: memoData,
    columns: columns,
    total: data?.meta?.pagination?.total ?? 0,
    pagination: {
      pagination: {
        pageIndex: queryParams.pagination.pageIndex,
        pageSize: queryParams.pagination.pageSize,
      },
      setPagination: ({ pageIndex, pageSize }) => {
        queryParams.setPagination({ pageIndex, pageSize });
      },
    },
    sorting: {
      sorting: queryParams.sort
        ? [
            {
              id: queryParams.sort.sortBy,
              desc: queryParams.sort.sortOrder === "desc",
            },
          ]
        : [],
      setSorting: (sorting) => {
        if (sorting.length > 0) {
          queryParams.setSort({
            sortBy: sorting[0].id as keyof AllowedSortField,
            sortOrder: sorting[0].desc ? "desc" : "asc",
          });
        } else {
          queryParams.setSort(undefined);
        }
      },
    },
  });

  useEffect(() => {
    if (error) {
      toast.error("Failed to load content");
    }
  }, [error]);

  return (
    <DataTable
      className={className}
      stickyHeader
      table={table}
      isLoading={isLoading}
      isDisabledRow={(row) => row.original.isHidden}
      {...props}
    />
  );
}
