import { api } from "@admin/trpc/react";
import { dataURLtoFile } from "@admin/utils/file";
import { Media } from "@workspace/schemas/media";
import { Button, buttonVariants } from "@workspace/ui/components/button";
import {
  FileUpload,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemPreview,
  FileUploadTrigger,
} from "@workspace/ui/components/file-upload";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { cn } from "@workspace/ui/lib/utils";
import { Upload } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type ImagePreviewProps = {
  file: File;
};

function ImagePreview({ file }: ImagePreviewProps) {
  return (
    <FileUploadItem
      value={file}
      className="flex w-full flex-col h-full max-w-85 overflow-hidden relative items-end"
    >
      <div className="relative group rounded-md h-full w-full overflow-hidden">
        <FileUploadItemPreview className="h-full w-full rounded-md object-cover" />
        {/* Hover overlay with change image trigger */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center px-6">
          <FileUploadTrigger className={cn(buttonVariants({ variant: "file" }), "w-full")}>
            <Upload className="size-5" />
            Change Image
          </FileUploadTrigger>
        </div>
      </div>
      <FileUploadItemDelete asChild className="mt-2">
        <Button variant="tertiary" size="sm" className="pr-0">
          Remove Image
        </Button>
      </FileUploadItemDelete>
    </FileUploadItem>
  );
}

type UploadImageProps = {
  value?: Media;
  onValueChange?: (media: Media | undefined) => void;
  disabled?: boolean;
};

export function MenuItemImage({ value: defaultImage, onValueChange }: UploadImageProps) {
  const [image, setImage] = useState<File | undefined>(undefined);

  const { mutate: uploadMedia, isPending } = api.media.upload.useMutation({
    onSuccess: (data) => {
      onValueChange?.(data[0]);
    },
    onError: () => {
      toast.error("Failed to upload image");
    },
  });

  const { data: imageBase64, isLoading: isDownloading } = api.media.downloadAsBase64.useQuery(
    defaultImage?.url ?? "",
    {
      enabled: !!defaultImage?.url,
    }
  );

  useEffect(() => {
    if (imageBase64) {
      const file = dataURLtoFile(imageBase64, defaultImage?.name ?? "image.jpg");
      setImage(file);
    }
  }, [imageBase64, defaultImage]);

  const handleUpload = useCallback(
    async (
      files: File[],
      options: {
        onSuccess: (file: File) => void;
        onError: (file: File, error: Error) => void;
      }
    ) => {
      try {
        const file = files[0];
        if (!file) return;

        // Create FormData for upload
        const formData = new FormData();
        formData.append("files", file);
        formData.append(
          "fileInfo",
          JSON.stringify({
            folder: "catering-menus",
          })
        );

        // Call the tRPC mutation
        uploadMedia(formData, {
          onSuccess: () => {
            options.onSuccess(file);
            setImage(file);
          },
          onError: (error) => {
            options.onError(file, new Error(error.message || "Upload failed"));
          },
        });
      } catch (error) {
        const file = files[0];
        if (file) {
          options.onError(file, error instanceof Error ? error : new Error("Upload failed"));
        }
      }
    },
    [uploadMedia]
  );

  if (isPending || isDownloading) {
    return <Skeleton className="size-60" />;
  }

  return (
    <FileUpload
      value={image ? [image] : undefined}
      onValueChange={(files) => {
        setImage(files?.[0]);
      }}
      onUpload={handleUpload}
      accept="image/*"
      maxFiles={1}
      maxSize={10 * 1024 * 1024}
      disabled={isPending}
    >
      {image ? (
        <ImagePreview file={image} />
      ) : (
        <FileUploadTrigger className={cn(buttonVariants({ variant: "file" }))}>
          <Upload className="size-5" />
          Upload an image
        </FileUploadTrigger>
      )}
    </FileUpload>
  );
}
