import { api } from "@admin/trpc/react";
import { Beverage } from "@workspace/schemas/menu/beverage";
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

type PropsListMenuBeverage = {
  beverage: Beverage;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type PropsMenuItem = {
  menuItem?: Beverage["menuItems"][number];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
};

export function ActivateBeverageDialog({ beverage, open, onOpenChange }: PropsListMenuBeverage) {
  const utils = api.useUtils();

  const { mutate: updateMenuBeverageStatus, isPending } =
    api.menusBeverage.update_status.useMutation({
      onSuccess: () => {
        toast.success("Menu Beverage updated successfully");
        utils.menusBeverage.list.invalidate();
        utils.menusBeverage.getById.invalidate(
          { documentId: beverage.documentId },
          { refetchType: "all" }
        );
      },
      onError: () => {
        toast.error("Failed to activate menu");
      },
      onSettled: () => {
        onOpenChange(false);
      },
    });

  const handleReactivate = () => {
    updateMenuBeverageStatus({
      documentId: beverage.documentId,
      menuStatus: "ACTIVATED",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Activate Menu</DialogTitle>
          <DialogDescription>
            You are about to reactivate Menu Beverage{" "}
            <span className="font-medium">{beverage.menuName}</span>.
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

export function DeactivateBeverageDialog({ beverage, open, onOpenChange }: PropsListMenuBeverage) {
  const utils = api.useUtils();

  const { mutate: updateMenuBeverageStatus, isPending } =
    api.menusBeverage.update_status.useMutation({
      onSuccess: () => {
        toast.success("Menu Beverage updated successfully");
        utils.menusBeverage.list.invalidate();
        utils.menusBeverage.getById.invalidate(
          { documentId: beverage.documentId },
          { refetchType: "all" }
        );
      },
      onError: () => {
        toast.error("Failed to deactivate menu");
      },
      onSettled: () => {
        onOpenChange(false);
      },
    });

  const handleDeactivate = () => {
    updateMenuBeverageStatus({
      documentId: beverage.documentId,
      menuStatus: "DEACTIVATED",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Menu</DialogTitle>
          <DialogDescription>
            You are about to deactivate Menu Beverage{" "}
            <span className="font-medium">{beverage.menuName}</span>.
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

export function DeleteBeverageDialog({ menuItem, open, onOpenChange, onDelete }: PropsMenuItem) {
  const handleDeleteMenuItem = () => {
    onDelete();
    toast.success("Item has been removed");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Menu item</DialogTitle>
          <DialogDescription>
            You are about to delete Menu item <span className="font-medium">{menuItem?.name}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton onClick={handleDeleteMenuItem}>Delete</LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
