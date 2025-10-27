"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { CustomWharfForm, customWharfFormSchema } from "@admin/server/api/schemas/wharf";
import { WHARF_ERROR_MESSAGE } from "@admin/server/message/error/wharf";
import { api } from "@admin/trpc/react";
import { dataURLtoFile } from "@admin/utils/file";
import { zodResolver } from "@hookform/resolvers/zod";
import { BaseResponse, CustomWharf } from "@workspace/schemas/wharf";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  HorizontalFormField,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { Textarea } from "@workspace/ui/components/textarea";
import { cn } from "@workspace/ui/lib/utils";
import { FileText } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, forwardRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useWatch } from "react-hook-form";
import { toast } from "sonner";

import { ThumbnailUpload } from "./image";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  defaultValues?: CustomWharf;
  isActivated: boolean;
};

const WharfDetailFormComponent = forwardRef<HTMLFormElement, Props>(function WharfDetailForm(
  { className, mode, defaultValues, isActivated, ...props },
  ref
) {
  const router = useRouter();
  const utils = api.useUtils();
  const readonly = !isActivated;

  const form = useForm<CustomWharfForm>({
    resolver: zodResolver(customWharfFormSchema),
    defaultValues,
    reValidateMode: "onChange",
  });

  const { data: thumbnailBase64, isLoading: isThumbnailLoading } =
    api.media.downloadAsBase64.useQuery(defaultValues?.media?.url ?? "", {
      enabled: !!defaultValues?.media?.url,
    });

  useEffect(() => {
    if (thumbnailBase64) {
      const file = dataURLtoFile(thumbnailBase64, defaultValues?.media?.name ?? "thumbnail.jpg");
      form.setValue("mediaFile", file);
    }
  }, [thumbnailBase64, form, defaultValues]);

  const { mutateAsync: createCustomWharfMutationAsync, isPending: isCreating } =
    api.wharves.create.useMutation({
      onSuccess: () => {
        toast.success("Wharf has been created.");
        utils.wharves.list.invalidate(undefined, {
          refetchType: "all",
        });
        router.push("/wharf");
      },
      onError: (error) => {
        if (error.message && error.message in WHARF_ERROR_MESSAGE) {
          toast.error(WHARF_ERROR_MESSAGE[error.message as keyof typeof WHARF_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while creating the wharf.");
        }
      },
    });
  const { mutateAsync: updateCustomWharfMutationAsync, isPending: isUpdating } =
    api.wharves.update.useMutation({
      onSuccess: () => {
        toast.success("Wharf has been updated.");
        utils.wharves.list.invalidate(undefined, {
          refetchType: "all",
        });
        utils.wharves.getById.invalidate({ documentId: defaultValues?.documentId ?? "" });
        router.push("/wharf");
      },
      onError: (error) => {
        if (error.message && error.message in WHARF_ERROR_MESSAGE) {
          toast.error(WHARF_ERROR_MESSAGE[error.message as keyof typeof WHARF_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while updating the wharf.");
        }
      },
    });

  const createCustomWharf = async (values: CustomWharfForm): Promise<BaseResponse<CustomWharf>> => {
    const formData = new FormData();
    formData.append("data", JSON.stringify(values));
    formData.append("file", values.mediaFile);
    return createCustomWharfMutationAsync(formData);
  };

  const updateCustomWharf = async (
    values: CustomWharfForm,
    documentId: string
  ): Promise<BaseResponse<CustomWharf>> => {
    const formData = new FormData();
    formData.append("data", JSON.stringify({ ...values, documentId }));
    formData.append("file", values.mediaFile);
    return updateCustomWharfMutationAsync(formData);
  };

  const onSubmit = (values: CustomWharfForm) => {
    if (mode === "create") {
      createCustomWharf(values);
    } else {
      if (defaultValues?.documentId) {
        updateCustomWharf(values, defaultValues.documentId);
      }
    }
  };

  const isLoading = isUpdating || isCreating;
  const WharfMap = dynamic(() => import("./map"), {
    ssr: false,
  });
  const lat = useWatch({ control: form.control, name: "lat" });
  const lon = useWatch({ control: form.control, name: "lon" });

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
            <FormHeader title="Wharf Information" icon={<FileText />} />
            <div className="mt-4 flex flex-col gap-10 sm:flex-row">
              <div className="sm:min-w-1/4 sm:max-w-1/3 w-full">
                {isThumbnailLoading ? (
                  <Skeleton className="h-50 w-full rounded-lg" />
                ) : (
                  <FormField
                    control={form.control}
                    name="mediaFile"
                    render={({ field: { value, onChange } }) => (
                      <FormItem className="relative w-full">
                        <FormControl className="w-full">
                          <ThumbnailUpload
                            value={value}
                            onValueChange={(file) => {
                              onChange(file);
                            }}
                            multiple={false}
                            disabled={isThumbnailLoading}
                            readOnly={readonly}
                          />
                        </FormControl>
                        <FormMessage className="absolute text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col gap-6">
                <HorizontalFormField
                  label="Wharf Name"
                  required={true}
                  control={form.control}
                  name="displayName"
                  render={({ field }) => (
                    <Input
                      placeholder="Enter wharf name"
                      {...field}
                      value={field.value ?? ""}
                      disabled={isLoading}
                      readOnly={readonly}
                    />
                  )}
                />

                <HorizontalFormField
                  label="Description"
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <Textarea
                      placeholder="Enter wharf description"
                      {...field}
                      value={field.value ?? ""}
                      disabled={isLoading}
                      maxLength={9999}
                      className="min-h-20"
                      readOnly={readonly}
                    />
                  )}
                />

                <HorizontalFormField
                  label="Google Maps Link"
                  required={false}
                  name="googleMap"
                  render={() => (
                    <Input
                      type="text"
                      placeholder="Paste Google Maps URL here"
                      onChange={(event) => {
                        const url = event.target.value;

                        // Parse lat/lon
                        const coordsMatch = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
                        if (coordsMatch) {
                          const lat = parseFloat(coordsMatch[1]);
                          const lon = parseFloat(coordsMatch[2]);
                          form.setValue("lat", lat);
                          form.setValue("lon", lon);
                        }

                        // Parse display name (location name)
                        try {
                          const decodedUrl = decodeURIComponent(url);
                          const nameMatch = decodedUrl.match(/\/maps\/place\/([^/]+)/);
                          if (nameMatch) {
                            const displayName = nameMatch[1].replace(/\+/g, " ").replace(/_/g, " ");
                            form.setValue("displayName", displayName);
                          }
                        } catch (error) {
                          console.warn("Invalid URL format for display name", error);
                        }
                      }}
                      disabled={isLoading}
                      readOnly={readonly}
                    />
                  )}
                />

                <HorizontalFormField
                  label="Latitude"
                  required={true}
                  control={form.control}
                  name="lat"
                  render={({ field }) => (
                    <Input
                      type="number"
                      placeholder="Enter wharf latitude"
                      {...field}
                      value={field.value ?? ""}
                      disabled={isLoading}
                      readOnly={readonly}
                      onChange={(event) => {
                        const value = event.target.value;
                        field.onChange(value === "" ? null : parseFloat(value));
                      }}
                    />
                  )}
                />

                <HorizontalFormField
                  label="Longitude"
                  required={true}
                  control={form.control}
                  name="lon"
                  render={({ field }) => (
                    <Input
                      type="number"
                      placeholder="Enter wharf longitude"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;
                        field.onChange(value === "" ? null : parseFloat(value));
                      }}
                      disabled={isLoading}
                      readOnly={readonly}
                    />
                  )}
                />
                {lat && lon && (
                  <div className="mt-4 space-y-2">
                    <WharfMap lat={Number(lat)} lon={Number(lon)} />
                  </div>
                )}
              </div>
            </div>
          </section>

          {isActivated && (
            <div className="flex justify-between gap-6 mt-10">
              <Link href="/wharf">
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              <LoadingButton isLoading={isUpdating || isCreating}>
                {mode === "create" ? "Add Wharf" : "Update Wharf"}
              </LoadingButton>
            </div>
          )}
        </form>
      </Form>
    </>
  );
});

export const WharfDetailForm = withActivatedForm(WharfDetailFormComponent) as ComponentType<
  Omit<Props, "isActivated">
>;
