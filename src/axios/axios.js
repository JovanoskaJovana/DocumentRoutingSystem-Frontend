import axios from "axios";
import { toast } from 'react-toastify';
const axiosInstance = axios.create({

    baseURL: "http://localhost:8080/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Data requests give up after 30 seconds so the page can show "Failed to load" instead of waiting forever.
// File downloads are excluded because large files can take longer.
export const DATA_TIMEOUT_MS = 30000;

axiosInstance.interceptors.request.use(
    (config) => {
        const jwtToken = localStorage.getItem("token");
        if (jwtToken) {
            config.headers.Authorization = `Bearer ${jwtToken}`;
        }
        if (config.method === "get" && config.responseType !== "blob" && !config.timeout) {
            config.timeout = DATA_TIMEOUT_MS;
        }
        return config;
    }
);

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        // Failed reads (server down, timed out, or erroring) are shown inside the page that asked for the data,
        // so they don't also get a pop-up. Session expiry still redirects to login.
        const isRead = error.config?.method === "get";
        if (isRead && error.response?.status !== 401) {
            return Promise.reject(error);
        }
        // An action (approve, upload, …) that never reached the server still needs feedback.
        if (!error.response) {
            if (!axios.isCancel(error)) toast.error("Couldn't reach the server, so your change wasn't saved. Try again.");
            return Promise.reject(error);
        }

        const status = error.response?.status;
        const message = error.response?.data?.message || "An unexpected error occurred";

        switch(status) {
            case 400:
                toast.error(message);
                break;
            case 401:
                localStorage.removeItem("token");
                if (window.location.pathname !== "/login"){
                    window.location.href = "/login";
                }
                break;
            case 403:
                toast.error(message);
                break;
            case 404:
                toast.error(message);
                break;
            case 409:
                toast.error(message);
                break;
            case 500:
                toast.error(message);
                break;
            default:
                toast.error(message);
        }
        
        return Promise.reject(error)
    }
);

export default axiosInstance;






