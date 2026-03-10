import React from "react";
import HeaderComponent from "@/components/Header";
import FooterComponent from "@/components/Footer";

const DefaultComponent = ({ children }) => {
    return (
        <>
            {/* Header luôn cố định trên cùng */}
            <HeaderComponent />

            {/* Spacer để đẩy nội dung xuống dưới, tránh bị header fixed che mất */}
            <div style={{ height: "72px" }} />

            {children}
            <FooterComponent />
        </>
    );
};

export default DefaultComponent;
