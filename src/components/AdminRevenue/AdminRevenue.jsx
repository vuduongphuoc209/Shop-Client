import React, { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, Spin } from "antd";
import classNames from "classnames/bind";
import styles from "./AdminRevenue.module.scss";
import * as OrderService from "../../services/OrderService";
import { convertPrice, converDataChart } from "../../utils";
import RevenueFilterBar from "./RevenueFilterBar";
import RevenueLineChart from "./RevenueLineChart";
import RevenuePieChart from "./RevenuePieChart";
import RevenueTopProducts from "./RevenueTopProducts";

const cx = classNames.bind(styles);

const AdminRevenue = () => {
    const [period, setPeriod] = useState(7);
    const [rangeValue, setRangeValue] = useState(null);

    const {
        data: orders,
        isLoading,
    } = useQuery({
        queryKey: ["admin-orders"],
        queryFn: OrderService.getAllOrder,
    });

    const orderList = useMemo(() => orders?.data || [], [orders?.data]);

    const filteredOrders = useMemo(() => {
        if (rangeValue && rangeValue.length === 2) {
            const [start, end] = rangeValue;
            return orderList.filter((order) => {
                const created = new Date(order?.createdAt);
                if (Number.isNaN(created.getTime())) return false;
                return (
                    created >= start.startOf("day").toDate() &&
                    created <= end.endOf("day").toDate()
                );
            });
        }

        if (!period || period === 0) return orderList;

        const threshold = new Date();
        threshold.setDate(threshold.getDate() - period + 1);

        return orderList.filter((order) => {
            const created = new Date(order?.createdAt);
            if (Number.isNaN(created.getTime())) return false;
            return created >= threshold;
        });
    }, [orderList, period, rangeValue]);

    const summary = useMemo(() => {
        const totalRevenue = filteredOrders.reduce(
            (sum, item) => sum + Number(item?.totalPrice || 0),
            0,
        );
        const paidOrders = filteredOrders.filter((item) => item?.isPaid).length;
        const deliveredOrders = filteredOrders.filter((item) => item?.isDelivered).length;
        const averageOrder = filteredOrders.length
            ? totalRevenue / filteredOrders.length
            : 0;

        return {
            totalOrders: filteredOrders.length,
            totalRevenue,
            paidOrders,
            deliveredOrders,
            averageOrder,
        };
    }, [filteredOrders]);

    const revenueSeries = useMemo(() => {
        const grouped = new Map();

        filteredOrders.forEach((order) => {
            const created = new Date(order?.createdAt);
            if (Number.isNaN(created.getTime())) return;
            const label = created.toLocaleDateString("vi-VN", {
                day: "2-digit",
                month: "2-digit",
            });
            grouped.set(label, (grouped.get(label) || 0) + Number(order?.totalPrice || 0));
        });

        return Array.from(grouped.entries())
            .map(([date, revenue]) => ({ date, revenue }))
            .sort((a, b) => {
                const [d1, m1] = a.date.split("/").map(Number);
                const [d2, m2] = b.date.split("/").map(Number);
                return new Date(2024, m1 - 1, d1) - new Date(2024, m2 - 1, d2);
            });
    }, [filteredOrders]);

    const paymentData = useMemo(() => {
        return converDataChart(filteredOrders, "paymentMethod");
    }, [filteredOrders]);

    const topProducts = useMemo(() => {
        const counter = new Map();

        filteredOrders.forEach((order) => {
            (order?.orderItems || []).forEach((product) => {
                const key = `${product?.name || "Unknown"}-${product?.color || ""}-${product?.memory || ""}`;
                if (!counter.has(key)) {
                    counter.set(key, {
                        name: product?.name || "Unknown",
                        quantity: 0,
                        revenue: 0,
                    });
                }
                const entry = counter.get(key);
                entry.quantity += Number(product?.amount || 0);
                entry.revenue += Number(product?.price || 0) * Number(product?.amount || 0);
            });
        });

        return Array.from(counter.values())
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 4)
            .map((item) => ({ ...item, revenue: convertPrice(item.revenue) }));
    }, [filteredOrders]);

    const renderStatCard = useCallback((label, value) => {
        return (
            <Card className={cx("stat-card")} bordered={false}>
                <span className={cx("stat-label")}>{label}</span>
                <strong className={cx("stat-number")}>{value}</strong>
            </Card>
        );
    }, []);

    return (
        <div className={cx("revenue-dashboard")}>
            <div className={cx("dashboard-header")}>
                <div>
                    <h2>Quản lý doanh thu</h2>
                    <p>Theo dõi hiệu suất bán hàng, đơn hàng và nguồn doanh thu theo thời gian.</p>
                </div>

                <RevenueFilterBar
                    period={period}
                    rangeValue={rangeValue}
                    onPeriodChange={(nextPeriod) => {
                        setPeriod(nextPeriod);
                        setRangeValue(null);
                    }}
                    onRangeChange={(dates) => {
                        setRangeValue(dates);
                        if (dates && dates.length === 2) setPeriod(0);
                    }}
                />
            </div>

            {isLoading ? (
                <div className={cx("loading-state")}>
                    <Spin size="large" />
                </div>
            ) : (
                <>
                    <div className={cx("stats-grid")}>
                        {renderStatCard("Tổng doanh thu", convertPrice(summary.totalRevenue))}
                        {renderStatCard("Tổng đơn hàng", summary.totalOrders)}
                        {renderStatCard("Đơn đã thanh toán", summary.paidOrders)}
                        {renderStatCard("Giá trị trung bình", convertPrice(summary.averageOrder))}
                    </div>

                    <div className={cx("panel-grid")}>
                        <section className={cx("panel", "panel-large")}>
                            <div className={cx("panel-title")}>Doanh thu theo ngày</div>
                            <RevenueLineChart data={revenueSeries} />
                        </section>

                        <section className={cx("panel", "panel-small")}>
                            <div className={cx("panel-title")}>Phân bổ thanh toán</div>
                            <RevenuePieChart data={paymentData} />
                            <div className={cx("legend-list")}>
                                {paymentData.map((item) => (
                                    <div key={item.name} className={cx("legend-item")}>
                                        <span
                                            className={cx("legend-color")}
                                            style={{ background: item.color || "#ccc" }}
                                        />
                                        <span>{item.name || "Không xác định"}</span>
                                        <strong>{item.value}</strong>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className={cx("panel", "panel-small")}>
                            <div className={cx("panel-title")}>Sản phẩm bán chạy</div>
                            <RevenueTopProducts products={topProducts} />
                        </section>
                    </div>
                </>
            )}
        </div>
    );
};

export default AdminRevenue;
