import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import classNames from "classnames/bind";
import styles from "./OrderSuccess.module.scss";
import { convertPrice } from "../../utils";
import Loading from "../../components/Loading";
import { orderConstant } from "../../constant";

const cx = classNames.bind(styles);

const OrderSuccess = () => {
    const location = useLocation();
    const { state } = location;
    const orders = state?.orders || [];
    console.log(location);

    return (
        <div className={cx("success-container")}>
            <Loading isLoading={false}>
                <div className={cx("success-header")}>
                    <div className={cx("success-icon")}>✓</div>
                    <h2>Đơn hàng được đặt thành công!</h2>
                    <p>
                        Cảm ơn bạn đã mua hàng. Vui lòng kiểm tra email xác nhận
                        của bạn.
                    </p>
                </div>

                <div className={cx("wrapper-left")}>
                    {/* Phương thức giao hàng */}
                    <div className={cx("wrapper-info")}>
                        <div>
                            <span className={cx("label")}>
                                📦 Phương thức giao hàng
                            </span>
                            <div className={cx("wrapper-radio")}>
                                <div>
                                    <span>
                                        {
                                            orderConstant.delivery[
                                                state?.delivery
                                            ]
                                        }
                                    </span>{" "}
                                    Giao hàng tiêu chuẩn
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Phương thức thanh toán */}
                    <div className={cx("wrapper-info")}>
                        <div>
                            <span className={cx("label")}>
                                💳 Phương thức thanh toán
                            </span>
                            <div className={cx("wrapper-radio")}>
                                <div>
                                    {orderConstant.payment[state?.payment]}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Danh sách sản phẩm */}
                    <div className={cx("wrapper-info")}>
                        <span className={cx("label")}>
                            🛍️ Chi tiết đơn hàng ({orders?.length || 0} sản
                            phẩm)
                        </span>
                        <div className={cx("wrapper-list-order")}>
                            {orders?.map((order) => {
                                const priceProduct = convertPrice(
                                    order?.price * order?.amount
                                );
                                return (
                                    <div
                                        key={order.product}
                                        className={cx("wrapper-item-order")}
                                    >
                                        <div className={cx("product-info")}>
                                            <img
                                                src={order?.image}
                                                alt={order?.name}
                                            />
                                            <div
                                                className={cx("product-name")}
                                                title={order?.name}
                                            >
                                                {order?.name}
                                            </div>
                                        </div>
                                        <div className={cx("product-details")}>
                                            <div
                                                className={cx(
                                                    "detail-item",
                                                    "price"
                                                )}
                                            >
                                                <span className={cx("label")}>
                                                    Đơn giá
                                                </span>
                                                <span className={cx("value")}>
                                                    {convertPrice(order?.price)}
                                                </span>
                                            </div>
                                            <div className={cx("detail-item")}>
                                                <span className={cx("label")}>
                                                    Số lượng
                                                </span>
                                                <span className={cx("value")}>
                                                    {order?.amount}
                                                </span>
                                            </div>
                                            <div
                                                className={cx(
                                                    "detail-item",
                                                    "price"
                                                )}
                                            >
                                                <span className={cx("label")}>
                                                    Thành tiền
                                                </span>
                                                <span className={cx("value")}>
                                                    {priceProduct}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Tổng tiền */}
                    <div className={cx("order-summary")}>
                        <span className={cx("summary-label")}>Tổng cộng</span>
                        <span className={cx("summary-total")}>
                            {convertPrice(state?.totalPriceMemo)}
                        </span>
                    </div>
                </div>
            </Loading>
        </div>
    );
};

export default OrderSuccess;
