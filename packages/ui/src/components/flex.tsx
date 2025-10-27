'use client'

import { cn } from "@workspace/ui/lib/utils";

type FlexProps = {
  children: React.ReactNode;
  className?: string;
  ref?: any;
}

function Row({ children, className, ref }: FlexProps) {
  return <div className={cn("flex", className)} ref={ref}>{children}</div>;
}

function Column({ children, className, ref }: FlexProps) {
  return <div className={cn("flex flex-col", className)} ref={ref}>{children}</div>;
}

export { Row, Column };
