import { api } from "@admin/trpc/react";
import { toast } from "sonner";

interface UseApproveOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseApproveReturn {
  approveExtra: (bookingId: string, extraId: string, providerId: string) => void;
  isLoading: boolean;
  error: Error | null;
}

export function useApprove(options: UseApproveOptions = {}): UseApproveReturn {
  const { onSuccess, onError } = options;
  const utils = api.useUtils();
  const approveMutation = api.booking.approveExtra.useMutation({
    onSuccess: () => {
      utils.booking.getById.invalidate();
      utils.booking.getExtraApprovedStatuses.invalidate();
      toast.success("Extra service approved successfully!");
      onSuccess?.();
    },
    onError: (error: any) => {
      let errorMessage = "Failed to approve extra service";

      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      }

      toast.error(errorMessage);
      onError?.(error);
    },
  });

  const approveExtra = (bookingId: string, extraId: string, providerId: string) => {
    approveMutation.mutate({
      bookingId,
      extraId,
      providerId,
    });
  };

  return {
    approveExtra,
    isLoading: approveMutation.isPending,
    error: approveMutation.error as Error | null,
  };
}
