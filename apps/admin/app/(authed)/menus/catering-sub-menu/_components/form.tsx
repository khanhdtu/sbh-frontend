"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { useUnsavedChanges } from "@admin/app/_store/unsaved-changes";
import {
  CreateMenuCateringSubmenu,
  CreateMenuCateringSubmenuSchema,
  UpdateMenuCateringSubmenu,
  UpdateMenuCateringSubmenuSchema,
} from "@admin/server/api/schemas/catering-sub-menu";
import { ADMIN_ERROR_MESSAGE } from "@admin/server/message/error/admin";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { SubCatering } from "@workspace/schemas/menu/sub-catering";
import { subCateringSchema } from "@workspace/schemas/menu/sub-catering";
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
  defaultValues?: SubCatering;
  isActivated?: boolean;
};

function CateringSubMenuDetailForm({
  className,
  mode,
  defaultValues,
  isActivated,
  ...props
}: Props) {
  const router = useRouter();
  const utils = api.useUtils();
  const { setDirty, reset } = useUnsavedChanges();

  //default
  type MenuItem = z.infer<typeof subCateringSchema>["menuItems"][number];
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  const readOnly = !isActivated;

  const form = useForm<CreateMenuCateringSubmenu | UpdateMenuCateringSubmenu>({
    resolver: zodResolver(
      mode === "create" ? CreateMenuCateringSubmenuSchema : UpdateMenuCateringSubmenuSchema
    ),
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

      setMenuItems(defaultValues?.menuItems || []);
    }
  }, [mode, defaultValues, form]);

  const { mutate: createCateringSubMenu, isPending: isCreating } =
    api.cateringSubMenu.create.useMutation({
      onSuccess: () => {
        toast.success("Menu has been created.");
        utils.cateringSubMenu.list.invalidate(undefined, { refetchType: "inactive" });
        router.push("/menus/catering-sub-menu");
      },
      onError: (error) => {
        if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
          toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while creating the menu.");
        }
      },
    });

  const { mutate: updateCateringSubMenu, isPending: isUpdating } =
    api.cateringSubMenu.update.useMutation({
      onSuccess: () => {
        toast.success("Menu has been updated.");
        utils.cateringSubMenu.list.invalidate(undefined, { refetchType: "inactive" });
        utils.cateringSubMenu.getById.invalidate({ documentId: defaultValues?.documentId });
        router.push("/menus/catering-sub-menu");
      },
      onError: (error) => {
        if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
          toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while updating the menu.");
        }
      },
    });

  const onSubmit = (values: CreateMenuCateringSubmenu | UpdateMenuCateringSubmenu) => {
    if (subCatering.menuItems.length === 0) {
      toast.error("Please add at least one menu item before submitting.");
      return;
    }

    const payloadWithItems = {
      ...values,
      menuStatus: "ACTIVATED",
      menuItems,
      uuid: uuidv4(),
    };

    if (mode === "create") {
      createCateringSubMenu(payloadWithItems as CreateMenuCateringSubmenu);
    } else {
      if (defaultValues?.documentId) {
        updateCateringSubMenu({
          ...(payloadWithItems as UpdateMenuCateringSubmenu),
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
    setSubCatering((prev) => {
      const updatedMenuItems = prev.menuItems.filter((_, i) => i !== index);
      setMenuItems(updatedMenuItems);
      return {
        ...prev,
        menuItems: updatedMenuItems,
      };
    });
  };

  useEffect(() => {
    if (mode === "update" && defaultValues?.menuItems) {
      const itemsWithUuid = defaultValues.menuItems.map((item) => ({
        ...item,
        uuid: item.uuid ?? uuidv4(),
      }));

      setMenuItems(itemsWithUuid);

      setSubCatering({
        ...defaultValues,
        menuItems: itemsWithUuid,
      });

      form.reset({
        ...defaultValues,
        menuItems: itemsWithUuid,
        menuStatus: defaultValues?.menuStatus || "ACTIVATED",
      });
    }
  }, [mode, defaultValues, form]);

  const [subCatering, setSubCatering] = useState<SubCatering>({
    menuName: "",
    menuStatus: "ACTIVATED",
    menuItems: [],
    id: 0,
    documentId: "",
    createdAt: new Date(),
    updatedAt: new Date(),
    publishedAt: new Date(),
    price: 0,
  });

  const [itemEdit, setItemEdit] = useState<number | null>(null);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);

  const handleSubmitMenuItem = (itemData: { name: string; description: string }) => {
    if (itemEdit === null) {
      const newItem: MenuItem = {
        uuid: uuidv4(),
        ...itemData,
      };
      setSubCatering((prev) => ({
        ...prev,
        menuItems: [...prev.menuItems, newItem],
      }));
      setMenuItems((prev) => [...prev, newItem]);
    } else {
      setSubCatering((prev) => {
        const updated = [...prev.menuItems];
        const oldItem = updated[itemEdit];
        updated[itemEdit] = { ...itemData, uuid: oldItem.uuid };
        return { ...prev, menuItems: updated };
      });

      setMenuItems((prev) => {
        const updated = [...prev];
        const oldItem = updated[itemEdit];
        updated[itemEdit] = { ...itemData, uuid: oldItem.uuid };
        return updated;
      });
    }
  };

  return (
    <>
      {(isUpdating || isCreating) && <LoadingOverlay fullScreen size="lg" />}
      <CreateMenuItemDialog
        open={openCreateDialog}
        onOpenChange={setOpenCreateDialog}
        defaultValues={itemEdit !== null ? subCatering.menuItems[itemEdit] : undefined}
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
              className="w-1/2 font-15"
              render={({ field }) => (
                <Input
                  type="text"
                  placeholder="Menu Type"
                  {...field}
                  value="Catering Sub-Menu"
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
              className="w-1/2 font-15"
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
            <HorizontalFormField
              label="Flat Price Per Item (AUD)"
              required={true}
              control={form.control}
              name="price"
              className="w-1/2 font-15"
              render={({ field }) => (
                <Input
                  type="number"
                  step="0"
                  {...field}
                  value={field.value ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    field.onChange(val === "" ? null : Number(val));
                  }}
                  start={<span className="text-input-text-filled">AUD</span>}
                  placeholder="100"
                  className="md:pl-16"
                  readOnly={readOnly}
                />
              )}
            />
          </div>
          <style jsx>{`
            :global(.font-15 label span) {
              font-size: 15px;
            }
          `}</style>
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
            menuItems={subCatering.menuItems.length > 0 ? subCatering.menuItems : menuItems}
            onEdit={(index: number) => handleEditMenuItem(index)}
            onDelete={(index: number) => handleDeleteMenuItem(index)}
            readOnly={readOnly}
          />

          {!readOnly && (
            <div className="mt-10 flex justify-between">
              <Link href="/menus/catering-sub-menu">
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              {subCatering.menuItems.length === 0 ? (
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

const WithActivatedCateringSubMenuDetailForm = withActivatedForm(
  CateringSubMenuDetailForm
) as ComponentType<Omit<Props, "isActivated">>;

export default WithActivatedCateringSubMenuDetailForm;
