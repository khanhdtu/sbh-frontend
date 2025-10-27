import { api } from "@admin/trpc/react";
import { CustomWharf } from "@workspace/schemas/wharf";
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
  customWharf: CustomWharf;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};
export function RemoveCustomWharfDialog({ customWharf, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: removeCustomWharf, isPending } = api.wharves.delete.useMutation({
    onSuccess: () => {
      toast.success("Wharf removed successfully");
      utils.wharves.getById.invalidate(
        { documentId: customWharf.documentId },
        { refetchType: "all" }
      );
      utils.wharves.list.invalidate(undefined, {
        refetchType: "all",
      });
    },
    onError: () => {
      toast.error("Failed to remove wharf");
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleDeactivate = () => {
    removeCustomWharf({
      documentId: customWharf.documentId,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove Wharf</DialogTitle>
          <DialogDescription>
            You are about to Remove Wharf{" "}
            <span className="font-medium">{customWharf.displayName}</span>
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
