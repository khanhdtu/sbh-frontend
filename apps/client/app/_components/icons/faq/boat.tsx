import type { SVGProps } from "react";

export function BoatIcon(props: SVGProps<SVGSVGElement>) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: safe
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.16995 19C3.58018 20.1652 4.68821 21 6.00012 21H18.9999C20.3057 21 21.4166 20.1637 21.8288 19H3.16995ZM13 18H22.9048H23C23 20.2046 21.2094 22 19.0006 22H5.99937C3.79045 22 2 20.2091 2 18H2.09524H12V3H13V18ZM23 17H14V8L23 17ZM20.5 16H15V10.5L20.5 16ZM5 8.5C2 13.5 2 17 2 17H11C11 17 10 15.5 10 11C10 6.5 11 3 11 3C11 3 8 3.5 5 8.5ZM5.39679 9.80902C3.10001 14.1685 3.10001 16 3.10001 16H9.60001C9.60001 16 9 14.1913 9 11C9 7.80872 9.60001 4.77173 9.60001 4.77173C9.60001 4.77173 7.35965 6.08334 5.39679 9.80902Z"
      />
    </svg>
  );
}
