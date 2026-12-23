import axios from "axios";
import { clearAuthToken, getAuthToken } from "./authToken";

const RAW_BASE_URL = (import.meta.env.VITE_API_URL || "/api").trim();
const BASE_URL = RAW_BASE_URL === "/api"
  ? "/api"
  : RAW_BASE_URL.replace(/\/+$/, "");

// សម្រាប់ Private Route ដែលត្រូវការ Token (Logout, Me, Products, ...)
const privateApi = axios.create({
  baseURL: BASE_URL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  // Allow browser send HttpOnly Cookie
  withCredentials: true,
  withXSRFToken: true,
});

privateApi.interceptors.request.use((config) => {
  const token = getAuthToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.withCredentials = false;
    config.withXSRFToken = false;
  }

  return config;
});

privateApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      clearAuthToken();
    }

    return Promise.reject(error);
  },
);

export default privateApi;