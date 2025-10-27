import { api } from "@admin/trpc/react";
import { EventHoliday } from "@workspace/schemas/event-holiday";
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
import { format } from "date-fns";
import { toast } from "sonner";

type Props = {
  event: EventHoliday;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};
export function RemoveEventHolidayDialog({ event, open, onOpenChange }: Props) {
  const utils = api.useUtils();

  const { mutate: removeEvent, isPending } = api.eventHoliday.delete.useMutation({
    onSuccess: () => {
      toast.success("Event removed successfully");
      utils.eventHoliday.getById.invalidate(
        { documentId: event.documentId },
        { refetchType: "all" }
      );
      utils.eventHoliday.list.invalidate(undefined, {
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
            You are about to Remove Event <span className="font-medium">{event.name || ""}</span>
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

//delete date time
type DateTimeItem = {
  startDate: Date | string;
  endDate: Date | string;
};

type PropsDateTime = {
  dateTime?: DateTimeItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
};

export function DeleteDateTimeDialog({ dateTime, open, onOpenChange, onDelete }: PropsDateTime) {
  const handleDelete = () => {
    onDelete();
    toast.success("DateTime has been removed");
    onOpenChange(false);
  };

  const formattedStart = dateTime?.startDate
    ? format(new Date(dateTime.startDate), "MMM dd yyyy")
    : "-";
  const formattedEnd = dateTime?.endDate ? format(new Date(dateTime.endDate), "MMM dd yyyy") : "-";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Date(s)</DialogTitle>
          <DialogDescription>
            You are about to delete Date(s):{" "}
            <span className="font-medium">
              {formattedStart} - {formattedEnd}
            </span>
            .
            <br />
            Are you sure you want to continue?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <LoadingButton onClick={handleDelete}>Delete</LoadingButton>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
