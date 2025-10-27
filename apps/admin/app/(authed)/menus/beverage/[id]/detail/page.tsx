"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import { FormHeader } from "@admin/app/_components/form-header";
import PermissionGuard from "@admin/app/_guard/permission";
import { withActivated } from "@admin/app/_hoc/withActivated";
import { api } from "@admin/trpc/react";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent } from "@workspace/ui/components/card";
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { MenuListStatus } from "@workspace/ui/components/status";
import { cn } from "@workspace/ui/lib/utils";
import { Ban, Check, ChevronLeft, NotepadText, SquarePenIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { toast } from "sonner";

import { MenuBeverageDetail } from "../../_components/detail";
import { detailPermission, updatePermission } from "../../permission";

function ActionButton({ className, documentId }: { className: string; documentId: string }) {
  const utils = api.useUtils();
  const router = useRouter();

  const { data } = api.menusBeverage.getById.useQuery({
    documentId: documentId,
  });
  const beverage = data?.data;

  const status = beverage?.menuStatus;
  const disabled = status === "DEACTIVATED";

  const { mutate: updateMenuBeverageStatus } = api.menusBeverage.update_status.useMutation({
    onSuccess: () => {
      toast.success("Menu Beverage updated successfully");
      utils.menusBeverage.list.invalidate();
      utils.menusBeverage.getById.invalidate(
        { documentId: beverage?.documentId },
        { refetchType: "all" }
      );
    },
    onError: () => {
      toast.error("Failed to deactivate menu");
    },
  });

  const handleDeactivate = () => {
    if (!beverage) return;
    updateMenuBeverageStatus({
      documentId: beverage.documentId,
      menuStatus: "DEACTIVATED",
    });
  };

  const handleActivate = () => {
    if (!beverage) return;
    updateMenuBeverageStatus({
      documentId: beverage.documentId,
      menuStatus: "ACTIVATED",
    });
  };

  if (!beverage) return null;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {status === "ACTIVATED" && (
        <ConfirmDialog
          text={{
            header: "Deactivate Menu Beverage",
            description: (
              <span>
                You are about to deactivate Menu Beverage{" "}
                <span className="font-medium">{beverage.menuName}</span>.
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
      {status === "DEACTIVATED" && (
        <ConfirmDialog
          text={{
            header: "Activate Menu Beverage",
            description: (
              <span>
                You are about to activate Menu Beverage{" "}
                <span className="font-medium">{beverage.menuName}</span>.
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
}

const ActionButtonWithActivated = withActivated(ActionButton);

function Status({ documentId }: { documentId: string }) {
  const { data } = api.menusBeverage.getById.useQuery({
    documentId: documentId,
  });

  const menu = data?.data;

  if (!menu) return null;

  return <MenuListStatus status={menu.menuStatus} />;
}

function DetailContent({ documentId }: { documentId: string }) {
  const router = useRouter();

  const { data, isLoading } = api.menusBeverage.getById.useQuery({
    documentId: documentId,
  });

  const menu = data?.data;
  const menuItems = useMemo(() => (menu ? menu.menuItems : []), [menu]);

  const back = () => {
    router.back();
  };

  return (
    <>
      <Card>
        <CardContent>
          {isLoading ? (
            <LoadingSpinner size="lg" />
          ) : menu ? (
            <div className="flex flex-col gap-4">
              <FormHeader icon={<NotepadText />} title="General Information" />
              <MenuBeverageDetail menu={menu} menuItems={menuItems} />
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

export default function MenuBeverageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const back = () => {
    router.back();
  };

  return (
    <div className="flex flex-col gap-7 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <PageTitle title="Menu Details" onBack={back} />
          <PermissionGuard requirement={detailPermission} fallback={<Forbidden />}>
            <Status documentId={id} />
          </PermissionGuard>
        </div>
        <PermissionGuard requirement={updatePermission}>
          <ActionButtonWithActivated className="flex items-center gap-2" documentId={id} />
        </PermissionGuard>
      </div>
      <PermissionGuard requirement={detailPermission} fallback={<Forbidden className="flex-1" />}>
        <DetailContent documentId={id} />
      </PermissionGuard>
    </div>
  );
}
