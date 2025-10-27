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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { useEffect, useState } from "react";

type CateringItem = {
  id: number;
  name: string;
  description?: string;
};

export type CateringRelatedMenu = {
  id: number;
  menuName: string;
  menuItems: CateringItem[];
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (menus: CateringRelatedMenu[]) => void;
  defaultSelected?: CateringRelatedMenu[];
};

export function CateringMenuRelatedDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultSelected = [],
}: Props) {
  const { data: response, isLoading, error } = api.cateringMenu.getAllPop.useQuery();
  const data = response?.data ?? [];

  const [selectedIds, setSelectedIds] = useState<number[]>(defaultSelected.map((item) => item.id));

  useEffect(() => {
    if (open) {
      setSelectedIds(defaultSelected.map((item) => item.id));
    }
  }, [open, defaultSelected]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
  };

  const isAllSelected = data.length > 0 && selectedIds.length === data.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map((item) => Number(item.id)));
    }
  };

  const handleSubmit = () => {
    const selectedMenus = data
      .filter(
        (item) => selectedIds.includes(Number(item.id)) && item.id !== null && item.menuName !== ""
      )
      .map(
        (item) =>
          ({
            id: Number(item.id),
            menuName: item.menuName,
            menuItems: item.menuItems,
          }) as CateringRelatedMenu
      );
    onSubmit(selectedMenus);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[800px] !max-w-none">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>Add Related Menus</DialogTitle>
          <DialogClose asChild>
            <button type="button" className="text-black-500">
              ✕
            </button>
          </DialogClose>
        </DialogHeader>

        {isLoading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="text-red-500">Failed to load menus.</p>
        ) : (
          <div className="rounded-lg max-h-[400px] overflow-auto">
            <Table>
              <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
                <TableRow ignoreHover>
                  <TableHead className="group px-4 py-6 flex items-center space-x-2">
                    <Checkbox checked={isAllSelected} onCheckedChange={toggleSelectAll} />
                    <span className="">Name/ Description</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="flex items-center space-x-2 font-medium">
                      <Checkbox
                        checked={selectedIds.includes(Number(item.id))}
                        onCheckedChange={() => toggleSelect(Number(item.id))}
                      />
                      <span>{item.menuName}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <DialogFooter className="mt-4 !justify-end">
          <LoadingButton onClick={handleSubmit}>Add Related Menus</LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
