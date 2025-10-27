import { createTRPCRouter, protectedProcedure } from "@admin/server/api/trpc";
import { ky } from "@admin/services/ky";
import { BaseResponse, User } from "@workspace/schemas/user";
import qs from "qs";

import { userUpdateSchema } from "../schemas/user";

export const userRouter = createTRPCRouter({
  me: protectedProcedure.query(async () => {
    const queryObj: Record<string, unknown> = {
      populate: ["role", "avatar"],
    };
    const query = qs.stringify(queryObj, { addQueryPrefix: true });
    return ky.get<User>(`users/me${query}`);
  }),
  update: protectedProcedure.input(userUpdateSchema).mutation(async ({ input }) => {
    const formData = new FormData();
    formData.append("name", input.name);
    formData.append("phone", input.phone);

    // Handle avatar file if it's in base64 format
    if (input.avatar && "data" in input.avatar) {
      try {
        // Convert base64 to binary
        const base64Response = input.avatar.data;
        const base64Data = base64Response.split(",")[1];
        const mimeType = base64Response.split(",")[0].split(":")[1].split(";")[0];

        // Convert base64 to binary
        const byteCharacters = atob(base64Data);
        const byteArrays = [];

        for (let i = 0; i < byteCharacters.length; i += 512) {
          const slice = byteCharacters.slice(i, i + 512);
          const byteNumbers = new Array(slice.length);

          for (let j = 0; j < slice.length; j++) {
            byteNumbers[j] = slice.charCodeAt(j);
          }

          const byteArray = new Uint8Array(byteNumbers);
          byteArrays.push(byteArray);
        }

        const blob = new Blob(byteArrays, { type: mimeType });
        const file = new File([blob], input.avatar.filename, { type: input.avatar.mimetype });

        // Append to FormData for Strapi
        formData.append("avatar", file);
        // console.log("Successfully converted base64 to file");
      } catch (error) {
        // console.error("Error converting base64 to file:", error);
        throw new Error("Failed to process the avatar image");
      }
    }

    // Send the FormData to Strapi
    const result = await ky.postFormData<BaseResponse<User>>("users/me", formData);
    return result.data;
  }),
});
