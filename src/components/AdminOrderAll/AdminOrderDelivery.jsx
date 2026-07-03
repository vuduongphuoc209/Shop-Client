import React, { useMemo, useState } from "react";
import classNames from "classnames/bind";
import { Pagination } from "antd";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import {
    CarOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    DollarOutlined,
    ExclamationCircleOutlined,
} from "@ant-design/icons";
import styles from "./AdminOrderDelivery.module.scss";
import * as OrderService from "../../services/OrderService";
import Loading from "../Loading";
import ButtonComponent from "../Button";
import ModalComponent from "../Modal";
import { convertPrice } from "../../utils";
import { orderConstant } from "../../constant";

const cx = classNames.bind(styles);

function AdminOrderDelivery() {
    const user = useSelector((state) => state.user);
    const [activeFilter, setActiveFilter] = useState("all");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;

    const { isLoading, data } = useQuery({
        queryKey: ["admin-delivery-orders"],
        queryFn: () => OrderService.getAllOrder(user?.access_token),
        enabled: !!user?.access_token,
    });

    const orders = useMemo(() => data?.data || [], [data?.data]);

    const summaryStats = useMemo(() => {
        const total = orders.length;
        const delivered = orders.filter((item) => item?.isDelivered).length;
        const pending = orders.filter((item) => !item?.isDelivered).length;
        const unpaid = orders.filter((item) => !item?.isPaid).length;
        const revenue = orders.reduce(
            (sum, item) => sum + Number(item?.totalPrice || 0),
            0,
        );

        return {
            total,
            delivered,
            pending,
            unpaid,
            revenue,
        };
    }, [orders]);

    const filteredOrders = useMemo(() => {
        switch (activeFilter) {
            case "delivered":
                return orders.filter((item) => item?.isDelivered);
            case "pending":
                return orders.filter((item) => !item?.isDelivered);
            case "unpaid":
                return orders.filter((item) => !item?.isPaid);
            default:
                return orders;
        }
    }, [activeFilter, orders]);

    const pagedOrders = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return filteredOrders.slice(startIndex, startIndex + pageSize);
    }, [currentPage, filteredOrders]);

    const handleFilterChange = (filterKey) => {
        setActiveFilter(filterKey);
        setCurrentPage(1);
    };

    const formatDate = (dateString) => {
        if (!dateString) return "";
        return new Date(dateString).toLocaleString("vi-VN", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const openOrderDetail = (order) => {
        setSelectedOrder(order);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedOrder(null);
    };

    return (
        <Loading isLoading={isLoading}>
            <div className={cx("admin-order-delivery")}>
                <div className={cx("page-header")}>
                    <div>
                        <h1 className={cx("page-title")}>
                            Quản lý đơn giao hàng
                        </h1>
                        <p className={cx("page-subtitle")}>
                            Theo dõi trạng thái giao hàng, thanh toán và đơn
                            hàng cần xử lý.
                        </p>
                    </div>
                    <div className={cx("header-badge")}>
                        <CarOutlined />
                        <span>Delivery Hub</span>
                    </div>
                </div>

                <div className={cx("stats-grid")}>
                    <div className={cx("stat-card", "accent")}>
                        <div className={cx("stat-icon")}>
                            <CarOutlined />
                        </div>
                        <div>
                            <div className={cx("stat-label")}>Tổng đơn</div>
                            <div className={cx("stat-value")}>
                                {summaryStats.total}
                            </div>
                        </div>
                    </div>
                    <div className={cx("stat-card")}>
                        <div className={cx("stat-icon", "success")}>
                            <CheckCircleOutlined />
                        </div>
                        <div>
                            <div className={cx("stat-label")}>Đã giao</div>
                            <div className={cx("stat-value")}>
                                {summaryStats.delivered}
                            </div>
                        </div>
                    </div>
                    <div className={cx("stat-card")}>
                        <div className={cx("stat-icon", "warning")}>
                            <ClockCircleOutlined />
                        </div>
                        <div>
                            <div className={cx("stat-label")}>Chờ giao</div>
                            <div className={cx("stat-value")}>
                                {summaryStats.pending}
                            </div>
                        </div>
                    </div>
                    <div className={cx("stat-card")}>
                        <div className={cx("stat-icon", "danger")}>
                            <ExclamationCircleOutlined />
                        </div>
                        <div>
                            <div className={cx("stat-label")}>
                                Chưa thanh toán
                            </div>
                            <div className={cx("stat-value")}>
                                {summaryStats.unpaid}
                            </div>
                        </div>
                    </div>
                    <div className={cx("stat-card")}>
                        <div className={cx("stat-icon", "income")}>
                            <DollarOutlined />
                        </div>
                        <div>
                            <div className={cx("stat-label")}>Doanh thu</div>
                            <div className={cx("stat-value")}>
                                {convertPrice(summaryStats.revenue)}
                            </div>
                        </div>
                    </div>
                </div>

                <div className={cx("filter-bar")}>
                    {[
                        { key: "all", label: "Tất cả" },
                        { key: "pending", label: "Chờ giao" },
                        { key: "delivered", label: "Đã giao" },
                        { key: "unpaid", label: "Chưa thanh toán" },
                    ].map((filter) => (
                        <button
                            key={filter.key}
                            type="button"
                            className={cx("filter-chip", {
                                active: activeFilter === filter.key,
                            })}
                            onClick={() => handleFilterChange(filter.key)}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>

                <div className={cx("order-list")}>
                    {filteredOrders.length === 0 ? (
                        <div className={cx("empty-state")}>
                            <p>
                                Không có đơn hàng phù hợp với bộ lọc hiện tại.
                            </p>
                        </div>
                    ) : (
                        pagedOrders.map((order) => (
                            <div className={cx("order-card")} key={order?._id}>
                                <div className={cx("order-card__top")}>
                                    <div>
                                        <div className={cx("order-code")}>
                                            #
                                            {String(order?._id || "")
                                                .slice(-6)
                                                .toUpperCase()}
                                        </div>
                                        <div className={cx("order-meta")}>
                                            {formatDate(order?.createdAt)} •{" "}
                                            {order?.shippingAddress?.fullName ||
                                                "Khách hàng"}
                                        </div>
                                    </div>
                                    <span
                                        className={cx(
                                            "status-badge",
                                            order?.isDelivered
                                                ? "delivered"
                                                : "pending",
                                        )}
                                    >
                                        {order?.isDelivered
                                            ? "Đã giao"
                                            : "Chờ giao"}
                                    </span>
                                </div>

                                <div className={cx("order-card__body")}>
                                    <div className={cx("status-row")}>
                                        <div>
                                            <span>Thanh toán</span>
                                            <strong>
                                                {order?.isPaid
                                                    ? "Đã thanh toán"
                                                    : "Chưa thanh toán"}
                                            </strong>
                                        </div>
                                        <div>
                                            <span>Giao hàng</span>
                                            <strong>
                                                {order?.isDelivered
                                                    ? "Đã giao"
                                                    : "Đang xử lý"}
                                            </strong>
                                        </div>
                                        <div>
                                            <span>Phương thức</span>
                                            <strong>
                                                {orderConstant.delivery[
                                                    order?.deliveryMethod
                                                ] ||
                                                    order?.deliveryMethod ||
                                                    "FAST"}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className={cx("products-preview")}>
                                        {order?.orderItems
                                            ?.slice(0, 2)
                                            .map((item, index) => (
                                                <div
                                                    className={cx(
                                                        "product-pill",
                                                    )}
                                                    key={item?.product || index}
                                                >
                                                    <img
                                                        src={item?.image}
                                                        alt={item?.name}
                                                    />
                                                    <span>{item?.name}</span>
                                                </div>
                                            ))}
                                        {order?.orderItems?.length > 2 && (
                                            <div className={cx("more-pill")}>
                                                +{order.orderItems.length - 2}{" "}
                                                sản phẩm
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className={cx("order-card__footer")}>
                                    <div>
                                        <span className={cx("footer-label")}>
                                            Tổng tiền
                                        </span>
                                        <strong className={cx("footer-value")}>
                                            {convertPrice(order?.totalPrice)}
                                        </strong>
                                    </div>
                                    <div className={cx("footer-actions")}>
                                        <ButtonComponent
                                            onClick={() =>
                                                openOrderDetail(order)
                                            }
                                            size={40}
                                            styleButton={{
                                                height: "36px",
                                                borderRadius: "999px",
                                                backgroundColor: "#fff",
                                                border: "1px solid #d9d9d9",
                                            }}
                                            textButton={"Xem chi tiết"}
                                            styleTextButton={{
                                                color: "#0b74e5",
                                                fontSize: "14px",
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {!isLoading && filteredOrders.length > pageSize && (
                    <div className={cx("pagination-wrap")}>
                        <Pagination
                            current={currentPage}
                            pageSize={pageSize}
                            total={filteredOrders.length}
                            onChange={(page) => setCurrentPage(page)}
                            showSizeChanger={false}
                        />
                    </div>
                )}
            </div>

            <ModalComponent
                title="Chi tiết đơn giao hàng"
                isOpen={isModalOpen}
                onCancel={closeModal}
                footer={null}
                width={760}
            >
                {selectedOrder && (
                    <div className={cx("detail-modal")}>
                        <div className={cx("detail-section")}>
                            <h3>Thông tin đơn hàng</h3>
                            <div className={cx("detail-grid")}>
                                <div>
                                    <span>Mã đơn</span>
                                    <strong>{selectedOrder._id}</strong>
                                </div>
                                <div>
                                    <span>Ngày đặt</span>
                                    <strong>
                                        {formatDate(selectedOrder.createdAt)}
                                    </strong>
                                </div>
                                <div>
                                    <span>Thanh toán</span>
                                    <strong>
                                        {selectedOrder.isPaid
                                            ? "Đã thanh toán"
                                            : "Chưa thanh toán"}
                                    </strong>
                                </div>
                                <div>
                                    <span>Giao hàng</span>
                                    <strong>
                                        {selectedOrder.isDelivered
                                            ? "Đã giao"
                                            : "Đang chờ giao"}
                                    </strong>
                                </div>
                            </div>
                        </div>

                        <div className={cx("detail-section")}>
                            <h3>Thông tin người nhận</h3>
                            <div className={cx("detail-grid")}>
                                <div>
                                    <span>Họ tên</span>
                                    <strong>
                                        {
                                            selectedOrder.shippingAddress
                                                ?.fullName
                                        }
                                    </strong>
                                </div>
                                <div>
                                    <span>Số điện thoại</span>
                                    <strong>
                                        {selectedOrder.shippingAddress?.phone}
                                    </strong>
                                </div>
                                <div>
                                    <span>Địa chỉ</span>
                                    <strong>
                                        {selectedOrder.shippingAddress?.address}
                                    </strong>
                                </div>
                                <div>
                                    <span>Thành phố</span>
                                    <strong>
                                        {selectedOrder.shippingAddress?.city}
                                    </strong>
                                </div>
                            </div>
                        </div>

                        <div className={cx("detail-section")}>
                            <h3>Sản phẩm</h3>
                            <div className={cx("item-list")}>
                                {selectedOrder.orderItems?.map(
                                    (item, index) => (
                                        <div
                                            className={cx("item-row")}
                                            key={item?.product || index}
                                        >
                                            <img
                                                src={item?.image}
                                                alt={item?.name}
                                            />
                                            <div className={cx("item-info")}>
                                                <strong>{item?.name}</strong>
                                                <span>
                                                    {convertPrice(item?.price)}{" "}
                                                    x {item?.amount}
                                                </span>
                                            </div>
                                            <span className={cx("item-total")}>
                                                {convertPrice(
                                                    item?.price * item?.amount,
                                                )}
                                            </span>
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>

                        <div className={cx("detail-section", "summary-box")}>
                            <div>
                                <span>Tạm tính</span>
                                <strong>
                                    {convertPrice(selectedOrder.itemsPrice)}
                                </strong>
                            </div>
                            <div>
                                <span>Phí vận chuyển</span>
                                <strong>
                                    {convertPrice(selectedOrder.shippingPrice)}
                                </strong>
                            </div>
                            <div>
                                <span>Tổng tiền</span>
                                <strong>
                                    {convertPrice(selectedOrder.totalPrice)}
                                </strong>
                            </div>
                        </div>
                    </div>
                )}
            </ModalComponent>
        </Loading>
    );
}

export default AdminOrderDelivery;
