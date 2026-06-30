import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import classNames from "classnames/bind";
import styles from "./ProductReviews.module.scss";
import {
    StarFilled,
    StarOutlined,
    UserOutlined,
    LikeOutlined,
    DislikeOutlined,
    DeleteOutlined,
} from "@ant-design/icons";
import { success, warning } from "../../components/Message/Message";
import axios from "axios";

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
        id: item._id || item.id,
        productName: item.productName || "Sản phẩm",
        author: item.author,
        avatar: item.avatar || "",
        rating: item.rating,
        date: new Date(item.createdAt).toLocaleDateString("vi-VN"),
        content: item.content,
        likes: item.likes || 0,
        dislikes: item.dislikes || 0,
    }));

const ProductReviews = ({ productId, productName }) => {
    const user = useSelector((state) => state.user);
    const isAdmin = Boolean(user?.isAdmin);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);

    useEffect(() => {
        const fetchReviews = async () => {
            if (!productId) return;

            try {
                const response = await axios.get(
                    buildApiUrl(`/review/product/${productId}`),
                    { withCredentials: true },
                );

                if (response?.data?.status === "SUCCESS") {
                    setComments(normalizeReviews(response.data.data));
                }
            } catch (error) {
                console.error("Failed to fetch reviews", error);
            }
        };

        fetchReviews();
    }, [productId, user?.id, user?.email, user?.access_token]);

    const totalReviews = comments.length;
    const averageRating = useMemo(() => {
        if (!totalReviews) return "0.0";
        return (
            comments.reduce((acc, item) => acc + item.rating, 0) / totalReviews
        ).toFixed(1);
    }, [comments, totalReviews]);

    const ratingDistribution = useMemo(() => {
        return [5, 4, 3, 2, 1].map((starNum) => {
            const countByStar = comments.filter(
                (item) => item.rating === starNum,
            ).length;
            const percentage = totalReviews
                ? (countByStar / totalReviews) * 100
                : 0;

            return {
                starNum,
                countByStar,
                percentage,
            };
        });
    }, [comments, totalReviews]);

    const handleSubmitComment = useCallback(
        (event) => {
            event.preventDefault();

            const trimmedComment = newComment.trim();
            if (!trimmedComment || trimmedComment.length < 8) {
                warning("Vui lòng nhập ít nhất 8 ký tự để gửi đánh giá.");
                return;
            }

            const payload = {
                productId,
                rating,
                content: trimmedComment,
            };

            axios
                .post(buildApiUrl(`/review/create`), payload, {
                    headers: {
                        Authorization: `Bearer ${user?.access_token}`,
                    },
                    withCredentials: true,
                })
                .then((response) => {
                    if (response?.data?.status === "SUCCESS") {
                        setComments((prev) => [
                            {
                                id: response.data.data._id,
                                author:
                                    response.data.data.author ||
                                    user?.name ||
                                    user?.email ||
                                    "Khách hàng",
                                avatar: response.data.data.avatar || "",
                                rating: response.data.data.rating,
                                date: new Date(
                                    response.data.data.createdAt,
                                ).toLocaleDateString("vi-VN"),
                                content: response.data.data.content,
                                likes: response.data.data.likes || 0,
                                dislikes: response.data.data.dislikes || 0,
                            },
                            ...prev,
                        ]);
                        setNewComment("");
                        setRating(5);
                        setHoverRating(0);
                        success("Cảm ơn bạn đã gửi đánh giá sản phẩm.");
                    }
                })
                .catch((error) => {
                    console.error("Failed to submit review", error);
                    warning(
                        "Không thể gửi bình luận lúc này, vui lòng thử lại.",
                    );
                });
        },
        [
            newComment,
            productId,
            rating,
            user?.access_token,
            user?.email,
            user?.name,
        ],
    );

    const handleHelpful = useCallback((commentId, type) => {
        axios
            .put(
                buildApiUrl(`/review/reaction/${commentId}`),
                { type },
                { withCredentials: true },
            )
            .then((response) => {
                if (response?.data?.status === "SUCCESS") {
                    setComments((prev) =>
                        prev.map((comment) =>
                            comment.id === commentId
                                ? {
                                      ...comment,
                                      [type]: comment[type] + 1,
                                  }
                                : comment,
                        ),
                    );
                }
            })
            .catch((error) => {
                console.error("Failed to react to review", error);
            });
    }, []);

    const handleDeleteComment = useCallback(
        (commentId) => {
            if (!isAdmin) return;

            axios
                .delete(buildApiUrl(`/review/delete/${commentId}`), {
                    headers: {
                        Authorization: `Bearer ${user?.access_token}`,
                    },
                    withCredentials: true,
                })
                .then((response) => {
                    if (response?.data?.status === "SUCCESS") {
                        setComments((prev) =>
                            prev.filter((comment) => comment.id !== commentId),
                        );
                        success("Đã xoá bình luận thành công.");
                    }
                })
                .catch((error) => {
                    console.error("Failed to delete review", error);
                    warning("Không thể xoá bình luận lúc này.");
                });
        },
        [isAdmin, user?.access_token],
    );

    const RenderStars = ({ count, interactive = false }) => {
        return (
            <div className={cx("stars-wrapper")}>
                {[1, 2, 3, 4, 5].map((star) => {
                    const isFilled = interactive
                        ? star <= (hoverRating || rating)
                        : star <= count;

                    return isFilled ? (
                        <StarFilled
                            key={star}
                            className={cx("star-icon", {
                                interactive,
                            })}
                            onClick={() => interactive && setRating(star)}
                            onMouseEnter={() =>
                                interactive && setHoverRating(star)
                            }
                            onMouseLeave={() =>
                                interactive && setHoverRating(0)
                            }
                        />
                    ) : (
                        <StarOutlined
                            key={star}
                            className={cx("star-icon", {
                                interactive,
                            })}
                            onClick={() => interactive && setRating(star)}
                            onMouseEnter={() =>
                                interactive && setHoverRating(star)
                            }
                            onMouseLeave={() =>
                                interactive && setHoverRating(0)
                            }
                        />
                    );
                })}
            </div>
        );
    };

    return (
        <div className={cx("reviews-container")}>
            <div className={cx("reviews-header")}>
                <div>
                    <h3 className={cx("title")}>
                        Đánh giá & nhận xét sản phẩm
                    </h3>
                    {productName && (
                        <p className={cx("product-name-text")}>
                            Sản phẩm: <span>{productName}</span>
                        </p>
                    )}
                    <p className={cx("subtitle")}>
                        Đọc phản hồi thực tế và để lại cảm nhận của bạn.
                    </p>
                </div>
            </div>

            <div className={cx("overview-box")}>
                <div className={cx("average-score")}>
                    <span className={cx("score-num")}>
                        {totalReviews ? averageRating : "0.0"}
                    </span>
                    <RenderStars
                        count={Math.round(Number(averageRating)) || 0}
                    />
                    <span className={cx("total-text")}>
                        {totalReviews} đánh giá
                    </span>
                </div>

                <div className={cx("rating-bars")}>
                    {ratingDistribution.map(
                        ({ starNum, countByStar, percentage }) => (
                            <div key={starNum} className={cx("bar-item")}>
                                <span className={cx("bar-label")}>
                                    {starNum} sao
                                </span>
                                <div className={cx("progress-bar")}>
                                    <div
                                        className={cx("progress-fill")}
                                        style={{ width: `${percentage}%` }}
                                    />
                                </div>
                                <span className={cx("bar-count")}>
                                    {countByStar}
                                </span>
                            </div>
                        ),
                    )}
                </div>
            </div>

            <form onSubmit={handleSubmitComment} className={cx("review-form")}>
                <div className={cx("form-top")}>
                    <h4 className={cx("form-sub-title")}>
                        Gửi đánh giá của bạn
                    </h4>
                    <span className={cx("form-hint")}>
                        Nhận xét sẽ được lưu trên thiết bị của bạn.
                    </span>
                </div>

                <div className={cx("form-rating-select")}>
                    <span>Chọn số sao:</span>
                    <RenderStars interactive />
                </div>

                <div className={cx("textarea-wrapper")}>
                    <textarea
                        rows="4"
                        maxLength={300}
                        placeholder="Hãy chia sẻ trải nghiệm của bạn về sản phẩm này..."
                        value={newComment}
                        onChange={(event) => setNewComment(event.target.value)}
                        className={cx("comment-input")}
                    />
                    <div className={cx("form-footer")}>
                        <span className={cx("char-counter")}>
                            {newComment.length}/300
                        </span>
                        <button
                            type="submit"
                            className={cx("btn-submit")}
                            disabled={
                                !newComment.trim() ||
                                newComment.trim().length < 8
                            }
                        >
                            Gửi bình luận
                        </button>
                    </div>
                </div>
            </form>

            <div className={cx("comments-list")}>
                {comments.length === 0 ? (
                    <p className={cx("no-comment")}>
                        Chưa có bình luận nào cho sản phẩm này.
                    </p>
                ) : (
                    comments.map((comment) => (
                        <div key={comment.id} className={cx("comment-item")}>
                            <div className={cx("comment-header")}>
                                <div className={cx("user-info")}>
                                    {comment.avatar ? (
                                        <img
                                            src={comment.avatar}
                                            alt="avatar"
                                            className={cx("avatar-img")}
                                        />
                                    ) : (
                                        <div
                                            className={cx("avatar-placeholder")}
                                        >
                                            <UserOutlined />
                                        </div>
                                    )}
                                    <div>
                                        <h5 className={cx("user-name")}>
                                            {comment.author}
                                        </h5>
                                        <span className={cx("comment-date")}>
                                            {comment.date}
                                        </span>
                                    </div>
                                </div>
                                <RenderStars count={comment.rating} />
                            </div>

                            <div className={cx("comment-body")}>
                                <p className={cx("comment-text")}>
                                    {comment.content}
                                </p>
                            </div>

                            <div className={cx("comment-footer")}>
                                <button
                                    type="button"
                                    className={cx("action-btn")}
                                    onClick={() =>
                                        handleHelpful(comment.id, "likes")
                                    }
                                >
                                    <LikeOutlined /> Hữu ích ({comment.likes})
                                </button>
                                <button
                                    type="button"
                                    className={cx("action-btn")}
                                    onClick={() =>
                                        handleHelpful(comment.id, "dislikes")
                                    }
                                >
                                    <DislikeOutlined /> Không hữu ích (
                                    {comment.dislikes})
                                </button>
                                {isAdmin && (
                                    <button
                                        type="button"
                                        className={cx("action-btn", "danger")}
                                        onClick={() =>
                                            handleDeleteComment(comment.id)
                                        }
                                    >
                                        <DeleteOutlined /> Xoá
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ProductReviews;
