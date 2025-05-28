import React from "react";
import HeaderComponent from "@/components/Header";

const DefaultComponent = ({ children }) => {
    return (
        <div>
            <HeaderComponent />
            {children}
        </div>
    );
};

export default DefaultComponent;
