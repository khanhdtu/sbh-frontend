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
import { XIcon } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { z } from "zod";

import { minimumRequiredCharterHourRuleClientSchema } from "../schemas-client";

interface Props {
  // Add Dialog
  isAddDialogOpen: boolean;
  setIsAddDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  addForm: UseFormReturn<z.infer<typeof minimumRequiredCharterHourRuleClientSchema>>;
  addFormOnSubmit: (data: z.infer<typeof minimumRequiredCharterHourRuleClientSchema>) => void;
  handleCloseAddDialog?: () => void;

  // Edit Dialog
  isEditDialogOpen: boolean;
  setIsEditDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editForm: UseFormReturn<z.infer<typeof minimumRequiredCharterHourRuleClientSchema>>;
  editFormOnSubmit: (data: z.infer<typeof minimumRequiredCharterHourRuleClientSchema>) => void;
  handleCloseEditDialog: () => void;
}

export function DialogsMinimumRequiredCharterHourRule(props: Props) {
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
      {/* 4.1.a. Chef Price Configuration - Add New Minimum Required Charter Hour Rule Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
          <Form {...addForm}>
            <form
              data-slot="chef-configuration-add-minimum-required-charter-hour-rule-sub-form"
              onSubmit={addForm.handleSubmit(addFormOnSubmit)}
            >
              <DialogHeader className="flex flex-row justify-between">
                <DialogTitle>New Minimum Required Charter Hour Rule</DialogTitle>
                <DialogDescription className="sr-only">
                  Add New Minimum Required Charter Hour Rule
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
                  name="minimumHour"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex">
                        <FormLabel className="mr-25.5" required>
                          Value
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="lg:w-84"
                            placeholder="Minimum Hours"
                            {...field}
                            // type="number"
                            // {...addMinimumRequiredCharterHourRuleDialogForm.register(
                            //   "minimumHour",
                            //   {
                            //     setValueAs: (v) => (v === "" ? undefined : Number(v)),
                            //   }
                            // )}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-3" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={addForm.control}
                  name="applicableTime"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2">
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

      {/* 4.1.b. Chef Price Configuration - Edit Minimum Required Charter Hour Rule Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
          <Form {...editForm}>
            <form
              data-slot="chef-configuration-edit-minimum-required-charter-hour-rule-sub-form"
              onSubmit={editForm.handleSubmit(editFormOnSubmit)}
            >
              <DialogHeader className="flex flex-row justify-between">
                <DialogTitle>Edit Minimum Required Charter Hour Rule</DialogTitle>
                <DialogDescription className="sr-only">
                  Edit Minimum Required Charter Hour Rule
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
                  name="minimumHour"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex">
                        <FormLabel className="mr-25.5" required>
                          Value
                        </FormLabel>
                        <FormControl>
                          <Input
                            className="lg:w-84"
                            placeholder="Minimum Hours"
                            {...field}
                            // type="number"
                            // {...editMinimumRequiredCharterHourRuleDialogForm.register(
                            //   "minimumHour",
                            //   {
                            //     setValueAs: (v) => (v === "" ? undefined : Number(v)),
                            //   }
                            // )}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-3" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="applicableTime"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2">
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
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="mt-2">Days</FormLabel>
                          <div className="mt-4 flex h-14 flex-wrap content-between space-x-4 xl:h-8 xl:space-x-8">
                            {days.map((item) => {
                              return (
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
                                              field.value?.filter((value) => value !== item.id)
                                            );
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal">{item.value}</FormLabel>
                                </FormItem>
                              );
                            })}
                          </div>
                          <FormMessage className="mt-4 xl:mt-2" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="months"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Months</FormLabel>
                          {/* lg:min-h-16 goes with <DialogContent className="lg:min-w-[56rem]", if you update, make sure to change both */}
                          <div className="mt-4 flex h-16 min-h-24 max-w-[58rem] flex-wrap content-between space-x-4 lg:min-h-16 xl:space-x-8">
                            {months.map((item) => {
                              return (
                                <FormItem
                                  key={item.id}
                                  className="flex min-w-28 flex-row items-center space-x-2 space-y-0"
                                >
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(item.id)}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...field.value, item.id])
                                          : field.onChange(
                                              field.value?.filter((value) => value !== item.id)
                                            );
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal">{item.value}</FormLabel>
                                </FormItem>
                              );
                            })}
                          </div>
                          <FormMessage className="mt-4" />
                        </FormItem>
                      )}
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
