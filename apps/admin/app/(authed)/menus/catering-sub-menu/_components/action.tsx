import { withActivated } from "@admin/app/_hoc/withActivated";
import { SubCatering } from "@workspace/schemas/menu/sub-catering";
import { Button } from "@workspace/ui/components/button";
import { Ban, RotateCw, SquarePenIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { ActivateBeverageDialog, DeactivateBeverageDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  cateringSub: SubCatering;
};

const CateringSubMenuAction = ({ cateringSub }: Props) => {
  const [active, setActive] = useState(false);
  const [deactivate, setDeactivate] = useState(false);
  const { menuStatus } = cateringSub;

  return (
    <>
      <ActivateBeverageDialog cateringSub={cateringSub} open={active} onOpenChange={setActive} />
      <DeactivateBeverageDialog
        cateringSub={cateringSub}
        open={deactivate}
        onOpenChange={setDeactivate}
      />
      <div className="flex items-center gap-4">
        {menuStatus === "ACTIVATED" && (
          <>
            <Button variant="table" size="table" onClick={() => setDeactivate(true)}>
              <Ban className="size-4" />
              Deactivate
            </Button>
            <Link href={`/menus/catering-sub-menu/${cateringSub.documentId}/edit`}>
              <Button variant="table" size="table">
                <SquarePenIcon className="size-4" />
                Edit Menu
              </Button>
            </Link>
          </>
        )}
        {menuStatus === "DEACTIVATED" && (
          <Button variant="table" size="table" onClick={() => setActive(true)}>
            <RotateCw className="size-4" />
            Reactivate
          </Button>
        )}
        <Link
          href={`/menus/catering-sub-menu/${cateringSub.documentId}/detail`}
          className="flex items-center gap-2"
        >
          <Button variant="table" size="table">
            <SquarePenIcon className="size-4" />
            View detail
          </Button>
        </Link>
      </div>
    </>
  );
};

const WithActivatedCateringSubMenuAction = withActivated(CateringSubMenuAction);

export default WithActivatedCateringSubMenuAction;
