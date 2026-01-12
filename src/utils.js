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
        const result = price.toLocaleString("vi-VN", {
            style: "currency",
            currency: "VND",
        });
        return result;
    } catch (error) {
        return price;
    }
};
