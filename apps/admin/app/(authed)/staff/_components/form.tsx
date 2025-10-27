"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { StaffForm, staffFormSchema } from "@admin/server/api/schemas/staff";
import { STAFF_ERROR_MESSAGE } from "@admin/server/message/error/staff";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Staff } from "@workspace/schemas/staff";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Form, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { cn } from "@workspace/ui/lib/utils";
import { FileText } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, forwardRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  defaultValues?: Staff;
  isActivated: boolean;
};

const StaffDetailFormComponent = forwardRef<HTMLFormElement, Props>(function StaffDetailForm(
  { className, mode, defaultValues, isActivated, ...props },
  ref
) {
  const router = useRouter();
  const utils = api.useUtils();
  const readonly = !isActivated;

  const form = useForm<StaffForm>({
    resolver: zodResolver(staffFormSchema),
    defaultValues: {
      ...defaultValues,
    },
    reValidateMode: "onChange",
  });

  const { mutate: createStaff, isPending: isCreating } = api.staff.create.useMutation({
    onSuccess: () => {
      toast.success("Staff has been created.");
      utils.staff.list.invalidate(undefined, {
        refetchType: "all",
      });
      router.push("/staff");
    },
    onError: (error) => {
      if (error.message && error.message in STAFF_ERROR_MESSAGE) {
        toast.error(STAFF_ERROR_MESSAGE[error.message as keyof typeof STAFF_ERROR_MESSAGE]);
      } else {
        toast.error("An error occurred while creating the wharf.");
      }
    },
  });
  const { mutate: updateStaff, isPending: isUpdating } = api.staff.update.useMutation({
    onSuccess: () => {
      toast.success("Staff has been updated.");
      utils.staff.list.invalidate(undefined, {
        refetchType: "all",
      });
      utils.staff.getById.invalidate({ documentId: defaultValues?.documentId ?? "" });
      router.push("/staff");
    },
    onError: (error) => {
      if (error.message && error.message in STAFF_ERROR_MESSAGE) {
        toast.error(STAFF_ERROR_MESSAGE[error.message as keyof typeof STAFF_ERROR_MESSAGE]);
      } else {
        toast.error("An error occurred while updating the staff.");
      }
    },
  });

  const onSubmit = (values: StaffForm) => {
    if (mode === "create") {
      createStaff(values);
    } else {
      if (defaultValues?.documentId) {
        const updatedValues = {
          ...values,
          documentId: defaultValues.documentId,
        };
        updateStaff(updatedValues);
      }
    }
  };

  const isLoading = isUpdating || isCreating;

  return (
    <>
      {isLoading && <LoadingOverlay fullScreen size="lg" />}
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={cn("flex flex-col gap-10", className)}
          ref={ref}
          {...props}
        >
          <section>
            <FormHeader title="Staff Information" icon={<FileText />} />
            <div className="mt-4 flex flex-col gap-10 sm:flex-row">
              <div className="flex flex-1 flex-col gap-6">
                <HorizontalFormField
                  label="Staff Name"
                  required={true}
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <Input
                      placeholder="Enter staff name"
                      {...field}
                      value={field.value ?? ""}
                      disabled={isLoading}
                      readOnly={readonly}
                    />
                  )}
                />
              </div>
            </div>
          </section>

          {isActivated && (
            <div className="flex justify-between gap-6 mt-10">
              <Link href="/staff">
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              <LoadingButton isLoading={isUpdating || isCreating}>
                {mode === "create" ? "Add Staff" : "Update Staff"}
              </LoadingButton>
            </div>
          )}
        </form>
      </Form>
    </>
  );
});

export const StaffDetailForm = withActivatedForm(StaffDetailFormComponent) as ComponentType<
  Omit<Props, "isActivated">
>;
