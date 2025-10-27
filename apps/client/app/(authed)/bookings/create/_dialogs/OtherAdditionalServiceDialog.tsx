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

export function OtherAdditionalServiceDialog({
  trigger,
  onAddServices,
  addedAdditionalOthers,
  availableAdditionalServices,
}: {
  trigger: ReactNode;
  onAddServices: (services: any[]) => void;
  addedAdditionalOthers: any[];
  availableAdditionalServices: any[];
}) {
  const [open, setOpen] = useState(false);
  const [selectedServices, setSelectedServices] = useState<{
    [key: string]: { service: any; quantity: number };
  }>({});

  // Initialize selected services with existing added services
  useEffect(() => {
    const initialSelected: { [key: string]: { service: any; quantity: number } } = {};
    addedAdditionalOthers?.forEach((service) => {
      initialSelected[service.id] = {
        service: service,
        quantity: service.quantity || service.minQuantity || 1,
      };
    });

    // Auto-select required services from available services
    availableAdditionalServices?.forEach((service) => {
      if (service.isRequired && !initialSelected[service.id]) {
        initialSelected[service.id] = {
          service: service,
          quantity: service.minQuantity || 1,
        };
      }
    });

    setSelectedServices(initialSelected);
  }, [addedAdditionalOthers, availableAdditionalServices, open]);

  const handleServiceToggle = (service: any, checked: boolean) => {
    // Prevent deselecting required services
    if (!checked && service.isRequired) {
      return;
    }

    if (checked) {
      setSelectedServices((prev) => ({
        ...prev,
        [service.id]: {
          service: service,
          quantity: service.minQuantity || 1,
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
      },
    }));
  };

  const handleSubmit = () => {
    const servicesToAdd = Object.values(selectedServices).map(({ service, quantity }) => ({
      ...service,
      extraId: service.id,
      quantity: quantity,
      subTotal: (service.price || 0) * quantity,
      isAllowedEdit: true,
      isAllowedEditQuantity: true,
    }));

    onAddServices(servicesToAdd);
    setOpen(false);
  };

  // Filter out services that are already in addedAdditionalOthers
  const filteredAvailableServices =
    availableAdditionalServices?.filter(
      (service) => !addedAdditionalOthers?.some((addedService) => addedService.id === service.id)
    ) || [];

  const allServices = [...(addedAdditionalOthers || []), ...filteredAvailableServices];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] flex flex-col">
        <DialogHeader className="flex flex-row justify-between flex-shrink-0">
          <DialogTitle>Add or Update Other Additional Services</DialogTitle>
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
              <TableHead className="w-[150px]">Quantity</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allServices
              ?.sort((i) => (i.isRequired ? -1 : 1))
              .map((service, index) => {
                const isSelected = selectedServices[service.id];
                const quantity = isSelected?.quantity || 0;
                const subtotal = (service.price || 0) * quantity;

                return (
                  <TableRow key={service.id + index + service.extraId}>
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
                          value={service.extra_name || service.name || service.serviceName}
                          className="text-lg font-medium break-words whitespace-normal"
                        />
                        <Text
                          value={service.description || "No description"}
                          className="text-sm text-neutral-gray break-words whitespace-normal"
                        />
                      </Column>
                    </TableCell>
                    <TableCell>
                      <Text
                        value={service.priceByText || `${service.price || 0}`}
                        className="text-lg"
                      />
                    </TableCell>
                    <TableCell>
                      <NumberBox
                        value={quantity}
                        onChange={(value) => {
                          if (typeof value === "number") {
                            handleQuantityChange(service.id, value);
                          }
                        }}
                        min={service.minQuantity || 0}
                        max={service.maxQuantity || 99}
                        className="w-16 text-center"
                        disabled={!isSelected}
                      />
                    </TableCell>
                    <TableCell>
                      <Text
                        value={`${subtotal}`}
                        className={`text-lg ${subtotal > 0 ? "text-red-600" : "text-gray-400"}`}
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
