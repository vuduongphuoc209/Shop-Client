import axios from "axios";

export const loginUser = async (data) => {
    const res = await axios.post(
        `${import.meta.env.VITE_API_URL_BACKEND}/user/sign-in`,
        data
    );
    return res.data;
};

export const signupUser = async (data) => {
    try {
        const res = await axios.post(
            `${import.meta.env.VITE_API_URL_BACKEND}/user/sign-up`,
            data
        );
        return res.data;
    } catch (error) {
        if (error.response && error.response.data) {
            return error.response.data;
        }
    }

    return {
        status: "ERROR",
        message: "Loi roi dcmm may",
    };
};
