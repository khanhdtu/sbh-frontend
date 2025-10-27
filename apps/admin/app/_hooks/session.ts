import { api } from "@admin/trpc/react";
import { useQueryClient } from "@tanstack/react-query";
import { TRPCClientError } from "@trpc/react-query";
import { User } from "@workspace/schemas/user";
import { useRouter } from "next/navigation";

import { PermissionRequirements } from "../_types/permission";

export const useToken = (): string | undefined => {
  const { data: token } = api.auth.getTokenSession.useQuery(undefined, {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: (failureCount, error) => {
      if (error instanceof TRPCClientError) {
        if (error.message === "UNAUTHORIZED") {
          return false;
        }
      }
      return failureCount < 3;
    },
  });
  return token;
};

export const useUser = (): { user: User | undefined; isLoading: boolean } => {
  const { data: user, isLoading } = api.user.me.useQuery(undefined, {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
  return { user, isLoading };
};

export const useIsUserActivated = (): boolean => {
  const { user } = useUser();
  return user?.activated ?? false;
};

export const useUserPermissions = (): Set<string> => {
  const { user } = useUser();
  return new Set(user?.role?.permissions?.map((p) => p.action) ?? []);
};
export const useHasPermissions = (requirements: PermissionRequirements) => {
  const { user, isLoading } = useUser();

  if (!user) return { hasPermission: false, isLoading };

  if (requirements.type === "role") {
    const userRole = user.role?.type || user.role?.name;
    return { hasPermission: requirements.roles.includes(userRole), isLoading };
  }

  // all | any
  const userPermissions = new Set(user.role?.permissions?.map((p) => p.action) ?? []);
  if (requirements.type === "all") {
    return {
      hasPermission: requirements.permissions.every((p) => userPermissions.has(p)),
      isLoading,
    };
  }
  return { hasPermission: requirements.permissions.some((p) => userPermissions.has(p)), isLoading };
};

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate: logout } = api.auth.logout.useMutation({
    onSuccess: () => {
      queryClient.clear();
      router.replace("/login");
    },
  });

  return logout;
};
