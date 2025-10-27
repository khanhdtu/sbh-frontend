import { z } from "zod";

export const wharfSchema = z.object({
  id: z.string().optional(),
  documentId: z.string().optional(),
  lat: z.string().optional(),
  lon: z.string().optional(),
  display_name: z.string().min(1, "Wharf is required"),
  wharf: z.string().optional(),
  type: z.string().optional(),
  price: z
    .number({
      required_error: "Price is required",
      invalid_type_error: "Price must be a number",
    })
    .min(1, "Price must be at least 1"),
  Time: z.number().optional(),
  displayName: z.string().optional(),
});

export type Wharf = z.infer<typeof wharfSchema>;

export const defaultWharf: Wharf = {
  id: undefined,
  documentId: undefined,
  lat: undefined,
  lon: undefined,
  display_name: "",
  wharf: undefined,
  type: undefined,
  price: 1,
  Time: undefined,
  displayName: undefined,
};
