import React, { useMemo, useState } from "react";
import { Card, Tag, Spin, Empty, Input, Pagination } from "antd";
import {
    InboxOutlined,
    WarningOutlined,
    SearchOutlined,
} from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import classNames from "classnames/bind";
import styles from "./AdminTotalProduct.module.scss";
import * as ProductService from "../../services/ProductService";

const cx = classNames.bind(styles);

const AdminTotalProduct = ({
    products: productsProp = [],
    isLoading: isLoadingProp = false,
}) => {
    const [searchText, setSearchText] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;

    const { data: inventoryResponse, isLoading: isLoadingInventory } = useQuery(
        {
            queryKey: ["products", "inventory"],
            queryFn: async () => {
                const res = await ProductService.getAllProduct();
                return res?.data || res || [];
            },
            enabled: !Array.isArray(productsProp) || productsProp.length === 0,
            staleTime: 60000,
        },
    );

    const products = useMemo(() => {
        if (Array.isArray(productsProp) && productsProp.length > 0) {
            return productsProp;
        }
        if (Array.isArray(inventoryResponse)) {
            return inventoryResponse;
        }
        if (inventoryResponse && Array.isArray(inventoryResponse.data)) {
            return inventoryResponse.data;
        }
        return [];
    }, [productsProp, inventoryResponse]);

    const isLoading = isLoadingProp || isLoadingInventory;

    const inventoryData = useMemo(() => {
        const normalizedSearch = searchText.trim().toLowerCase();

        return (products || [])
            .filter((product) => {
                if (!normalizedSearch) return true;
                const name = String(product?.name || "").toLowerCase();
                return name.includes(normalizedSearch);
            })
            .map((product) => {
                const stock = Number(product?.countInStock ?? 0);
                const status =
                    stock === 0
                        ? "Hết hàng"
                        : stock <= 10
                          ? "Sắp hết"
                          : "Còn hàng";
                const statusColor =
                    stock === 0 ? "red" : stock <= 10 ? "orange" : "green";

                return {
                    id: product?._id,
                    name: product?.name || "Sản phẩm chưa đặt tên",
                    stock,
                    status,
                    statusColor,
                    price: product?.price || 0,
                };
            })
            .sort((a, b) => b.stock - a.stock);
    }, [products, searchText]);

    const totalStock = useMemo(
        () => inventoryData.reduce((sum, item) => sum + item.stock, 0),
        [inventoryData],
    );
    const totalProducts = useMemo(() => inventoryData.length, [inventoryData]);
    const totalValue = useMemo(
        () =>
            inventoryData.reduce(
                (sum, item) =>
                    sum + Number(item.price || 0) * Number(item.stock || 0),
                0,
            ),
        [inventoryData],
    );
    const lowStockItems = useMemo(
        () =>
            inventoryData.filter((item) => item.stock > 0 && item.stock <= 10),
        [inventoryData],
    );

    const pagedInventory = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return inventoryData.slice(startIndex, startIndex + pageSize);
    }, [inventoryData, currentPage]);

    return (
        <div className={cx("inventory-dashboard")}>
            <div className={cx("inventory-header")}>
                <div>
                    <p className={cx("eyebrow")}>Kho hàng</p>
                    <h3 className={cx("title")}>Tồn kho sản phẩm</h3>
                    <p className={cx("subtitle")}>
                        Theo dõi nhanh tên sản phẩm và số lượng còn lại để quản
                        lý bán hàng hiệu quả.
                    </p>
                </div>

                <div className={cx("summary-cards")}>
                    <Card className={cx("summary-card")} bordered={false}>
                        <span className={cx("summary-label")}>
                            Tổng sản phẩm
                        </span>
                        <strong className={cx("summary-value")}>
                            {totalProducts}
                        </strong>
                    </Card>
                    <Card
                        className={cx("summary-card", "summary-card-warning")}
                        bordered={false}
                    >
                        <span className={cx("summary-label")}>
                            Sắp hết hàng
                        </span>
                        <strong className={cx("summary-value")}>
                            {lowStockItems.length}
                        </strong>
                    </Card>
                    <Card className={cx("summary-card")} bordered={false}>
                        <span className={cx("summary-label")}>
                            Tổng tồn kho
                        </span>
                        <strong className={cx("summary-value")}>
                            {totalStock}
                        </strong>
                    </Card>
                    <Card
                        className={cx("summary-card", "summary-card-accent")}
                        bordered={false}
                    >
                        <span className={cx("summary-label")}>
                            Giá trị tồn kho
                        </span>
                        <strong className={cx("summary-value")}>
                            {totalValue.toLocaleString("vi-VN")} ₫
                        </strong>
                    </Card>
                </div>
            </div>

            <div className={cx("toolbar")}>
                <Input
                    allowClear
                    size="large"
                    placeholder="Tìm tên sản phẩm..."
                    prefix={<SearchOutlined />}
                    value={searchText}
                    onChange={(e) => {
                        setSearchText(e.target.value);
                        setCurrentPage(1);
                    }}
                    className={cx("search-input")}
                />
            </div>

            {isLoading ? (
                <div className={cx("loading-state")}>
                    <Spin size="large" />
                </div>
            ) : inventoryData.length === 0 ? (
                <Empty
                    description="Chưa có dữ liệu sản phẩm"
                    className={cx("empty-state")}
                />
            ) : (
                <div className={cx("inventory-list")}>
                    {pagedInventory.map((item) => (
                        <div className={cx("inventory-item")} key={item.id}>
                            <div className={cx("item-main")}>
                                <div className={cx("item-icon")}>
                                    {item.stock === 0 ? (
                                        <WarningOutlined />
                                    ) : (
                                        <InboxOutlined />
                                    )}
                                </div>
                                <div>
                                    <div className={cx("item-name")}>
                                        {item.name}
                                    </div>
                                    <div className={cx("item-meta")}>
                                        Giá:{" "}
                                        {item.price.toLocaleString("vi-VN")} ₫
                                    </div>
                                </div>
                            </div>

                            <div className={cx("item-right")}>
                                <Tag
                                    color={item.statusColor}
                                    className={cx("status-tag")}
                                >
                                    {item.status}
                                </Tag>
                                <div className={cx("stock-pill")}>
                                    {item.stock} còn
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!isLoading && inventoryData.length > pageSize && (
                <div className={cx("pagination-wrap")}>
                    <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={inventoryData.length}
                        onChange={(page) => setCurrentPage(page)}
                        showSizeChanger={false}
                    />
                </div>
            )}
        </div>
    );
};

export default AdminTotalProduct;
