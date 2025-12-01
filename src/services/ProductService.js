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

export const getDetailsProduct = async (id) => {
  const res = await axios.get(`${API}/product/get-details/${id}`, {
    withCredentials: true,
  });
  return res.data;
};

export const updateProduct = async (id, data, access_token) => {
  const res = await axiosJWT.put(`${API}/product/update/${id}`, data, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  return res.data;
};

export const deleteProduct = async (id, access_token) => {
  const res = await axiosJWT.delete(`${API}/product/delete/${id}`, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  return res.data;
};

export const deleteManyProduct = async (data, access_token) => {
  const res = await axiosJWT.post(`${API}/product/delete-many`, data, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  return res.data;
};
