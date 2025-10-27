"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import { FormHeader } from "@admin/app/_components/form-header";
import PermissionGuard from "@admin/app/_guard/permission";
import { withActivated } from "@admin/app/_hoc/withActivated";
import { api } from "@admin/trpc/react";
import { computeUserStatus } from "@workspace/schemas/user";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent } from "@workspace/ui/components/card";
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { UserStatus } from "@workspace/ui/components/status";
import { Ban, Check, ChevronLeft, SquarePenIcon, UserRound } from "lucide-react";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { toast } from "sonner";

import { ClientDetail } from "../../_components/detail";
import { detailPermission, editPermission } from "../../permission";

const ActionButton = withActivated(({ userId }: { userId: number }) => {
  const { data: user } = api.clientUser.getById.useQuery({
    id: userId,
  });

  const utils = api.useUtils();
  const router = useRouter();

  const { mutate: update } = api.clientUser.update.useMutation({
    onSuccess: () => {
      toast.success("Client user updated successfully");
      utils.clientUser.getById.invalidate({ id: userId });
      utils.clientUser.list.invalidate(undefined, { refetchType: "inactive" });
    },
    onError: () => {
      toast.error("Failed to update client user");
    },
  });

  const status = useMemo(() => (user ? computeUserStatus(user) : undefined), [user]);

  const disabled = status === "deactivated";

  const handleDeactivate = () => {
    if (!user) return;

    update({
      id: user.id,
      activated: false,
    });
  };

  const handleActivate = () => {
    if (!user) return;

    update({
      id: user.id,
      activated: true,
    });
  };

  return (
    <div className="flex items-center gap-2">
      {status === "activated" && (
        <ConfirmDialog
          text={{
            header: "Deactivate Client User",
            description: (
              <span>
                You are about to deactivate Client user{" "}
                <span className="font-medium">{user?.name}</span>.
                <br />
                Are you sure you want to continue?
              </span>
            ),
            action: "Deactivate",
            cancel: "Cancel",
          }}
          onConfirm={handleDeactivate}
        >
          <Button variant="secondary">
            <Ban className="size-4" />
            Deactivate
          </Button>
        </ConfirmDialog>
      )}
      {status === "deactivated" && (
        <ConfirmDialog
          text={{
            header: "Activate Client User",
            description: (
              <span>
                You are about to activate Client user{" "}
                <span className="font-medium">{user?.name}</span>.
                <br />
                Are you sure you want to continue?
              </span>
            ),
            action: "Activate",
            cancel: "Cancel",
          }}
          onConfirm={handleActivate}
        >
          <Button variant="secondary">
            <Check className="size-4" />
            Activate
          </Button>
        </ConfirmDialog>
      )}

      <Button
        variant="outline"
        disabled={disabled}
        onClick={() => {
          router.push(`edit`);
        }}
      >
        <SquarePenIcon />
        Edit
      </Button>
    </div>
  );
});

function ClientDetailPageContent() {
  const { id } = useParams<{ id: string }>();

  const { data: user, isLoading } = api.clientUser.getById.useQuery({
    id: Number(id),
  });

  const router = useRouter();

  const back = () => {
    router.replace("/users/clients");
  };

  return (
    <>
      <Card>
        <CardContent>
          {isLoading ? (
            <LoadingSpinner size="lg" />
          ) : user ? (
            <div className="flex flex-col gap-4">
              <FormHeader title="Client Information" icon={<UserRound />} />
              <ClientDetail client={user} />
            </div>
          ) : null}
        </CardContent>
      </Card>
      <Button variant="outline" onClick={back} className="w-fit self-end">
        <ChevronLeft className="size-4" />
        Back To List
      </Button>
    </>
  );
}

function Status({ userId }: { userId: number }) {
  const { data: user } = api.clientUser.getById.useQuery({
    id: userId,
  });

  if (!user) return null;

  return <UserStatus status={computeUserStatus(user)} />;
}

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();

  const router = useRouter();

  const back = () => {
    router.back();
  };

  return (
    <div className="flex flex-col gap-7 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <PageTitle title="Client Details" onBack={back} />
          <PermissionGuard requirement={detailPermission}>
            <Status userId={Number(id)} />
          </PermissionGuard>
        </div>
        <PermissionGuard requirement={editPermission}>
          <ActionButton userId={Number(id)} />
        </PermissionGuard>
      </div>
      <PermissionGuard requirement={detailPermission} fallback={<Forbidden className="flex-1" />}>
        <ClientDetailPageContent />
      </PermissionGuard>
    </div>
  );
}
