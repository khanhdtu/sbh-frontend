import { Button, buttonVariants } from "@workspace/ui/components/button";
import { FileUpload, FileUploadTrigger } from "@workspace/ui/components/file-upload";
import {
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemPreview,
} from "@workspace/ui/components/file-upload";
import { cn } from "@workspace/ui/lib/utils";
import { X } from "lucide-react";
import { Upload } from "lucide-react";
import { ComponentPropsWithRef } from "react";

type UploadImageProps = {
  value?: File;
  onValueChange?: (file: File | undefined) => void;
  className?: string;
  maxSize?: number;
  multiple?: boolean;
  accept?: string;
  maxFiles?: number;
  disabled?: boolean;
  readOnly?: boolean;
};

export function ThumbnailUpload({
  value,
  onValueChange,
  className,
  maxSize = 10 * 1024 * 1024,
  multiple = false,
  accept = "image/*",
  maxFiles = 1,
  disabled = false,
  readOnly = false,
  ...props
}: UploadImageProps) {
  return (
    <div className={className} {...props}>
      <FileUpload
        multiple={multiple}
        maxSize={maxSize}
        className="w-full max-w-md"
        accept={accept}
        onValueChange={(files) => {
          onValueChange?.(files?.[0]);
        }}
        value={value ? [value] : undefined}
        maxFiles={maxFiles}
        disabled={disabled || readOnly}
      >
        <ImagePreview file={value} disabled={disabled} />
        <FileUploadTrigger className={cn("h-24 gap-2.5", buttonVariants({ variant: "secondary" }))}>
          <Upload className="size-6" />
          {value ? "Replace Image" : "Upload Image"}
        </FileUploadTrigger>
      </FileUpload>
    </div>
  );
}

type ImagePreviewProps = {
  file?: File;
  className?: string;
  disabled?: boolean;
} & React.HTMLAttributes<HTMLDivElement>;

export function ImagePreview({ file, className, disabled, ...props }: ImagePreviewProps) {
  return file ? (
    <FileUploadItem value={file} className="w-full p-0">
      <FileUploadItemPreview className="h-full w-full object-cover" />
      <FileUploadItemDelete
        asChild
        className="absolute right-2.5 top-2.5 rounded-full bg-[rgba(0,0,0,0.2)]"
        disabled={disabled}
      >
        <Button disabled={disabled} variant="ghost" size="icon" className="size-7 text-white">
          <X />
        </Button>
      </FileUploadItemDelete>
    </FileUploadItem>
  ) : (
    <ImagePlaceholder className={className} {...props} />
  );
}

type ImagePlaceholderProps = {
  className?: string;
} & ComponentPropsWithRef<"div">;

export function ImagePlaceholder({ className, ...props }: ImagePlaceholderProps) {
  return (
    <div
      {...props}
      className={cn(
        "h-50 flex w-full items-center justify-center rounded-xl bg-[rgba(217,217,221,1)] mix-blend-luminosity",
        className
      )}
    >
      <img src="/logo/logo-with-sub.png" alt="Logo" className="h-11 object-contain" />
    </div>
  );
}
