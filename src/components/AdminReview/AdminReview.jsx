import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Table, Tag, Input, Space, Button, Popconfirm } from "antd";
import { DeleteOutlined, SearchOutlined } from "@ant-design/icons";
import axios from "axios";
import classNames from "classnames/bind";
import styles from "./AdminReview.module.scss";

const cx = classNames.bind(styles);

const normalizeApiBase = (value = "") => {
    if (!value) return "http://localhost:8001";
    return value.replace(/\/api\/?$/, "");
};

const API_BASE = normalizeApiBase(
    import.meta.env.VITE_API_URL_BACKEND || "http://localhost:8001",
);

const buildApiUrl = (path) => {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${API_BASE}/api${normalizedPath}`;
};

const normalizeReviews = (items = []) =>
    items.map((item) => ({
        key: item._id,
        id: item._id,
        productId: item.productId,
        productName: item.productName || item.product?.name || "Sản phẩm",
        author: item.author || "Khách hàng",
        rating: item.rating || 0,
        content: item.content || "",
        createdAt: item.createdAt,
        likes: item.likes || 0,
        dislikes: item.dislikes || 0,
    }));

function AdminReview() {
    const user = useSelector((state) => state.user);
    const [reviews, setReviews] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [loading, setLoading] = useState(false);

    const fetchReviews = async () => {
        if (!user?.access_token) return;

        setLoading(true);
        try {
            const response = await axios.get(buildApiUrl(`/review/admin/all`), {
                headers: {
                    Authorization: `Bearer ${user.access_token}`,
                },
                withCredentials: true,
            });

            if (response?.data?.status === "SUCCESS") {
                setReviews(normalizeReviews(response.data.data));
            }
        } catch (error) {
            console.error("Failed to fetch admin reviews", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, [user?.access_token]);

    const handleDelete = async (reviewId) => {
        try {
            const response = await axios.delete(
                buildApiUrl(`/review/delete/${reviewId}`),
                {
                    headers: {
                        Authorization: `Bearer ${user.access_token}`,
                    },
                    withCredentials: true,
                },
            );

            if (response?.data?.status === "SUCCESS") {
                setReviews((prev) =>
                    prev.filter((item) => item.id !== reviewId),
                );
            }
        } catch (error) {
            console.error("Failed to delete review", error);
        }
    };

    const filteredReviews = useMemo(() => {
        const keyword = searchText.trim().toLowerCase();
        if (!keyword) return reviews;

        return reviews.filter((item) => {
            return [item.productName, item.author, item.content]
                .join(" ")
                .toLowerCase()
                .includes(keyword);
        });
    }, [reviews, searchText]);

    const columns = [
        {
            title: "Sản phẩm",
            dataIndex: "productName",
            key: "productName",
            width: 220,
        },
        {
            title: "Người đánh giá",
            dataIndex: "author",
            key: "author",
            width: 180,
        },
        {
            title: "Đánh giá",
            dataIndex: "rating",
            key: "rating",
            width: 120,
            render: (rating) => <Tag color="gold">{rating}★</Tag>,
        },
        {
            title: "Nội dung",
            dataIndex: "content",
            key: "content",
            ellipsis: true,
        },
        {
            title: "Ngày gửi",
            dataIndex: "createdAt",
            key: "createdAt",
            width: 140,
            render: (value) => new Date(value).toLocaleDateString("vi-VN"),
        },
        {
            title: "Hữu ích",
            key: "helpful",
            width: 110,
            render: (_, record) => `${record.likes}/${record.dislikes}`,
        },
        {
            title: "Hành động",
            key: "action",
            width: 100,
            render: (_, record) => (
                <Popconfirm
                    title="Xoá đánh giá này?"
                    onConfirm={() => handleDelete(record.id)}
                    okText="Xoá"
                    cancelText="Huỷ"
                >
                    <Button danger icon={<DeleteOutlined />} />
                </Popconfirm>
            ),
        },
    ];

    return (
        <div className={cx("admin-review")}>
            <div className={cx("header")}>
                <div>
                    <h3 className={cx("title")}>Quản lý đánh giá sản phẩm</h3>
                    <p className={cx("subtitle")}>
                        Xem và xoá các đánh giá từ người dùng trên toàn hệ
                        thống.
                    </p>
                </div>
                <Input
                    allowClear
                    prefix={<SearchOutlined />}
                    placeholder="Tìm sản phẩm, người dùng hoặc nội dung"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    style={{ width: 320 }}
                />
            </div>

            <Table
                loading={loading}
                columns={columns}
                dataSource={filteredReviews}
                pagination={{ pageSize: 8 }}
                bordered
            />
        </div>
    );
}

export default AdminReview;
