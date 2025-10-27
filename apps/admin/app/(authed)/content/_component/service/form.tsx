"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { Editor } from "@admin/app/_components/lexical/blocks/editor-00/editor";
// import { withActivated } from "@admin/app/_hoc/withActivated";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { PublishContentForm } from "@admin/server/api/schemas/content/content";
import {
  ServicePostForm,
  servicePostFormSchema,
} from "@admin/server/api/schemas/content/service-post";
import { CONTENT_ERROR_MESSAGE } from "@admin/server/message/error/content";
import { api } from "@admin/trpc/react";
import { dataURLtoFile } from "@admin/utils/file";
import { zodResolver } from "@hookform/resolvers/zod";
import { ContentType, ServicePost } from "@workspace/schemas/content";
import { Button } from "@workspace/ui/components/button";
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
import { FileText, PanelsTopLeft, Text } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { DiscardContentDialog, PublishContentDialog } from "../dialog";
import { ThumbnailUpload } from "./image";
import ServiceSelect from "./service-select";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  servicePost?: ServicePost;
  isActivated?: boolean;
};

function ServicePostDetailForm({ mode, servicePost, isActivated, ...props }: Props) {
  const router = useRouter();
  const utils = api.useUtils();
  const [discard, setDiscard] = useState(false);
  const [publish, setPublish] = useState(false);

  const type: ContentType = "service";

  const readOnly = !isActivated;

  const form = useForm<ServicePostForm>({
    resolver: zodResolver(servicePostFormSchema),
    defaultValues: {
      extra: {
        id: servicePost?.extra.id,
      },
      content: {
        seo: servicePost?.content.seo,
        body: servicePost?.content.contentVersions[servicePost?.content.contentVersions.length - 1]
          .body,
      },
    },
  });

  const { data: thumbnailBase64, isLoading: isThumbnailLoading } =
    api.media.downloadAsBase64.useQuery(servicePost?.thumbnail?.url ?? "", {
      enabled: !!servicePost?.thumbnail?.url,
    });

  useEffect(() => {
    if (thumbnailBase64) {
      const file = dataURLtoFile(thumbnailBase64, servicePost?.thumbnail?.name ?? "thumbnail.jpg");
      form.setValue("thumbnailFile", file);
    }
  }, [thumbnailBase64, form, servicePost]);

  const { mutateAsync: createContentMutationAsync, isPending: isCreating } =
    api.servicePost.create.useMutation({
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
    api.servicePost.update.useMutation({
      onSuccess: () => {
        toast.success("Content updated successfully.");
        utils.servicePost.getById.invalidate({ documentId: servicePost?.documentId as string });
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
        utils.servicePost.getById.invalidate({ documentId: servicePost?.documentId as string });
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

  const createContent = async (values: ServicePostForm): Promise<ServicePost> => {
    const formData = new FormData();
    formData.append("data", JSON.stringify(values));
    formData.append("file", values.thumbnailFile);
    return createContentMutationAsync(formData);
  };

  const updateContent = async (
    documentId: string,
    values: ServicePostForm
  ): Promise<ServicePost> => {
    const formData = new FormData();
    formData.append("data", JSON.stringify({ ...values, documentId }));
    formData.append("file", values.thumbnailFile);
    return updateContentMutationAsync(formData);
  };

  const saveAndPublish = async (values: PublishContentForm) => {
    if (mode === "create") {
      const formValues = form.getValues();
      const service = await createContent(formValues);
      publishContentMutationAsync({
        documentId: service.content.documentId,
        type: values.type,
        date: values.date,
      });
    } else {
      if (servicePost?.documentId) {
        const formValues = form.getValues();
        const service = await updateContent(servicePost.documentId, formValues);
        publishContentMutationAsync({
          documentId: service.content.documentId,
          type: values.type,
          date: values.date,
        });
      }
    }
  };

  const onSubmit = (values: ServicePostForm) => {
    if (mode === "create") {
      createContent(values);
    } else {
      if (servicePost?.documentId) {
        updateContent(servicePost.documentId, values);
      }
    }
  };

  const isLoading = isUpdating || isCreating || isPublishing;

  return (
    <>
      {isLoading && <LoadingOverlay fullScreen size="lg" />}
      {servicePost && (
        <>
          <DiscardContentDialog
            name={servicePost.extra.extra_name}
            content={servicePost.content}
            open={discard && !isLoading}
            onOpenChange={setDiscard}
            onSuccess={() => router.push(`/content?type=${type}`)}
          />
        </>
      )}
      <PublishContentDialog
        mode="callback"
        open={publish && !isLoading}
        onOpenChange={setPublish}
        onSuccess={saveAndPublish}
        disabled={servicePost?.extra?.extra_status === "deactivated"}
        disabledReason="Current service is deactivated"
      />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <section>
            <FormHeader title="Overview" icon={<FileText />} />
            <div className="mt-4 flex flex-col gap-10 sm:flex-row">
              <div className="sm:min-w-1/4 sm:max-w-1/3 w-full">
                {isThumbnailLoading ? (
                  <Skeleton className="h-50 w-full rounded-lg" />
                ) : (
                  <FormField
                    control={form.control}
                    name="thumbnailFile"
                    render={({ field: { value, onChange } }) => (
                      <FormItem className="relative w-full">
                        <FormControl className="w-full">
                          <ThumbnailUpload
                            value={value}
                            onValueChange={(file) => {
                              onChange(file);
                            }}
                            multiple={false}
                            disabled={isLoading}
                            readOnly={readOnly}
                          />
                        </FormControl>
                        <FormMessage className="absolute text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                )}
              </div>
              <HorizontalFormField
                label="Service name"
                className="mt-4"
                control={form.control}
                name="extra.id"
                render={({ field }) => (
                  <ServiceSelect
                    onChange={field.onChange}
                    value={field.value}
                    disabled={isLoading}
                    readOnly={readOnly}
                  />
                )}
              />
            </div>
          </section>

          <section className="mt-8">
            <FormHeader title="Content" icon={<Text />} />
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
                    disabled={isLoading}
                    readOnly={readOnly}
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
                {servicePost?.content.state === "draft" && (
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
                  {servicePost?.content.state === "draft" || mode === "create"
                    ? "Save Draft"
                    : "Save"}
                </Button>

                <Button
                  type="button"
                  disabled={isUpdating || isCreating}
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

const WithActivatedServicePostDetailForm = withActivatedForm(
  ServicePostDetailForm
) as ComponentType<Omit<Props, "isActivated">>;

export default WithActivatedServicePostDetailForm;
