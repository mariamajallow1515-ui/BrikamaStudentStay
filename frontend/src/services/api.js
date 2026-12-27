const BASE = "https://brikamastudentstay-api.onrender.com/api";
function headers(auth = false) {
  const h = { "Content-Type": "application/json" };
  const token = localStorage.getItem("token");
  if (auth && token) h.Authorization = `Bearer ${token}`;
  return h;
}

export async function api(path, method = "GET", body = null, auth = false) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(auth),
    body: body ? JSON.stringify(body) : null,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const loginUser = (email, password) =>
  api("/auth/login", "POST", { email, password });

export const registerUser = (name, email, password, role) =>
  api("/auth/register", "POST", { name, email, password, role });

export const getListings = () => api("/listings");
export const createListing = (data) => api("/listings", "POST", data, true);
export const deleteListing = (id) => api(`/listings/${id}`, "DELETE", null, true);
export const createBooking = (data) => api("/bookings", "POST", data, true);
export const getBookings = () => api("/bookings", "GET", null, true);
export const getReviews = (listingId) => api(`/reviews/${listingId}`);
export const createReview = (data) => api("/reviews", "POST", data, true);
export const deleteBooking = (id) => api(`/bookings/${id}`, "DELETE", null, true);
export const updateBookingStatus = (id, status) => api(`/bookings/${id}/status`, "PATCH", { status }, true);