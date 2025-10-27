import { ZAvailableService } from "@client/app/(authed)/bookings/_schemas/z-available-service";
import { type ZForm } from "@client/app/(authed)/bookings/_schemas/z-form";
import { Button } from "@workspace/ui/components/button";
import { Row } from "@workspace/ui/components/flex";
import { Column } from "@workspace/ui/components/flex";
import { PlusMinusIcon } from "@workspace/ui/components/icons/plus-minus";
import { Label } from "@workspace/ui/components/label";
import { RadioGroup } from "@workspace/ui/components/radio-group";
import { RadioGroupItem } from "@workspace/ui/components/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { useCallback } from "react";
import { UseFormReturn } from "react-hook-form";

import { ZAddedBeverageService } from "../../_schemas/z-added-service";
import { BeverageServiceDialog } from "../_dialogs/BeverageServiceDialog";
import { PriceColumnTable as PriceColumnContext } from "../_tables/_priceColumnTable";

export function BeverageServiceTable({
  form,
  menus,
  packagePrice,
  guestAmount,
  charterDuration,
  isPrivateCharter,
}: {
  form: UseFormReturn<ZForm>;
  menus?: any[];
  packagePrice?: number;
  guestAmount?: number;
  charterDuration?: number;
  isPrivateCharter?: boolean;
}) {
  const availableBeverages = form.watch("availableBeverages");
  const addedBeverages = form.watch("addedBeverages");

  const onAddBeverage = useCallback(
    (services: any[]) => {
      form.setValue("addedBeverages", services);
    },
    [form]
  );

  const handleRadioChange = useCallback(
    (value: string) => {
      form.setValue("addedByoBeverages", value === "byo-beverage");
    },
    [form]
  );

  // Updated function to handle structure with menuItem object
  const buildMenuItemDescriptionContext = useCallback((beverage: any) => {
    // Handle structure where beverage has menuItem object (current structure)
    if (beverage.menuItem && typeof beverage.menuItem === "object") {
      return (
        <Column className="gap-1">
          <Text value={beverage.menuItem.description || "No description"} className="text-sm" />
        </Column>
      );
    }

    // Handle structure where beverage has menuItems array (fallback)
    if (beverage.menuItems && Array.isArray(beverage.menuItems)) {
      return (
        <Column className="gap-1">
          {beverage.menuItems.map((item: any, index: number) => (
            <Text
              key={item.id + index.toString()}
              value={item.description || "No description"}
              className="text-sm"
            />
          ))}
        </Column>
      );
    }

    return <Text value="No description" className="text-sm" />;
  }, []);

  // Calculate total price for new structure
  const calculateBeveragePrice = useCallback((beverage: any) => {
    // Handle structure with menuItem object (current structure)
    if (beverage.menuItem && typeof beverage.menuItem === "object") {
      return beverage.menuItem.price || 0;
    }

    // Handle structure with menuItems array (fallback)
    if (beverage.menuItems && Array.isArray(beverage.menuItems)) {
      return beverage.menuItems.reduce((total: number, item: any) => total + (item.price || 0), 0);
    }

    return beverage.price || 0;
  }, []);

  return (
    <Column className="gap-1">
      <Row className="gap-4">
        <Text value="Beverage" />

        <Row className="gap-10 ml-auto">
          <RadioGroup
            value={form.watch("addedByoBeverages") ? "byo-beverage" : "beverage-service"}
            defaultValue="beverage-service"
            className="flex"
            onValueChange={handleRadioChange}
          >
            <Row className="items-center space-x-2">
              <RadioGroupItem value="byo-beverage" id="byo-beverage" />
              <Label htmlFor="byo-beverage">BYO Beverage</Label>
            </Row>
            <Row className="items-center space-x-2">
              <RadioGroupItem value="beverage-service" id="beverage-service" />
              <Label htmlFor="beverage-service">Beverage Service</Label>
            </Row>
          </RadioGroup>

          {isPrivateCharter && (
            <BeverageServiceDialog
              trigger={
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red text-red -mt-4"
                  type="button"
                  disabled={!availableBeverages?.length}
                >
                  <PlusMinusIcon className="size-4" />
                  Services
                </Button>
              }
              onAddServices={onAddBeverage}
              addedBeverageServices={(addedBeverages as unknown as ZAddedBeverageService[]) || []}
              availableBeverageServices={(availableBeverages as ZAvailableService[]) || []}
              guestAmount={guestAmount || 1}
              duration={charterDuration || 1}
            />
          )}
        </Row>
      </Row>

      <Row className="rounded-xl border-table-divider">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead>Menu</TableHead>
              <TableHead>Name/Description</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* TICKET & PACKAGE CHARTER */}
            {!isPrivateCharter &&
              menus?.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Text value={item.menuName} />
                  </TableCell>

                  <TableCell className="min-w-[500px]">
                    {buildMenuItemDescriptionContext(item)}
                  </TableCell>

                  <TableCell>
                    <Text value={calculateBeveragePrice(item) || packagePrice} />
                  </TableCell>

                  {/* <TableCell>
                    <PriceColumnContext service={item} />
                  </TableCell> */}
                  <TableCell>
                    <Text value={charterDuration?.toString() || "1"} />
                  </TableCell>
                  <TableCell>
                    <Text value={item.quantity || 1} />
                  </TableCell>

                  <TableCell>
                    <Row className="items-center justify-between">
                      <Text className="text-red-600" value="0"></Text>
                    </Row>
                  </TableCell>
                </TableRow>
              ))}
            {/* PRIVATE CHARTER */}
            {isPrivateCharter &&
              addedBeverages?.map((item: any, index: number) => {
                const uniqueId = item.uniqueId || item.id;
                return (
                  <TableRow key={uniqueId + index.toString()}>
                    <TableCell>
                      <Column className="items-start">
                        <Text value={item.menuName || item.name} />
                      </Column>
                    </TableCell>
                    <TableCell>{buildMenuItemDescriptionContext(item)}</TableCell>
                    <TableCell>
                      <PriceColumnContext service={item} />
                    </TableCell>
                    <TableCell>
                      <Text value={String(charterDuration) || "1"} />
                    </TableCell>
                    <TableCell>
                      <Text value={item.quantity || 1} />
                    </TableCell>
                    <TableCell>
                      <Row className="items-center justify-between">
                        <Text className="text-red-600">
                          {(() => {
                            const price = calculateBeveragePrice(item) || packagePrice;
                            const quantity = item.quantity || 1;
                            return `${(price * (quantity || 0) * Number(charterDuration || 0)).toFixed(0)}`;
                          })()}
                        </Text>
                      </Row>
                    </TableCell>
                  </TableRow>
                );
              })}
            {/* <TableRow>
              <TableCell colSpan={4} />
              <TableCell className="relative py-1">
                <Row className="items-center justify-start gap-5">
                  <Text value={`${totalSubtotal()}`} className="text-lg text-red" />
                </Row>
              </TableCell>
            </TableRow> */}
          </TableBody>
        </Table>
      </Row>
    </Column>
  );
}
