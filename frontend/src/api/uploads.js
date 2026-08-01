import api from "./axios";

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);
  const res = await api.post("/uploads/image", formData);
  return res.data.imageUrl;
};
