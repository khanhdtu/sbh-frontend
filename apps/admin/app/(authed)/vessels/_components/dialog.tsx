import { VESSEL_ERROR_MESSAGE } from "@admin/server/message/error/vessel";
import { api } from "@admin/trpc/react";
import { VesselAndVesselPost } from "@workspace/schemas/vessel";
import { Button } from "@workspace/ui/components/button";
import { LoadingButton } from "@workspace/ui/components/button";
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
  vessel: VesselAndVesselPost;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
};
export function DeactivateVesselDialog({ vessel, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: updateStatus, isPending: isUpdateStatusPending } =
    api.vessel.updateStatus.useMutation({
      onSuccess: () => {
        toast.success("Vessel deactivated successfully");
        utils.vessel.list.invalidate(undefined, { refetchType: "all" });
        utils.vessel.getById.invalidate({ documentId: vessel.documentId }, { refetchType: "all" });
      },
      onError: (error) => {
        if (error.message && error.message in VESSEL_ERROR_MESSAGE) {
          toast.error(VESSEL_ERROR_MESSAGE[error.message as keyof typeof VESSEL_ERROR_MESSAGE]);
        } else {
          toast.error("Failed to deactivate vessel");
        }
      },
      onSettled: () => {
        onOpenChange(false);
      },
    });

  const handleDeactivate = () => {
    updateStatus({
      documentId: vessel.documentId,
      vesselStatus: "DEACTIVATED",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Vessel</DialogTitle>
          <DialogDescription>
            You are about to Deactivate Vessel{" "}
            <span className="font-medium">{vessel.vesselName}</span>
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <LoadingButton isLoading={isUpdateStatusPending} onClick={handleDeactivate}>
            Deactivate
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ActivateVesselDialog({ vessel, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: updateStatus, isPending: isUpdateStatusPending } =
    api.vessel.updateStatus.useMutation({
      onSuccess: () => {
        toast.success("Vessel activated successfully");
        utils.vessel.list.invalidate(undefined, { refetchType: "all" });
        utils.vessel.getById.invalidate({ documentId: vessel.documentId }, { refetchType: "all" });
      },
      onError: (error) => {
        if (error.message && error.message in VESSEL_ERROR_MESSAGE) {
          toast.error(VESSEL_ERROR_MESSAGE[error.message as keyof typeof VESSEL_ERROR_MESSAGE]);
        } else {
          toast.error("Failed to activate vessel");
        }
      },
      onSettled: () => {
        onOpenChange(false);
      },
    });

  const handleActivate = () => {
    updateStatus({
      documentId: vessel.documentId,
      vesselStatus: "ACTIVATED",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Activate Vessel</DialogTitle>
          <DialogDescription>
            You are about to Activate Vessel{" "}
            <span className="font-medium">{vessel.vesselName}</span>
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <LoadingButton isLoading={isUpdateStatusPending} onClick={handleActivate}>
            Activate
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DiscardVesselDialog({ vessel, open, onOpenChange, onSuccess }: Props) {
  const utils = api.useUtils();

  const { mutate: deleteVessel, isPending } = api.vessel.delete.useMutation({
    onSuccess: () => {
      toast.success("Vessel discarded successfully");
      utils.vessel.list.invalidate(undefined, { refetchType: "all" });
      onSuccess?.();
    },
    onError: (error) => {
      if (error.message && error.message in VESSEL_ERROR_MESSAGE) {
        toast.error(VESSEL_ERROR_MESSAGE[error.message as keyof typeof VESSEL_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to discard content");
      }
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleDiscard = () => {
    deleteVessel({
      documentId: vessel.documentId,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Discard Vessel</DialogTitle>
          <DialogDescription>
            You are about to discard Vessel <span className="font-medium">{vessel.vesselName}</span>
            .
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleDiscard}>
            Discard
          </LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
