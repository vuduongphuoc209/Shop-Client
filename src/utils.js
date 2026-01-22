// import { orderConstant } from "./constant";

export const isJsonString = (data) => {
    try {
        JSON.parse(data);
        return true;
    } catch {
        return false;
    }
};

export const getBase64 = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });

export const convertPrice = (price) => {
    // console.log("Converting price:", price);
    try {
        // Xử lý trường hợp price là undefined, null, hoặc không phải số
        if (price === undefined || price === null || isNaN(price)) {
            return "0 ₫";
        }
        const numPrice = Number(price);
        if (isNaN(numPrice)) {
            return "0 ₫";
        }
        const result = numPrice.toLocaleString("vi-VN", {
            style: "currency",
            currency: "VND",
        });
        return result;
    } catch (error) {
        console.log(error);
        return "0 ₫";
    }
};

export const converDataChart = (data = [], key) => {
    if (!Array.isArray(data)) return [];

    const map = {};

    data.forEach((item) => {
        const value = item?.[key]; // later_money | paypal
        if (!value) return;

        map[value] = (map[value] || 0) + 1;
    });

    return Object.keys(map).map((item) => ({
        name: item, // ✅ GIỮ KEY
        value: map[item],
    }));
};
