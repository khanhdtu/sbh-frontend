import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  HorizontalFormField,
} from "@workspace/ui/components/form";
import { CheckOutlineIcon } from "@workspace/ui/components/icons";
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
import { UseFormReturn } from "react-hook-form";

import { MenuItemForm, SubMenuIncludedForm } from "../../schemas-client";
import { SubMenuSelect } from "../select";

type SubMenuIncludedProps = {
  form: UseFormReturn<MenuItemForm>;
  index: number;
  onRemove: () => void;
  removable: boolean;
};

export const SubMenuIncluded = ({ index, onRemove, removable, form }: SubMenuIncludedProps) => {
  // Watch the limitNoOfItems value to sync checkbox state on initialization
  const limitNoOfItemsValue = form.watch(`subItems.${index}.limitNoOfItems`);

  const [limitNoOfItemsCheckbox, setLimitNoOfItemsCheckbox] = useState(
    () => limitNoOfItemsValue !== undefined && limitNoOfItemsValue !== null
  );

  useEffect(() => {
    if (limitNoOfItemsCheckbox) {
      // Only set to 1 if there's no existing value - preserve existing values
      if (limitNoOfItemsValue === undefined || limitNoOfItemsValue === null) {
        form.setValue(`subItems.${index}.limitNoOfItems`, 1);
      }
      // If there's already a value, don't change it
    } else {
      form.setValue(`subItems.${index}.limitNoOfItems`, null);
    }
  }, [limitNoOfItemsCheckbox, limitNoOfItemsValue, form, index]);

  return (
    <div className="bg-off-white p-4 rounded-xl">
      <HorizontalFormField
        label="Sub-menu"
        control={form.control}
        name={`subItems.${index}.subCateringMenu`}
        required
        render={({ field }) => {
          return (
            <SubMenuSelect
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value);
              }}
              selectedValues={form.getValues("subItems")?.map((item) => item.subCateringMenu)}
            />
          );
        }}
      />
      <div className="flex items-center space-x-2">
        <Checkbox
          checked={limitNoOfItemsCheckbox}
          onCheckedChange={(checked) => {
            setLimitNoOfItemsCheckbox(checked as boolean);
          }}
          id={`limitNoOfItemsCheckbox-${index}`}
        />
        <FormLabel
          className="text-input-text-filled font-normal"
          htmlFor={`limitNoOfItemsCheckbox-${index}`}
        >
          Limit No. of Items
        </FormLabel>
      </div>
      {limitNoOfItemsCheckbox && (
        <FormField
          control={form.control}
          name={`subItems.${index}.limitNoOfItems`}
          render={({ field }) => (
            <FormItem className="flex items-center space-x-12">
              <FormLabel className="text-neutral-gray">Allowed no. of items</FormLabel>
              <FormControl>
                <NumberBox
                  value={field.value ?? 1}
                  onChange={field.onChange}
                  min={1}
                  defaultValue={1}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
      <FormField
        control={form.control}
        name={`subItems.${index}.additionalSelection`}
        render={({ field }) => (
          <FormItem className="flex items-center space-x-2 mt-4">
            <FormControl>
              <Checkbox checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <FormLabel className="text-input-text-filled font-normal">
              Additional Selection
            </FormLabel>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="flex justify-end">
        {removable && (
          <Button type="button" variant="ghost" className="text-red-600" onClick={onRemove}>
            Remove
          </Button>
        )}
      </div>
    </div>
  );
};

type SubMenuIncludedTableProps = {
  value: SubMenuIncludedForm[];
};

export const SubMenuIncludedTable = ({ value }: SubMenuIncludedTableProps) => {
  return (
    <Table containerClassName="border-none rounded-none">
      <TableHeader className="bg-table-head-background-default">
        <TableRow className="uppercase" ignoreHover>
          <TableHead className="w-5/12 px-4">Sub-Menu</TableHead>
          <TableHead className="w-5/12 px-4">Allowed Qty</TableHead>
          <TableHead className="w-2/12 px-4">Additional Selection</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="text-table-text-primary">
        {value?.map((item, index) => (
          <TableRow key={`${index}-${item.subCateringMenu.menuName}`}>
            <TableCell size="medium">{item.subCateringMenu.menuName}</TableCell>
            <TableCell>{item.limitNoOfItems ? item.limitNoOfItems : "N/A"}</TableCell>
            <TableCell className="flex items-center justify-center">
              {item.additionalSelection ? <CheckOutlineIcon /> : null}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
