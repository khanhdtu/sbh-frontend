import { FormHeader } from "@admin/app/_components/form-header";
import { SubCatering } from "@workspace/schemas/menu/sub-catering";
import { Detail } from "@workspace/ui/components/detail";
import { cn } from "@workspace/ui/lib/utils";
import { Blocks } from "lucide-react";

import { DetailMenuItemTable } from "./detail-menu-item";

type Props = {
  menu: SubCatering;
  menuItems: SubCatering["menuItems"];
} & React.ComponentProps<"div">;

export const CateringSubMenuDetail = ({ menu, menuItems, className, ...props }: Props) => {
  return (
    <div className={cn("flex flex-col gap-10", className)} {...props}>
      <div className="flex flex-col gap-5">
        <Detail label="Menu Type" value="Catering Sub Menu" />
        <Detail label="Menu Name" value={menu.menuName ?? ""} />
        <Detail label="Flat Price Per Item (AUD)" value={String(menu.price) ?? ""} />
      </div>
      <div className="flex justify-between">
        <FormHeader icon={<Blocks />} title="Menu Items" />
      </div>
      <DetailMenuItemTable menuItems={menuItems} />
    </div>
  );
};
