import { createTRPCRouter, protectedProcedure, publicProcedure } from "@client/server/api/trpc";
import { ky } from "@client/services/ky";
import { TRPCError } from "@trpc/server";
import { BaseResponse, User } from "@workspace/schemas/user";
import qs from "qs";

import { clientUpdateSchema, createClientSchema } from "../schemas/user";

export const userRouter = createTRPCRouter({
  me: protectedProcedure.query(async () => {
    return ky.get<User>(`users/me`);
  }),

  create: protectedProcedure.input(createClientSchema).mutation(async ({ input }) => {
    // check if email is already in use
    const filters = {
      email: {
        $eq: input.email,
      },
    };
    const emailInUse = await ky.get<User[]>("users", {
      searchParams: qs.stringify({ filters }),
    });
    if (emailInUse.length > 0) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "EmailAlreadyInUse" });
    }

    const password = Math.random().toString(36).slice(-8);
    const result = await ky.post<BaseResponse<User>>("users", {
      ...input,
      username: input.email,
      password,
    });
    return result;
  }),

  createClient: publicProcedure.input(createClientSchema).mutation(async ({ input }) => {
    // check if email is already in use
    const filters = {
      email: {
        $eq: input.email,
      },
    };
    const emailInUse = await ky.get<User[]>("users", {
      searchParams: qs.stringify({ filters }),
    });
    if (emailInUse.length > 0) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "EmailAlreadyInUse" });
    }

    const password = Math.random().toString(36).slice(-8);
    const result = await ky.post<BaseResponse<User>>("users", {
      ...input,
      username: input.email,
      password,
    });
    return result;
  }),

  update: protectedProcedure.input(clientUpdateSchema).mutation(async ({ input }) => {
    const formData = new FormData();

    // Append fields only if they're provided
    if (input.name) formData.append("name", input.name);
    if (input.phone) formData.append("phone", input.phone);
    if (input.gender) formData.append("gender", input.gender);
    if (input.dateOfBirth) formData.append("dateOfBirth", input.dateOfBirth);
    if (input.homeAddress) formData.append("homeAddress", input.homeAddress);
    if (input.companyName) formData.append("companyName", input.companyName);

    // Handle favoriteBoats array
    if (input.favoriteBoats?.length !== 0) {
      input.favoriteBoats?.forEach((ob, index) => {
        formData.append(`favoriteBoats[${index}]`, String(ob.id));
      });
    } else {
      formData.append("favoriteBoats[]]", "");
    }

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

        formData.append("avatar", file);
      } catch (error) {
        throw new Error("Failed to process the avatar image");
      }
    }

    const result = await ky.postFormData<BaseResponse<User>>("users/me", formData);
    return result.data;
  }),
});
