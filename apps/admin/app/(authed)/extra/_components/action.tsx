import { withActivated } from "@admin/app/_hoc/withActivated";
import { Extra, computeExtraStatus } from "@workspace/schemas/extra";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { Ban, Check, EllipsisVerticalIcon, SquarePenIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useMemo, useState } from "react";

import { ActivateExtraDialog, DeactivateExtraDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  extra: Extra;
};

const ExtraActionComponent = ({ extra }: Props) => {
  const [active, setActive] = useState(false);
  const [deactivate, setDeactivate] = useState(false);
  const extra_status = useMemo(() => computeExtraStatus(extra), [extra]);

  return (
    <>
      <ActivateExtraDialog extra={extra} open={active} onOpenChange={setActive} />

      <DeactivateExtraDialog extra={extra} open={deactivate} onOpenChange={setDeactivate} />

      <DropdownMenu>
        <DropdownMenuTrigger>
          <EllipsisVerticalIcon className="h-4 w-4 cursor-pointer" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="end">
          {extra_status === "activated" && (
            <DropdownMenuItem onSelect={() => setDeactivate(true)}>
              <Ban className="size-4" />
              Deactivate
            </DropdownMenuItem>
          )}

          {extra_status === "deactivated" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setActive(true)}>
                <Check className="size-4" />
                Activate
              </DropdownMenuItem>
            </>
          )}

          {extra_status !== "deactivated" && (
            <>
              <DropdownMenuSeparator />
              <Link href={`/extra/${extra.documentId}/edit`}>
                <DropdownMenuItem>
                  <SquarePenIcon className="mr-2" />
                  Edit
                </DropdownMenuItem>
              </Link>
            </>
          )}

          <DropdownMenuSeparator />
          <Link href={`/extra/${extra.documentId}/detail`}>
            <DropdownMenuItem>
              <SquarePenIcon className="mr-2" />
              Detail
            </DropdownMenuItem>
          </Link>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export const ExtraAction = withActivated(ExtraActionComponent);
