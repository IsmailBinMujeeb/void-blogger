import axios from "axios";

export interface UploadImageResponse {
  success: boolean;
  message: string;
  url: string | null;
}

export async function uploadImage(file: File, endpoint: string) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post<UploadImageResponse>(endpoint, formData);

  if (!response.data.success || !response.data.url) {
    throw new Error(response.data.message || "Failed to upload image.");
  }

  return response.data.url;
}
