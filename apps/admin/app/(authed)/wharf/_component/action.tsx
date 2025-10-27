import { withActivated } from "@admin/app/_hoc/withActivated";
import { CustomWharf } from "@workspace/schemas/wharf";
import { Button } from "@workspace/ui/components/button";
import { SquarePen, Trash2 } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { RemoveCustomWharfDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  customWharf: CustomWharf;
};

export const CustomWharfAction = withActivated(({ customWharf }: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <RemoveCustomWharfDialog customWharf={customWharf} open={open} onOpenChange={setOpen} />
      <div className="flex items-center gap-7">
        <Button variant="table" size="table" onClick={() => setOpen(true)}>
          <Trash2 className="h-4 w-4" />
          <span className="text-neutral-gray font-normal">Remove</span>
        </Button>

        <Link href={`/wharf/${customWharf.documentId}/edit`}>
          <Button variant="table" size="table">
            <SquarePen className="h-4 w-4" />
            <span className="">Edit</span>
          </Button>
        </Link>
      </div>
    </>
  );
});
