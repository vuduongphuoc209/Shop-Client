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
        <div
            style={{
                background: "#f5f5fa",
                width: "100%",
                height: "100%",
            }}
        >
            <Loading isLoading={false}>
                <div
                    style={{
                        height: "100%",
                        width: "100%",
                        margin: "0 auto",
                    }}
                >
                    <h3>Đơn dặt hàng thành công</h3>
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                        }}
                    >
                        <div className={cx("wrapper-left")}>
                            <div className={cx("wrapper-info")}>
                                <div>
                                    <span className={cx("label")}>
                                        Phương thức giao hàng
                                    </span>
                                    <div
                                        className={cx("wrapper-radio")}
                                        // onChange={handleDilivery}
                                        // value={delivery}
                                    >
                                        <div value="fast">
                                            <span
                                                style={{
                                                    color: "#ea8500",
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                {
                                                    orderConstant.delivery[
                                                        state?.delivery
                                                    ]
                                                }
                                            </span>{" "}
                                            Giao hàng tiết kiệm
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className={cx("wrapper-info")}>
                                <div>
                                    <span className={cx("label")}>
                                        Phương thức thanh toán
                                    </span>
                                    <div
                                        className={cx("wrapper-radio")}
                                        // onChange={handlePayment}
                                        // value={payment}
                                    >
                                        <div value="later_money">
                                            {
                                                orderConstant.payment[
                                                    state?.payment
                                                ]
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className={cx("wrapper-info")}>
                                <div className={cx("wrapper-list-order")}>
                                    {orders?.map((order) => {
                                        const priceProduct = convertPrice(
                                            order?.price * order?.amount
                                        );
                                        return (
                                            <div
                                                key={order.product}
                                                className={cx(
                                                    "wrapper-item-order"
                                                )}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 18,
                                                    }}
                                                >
                                                    <img
                                                        src={order?.image}
                                                        style={{
                                                            width: "77px",
                                                            height: "79px",
                                                            objectFit: "cover",
                                                        }}
                                                    />
                                                    {/* Ten san pham */}
                                                    <div
                                                        style={{
                                                            width: 260,
                                                            overflow: "hidden",
                                                            textOverflow:
                                                                "ellipsis",
                                                            whiteSpace:
                                                                "nowrap",
                                                        }}
                                                    >
                                                        {order?.name}
                                                    </div>
                                                </div>
                                                <div
                                                    style={{
                                                        flex: 1,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent:
                                                            "space-between",
                                                    }}
                                                >
                                                    {/* Gia tien */}
                                                    <span>
                                                        <span
                                                            style={{
                                                                fontSize:
                                                                    "13px",
                                                                color: "#242424",
                                                            }}
                                                        >
                                                            Giá tiền:
                                                            {convertPrice(
                                                                order?.price
                                                            )}
                                                        </span>
                                                    </span>
                                                    {/* so luong */}
                                                    <span>
                                                        <span
                                                            style={{
                                                                fontSize:
                                                                    "13px",
                                                                color: "#242424",
                                                            }}
                                                        >
                                                            Số lượng:
                                                            {order?.amount}
                                                        </span>
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Tong tien */}
                    <span>
                        <span
                            style={{
                                fontSize: "20px",
                                color: "#ed1616",
                            }}
                        >
                            Tong tien:
                            {convertPrice(state?.totalPriceMemo)}
                        </span>
                    </span>
                </div>
            </Loading>
        </div>
    );
};

export default OrderSuccess;
