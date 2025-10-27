"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { cn } from "@workspace/ui/lib/utils";
import { ComponentProps, ReactNode } from "react";
import { ControllerProps, FieldPath, FieldValues } from "react-hook-form";

const FormGrid = ({ children, className, ...props }: ComponentProps<"form">) => {
  return (
    <form className={cn("grid-form", className)} {...props}>
      {children}
    </form>
  );
};

type FormFieldProps = {
  label: ReactNode;
  children: ReactNode;
  className?: string;
};

const HorizontalFieldLayout = ({ label, children, className }: FormFieldProps) => {
  return (
    <div>
      <FormItem className={cn("grid-form", className)}>
        <FormLabel>{label}</FormLabel>
      </FormItem>
    </div>
  );
};

export { FormGrid };
