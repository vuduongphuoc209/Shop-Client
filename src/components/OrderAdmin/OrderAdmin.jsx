import React, { useEffect, useState } from "react";
import { Button, Space, Tag } from "antd";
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
import EllipsisText from "../EllipsisText/EllipsisText";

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

    const summaryStats = React.useMemo(() => {
        const list = orders?.data || [];
        const paidCount = list.filter((item) => item?.isPaid).length;
        const deliveredCount = list.filter((item) => item?.isDelivered).length;
        const pendingCount = list.filter(
            (item) => !item?.isDelivered || !item?.isPaid,
        ).length;
        const revenue = list.reduce(
            (sum, item) => sum + Number(item?.totalPrice || 0),
            0,
        );

        return {
            totalOrders: list.length,
            paidCount,
            deliveredCount,
            pendingCount,
            revenue,
        };
    }, [orders?.data]);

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
            title: "Khách hàng",
            dataIndex: "userName",
            sorter: (a, b) =>
                String(a.userName ?? "").localeCompare(
                    String(b.userName ?? ""),
                ),
            ...getColumnSearchProps("userName"),
            render: (text) => <EllipsisText text={text} width={140} />,
        },
        {
            title: "Điện thoại",
            dataIndex: "phone",
            sorter: (a, b) =>
                String(a.phone ?? "").localeCompare(String(b.phone ?? "")),
            ...getColumnSearchProps("phone"),
        },
        {
            title: "Địa chỉ",
            dataIndex: "address",
            sorter: (a, b) =>
                String(a.address ?? "").localeCompare(String(b.address ?? "")),
            ...getColumnSearchProps("address"),
            render: (text) => <EllipsisText text={text} width={220} />,
        },
        {
            title: "Thanh toán",
            dataIndex: "isPaid",
            sorter: (a, b) =>
                String(a.isPaid ?? "").localeCompare(String(b.isPaid ?? "")),
            ...getColumnSearchProps("isPaid"),
            render: (value) => {
                const isPaid = String(value).trim().toUpperCase() === "TRUE";
                return (
                    <Tag color={isPaid ? "green" : "orange"}>
                        {isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                    </Tag>
                );
            },
        },
        {
            title: "Giao hàng",
            dataIndex: "isDelivered",
            sorter: (a, b) =>
                String(a.isDelivered ?? "").localeCompare(
                    String(b.isDelivered ?? ""),
                ),
            ...getColumnSearchProps("isDelivered"),
            render: (value) => {
                const isDelivered =
                    String(value).trim().toUpperCase() === "TRUE";
                return (
                    <Tag color={isDelivered ? "blue" : "default"}>
                        {isDelivered ? "Đã giao" : "Chưa giao"}
                    </Tag>
                );
            },
        },
        {
            title: "Phương thức",
            dataIndex: "paymentMethod",
            sorter: (a, b) =>
                String(a.paymentMethod ?? "").localeCompare(
                    String(b.paymentMethod ?? ""),
                ),
            ...getColumnSearchProps("paymentMethod"),
            render: (text) => <EllipsisText text={text} width={140} />,
        },
        {
            title: "Tổng tiền",
            dataIndex: "totalPrice",
            sorter: (a, b) =>
                String(a.totalPrice ?? "").localeCompare(
                    String(b.totalPrice ?? ""),
                ),
            ...getColumnSearchProps("totalPrice"),
            render: (text) => <span className={cx("price-cell")}>{text}</span>,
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
        <div className={cx("order-admin")}>
            <div className={cx("page-header")}>
                <div>
                    <h1 className={cx("wrapper-header")}>Quản lý đơn hàng</h1>
                    <p className={cx("page-subtitle")}>
                        Theo dõi trạng thái thanh toán, giao hàng và doanh thu
                        của hệ thống.
                    </p>
                </div>
                <div className={cx("header-actions")}>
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
                </div>
            </div>

            <div className={cx("stats-grid")}>
                <div className={cx("stat-card", "accent")}>
                    <span className={cx("stat-label")}>Tổng đơn hàng</span>
                    <strong className={cx("stat-value")}>
                        {summaryStats.totalOrders}
                    </strong>
                </div>
                <div className={cx("stat-card")}>
                    <span className={cx("stat-label")}>Đã thanh toán</span>
                    <strong className={cx("stat-value")}>
                        {summaryStats.paidCount}
                    </strong>
                </div>
                <div className={cx("stat-card")}>
                    <span className={cx("stat-label")}>Đã giao</span>
                    <strong className={cx("stat-value")}>
                        {summaryStats.deliveredCount}
                    </strong>
                </div>
                <div className={cx("stat-card")}>
                    <span className={cx("stat-label")}>Chờ xử lý</span>
                    <strong className={cx("stat-value")}>
                        {summaryStats.pendingCount}
                    </strong>
                </div>
                <div className={cx("stat-card", "revenue")}>
                    <span className={cx("stat-label")}>Doanh thu</span>
                    <strong className={cx("stat-value")}>
                        {convertPrice(summaryStats.revenue)}
                    </strong>
                </div>
            </div>

            <div className={cx("content-grid")}>
                <div className={cx("panel", "panel-chart")}>
                    <div className={cx("panel-title")}>
                        Tỷ lệ trạng thái đơn hàng
                    </div>
                    <div className={cx("chart-wrap")}>
                        <PieChartComponent data={orders?.data} />
                    </div>
                </div>

                <div className={cx("panel", "panel-table")}>
                    <div className={cx("panel-title")}>Danh sách đơn hàng</div>
                    <TableComponent
                        pagination={{ pageSize: 10 }}
                        isLoading={isLoadingOrders}
                        columns={columns}
                        data={dataTable}
                        scroll={{ x: 1100 }}
                        onRow={(record) => ({
                            onClick: () => setRowSelected(record.key),
                        })}
                    />
                </div>
            </div>
        </div>
    );
}

export default OrderAdmin;
