"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-right"
      className="toaster group"
      toastOptions={{
        classNames: {
          error:
            "bg-validation-negative flex items-center gap-2 rounded-md px-6 py-4 font-sans text-white",
          success:
            "bg-validation-positive flex items-center gap-2 rounded-md px-6 py-4 font-sans text-white",
          // warning: "flex items-center gap-2 bg-validation-warning px-6 py-4 rounded-md text-white",
          // info: "flex items-center gap-2 bg-validation-info px-6 py-4 rounded-md text-white",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
