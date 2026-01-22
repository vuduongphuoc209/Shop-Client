import axios from "axios";

const API = import.meta.env.VITE_API_URL_BACKEND;

export const axiosJWT = axios.create({
    baseURL: API,
});
//  get all product with pagination and search
export const getAllProduct = async (search, limit) => {
    const page = 1;
    let url = `${API}/api/product/get-all?page=${page}&limit=${limit}`;
    if (search && search.trim() !== "") {
        url += `&filter=name:${search}`;
    }

    const res = await axios.get(url, { withCredentials: true });
    // console.log("getAllProduct response:", res.data); // DEBUG
    return res.data;
};
//  get product by type
export const getProductType = async (type, page, limit) => {
    let url = `${API}/api/product/get-all?type=${type}&page=${page}&limit=${limit}`;
    if (type && type.trim() !== "") {
        url += `&filter=name:${type}`;
    }
    const res = await axios.get(url, { withCredentials: true });
    // console.log("getAllProduct response:", res.data); // DEBUG
    return res.data;
};
//  create new product
export const createProduct = async (data) => {
    // console.log("API createProduct payload:", data);
    const res = await axios.post(`${API}/api/product/create`, data, {
        withCredentials: true,
    });
    // console.log("API createProduct response:", res.data);
    return res.data;
};
//  get details product by id
export const getDetailsProduct = async (id) => {
    const res = await axios.get(`${API}/api/product/get-details/${id}`, {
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
    const res = await axiosJWT.put(`${API}/api/product/update/${id}`, data, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};
//  delete product by id
export const deleteProduct = async (id, access_token) => {
    const res = await axiosJWT.delete(`${API}/api/product/delete/${id}`, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};
//  delete many product by ids
export const deleteManyProduct = async (data, access_token) => {
    const res = await axiosJWT.post(`${API}/api/product/delete-many`, data, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};
//  get all type product
export const getAllTypeProduct = async () => {
    const res = await axios.get(`${API}/api/product/get-all-type`);
    return res.data;
};
