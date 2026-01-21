import React, { useEffect, useState } from "react";
import { Button, Space } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import classNames from "classnames/bind";
import styles from "./OrderAdmin.module.scss";

import TableComponent from "../Table";
// import Loading from "../Loading";
import InputComponent from "../Input";
import ExportExcel from "../ExportExcel/ExportExcel";
import * as OrderService from "../../services/OrderService";
import * as message from "../Message/Message";
import { orderConstant } from "../../constant";
import PieChartComponent from "./PieChart/PieChart";
import { convertPrice } from "../../utils";

const cx = classNames.bind(styles);

function OrderAdmin() {
    const [rowSelected, setRowSelected] = useState("");
    // const order = useSelector((state) => state?.order);

    // ----------------- React Query -----------------
    const {
        data: orders,
        isLoading: isLoadingOrders,
        // refetch,
    } = useQuery({
        queryKey: ["orders"],
        queryFn: OrderService.getAllOrder,
    });

    // ----------------- Fetch User Details -----------------
    const fetchUserDetails = async (id) => {
        if (!id) return;
        try {
            // const res = await OrderService.getDetailsUser(id);
            // if (res?.data) setStateUserDetails(res.data);
        } catch {
            message.error("Không thể lấy chi tiết user");
        }
    };

    useEffect(() => {
        if (rowSelected) fetchUserDetails(rowSelected);
    }, [rowSelected]);

    // ----------------- Search & Filter -----------------

    const getColumnSearchProps = React.useCallback(
        (dataIndex) => ({
            filterDropdown: ({
                setSelectedKeys,
                selectedKeys,
                confirm,
                clearFilters,
            }) => (
                <div style={{ padding: 8 }}>
                    <InputComponent
                        // ref={searchInput}
                        placeholder={`Search ${dataIndex}`}
                        value={selectedKeys[0]}
                        onChange={(e) =>
                            setSelectedKeys(
                                e.target.value ? [e.target.value] : [],
                            )
                        }
                        onPressEnter={() => confirm()}
                        style={{ marginBottom: 8, display: "block" }}
                    />
                    <Space>
                        <Button type="primary" onClick={() => confirm()}>
                            Search
                        </Button>
                        <Button onClick={() => clearFilters?.()}>Reset</Button>
                    </Space>
                </div>
            ),
            filterIcon: (filtered) => (
                <SearchOutlined
                    style={{ color: filtered ? "#1677ff" : undefined }}
                />
            ),
            onFilter: (value, record) =>
                (record[dataIndex] ?? "")
                    .toString()
                    .toLowerCase()
                    .includes(value.toLowerCase()),
        }),
        [],
    );

    // ----------------- Table Columns -----------------
    const columns = [
        {
            title: "userName",
            dataIndex: "userName",
            sorter: (a, b) =>
                String(a.userName ?? "").localeCompare(
                    String(b.userName ?? ""),
                ),
            ...getColumnSearchProps("userName"),
        },
        {
            title: "Phone",
            dataIndex: "phone",
            sorter: (a, b) =>
                String(a.phone ?? "").localeCompare(String(b.phone ?? "")),
            ...getColumnSearchProps("phone"),
        },
        {
            title: "Address",
            dataIndex: "address",
            sorter: (a, b) =>
                String(a.address ?? "").localeCompare(String(b.address ?? "")),
            ...getColumnSearchProps("address"),
        },

        {
            title: "Paid",
            dataIndex: "isPaid",
            sorter: (a, b) =>
                String(a.isPaid ?? "").localeCompare(String(b.isPaid ?? "")),
            ...getColumnSearchProps("isPaid"),
        },
        {
            title: "Delivered",
            dataIndex: "isDelivered",
            sorter: (a, b) =>
                String(a.isDelivered ?? "").localeCompare(
                    String(b.isDelivered ?? ""),
                ),
            ...getColumnSearchProps("isDelivered"),
        },
        {
            title: "Payment Method",
            dataIndex: "paymentMethod",
            sorter: (a, b) =>
                String(a.paymentMethod ?? "").localeCompare(
                    String(b.paymentMethod ?? ""),
                ),
            ...getColumnSearchProps("paymentMethod"),
        },
        {
            title: "Total Price",
            dataIndex: "totalPrice",
            sorter: (a, b) =>
                String(a.totalPrice ?? "").localeCompare(
                    String(b.totalPrice ?? ""),
                ),
            ...getColumnSearchProps("totalPrice"),
        },
    ];

    const dataTable =
        orders?.data?.map((order) => ({
            ...order,
            key: order._id,
            userName: order?.shippingAddress?.fullName ?? "",
            phone: order.shippingAddress?.phone ?? "",
            address: order.shippingAddress?.address ?? "",
            paymentMethod: orderConstant.payment[order?.paymentMethod] ?? "",
            totalPrice: convertPrice(order?.totalPrice),
            isPaid: order?.isPaid ? "TRUE" : " FALSE",
            isDelivered: order?.isDelivered ? "TRUE" : "FALSE",
        })) || [];

    return (
        <div>
            <h1 className={cx("wrapper-header")}>Quản lý người dùng</h1>
            <div style={{ height: "250px", width: "80%" }}>
                <PieChartComponent data={orders?.data} />
            </div>
            <TableComponent
                pagination={{ pageSize: 10 }}
                isLoading={isLoadingOrders}
                columns={columns}
                data={dataTable}
                onRow={(record) => ({
                    onClick: () => setRowSelected(record.key),
                })}
                extraButton={
                    <ExportExcel
                        data={dataTable}
                        fileName="users_export"
                        columnMapping={{
                            name: "Name",
                            email: "Email",
                            address: "Address",
                            phone: "Phone",
                            isAdmin: "Admin",
                        }}
                    />
                }
            />
        </div>
    );
}

export default OrderAdmin;
