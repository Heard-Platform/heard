import { api } from "./api";

export const uploadCoverImage = async (
  imageFile: File,
): Promise<string> => {
  const response = await api.uploadDebateImage(imageFile);
  if (!response.success || !response.data)
    throw new Error(response.error || "Failed to upload image");
  return response.data.imageUrl;
};
