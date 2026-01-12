import { axiosJWT } from "./UserService";
const API = import.meta.env.VITE_API_URL_BACKEND;

const getConfig = async () => {
    const res = await axiosJWT.get(`/payment/config`);
    return res.data; // { status: 'OK', data: CLIENT_ID }
};

const createPayPalOrder = async (data, access_token) => {
    const res = await axiosJWT.post(`/payment/create-paypal`, data, {
        headers: { Authorization: `Bearer ${access_token}` },
    });
    return res.data;
};

export default {
    getConfig,
    createPayPalOrder,
};
