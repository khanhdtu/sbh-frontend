import { useSearchParams } from "next/navigation";
import { ComponentType } from "react";

import CreateBooking from "../create/page";
import UpdateBooking from "../update/page";

// HOC to check mode and conditionally render UpdateBooking component
export function withSuitedMode<T extends object>(WrappedComponent: ComponentType<T>) {
  return function SuitedModeCheckComponent(props: T | any) {
    const searchParams = useSearchParams();
    const mode = searchParams.get("mode");

    // If mode is "view", bypass and render the original component
    if (mode === "view") {
      return <WrappedComponent {...props} />;
    }

    // If mode is "update", render UpdateBooking component
    if (mode === "update") {
      return <UpdateBooking {...props} params={props.params} />;
    }

    // If mode is "create", render CreateBooking component
    if (mode === "create") {
      return <CreateBooking />;
    }

    // Default case: render the original component
    return <WrappedComponent {...props} />;
  };
}
