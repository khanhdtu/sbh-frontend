import { useEffect, useState } from "react";

const breakpoints = {
  0: "xs",
  640: "sm",
  768: "md",
  1024: "lg",
  1280: "xl",
  1536: "2xl",
};

const getBreakpoint = (width: number) => {
  if (width <= 640) return breakpoints[0];
  if (width <= 768) return breakpoints[640];
  if (width <= 1024) return breakpoints[768];
  if (width <= 1280) return breakpoints[1024];
  if (width <= 1536) return breakpoints[1280];
  return breakpoints[1536];
};

export const useMediaQuery = () => {
  const [breakpoint, setBreakpoint] = useState(getBreakpoint(window.innerWidth));

  useEffect(() => {
    const handleResize = () => {
      setBreakpoint(getBreakpoint(window.innerWidth));
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return {
    isXs: breakpoint === "xs",
    isSm: breakpoint === "sm",
    isMd: breakpoint === "md",
    isLg: breakpoint === "lg",
    isXl: breakpoint === "xl",
    is2xl: breakpoint === "2xl",
  };
};
