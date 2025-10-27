"use client";

import { days, months } from "@admin/app/utils/time";
import { formatDayRanges, formatMonthRanges } from "@admin/app/utils/time";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  HorizontalFormField,
} from "@workspace/ui/components/form";
import { CheckOutlineIcon } from "@workspace/ui/components/icons";
import { Input } from "@workspace/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Textarea } from "@workspace/ui/components/textarea";
import { Pencil, Plus, Trash2, XIcon } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";

import { MenuItemForm, menuItemFormSchema } from "../../schemas-client";
import { MenuItemImage } from "../image";
import { SubMenuIncluded, SubMenuIncludedTable } from "./included";

interface Props {
  value?: MenuItemForm;
  onValueChange: (value: MenuItemForm) => void;
  trigger: ReactNode;
}

export function DialogsCateringMenuItem({ value, onValueChange, trigger }: Props) {
  const [open, setOpen] = useState(false);
  const [subMenuIncluded, setSubMenuIncluded] = useState(false);

  const form = useForm<MenuItemForm>({
    resolver: zodResolver(menuItemFormSchema),
    defaultValues: {
      ...value,
      type: "MINIMUM_QTY",
      minimumQtyValue: "",
      spendingRuleValue: "",
      applicableTime: false,
      days: [],
      months: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    name: "subItems",
    control: form.control,
  });

  useEffect(() => {
    if (open && value) {
      if (value.subItems && value.subItems.length > 0) {
        setSubMenuIncluded(true);
      } else {
        setSubMenuIncluded(false);
      }
      form.reset(value);
    } else if (!open) {
      setSubMenuIncluded(false);
      form.reset();
    }
  }, [open, value, form]);

  useEffect(() => {
    if (subMenuIncluded) {
      // Only set default subItems if there are no existing subItems
      const currentSubItems = form.getValues("subItems");
      if (!currentSubItems || currentSubItems.length === 0) {
        form.setValue("subItems", [
          {
            subCateringMenu: {
              id: 0,
              menuName: "",
            },
            limitNoOfItems: null,
            additionalSelection: false,
            uuid: uuidv4(),
          },
        ]);
      }
    } else {
      form.setValue("subItems", []);
    }
  }, [subMenuIncluded, form]);

  const onSubmit = (data: MenuItemForm) => {
    if (!data.uuid) data.uuid = uuidv4();
    onValueChange(data);
    setOpen(false);
  };

  const addSubMenu = () => {
    append({
      subCateringMenu: {
        id: 0,
        menuName: "",
      },
      limitNoOfItems: null,
      additionalSelection: false,
      uuid: uuidv4(),
    });
  };

  console.log("error", form.formState.errors);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
        <DialogHeader className="flex flex-row justify-between">
          <DialogTitle>{value ? "Edit" : "Add"} Catering Menu Item</DialogTitle>
          <DialogDescription className="sr-only">Add New Menu Item</DialogDescription>
          <DialogClose asChild>
            <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
              <XIcon className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogHeader>

        <Form {...form}>
          <form id="menu-item-form" className="flex flex-col gap-8 max-h-[70vh] overflow-y-auto">
            <HorizontalFormField
              control={form.control}
              className="col-span-2"
              messageClassName="-bottom-6"
              name="name"
              label="Name"
              required
              render={({ field }) => (
                <Input
                  placeholder="Item Name"
                  value={field.value ?? ""}
                  onChange={field.onChange}
                />
              )}
            />

            <HorizontalFormField
              control={form.control}
              name="description"
              label="Description"
              required
              className="col-span-2"
              render={({ field }) => (
                <Textarea
                  maxLength={9999}
                  rows={5}
                  style={{ overflowWrap: "anywhere" }}
                  className="min-h-40 break-words whitespace-pre-line"
                  placeholder="Description"
                  {...field}
                  value={field.value}
                />
              )}
            />

            <HorizontalFormField
              control={form.control}
              name="price"
              label="Price Per Unit (AUD)"
              required
              className="col-span-2"
              render={({ field }) => (
                <Input
                  start="AUD"
                  type="number"
                  className="appearance-textfield"
                  placeholder="Price Per Unit (AUD)"
                  value={field.value ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    field.onChange(value === "" ? null : parseFloat(value));
                  }}
                />
              )}
            />

            <HorizontalFormField
              control={form.control}
              name="image"
              label="Image"
              className="col-span-2"
              render={({ field }) => (
                <FormItem className="flex w-full">
                  <MenuItemImage value={form.watch("image")} onValueChange={field.onChange} />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem className="grid w-full gap-2 sm:gap-3 md:gap-4 grid-cols-1 sm:grid-cols-[8rem_1fr] md:grid-cols-[12rem_1fr] items-start col-span-2">
                  <FormLabel className="lg:mr-20">Rule Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value ?? "MINIMUM_QTY"}
                  >
                    <FormControl>
                      <SelectTrigger className="lg:w-84">
                        <SelectValue placeholder="Select a rule type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="lg:w-84">
                      <SelectItem value="MINIMUM_QTY">Minimum Quantity</SelectItem>
                      <SelectItem value="SPENDING_RULE">Minimum Spending</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.watch("type") === "MINIMUM_QTY" && (
              <FormField
                control={form.control}
                name="minimumQtyValue"
                render={({ field }) => (
                  <FormItem>
                    <div className="grid w-full gap-2 sm:gap-3 md:gap-4 grid-cols-1 sm:grid-cols-[8rem_1fr] md:grid-cols-[12rem_1fr] items-start col-span-2">
                      <FormLabel className="mr-25.5">Value</FormLabel>
                      <FormControl>
                        <Input className="lg:w-84" placeholder="Minimum Quantity" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage className="mt-3" />
                  </FormItem>
                )}
              />
            )}

            {form.watch("type") === "SPENDING_RULE" && (
              <FormField
                control={form.control}
                name="spendingRuleValue"
                render={({ field }) => (
                  <FormItem>
                    <div className="grid w-full gap-2 sm:gap-3 md:gap-4 grid-cols-1 sm:grid-cols-[8rem_1fr] md:grid-cols-[12rem_1fr] items-start col-span-2">
                      <FormLabel className="mr-25.5" required>
                        Value
                      </FormLabel>
                      <FormControl>
                        <Input
                          className="lg:w-84"
                          start="AUD"
                          placeholder="Minimum Spending"
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormMessage className="mt-3" />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="applicableTime"
              render={({ field }) => (
                <FormItem className="mt-2 flex items-center space-x-2">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel>Applicable Time</FormLabel>
                </FormItem>
              )}
            />

            {form.watch("applicableTime") && (
              <>
                <FormField
                  control={form.control}
                  name="days"
                  render={({ field }) => {
                    const allSelected = days.every((item) => field.value?.includes(item.id));
                    const toggleAll = () => {
                      if (allSelected) {
                        field.onChange([]);
                      } else {
                        field.onChange(days.map((item) => item.id));
                      }
                    };

                    return (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel className="mt-2" required>
                            Days
                          </FormLabel>
                          <button
                            type="button"
                            onClick={toggleAll}
                            className="text-sm text-button-red hover:underline"
                          >
                            {allSelected ? "Unselect All" : "Select All"}
                          </button>
                        </div>

                        <div className="mt-4 flex h-14 flex-wrap content-between space-x-4 xl:h-8 xl:space-x-8">
                          {days.map((item) => (
                            <FormItem
                              key={item.id}
                              className="flex min-w-28 flex-row items-center space-x-2"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, item.id])
                                      : field.onChange(field.value?.filter((v) => v !== item.id));
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">{item.value}</FormLabel>
                            </FormItem>
                          ))}
                        </div>
                        <FormMessage className="mt-4 xl:mt-2" />
                      </FormItem>
                    );
                  }}
                />
                <FormField
                  control={form.control}
                  name="months"
                  render={({ field }) => {
                    const allSelected = months.every((item) => field.value?.includes(item.id));
                    const toggleAll = () => {
                      if (allSelected) {
                        field.onChange([]);
                      } else {
                        field.onChange(months.map((item) => item.id));
                      }
                    };

                    return (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel required>Months</FormLabel>
                          <button
                            type="button"
                            onClick={toggleAll}
                            className="text-sm text-button-red hover:underline"
                          >
                            {allSelected ? "Unselect All" : "Select All"}
                          </button>
                        </div>

                        <div className="mt-4 flex h-16 min-h-24 max-w-[58rem] flex-wrap content-between space-x-4 lg:min-h-16 xl:space-x-8">
                          {months.map((item) => (
                            <FormItem
                              key={item.id}
                              className="flex min-w-28 flex-row items-center space-x-2"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, item.id])
                                      : field.onChange(field.value?.filter((v) => v !== item.id));
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">{item.value}</FormLabel>
                            </FormItem>
                          ))}
                        </div>
                        <FormMessage className="mt-4" />
                      </FormItem>
                    );
                  }}
                />
              </>
            )}

            <div className="flex items-center space-x-2">
              <FormField
                control={form.control}
                name="fixedNumberGuess"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="text-input-text-filled font-normal">
                      Fixed with number of guest
                    </FormLabel>
                  </FormItem>
                )}
              />
            </div>
            <div className="flex items-center space-x-2">
              <FormControl>
                <Checkbox
                  id="sub-menu-included"
                  checked={subMenuIncluded}
                  onCheckedChange={(checked) => setSubMenuIncluded(checked as boolean)}
                />
              </FormControl>
              <FormLabel htmlFor="sub-menu-included" className="text-input-text-filled font-normal">
                Sub-menu Included
              </FormLabel>
            </div>

            {subMenuIncluded && (
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <SubMenuIncluded
                    key={`sub-menu-included-${field.id}`}
                    form={form}
                    index={index}
                    onRemove={() => remove(index)}
                    removable={index > 0}
                  />
                ))}
                <Button
                  size="xs"
                  className="w-full"
                  type="button"
                  variant="secondary"
                  onClick={addSubMenu}
                >
                  <Plus />
                  Add Sub-menu
                </Button>
              </div>
            )}
          </form>
        </Form>
        <DialogFooter className="justify-between">
          <DialogClose asChild>
            <Button variant="secondary" type="button">
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" onClick={form.handleSubmit(onSubmit)}>
            {value ? "Update" : "Add"} Menu Item
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type CateringMenuItemTableProps = {
  value: MenuItemForm;
  onValueChange: (value: MenuItemForm) => void;
  onRemove: () => void;
  readonly?: boolean;
};

