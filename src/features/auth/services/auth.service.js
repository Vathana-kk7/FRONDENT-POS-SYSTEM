import axios from "axios";
import { publicApi, privateApi } from "../../../services/api";
import { clearAuthToken, setAuthToken } from "../../../services/api/authToken";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").trim();
const AUTH_BASE_URL = /^https?:\/\//i.test(API_BASE_URL)
    ? new URL(API_BASE_URL).origin
    : "";

const authApi = axios.create({
  baseURL: AUTH_BASE_URL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  withCredentials: true,
  withXSRFToken: true,
});

const AuthService = {
    async login(data) {
        const response = await publicApi.post("/login", data, {
            withCredentials: false,
            withXSRFToken: false,
        });
        if (typeof response.data?.token !== "string" || !response.data.token) {
            throw new Error("Login response did not include an API token.");
        }
        setAuthToken(response.data.token);
        return response.data;
    },

    async prepareGoogleAuth() {
        await authApi.get("/sanctum/csrf-cookie");
    },

    async requestPasswordReset(email) {
        const response = await publicApi.post("/forgot-password", { email });
        return response.data;
    },

    async resetPassword(data) {
        const response = await publicApi.post("/reset-password", data);
        return response.data;
    },

    // 🔑 ប្រើ Endpoint ស្រាប់របស់ Sanctum
    async getUser() {
        try {
            const response = await privateApi.get("/user");
            return response.data;
        } catch (error) {
            if (error?.response?.status === 401) {
                return null;
            }
            throw error;
        }
    },

    async updateProfile(data) {
        if (typeof File !== "undefined" && data.avatar instanceof File) {
            const formData = new FormData();
            Object.entries(data).forEach(([key, value]) => {
                if (value !== undefined && value !== null) formData.append(key, value);
            });
            formData.append("_method", "PATCH");
            const response = await privateApi.post("/user/profile", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            return response.data;
        }

        const response = await privateApi.patch("/user/profile", data);
        return response.data;
    },

    async register(data) {
        const response = await publicApi.post("/register", data);
        return response.data;
    },

    async logout() {
        try {
            const response = await privateApi.post("/logout");
            return response.data;
        } finally {
            clearAuthToken();
        }
    },
};

export default AuthService;