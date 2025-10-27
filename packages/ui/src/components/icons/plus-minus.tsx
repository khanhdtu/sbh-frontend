import { type SVGProps } from "react";

export function PlusMinusIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {/* Plus sign on top - vertical line */}
      <line x1="12" y1="3" x2="12" y2="13" />
      {/* Plus sign on top - horizontal line */}
      <line x1="6" y1="8" x2="18" y2="8" />
      {/* Minus sign on bottom */}
      <line x1="6" y1="18" x2="18" y2="18" />
    </svg>
  );
}
