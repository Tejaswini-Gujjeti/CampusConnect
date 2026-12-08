
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
 timeout: 90000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");

    const publicEndpoints = [
      "accounts/login/",
      "accounts/register/",
    ];

    if (token && !publicEndpoints.includes(config.url)) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const publicEndpoints = [
      "accounts/login/",
      "accounts/register/",
    ];

    if (
      error.response?.status === 401 &&
      !publicEndpoints.includes(error.config?.url)
    ) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");

      window.location.replace("/login");
    }

    return Promise.reject(error);
  }
);

export default api;
