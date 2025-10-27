import { ComponentType } from "react";

import { useIsUserActivated } from "../_hooks/session";

export function withActivatedForm<P extends object>(WrappedComponent: ComponentType<P>) {
  return function WithActivatedFormComponent(props: P) {
    const isActivated = useIsUserActivated();

    return <WrappedComponent {...props} isActivated={isActivated} />;
  };
}
