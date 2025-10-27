import { commonCodeSchema } from "@workspace/schemas/common-code";

export const getByTypeSchema = commonCodeSchema.pick({
  type: true,
});
