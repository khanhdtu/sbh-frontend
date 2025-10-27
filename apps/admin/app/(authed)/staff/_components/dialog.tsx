import { api } from "@admin/trpc/react";
import { Staff } from "@workspace/schemas/staff";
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
  staff: Staff;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function RemoveStaffDialog({ staff, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: removeStaff, isPending } = api.staff.delete.useMutation({
    onSuccess: () => {
      toast.success("Staff removed successfully");
      utils.staff.getById.invalidate({ documentId: staff.documentId }, { refetchType: "all" });
      utils.staff.list.invalidate(undefined, {
        refetchType: "all",
      });
    },
    onError: () => {
      toast.error("Failed to remove staff");
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleDeactivate = () => {
    removeStaff({
      documentId: staff.documentId,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove Staff</DialogTitle>
          <DialogDescription>
            You are about to Remove Staff <span className="font-medium">{staff.name}</span>
            .
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleDeactivate}>
            Remove
          </LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ActivateStaffDialog({ staff, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: updateStaffStatus, isPending } = api.staff.update_status.useMutation({
    onSuccess: () => {
      toast.success("Staff reactivate successfully");
      utils.staff.list.invalidate();
      utils.staff.getById.invalidate({ documentId: staff.documentId }, { refetchType: "all" });
    },
    onError: () => {
      toast.error("Failed to reactivate staff");
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleReactivate = () => {
    updateStaffStatus({
      documentId: staff.documentId,
      isActive: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reactivate Staff</DialogTitle>
          <DialogDescription>
            You are about to reactivate Staff <span className="font-medium">{staff.name}</span>.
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

export function DeactivateStaffDialog({ staff, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: updateStaffStatus, isPending } = api.staff.update_status.useMutation({
    onSuccess: () => {
      toast.success("Staff deactivate successfully");
      utils.staff.list.invalidate();
      utils.staff.getById.invalidate({ documentId: staff.documentId }, { refetchType: "all" });
    },
    onError: () => {
      toast.error("Failed to deactivate staff");
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleDeactivate = () => {
    updateStaffStatus({
      documentId: staff.documentId,
      isActive: false,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Staff</DialogTitle>
          <DialogDescription>
            You are about to deactivate Staff <span className="font-medium">{staff.name}</span>.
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
