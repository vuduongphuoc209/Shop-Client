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
        queryFn: OrderService.getAllOrder(),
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
            title: "Name",
            dataIndex: "name",
            sorter: (a, b) =>
                String(a.name ?? "").localeCompare(String(b.name ?? "")),
            ...getColumnSearchProps("name"),
        },
        {
            title: "Email",
            dataIndex: "email",
            sorter: (a, b) =>
                String(a.email ?? "").localeCompare(String(b.email ?? "")),
            ...getColumnSearchProps("email"),
        },
        {
            title: "Address",
            dataIndex: "address",
            sorter: (a, b) =>
                String(a.address ?? "").localeCompare(String(b.address ?? "")),
            ...getColumnSearchProps("address"),
        },
        {
            title: "Admin",
            dataIndex: "isAdmin",
            filters: [
                { text: "True", value: "TRUE" },
                { text: "False", value: "FALSE" },
            ],
            onFilter: (value, record) => record.isAdmin === value,
        },
        {
            title: "Phone",
            dataIndex: "phone",
            sorter: (a, b) =>
                String(a.phone ?? "").localeCompare(String(b.phone ?? "")),
            ...getColumnSearchProps("phone"),
        },
    ];

    const dataTable =
        orders?.data?.map((u) => ({
            ...u,
            key: u._id,
            name: u.name ?? "",
            email: u.email ?? "",
            address: u.address ?? "",
            phone: u.phone ?? "",
            isAdmin: u.isAdmin ? "TRUE" : "FALSE",
        })) || [];

    return (
        <div>
            <h1 className={cx("wrapper-header")}>Quản lý người dùng</h1>

            <TableComponent
                pagination={{ pageSize: 10 }}
                isLoading={isLoadingOrders}
                columns={columns}
                data={dataTable}
                onRow={(record) => ({
                    onClick: () => setRowSelected(record._id),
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
