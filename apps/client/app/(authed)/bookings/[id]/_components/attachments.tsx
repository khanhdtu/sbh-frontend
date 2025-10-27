// import { api } from "@client/trpc/react";
// import { Media } from "@workspace/schemas/media";
// import { buttonVariants } from "@workspace/ui/components/button";
// import { FileUpload, FileUploadTrigger } from "@workspace/ui/components/file-upload";
// import { cn } from "@workspace/ui/lib/utils";
// import { Upload, X } from "lucide-react";
// import { toast } from "sonner";

// type Props = {
//   files?: Media[];
//   onFilesChange?: (media: Media[]) => void;
// };

// export function AttachmentItemUpload({ files = [], onFilesChange }: Props) {
//   const { mutate: uploadMedia, isPending } = api.media.upload.useMutation({
//     onSuccess: () => toast.success("Upload success"),
//     onError: () => toast.error("Failed to upload file"),
//   });

//   const handleUpload = async (uploadFiles: File[], options: any) => {
//     const formData = new FormData();
//     uploadFiles.forEach((file) => formData.append("files", file));
//     formData.append("fileInfo", JSON.stringify({ folder: "bookings" }));

//     uploadMedia(formData, {
//       onSuccess: (data) => {
//         onFilesChange?.([...files, ...data]);
//       },
//       onError: (error) => {
//         uploadFiles.forEach((file) => options?.onError?.(file, error));
//       },
//     });
//   };

//   const handleRemove = (id: number) => {
//     const updated = files.filter((f) => f.id !== id);
//     onFilesChange?.(updated);
//   };

//   const images = files.filter((f) => f.mime.startsWith("image/"));
//   const docs = files.filter((f) => !f.mime.startsWith("image/"));

//   return (
//     <div className="flex flex-col gap-4">
//       <FileUpload
//         onUpload={handleUpload}
//         accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
//         multiple
//         disabled={isPending}
//       >
//         <FileUploadTrigger className={cn(buttonVariants({ variant: "file" }), "w-100")}>
//           <Upload className="size-5" />
//           Add file
//         </FileUploadTrigger>
//       </FileUpload>

//       {/* Images */}
//       {images.length > 0 && (
//         <div className="grid grid-cols-5 gap-2 mt-2">
//           {images.map((media) => (
//             <div key={media.id} className="relative aspect-square group">
//               <img
//                 src={media.url}
//                 alt={media.name}
//                 className="w-full h-full object-cover rounded-md"
//               />
//               <button
//                 type="button"
//                 onClick={() => handleRemove(media.id)}
//                 className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition"
//               >
//                 <X className="w-4 h-4 text-red-500" />
//               </button>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Docs */}
//       {docs.length > 0 && (
//         <div className="flex flex-col gap-2 mt-2">
//           {docs.map((media) => (
//             <div key={media.id} className="flex items-center justify-between">
//               <span className="text-sm !text-[#2422FF] underline">{media.name}</span>
//               <button
//                 type="button"
//                 onClick={() => handleRemove(media.id)}
//                 className="p-1 hover:bg-red-100 rounded"
//               >
//                 <X className="w-4 h-4 text-red-500" />
//               </button>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }
