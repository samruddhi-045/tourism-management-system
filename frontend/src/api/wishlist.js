import api from "./axios";

export const getMyWishlist = () => api.get("/wishlist");
export const addToWishlist = (packageId) => api.post("/wishlist", { packageId });
export const removeFromWishlist = (id) => api.delete(`/wishlist/${id}`);
