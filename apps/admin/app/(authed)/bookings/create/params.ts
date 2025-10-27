import { parseAsInteger } from "nuqs/server";

export const createBookingParamsParser = {
  step: parseAsInteger.withDefault(1),
};
