// import { Button } from "@workspace/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";

// import { Trash2 } from "lucide-react";
import { useVesselForm } from "../../../_hooks/vessel-form";

export function OtherTable() {
  const { vessel } = useVesselForm();
  const others = vessel?.additionalFees ?? [];

  return (
    <div className="max-h-[250px] overflow-y-auto">
      <Table>
        <TableHeader className="bg-off-white sticky top-0 z-10">
          <TableRow ignoreHover>
            <TableHead className="w-1/5">Type</TableHead>
            <TableHead className="w-1/5">Price</TableHead>
            <TableHead className="w-3/5">Description</TableHead>
            {/* <TableHead className="w-1/5">Action</TableHead> */}
          </TableRow>
        </TableHeader>
        <TableBody>
          {others
            .filter((i) => i.required === true)
            .map((item, index) => (
              <TableRow key={index}>
                <TableCell>
                  <h2>{item?.type?.value}</h2>
                </TableCell>
                <TableCell>
                  <h2>{item?.price}</h2>
                </TableCell>
                <TableCell>
                  <h2>{item?.description}</h2>
                </TableCell>
                {/* <TableCell>
                <Button
                  type="button"
                  variant="table"
                  size="table"
                  onClick={() => console.log("123")}
                >
                  <Trash2 className="size-4" />
                </Button>
              </TableCell> */}
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}
