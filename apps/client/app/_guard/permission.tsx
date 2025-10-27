import { memo } from "react";

import { useHasPermissions } from "../_hooks/session";
import { PermissionRequirements } from "../_types/permission";

type Props = {
  requirement: PermissionRequirements;
  children: React.ReactNode;
  fallback?: React.ReactNode;
};

function PermissionGuard({ requirement, children, fallback }: Props) {
  const { hasPermission, isLoading } = useHasPermissions(requirement);

  if (isLoading) {
    return undefined;
  }

  if (!hasPermission) {
    return fallback;
  }

  return children;
}

const MemoizedPermissionGuard = memo(PermissionGuard);
MemoizedPermissionGuard.displayName = "PermissionGuard";
export default MemoizedPermissionGuard;
