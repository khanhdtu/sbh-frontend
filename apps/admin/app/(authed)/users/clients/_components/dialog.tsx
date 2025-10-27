import { CLIENT_ERROR_MESSAGE } from "@admin/server/message/error/client";
import { api } from "@admin/trpc/react";
import { User } from "@workspace/schemas/user";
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
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};
export function DeactivateClientDialog({ user, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: update, isPending } = api.clientUser.update.useMutation({
    onSuccess: () => {
      toast.success("Client deactivated successfully");
      utils.clientUser.list.invalidate(undefined, { refetchType: "all" });
      utils.clientUser.getById.invalidate({ id: user.id }, { refetchType: "all" });
    },
    onError: (error) => {
      if (error.message && error.message in CLIENT_ERROR_MESSAGE) {
        toast.error(CLIENT_ERROR_MESSAGE[error.message as keyof typeof CLIENT_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to deactivate client user");
      }
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleDeactivate = () => {
    update({
      id: user.id,
      activated: false,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Client</DialogTitle>
          <DialogDescription>
            You are about to deactivate Client <span className="font-medium">{user.name}</span>.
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

export function ActivateClientDialog({ user, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: update, isPending } = api.clientUser.update.useMutation({
    onSuccess: () => {
      toast.success("Client user activated successfully");
      utils.clientUser.list.invalidate(undefined, { refetchType: "all" });
      utils.clientUser.getById.invalidate({ id: user.id }, { refetchType: "all" });
    },
    onError: (error) => {
      if (error.message && error.message in CLIENT_ERROR_MESSAGE) {
        toast.error(CLIENT_ERROR_MESSAGE[error.message as keyof typeof CLIENT_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to activate client user");
      }
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleActivate = () => {
    update({
      id: user.id,
      activated: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reactivate Client</DialogTitle>
          <DialogDescription>
            You are about to reactivate Client <span className="font-medium">{user.name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleActivate}>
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

export function ResendActivationEmailDialog({ user, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: resendInvitation, isPending } = api.clientUser.resendInvitation.useMutation({
    onSuccess: () => {
      toast.success("Invitation sent successfully");
      utils.clientUser.list.invalidate(undefined, { refetchType: "all" });
      utils.clientUser.getById.invalidate({ id: user.id }, { refetchType: "all" });
    },
    onError: (error) => {
      if (error.message && error.message in CLIENT_ERROR_MESSAGE) {
        toast.error(CLIENT_ERROR_MESSAGE[error.message as keyof typeof CLIENT_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to send invitation");
      }
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleResend = () => {
    resendInvitation({ id: user.id });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Resend Activation Email</DialogTitle>
          <DialogDescription>
            You are about to resend invitation to Client{" "}
            <span className="font-medium">{user.name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleResend}>
            Resend
          </LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
