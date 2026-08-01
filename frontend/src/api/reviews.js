import api from "./axios";

export const getAllReviews = () => api.get("/reviews");
export const getPackageReviews = (packageId) => api.get(`/reviews/package/${packageId}`);
export const createReview = (data) => api.post("/reviews", data);
export const deleteReview = (id) => api.delete(`/reviews/${id}`);
