import { z } from "zod";

import { auditSchema } from "../audit";
import { contentSchemaBase } from "./content";
import { faqSchema } from "./faq";

export enum PageType {
  Home = "home",
  About = "about",
  HelpSupport = "help&support",
}

export const pageTypeSchema = z.nativeEnum(PageType);

export const PageMap = {
  [PageType.Home]: "Home",
  [PageType.About]: "About",
  [PageType.HelpSupport]: "Help & Support",
};

export const PageOptions = Object.entries(PageMap).map(([key, value]) => ({
  label: value,
  value: key,
}));

export const otherPostSchemaBase = auditSchema;

export type OtherPostBase = z.infer<typeof otherPostSchemaBase>;

export type OtherPost = OtherPostBase & {
  content: z.infer<typeof contentSchemaBase>;
  faqs?: z.infer<typeof faqSchema>[];
  type: z.infer<typeof pageTypeSchema>;
};

export const otherPostSchema: z.ZodType<OtherPost> = otherPostSchemaBase.extend({
  content: z.lazy(() => contentSchemaBase),
  faqs: faqSchema.array().optional(),
  type: pageTypeSchema,
});
