import { api } from "@admin/trpc/react";
import { CommonCode } from "@workspace/schemas/common-code";
import { Event } from "@workspace/schemas/event";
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
  event: Event;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  holidayTypes?: CommonCode[];
  eventTypes?: CommonCode[];
};
export function RemoveEventDialog({ event, open, onOpenChange, holidayTypes, eventTypes }: Props) {
  const utils = api.useUtils();

  const { mutate: removeEvent, isPending } = api.event.delete.useMutation({
    onSuccess: () => {
      toast.success("Event removed successfully");
      utils.event.getById.invalidate({ documentId: event.documentId }, { refetchType: "all" });
      utils.event.list.invalidate(undefined, {
        refetchType: "all",
      });
    },
    onError: () => {
      toast.error("Failed to remove event");
    },
    onSettled: () => {
      onOpenChange(false);
    },
  });

  const handleDeactivate = () => {
    removeEvent({
      documentId: event.documentId,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove Event/Public Holiday</DialogTitle>
          <DialogDescription>
            You are about to Remove Event{" "}
            <span className="font-medium">
              {" "}
              {eventTypes?.find((e) => e.key === event.type)?.value ||
                holidayTypes?.find((h) => h.key === event.type)?.value ||
                event.type}
            </span>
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
