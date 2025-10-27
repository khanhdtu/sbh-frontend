import { withActivated } from "@admin/app/_hoc/withActivated";
import { Promotion } from "@workspace/schemas/promotion";
import { Button } from "@workspace/ui/components/button";
import { Ban, RotateCw, SquarePenIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { ActivatePromotionDialog, DeactivatePromotionDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  promotion: Promotion;
};

export const PromotionAction = withActivated(({ promotion }: Props) => {
  const [active, setActive] = useState(false);
  const [deactivate, setDeactivate] = useState(false);
  const { promotion_status } = promotion;

  if (promotion_status === "expired") {
    return null;
  }

  const showDeactivate = promotion_status === "activated";
  const showReactivate = promotion_status === "deactivated";
  const showEdit = promotion_status === "activated" || promotion_status === "pending";

  const buttonCount = [showDeactivate, showReactivate, showEdit].filter(Boolean).length;
  const justifyClass = buttonCount === 2 ? "justify-between" : "justify-end";

  return (
    <>
      <ActivatePromotionDialog promotion={promotion} open={active} onOpenChange={setActive} />
      <DeactivatePromotionDialog
        promotion={promotion}
        open={deactivate}
        onOpenChange={setDeactivate}
      />
      <div className={`flex items-center gap-4 ${justifyClass}`}>
        {showDeactivate && (
          <Button variant="table" size="table" onClick={() => setDeactivate(true)}>
            <Ban className="size-4" />
            Deactivate
          </Button>
        )}

        {showReactivate && (
          <Button variant="table" size="table" onClick={() => setActive(true)}>
            <RotateCw className="size-4" />
            Reactivate
          </Button>
        )}

        {showEdit && (
          <Link href={`/promotion/${promotion.documentId}/edit`}>
            <Button variant="table" size="table">
              <SquarePenIcon className="size-4" />
              Edit
            </Button>
          </Link>
        )}
      </div>
    </>
  );
});
