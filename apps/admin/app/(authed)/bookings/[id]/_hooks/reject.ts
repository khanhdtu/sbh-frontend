import { api } from "@admin/trpc/react";
import { toast } from "sonner";

interface UseRejectOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface UseRejectReturn {
  rejectExtra: (bookingId: string, extraId: string, providerId: string) => void;
  isLoading: boolean;
  error: Error | null;
}

export function useReject(options: UseRejectOptions = {}): UseRejectReturn {
  const { onSuccess, onError } = options;
  const utils = api.useUtils();
  const rejectMutation = api.booking.rejectExtra.useMutation({
    onSuccess: () => {
      utils.booking.getById.invalidate();
      utils.booking.getExtraApprovedStatuses.invalidate();
      toast.success("Extra service rejected successfully!");
      onSuccess?.();
    },
    onError: (error: any) => {
      let errorMessage = "Failed to reject extra service";

      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      }

      toast.error(errorMessage);
      onError?.(error);
    },
  });

  const rejectExtra = (bookingId: string, extraId: string, providerId: string) => {
    rejectMutation.mutate({
      bookingId,
      extraId,
      providerId,
    });
  };

  return {
    rejectExtra,
    isLoading: rejectMutation.isPending,
    error: rejectMutation.error as Error | null,
  };
}
