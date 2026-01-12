import { axiosJWT } from "./UserService";
const API = import.meta.env.VITE_API_URL_BACKEND;

export const getConfig = async () => {
  const res = await axiosJWT.post(`${API}/payment/config`);
  return res.data;
};
