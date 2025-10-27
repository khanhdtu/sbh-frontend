import { api } from "@admin/trpc/react";
import { Promotion } from "@workspace/schemas/promotion";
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
  promotion: Promotion;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ActivatePromotionDialog({ promotion, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: updatePromotionStatus, isPending } = api.promotion.update_status.useMutation({
    onSuccess: () => {
      utils.promotion.list.invalidate();
      utils.promotion.getById.invalidate(
        { documentId: promotion.documentId },
        { refetchType: "all" }
      );
    },
    onError: () => {
      toast.error("Failed to activate promotion");
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleReactivate = () => {
    updatePromotionStatus({
      documentId: promotion.documentId,
      promotion_status: "activated",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Promotion</DialogTitle>
          <DialogDescription>
            You are about to reactivate Promotion{" "}
            <span className="font-medium">{promotion.promotion_name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleReactivate}>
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

export function DeactivatePromotionDialog({ promotion, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: updatePromotionStatus, isPending } = api.promotion.update_status.useMutation({
    onSuccess: () => {
      utils.promotion.list.invalidate();
      utils.promotion.getById.invalidate(
        { documentId: promotion.documentId },
        { refetchType: "all" }
      );
    },
    onError: () => {
      toast.error("Failed to deactivate promotion");
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleDeactivate = () => {
    updatePromotionStatus({
      documentId: promotion.documentId,
      promotion_status: "deactivated",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Promotion</DialogTitle>
          <DialogDescription>
            You are about to deactivate Promotion{" "}
            <span className="font-medium">{promotion.promotion_name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleDeactivate}>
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
