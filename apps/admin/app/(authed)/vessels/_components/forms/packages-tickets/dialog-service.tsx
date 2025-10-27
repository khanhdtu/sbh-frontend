import { LoadingButton } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { DialogClose } from "@workspace/ui/components/dialog";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { useEffect, useState } from "react";

import { useVesselForm } from "../../../_hooks/vessel-form";

export type ServiceForm = {
  extra: { id: number; extra_name: string };
  serviceName: string;
  quantity: number;
  description: string;
};

export type ServiceOption = {
  id: number;
  serviceName: string;
  description: string;
  extra: { id: number; extra_name: string };
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (services: ServiceForm[]) => void;
  defaultSelected?: ServiceForm[];
}

export function ServiceDialog({ open, onOpenChange, onSubmit, defaultSelected = [] }: Props) {
  const [selectedServices, setSelectedServices] = useState<ServiceForm[]>([]);

  const { vessel } = useVesselForm();
  const additionalServices = vessel.additionalServices ?? [];

  // Convert to ServiceOption
  const mappedServices: ServiceOption[] = additionalServices.map((item: any) => ({
    id: item.extra.id,
    serviceName: item.extra.extra_name,
    description: "",
    extra: item.extra,
  }));

  useEffect(() => {
    if (open) {
      setSelectedServices(defaultSelected ?? []);
    }
  }, [open]);

  const toggleService = (service: ServiceOption) => {
    const exists = selectedServices.find((s) => s.serviceName === service.serviceName);
    if (exists) {
      setSelectedServices((prev) => prev.filter((s) => s.serviceName !== service.serviceName));
    } else {
      setSelectedServices((prev) => [
        ...prev,
        { serviceName: service.serviceName, quantity: 1, description: "", extra: service.extra },
      ]);
    }
  };

  const handleQuantityChange = (serviceName: string, quantity: number) => {
    setSelectedServices((prev) =>
      prev.map((s) => (s.serviceName === serviceName ? { ...s, quantity } : s))
    );
  };

  const handleSubmit = () => {
    const servicesWithExtra: ServiceForm[] = selectedServices.map((s) => {
      const matched = additionalServices.find(
        (item: any) => item.extra.extra_name === s.serviceName
      );
      return {
        ...s,
        extra: matched?.extra ?? { id: 0, extra_name: s.serviceName },
      };
    });
    onSubmit(servicesWithExtra);
    onOpenChange(false);
  };

  const isSelected = (name: string) => selectedServices.some((s) => s.serviceName === name);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl w-[800px]">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>Select Services</DialogTitle>
          <DialogClose asChild>
            <button type="button" className="text-black-500">
              ✕
            </button>
          </DialogClose>
        </DialogHeader>

        <div className="rounded-lg max-h-[400px] overflow-auto">
          <Table>
            <TableHeader className="bg-off-white sticky top-0 z-10">
              <TableRow ignoreHover>
                <TableHead className="w-1/2">Service</TableHead>
                <TableHead>Quantity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mappedServices.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="flex items-center gap-2">
                    <Checkbox
                      checked={isSelected(item.serviceName)}
                      onCheckedChange={() => toggleService(item)}
                    />
                    <span>{item.serviceName}</span>
                  </TableCell>
                  <TableCell>
                    <NumberBox
                      min={1}
                      max={99999}
                      disabled={!isSelected(item.serviceName)}
                      value={Number(
                        selectedServices.find((s) => s.serviceName === item.serviceName)
                          ?.quantity ?? 0
                      )}
                      onChange={(val) => handleQuantityChange(item.serviceName, Number(val))}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <DialogFooter className="mt-4 justify-end">
          <LoadingButton onClick={handleSubmit}>Add Services</LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
