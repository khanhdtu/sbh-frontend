import { type ZAddedService } from "@client/app/(authed)/bookings/_schemas/z-added-service";
import { type ZAddedBeverageService } from "@client/app/(authed)/bookings/_schemas/z-added-service";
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
import { Column, Row } from "@workspace/ui/components/flex";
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

// Extended type for services with uniqueId
interface ExtendedService extends ZAddedService {
  uniqueId?: string;
  menuItemId?: number;
  rootId?: number;
  menuItem?: {
    id: number;
    name: string;
    price: number;
    priceType: string;
  };
}
export function BeverageServiceDialog({
  trigger,
  onAddServices,
  addedBeverageServices,
  availableBeverageServices,
  guestAmount,
  duration,
}: {
  trigger: ReactNode;
  onAddServices: (services: ZAddedBeverageService[]) => void;
  addedBeverageServices: ZAddedBeverageService[];
  availableBeverageServices: ZAvailableService[];
  guestAmount: number;
  duration: number;
}) {
  const [open, setOpen] = useState(false);
  const [selectedServices, setSelectedServices] = useState<{
    [key: string]: { service: ExtendedService; quantity: number };
  }>({});
  const [subTotal, setSubTotal] = useState(0);

  // Helper function to generate unique ID for beverage items
  const generateUniqueId = (service: any): ExtendedService[] => {
    // For structure with menuItem object (current structure)
    if (service.menuItem && typeof service.menuItem === "object") {
      return [
        {
          ...service,
          ...service.menuItem,
          id: `${service.id}_${service.menuItem.id}`, // Combine root ID + menuItem ID
          uniqueId: `${service.id}_${service.menuItem.id}`,
          menuItemId: service.menuItem.id,
          rootId: service.id,
          price: service.menuItem.price,
          description: service.menuItem.description,
          name: service.menuItem.name,
        },
      ];
    }

    // For old structure with menuItems array (fallback)
    if (service.menuItems && Array.isArray(service.menuItems)) {
      return service.menuItems.map((menuItem: any) => ({
        ...service,
        ...menuItem,
        id: `${service.id}_${menuItem.id}`,
        uniqueId: `${service.id}_${menuItem.id}`,
        menuItemId: menuItem.id,
        rootId: service.id,
        price: menuItem.price,
        description: menuItem.description,
        name: menuItem.name,
      }));
    }

    // For old structure, return as is
    return [service];
  };

  // Helper function to calculate total price
  const calculateTotalPrice = (service: any) => {
    // Handle structure with menuItem object
    if (service.menuItem && typeof service.menuItem === "object") {
      return service.menuItem.price || 0;
    }

    // Handle structure with menuItems array
    if (service.menuItems && Array.isArray(service.menuItems)) {
      return service.menuItems.reduce((total: number, menuItem: any) => {
        return total + (menuItem.price || 0);
      }, 0);
    }

    return service.price || 0;
  };

  // Helper function to format price - if integer keep as is, otherwise round to 1 decimal
  const formatPrice = (price: number) => {
    return Number.isInteger(price) ? price.toString() : price.toFixed(1);
  };

  // Helper function to build total context with newPrice support
  const buildTotalContext = (service: any, quantity: number) => {
    const basePrice = service.price || calculateTotalPrice(service);

    if (service.newPrice && service.newPriceType?.toLowerCase()?.includes("percentage")) {
      const percentageAmount = (service.newPrice * basePrice) / 100;
      const totalPrice = (basePrice + percentageAmount) * quantity * duration;
      return <Text value={formatPrice(totalPrice)} className="text-lg text-red-600" />;
    }

    const totalPrice = basePrice * quantity * duration;
    return <Text value={formatPrice(totalPrice)} className="text-lg text-red-600" />;
  };

  // Initialize selected services with existing added services
  useEffect(() => {
    if (!open) return;

    const normalizeService = (service: any): ExtendedService => {
      const uniqueId =
        service.uniqueId ||
        (service.menuItem?.id ? `${service.id}_${service.menuItem.id}` : String(service.id));
      const rootId = service.rootId || service.id;
      return { ...service, uniqueId, rootId };
    };

    const normalizedAddedServices = (addedBeverageServices || []).map(normalizeService);
    const normalizedAvailableServices = (availableBeverageServices || []).map(normalizeService);

    const allAvailableServices =
      normalizedAvailableServices.flatMap((service) => generateUniqueId(service)) || [];

    const initialSelected: Record<string, { service: ExtendedService; quantity: number }> = {};

    // --- Auto-select dịch vụ đã có ---
    normalizedAddedServices.forEach((service) => {
      const uniqueId = service.uniqueId ?? String(service.id);
      initialSelected[uniqueId] = {
        service,
        quantity: service.quantity || guestAmount || service.minQuantity || 1,
      };
    });

    // --- Auto-select required ---
    allAvailableServices.forEach((service) => {
      const uniqueId = service.uniqueId ?? String(service.id);

      if (service.isRequired && !initialSelected[uniqueId]) {
        initialSelected[uniqueId] = {
          service,
          quantity: guestAmount || service.minQuantity || 1,
        };
      }
    });

    setSelectedServices(initialSelected);
  }, [open, addedBeverageServices, availableBeverageServices, guestAmount]);

  useEffect(() => {
    let total = 0;

    Object.values(selectedServices).forEach(({ service, quantity }) => {
      const basePrice = service.price || calculateTotalPrice(service);

      let serviceSubTotal: number;

      if (service.newPrice && service.newPriceType?.toLowerCase()?.includes("percentage")) {
        const percentageAmount = (service.newPrice * basePrice) / 100;
        serviceSubTotal = (basePrice + percentageAmount) * quantity * duration;
      } else if (
        service.eventPrice &&
        service.eventPriceType?.toLowerCase()?.includes("percentage")
      ) {
        const percentageAmount = (service.eventPrice * basePrice) / 100;
        serviceSubTotal = (basePrice + percentageAmount) * quantity * duration;
      } else if (service.newPrice && service.eventPrice) {
        serviceSubTotal =
          (basePrice + (service.newPrice || 0) + (service.eventPrice || 0)) * quantity * duration;
      } else if (service.newPrice) {
        serviceSubTotal = (basePrice + (service.newPrice || 0)) * quantity * duration;
      } else if (service.eventPrice) {
        serviceSubTotal = (basePrice + (service.eventPrice || 0)) * quantity * duration;
      } else {
        serviceSubTotal = basePrice * quantity * duration;
      }

      total += serviceSubTotal;
    });

    setSubTotal(total);
  }, [selectedServices]);

  const handleServiceToggle = (service: ExtendedService, checked: boolean) => {
    if (!checked && service.isRequired) return;

    const uniqueId =
      service.uniqueId ||
      (service.menuItem?.id ? `${service.id}_${service.menuItem.id}` : String(service.id));

    setSelectedServices((prev) => {
      const newSelected = { ...prev };
      if (checked) {
        newSelected[uniqueId] = {
          service,
          quantity: guestAmount || service.minQuantity || 1,
        };
      } else {
        delete newSelected[uniqueId];
      }
      return newSelected;
    });
  };

  const handleQuantityChange = (serviceId: string, quantity: number) => {
    setSelectedServices((prev) => ({
      ...prev,
      [serviceId]: {
        ...prev[serviceId],
        quantity,
      },
    }));
  };

  const handleSubmit = () => {
    console.log("selectedServices", selectedServices);

    const servicesToAdd = Object.values(selectedServices).map(({ service, quantity }) => {
      const basePrice = service.price || calculateTotalPrice(service);
      let subTotal: number;

      if (service.newPrice && service.newPriceType?.toLowerCase()?.includes("percentage")) {
        const percentageAmount = (service.newPrice * basePrice) / 100;
        subTotal = (basePrice + percentageAmount) * quantity * duration;
      } else {
        subTotal = basePrice * quantity * duration;
      }

      return {
        ...service,
        quantity,
        price: basePrice,
        priceType: "perGuestxDuration",
        guestAmount: quantity,
        duration,
        subTotal,
        isAllowedEdit: true,
        isAllowedEditQuantity: true,
      };
    });

    onAddServices(servicesToAdd);
    setOpen(false);
  };

  const normalizeService = (service: any): ExtendedService => {
    const uniqueId =
      service.uniqueId ||
      (service.menuItem?.id ? `${service.id}_${service.menuItem.id}` : String(service.id));
    const rootId = service.rootId || service.id;
    return { ...service, uniqueId, rootId };
  };

  const normalizedAddedServices = (addedBeverageServices || []).map(normalizeService);
  const normalizedAvailableServices = (availableBeverageServices || []).map(normalizeService);
  const allAvailableServices =
    normalizedAvailableServices.flatMap((service) => generateUniqueId(service)) || [];

  const addedServiceUniqueIds = new Set(normalizedAddedServices.map((s) => s.uniqueId));

  const filteredAvailableServices = allAvailableServices.filter(
    (s) => !addedServiceUniqueIds.has(s.uniqueId)
  );

  const allServices = [
    ...normalizedAddedServices.map((s) => ({
      ...s,
      backgroundColor: "bg-red-50",
    })),
    ...filteredAvailableServices,
  ];

  let currentBackground = "bg-white";
  const servicesWithBackgroundColor = allServices.map((service, index) => {
    const currentRootId = service.rootId;
    const previousRootId = index > 0 ? allServices[index - 1].rootId : null;

    if (index === 0) currentBackground = "bg-white";
    else if (currentRootId !== previousRootId)
      currentBackground = currentBackground === "bg-white" ? "bg-red-50" : "bg-white";

    return { ...service, backgroundColor: currentBackground };
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] flex flex-col">
        <DialogHeader className="flex flex-row justify-between flex-shrink-0">
          <DialogTitle>Add or Update Beverage Services</DialogTitle>
          <DialogClose asChild>
            <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
              <XIcon className="size-5" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogHeader>

        <Table className="flex-1 overflow-auto min-h-0">
          <TableHeader className="bg-off-white uppercase sticky top-0 z-10">
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>Menu</TableHead>
              <TableHead>Price per unit</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead className="w-[150px]">Quantity</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {servicesWithBackgroundColor.map((service, index) => {
              const uniqueId = (service as ExtendedService).uniqueId || service.id;
              const isSelected = selectedServices[uniqueId];
              const quantity = isSelected?.quantity || 0;

              return (
                <TableRow key={uniqueId + index.toString()} className={service.backgroundColor}>
                  <TableCell>
                    <Checkbox
                      checked={!!isSelected}
                      onCheckedChange={(checked: boolean) =>
                        handleServiceToggle(service as ExtendedService, checked)
                      }
                      className="data-[state=checked]:bg-red data-[state=checked]:border-red"
                      disabled={service.isRequired && !!isSelected}
                    />
                  </TableCell>
                  <TableCell className="max-w-[400px] overflow-hidden">
                    <Column className="flex-1 w-full">
                      <Text
                        value={service.description || ""}
                        className="text-lg break-words whitespace-normal"
                      />
                      <Text
                        value={service?.menuName || service?.name}
                        className="text-sm text-neutral-gray break-words whitespace-normal"
                      />
                    </Column>
                  </TableCell>
                  <TableCell>
                    <PriceColumnContext
                      service={service}
                      defaultPrice={service.price || calculateTotalPrice(service)}
                    />
                  </TableCell>
                  <TableCell>
                    <Text value={service.duration?.toString() || duration?.toString() || "1"} />
                  </TableCell>
                  <TableCell>
                    {isSelected ? (
                      <NumberBox
                        className="w-[100px]"
                        value={quantity}
                        onChange={(value) => {
                          if (typeof value === "number") {
                            handleQuantityChange(uniqueId, value);
                          }
                        }}
                        min={service.minQuantity || 1}
                        max={service.maxQuantity || 99}
                        readOnly={service.fixedNumberGuess === true}
                      />
                    ) : (
                      <Text value="0" className="text-gray-400" />
                    )}
                  </TableCell>
                  <TableCell>
                    {isSelected ? (
                      buildTotalContext(service, quantity)
                    ) : (
                      <Text value="0" className="text-lg text-gray-400" />
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        <DialogFooter className="flex flex-col items-end justify-end gap-2">
          <Row className="gap-2 items-center justify-end">
            <Text value={`Subtotal:`} />
            <Text value={`AUD ${formatPrice(subTotal)}`} className="text-2xl font-bold text-red" />
          </Row>
          <Row className="gap-2 items-center justify-end">
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button onClick={handleSubmit} className="bg-red text-white">
              Update
            </Button>
          </Row>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
