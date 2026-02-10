import React, { useState } from "react";
import {
    UserOutlined,
    ProductOutlined,
    UnorderedListOutlined,
} from "@ant-design/icons";
import { Menu } from "antd";
import Header from "../../components/Header";
import AdminUser from "../../components/AdminUser/AdminUser";
import AdminProduct from "../../components/AdminProduct/AdminProduct";
import OrderAdmin from "../../components/OrderAdmin/OrderAdmin";

function AdminPage() {
    const [keySelected, setKeySelected] = useState("");

    const renderPage = (key) => {
        switch (key) {
            case "user":
                return <AdminUser />;
            case "product":
                return <AdminProduct />;
            case "order":
                return <OrderAdmin />;
            default:
                return null;
        }
    };

    const onClick = ({ key }) => {
        setKeySelected(key);
    };

    const items = [
        {
            key: "user",
            label: "User",
            icon: <UserOutlined />,
        },
        {
            key: "product",
            label: "Product",
            icon: <ProductOutlined />,
        },
        {
            key: "order",
            label: "Order",
            icon: <UnorderedListOutlined />,
        },
    ];
    // console.log("keySelected", keySelected);
    return (
        <>
            <Header isHiddenCart isHiddenSearch />
            <div style={{ display: "flex", marginTop: "66px" }}>
                <Menu
                    onClick={onClick}
                    style={{
                        width: "180px",
                        boxShadow: "1px 1px 2px #ccc",
                        borderBottom: "1px solid #ccc",
                        height: "100vh",
                    }}
                    selectedKeys={[keySelected]}
                    mode="inline"
                    items={items}
                />
                <div style={{ flex: 1, padding: "15px" }}>
                    {renderPage(keySelected)}
                </div>
            </div>
        </>
    );
}

export default AdminPage;
