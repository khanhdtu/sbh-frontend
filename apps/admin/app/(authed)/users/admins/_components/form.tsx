"use client";

import RoleSelect from "@admin/app/(authed)/_components/role/role";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { useUnsavedChanges } from "@admin/app/_store/unsaved-changes";
import { AdminForm } from "@admin/server/api/schemas/admin";
import { adminFormSchema } from "@admin/server/api/schemas/admin";
import { ADMIN_ERROR_MESSAGE } from "@admin/server/message/error/admin";
import { COMMON_ERROR_MESSAGE } from "@admin/server/message/error/common";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { RoleType, User, computeUserStatus } from "@workspace/schemas/user";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Form, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { PhoneInput } from "@workspace/ui/components/phone-input";
import { cn } from "@workspace/ui/lib/utils";
import { UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  defaultValues?: User;
  isActivated: boolean;
};

export function AdminDetailFormComponent({
  className,
  mode,
  defaultValues,
  isActivated,
  ...props
}: Props) {
  const router = useRouter();
  const utils = api.useUtils();
  const { setDirty, reset } = useUnsavedChanges();

  const form = useForm<AdminForm>({
    resolver: zodResolver(adminFormSchema),
    defaultValues:
      mode === "create"
        ? undefined
        : {
            ...defaultValues,
            role: defaultValues?.role?.id,
          },
  });

  const readonly = useMemo(() => {
    if (!isActivated) {
      return true;
    }
    if (defaultValues) {
      return computeUserStatus(defaultValues) === "deactivated";
    }
    return false;
  }, [defaultValues, isActivated]);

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

  const { mutate: createAdmin, isPending: isCreating } = api.admin.create.useMutation({
    onSuccess: async () => {
      toast.success("An account has been created.");
      utils.admin.list.invalidate(undefined, {
        refetchType: "all",
      });
      router.replace("/users/admins");
    },
    onError: (error) => {
      if (error.message === "EmailAlreadyInUse") {
        form.setError("email", { message: ADMIN_ERROR_MESSAGE.EmailAlreadyInUse });
        return;
      }
      if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
        toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
      } else {
        toast.error(COMMON_ERROR_MESSAGE.ERROR);
      }
    },
  });

  const { mutate: updateAdmin, isPending: isUpdating } = api.admin.update.useMutation({
    onSuccess: async () => {
      toast.success("An account has been updated.");
      utils.admin.list.invalidate(undefined, {
        refetchType: "all",
      });
      utils.admin.getById.invalidate(
        { id: defaultValues!.id as number },
        {
          refetchType: "all",
        }
      );
      router.replace("/users/admins");
    },
    onError: (error) => {
      if (error.message === "EmailAlreadyInUse") {
        form.setError("email", { message: ADMIN_ERROR_MESSAGE.EmailAlreadyInUse });
        return;
      }
      if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
        toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
      } else {
        toast.error(COMMON_ERROR_MESSAGE.ERROR);
      }
    },
  });

  const onSubmit = (values: AdminForm) => {
    if (mode === "create") {
      createAdmin(values);
    } else {
      if (defaultValues?.id) {
        updateAdmin({
          id: defaultValues.id,
          ...values,
        });
      }
    }
  };

  return (
    <>
      {(isUpdating || isCreating) && <LoadingOverlay fullScreen size="lg" />}
      <Form {...form}>
        <form
          className={cn("flex flex-col gap-7", className)}
          onSubmit={form.handleSubmit(onSubmit)}
          {...props}
        >
          <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
            <UserRound className="mr-2 size-10 rounded-full border border-gray-400 p-2 text-gray-400" />
            Admin User Information
          </div>
          <div className="grid-form mb-15">
            <HorizontalFormField
              label="Name"
              control={form.control}
              name="name"
              required
              render={({ field }) => (
                <Input
                  placeholder="Enter name"
                  {...field}
                  value={field.value ?? ""}
                  disabled={isUpdating || isCreating}
                  readOnly={readonly}
                />
              )}
            />
            <HorizontalFormField
              label="Contact Number"
              control={form.control}
              name="phone"
              required
              render={({ field }) => (
                <PhoneInput
                  placeholder="Enter contact number"
                  {...field}
                  value={field.value ?? ""}
                  international={false}
                  disabled={isUpdating || isCreating || readonly}
                />
              )}
            />
            <HorizontalFormField
              label="Email Address"
              control={form.control}
              name="email"
              required
              render={({ field }) => (
                <Input
                  placeholder="Enter email address"
                  {...field}
                  value={field.value ?? ""}
                  disabled={isUpdating || isCreating}
                />
              )}
            />
            <HorizontalFormField
              label="Role"
              control={form.control}
              name="role"
              required
              render={({ field }) => (
                <RoleSelect
                  onChange={field.onChange}
                  value={field.value}
                  disabled={isUpdating || isCreating || readonly}
                  excludeType={RoleType.Client}
                />
              )}
            />
          </div>
          {isActivated && (
            <div className="flex justify-between gap-2">
              <Button variant="secondary" type="button" onClick={() => router.back()}>
                Cancel
              </Button>
              <LoadingButton disabled={readonly}>Save</LoadingButton>
            </div>
          )}
        </form>
      </Form>
    </>
  );
}

export const AdminDetailForm = withActivatedForm(AdminDetailFormComponent) as ComponentType<
  Omit<Props, "isActivated">
>;
