import axios from "axios";

const API = import.meta.env.VITE_API_URL_BACKEND;

export const axiosJWT = axios.create({
  baseURL: API,
});

export const getAllProduct = async () => {
  const res = await axios.get(`${API}/product/get-all`, {
    withCredentials: true,
  });
  return res.data;
};

export const createProduct = async (data) => {
  const res = await axios.post(`${API}/product/create`, data, {
    withCredentials: true,
  });
  return res.data;
};
