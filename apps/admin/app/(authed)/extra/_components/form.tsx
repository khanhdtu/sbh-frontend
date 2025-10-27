"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import {
  CreateExtra,
  UpdateExtra,
  createExtraSchema,
  updateExtraSchema,
} from "@admin/server/api/schemas/extra";
import { ExtraEventSurchargeRuleForm } from "@admin/server/api/schemas/extra/extra-surcharge-rule";
import { EXTRA_ERROR_MESSAGE } from "@admin/server/message/error/extra";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Extra, PRICE_MODEL } from "@workspace/schemas/extra";
import { User } from "@workspace/schemas/user";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Form, FormLabel, HorizontalFormField } from "@workspace/ui/components/form";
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
import { ForkKnifeCrossedIcon, LayoutGrid, Plus, PlusIcon, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ComponentType,
  HTMLAttributes,
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import { Control, useForm } from "react-hook-form";
import { toast } from "sonner";

import { ExtraSurchargeRuleDialog } from "./form/dialog";
import { ExtraSurchargeRuleTable } from "./form/table";

type ExtraDetailFormProps = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  defaultValues?: Extra;
  allProviders: User[];
  isActivated: boolean;
};

interface ProviderFormData {
  id?: string;
  username?: string;
  email?: string;
  phone?: string;
}

const EMPTY_PROVIDER: ProviderFormData = { id: "0", username: "", email: "", phone: "" };

