import { ky } from "@admin/services/ky";
import { BaseResponse } from "@workspace/schemas/api-response";
import { BaseMenuItem } from "@workspace/schemas/menu-item";

import {
  createMenuItemImageSchema,
  createMenuItemSchema,
  createMenuItemWithoutPriceSchema,
  deleteMenuItemSchema,
  getMenuItemByIdSchema,
  updateMenuItemImageSchema,
  updateMenuItemSchema,
  updateMenuItemWithoutPriceSchema,
} from "../schemas/menu-item";
import { createTRPCRouter } from "../trpc";
import { protectedProcedure } from "../trpc";

export const menuItemRouter = createTRPCRouter({
  getById: protectedProcedure
    .input(getMenuItemByIdSchema)
    .query(async ({ input }) =>
      ky.get<BaseResponse<BaseMenuItem>>(`menu-items/${input.documentId}`)
    ),

  create: protectedProcedure.input(createMenuItemSchema).mutation(async ({ input }) => {
    const body = { data: input };
    const result = await ky.post<BaseResponse<BaseMenuItem>>("menu-items", body);
    return result.data;
  }),

  update: protectedProcedure.input(updateMenuItemSchema).mutation(async ({ input }) => {
    const { documentId, ...rest } = input;
    const body = { data: rest };
    const result = await ky.put<BaseResponse<BaseMenuItem>>(`/menu-items/${documentId}`, body);
    return result.data;
  }),
  delete: protectedProcedure
    .input(deleteMenuItemSchema)
    .mutation(async ({ input }) =>
      ky.delete<BaseResponse<BaseMenuItem>>(`/menu-items/${input.documentId}`)
    ),

  //without price
  create_no_price: protectedProcedure
    .input(createMenuItemWithoutPriceSchema)
    .mutation(async ({ input }) => {
      const body = { data: input };
      const result = await ky.post<BaseResponse<BaseMenuItem>>("menu-items", body);
      return result.data;
    }),
  update_no_price: protectedProcedure
    .input(updateMenuItemWithoutPriceSchema)
    .mutation(async ({ input }) => {
      const { documentId, ...rest } = input;
      const body = { data: rest };
      const result = await ky.put<BaseResponse<BaseMenuItem>>(`/menu-items/${documentId}`, body);
      return result.data;
    }),

  // create_image: protectedProcedure
  // .input(createMenuItemImageSchema)
  // .mutation(async ({ input }) => {
  //   const formData = new FormData();
  //   const blobFile = input.image;
  //   console.log('blobUrl', blobFile);

  //   // Kiểm tra và xử lý image nếu nó là blob URL
  //   if (input.image && input.image.url) {
  //     try {
  //       const blobFile = input.image;
  //       console.log('blobUrl', blobFile);
  //       // Tạo File từ blob URL mà không dùng fetch
  //       // const blob = await fetch(blobFile).then(res => res.blob());
  //       // const file = new File([blob], "image_from_blob", { type: blob.type || "image/*" });

  //       // Append file vào FormData
  //       formData.append("files", blobFile); // Strapi yêu cầu trường này là "files"
  //     } catch (error) {
  //       throw new Error(`Failed to process the image from blob URL: ${error.message}`);
  //     }
  //   }

  //   // Gửi FormData lên Strapi với việc populate image
  //   try {
  //     const result = await ky.postFormData<BaseResponse<BaseMenuItem>>(
  //       "menu-items?populate=*", // Thêm populate để trả về dữ liệu media
  //       formData
  //     );
  //     return result.data;
  //   } catch (error) {
  //     throw new Error(`Failed to create menu item: ${error.message}`);
  //   }
  // }),

  // TODO: Leo is doing this...
  // create_image: protectedProcedure
  // .input(createMenuItemImageSchema)
  // .mutation(async ({ input }) => {
  //   const formData = new FormData();

  //   // Add all fields to FormData
  //   formData.append("data", JSON.stringify({
  //     itemName: input.itemName,
  //     description: input.description,
  //     pricePerPersonPerHour: input.pricePerPersonPerHour,
  //   }));

  //   // Add the file
  //   formData.append("files.image", input?.image);

  //   try {
  //     const result = await ky.postFormData<BaseResponse<BaseMenuItem>>(
  //       "menu-items?populate=*",
  //       formData
  //     );
  //     return result.data;
  //   } catch (error) {
  //     const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  //     throw new Error(`Failed to create menu item: ${errorMessage}`);
  //   }
  // }),

  // upload_file: protectedProcedure
  // .input(z.any())
  // .mutation(async ({ input }) => {
  //   const formData = new FormData();
  //   formData.append("files", input.file);

  //   const result = await ky.postFormData<BaseResponse<any[]>>("upload", formData);
  //   return result.data[0]; // Return the first uploaded file
  // }),

  create_image: protectedProcedure
    .input(createMenuItemImageSchema) // Remove File validation since tRPC can't handle File instances
    .mutation(async ({ input }) => {
      const formData = new FormData();

      try {
        // Add the file
        // Convert base64 to binary
        const base64Response = input.image.data;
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
        const file = new File([blob], input.image, { type: input.image.mimetype });

        // Append to FormData for Strapi
        formData.append("files", file);

        const imgResult = await ky.postFormData<BaseResponse<any>>("upload", formData);

        // formData.append("image", imgResult.id);
        formData.delete("files");

        // formData.append(
        //   "data",
        //   JSON.stringify({
        //     itemName: input.itemName,
        //     description: input.description,
        //     pricePerPersonPerHour: input.pricePerPersonPerHour,
        //     image: imgResult.id,
        //   })
        // );
        const newMenuItem = {
          data: {
            itemName: input.itemName,
            description: input.description,
            pricePerPersonPerHour: input.pricePerPersonPerHour,
            image: Array.isArray(imgResult) ? imgResult[0].id : 0,
          },
        };

        const result = await ky.post<BaseResponse<BaseMenuItem>>(
          "menu-items?populate=*",
          newMenuItem
        );
        return result.data;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        throw new Error(`Failed to create menu item: ${errorMessage}`);
      }
    }),
  update_image: protectedProcedure.input(updateMenuItemImageSchema).mutation(async ({ input }) => {
    const { documentId, image, ...rest } = input;
    const body: any = { data: { ...rest } };

    try {
      if (image?.data) {
        // Xử lý ảnh giống create_image
        const formData = new FormData();

        const base64Response = image.data;
        const base64Data = base64Response.split(",")[1];
        const mimeType = base64Response.split(",")[0].split(":")[1].split(";")[0];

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
        const file = new File([blob], image, { type: image.mimetype });

        formData.append("files", file);

        const imgResult = await ky.postFormData<BaseResponse<any>>("upload", formData);

        body.data.image = Array.isArray(imgResult) ? imgResult[0].id : 0;
      }

      console.log("body", body);

      const result = await ky.put<BaseResponse<BaseMenuItem>>(
        `/menu-items/${documentId}?populate=*`,
        body
      );

      return result.data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      throw new Error(`Failed to update menu item: ${errorMessage}`);
    }
  }),
});
