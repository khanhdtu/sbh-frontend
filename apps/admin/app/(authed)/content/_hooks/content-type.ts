import { contentTypeSchema } from "@workspace/schemas/content";
import { useQueryState } from "nuqs";
import { parseAsStringEnum } from "nuqs";

export const useContentType = () => {
  const [type, setType] = useQueryState(
    "type",
    parseAsStringEnum(contentTypeSchema.options).withDefault("blog")
  );

  return [type, setType] as const;
};
