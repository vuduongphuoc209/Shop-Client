import React from "react";
import { useNavigate } from "react-router-dom";

const TypeProduct = ({ name }) => {
    const navigate = useNavigate();
    const handleNavigate = (type) => {
        navigate(
            `/product/${type
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/\s+/g, "-")}`,
            { state: type }
        );
    };
    return <div onClick={() => handleNavigate(name)}>{name}</div>;
};

export default TypeProduct;
