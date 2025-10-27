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

export function AdditionalServiceDialog({
  trigger,
  onAddServices,
  addedAdditionalServices,
  availableAdditionalServices,
  addedVesselServices,
  charterDuration,
}: {
  trigger: ReactNode;
  onAddServices: (services: ZAddedService[]) => void;
  addedAdditionalServices: ZAddedService[];
  availableAdditionalServices: ZAvailableService[];
  addedVesselServices: ZAddedService[];
  charterDuration: number;
}) {
  const [open, setOpen] = useState(false);
  const [selectedServices, setSelectedServices] = useState<{
    [key: string]: { service: ZAddedService; quantity: number; duration: number };
  }>({});

  // Initialize selected services with existing added services
  useEffect(() => {
    const initialSelected: { [key: string]: { service: any; quantity: number; duration: number } } =
      {};

    // Only add services with valid IDs
    addedAdditionalServices?.forEach((service) => {
      if (service && service.id) {
        const initialQuantity = service.quantity || service.minQuantity || 1;
        service.guestAmount = initialQuantity;
        service.quantity = initialQuantity;
        service.duration = charterDuration;
        const updatedService = withCashier(service);
        initialSelected[service.id] = {
          service: updatedService,
          quantity: initialQuantity,
          duration: charterDuration,
        };
      }
    });

    // Auto-select required services from available services
    availableAdditionalServices?.forEach((service) => {
      if (service && service.id && service.isRequired && !initialSelected[service.id]) {
        const initialQuantity = service.quantity || service.minQuantity || 1;
        service.guestAmount = initialQuantity;
        service.quantity = initialQuantity;
        service.duration = charterDuration;
        const updatedService = withCashier(service as any);
        initialSelected[service.id] = {
          service: updatedService,
          quantity: initialQuantity,
          duration: charterDuration,
        };
      }
    });

    setSelectedServices(initialSelected);
  }, [addedAdditionalServices, availableAdditionalServices, addedVesselServices, open]);

  const handleServiceToggle = (service: ZAddedService, checked: boolean) => {
    // Only process services with valid IDs
    if (!service || !service.id) {
      return;
    }

    // Prevent deselecting required services
    if (!checked && service.isRequired) {
      return;
    }

    if (checked) {
      const initialQuantity = service.minQuantity || 1;
      // Set service properties before calling withCashier
      service.guestAmount = initialQuantity;
      service.quantity = initialQuantity;
      service.duration = charterDuration;
      const updatedService = withCashier(service);
      setSelectedServices((prev) => ({
        ...prev,
        [service.id]: {
          service: updatedService,
          quantity: initialQuantity,
          duration: charterDuration,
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
    setSelectedServices((prev) => {
      if (!prev[serviceId]) return prev;
      const serviceData = prev[serviceId];
      // Set service properties before calling withCashier
      serviceData.service.guestAmount = quantity;
      serviceData.service.quantity = quantity;
      serviceData.service.duration = charterDuration;
      const updatedService = withCashier(serviceData.service);
      return {
        ...prev,
        [serviceId]: {
          ...serviceData,
          quantity: quantity,
          service: updatedService,
        },
      };
    });
  };

  const handleSubmit = () => {
    const servicesToAdd = Object.values(selectedServices)
      .filter(({ service }) => service && service.id) // Filter out invalid services
      .map(({ service, quantity }) =>
        withCashier({
          ...service,
          extraId: service.id,
          quantity: quantity,
          duration: charterDuration,
        })
      );

    onAddServices(servicesToAdd);
    setOpen(false);
  };

  // Filter out services that are already in addedAdditionalServices or addedVesselServices
  const filteredAvailableServices =
    availableAdditionalServices?.filter(
      (service) =>
        !addedAdditionalServices?.some((addedService) => addedService?.id === service?.id) &&
        !addedVesselServices?.some((vesselService) => vesselService?.id === service?.id)
    ) || [];

  const allServices = [...(addedAdditionalServices || []), ...filteredAvailableServices];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] flex flex-col">
        <DialogHeader className="flex flex-row justify-between flex-shrink-0">
          <DialogTitle>Add or Update Additional Services</DialogTitle>
          <DialogClose asChild>
            <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
              <XIcon className="size-5" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogHeader>

        <Table className="flex-1 overflow-auto min-h-0">
          <TableHeader className="bg-off-white uppercase sticky top-0">
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>Name/Description</TableHead>
              <TableHead>Price per unit</TableHead>
              <TableHead className="w-[150px]">Duration</TableHead>
              <TableHead className="w-[150px]">Quantity</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allServices?.map((service, index) => {
              const isSelected = selectedServices[service.id];
              const quantity = isSelected?.quantity;

              return (
                <TableRow key={service.id + index.toString()}>
                  <TableCell className="w-12">
                    <Checkbox
                      checked={!!isSelected}
                      onCheckedChange={(checked: boolean) =>
                        handleServiceToggle(service as ZAddedService, checked)
                      }
                      className="data-[state=checked]:bg-red data-[state=checked]:border-red"
                      disabled={service.isRequired && !!isSelected}
                    />
                  </TableCell>
                  <TableCell className="min-w-[400px] max-w-[400px] overflow-hidden">
                    <Column className="flex-1">
                      <Text
                        value={(service as any).extra_name || service.name || service.serviceName}
                        className="text-lg font-medium break-words whitespace-normal"
                      />
                      <Text
                        value={service.description || "No description"}
                        className="text-sm text-neutral-gray break-words whitespace-normal"
                      />
                    </Column>
                  </TableCell>
                  <TableCell>
                    <PriceColumnContext service={service as any} />
                  </TableCell>
                  <TableCell>{service.duration || charterDuration}</TableCell>
                  <TableCell>
                    <NumberBox
                      className="w-16 text-center"
                      isInputAbled={false}
                      value={quantity}
                      onChange={(value) => {
                        if (typeof value === "number") {
                          handleQuantityChange(service.id, value);
                        }
                      }}
                      min={service.minQuantity}
                      max={service.maxQuantity}
                      disabled={!isSelected || service.isRequired}
                      readOnly={
                        !isSelected || service.isRequired || service.priceType?.includes("flat")
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Text
                      value={isSelected?.service?.subTotal?.toString() || "0"}
                      className={`text-lg ${isSelected ? "text-red-600" : "text-gray-400"}`}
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
