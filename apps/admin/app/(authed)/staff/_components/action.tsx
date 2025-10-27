import { withActivated } from "@admin/app/_hoc/withActivated";
import { Staff } from "@workspace/schemas/staff";
import { Button } from "@workspace/ui/components/button";
import { Ban, RotateCw, SquarePen, Trash2 } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { ActivateStaffDialog, DeactivateStaffDialog, RemoveStaffDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  staff: Staff;
};

export const StaffAction = withActivated(({ staff }: Props) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(false);
  const [deactivate, setDeactivate] = useState(false);
  const { isActive } = staff;

  return (
    <>
      <ActivateStaffDialog staff={staff} open={active} onOpenChange={setActive} />
      <DeactivateStaffDialog staff={staff} open={deactivate} onOpenChange={setDeactivate} />
      <RemoveStaffDialog staff={staff} open={open} onOpenChange={setOpen} />

      <div className="flex items-center gap-7">
        {isActive && (
          <Button variant="table" size="table" onClick={() => setDeactivate(true)}>
            <Ban className="size-4" />
            Deactivate
          </Button>
        )}

        {!isActive && (
          <Button variant="table" size="table" onClick={() => setActive(true)}>
            <RotateCw className="size-4" />
            Reactivate
          </Button>
        )}

        <Button variant="table" size="table" onClick={() => setOpen(true)}>
          <Trash2 className="h-4 w-4" />
          <span className="text-neutral-gray font-normal">Remove</span>
        </Button>

        {isActive && (
          <Link href={`/staff/${staff.documentId}/edit`}>
            <Button variant="table" size="table">
              <SquarePen className="h-4 w-4" />
              <span className="">Edit</span>
            </Button>
          </Link>
        )}
      </div>
    </>
  );
});
