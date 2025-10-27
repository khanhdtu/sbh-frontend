import { z } from "zod";

import { userSchema } from "./user";

export const changeHistorySchema = z.object({
  documentId: z.string(),
  action: z.enum([
    "CHARTER_REQUESTED",
    "CHARTER_CONFIRMED",
    "CHARTER_REJECTED",
    "CHARTER_EDIT_REQUESTED",
    "CHARTER_EDITED",
    "CHARTER_CANCELLATION_REQUESTED",
    "CHARTER_CANCELLED",
    "CHARTER_POSTPONED",
    "POST_CHARTER_CHECK_SUBMITTED",
  ]),
  createdAt: z.date(),
  changedBy: z.array(userSchema),
  remarks: z.string().optional(),
});

export type ChangeHistory = z.infer<typeof changeHistorySchema>;

export const ChangeHistoryActionMap = {
  CHARTER_REQUESTED: "Charter Requested",
  CHARTER_CONFIRMED: "Charter Confirmed",
  CHARTER_REJECTED: "Charter Rejected",
  CHARTER_EDIT_REQUESTED: "Charter Edit Requested",
  CHARTER_EDITED: "Charter Edited",
  CHARTER_CANCELLATION_REQUESTED: "Charter Cancellation Requested",
  CHARTER_CANCELLED: "Charter Cancelled",
  CHARTER_POSTPONED: "Charter Postponed",
  POST_CHARTER_CHECK_SUBMITTED: "Post-Charter Check Submitted",
} as const;
