import { withActivated } from "@admin/app/_hoc/withActivated";
import { EventHoliday } from "@workspace/schemas/event-holiday";
import { Button } from "@workspace/ui/components/button";
import { SquarePen, Trash2 } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { RemoveEventHolidayDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  event: EventHoliday;
};

export const EventHolidayAction = withActivated(({ event }: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <RemoveEventHolidayDialog event={event} open={open} onOpenChange={setOpen} />
      <div className="flex items-center gap-7">
        <Button variant="table" size="table" onClick={() => setOpen(true)}>
          <Trash2 className="h-4 w-4" />
          <span className="text-neutral-gray font-normal">Remove</span>
        </Button>

        <Link href={`/event-holiday/${event.documentId}/edit`}>
          <Button variant="table" size="table">
            <SquarePen className="h-4 w-4" />
            <span className="">Edit</span>
          </Button>
        </Link>
      </div>
    </>
  );
});
