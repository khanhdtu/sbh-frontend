import { withCashier } from "@client/app/(authed)/bookings/_helpers/cashier";
import { type ZAddedService } from "@client/app/(authed)/bookings/_schemas/z-added-service";
import { type ZAvailableService } from "@client/app/(authed)/bookings/_schemas/z-available-service";
import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import { Column } from "@workspace/ui/components/flex";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { XIcon } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";

import { PriceColumnTable as PriceColumnContext } from "../_tables/_priceColumnTable";

// Add Vessel Service Dialog Component
export function VesselServiceDialog({
  trigger,
  onAddServices,
  addedVesselServices,
  addedAdditionalServices,
  availableVesselServices,
  charterDuration,
  guestAmount,
}: {
  trigger: ReactNode;
  onAddServices: (services: ZAddedService[]) => void;
  addedVesselServices: ZAddedService[];
  addedAdditionalServices: ZAddedService[];
  availableVesselServices: ZAvailableService[];
  charterDuration: number;
  guestAmount: number;
}) {
  const [open, setOpen] = useState(false);
  const [selectedServices, setSelectedServices] = useState<{
    [key: string]: { service: ZAddedService; quantity: number };
  }>({});

  // Initialize selected services with existing added services
  useEffect(() => {
    const initialSelected: { [key: string]: { service: any; quantity: number } } = {};
    addedVesselServices?.forEach((service) => {
      initialSelected[service.id] = {
        service: service,
        quantity: service.quantity || service.minQuantity || 1,
      };
    });

    setSelectedServices(initialSelected);
  }, [addedVesselServices, addedAdditionalServices, open]);

  const handleServiceToggle = (service: any, checked: boolean) => {
    if (!checked && service.isRequired) {
      return;
    }

    if (checked) {
      setSelectedServices((prev) => ({
        ...prev,
        [service.id]: {
          service: service,
          quantity: service.minQuantity || 1,
          duration: charterDuration,
          guestAmount: guestAmount,
        },
      }));
    } else {
      setSelectedServices((prev) => {
        const newSelected = { ...prev };
        delete newSelected[service.id];
        return newSelected;
      });
    }
  };

  const handleQuantityChange = (serviceId: string, quantity: number) => {
    setSelectedServices((prev) => ({
      ...prev,
      [serviceId]: {
        ...prev[serviceId],
        quantity: quantity,
        duration: charterDuration,
        guestAmount: guestAmount,
      },
    }));
  };

  const getPrice = (service: any, quantity: number) => {
    const updatedService = withCashier({
      ...service,
      quantity,
      duration: charterDuration,
      guestAmount: guestAmount,
    });
    return updatedService.subTotal || 0;
  };

  const buildDurationGuestContext = (item: any) => {
    if (item.priceType.toLowerCase().includes("hour")) {
      return charterDuration;
    }

    if (item.priceType.toLowerCase().includes("guest")) {
      return guestAmount;
    }

    return charterDuration;
  };

  const handleSubmit = () => {
    const servicesToAdd = Object.values(selectedServices).map(({ service, quantity }) =>
      withCashier({
        ...service,
        extraId: parseInt(service.id || "0"),
        quantity: quantity,
        duration: charterDuration,
        guestAmount: guestAmount,
      })
    );

    onAddServices(servicesToAdd);
    setOpen(false);
  };

  // Filter out services that are already in addedVesselServices or addedAdditionalServices
  const filteredAvailableServices =
    availableVesselServices?.filter(
      (service) =>
        !addedVesselServices?.some((addedService) => addedService.id === service.id) &&
        !addedAdditionalServices?.some((addedService) => addedService.id === service.id)
    ) || [];

  const allServices = [...(addedVesselServices || []), ...filteredAvailableServices].sort(
    (a, b) => {
      // First priority: Sort required services to the top
      if (a.isRequired && !b.isRequired) return -1;
      if (!a.isRequired && b.isRequired) return 1;

      // Second priority: Sort by order field - lower order number comes first
      const orderA = a.order || 999;
      const orderB = b.order || 999;
      return orderA - orderB;
    }
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] flex flex-col">
        <DialogHeader className="flex flex-row justify-between flex-shrink-0">
          <DialogTitle>Add or Update Vessel Services</DialogTitle>
          <DialogClose asChild>
            <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
              <XIcon className="size-5" />
              <Text className="sr-only" value="Close" />
            </Button>
          </DialogClose>
        </DialogHeader>

        <Table className="flex-1 overflow-auto min-h-0">
          <TableHeader className="bg-off-white uppercase sticky top-0">
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>Name/Description</TableHead>
              <TableHead>Price per unit</TableHead>
              <TableHead className="w-[150px]">Duration / Guest</TableHead>
              <TableHead className="w-[150px]">Quantity</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allServices.map((service, index) => {
              const isSelected = selectedServices[service.id];
              const quantity = isSelected?.quantity || 1;

              return (
                <TableRow key={service.id + index.toString()}>
                  <TableCell className="w-12">
                    <Checkbox
                      checked={!!isSelected}
                      onCheckedChange={(checked) =>
                        handleServiceToggle(service, checked as boolean)
                      }
                      className="data-[state=checked]:bg-red data-[state=checked]:border-red"
                      disabled={service.isRequired && !!isSelected}
                    />
                  </TableCell>
                  <TableCell className="min-w-[400px] max-w-[400px] overflow-hidden">
                    <Column className="flex-1">
                      <Text
                        value={service.serviceName || service.name || service.extra_name}
                        className="text-lg font-medium break-words whitespace-normal"
                      />
                      <Text
                        value={service.description || "No description"}
                        className="text-sm text-neutral-gray break-words whitespace-normal"
                      />
                    </Column>
                  </TableCell>
                  <TableCell>
                    {/* <Column className="flex-1">
                      {buildPriceContext(service)}
                      <Text
                        value={getPriceTypeLabel(service)}
                        className="text-[10px] text-gray-500"
                      />
                    </Column> */}
                    <PriceColumnContext service={service as any} />
                  </TableCell>
                  <TableCell>{buildDurationGuestContext(service)}</TableCell>
                  <TableCell>
                    <NumberBox
                      className="w-16 text-center"
                      value={quantity}
                      onChange={(value) => {
                        if (typeof value === "number") {
                          handleQuantityChange(service.id, value);
                        }
                      }}
                      min={service.minQuantity || 0}
                      max={service.maxQuantity || 99}
                      disabled={
                        !isSelected ||
                        service.isRequired ||
                        (service as any).serviceType === "additional-fees"
                      } // TODO: move additional-fees to form tracking
                      readOnly={
                        !isSelected ||
                        service.isRequired ||
                        (service as any).serviceType === "additional-fees"
                      } // TODO: move additional-fees to form tracking
                    />
                  </TableCell>
                  <TableCell>
                    <Text
                      value={
                        !isSelected?.service
                          ? (service.subTotal || 0).toString()
                          : `${getPrice(isSelected.service, quantity)}`
                      }
                      className={`text-lg ${!isSelected?.service ? "text-gray-400" : getPrice(isSelected.service, quantity) > 0 ? "text-red-600" : "text-gray-400"}`}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        <DialogFooter className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button
            type="button"
            onClick={handleSubmit}
            className="bg-red text-white hover:bg-red/90"
          >
            Update
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
