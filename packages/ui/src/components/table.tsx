"use client";

import { cn } from "@workspace/ui/lib/utils";
import { VariantProps, cva } from "class-variance-authority";
import * as React from "react";

type TableProps = React.ComponentProps<"table"> & {
  containerClassName?: string;
};

function Table({ className, containerClassName, ...props }: TableProps) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        "border-table-divider border-1 relative max-h-full w-full overflow-x-auto rounded-xl",
        containerClassName
      )}
    >
      <table data-slot="table" className={cn("w-full caption-bottom", className)} {...props} />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={className} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" className={cn("font-medium", className)} {...props} />;
}

function TableRow({
  ignoreHover,
  className,
  ...props
}: React.ComponentProps<"tr"> & { ignoreHover?: boolean }) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-table-divider border-b transition-colors",
        !ignoreHover && "hover:bg-black/10",
        className
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "text-table-text-secondary border-table-divider border-r-1 h-10 whitespace-nowrap px-2 text-start align-middle text-xs font-medium last:border-r-0 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] uppercase",
        className
      )}
      {...props}
    />
  );
}

const tableCellVariants = cva(
  "border-table-divider border-r-1 whitespace-nowrap border-b-0 p-4 text-start align-middle text-base last:border-r-0 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
  {
    variants: {
      variant: {
        primary: "text-table-text-primary",
        secondary: "text-table-text-secondary ",
      },
      size: {
        medium: "font-medium",
        normal: "font-normal",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "normal",
    },
  }
);

export interface TableCellProps
  extends React.ComponentProps<"td">,
    VariantProps<typeof tableCellVariants> {
  asChild?: boolean;
}

function TableCell({ className, variant, size, ...props }: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      className={cn(tableCellVariants({ variant, size }), className)}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      {...props}
    />
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };
