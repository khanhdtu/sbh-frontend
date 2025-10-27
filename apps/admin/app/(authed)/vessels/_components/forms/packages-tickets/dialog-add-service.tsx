import { api } from "@admin/trpc/react";
import { LoadingButton } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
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

export type AdditionalServiceForm = {
  extra: {
    id: number;
    extra_name: string;
  };
  quantity: number;
};

export type ExtraOption = {
  id: number;
  extra_name: string;
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (services: AdditionalServiceForm[]) => void;
  defaultSelected?: AdditionalServiceForm[];
}

export function AdditionalServiceDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultSelected = [],
}: Props) {
  const [selectedServices, setSelectedServices] = useState<AdditionalServiceForm[]>([]);

  const { vessel } = useVesselForm();

  const availableExtras: ExtraOption[] =
    vessel?.additionalServices
      ?.map((s) => s?.extra)
      .filter((e): e is ExtraOption => e?.id !== undefined && e?.extra_name !== undefined) ?? [];

  const { data: extras } = api.extra.list.useQuery({
    pagination: { pageIndex: 0, pageSize: 1000 },
    filters: { status: "activated" },
  });

  const finalExtras: ExtraOption[] =
    extras?.data?.filter(
      (extraFromApi) => !availableExtras.some((available) => available.id === extraFromApi.id)
    ) ?? [];

  useEffect(() => {
    if (open) {
      setSelectedServices(defaultSelected ?? []);
    }
  }, [open]);

  const toggleService = (extra: ExtraOption) => {
    const exists = selectedServices.find((s) => s.extra.id === extra.id);
    if (exists) {
      setSelectedServices((prev) => prev.filter((s) => s.extra.id !== extra.id));
    } else {
      setSelectedServices((prev) => [
        ...prev,
        { extra: { id: extra.id, extra_name: extra.extra_name }, quantity: 1 },
      ]);
    }
  };

  const handleQuantityChange = (extraId: number, quantity: number) => {
    setSelectedServices((prev) =>
      prev.map((s) => (s.extra.id === extraId ? { ...s, quantity } : s))
    );
  };

  const isSelected = (extraId: number) => selectedServices.some((s) => s.extra.id === extraId);

  const handleSubmit = () => {
    onSubmit(selectedServices);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl w-[800px]">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>Select Additional Services</DialogTitle>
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
              {finalExtras.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="flex items-center gap-2">
                    <Checkbox
                      checked={isSelected(item.id)}
                      onCheckedChange={() => toggleService(item)}
                    />
                    <span>{item.extra_name}</span>
                  </TableCell>
                  <TableCell>
                    <NumberBox
                      min={1}
                      max={99999}
                      disabled={!isSelected(item.id)}
                      value={selectedServices.find((s) => s.extra.id === item.id)?.quantity ?? 0}
                      onChange={(val) => handleQuantityChange(item.id, Number(val))}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {finalExtras.length > 0 && (
          <DialogFooter className="mt-4 justify-end">
            <LoadingButton onClick={handleSubmit}>Add Additional Services</LoadingButton>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
