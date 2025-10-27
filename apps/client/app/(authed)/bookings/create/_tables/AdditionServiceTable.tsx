import { type ZForm } from "@client/app/(authed)/bookings/_schemas/z-form";
import { Button } from "@workspace/ui/components/button";
import { Row } from "@workspace/ui/components/flex";
import { Column } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { PlusMinusIcon } from "@workspace/ui/components/icons/plus-minus";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { Grid2x2Plus } from "lucide-react";
import { useCallback } from "react";
import { UseFormReturn } from "react-hook-form";

import { AdditionalServiceDialog } from "../_dialogs/AdditionalServiceDialog";
import { PriceColumnTable as PriceColumnContext } from "../_tables/_priceColumnTable";

export function AdditionalServiceTable({
  form,
  isTicket,
  packagePrice,
  isPrivateCharter,
}: {
  form: UseFormReturn<ZForm>;
  isTicket?: boolean;
  packagePrice?: number;
  isPrivateCharter?: boolean;
}) {
  const additionalServices = form.watch("additionalServices");
  const addedVesselServices = form.watch("addedVesselServices");
  const availableAdditionalServices = form.watch("availableAdditionalServices");
  const addedAdditionalServices = form.watch("addedAdditionalServices");
  const charterDuration = form.watch("charterDuration");

  const isDisabled = useCallback(() => {
    if (!availableAdditionalServices?.length) return true;
    // Check if all available additional services are already selected
    const selectedDocumentIds = addedAdditionalServices?.map((service: any) => service.id) || [];
    const selectedVesselServiceIds = addedVesselServices?.map((service: any) => service?.id) || [];
    const allSelected = availableAdditionalServices?.every(
      (service: any) =>
        selectedDocumentIds.includes(service.id) || selectedVesselServiceIds.includes(service.id)
    );
    return allSelected;
  }, [availableAdditionalServices, addedAdditionalServices, addedVesselServices]);

  const onAddAdditionalService = useCallback(
    (services: any[]) => {
      form.setValue("addedAdditionalServices", services);
    },
    [form]
  );

  return (
    <>
      <Row className="gap-4 relative">
        <IconHeading
          icon={<Grid2x2Plus className="size-5 text-neutral-gray" />}
          text="Additional Services"
        />
        {isPrivateCharter && (
          <AdditionalServiceDialog
            trigger={
              <Button
                size="sm"
                variant="outline"
                className="border-red text-red absolute right-0 top-4"
                type="button"
                disabled={isDisabled()}
              >
                <PlusMinusIcon className="size-4" />
                Services
              </Button>
            }
            onAddServices={onAddAdditionalService}
            addedVesselServices={addedVesselServices || []}
            addedAdditionalServices={addedAdditionalServices || []}
            availableAdditionalServices={availableAdditionalServices || []}
            charterDuration={charterDuration}
          />
        )}
      </Row>
      <Row className="rounded-xl border-table-divider">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead>Name/Description</TableHead>
              <TableHead>Price per unit</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>{isTicket ? "Ticket(s)" : "Quantity"}</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* TICKET & PACKAGE CHARTER */}
            {!isPrivateCharter &&
              additionalServices?.map((menu: any) => (
                <TableRow key={menu.id}>
                  <TableCell>
                    <Text value={menu.extra.extra_name} />
                  </TableCell>

                  <TableCell>
                    <Text value={menu.extra.priceByText || menu.extra.price || packagePrice || 0} />
                  </TableCell>

                  <TableCell>
                    <Text value={String(charterDuration) || "0"} className="text-lg" />
                  </TableCell>

                  <TableCell>
                    <Text value={menu.quantity || 0} className="text-lg" />
                  </TableCell>

                  <TableCell>
                    <Row className="items-center justify-between">
                      <Text
                        className="text-red-600"
                        value={
                          menu.extra.priceByText || `${0 * (menu.extra.price || packagePrice || 0)}`
                        }
                      />
                    </Row>
                  </TableCell>
                </TableRow>
              ))}
            {/* PRIVATE CHARTER */}
            {isPrivateCharter &&
              addedAdditionalServices?.map(
                (menu) =>
                  menu && (
                    <TableRow key={menu.id}>
                      <TableCell>
                        <Column className="gap-1">
                          <Text value={menu.extra_name || menu.serviceName || menu.name} />
                        </Column>
                      </TableCell>
                      <TableCell>
                        <Column className="flex-1">
                          <PriceColumnContext service={menu} />
                        </Column>
                      </TableCell>
                      <TableCell>
                        <Text value={menu.duration?.toString() || "0"} className="text-lg" />
                      </TableCell>
                      <TableCell>
                        <Text value={menu.quantity?.toString() || "0"} className="text-lg" />
                      </TableCell>
                      <TableCell>
                        <Row className="items-center justify-between">
                          <Text
                            value={menu.subTotal?.toString() || "0"}
                            className="text-lg text-red-600"
                          />
                        </Row>
                      </TableCell>
                    </TableRow>
                  )
              )}
          </TableBody>
        </Table>
      </Row>
    </>
  );
}
