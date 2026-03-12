import axios from "axios";

const API = import.meta.env.VITE_API_URL_BACKEND;

// Helper function to normalize base URL - remove trailing /api if exists
const getBaseURL = () => {
    const host = typeof window !== "undefined" ? window.location.hostname : "";
    if (host === "localhost" || host === "127.0.0.1") {
        return "http://localhost:8001";
    }

    const base = API || "";
    // Remove trailing /api if it exists
    return base.endsWith("/api") ? base.slice(0, -4) : base;
};

const BASE_URL = getBaseURL();

export const axiosJWT = axios.create({
    baseURL: BASE_URL,
});

// Đăng nhập: PHẢI có withCredentials để nhận cookie từ server
export const loginUser = async (data) => {
    const res = await axios.post(`${BASE_URL}/api/user/sign-in`, data, {
        withCredentials: true,
    });
    return res.data;
};

export const googleSignIn = async (credential) => {
    const res = await axios.post(
        `${BASE_URL}/api/user/google-sign-in`,
        { credential },
        { withCredentials: true },
    );
    return res.data;
};
// Đăng ký (không bắt buộc cookie)
export const signupUser = async (data) => {
    const res = await axios.post(`${BASE_URL}/api/user/sign-up`, data);
    return res.data;
};
// Gọi API cần access token
export const getDetailsUser = async (id, access_token) => {
    const res = await axiosJWT.get(`/api/user/get-details/${id}`, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};
//  Get all users
export const getAllUser = async (access_token) => {
    const res = await axiosJWT.get(`/api/user/getAll/`, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};
// REFRESH TOKEN: withCredentials đặt ở config (không phải body)
export const refreshToken = async () => {
    const res = await axios.post(
        `${BASE_URL}/api/user/refresh-token`,
        {},
        { withCredentials: true },
    );
    return res.data;
};
// Logout
export const logoutUser = async () => {
    const res = await axios.post(
        `${BASE_URL}/api/user/log-out`,
        {},
        { withCredentials: true },
    );
    return res.data;
};
// UPdate
export const updateUser = async (id, data, access_token) => {
    const res = await axiosJWT.put(
        `/api/user/update-user/${id}`,
        data,
        {
            headers: { Authorization: `Bearer ${access_token}` },
            withCredentials: true,
        },
    );
    return res.data;
};
// Deleted
export const deleteUser = async (id, data, access_token) => {
    const res = await axiosJWT.delete(
        `/api/user/delete-user/${id}`,
        {
            headers: { Authorization: `Bearer ${access_token}` },
            withCredentials: true,
            data,
        },
    );
    return res.data;
};
// Delete many
export const deleteManyUser = async (ids, access_token) => {
    const res = await axiosJWT.post(
        `/api/user/delete-many`,
        ids,
        {
            headers: { Authorization: `Bearer ${access_token}` },
            withCredentials: true,
        },
    );
    return res.data;
};
// --- Interceptors --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Gắn access token hiện tại cho mọi request
axiosJWT.interceptors.request.use((config) => {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Tự refresh khi 401/403, tránh lặp vô hạn
let isRefreshing = false;
let pending = []; // hàng đợi request chờ token mới

const resolveQueue = (error, token = null) => {
    pending.forEach(({ resolve, reject }) => {
        if (token) resolve(token);
        else reject(error);
    });
    pending = [];
};

axiosJWT.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        const status = error?.response?.status;

        if (
            (status === 401 || status === 403) &&
            !original._retry &&
            !original.url?.endsWith("/api/user/refresh-token")
        ) {
            original._retry = true;

            // Nếu đang refresh, chờ token mới rồi retry
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    pending.push({
                        resolve: (token) => {
                            original.headers.Authorization = `Bearer ${token}`;
                            resolve(axiosJWT(original));
                        },
                        reject,
                    });
                });
            }

            isRefreshing = true;
            try {
                const data = await refreshToken();
                const newToken = data?.access_token;
                if (!newToken) throw new Error("No new access token");

                localStorage.setItem("access_token", newToken);
                resolveQueue(null, newToken);

                original.headers.Authorization = `Bearer ${newToken}`;
                return axiosJWT(original); // retry request cũ
            } catch (e) {
                resolveQueue(e, null);
                // Không redirect về login theo yêu cầu
                return Promise.reject(e);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    },
);
