import { Vessel } from "@workspace/schemas/vessel";
import { cn } from "@workspace/ui/lib/utils";
import { Glasses, Utensils } from "lucide-react";
import React from "react";
import { useState } from "react";

import { MenuDetailModal } from "./MenuDetailModal";

type Props = {
  vessel: Vessel;
} & React.ComponentProps<"div">;

export function Catering({ vessel, className, ...props }: Props) {
  const [selectedMenu, setSelectedMenu] = useState<any>(null);
  const [open, setOpen] = useState(false);

  const cateringMenus = vessel.foodAndBeverages?.cateringMenus || [];
  const beverageMenus = vessel.foodAndBeverages?.beverageMenus || [];

  const allMenus = [
    ...cateringMenus.map((menu) => ({
      ...menu,
      icon: Utensils,
      name: menu.cateringMenu?.menuName || "Catering Menu",
      documentId: menu.cateringMenu?.documentId || "",
    })),
    ...beverageMenus.map((menu: any) => ({
      ...menu,
      icon: Glasses,
      name: menu.beverageMenu?.menuName || "Beverage Menu",
      documentId: menu.beverageMenu?.documentId || "",
    })),
  ];

  return (
    <div className={cn(className)} {...props}>
      <div className="flex flex-col gap-2">
        {allMenus.map((menu, idx) => {
          const Icon = menu.icon;
          const menuName = menu.name || "Menu";

          return (
            <div
              key={menuName + idx}
              className="flex items-center gap-4 px-8 py-4 rounded-[8px] border h-[61px] md:items-start md:h-auto cursor-pointer md:cursor-default"
              style={{
                backgroundColor: "#F6F8FB",
                borderColor: "#DCDCDC",
              }}
              onClick={() => {
                // Only trigger on mobile (when button is hidden)
                if (window.innerWidth < 768) {
                  setSelectedMenu(menu);
                  setOpen(true);
                }
              }}
            >
              <Icon size={24} style={{ color: "#898989" }} className="flex-shrink-0" />

              <div className="flex-1 min-w-0">
                <span
                  className="text-[18px] font-medium block md:hidden truncate"
                  style={{ color: "#111111" }}
                  title={menuName}
                >
                  {menuName}
                </span>
                <span
                  className="text-[18px] font-medium leading-relaxed break-words hidden md:block truncate"
                  style={{ color: "#111111" }}
                  title={menuName}
                >
                  {menuName}
                </span>
              </div>

              <button
                className="text-[18px] font-medium hover:underline flex-shrink-0 ml-4 hidden md:block"
                style={{ color: "#D42229" }}
                onClick={(e) => {
                  e.stopPropagation(); // Prevent parent div onClick from firing
                  setSelectedMenu(menu);
                  setOpen(true);
                }}
              >
                View Menu
              </button>
            </div>
          );
        })}
      </div>

      {selectedMenu && (
        <MenuDetailModal
          menu={selectedMenu}
          open={open}
          onOpenChange={(o) => {
            if (!o) {
              setOpen(false);
              setSelectedMenu(null);
            }
          }}
        />
      )}
    </div>
  );
}
