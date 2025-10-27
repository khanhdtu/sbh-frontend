import { withActivated } from "@admin/app/_hoc/withActivated";
import { Beverage } from "@workspace/schemas/menu/beverage";
import { Button } from "@workspace/ui/components/button";
import { Ban, RotateCw, SquarePenIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { ActivateBeverageDialog, DeactivateBeverageDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  beverage: Beverage;
};

const MenuBeverageAction = ({ beverage }: Props) => {
  const [active, setActive] = useState(false);
  const [deactivate, setDeactivate] = useState(false);
  const { menuStatus } = beverage;

  return (
    <>
      <ActivateBeverageDialog beverage={beverage} open={active} onOpenChange={setActive} />
      <DeactivateBeverageDialog
        beverage={beverage}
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
            <Link href={`/menus/beverage/${beverage.documentId}/edit`}>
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
          href={`/menus/beverage/${beverage.documentId}/detail`}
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

const WithActivatedMenuBeverageAction = withActivated(MenuBeverageAction);

export default WithActivatedMenuBeverageAction;
