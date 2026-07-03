import React, { useState } from "react";
import {
    UserOutlined,
    ProductOutlined,
    UnorderedListOutlined,
    StarOutlined,
    LineChartOutlined,
    AppstoreAddOutlined,
    CarOutlined,
} from "@ant-design/icons";
import { Menu } from "antd";
import Header from "../../components/Header";
import AdminUser from "../../components/AdminUser/AdminUser";
import AdminProduct from "../../components/AdminProduct/AdminProduct";
import OrderAdmin from "../../components/OrderAdmin/OrderAdmin";
import AdminReview from "../../components/AdminReview/AdminReview";
import AdminRevenue from "../../components/AdminRevenue/AdminRevenue";
import AdminTotalProduct from "../../components/AdminTotalProduct/AdminTotalProduct";
import AdminOrderDelivery from "../../components/AdminOrderAll/AdminOrderDelivery";

function AdminPage() {
    const [keySelected, setKeySelected] = useState("total-product");

    const renderPage = (key) => {
        switch (key) {
            case "user":
                return <AdminUser />;
            case "product":
                return <AdminProduct />;
            case "total-product":
                return <AdminTotalProduct />;
            case "order":
                return <OrderAdmin />;
            case "review":
                return <AdminReview />;
            case "revenue":
                return <AdminRevenue />;
            case "delivery-order":
                return <AdminOrderDelivery />;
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
            key: "total-product",
            label: "Total Product",
            icon: <AppstoreAddOutlined />,
        },
        {
            key: "order",
            label: "Order",
            icon: <UnorderedListOutlined />,
        },
        {
            key: "review",
            label: "Review",
            icon: <StarOutlined />,
        },
        {
            key: "revenue",
            label: "Revenue",
            icon: <LineChartOutlined />,
        },
        {
            key: "delivery-order",
            label: "Delivery Order",
            icon: <CarOutlined />,
        },
    ];
    // console.log("keySelected", keySelected);
    return (
        <>
            <Header isHiddenCart isHiddenSearch />
            <div style={{ display: "flex" }}>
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