export const CateringMenuItemTable = ({
  value,
  onValueChange,
  onRemove,
  readonly = false,
}: CateringMenuItemTableProps) => {
  console.log(value);
  return (
    <Table>
      <TableHeader className="bg-table-head-background-default">
        <TableRow className="uppercase" ignoreHover>
          <TableHead className="w-1/6 px-4">Image</TableHead>
          <TableHead className="w-1/6 px-4">Name</TableHead>
          {/* <TableHead className="w-1/6 px-4">Description</TableHead> */}
          <TableHead className="w-1/6 px-4">Price Per Unit</TableHead>
          <TableHead className="w-1/6 px-4">Day</TableHead>
          <TableHead className="w-1/6 px-4">Month</TableHead>
          <TableHead className="w-1/6 px-4">Fixed Guest</TableHead>
          {!readonly && <TableHead className="w-28">Action</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody className="text-table-text-primary">
        <TableRow>
          <TableCell className="h-44 w-1/4 px-4">
            {value.image ? (
              <img
                src={value.image?.url}
                alt={value.image?.name ?? "Menu Item"}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-table-text-secondary">N/A</span>
            )}
          </TableCell>
          <TableCell size="medium">{value.name}</TableCell>
          {/* <TableCell size="normal">{value.description}</TableCell> */}
          <TableCell size="normal">{`AUD ${value.price}`}</TableCell>
          <TableCell className="w-1/2 px-4">
            {formatDayRanges(
              typeof value.days === "string"
                ? (value.days as string).split(",").map((d) => d.trim())
                : value.days
            )}
          </TableCell>
          <TableCell className="w-1/2 px-4">
            {formatMonthRanges(
              typeof value.months === "string"
                ? (value.months as string).split(",").map((m) => m.trim())
                : value.months
            )}
          </TableCell>
          <TableCell className="w-1/2 px-4">
            <div className="flex items-center justify-center">
              {value.fixedNumberGuess ? <CheckOutlineIcon /> : null}
            </div>
          </TableCell>
          {!readonly && (
            <TableCell>
              <Button variant="icon" size="icon" onClick={onRemove} type="button">
                <Trash2 className="h-6 w-6" />
              </Button>
              <DialogsCateringMenuItem
                value={value}
                onValueChange={(value) => onValueChange(value)}
                trigger={
                  <Button variant="icon" size="icon" type="button">
                    <Pencil className="h-6 w-6" />
                  </Button>
                }
              />
            </TableCell>
          )}
        </TableRow>
        {value.subItems && value.subItems.length > 0 && (
          <>
            <TableRow ignoreHover>
              <TableCell colSpan={8} className="font-medium text-base text-black">
                Sub-Menu Selection Rule(s)
              </TableCell>
            </TableRow>
            <TableRow ignoreHover>
              <TableCell colSpan={8} className="p-0">
                <SubMenuIncludedTable value={value.subItems} />
              </TableCell>
            </TableRow>
          </>
        )}
      </TableBody>
    </Table>
  );
};
