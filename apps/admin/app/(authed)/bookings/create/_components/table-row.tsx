import { cn } from "@workspace/ui/lib/utils";
import { TableRow as BaseTableRow } from "@workspace/ui/components/table";

interface CustomTableRowProps {
    isDisabled?: boolean;
    children: React.ReactNode;
    className?: string;
  }
  
export function TableRow({ isDisabled = false, children, className, ...props }: CustomTableRowProps & React.ComponentProps<typeof BaseTableRow>) {
    return (
      <BaseTableRow
        className={cn(
          isDisabled && "opacity-50 pointer-events-none select-none",
          className
        )}
        {...props}
      >
        {children}
      </BaseTableRow>
    );
}
