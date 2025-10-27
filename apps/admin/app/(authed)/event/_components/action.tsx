import { withActivated } from "@admin/app/_hoc/withActivated";
import { CommonCode } from "@workspace/schemas/common-code";
import { Event } from "@workspace/schemas/event";
import { Button } from "@workspace/ui/components/button";
import { SquarePen, Trash2 } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { RemoveEventDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  event: Event;
  holidayTypes?: CommonCode[];
  eventTypes?: CommonCode[];
};

export const EventAction = withActivated(({ event, holidayTypes, eventTypes }: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <RemoveEventDialog
        event={event}
        open={open}
        onOpenChange={setOpen}
        holidayTypes={holidayTypes}
        eventTypes={eventTypes}
      />
      <div className="flex items-center gap-7">
        <Button variant="table" size="table" onClick={() => setOpen(true)}>
          <Trash2 className="h-4 w-4" />
          <span className="text-neutral-gray font-normal">Remove</span>
        </Button>

        <Link href={`/event/${event.documentId}/edit`}>
          <Button variant="table" size="table">
            <SquarePen className="h-4 w-4" />
            <span className="">Edit</span>
          </Button>
        </Link>
      </div>
    </>
  );
});
