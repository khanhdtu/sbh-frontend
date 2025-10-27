import { FormHeader } from "@admin/app/_components/form-header";
import { formatDayRanges, formatMonthRanges } from "@admin/app/utils/time";
import { Vessel } from "@workspace/schemas/vessel";
import { Checkbox } from "@workspace/ui/components/checkbox";
import { Detail } from "@workspace/ui/components/detail";
import { Label } from "@workspace/ui/components/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { UtensilsCrossed } from "lucide-react";

type Props = {
  vessel: Vessel;
} & React.ComponentProps<"div">;

export const FABDetail = ({ vessel, className, ...props }: Props) => {
  const formatPriceType = (value: string) => {
    switch (value) {
      case "FLAT_PRICE":
        return "Flat Price";
      case "PER_HOUR":
        return "Per Hour";
      case "PER_GUEST":
        return "Per Guest";
      default:
        return "";
    }
  };
  return (
    <div className={cn(className)} {...props}>
      <div className="mt-10">
        <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
          <UtensilsCrossed className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
          Catering
        </div>
        <div className="grid-form mt-5">
          <div className="flex items-center gap-2">
            <Checkbox
              id="cateringServicesAvailable"
              checked={vessel.foodAndBeverages?.cateringServicesAvailable}
              className="h-5 w-5"
            />
            <Label className="text-input-text-filled" htmlFor="cateringServicesAvailable">
              Catering Services Available?
            </Label>
          </div>
          <div></div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="byoServicesAvailable"
              checked={vessel.foodAndBeverages?.byoCateringAllowed}
              className="h-5 w-5"
            />
            <Label className="text-input-text-filled" htmlFor="byoServicesAvailable">
              BYO Catering Allowed?
            </Label>
          </div>
          <div></div>
          <Detail
            label="Minimum Spend Catering"
            value={String(vessel.minimumSpendCatering) ?? "0"}
          />
        </div>
      </div>
      <div className="mt-5">
        {vessel.foodAndBeverages?.cateringServicesAvailable && (
          <>
            <div className="flex justify-between">
              <h5 className="text-xl text-black">Catering Menu(s)</h5>
            </div>
            {/* table items */}
            <div className="max-h-[200px] overflow-y-auto mt-5">
              <Table className={cn("w-full", className)}>
                <TableHeader className="bg-table-head-background-default">
                  <TableRow>
                    <TableHead className="w-1/6">Menu Name</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!!vessel.foodAndBeverages?.cateringMenus?.length ? (
                    vessel.foodAndBeverages?.cateringMenus
                      .map((menu, menuIndex) => {
                        return (
                          <TableRow key={`catering-menu-${menuIndex}`} ignoreHover>
                            <TableCell>{menu.cateringMenu?.menuName || ""}</TableCell>
                          </TableRow>
                        );
                      })
                      .flat()
                  ) : (
                    <TableRow ignoreHover>
                      <TableCell colSpan={7} className="text-center">
                        No catering menus found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </div>

      {vessel.foodAndBeverages?.byoCateringAllowed && (
        <>
          <div className="mt-5">
            <h5 className="text-xl text-black mb-6">BYO Catering Rules(s)</h5>
            <div className="grid-form mt-5">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="cateringRequiresPreLoad"
                  checked={vessel.foodAndBeverages?.cateringRequiresPreLoad}
                  className="h-5 w-5"
                />
                <Label className="text-input-text-filled" htmlFor="cateringRequiresPreLoad">
                  Requires Pre-load
                </Label>
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-5 mb-5">
            <h5 className="text-xl text-black">Availability</h5>
          </div>
          {/* table catering */}
          <Table>
            <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
              <TableRow ignoreHover>
                <TableHead className="group px-4 py-6">Day</TableHead>
                <TableHead className="group px-4 py-6">Month</TableHead>
                <TableHead className="group px-4 py-6">Min & Max No. of Guests</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vessel.foodAndBeverages?.cateringAvailability?.map((item, index) => {
                const days = Array.isArray(item.days) ? item.days : (item.days as any).split(",");
                const months = Array.isArray(item.months)
                  ? item.months
                  : (item.months as any).split(",");
                return (
                  <TableRow key={item.id ?? index}>
                    <TableCell>{formatDayRanges(days)}</TableCell>
                    <TableCell>{formatMonthRanges(months)}</TableCell>
                    <TableCell>{`${item.min} - ${item.max}`}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {/* table catering price */}
          <div className="mt-5 mb-5">
            <div className="flex justify-between">
              <h5 className="text-xl text-black">Price</h5>
            </div>
          </div>
          <Table>
            <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
              <TableRow ignoreHover>
                <TableHead className="group px-4 py-6">Day</TableHead>
                <TableHead className="group px-4 py-6">Month</TableHead>
                <TableHead className="group px-4 py-6">Price type</TableHead>
                <TableHead className="group px-4 py-6">Price per Unit (AUD)</TableHead>
                <TableHead className="group px-4 py-6">Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vessel.foodAndBeverages?.cateringAvailability?.map((item, index) => {
                const days = Array.isArray(item.days) ? item.days : (item.days as any).split(",");
                const months = Array.isArray(item.months)
                  ? item.months
                  : (item.months as any).split(",");
                return (
                  <TableRow key={item.id ?? index}>
                    <TableCell>{formatDayRanges(days)}</TableCell>
                    <TableCell>{formatMonthRanges(months)}</TableCell>
                    <TableCell>{formatPriceType(String(item.priceType))}</TableCell>
                    <TableCell>{item.price}</TableCell>
                    <TableCell>{item.description}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </>
      )}
      {/* beverage */}

      <div className="mt-5">
        <FormHeader icon={<UtensilsCrossed />} title="Beverages" />
        <div className="grid-form mt-5">
          <div className="flex items-center gap-2">
            <Checkbox
              id="beveragePackagesAvailable"
              checked={vessel.foodAndBeverages?.beveragePackagesAvailable}
              className="h-5 w-5"
            />
            <Label className="text-input-text-filled" htmlFor="beveragePackagesAvailable">
              Beverage Package(s) Available?
            </Label>
          </div>
          <div></div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="byoBeveragesAllowed"
              checked={vessel.foodAndBeverages?.byoBeveragesAllowed}
              className="h-5 w-5"
            />
            <Label className="text-input-text-filled" htmlFor="byoBeveragesAllowed">
              BYO Beverages Allowed?
            </Label>
          </div>
        </div>
      </div>
      {/* table menu beverage */}
      {vessel.foodAndBeverages?.beveragePackagesAvailable && (
        <>
          <div className="flex justify-between mt-5 mb-5">
            <h5 className="text-xl text-black">Beverage Package(s)</h5>
          </div>
          {/* table items */}
          <div className="max-h-[200px] overflow-y-auto">
            <Table>
              <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
                <TableRow ignoreHover>
                  <TableHead className="group px-4 py-6">Name</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vessel.foodAndBeverages?.beverageMenus?.map((item, index) => {
                  const beverage = (item as any)?.beverageMenu ?? item;
                  return (
                    <TableRow key={index}>
                      <TableCell>{beverage?.menuName}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </>
      )}
      {/* BYO beverage Rules */}
      {vessel.foodAndBeverages?.byoBeveragesAllowed && (
        <>
          <div className="mt-5">
            <h5 className="text-xl text-black mb-6">BYO Beverage Rules(s)</h5>
          </div>
          <div className="flex items-center gap-2 mt-5">
            <Checkbox
              id="beverageRequiresPreLoad"
              checked={vessel.foodAndBeverages?.beverageRequiresPreLoad}
              className="h-5 w-5"
            />
            <Label className="text-input-text-filled" htmlFor="beverageRequiresPreLoad">
              Requires Pre-load
            </Label>
          </div>
          <div className="mt-5 mb-5">
            <h5 className="text-xl text-black">Availability</h5>
          </div>
          <Table>
            <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
              <TableRow ignoreHover>
                <TableHead className="group px-4 py-6">Day</TableHead>
                <TableHead className="group px-4 py-6">Month</TableHead>
                <TableHead className="group px-4 py-6">Min & Max No. of Guests</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vessel.foodAndBeverages?.beverageAvailability?.map((item, index) => {
                const days = Array.isArray(item.days) ? item.days : (item.days as any).split(",");
                const months = Array.isArray(item.months)
                  ? item.months
                  : (item.months as any).split(",");
                return (
                  <TableRow key={item.id ?? index}>
                    <TableCell>{formatDayRanges(days)}</TableCell>
                    <TableCell>{formatMonthRanges(months)}</TableCell>
                    <TableCell>{`${item.min} - ${item.max}`}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <div className="mt-5 mb-5">
            <h5 className="text-xl text-black">Price</h5>
          </div>
          <Table>
            <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
              <TableRow ignoreHover>
                <TableHead className="group px-4 py-6">Day</TableHead>
                <TableHead className="group px-4 py-6">Month</TableHead>
                <TableHead className="group px-4 py-6">Price type</TableHead>
                <TableHead className="group px-4 py-6">Price per Unit (AUD)</TableHead>
                <TableHead className="group px-4 py-6">Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vessel.foodAndBeverages?.beverageAvailability?.map((item, index) => {
                const days = Array.isArray(item.days) ? item.days : (item.days as any).split(",");
                const months = Array.isArray(item.months)
                  ? item.months
                  : (item.months as any).split(",");
                return (
                  <TableRow key={item.id ?? index}>
                    <TableCell>{formatDayRanges(days)}</TableCell>
                    <TableCell>{formatMonthRanges(months)}</TableCell>
                    <TableCell>{formatPriceType(String(item.priceType))}</TableCell>
                    <TableCell>{item.price}</TableCell>
                    <TableCell>{item.description}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </>
      )}
    </div>
  );
};
