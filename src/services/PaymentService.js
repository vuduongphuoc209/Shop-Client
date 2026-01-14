import { axiosJWT } from "./UserService";

const getConfig = async () => {
    console.log(
        "VITE_PAYPAL_CLIENT_ID:",
        import.meta.env.VITE_PAYPAL_CLIENT_ID
    );
    console.log(
        "VITE_API_PAYPAL_CLIENT_ID:",
        import.meta.env.VITE_API_PAYPAL_CLIENT_ID
    );
    try {
        const res = await axiosJWT.get(`/payment/config`);
        return res.data; // { status: 'OK', data: CLIENT_ID }
    } catch (err) {
        // Nếu backend chưa chạy hoặc route lỗi, dùng fallback từ env (dev only)
        console.warn(
            "Payment config fetch failed, using client fallback",
            err?.message
        );

        return {
            status: "OK",
            data:
                import.meta.env.VITE_PAYPAL_CLIENT_ID ||
                import.meta.env.VITE_API_PAYPAL_CLIENT_ID ||
                null,
        };
    }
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
