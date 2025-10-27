import { withActivated } from "@admin/app/_hoc/withActivated";
import { EXTRA_ERROR_MESSAGE } from "@admin/server/message/error/extra";
import { api } from "@admin/trpc/react";
import { computeExtraStatus, extraStatusSchema } from "@workspace/schemas/extra";
import { Button } from "@workspace/ui/components/button";
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog";
import { Ban, Check, SquarePenIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { toast } from "sonner";

type Props = {
  documentId: string;
};

const ExtraDetailActionsComponent = ({ documentId }: Props) => {
  const { data } = api.extra.getById.useQuery({
    documentId,
  });

  const extra = data?.data;

  const router = useRouter();
  const utils = api.useUtils();

  const status = useMemo(() => (extra ? computeExtraStatus(extra) : undefined), [extra]);
  const disabled = status === "deactivated";

  const handleUpdateStatus = (status: string) => {
    if (!extra) return;
    const updatedData = {
      documentId: extra.documentId,
      extra_name: extra.extra_name,
      extra_status: status,
      price_model: extra.price_model,
      price: extra.price.toString(),
    };
    updateStatus(updatedData);
  };

  const { mutate: updateStatus } = api.extra.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Extra updated successfully");
      utils.extra.getById.invalidate({ documentId });
      utils.extra.list.invalidate(undefined, { refetchType: "inactive" });
    },
    onError: (error) => {
      if (error.message && error.message in EXTRA_ERROR_MESSAGE) {
        toast.error(EXTRA_ERROR_MESSAGE[error.message as keyof typeof EXTRA_ERROR_MESSAGE]);
      } else {
        toast.error("Failed to update extra");
      }
    },
  });

  if (!extra) return null;

  return (
    <div className="flex items-center gap-2">
      {status === "activated" && (
        <ConfirmDialog
          text={{
            header: "Deactivate Client User",
            description: (
              <span>
                You are about to deactivate Extra{" "}
                <span className="font-medium">{extra.extra_name}</span>.
                <br />
                Are you sure you want to continue?
              </span>
            ),
            action: "Deactivate",
            cancel: "Cancel",
          }}
          onConfirm={() => handleUpdateStatus(extraStatusSchema.enum.deactivated)}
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
                You are about to activate Extra{" "}
                <span className="font-medium">{extra.extra_name}</span>.
                <br />
                Are you sure you want to continue?
              </span>
            ),
            action: "Activate",
            cancel: "Cancel",
          }}
          onConfirm={() => handleUpdateStatus(extraStatusSchema.enum.activated)}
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
};

export const ExtraDetailActions = withActivated(ExtraDetailActionsComponent);
