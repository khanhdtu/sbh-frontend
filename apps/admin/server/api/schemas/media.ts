import { mediaSchema } from "@workspace/schemas/media";
import { z } from "zod";
import { zfd } from "zod-form-data";

export const uploadMediaSchema = zfd.formData({
  files: zfd.file().array(),
  fileInfo: z.object({
    name: z.string(),
    folder: z.string(),
  }),
});

export type UploadMedia = z.infer<typeof uploadMediaSchema>;

export const uploadMediaMultipleSchema = zfd.formData({
  files: zfd.file().array(),
});

export type UploadMediaMultiple = z.infer<typeof uploadMediaMultipleSchema>;

export const mediaResponseSchema = z.array(mediaSchema);

export type MediaResponse = z.infer<typeof mediaResponseSchema>;
