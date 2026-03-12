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
//  get all product with pagination and search
export const getAllProduct = async (search, limit) => {
    const page = 1;
    let url = `${BASE_URL}/api/product/get-all?page=${page}&limit=${limit}`;
    if (search && search.trim() !== "") {
        url += `&filter=name:${search}`;
    }

    const res = await axios.get(url, { withCredentials: true });
    // console.log("getAllProduct response:", res.data); // DEBUG
    return res.data;
};
//  get product by type
export const getProductType = async (type, page, limit) => {
    let url = `${BASE_URL}/api/product/get-all?type=${type}&page=${page}&limit=${limit}`;
    if (type && type.trim() !== "") {
        url += `&filter=name:${type}`;
    }
    const res = await axios.get(url, { withCredentials: true });
    // console.log("getAllProduct response:", res.data); // DEBUG
    return res.data;
};
//  create new product
export const createProduct = async (data, access_token) => {
    // console.log("API createProduct payload:", data);
    const token = access_token || localStorage.getItem("access_token");
    const res = await axiosJWT.post(`/api/product/create`, data, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
    });
    // console.log("API createProduct response:", res.data);
    return res.data;
};
//  get details product by id
export const getDetailsProduct = async (id) => {
    const res = await axios.get(`${BASE_URL}/api/product/get-details/${id}`, {
        withCredentials: true,
    });
    return res.data;
};
//  update product by id
export const updateProduct = async (id, data, access_token) => {
    // --- DEBUG CODE: Thêm đoạn này để kiểm tra ---
    // console.log("Check Update Product:");
    // console.log("ID:", id);
    // console.log("Token:", access_token);
    // console.log("Update data:", data);
    const res = await axiosJWT.put(`/api/product/update/${id}`, data, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};
//  delete product by id
export const deleteProduct = async (id, access_token) => {
    const res = await axiosJWT.delete(`/api/product/delete/${id}`, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};
//  delete many product by ids
export const deleteManyProduct = async (data, access_token) => {
    const res = await axiosJWT.post(`/api/product/delete-many`, data, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};
//  get all type product
export const getAllTypeProduct = async () => {
    const res = await axios.get(`${BASE_URL}/api/product/get-all-type`);
    return res.data;
};
