import { ADMIN_ERROR_MESSAGE } from "@admin/server/message/error/admin";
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
export function DeactivateAdminDialog({ user, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: update, isPending } = api.admin.update.useMutation({
    onSuccess: () => {
      toast.success("Admin user deactivated successfully");
      utils.admin.list.invalidate(undefined, { refetchType: "all" });
      utils.admin.getById.invalidate({ id: user.id }, { refetchType: "all" });
    },
    onError: (error) => {
      if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
        toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to deactivate admin user");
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
          <DialogTitle>Deactivate Admin User</DialogTitle>
          <DialogDescription>
            You are about to deactivate Admin user <span className="font-medium">{user.name}</span>.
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

export function ActivateAdminDialog({ user, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: update, isPending } = api.admin.update.useMutation({
    onSuccess: () => {
      toast.success("Admin user activated successfully");
      utils.admin.list.invalidate(undefined, { refetchType: "all" });
      utils.admin.getById.invalidate({ id: user.id }, { refetchType: "all" });
    },
    onError: (error) => {
      if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
        toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to activate admin user");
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
          <DialogTitle>Reactivate Admin User</DialogTitle>
          <DialogDescription>
            You are about to reactivate Admin user <span className="font-medium">{user.name}</span>.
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

  const { mutate: resendInvitation, isPending } = api.admin.resendInvitation.useMutation({
    onSuccess: () => {
      toast.success("Invitation sent successfully");
      utils.admin.list.invalidate();
      utils.admin.getById.invalidate({ id: user.id }, { refetchType: "all" });
    },
    onError: (error) => {
      if (error.message === ADMIN_ERROR_MESSAGE.UserAlreadyConfirmed) {
        toast.error("User already confirmed");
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
            You are about to resend invitation to Admin user{" "}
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
