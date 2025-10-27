import { Button } from "@workspace/ui/components/button";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Trash2 } from "lucide-react";

import { ServiceForm } from "./dialog-service";

type Props = {
  services: ServiceForm[];
  onRemove: (index: number) => void;
  onQuantityChange: (index: number, quantity: number) => void;
  readOnly?: boolean;
};

export function ServiceTable({ services, onRemove, onQuantityChange, readOnly }: Props) {
  const defaultServices: ServiceForm[] = [
    {
      extra: { id: 0, extra_name: "Hourly Rate" },
      serviceName: "Hourly Rate",
      quantity: 1,
      description: "Thursdays to Sundays in December includes Captain, Crew & Wait Staff",
    },
    {
      extra: { id: 0, extra_name: "Wharf Fees" },
      serviceName: "Wharf Fees",
      quantity: 1,
      description: "Thursdays to Sundays in December includes Captain, Crew & Wait Staff",
    },
  ];

  const allServices = [...defaultServices, ...services];
  return (
    <div className="max-h-[250px] overflow-y-auto">
      <Table>
        <TableHeader className="bg-off-white sticky top-0 z-10">
          <TableRow ignoreHover>
            <TableHead className="w-2/5">Service</TableHead>
            <TableHead className="w-1/5">Quantity</TableHead>
            <TableHead className="w-1/5">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {allServices.map((item, index) => {
            const isDefault = index < defaultServices.length;

            return (
              <TableRow key={index}>
                <TableCell>
                  <h2>{item.serviceName}</h2>
                  <p className="text-input-label text-xs mt-2">{item.description}</p>
                </TableCell>
                <TableCell>
                  <NumberBox
                    min={1}
                    max={99999}
                    value={item.quantity}
                    onChange={(newQty) => {
                      if (!isDefault) {
                        onQuantityChange(index - defaultServices.length, Number(newQty));
                      }
                    }}
                    readOnly={readOnly || isDefault}
                  />
                </TableCell>
                <TableCell>
                  {!readOnly && !isDefault && (
                    <Button
                      type="button"
                      variant="table"
                      size="table"
                      onClick={() => onRemove(index - defaultServices.length)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
