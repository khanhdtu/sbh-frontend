import { EXTRA_ERROR_MESSAGE } from "@admin/server/message/error/extra";
import { api } from "@admin/trpc/react";
import { Extra, extraStatusSchema } from "@workspace/schemas/extra";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { toast } from "sonner";

type Props = {
  extra: Extra;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};
export function DeactivateExtraDialog({ extra, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: updateStatus, isPending: isUpdateStatusPending } =
    api.extra.updateStatus.useMutation({
      onSuccess: () => {
        toast.success("Extra deactivated successfully");
        utils.extra.list.invalidate(undefined, { refetchType: "all" });
        utils.extra.getById.invalidate({ documentId: extra.documentId }, { refetchType: "all" });
      },
      onError: (error) => {
        if (error.message && error.message in EXTRA_ERROR_MESSAGE) {
          toast.error(EXTRA_ERROR_MESSAGE[error.message as keyof typeof EXTRA_ERROR_MESSAGE]);
        } else {
          toast.error("Failed to deactivate extra");
        }
      },
      onSettled: () => {
        onOpenChange(false);
      },
    });

  const handleUpdateStatus = () => {
    if (extra) {
      const updatedData = {
        documentId: extra.documentId,
        extra_name: extra.extra_name,
        extra_status: extraStatusSchema.enum.deactivated,
        price_model: extra.price_model,
        price: extra.price.toString(),
      };
      updateStatus(updatedData);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Admin User</DialogTitle>
          <DialogDescription>
            You are about to deactivate Extra{" "}
            <span className="font-medium">{extra.extra_name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isUpdateStatusPending} onClick={handleUpdateStatus}>
            Deactivate
          </LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ActivateExtraDialog({ extra, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: updateStatus, isPending: isUpdateStatusPending } =
    api.extra.updateStatus.useMutation({
      onSuccess: () => {
        toast.success("Extra activated successfully");
        utils.extra.list.invalidate(undefined, { refetchType: "all" });
        utils.extra.getById.invalidate({ documentId: extra.documentId }, { refetchType: "all" });
      },
      onError: (error) => {
        if (error.message && error.message in EXTRA_ERROR_MESSAGE) {
          toast.error(EXTRA_ERROR_MESSAGE[error.message as keyof typeof EXTRA_ERROR_MESSAGE]);
        } else {
          toast.error("Failed to activate extra");
        }
      },
      onSettled: () => {
        onOpenChange(false);
      },
    });
  const handleUpdateStatus = () => {
    if (extra) {
      const updatedData = {
        documentId: extra.documentId,
        extra_name: extra.extra_name,
        extra_status: extraStatusSchema.enum.activated,
        price_model: extra.price_model,
        price: extra.price.toString(),
      };
      updateStatus(updatedData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reactivate Admin User</DialogTitle>
          <DialogDescription>
            You are about to reactivate Extra{" "}
            <span className="font-medium">{extra.extra_name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isUpdateStatusPending} onClick={handleUpdateStatus}>
            Activate
          </LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
