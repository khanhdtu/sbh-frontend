import { parseAsString } from "nuqs/server";

export const tabParamsParser = {
  tab: parseAsString.withDefault(""),
};
