"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { useUnsavedChanges } from "@admin/app/_store/unsaved-changes";
import {
  CreateMenuBeverage,
  CreateMenuBeverageSchema,
  UpdateMenuBeverage,
  UpdateMenuBeverageSchema,
} from "@admin/server/api/schemas/menus-beverage";
import { ADMIN_ERROR_MESSAGE } from "@admin/server/message/error/admin";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Beverage } from "@workspace/schemas/menu/beverage";
import { beverageSchema } from "@workspace/schemas/menu/beverage";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Form, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { cn } from "@workspace/ui/lib/utils";
import { Blocks, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

import { CreateMenuItemDialog } from "./dialog-menu-item";
import { MenuItemTable } from "./table-menu-item";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  defaultValues?: Beverage;
  isActivated?: boolean;
};

function BeverageDetailForm({ className, mode, defaultValues, isActivated, ...props }: Props) {
  const router = useRouter();
  const utils = api.useUtils();
  const { setDirty, reset } = useUnsavedChanges();

  const readOnly = !isActivated;

  const normalizeMenuItems = (items?: MenuItemLocal[]) =>
    (items ?? []).map((it) => ({
      ...it,
      uuid: it.uuid ?? uuidv4(),
      price: it.price ?? 0,
    }));

  //default
  type MenuItem = z.infer<typeof beverageSchema>["menuItems"][number];
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  const form = useForm<CreateMenuBeverage | UpdateMenuBeverage>({
    resolver: zodResolver(mode === "create" ? CreateMenuBeverageSchema : UpdateMenuBeverageSchema),
    defaultValues: {
      ...defaultValues,
      menuItems: mode === "create" ? [] : defaultValues?.menuItems || [],
      menuStatus: "ACTIVATED",
    },
  });

  // Update dirty state in store when form changes
  useEffect(() => {
    const subscription = form.watch(() => {
      setDirty(form.formState.isDirty);
    });
    return () => subscription.unsubscribe();
  }, [form, setDirty]);

  // reset unsaved changes when form is unmounted
  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  useEffect(() => {
    if (mode === "create") {
      form.reset({
        ...defaultValues,
        menuItems: defaultValues?.menuItems || [],
        menuStatus: defaultValues?.menuStatus || "ACTIVATED",
      });

      setMenuItems(normalizeMenuItems(defaultValues?.menuItems));
    }
  }, [mode, defaultValues, form]);

  const { mutate: createMenuBeverage, isPending: isCreating } =
    api.menusBeverage.create.useMutation({
      onSuccess: () => {
        toast.success("Menu has been created.");
        utils.menusBeverage.list.invalidate(undefined, { refetchType: "inactive" });
        router.push("/menus/beverage");
      },
      onError: (error) => {
        if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
          toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while creating the menu.");
        }
      },
    });

  const { mutate: updateMenuBeverage, isPending: isUpdating } =
    api.menusBeverage.update.useMutation({
      onSuccess: () => {
        toast.success("Menu has been updated.");
        utils.menusBeverage.list.invalidate(undefined, { refetchType: "inactive" });
        utils.menusBeverage.getById.invalidate({ documentId: defaultValues?.documentId });
        router.push("/menus/beverage");
      },
      onError: (error) => {
        if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
          toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while updating the menu.");
        }
      },
    });

  const [itemEdit, setItemEdit] = useState<number | null>(null);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);

  const onSubmit = (values: CreateMenuBeverage | UpdateMenuBeverage) => {
    if (beverage.menuItems.length === 0) {
      toast.error("Please add at least one menu item before submitting.");
      return;
    }

    const sanitizedItems = normalizeMenuItems(menuItems);

    const payloadWithItems = {
      ...values,
      menuStatus: "ACTIVATED",
      menuItems: sanitizedItems,
    };

    if (mode === "create") {
      createMenuBeverage(payloadWithItems as CreateMenuBeverage);
    } else {
      if (defaultValues?.documentId) {
        updateMenuBeverage({
          ...(payloadWithItems as UpdateMenuBeverage),
          documentId: defaultValues.documentId,
        });
      }
    }
  };

  const handleEditMenuItem = (index: number) => {
    const menuItemToEdit = menuItems[index];
    if (menuItemToEdit) {
      setItemEdit(index);
      setOpenCreateDialog(true);
    }
  };

  const handleDeleteMenuItem = (index: number) => {
    const updated = menuItems.filter((_, i) => i !== index);
    setMenuItems(updated);
    setBeverage((prev) => ({ ...prev, menuItems: updated }));
    form.setValue("menuItems", updated, { shouldDirty: true });
  };

  useEffect(() => {
    if (mode === "update" && defaultValues?.menuItems) {
      setMenuItems(defaultValues?.menuItems);
      setBeverage(defaultValues);
    }
  }, [mode, defaultValues]);

  const [beverage, setBeverage] = useState<Beverage>({
    menuName: "",
    menuStatus: "ACTIVATED",
    menuItems: [],
    id: 0,
    documentId: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    publishedAt: new Date(),
  });

  type MenuItemLocal = {
    name: string;
    description: string;
    price: number;
    uuid?: string;
  };

  const handleSubmitMenuItem = (itemData: MenuItemLocal) => {
    if (itemEdit === null) {
      const newItem: MenuItemLocal = { ...itemData, uuid: itemData.uuid ?? uuidv4() };
      const updated = [...menuItems, newItem];
      setMenuItems(updated);
      setBeverage((prev) => ({ ...prev, menuItems: updated }));
      form.setValue("menuItems", updated, { shouldDirty: true });
    } else {
      const updated = [...menuItems];
      const existingUuid = menuItems[itemEdit]?.uuid;
      updated[itemEdit] = { ...itemData, uuid: itemData.uuid ?? existingUuid };

      setMenuItems(updated);
      setBeverage((prev) => ({ ...prev, menuItems: updated }));
      form.setValue("menuItems", updated, { shouldDirty: true });
    }
  };

  return (
    <>
      {(isUpdating || isCreating) && <LoadingOverlay fullScreen size="lg" />}
      <CreateMenuItemDialog
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
        defaultValues={itemEdit !== null ? beverage.menuItems[itemEdit] : undefined}
        onSubmit={handleSubmitMenuItem}
      />
      <Form {...form}>
        <form
          className={cn("flex flex-col gap-10", className)}
          onSubmit={form.handleSubmit(onSubmit)}
          {...props}
        >
          <div className="grid-form mt-4 !grid-cols-1">
            <HorizontalFormField
              label="Menu Type"
              required={true}
              name="menuType"
              className="w-1/2"
              render={({ field }) => (
                <Input
                  type="text"
                  placeholder="Menu Type"
                  {...field}
                  value="Beverage Menu"
                  disabled={true}
                  readOnly={readOnly}
                />
              )}
            />
            <HorizontalFormField
              label="Menu Name"
              required={true}
              control={form.control}
              name="menuName"
              className="w-1/2"
              render={({ field }) => (
                <Input
                  type="text"
                  placeholder="Menu Name"
                  {...field}
                  value={field.value ?? ""}
                  readOnly={readOnly}
                />
              )}
            />
          </div>
          {/* action */}
          <div className="flex justify-between">
            <FormHeader icon={<Blocks />} title="Menu Items" />
            {!readOnly && (
              <Button
                variant="secondary"
                type="button"
                onClick={() => {
                  setOpenCreateDialog(true);
                  setItemEdit(null);
                }}
              >
                <Plus />
                Add Item
              </Button>
            )}
          </div>
          {/* table items */}
          <MenuItemTable
            menuItems={beverage.menuItems.length > 0 ? beverage.menuItems : menuItems}
            onEdit={(index: number) => handleEditMenuItem(index)}
            onDelete={(index: number) => handleDeleteMenuItem(index)}
            readOnly={readOnly}
          />

          {!readOnly && (
            <div className="mt-10 flex justify-between">
              <Link href="/menus/beverage">
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </Link>
              {beverage.menuItems.length === 0 ? (
                <LoadingButton
                  type="button"
                  onClick={() => setOpenCreateDialog(true)}
                  disabled={!form.formState.isDirty}
                >
                  Add 1 or more items
                </LoadingButton>
              ) : (
                <LoadingButton type="submit">
                  {mode === "create" ? "Save Menu" : "Update Menu"}
                </LoadingButton>
              )}
            </div>
          )}
        </form>
      </Form>
    </>
  );
}

const WithActivatedBeverageDetailForm = withActivatedForm(BeverageDetailForm) as ComponentType<
  Omit<Props, "isActivated">
>;

export default WithActivatedBeverageDetailForm;
