import { days, months } from "@admin/app/utils/time";
import { Button, LoadingButton } from "@workspace/ui/components/button";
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
import { XIcon } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { z } from "zod";

import { menuAvailabilityClientSchema } from "../schemas-client";

interface Props {
  // Add Dialog
  isAddDialogOpen: boolean;
  setIsAddDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  addForm: UseFormReturn<z.infer<typeof menuAvailabilityClientSchema>>;
  addFormOnSubmit: (data: z.infer<typeof menuAvailabilityClientSchema>) => void;
  handleCloseAddDialog?: () => void;

  // Edit Dialog
  isEditDialogOpen: boolean;
  setIsEditDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editForm: UseFormReturn<z.infer<typeof menuAvailabilityClientSchema>>;
  editFormOnSubmit: (data: z.infer<typeof menuAvailabilityClientSchema>) => void;
  handleCloseEditDialog: () => void;
}

export function DialogsMenuAvailability(props: Props) {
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
      {/* 2.1.a. Menu Configuration - Add New Menu Availability Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
          <Form {...addForm}>
            <form
              data-slot="menu-configuration-add-menu-availability-sub-form"
              onSubmit={addForm.handleSubmit(addFormOnSubmit)}
            >
              <DialogHeader className="flex flex-row justify-between">
                <DialogTitle>New Menu Availability</DialogTitle>
                <DialogDescription className="sr-only">Add New Menu Availability</DialogDescription>
                <DialogClose asChild>
                  <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
                    <XIcon className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </Button>
                </DialogClose>
              </DialogHeader>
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
              <DialogFooter className="mt-8 justify-between">
                <Button variant="secondary" type="button" onClick={handleCloseAddDialog}>
                  Close
                </Button>
                <LoadingButton type="submit">Add Availability</LoadingButton>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* 2.1.b. Menu Configuration - Edit Menu Availability Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
          <Form {...editForm}>
            <form
              data-slot="menu-configuration-edit-menu-availability-sub-form"
              onSubmit={editForm.handleSubmit(editFormOnSubmit)}
            >
              <DialogHeader className="flex flex-row justify-between">
                <DialogTitle>Edit Menu Availability</DialogTitle>
                <DialogDescription className="sr-only">Edit Menu Availability</DialogDescription>
                <DialogClose asChild>
                  <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
                    <XIcon className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </Button>
                </DialogClose>
              </DialogHeader>
              <FormField
                control={editForm.control}
                name="days"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="mt-8" required>
                      Days
                    </FormLabel>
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
                    <FormLabel className="mt-8" required>
                      Months
                    </FormLabel>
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
              <DialogFooter className="mt-8 justify-between">
                <Button variant="secondary" type="button" onClick={handleCloseEditDialog}>
                  Cancel
                </Button>
                <Button type="submit">Save Availability</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
