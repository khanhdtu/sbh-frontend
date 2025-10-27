import {
  CreateMenuItem,
  UpdateMenuItem,
  createMenuItemSchema,
} from "@admin/server/api/schemas/menu-item";
import { ADMIN_ERROR_MESSAGE } from "@admin/server/message/error/admin";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { BaseMenuItem } from "@workspace/schemas/menu-item";
import { LoadingButton } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Form, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { Textarea } from "@workspace/ui/components/textarea";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (data: CreateMenuItem) => void;
  defaultValues?: BaseMenuItem;
  menuItemToEdit?: UpdateMenuItem;
  onUpdate: (data: UpdateMenuItem) => void;
};

export function CreateMenuItemDialog({
  open,
  onOpenChange,
  onCreate,
  defaultValues,
  menuItemToEdit,
  onUpdate,
}: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<CreateMenuItem>({
    resolver: zodResolver(createMenuItemSchema),
    defaultValues: menuItemToEdit || defaultValues,
  });

  useEffect(() => {
    if (menuItemToEdit) {
      form.reset({
        itemName: menuItemToEdit.itemName,
        description: menuItemToEdit.description,
        pricePerPersonPerHour: menuItemToEdit.pricePerPersonPerHour,
      });
    } else {
      form.reset({
        itemName: "",
        description: "",
        pricePerPersonPerHour: undefined,
      });
    }
  }, [menuItemToEdit, form]);

  const { mutate: createMenuItem } = api.menuItem.create.useMutation({
    onSuccess: () => {
      toast.success("Menu item has been created.");
    },
    onError: (error) => {
      if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
        toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
      } else {
        toast.error("An error occurred while creating the menu item.");
      }
    },
  });

  const { mutate: updateMenuItem } = api.menuItem.update.useMutation({
    onSuccess: () => {
      toast.success("Menu item has been created.");
    },
    onError: (error) => {
      if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
        toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
      } else {
        toast.error("An error occurred while creating the menu item.");
      }
    },
  });

  // Handle create
  const handleCreate = async (data: CreateMenuItem) => {
    setIsSubmitting(true);
    try {
      const newItem: CreateMenuItem = {
        itemName: data.itemName,
        description: data.description,
        pricePerPersonPerHour: data.pricePerPersonPerHour,
      };
      await createMenuItem(newItem, {
        onSuccess: (createdItem) => {
          onCreate({
            ...newItem,
            documentId: createdItem.documentId,
          });
          onOpenChange(false);
          form.reset();
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle update
  const handleUpdate = async (data: UpdateMenuItem) => {
    setIsSubmitting(true);
    try {
      const updatedItem: UpdateMenuItem = {
        documentId: menuItemToEdit?.documentId,
        itemName: data.itemName,
        description: data.description,
        pricePerPersonPerHour: data.pricePerPersonPerHour,
      };
      await updateMenuItem(updatedItem, {
        onSuccess: () => {
          onUpdate({
            ...updatedItem,
            documentId: updatedItem.documentId,
          });
          onOpenChange(false);
          form.reset();
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[800px] !max-w-none">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>{menuItemToEdit ? "Edit Menu Item" : "New Menu Item"}</DialogTitle>
          <DialogClose asChild>
            <button type="button" className="text-black-500">
              ✕
            </button>
          </DialogClose>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(menuItemToEdit ? handleUpdate : handleCreate)}
            className="space-y-4"
          >
            <HorizontalFormField
              label="Name"
              required={true}
              className="mb-[26px]"
              control={form.control}
              name="itemName"
              render={({ field }) => (
                <Input type="text" placeholder="Item name" {...field} value={field.value ?? ""} />
              )}
            />
            <HorizontalFormField
              label="Description"
              required={true}
              className="mb-[26px]"
              control={form.control}
              name="description"
              render={({ field }) => (
                <Textarea
                  maxLength={9999}
                  rows={5}
                  minLength={10}
                  style={{ overflowWrap: "anywhere" }}
                  className="min-h-40 whitespace-pre-line break-words"
                  placeholder="Description"
                  {...field}
                  value={field.value ?? ""}
                />
              )}
            />
            <HorizontalFormField
              label="Price Per Person Per Hour (AUD)"
              required={true}
              className="mb-[26px]"
              control={form.control}
              name="pricePerPersonPerHour"
              render={({ field }) => (
                <Input
                  type="number"
                  step="1"
                  {...field}
                  value={field.value ?? ""}
                  start={<span className="text-input-text-filled">AUD</span>}
                  placeholder="100"
                  className="md:pl-16"
                  {...form.register("pricePerPersonPerHour", {
                    setValueAs: (v) => (v === "" ? undefined : Number(v)),
                  })}
                />
              )}
            />
            <DialogFooter className="flex justify-end">
              <LoadingButton isLoading={isSubmitting} type="submit">
                {menuItemToEdit ? "Update" : "Add Menu Item"}{" "}
                {/* Change button text based on mode */}
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
