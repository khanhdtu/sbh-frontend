import { withActivated } from "@admin/app/_hoc/withActivated";
import { User, computeUserStatus } from "@workspace/schemas/user";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { Ban, Check, EllipsisVerticalIcon, SendHorizontal, SquarePenIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useMemo, useState } from "react";

import { ActivateAdminDialog, DeactivateAdminDialog, ResendActivationEmailDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  user: User;
};

export const AdminAction = withActivated(({ user }: Props) => {
  const [active, setActive] = useState(false);
  const [deactivate, setDeactivate] = useState(false);
  const [resend, setResend] = useState(false);

  const status = useMemo(() => computeUserStatus(user), [user]);

  return (
    <>
      <ActivateAdminDialog user={user} open={active} onOpenChange={setActive} />

      <DeactivateAdminDialog user={user} open={deactivate} onOpenChange={setDeactivate} />

      <ResendActivationEmailDialog user={user} open={resend} onOpenChange={setResend} />

      <DropdownMenu>
        <DropdownMenuTrigger>
          <EllipsisVerticalIcon className="h-4 w-4 cursor-pointer" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="end">
          {status === "activated" && (
            <DropdownMenuItem onSelect={() => setDeactivate(true)}>
              <Ban className="size-4" />
              Deactivate
            </DropdownMenuItem>
          )}

          {status === "deactivated" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setActive(true)}>
                <Check className="size-4" />
                Activate
              </DropdownMenuItem>
            </>
          )}

          {(status === "invitationExpired" || status === "pendingActivation") && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setResend(true)}>
                <SendHorizontal className="size-4" />
                Resend Activation Email
              </DropdownMenuItem>
            </>
          )}

          {status !== "deactivated" && (
            <>
              <DropdownMenuSeparator />
              <Link href={`/users/admins/${user.id}/edit`}>
                <DropdownMenuItem>
                  <SquarePenIcon className="mr-2" />
                  Edit
                </DropdownMenuItem>
              </Link>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
});
