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

export type AdditionalServiceForm = {
  extra: {
    id: number;
    extra_name: string;
  };
  quantity: number;
};

type Props = {
  services: AdditionalServiceForm[];
  onRemove: (index: number) => void;
  onQuantityChange: (index: number, quantity: number) => void;
  readOnly?: boolean;
};

export function AdditionalServiceTable({ services, onRemove, onQuantityChange, readOnly }: Props) {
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
          {services.map((item, index) => (
            <TableRow key={item.extra.id}>
              <TableCell>
                <h2>{item.extra.extra_name}</h2>
              </TableCell>
              <TableCell>
                <NumberBox
                  min={1}
                  max={99999}
                  value={item.quantity}
                  onChange={(newQty) => {
                    onQuantityChange(index, Number(newQty));
                  }}
                  readOnly={readOnly}
                />
              </TableCell>
              <TableCell>
                {!readOnly && (
                  <Button
                    type="button"
                    variant="table"
                    size="table"
                    onClick={() => onRemove(index)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
