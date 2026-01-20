import { axiosJWT } from "./UserService";
const API = import.meta.env.VITE_API_URL_BACKEND;

// export const createProduct = async (data) => {
//    console.log("API createProduct payload:", data);
//    const res = await axios.post(`${API}/product/create`, data, {
//       withCredentials: true,
//    });
//    console.log("API createProduct response:", res.data);
//    return res.data;
// };

export const createOrder = async (data, access_token) => {
    // --- DEBUG CODE: Thêm đoạn này để kiểm tra ---
    // console.log("Check Update Product:");
    // console.log("ID:", id);
    //  console.log("Token:", access_token);
    //  console.log("data:", data);
    const res = await axiosJWT.post(`${API}/order/create`, data, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};

export const getOrderByUserId = async (id, access_token) => {
    const res = await axiosJWT.get(`${API}/order/get-order-details/${id}`, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};

export const getOrderById = async (orderId, access_token) => {
    const res = await axiosJWT.get(`${API}/order/get-order-by-id/${orderId}`, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};

export const cancelOrder = async (orderId, access_token) => {
    const res = await axiosJWT.delete(`${API}/order/cancel-order/${orderId}`, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};

export const getAllOrder = async (orderId, access_token) => {
    const res = await axiosJWT.get(`${API}/order/get-all-order/${orderId}`, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};
