import api from "./axios";

export const createBooking = (data) => api.post("/bookings", data);
export const getMyBookings = () => api.get("/bookings/my-bookings");
export const getAllBookings = () => api.get("/bookings");
export const updateBookingStatus = (id, status) => api.put(`/bookings/${id}/status`, { status });
export const cancelBooking = (id) => api.put(`/bookings/${id}/cancel`);
export const getAvailability = (packageId, date) =>
  api.get("/bookings/availability", { params: { package: packageId, date } });
