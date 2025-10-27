"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { Editor } from "@admin/app/_components/lexical/blocks/editor-00/editor";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { PublishContentForm } from "@admin/server/api/schemas/content/content";
import {
  VesselPostForm,
  vesselPostFormSchema,
} from "@admin/server/api/schemas/content/vessel-post";
import { CONTENT_ERROR_MESSAGE } from "@admin/server/message/error/content";
import { api } from "@admin/trpc/react";
import { dataURLtoFile } from "@admin/utils/file";
import { zodResolver } from "@hookform/resolvers/zod";
import { ContentType, VesselPost } from "@workspace/schemas/content";
import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  HorizontalFormField,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { cn } from "@workspace/ui/lib/utils";
import {
  FileText,
  ImageIcon,
  MessageCircleQuestion,
  PanelsTopLeft,
  PlusIcon,
  Text,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { DiscardContentDialog, PublishContentDialog } from "../dialog";
import { AmenitiesSelector } from "./amenities";
import { FaqsForm } from "./faqs";
import { MediaUpload } from "./media";
import { FaqFormPopover } from "./popup";
import { VesselSelect } from "./select";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  vesselPost?: VesselPost;
  isActivated?: boolean;
};

function VesselPostDetailForm({ mode, vesselPost, isActivated, ...props }: Props) {
  const router = useRouter();
  const utils = api.useUtils();
  const [discard, setDiscard] = useState(false);
  const [publish, setPublish] = useState(false);

  const type: ContentType = "vessel";

  const readOnly = !isActivated;

  const form = useForm<VesselPostForm>({
    resolver: zodResolver(vesselPostFormSchema),
    defaultValues: {
      ...vesselPost,
      amenities:
        vesselPost?.amenities?.map((amenity) => ({
          ...amenity,
          _meta: { selected: true },
        })) ?? [],
      files: [],
      content: {
        seo: vesselPost?.content.seo,
        body: vesselPost?.content.contentVersions[vesselPost?.content.contentVersions.length - 1]
          .body,
      },
      featuredOnHomepage: vesselPost?.featuredOnHomepage ?? false,
    },
  });

  const [fileQueries, setFileQueries] = useState<string[]>([]);
  const [isFilesLoading, setIsFilesLoading] = useState(false);
  const filesBase64 = fileQueries.filter(Boolean);

  useEffect(() => {
    if (vesselPost?.files && mode === "update") {
      setIsFilesLoading(true);
      const loadFiles = async () => {
        try {
          const base64Promises = vesselPost?.files?.map(async (file) => {
            // Use the tRPC API to avoid CORS issues
            const result = await utils.media.downloadAsBase64.fetch(file.url);
            return result;
          });
          const base64Results = await Promise.all(base64Promises ?? []);
          setFileQueries(base64Results);
        } catch (error) {
          console.error("Error loading files:", error);
        } finally {
          setIsFilesLoading(false);
        }
      };
      loadFiles();
    }
  }, [vesselPost?.files, mode, utils.media.downloadAsBase64]);

  useEffect(() => {
    if (filesBase64.length > 0 && vesselPost?.files && mode === "update") {
      const files = filesBase64.map((base64, index) =>
        dataURLtoFile(base64!, vesselPost.files?.[index]?.name ?? `file-${index}.jpg`)
      );
      // Only set files on initial load, not when user has already modified them
      const currentFiles = form.getValues("files");
      if (!currentFiles || !currentFiles.length) {
        form.setValue("files", files);
      }
    }
  }, [filesBase64, form, vesselPost, mode]);
  // Remove the useEffect that was causing issues

  // Update amenities when vesselPost data changes
  useEffect(() => {
    if (vesselPost?.amenities) {
      const amenitiesWithMeta = vesselPost.amenities.map((amenity) => ({
        ...amenity,
        _meta: { selected: true },
      }));
      form.setValue("amenities", amenitiesWithMeta);
    }
  }, [vesselPost?.amenities, form]);

  const { mutateAsync: createContentMutationAsync, isPending: isCreating } =
    api.vesselPost.create.useMutation({
      onSuccess: () => {
        toast.success("Content created successfully.");
        if (!publish) {
          utils.content.list.invalidate(
            {
              filters: {
                type: type,
              },
            },
            {
              refetchType: "all",
            }
          );
          router.push(`/content?type=${type}`);
        }
      },
      onError: (error) => {
        if (error.message && error.message in CONTENT_ERROR_MESSAGE) {
          toast.error(CONTENT_ERROR_MESSAGE[error.message as keyof typeof CONTENT_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while creating the content.");
        }
      },
    });

  const { mutateAsync: updateContentMutationAsync, isPending: isUpdating } =
    api.vesselPost.update.useMutation({
      onSuccess: () => {
        toast.success("Content updated successfully.");
        utils.vesselPost.getById.invalidate({
          documentId: vesselPost?.documentId as string,
        });
        if (!publish) {
          utils.content.list.invalidate(
            {
              filters: {
                type: type,
              },
            },
            {
              refetchType: "all",
            }
          );
          router.push(`/content?type=${type}`);
        }
      },
      onError: (error) => {
        if (error.message && error.message in CONTENT_ERROR_MESSAGE) {
          toast.error(CONTENT_ERROR_MESSAGE[error.message as keyof typeof CONTENT_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while updating the content.");
        }
      },
    });

  const { mutateAsync: publishContentMutationAsync, isPending: isPublishing } =
    api.content.publish.useMutation({
      onSuccess: () => {
        toast.success("Content published successfully.");
        utils.content.list.invalidate(
          {
            filters: {
              type: type,
            },
          },
          {
            refetchType: "all",
          }
        );
        utils.vesselPost.getById.invalidate({
          documentId: vesselPost?.documentId as string,
        });
        if (publish) {
          router.push(`/content?type=${type}`);
        }
      },
      onError: (error) => {
        if (error.message && error.message in CONTENT_ERROR_MESSAGE) {
          toast.error(CONTENT_ERROR_MESSAGE[error.message as keyof typeof CONTENT_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while updating the content.");
        }
      },
      onSettled: () => {
        setPublish(false);
      },
    });

  const createContent = async (values: VesselPostForm): Promise<VesselPost> => {
    const formData = new FormData();
    formData.append("data", JSON.stringify(values));
    if (values.files?.length === 1) {
      formData.append("files[0]", values.files[0]);
    } else {
      for (const file of values.files ?? []) {
        formData.append("files", file);
      }
    }
    return createContentMutationAsync(formData);
  };

  const updateContent = async (documentId: string, values: VesselPostForm): Promise<VesselPost> => {
    const formData = new FormData();
    formData.append("data", JSON.stringify({ ...values, documentId }));
    if (values.files?.length === 1) {
      formData.append("files[0]", values.files[0]);
    } else {
      for (const file of values.files ?? []) {
        formData.append("files", file);
      }
    }
    return updateContentMutationAsync(formData);
  };

  const saveAndPublish = async (values: PublishContentForm) => {
    if (mode === "create") {
      const formValues = form.getValues();
      const result = await createContent(formValues);
      publishContentMutationAsync({
        documentId: result.content.documentId,
        type: values.type,
        date: values.date,
      });
    } else {
      if (vesselPost?.documentId) {
        const formValues = form.getValues();
        const result = await updateContent(vesselPost.documentId, formValues);
        publishContentMutationAsync({
          documentId: result.content.documentId,
          type: values.type,
          date: values.date,
        });
      }
    }
  };

  const onSubmit = (values: VesselPostForm) => {
    if (mode === "create") {
      createContent(values);
    } else {
      if (vesselPost?.documentId) {
        updateContent(vesselPost.documentId, values);
      }
    }
  };

  const isLoading = isUpdating || isCreating || isPublishing;
  return (
    <>
      {isLoading && <LoadingOverlay fullScreen size="lg" />}
      {vesselPost && (
        <DiscardContentDialog
          name={vesselPost.vessel.vesselName}
          content={vesselPost.content}
          open={discard && !isLoading}
          onOpenChange={setDiscard}
          onSuccess={() => router.push(`/content?type=${type}`)}
        />
      )}
      <PublishContentDialog
        mode="callback"
        open={publish && !isLoading}
        onOpenChange={setPublish}
        onSuccess={saveAndPublish}
      />
      <Form {...form}>
        <form
          className={cn("flex flex-col gap-10")}
          onSubmit={form.handleSubmit(onSubmit)}
          {...props}
        >
          <section>
            <FormHeader title="Overview" icon={<FileText />} />
            <div className="mt-4 flex flex-col gap-10">
              <div className="grid-form">
                <HorizontalFormField
                  label="Vessel"
                  required={true}
                  control={form.control}
                  className="md:col-span-2"
                  name="vessel"
                  render={({ field }) => (
                    <VesselSelect
                      onChange={(value) => {
                        value.id = value.id.toString();
                        field.onChange(value);
                        form.setValue("vessel", value);
                      }}
                      value={field.value}
                      vessel={vesselPost?.vessel}
                    />
                  )}
                />
                <HorizontalFormField
                  label="Minimum Hours"
                  className="mt-4"
                  control={form.control}
                  name="minimumHours"
                  required={true}
                  render={({ field }) => (
                    <Input
                      placeholder="0"
                      end={<span className="text-input-text-filled">hours</span>}
                      value={field.value ?? ""}
                      type="number"
                      onChange={(event) => {
                        let value = event.target.value;
                        if (/^0\d/.test(value)) {
                          value = value.substring(1);
                        }
                        field.onChange(value === "" ? null : parseFloat(value));
                      }}
                      disabled={isLoading}
                    />
                  )}
                />
                <HorizontalFormField
                  label="Boat Style"
                  className="mt-4"
                  control={form.control}
                  name="boatStyle"
                  required={true}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter Boat Style"
                      onChange={field.onChange}
                      value={field.value}
                      disabled={isLoading}
                    />
                  )}
                />
                <HorizontalFormField
                  label="Capacity"
                  className="mt-4"
                  control={form.control}
                  name="capacity"
                  required={true}
                  render={({ field }) => (
                    <Input
                      placeholder="0"
                      end={<span className="text-input-text-filled">guests</span>}
                      type="number"
                      value={field.value ?? ""}
                      onChange={(event) => {
                        let value = event.target.value;
                        if (/^0\d/.test(value)) {
                          value = value.substring(1);
                        }
                        field.onChange(value === "" ? null : parseFloat(value));
                      }}
                      disabled={isLoading}
                    />
                  )}
                />
                <HorizontalFormField
                  label="Length"
                  className="mt-4"
                  control={form.control}
                  name="length"
                  required={true}
                  render={({ field }) => (
                    <Input
                      placeholder="0"
                      end={<span className="text-input-text-filled">ft</span>}
                      type="number"
                      value={field.value ?? ""}
                      onChange={(event) => {
                        let value = event.target.value;
                        if (/^0\d/.test(value)) {
                          value = value.substring(1);
                        }
                        field.onChange(value === "" ? null : parseFloat(value));
                      }}
                      disabled={isLoading}
                    />
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="featuredOnHomepage"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(val) => {
                          const value = val === true;
                          field.onChange(value);
                        }}
                        className="h-5 w-5"
                        disabled={readOnly}
                      />
                    </FormControl>
                    <FormLabel className="text-input-text-filled text-base font-normal">
                      Featured On Homepage
                    </FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </section>
          <section className="mt-8 flex flex-col gap-4">
            <FormHeader title="Media" icon={<ImageIcon />} />
            {isFilesLoading ? (
              <Skeleton className="h-50 w-full rounded-lg" />
            ) : (
              <FormField
                control={form.control}
                name="files"
                render={({ field: { value, onChange } }) => (
                  <FormItem className="relative w-full">
                    <FormControl className="w-full">
                      <MediaUpload
                        value={value}
                        onValueChange={(file) => {
                          onChange(file);
                        }}
                        disabled={isLoading}
                        readOnly={readOnly}
                      />
                    </FormControl>
                    <FormMessage className="absolute text-xs sm:text-sm" />
                  </FormItem>
                )}
              />
            )}
          </section>

          <section className="mt-8">
            <FormHeader title="Description" icon={<Text />} />
            <div className="relative mt-4">
              <FormField
                name="content.body"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormControl className="min-h-[2.5rem] w-full">
                      <Editor
                        disabled={isLoading || readOnly}
                        editorSerializedState={field.value ? JSON.parse(field.value) : undefined}
                        onSerializedChange={(editorSerializedState) => {
                          field.onChange(JSON.stringify(editorSerializedState));
                        }}
                      />
                    </FormControl>
                    <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                  </FormItem>
                )}
              />
            </div>
          </section>

          <section className="mt-8">
            <div className="flex items-center justify-between">
              <FormHeader title="FAQ" icon={<MessageCircleQuestion />} />
              {!readOnly && (
                <FaqFormPopover
                  value=""
                  onValueChange={(value) => {
                    form.setValue("faqs", [
                      ...(form.getValues("faqs") ?? []),
                      { name: value, items: [] },
                    ]);
                  }}
                  trigger={
                    <Button variant="secondary" type="button" size="xs" disabled={isLoading}>
                      <PlusIcon className="h-6 w-6" />
                      Add FAQ
                    </Button>
                  }
                />
              )}
            </div>

            <div className="mt-4">
              <FormField
                control={form.control}
                name="faqs"
                render={({ field: { value, onChange } }) => (
                  <FormItem className="relative w-full">
                    <FormControl>
                      <FaqsForm
                        value={value ?? []}
                        onValueChange={(faqs) => {
                          onChange(faqs);
                        }}
                        disabled={isLoading}
                        readOnly={readOnly}
                      />
                    </FormControl>
                    <FormMessage className="absolute text-xs sm:text-sm" />
                  </FormItem>
                )}
              />
            </div>
          </section>

          <section className="mt-8">
            <FormHeader title="Amenities" icon={<FileText />} />
            <AmenitiesSelector form={form} />
          </section>

          <section className="mt-8">
            <FormHeader title="SEO Metadata" icon={<PanelsTopLeft />} />
            <div className="mt-4 flex flex-col gap-6">
              <HorizontalFormField
                label="Customized URL Slug"
                control={form.control}
                name="content.seo.url"
                render={({ field }) => (
                  <Input
                    placeholder="Enter URL Slug"
                    {...field}
                    value={field.value ?? ""}
                    readOnly={readOnly}
                    disabled={isLoading}
                  />
                )}
              />
              <HorizontalFormField
                label="Customized Title"
                control={form.control}
                name="content.seo.title"
                render={({ field }) => (
                  <Input
                    placeholder="Enter Title"
                    {...field}
                    value={field.value ?? ""}
                    disabled={isLoading}
                    readOnly={readOnly}
                  />
                )}
              />
              <HorizontalFormField
                label="Customized Description"
                control={form.control}
                name="content.seo.description"
                render={({ field }) => (
                  <Input
                    placeholder="Enter Description"
                    {...field}
                    value={field.value ?? ""}
                    disabled={isLoading}
                    readOnly={readOnly}
                  />
                )}
              />
            </div>
          </section>

          {!readOnly && (
            <div className="mt-4 flex justify-between gap-2">
              <div className="flex gap-4">
                <Link href={`/content?type=${type}`}>
                  <Button variant="secondary" type="button" disabled={isLoading}>
                    Cancel
                  </Button>
                </Link>
                {vesselPost?.content.state === "draft" && (
                  <Button
                    variant="secondary"
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setDiscard(true);
                    }}
                  >
                    Discard Draft
                  </Button>
                )}
              </div>
              <div className="flex gap-4">
                <Button variant="secondary" type="submit" disabled={isLoading}>
                  {vesselPost?.content.state === "draft" || mode === "create"
                    ? "Save Draft"
                    : "Save"}
                </Button>

                <Button
                  type="button"
                  disabled={isLoading}
                  onClick={async () => {
                    const isValid = await form.trigger();
                    if (isValid) {
                      setPublish(true);
                    }
                  }}
                >
                  Publish
                </Button>
              </div>
            </div>
          )}
        </form>
      </Form>
    </>
  );
}

const WithActivated = withActivatedForm(VesselPostDetailForm) as ComponentType<
  Omit<Props, "isActivated">
>;

export default WithActivated;
