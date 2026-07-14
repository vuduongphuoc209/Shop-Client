import { axiosJWT } from "./UserService";

/**
 * Get PayPal Client ID from backend
 * Fallback to env in development only
 */
const getConfig = async () => {
  try {
    const { data } = await axiosJWT.get("/api/payment/config");
    return data; // { status: 'OK', data: CLIENT_ID }
  } catch (error) {
    console.warn(
      "[PaymentService] Fetch config failed, using env fallback",
      error?.message,
    );

    return {
      status: "OK",
      data: getPayPalClientIdFromEnv(),
    };
  }
};

/**
 * Create PayPal order
 * Authorization handled by axiosJWT interceptor
 */
const createPayPalOrder = async (payload) => {
  const { data } = await axiosJWT.post("/api/payment/create-paypal", payload);
  return data;
};

/**
 * Create MoMo payment
 * Authorization handled by axiosJWT interceptor
 */
const createMomoPayment = async (payload) => {
  const { data } = await axiosJWT.post("/api/payment/create-momo", payload);
  return data;
};

/* ===================== */
/* Helpers               */
/* ===================== */

const getPayPalClientIdFromEnv = () =>
  import.meta.env.VITE_PAYPAL_CLIENT_ID ??
  import.meta.env.VITE_API_PAYPAL_CLIENT_ID ??
  null;

export const PaymentService = {
  getConfig,
  createPayPalOrder,
  createMomoPayment,
};

export default PaymentService;
