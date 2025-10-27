import { z } from "zod";
import { zfd } from "zod-form-data";

export const uploadSchema = zfd.formData({
  files: zfd.file(),
  fileInfo: zfd.json(
    z.object({
      name: z.string(),
      folder: z.string().optional(),
    })
  ),
});

export type Upload = z.infer<typeof uploadSchema>;

export const mediaSchema = z.object({
  id: z.number(),
  documentId: z.string(),
  name: z.string(),
  alternativeText: z.string().optional().nullable(),
  caption: z.string().optional().nullable(),
  width: z.number(),
  height: z.number(),
  hash: z.string(),
  ext: z.string(),
  mime: z.string(),
  size: z.number(),
  url: z.string(),
  provider: z.string().optional().nullable(),
  provider_metadata: z.string().optional().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Media = z.infer<typeof mediaSchema>;

export const defaultMedia: Media = {
  id: 0,
  documentId: "",
  name: "",
  alternativeText: null,
  caption: null,
  width: 0,
  height: 0,
  hash: "",
  ext: "",
  mime: "",
  size: 0,
  url: "",
  provider: null,
  provider_metadata: null,
  createdAt: "",
  updatedAt: "",
};
