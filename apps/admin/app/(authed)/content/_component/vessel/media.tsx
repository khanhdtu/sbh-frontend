import { Button } from "@workspace/ui/components/button";
import { FileUpload, FileUploadTrigger } from "@workspace/ui/components/file-upload";
import {
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemPreview,
} from "@workspace/ui/components/file-upload";
import { cn } from "@workspace/ui/lib/utils";
import { Plus, Trash } from "lucide-react";
import { ComponentPropsWithRef } from "react";
import { toast } from "sonner";

type UploadMediaProps = {
  value?: File[];
  onValueChange?: (files: File[] | undefined) => void;
  className?: string;
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  readOnly?: boolean;
};

export function MediaUpload({
  value,
  onValueChange,
  className,
  maxSize = 50 * 1024 * 1024,
  maxFiles = 20,
  disabled = false,
  readOnly = false,
  ...props
}: UploadMediaProps) {
  // Calculate how many placeholders to show
  const files = value ?? [];
  const placeholders = Math.max(0, maxFiles - files.length);

  return (
    <div className={className} {...props}>
      <FileUpload
        multiple
        maxSize={maxSize}
        className="w-full"
        accept="image/*,video/*"
        onValueChange={onValueChange}
        value={files}
        maxFiles={maxFiles}
        disabled={disabled || readOnly}
        onFileReject={(file, message) => {
          toast.error(message);
        }}
        onFileValidate={(file) => {
          // Check file type
          const isImage = file.type.startsWith("image/");
          const isVideo = file.type.startsWith("video/");

          if (!isImage && !isVideo) {
            return "Please upload only image or video files.";
          }

          // Check for WebP format
          if (file.type.includes("webp")) {
            return "Not allow webp";
          }

          // Check file size
          if (file.size > maxSize) {
            const maxSizeMB = Math.round(maxSize / (1024 * 1024));
            return `File size must be less than ${maxSizeMB}MB.`;
          }

          return null; // File is valid
        }}
      >
        <div className="flex items-center justify-end mb-4">
          <FileUploadTrigger asChild>
            <Button variant="secondary" size="sm" type="button">
              <Plus />
              Add Media
            </Button>
          </FileUploadTrigger>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {files.map((file, idx) => (
            <div key={idx} className="relative flex-shrink-0 w-[200px] h-[200px]">
              <MediaPreview file={file} disabled={disabled} />
            </div>
          ))}
          {/* Placeholders for empty slots */}
          {Array.from({ length: placeholders }).map((_, idx) => (
            <div key={files.length + idx} className="flex-shrink-0 w-[200px] h-[200px]">
              <ImagePlaceholder />
            </div>
          ))}
          {/* Add Media Button */}
          {/* <FileUploadTrigger
            className={cn(
              "flex flex-col items-center justify-center flex-shrink-0 w-[200px] h-[200px] border-2 border-red-300 border-dashed rounded-xl text-red-600 hover:bg-red-50 transition cursor-pointer"
            )}
          >
            <Upload className="size-8 mb-2" />
            <span className="font-medium">Add Media</span>
          </FileUploadTrigger> */}
        </div>
      </FileUpload>
    </div>
  );
}

type MediaPreviewProps = {
  file?: File;
  className?: string;
  disabled?: boolean;
} & React.HTMLAttributes<HTMLDivElement>;

function MediaPreview({ file, disabled }: MediaPreviewProps) {
  const isImage = file?.type.startsWith("image/");
  const isVideo = file?.type.startsWith("video/");
  return (
    <FileUploadItem value={file!} className="w-full h-full p-0">
      {isImage && <FileUploadItemPreview className="w-full h-full object-cover rounded-xl" />}
      {isVideo && (
        <video controls className="w-full h-full object-cover rounded-xl">
          <source src={URL.createObjectURL(file!)} type={file!.type} />
        </video>
      )}
      <FileUploadItemDelete
        asChild
        className="absolute right-2.5 top-2.5 rounded-full bg-[rgba(0,0,0,0.2)]"
        disabled={disabled}
      >
        <Button disabled={disabled} variant="ghost" size="icon" className="size-7 text-white">
          <Trash />
        </Button>
      </FileUploadItemDelete>
    </FileUploadItem>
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
        "w-full h-full flex items-center justify-center rounded-xl bg-[rgba(217,217,221,1)] mix-blend-luminosity",
        className
      )}
    >
      <img src="/logo/logo-with-sub.png" alt="Logo" className="h-11 object-contain" />
    </div>
  );
}
