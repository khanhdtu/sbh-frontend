import { CateringMenu } from "@workspace/schemas/catering-menu";
import { Button } from "@workspace/ui/components/button";
import { Ban, RotateCw, SquarePenIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { withActivated } from "../../../../_hoc/withActivated";
import { ActivateCateringMenuDialog, DeactivateCateringMenuDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  cateringMenu: CateringMenu;
};

const CateringMenuAction = ({ cateringMenu }: Props) => {
  const [isActive, setIsActive] = useState(false);
  const [isDeactivated, setIsDeactivated] = useState(false);
  const { menuStatus } = cateringMenu;

  return (
    <>
      <ActivateCateringMenuDialog
        cateringMenu={cateringMenu}
        open={isActive}
        onOpenChange={setIsActive}
      />
      <DeactivateCateringMenuDialog
        cateringMenu={cateringMenu}
        open={isDeactivated}
        onOpenChange={setIsDeactivated}
      />
      <div className="flex items-center gap-4">
        {menuStatus === "ACTIVATED" && (
          <>
            <Button variant="table" size="table" onClick={() => setIsDeactivated(true)}>
              <Ban className="size-4" />
              Deactivate
            </Button>
            <Link href={`/menus/catering/${cateringMenu.documentId}/edit`}>
              <Button variant="table" size="table">
                <SquarePenIcon className="size-4" />
                Edit Menu
              </Button>
            </Link>
          </>
        )}
        {menuStatus === "DEACTIVATED" && (
          <Button variant="table" size="table" onClick={() => setIsActive(true)}>
            <RotateCw className="size-4" />
            Reactivate
          </Button>
        )}
        <Link
          href={`/menus/catering/${cateringMenu.documentId}/detail`}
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

const WithActivatedCateringMenuAction = withActivated(CateringMenuAction);

export default WithActivatedCateringMenuAction;
