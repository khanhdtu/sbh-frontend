import { UpdateMenuItem } from "@admin/server/api/schemas/menu-item";
import { api } from "@admin/trpc/react";
import { CateringMenu } from "@workspace/schemas/catering-menu";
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

interface PropsListCateringMenu {
  cateringMenu: CateringMenu;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface PropsMenuItem {
  menuItem?: UpdateMenuItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: (idOrIndex: string | number) => void;
}

export function ActivateCateringMenuDialog(props: PropsListCateringMenu) {
  const { cateringMenu, open, onOpenChange } = props;
  const utils = api.useUtils();

  const { mutate: updateCateringMenuStatus, isPending } = api.cateringMenu.updateStatus.useMutation(
    {
      onSuccess: () => {
        utils.cateringMenu.getList.invalidate();
        utils.cateringMenu.getById.invalidate(
          { documentId: cateringMenu.documentId },
          { refetchType: "all" }
        );
        toast.success("Catering Menu has been activated");
      },
      onError: () => {
        toast.error("Failed to activate Catering Menu");
      },
      onSettled: () => {
        onOpenChange(false);
      },
    }
  );

  function handleReactivate() {
    updateCateringMenuStatus({
      documentId: cateringMenu.documentId,
      menuStatus: "ACTIVATED",
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Menu</DialogTitle>
          <DialogDescription>
            You are about to reactivate Catering Menu{" "}
            <span className="font-medium">{cateringMenu.menuName}</span>
            .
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

export function DeactivateCateringMenuDialog(props: PropsListCateringMenu) {
  const { cateringMenu, open, onOpenChange } = props;
  const utils = api.useUtils();

  const { mutate: updateCateringMenuStatus, isPending } = api.cateringMenu.updateStatus.useMutation(
    {
      onSuccess: () => {
        utils.cateringMenu.getList.invalidate();
        utils.cateringMenu.getById.invalidate(
          { documentId: cateringMenu.documentId },
          { refetchType: "all" }
        );
        toast.success("Catering Menu has been deactivated");
      },
      onError: () => {
        toast.error("Failed to deactivate Catering Menu");
      },
      onSettled: () => {
        onOpenChange(false);
      },
    }
  );

  function handleDeactivate() {
    updateCateringMenuStatus({
      documentId: cateringMenu.documentId,
      menuStatus: "DEACTIVATED",
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deactivate Menu</DialogTitle>
          <DialogDescription>
            You are about to deactivate Catering Menu{" "}
            <span className="font-medium">{cateringMenu.menuName}</span>.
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

export function DeleteCateringMenuDialog({
  menuItem,
  open,
  onOpenChange,
  onDelete,
}: PropsMenuItem) {
  const { mutate: deleteMenuItem, isPending } = api.menuItem.delete.useMutation({
    onSuccess: () => {
      onDelete(menuItem?.documentId || "");
      toast.success("Items has removed");
    },
    onError: () => {
      toast.error("Failed to deactivate menu");
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  function handleDeleteMenuItem() {
    deleteMenuItem({
      documentId: menuItem?.documentId,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Menu item</DialogTitle>
          <DialogDescription>
            You are about to delete Menu item{" "}
            <span className="font-medium">{menuItem?.itemName}</span>.
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton isLoading={isPending} onClick={handleDeleteMenuItem}>
            Delete
          </LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
