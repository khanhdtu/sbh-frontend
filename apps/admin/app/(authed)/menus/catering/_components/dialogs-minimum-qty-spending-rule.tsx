import { days, months } from "@admin/app/utils/time";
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
} from "@workspace/ui/components/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { XIcon } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { z } from "zod";

import { qtyOrSpendingRuleClientSchema } from "../schemas-client";

interface Props {
  // Add Dialog
  isAddDialogOpen: boolean;
  setIsAddDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  addForm: UseFormReturn<z.infer<typeof qtyOrSpendingRuleClientSchema>>;
  addFormOnSubmit: (data: z.infer<typeof qtyOrSpendingRuleClientSchema>) => void;
  handleCloseAddDialog?: () => void;

  // Edit Dialog
  isEditDialogOpen: boolean;
  setIsEditDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editForm: UseFormReturn<z.infer<typeof qtyOrSpendingRuleClientSchema>>;
  editFormOnSubmit: (data: z.infer<typeof qtyOrSpendingRuleClientSchema>) => void;
  handleCloseEditDialog: () => void;
}

export function DialogsMinimumQtySpendingRule(props: Props) {
  const {
    // Add Dialog
    isAddDialogOpen,
    setIsAddDialogOpen,
    addForm,
    addFormOnSubmit,
    handleCloseAddDialog,

    // Edit Dialog
    isEditDialogOpen,
    setIsEditDialogOpen,
    editForm,
    editFormOnSubmit,
    handleCloseEditDialog,
  } = props;

  return (
    <>
      {/* 2.2.a. Menu Configuration - Add New Minimum Qty/Spending Rules Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
          <Form {...addForm}>
            <form
              data-slot="menu-configuration-add-minimum-qty-spending-rules-sub-form"
              onSubmit={addForm.handleSubmit(addFormOnSubmit)}
            >
              <DialogHeader className="flex flex-row justify-between">
                <DialogTitle>New Minimum Qty / Spending Rules</DialogTitle>
                <DialogDescription className="sr-only">
                  Add New Minimum Qty / Spending Rules
                </DialogDescription>
                <DialogClose asChild>
                  <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
                    <XIcon className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </Button>
                </DialogClose>
              </DialogHeader>
              <div className="mt-8 flex flex-col gap-4">
                <FormField
                  control={addForm.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem className="flex">
                      <FormLabel className="lg:mr-20">Rule Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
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

                {/* This code in comment doesn't work, and I don't know why, but let's keep it here for reference */}
                {/* <FormField
                  control={addForm.control}
                  name={
                    addForm.watch("type") === "MINIMUM_QTY"
                      ? "minimumQtyValue"
                      : "spendingRuleValue"
                  }
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex">
                        <FormLabel className="mr-25.5" required>
                          Value
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="lg:w-84"
                            start={addForm.watch("type") === "MINIMUM_QTY" ? undefined : "AUD"}
                            placeholder={
                              addForm.watch("type") === "MINIMUM_QTY"
                                ? "Minimum Quantity"
                                : "Minimum Spending"
                            }
                            {...field}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-3" />
                    </FormItem>
                  )}
                /> */}

                {addForm.watch("type") === "MINIMUM_QTY" && (
                  <FormField
                    control={addForm.control}
                    name="minimumQtyValue"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex">
                          <FormLabel className="mr-25.5" required>
                            Value
                          </FormLabel>
                          <FormControl>
                            <Input className="lg:w-84" placeholder="Minimum Quantity" {...field} />
                          </FormControl>
                        </div>
                        <FormMessage className="mt-3" />
                      </FormItem>
                    )}
                  />
                )}

                {addForm.watch("type") === "SPENDING_RULE" && (
                  <FormField
                    control={addForm.control}
                    name="spendingRuleValue"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex">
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
                  control={addForm.control}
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

                {addForm.watch("applicableTime") && (
                  <>
                    <FormField
                      control={addForm.control}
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
                                          : field.onChange(
                                              field.value?.filter((v) => v !== item.id)
                                            );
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
                      control={addForm.control}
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
                                          : field.onChange(
                                              field.value?.filter((v) => v !== item.id)
                                            );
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
              </div>
              <DialogFooter className="mt-8 justify-between">
                <Button variant="secondary" type="button" onClick={handleCloseAddDialog}>
                  Close
                </Button>
                <Button type="submit">Add Rule</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* 2.2.b. Menu Configuration - Edit Minimum Qty/Spending Rules Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
          <Form {...editForm}>
            <form
              data-slot="menu-configuration-add-minimum-qty-spending-rules-sub-form"
              onSubmit={editForm.handleSubmit(editFormOnSubmit)}
            >
              <DialogHeader className="flex flex-row justify-between">
                <DialogTitle>Edit Minimum Qty / Spending Rules</DialogTitle>
                <DialogDescription className="sr-only">
                  Edit Minimum Qty / Spending Rules
                </DialogDescription>
                <DialogClose asChild>
                  <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
                    <XIcon className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </Button>
                </DialogClose>
              </DialogHeader>
              <div className="mt-8 flex flex-col gap-4">
                <FormField
                  control={editForm.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem className="flex">
                      <FormLabel className="lg:mr-20">Rule Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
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

                {/* This code in comment doesn't work, and I don't know why, but let's keep it here for reference */}
                {/* <FormField
                  control={editForm.control}
                  name={
                    editForm.watch("type") === "MINIMUM_QTY"
                      ? "minimumQtyValue"
                      : "spendingRuleValue"
                  }
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex">
                        <FormLabel className="mr-25.5" required>
                          Value
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="lg:w-84"
                            start={editForm.watch("type") === "MINIMUM_QTY" ? undefined : "AUD"}
                            placeholder={
                              editForm.watch("type") === "MINIMUM_QTY"
                                ? "Minimum Quantity"
                                : "Minimum Spending"
                            }
                            {...field}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-3" />
                    </FormItem>
                  )}
                /> */}

                {editForm.watch("type") === "MINIMUM_QTY" && (
                  <FormField
                    control={editForm.control}
                    name="minimumQtyValue"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex">
                          <FormLabel className="mr-25.5" required>
                            Value
                          </FormLabel>
                          <FormControl>
                            <Input className="lg:w-84" placeholder="Minimum Quantity" {...field} />
                          </FormControl>
                        </div>
                        <FormMessage className="mt-3" />
                      </FormItem>
                    )}
                  />
                )}

                {editForm.watch("type") === "SPENDING_RULE" && (
                  <FormField
                    control={editForm.control}
                    name="spendingRuleValue"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex">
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
                  control={editForm.control}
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

                {editForm.watch("applicableTime") && (
                  <>
                    <FormField
                      control={editForm.control}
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
                                          : field.onChange(
                                              field.value?.filter((v) => v !== item.id)
                                            );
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
                      control={editForm.control}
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
                                          : field.onChange(
                                              field.value?.filter((v) => v !== item.id)
                                            );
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
              </div>
              <DialogFooter className="mt-8 justify-between">
                <Button variant="secondary" type="button" onClick={handleCloseEditDialog}>
                  Cancel
                </Button>
                <Button type="submit">Save Rule</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
