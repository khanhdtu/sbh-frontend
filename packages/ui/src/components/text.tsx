'use client';

import { cn } from "@workspace/ui/lib/utils";

type TextProps = {
  value?: string;
  children?: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl";
  dangerouslySetInnerHTML?: boolean;
}

function Text({ children, value, className, size = "md", dangerouslySetInnerHTML = false }: TextProps) {
  const sizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
    xl: "text-xl",
    "2xl": "text-2xl",
    "3xl": "text-3xl",
    "4xl": "text-4xl",
    "5xl": "text-5xl",
    "6xl": "text-6xl"
  };

  if (dangerouslySetInnerHTML) {
    return <span className={cn(sizeClasses[size], className)} dangerouslySetInnerHTML={{ __html: value || "" }} />;
  }

  return <span className={cn(sizeClasses[size], className)}>{children ? children : value}</span>;
}

export { Text };
