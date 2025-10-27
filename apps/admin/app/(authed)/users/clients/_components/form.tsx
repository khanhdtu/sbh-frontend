"use client";

import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { useUnsavedChanges } from "@admin/app/_store/unsaved-changes";
import { ClientForm, clientFormSchema } from "@admin/server/api/schemas/client";
import { CLIENT_ERROR_MESSAGE } from "@admin/server/message/error/client";
import { COMMON_ERROR_MESSAGE } from "@admin/server/message/error/common";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, computeUserStatus } from "@workspace/schemas/user";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { DatePicker } from "@workspace/ui/components/date-picker";
import { Form, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { PhoneInput } from "@workspace/ui/components/phone-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { format, parse } from "date-fns";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update" | "view";
  defaultValues?: User;
  isActivated: boolean;
};

export function ClientDetailFormComponent({
  className,
  mode,
  defaultValues,
  isActivated,
  ...props
}: Props) {
  const router = useRouter();
  const utils = api.useUtils();
  const { setDirty, reset } = useUnsavedChanges();

  const form = useForm<ClientForm>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: defaultValues,
  });

  const readOnly = useMemo(() => {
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

  const { mutate: createClient, isPending: isCreating } = api.clientUser.create.useMutation({
    onSuccess: async () => {
      toast.success("An account has been created.");
      utils.clientUser.list.invalidate(undefined, {
        refetchType: "all",
      });
      router.replace("/users/clients");
    },
    onError: (error) => {
      if (error.message === "EmailAlreadyInUse") {
        form.setError("email", { message: CLIENT_ERROR_MESSAGE.EmailAlreadyInUse });
        return;
      }
      if (error.message && error.message in CLIENT_ERROR_MESSAGE) {
        toast.error(CLIENT_ERROR_MESSAGE[error.message as keyof typeof CLIENT_ERROR_MESSAGE]);
      } else {
        toast.error(COMMON_ERROR_MESSAGE.ERROR);
      }
    },
  });

  const { mutate: updateClient, isPending: isUpdating } = api.clientUser.update.useMutation({
    onSuccess: async () => {
      toast.success("An account has been updated.");
      utils.clientUser.list.invalidate(undefined, {
        refetchType: "all",
      });
      utils.clientUser.getById.invalidate(
        { id: defaultValues!.id as number },
        {
          refetchType: "all",
        }
      );
      router.replace("/users/clients");
    },
    onError: (error) => {
      if (error.message === "EmailAlreadyInUse") {
        form.setError("email", { message: CLIENT_ERROR_MESSAGE.EmailAlreadyInUse });
        return;
      }
      if (error.message && error.message in CLIENT_ERROR_MESSAGE) {
        toast.error(CLIENT_ERROR_MESSAGE[error.message as keyof typeof CLIENT_ERROR_MESSAGE]);
      } else {
        toast.error(COMMON_ERROR_MESSAGE.ERROR);
      }
    },
  });

  const onSubmit = (values: ClientForm) => {
    if (mode === "create") {
      createClient(values);
    } else {
      if (defaultValues?.id) {
        updateClient({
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
          className={cn("flex flex-col gap-10", className)}
          onSubmit={form.handleSubmit(onSubmit)}
          {...props}
        >
          <div className="grid-form">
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
                  readOnly={readOnly}
                />
              )}
            />
            <HorizontalFormField
              label="Company"
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <Input
                  placeholder="Enter company name"
                  {...field}
                  value={field.value ?? ""}
                  disabled={isUpdating || isCreating}
                  readOnly={readOnly}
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
                  disabled={isUpdating || isCreating}
                  readOnly={readOnly}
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
                  readOnly={readOnly}
                />
              )}
            />
            <HorizontalFormField
              label="Date of Birth"
              control={form.control}
              name="dateOfBirth"
              render={({ field }) => (
                <DatePicker
                  value={field.value ? parse(field.value, "yyyy-MM-dd", new Date()) : undefined}
                  onSelect={(date) => {
                    if (date) {
                      field.onChange(format(date, "yyyy-MM-dd"));
                    }
                  }}
                  disabled={isUpdating || isCreating}
                  readOnly={readOnly}
                />
              )}
            />
            <HorizontalFormField
              label="Gender"
              control={form.control}
              name="gender"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isUpdating || isCreating}
                  readOnly={readOnly}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />

            <HorizontalFormField
              label="Home Address"
              control={form.control}
              name="homeAddress"
              className="md:col-span-2"
              render={({ field }) => (
                <Input
                  placeholder="Enter home address"
                  {...field}
                  value={field.value ?? ""}
                  disabled={isUpdating || isCreating}
                  readOnly={readOnly}
                />
              )}
            />
          </div>
          {isActivated && (
            <div className="flex justify-between gap-2">
              <Button variant="secondary" type="button" onClick={() => router.back()}>
                Cancel
              </Button>
              <LoadingButton disabled={readOnly} type="submit">
                Save
              </LoadingButton>
            </div>
          )}
        </form>
      </Form>
    </>
  );
}

export const ClientDetailForm = withActivatedForm(ClientDetailFormComponent) as ComponentType<
  Omit<Props, "isActivated">
>;
