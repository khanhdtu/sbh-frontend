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

import { CateringSubMenuDetail } from "../../_components/detail";
import { detailPermission, updatePermission } from "../../permission";

function ActionButton({ documentId, className }: { documentId: string; className: string }) {
  const { data } = api.cateringSubMenu.getById.useQuery({
    documentId: documentId,
  });

  const menu = data?.data;

  const utils = api.useUtils();
  const router = useRouter();

  const status = menu?.menuStatus;

  const { mutate: updateCateringSubMenuStatus } = api.cateringSubMenu.update_status.useMutation({
    onSuccess: () => {
      toast.success("Catering Sub Menu updated successfully");
      utils.cateringSubMenu.list.invalidate();
      utils.cateringSubMenu.getById.invalidate(
        { documentId: menu?.documentId },
        { refetchType: "all" }
      );
    },
    onError: () => {
      toast.error("Failed to deactivate menu");
    },
  });

  const handleDeactivate = () => {
    if (!menu) return;
    updateCateringSubMenuStatus({
      documentId: menu.documentId,
      menuStatus: "DEACTIVATED",
    });
  };

  const handleActivate = () => {
    if (!menu) return;
    updateCateringSubMenuStatus({
      documentId: menu.documentId,
      menuStatus: "ACTIVATED",
    });
  };

  if (!menu) return null;

  return (
    <div className={cn(className)}>
      {status === "ACTIVATED" && (
        <ConfirmDialog
          text={{
            header: "Deactivate Catering Sub Menu",
            description: (
              <span>
                You are about to deactivate Catering Sub Menu{" "}
                <span className="font-medium">{menu.menuName}</span>.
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
            header: "Activate Catering Sub Menu",
            description: (
              <span>
                You are about to activate Catering Sub Menu{" "}
                <span className="font-medium">{menu.menuName}</span>.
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
        disabled={status === "DEACTIVATED"}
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

function Status({ documentId }: { documentId: string }) {
  const { data } = api.cateringSubMenu.getById.useQuery({
    documentId: documentId,
  });

  const menu = data?.data;

  if (!menu) return null;

  return <MenuListStatus status={menu.menuStatus} />;
}

const ActionButtonWithActivated = withActivated(ActionButton);

function DetailContent({ documentId }: { documentId: string }) {
  const router = useRouter();

  const { data, isLoading } = api.cateringSubMenu.getById.useQuery({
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
              <CateringSubMenuDetail menu={menu} menuItems={menuItems} />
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

export default function CateringSubMenuDetailPage() {
  const { id } = useParams<{ id: string }>();

  const router = useRouter();

  const back = () => {
    router.back();
  };

  return (
    <div className="flex flex-col gap-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <PageTitle title="Menu Details" onBack={back} />
          <PermissionGuard requirement={detailPermission}>
            <Status documentId={id} />
          </PermissionGuard>
        </div>
        <PermissionGuard requirement={updatePermission}>
          <ActionButtonWithActivated documentId={id} className="flex items-center gap-2" />
        </PermissionGuard>
      </div>
      <PermissionGuard requirement={detailPermission} fallback={<Forbidden />}>
        <DetailContent documentId={id} />
      </PermissionGuard>
    </div>
  );
}
