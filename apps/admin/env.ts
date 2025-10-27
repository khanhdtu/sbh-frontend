import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    BACKEND_API_URL: z.string().url(),
  },
  client: {
    NEXT_PUBLIC_CLIENT_END_POINT: z.string().url().optional(),
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_CLIENT_END_POINT:
      process.env.NEXT_PUBLIC_CLIENT_END_POINT || "http://localhost:3000/api/trpc",
  },
});
