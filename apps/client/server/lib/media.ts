import { ky } from "@client/services/ky";
import { objectToFormData } from "@client/utils/form-data";

import { MediaResponse, UploadMedia, UploadMediaMultiple } from "../api/schemas/media";

export const uploadMedia = (input: UploadMedia) => {
  const formData = objectToFormData(input);

  return ky.postFormData<MediaResponse>("upload", formData);
};

export const uploadMediaMultiple = async (input: UploadMediaMultiple[]) => {
  const formData = new FormData();

  // Add all files from all inputs
  input.forEach((item) => {
    item.files.forEach((file) => {
      formData.append("files", file);
    });
  });

  const response = await ky.postFormData<MediaResponse[]>("upload", formData);
  return response;
};
