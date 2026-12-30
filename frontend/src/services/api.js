import axios from "axios";

// Every request to the backend goes through this one object.
// The browser adds the login cookie by itself, because /api is on the same address.
export const api = axios.create({ baseURL: "/api/v1", timeout: 20000 });

// Success: give the pages only the useful part, { data, meta }.
// Failure: give them one simple kind of error.
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const info = error.response?.data?.error;
    const simple = new Error(info?.message ?? "Cannot reach the server. Please try again.");
    simple.status = error.response?.status;
    simple.code = info?.code;
    // Turns [{ field, message }] into { field: message } so forms can use it
    simple.fields = Object.fromEntries(
      (info?.details ?? []).map(({ field, message }) => [field, message])
    );
    return Promise.reject(simple);
  }
);
