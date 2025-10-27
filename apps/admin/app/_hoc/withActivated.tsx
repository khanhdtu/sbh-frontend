import { ComponentType } from "react";

import { useIsUserActivated } from "../_hooks/session";

export function withActivated<P extends object>(WrappedComponent: ComponentType<P>) {
  return function WithActivatedComponent(props: P) {
    const isActivated = useIsUserActivated();

    if (!isActivated) {
      return null;
    }

    return <WrappedComponent {...props} />;
  };
}