const ProviderSection = memo(
  ({
    control,
    providers,
    allProviders,
    onAdd,
    onRemove,
    onSelect,
    readonly,
  }: {
    control: Control<CreateExtra | UpdateExtra>;
    providers: ProviderFormData[];
    allProviders: User[];
    onAdd: () => void;
    onRemove: (index: number) => void;
    onSelect: (providerId: string, index: number) => void;
    readonly: boolean;
  }) => {
    // Function to filter providers that are already selected (except the current one)
    const getAvailableProviders = (currentIndex: number) => {
      // Get IDs of all selected providers
      const selectedIds = providers
        .filter((_, idx) => idx !== currentIndex && providers[idx].id !== "0") // Exclude current provider and empty selections
        .map((p) => p.id);
      // Return all providers except those already selected
      return allProviders.filter((provider) => !selectedIds.includes(provider.id?.toString()));
    };

    return (
      <div className="flex flex-col gap-4">
        <div className="top-0 z-10 flex justify-between gap-2 bg-white py-2">
          <FormLabel className="h-full max-h-12">Providers Information</FormLabel>
          {!readonly && (
            <Button variant="secondary" size="sm" type="button" className="ml-auto" onClick={onAdd}>
              <PlusIcon className="text-red mr-2 h-4 w-4 transition-colors hover:text-white" />
              Add Provider
            </Button>
          )}
        </div>

        {providers.map((provider, index) => (
          <div key={index} className="relative rounded-xl bg-gray-100 p-6">
            {providers.length > 0 && !readonly && (
              <Button
                variant="ghost"
                size="icon"
                type="button"
                className="absolute top-1 right-1 ml-2"
                onClick={() => onRemove(index)}
              >
                <X className="text-red h-4 w-4" />
              </Button>
            )}
            <div className="flex items-start gap-4">
              <div className="bg-background flex h-[50px] min-w-[50px] items-center justify-center rounded-lg">
                <span className="text-xl font-medium text-gray-500">{index + 1}</span>
              </div>
              <div className="grid-form w-full">
                <HorizontalFormField
                  label="Provider Selection"
                  control={control}
                  className="md:col-span-2"
                  name={`providers.${index}.id`}
                  render={({ field }) => (
                    <Select
                      value={
                        field.value !== undefined && field.value !== null ? String(field.value) : ""
                      }
                      onValueChange={(value) => {
                        field.onChange(value);
                        onSelect(value, index);
                      }}
                      readOnly={readonly}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select provider" />
                      </SelectTrigger>
                      <SelectContent>
                        {/* Add an option to allow deselection */}
                        <SelectItem value="none">Select provider</SelectItem>

                        {/* Show available providers plus current selection */}
                        {getAvailableProviders(index).map((p) => (
                          <SelectItem key={String(p.id)} value={String(p.id || "")}>
                            {p.username}
                          </SelectItem>
                        ))}
                        {/* If this provider is already selected, include it in the list */}
                        {provider.id !== "0" &&
                          !getAvailableProviders(index).some((p) => String(p.id) === provider.id) &&
                          allProviders
                            .filter((p) => String(p.id) === provider.id)
                            .map((p) => (
                              <SelectItem key={String(p.id)} value={String(p.id || "")}>
                                {p.username}
                              </SelectItem>
                            ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <HorizontalFormField
                  label="Provider Contact No."
                  control={control}
                  name={`providers.${index}.phone`}
                  render={({ field }) => (
                    <PhoneInput
                      placeholder="Enter contact number"
                      {...field}
                      value={field.value !== undefined && field.value !== null ? field.value : ""}
                      international={false}
                      disabled={true}
                      readOnly
                      required={false}
                    />
                  )}
                />
                <HorizontalFormField
                  label="Provider Email"
                  control={control}
                  name={`providers.${index}.email`}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter email address"
                      {...field}
                      value={field.value !== undefined && field.value !== null ? field.value : ""}
                      disabled={true}
                      readOnly={readonly}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }
);
ProviderSection.displayName = "ProviderSection";

const onlyLettersAndSpaces = (e: React.KeyboardEvent) => {
  const regex = /^[a-zA-Z\s\-']*$/;
  const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (!regex.test(e.key) && !allowedKeys.includes(e.key)) {
    e.preventDefault();
  }
};

const onlyNumbersAndDecimals = (e: React.KeyboardEvent) => {
  const regex = /^[0-9\s\.]*$/;
  const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (!regex.test(e.key) && !allowedKeys.includes(e.key)) {
    e.preventDefault();
  }
};

const ExtraDetailFormComponent = forwardRef<HTMLFormElement, ExtraDetailFormProps>(
  function ExtraDetailForm(
    { className, mode, defaultValues, allProviders, isActivated, ...props },
    ref
  ) {
    const router = useRouter();
    const utils = api.useUtils();
    const readonly = !isActivated;

    const form = useForm<CreateExtra | UpdateExtra>({
      resolver: zodResolver(mode === "create" ? createExtraSchema : updateExtraSchema),
      defaultValues:
        mode === "create"
          ? {}
          : {
              ...defaultValues,
              providers:
                defaultValues?.providers?.map((provider) => ({
                  ...provider,
                  phone: provider.phone || "",
                  email: provider.email || "",
                  id: provider.id?.toString(),
                })) || [],
            },
      reValidateMode: "onChange",
    });
    console.log("form watch extraSurchargeRules", form.watch("extraSurchargeRules"));
    const updateExtraSurchargeRules = (data: ExtraEventSurchargeRuleForm[]) => {
      form.setValue("extraSurchargeRules", data);
    };

    const addExtraSurchargeRule = (data: ExtraEventSurchargeRuleForm) => {
      const currentRules = form.watch("extraSurchargeRules") || [];
      updateExtraSurchargeRules([...currentRules, data]);
    };
    // const selectedProviders = form.watch("providers") || [] as ProviderFormData[];
    const formProviders = form.watch("providers");

    const selectedProviders = useMemo(
      () => formProviders || ([] as ProviderFormData[]),
      [formProviders]
    );

    const handleAddProvider = useCallback(() => {
      form.setValue("providers", [...selectedProviders, EMPTY_PROVIDER]);
    }, [form, selectedProviders]);

    const handleRemoveProvider = useCallback(
      (index: number) => {
        // Get current values for debugging
        // const before = form.getValues("providers");
        // console.log("Before removal:", before);

        try {
          // Create a temporary copy with explicit types
          const tempProviders = [...(form.getValues("providers") || [])].map((p) => ({
            id: typeof p.id === "string" ? Number(p.id) : p.id || 0,
            username: p.username || "",
            email: p.email || "",
            phone: p.phone || "",
          }));

          // Remove the item at the specified index
          tempProviders.splice(index, 1);
          // console.log("tempProviders", tempProviders);

          // Clear the entire providers array first
          form.setValue("providers", [EMPTY_PROVIDER]);

          // Then set the new array
          setTimeout(() => {
            form.setValue(
              "providers",
              tempProviders.length > 0
                ? tempProviders.map((p) => ({
                    id: p.id?.toString(),
                    username: p.username,
                    email: p.email,
                    phone: p.phone,
                  }))
                : [EMPTY_PROVIDER]
            );
          }, 0);
          // console.log("After removal:", form.getValues("providers"));
        } catch (error) {
          console.error("Error in handleRemoveProvider:", error);
        }
      },
      [form]
    );

    const handleSelectProvider = useCallback(
      (providerId: string, index: number) => {
        if (providerId === "none") {
          // Reset the provider at this index
          const newProviders = [...selectedProviders];
          newProviders[index] = {
            id: "0",
            username: "",
            email: "",
            phone: "",
          };
          form.setValue("providers", newProviders);
          return;
        }

        const provider = allProviders.find((p) => String(p.id) === providerId);
        if (provider) {
          const newProviders = [...selectedProviders];
          newProviders[index] = {
            id: provider.id?.toString(),
            username: provider.username,
            email: provider.email || "",
            phone: provider.phone || "",
          };
          form.setValue("providers", newProviders);
        }
      },
      [allProviders, form, selectedProviders]
    );

    const handleError = useCallback(
      (error: { message?: string }) => {
        if (error.message && error.message in EXTRA_ERROR_MESSAGE) {
          toast.error(EXTRA_ERROR_MESSAGE[error.message as keyof typeof EXTRA_ERROR_MESSAGE]);
        } else {
          toast.error(
            `An error occurred while ${mode === "create" ? "creating" : "updating"} the extra.`
          );
        }
      },
      [mode]
    );

    const invalidateCache = useCallback(() => {
      utils.extra.list.invalidate(undefined, { refetchType: "all" });
      if (mode === "update" && defaultValues?.documentId) {
        utils.extra.getById.invalidate({ documentId: defaultValues.documentId });
      }
    }, [utils, mode, defaultValues?.documentId]);

    const { mutate: createExtra, isPending: isCreating } = api.extra.create.useMutation({
      onSuccess: () => {
        toast.success("Extra has been created.");
        invalidateCache();
        router.push("/extra");
      },
      onError: handleError,
    });

    const { mutate: updateExtra, isPending: isUpdating } = api.extra.update.useMutation({
      onSuccess: () => {
        toast.success("Extra has been updated.");
        invalidateCache();
        router.push("/extra");
      },
      onError: handleError,
    });

    useEffect(() => {
      if (defaultValues?.providers?.length && selectedProviders.length === 0) {
        const simplifiedProviders = defaultValues.providers.map((provider) => ({
          id: provider.id?.toString() || "0",
          username: provider.username || "",
          email: provider.email || "",
          phone: provider.phone || "",
        }));
        form.setValue("providers", simplifiedProviders);
      } else if (selectedProviders.length === 0) {
        form.setValue("providers", [EMPTY_PROVIDER]);
      }
    }, [defaultValues?.providers, form, selectedProviders.length]);

    const onSubmit = useCallback(
      (values: CreateExtra | UpdateExtra) => {
        const providersList = form
          .getValues("providers")
          ?.filter((provider) => provider.id !== "0" && provider.username !== "")
          .map((provider) => ({
            id: provider.id?.toString(),
            username: provider.username,
          }));

        if (mode === "create") {
          createExtra({
            ...values,
            providers: providersList,
          });
        } else if (defaultValues?.documentId) {
          updateExtra({
            extra_name: values.extra_name,
            price: values.price,
            price_model: values.price_model,
            documentId: defaultValues.documentId,
            providers: providersList,
            extraSurchargeRules: values.extraSurchargeRules,
          });
        }
      },
      [createExtra, defaultValues?.documentId, form, mode, updateExtra]
    );

    return (
      <>
        {(isUpdating || isCreating) && <LoadingOverlay fullScreen size="lg" />}
        <Form {...form}>
          <form
            className={cn("flex flex-col gap-10", className)}
            onSubmit={form.handleSubmit(onSubmit)}
            ref={ref}
            {...props}
          >
            <FormHeader icon={<LayoutGrid />} title="Extra Information" />
            <div className="grid-form">
              <HorizontalFormField
                label="Extra / Public Holiday Name"
                required={true}
                control={form.control}
                name="extra_name"
                className="md:col-span-2"
                render={({ field }) => (
                  <Input
                    placeholder="Enter name"
                    onKeyDown={onlyLettersAndSpaces}
                    {...field}
                    readOnly={readonly}
                  />
                )}
              />

              <HorizontalFormField
                label="Price Model"
                required={true}
                control={form.control}
                name="price_model"
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || ""}
                    readOnly={readonly}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRICE_MODEL.map((model) => (
                        <SelectItem key={model.key} value={model.key}>
                          {model.value}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <HorizontalFormField
                label="Price (AUD)"
                required={true}
                control={form.control}
                name="price"
                render={({ field }) => (
                  <Input
                    readOnly={readonly}
                    placeholder="Enter price"
                    start={<span className="text-input-text-filled">AUD</span>}
                    className="md:pl-16"
                    onKeyDown={onlyNumbersAndDecimals}
                    {...field}
                  />
                )}
              />
            </div>
            <section className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <FormHeader title="Surcharge Rule(s)" icon={<ForkKnifeCrossedIcon />} />
                <ExtraSurchargeRuleDialog
                  trigger={
                    <Button variant="secondary" size="sm" type="button">
                      <Plus />
                      Add Rule
                    </Button>
                  }
                  onValueChange={(value) => {
                    addExtraSurchargeRule(value);
                  }}
                />
              </div>
              <ExtraSurchargeRuleTable
                serviceRules={(form.watch("extraSurchargeRules") || []).map((rule) => ({
                  amount: rule.amount,
                  surchargeModel: rule.surchargeModel
                    ? { id: rule.surchargeModel.id, value: rule.surchargeModel.value }
                    : undefined,
                  event: rule.event ? { id: rule.event.id, name: rule.event.name } : undefined,
                }))}
                onValueChange={(value) => {
                  updateExtraSurchargeRules(value);
                }}
                readOnly={readonly}
              />
            </section>
            <ProviderSection
              control={form.control}
              providers={selectedProviders}
              allProviders={allProviders}
              onAdd={handleAddProvider}
              onRemove={handleRemoveProvider}
              onSelect={handleSelectProvider}
              readonly={readonly}
            />

            {isActivated && (
              <div className="flex justify-between gap-2">
                <Link href="/extra">
                  <Button variant="secondary" type="button">
                    Cancel
                  </Button>
                </Link>
                <LoadingButton>{mode === "create" ? "Add Extra" : "Update Extra"}</LoadingButton>
              </div>
            )}
          </form>
        </Form>
      </>
    );
  }
);

export const ExtraDetailForm = withActivatedForm(ExtraDetailFormComponent) as ComponentType<
  Omit<ExtraDetailFormProps, "isActivated">
>;
