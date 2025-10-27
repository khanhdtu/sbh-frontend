"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { Editor } from "@admin/app/_components/lexical/blocks/editor-00/editor";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { BlogForm, blogFormSchema } from "@admin/server/api/schemas/content/blog-post";
import { PublishContentForm } from "@admin/server/api/schemas/content/content";
import { CONTENT_ERROR_MESSAGE } from "@admin/server/message/error/content";
import { api } from "@admin/trpc/react";
import { dataURLtoFile } from "@admin/utils/file";
import { zodResolver } from "@hookform/resolvers/zod";
import { BlogPost, ContentType } from "@workspace/schemas/content";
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
import { Textarea } from "@workspace/ui/components/textarea";
import { FileText, PanelsTopLeft, Text } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { DiscardContentDialog, PublishContentDialog } from "../dialog";
import { ThumbnailUpload } from "./image";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  blogPost?: BlogPost;
  isActivated?: boolean;
};

function BlogPostDetailForm({ mode, blogPost, isActivated, ...props }: Props) {
  const router = useRouter();
  const utils = api.useUtils();
  const [discard, setDiscard] = useState(false);
  const [publish, setPublish] = useState(false);

  const type: ContentType = "blog";

  const readOnly = !isActivated;

  const form = useForm<BlogForm>({
    resolver: zodResolver(blogFormSchema),
    defaultValues: {
      ...blogPost,
      content: {
        seo: blogPost?.content.seo,
        body: blogPost?.content.contentVersions[blogPost?.content.contentVersions.length - 1].body,
      },
    },
  });

  const { data: thumbnailBase64, isLoading: isThumbnailLoading } =
    api.media.downloadAsBase64.useQuery(blogPost?.thumbnail?.url ?? "", {
      enabled: !!blogPost?.thumbnail?.url,
    });

  useEffect(() => {
    if (thumbnailBase64) {
      const file = dataURLtoFile(thumbnailBase64, blogPost?.thumbnail?.name ?? "thumbnail.jpg");
      form.setValue("thumbnailFile", file);
    }
  }, [thumbnailBase64, form, blogPost]);

  const { mutateAsync: createContentMutationAsync, isPending: isCreating } =
    api.blogPost.create.useMutation({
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
    api.blogPost.update.useMutation({
      onSuccess: () => {
        toast.success("Content updated successfully.");
        utils.blogPost.getById.invalidate({ documentId: blogPost?.documentId as string });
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
        utils.blogPost.getById.invalidate({ documentId: blogPost?.documentId as string });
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

  const createContent = async (values: BlogForm): Promise<BlogPost> => {
    const formData = new FormData();
    formData.append("data", JSON.stringify(values));
    formData.append("file", values.thumbnailFile);
    return createContentMutationAsync(formData);
  };

  const updateContent = async (documentId: string, values: BlogForm): Promise<BlogPost> => {
    const formData = new FormData();
    formData.append("data", JSON.stringify({ ...values, documentId }));
    formData.append("file", values.thumbnailFile);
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
      if (blogPost?.documentId) {
        const formValues = form.getValues();
        const result = await updateContent(blogPost.documentId, formValues);
        publishContentMutationAsync({
          documentId: result.content.documentId,
          type: values.type,
          date: values.date,
        });
      }
    }
  };

  const onSubmit = (values: BlogForm) => {
    if (mode === "create") {
      createContent(values);
    } else {
      if (blogPost?.documentId) {
        updateContent(blogPost.documentId, values);
      }
    }
  };

  const isLoading = isUpdating || isCreating || isPublishing;

  return (
    <>
      {isLoading && <LoadingOverlay fullScreen size="lg" />}
      {blogPost && (
        <DiscardContentDialog
          name={blogPost.title}
          content={blogPost.content}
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

              <div className="flex flex-1 flex-col gap-6">
                <HorizontalFormField
                  label="Blog Title"
                  required={true}
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <Input
                      placeholder="Enter title"
                      {...field}
                      value={field.value ?? ""}
                      disabled={isLoading}
                      readOnly={readOnly}
                    />
                  )}
                />
                <HorizontalFormField
                  label="Short Description"
                  required={true}
                  control={form.control}
                  name="shortDescription"
                  render={({ field }) => (
                    <Textarea
                      placeholder="Enter description"
                      {...field}
                      value={field.value ?? ""}
                      disabled={isLoading}
                      maxLength={255}
                      className="min-h-20"
                      readOnly={readOnly}
                    />
                  )}
                />
              </div>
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
                {blogPost?.content.state === "draft" && (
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
                  {blogPost?.content.state === "draft" || mode === "create" ? "Save Draft" : "Save"}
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

const WithActivated = withActivatedForm(BlogPostDetailForm) as ComponentType<
  Omit<Props, "isActivated">
>;

export default WithActivated;
