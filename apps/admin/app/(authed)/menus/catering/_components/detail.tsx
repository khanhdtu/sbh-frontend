import { FormHeader } from "@admin/app/_components/form-header";
import { MenuItem } from "@admin/server/api/schemas/menu-item";
import { MenuBeverage } from "@workspace/schemas/menu-bevera";
import { Detail } from "@workspace/ui/components/detail";
import { cn } from "@workspace/ui/lib/utils";
import { Blocks } from "lucide-react";

import { DetailMenuItemTable } from "./detail-menu-item";

type Props = {
  menu: MenuBeverage;
  menuItems: MenuItem[];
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
