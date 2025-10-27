import { FormHeader } from "@admin/app/_components/form-header";
import { Beverage } from "@workspace/schemas/menu/beverage";
import { Detail } from "@workspace/ui/components/detail";
import { cn } from "@workspace/ui/lib/utils";
import { Blocks } from "lucide-react";

import { DetailMenuItemTable } from "./detail-menu-item";

type Props = {
  menu: Beverage;
  menuItems: Beverage["menuItems"];
} & React.ComponentProps<"div">;

export const MenuBeverageDetail = ({ menu, menuItems, className, ...props }: Props) => {
  return (
    <div className={cn("flex flex-col gap-10", className)} {...props}>
      <div className="flex flex-col gap-5">
        <Detail label="Menu Type" value="Beverage Menu" />
        <Detail label="Menu Name" value={menu.menuName ?? ""} />
      </div>
      <div className="flex justify-between">
        <FormHeader icon={<Blocks />} title="Menu Items" />
      </div>
      <DetailMenuItemTable menuItems={menuItems} />
    </div>
  );
};
