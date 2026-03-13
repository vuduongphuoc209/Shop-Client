import classNames from "classnames/bind";
import styles from "./MyOrder.module.scss";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Loading from "../../components/Loading";
import * as OrderService from "../../services/OrderService";
import { convertPrice } from "../../utils";
import { useSelector } from "react-redux";
import ButtonComponent from "../../components/Button";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import ModalComponent from "../../components/Modal";
import { useMutationHooks } from "../../hooks/userMutationHook";
import * as message from "../../components/Message/Message";
import { orderConstant } from "../../constant";
import { LeftOutlined } from "@ant-design/icons";

const cx = classNames.bind(styles);

const MyOrderPage = () => {
    const user = useSelector((state) => state.user);
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
    const [orderIdToCancel, setOrderIdToCancel] = useState("");

    const fetchMyOrder = async () => {
        const res = await OrderService.getOrderByUserId(
            user?.id,
            user?.access_token,
        );
        // console.log("res", res);
        return res; // getOrderByUserId đã return res.data rồi
    };

    const { isLoading, data } = useQuery({
        queryKey: ["my-orders", user?.id],
        queryFn: fetchMyOrder,
        enabled: !!user?.id && !!user?.access_token,
    });

    // console.log("My Orders:", data);

    const mutationCancelOrder = useMutationHooks((orderId) =>
        OrderService.cancelOrder(orderId, user?.access_token),
    );

    const handleDetailsOrder = (id) => {
        navigate(`/details-order/${id}`);
    };

    const handleCancelOrder = (orderId) => {
        setOrderIdToCancel(orderId);
        setIsModalOpenDelete(true);
    };

    const confirmCancelOrder = () => {
        mutationCancelOrder.mutate(orderIdToCancel, {
            onSuccess: (res) => {
                if (res?.status === "OK") {
                    message.success("Hủy đơn hàng thành công");
                    setIsModalOpenDelete(false);
                    setOrderIdToCancel("");
                    // Refresh danh sách đơn hàng
                    queryClient.invalidateQueries(["my-orders", user?.id]);
                } else {
                    message.error(res?.message || "Hủy đơn hàng thất bại");
                }
            },
            onError: (error) => {
                message.error("Hủy đơn hàng thất bại");
                console.error("Cancel order error:", error);
            },
        });
    };

    return (
        <Loading isLoading={isLoading}>
            <div className={cx("wrapper-container")}>
                <div
                    style={{
                        height: "100%",
                        width: "100%",
                        margin: "0 auto",
                    }}
                >
                    <h4 className={cx("my-order-title")}>
                        <span onClick={() => navigate("/")}>
                            <LeftOutlined />
                        </span>
                        <p>📦</p>
                        Đơn hàng của tôi
                    </h4>
                    <div className={cx("wrapper-list-order")}>
                        {data?.data?.map((order) => {
                            return (
                                <div
                                    className={cx("wrapper-item-order")}
                                    key={order?._id}
                                >
                                    <div className={cx("wrapper-status")}>
                                        <span
                                            style={{
                                                fontSize: "14px",
                                                fontWeight: "bold",
                                            }}
                                        >
                                            Trạng thái
                                        </span>
                                        <div>
                                            <span
                                                style={{
                                                    color: "rgb(255, 66, 78)",
                                                }}
                                            >
                                                Giao hàng:{" "}
                                            </span>
                                            {`${
                                                order.isDelivered
                                                    ? "Đã giao hàng"
                                                    : "Chưa giao hàng"
                                            }`}
                                        </div>
                                        <div>
                                            <span
                                                style={{
                                                    color: "rgb(255, 66, 78)",
                                                }}
                                            >
                                                Thanh toán:
                                            </span>
                                            {order.isPaid ? (
                                                <span>
                                                    {`Đã thanh toán${
                                                        order.paymentMethod
                                                            ? ` bằng ${
                                                                  order.paymentMethod.toLowerCase() ===
                                                                  "paypal"
                                                                      ? "Paypal"
                                                                      : order.paymentMethod
                                                              }`
                                                            : ""
                                                    }`}
                                                </span>
                                            ) : (
                                                <span>Chưa thanh toán</span>
                                            )}
                                        </div>
                                        <div>
                                            <span
                                                style={{
                                                    color: "rgb(255, 66, 78)",
                                                }}
                                            >
                                                Phương thức giao hàng:{" "}
                                            </span>
                                            <span
                                                style={{
                                                    color: "#ea8500",
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                {orderConstant.delivery[
                                                    order.deliveryMethod
                                                ] || order.deliveryMethod}
                                            </span>
                                        </div>
                                    </div>
                                    {order?.orderItems?.map(
                                        (orderItem, index) => (
                                            <div
                                                style={{ width: "100%" }}
                                                key={
                                                    orderItem?.product || index
                                                }
                                            >
                                                <div
                                                    className={cx(
                                                        "wrapper-header-item",
                                                    )}
                                                >
                                                    <img
                                                        src={orderItem?.image}
                                                        style={{
                                                            width: "70px",
                                                            height: "70px",
                                                            objectFit: "cover",
                                                            border: "1px solid rgb(238, 238, 238)",
                                                            padding: "2px",
                                                        }}
                                                    />
                                                    <div
                                                        style={{
                                                            width: 260,
                                                            overflow: "hidden",
                                                            textOverflow:
                                                                "ellipsis",
                                                            whiteSpace:
                                                                "nowrap",
                                                            marginLeft: "10px",
                                                        }}
                                                    >
                                                        {orderItem?.name}
                                                    </div>
                                                    <span
                                                        style={{
                                                            fontSize: "13px",
                                                            color: "#242424",
                                                            marginLeft: "auto",
                                                        }}
                                                    >
                                                        {convertPrice(
                                                            orderItem?.price,
                                                        )}{" "}
                                                        x {orderItem?.amount}
                                                    </span>
                                                </div>
                                            </div>
                                        ),
                                    )}
                                    <div className={cx("wrapper-footer-item")}>
                                        <div>
                                            <span
                                                style={{
                                                    color: "rgb(255, 66, 78)",
                                                }}
                                            >
                                                Tổng tiền:{" "}
                                            </span>
                                            <span
                                                style={{
                                                    fontSize: "13px",
                                                    color: "rgb(56, 56, 61)",
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {convertPrice(
                                                    order?.totalPrice,
                                                )}
                                            </span>
                                        </div>
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: "10px",
                                            }}
                                        >
                                            {!order.isDelivered && (
                                                <ButtonComponent
                                                    onClick={() =>
                                                        handleCancelOrder(
                                                            order?._id,
                                                        )
                                                    }
                                                    size={40}
                                                    styleButton={{
                                                        height: "36px",
                                                        border: "1px solid rgb(255, 66, 78)",
                                                        borderRadius: "4px",
                                                        backgroundColor: "#fff",
                                                    }}
                                                    textButton={"Hủy đơn hàng"}
                                                    styleTextButton={{
                                                        color: "rgb(255, 66, 78)",
                                                        fontSize: "14px",
                                                    }}
                                                ></ButtonComponent>
                                            )}
                                            <ButtonComponent
                                                onClick={() =>
                                                    handleDetailsOrder(
                                                        order?._id,
                                                    )
                                                }
                                                size={40}
                                                styleButton={{
                                                    height: "36px",
                                                    border: "1px solid rgb(11, 116, 229)",
                                                    borderRadius: "4px",
                                                }}
                                                textButton={"Xem chi tiết"}
                                                styleTextButton={{
                                                    color: "rgb(11, 116, 229)",
                                                    fontSize: "14px",
                                                }}
                                            ></ButtonComponent>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Modal xác nhận hủy đơn hàng */}
            <ModalComponent
                title="Xác nhận hủy đơn hàng"
                isOpen={isModalOpenDelete}
                onOk={confirmCancelOrder}
                onCancel={() => {
                    setIsModalOpenDelete(false);
                    setOrderIdToCancel("");
                }}
                okText="Xác nhận"
                cancelText="Hủy"
                okButtonProps={{
                    style: {
                        backgroundColor: "rgb(255, 66, 78)",
                        borderColor: "rgb(255, 66, 78)",
                    },
                }}
                confirmLoading={mutationCancelOrder.isPending}
            >
                <Loading isLoading={mutationCancelOrder.isPending}>
                    <div>Bạn có chắc chắn muốn hủy đơn hàng này không?</div>
                    <div
                        style={{
                            color: "#666",
                            fontSize: "14px",
                            marginTop: "8px",
                        }}
                    >
                        Sau khi hủy, số lượng sản phẩm sẽ được hoàn trả vào kho.
                    </div>
                </Loading>
            </ModalComponent>
        </Loading>
    );
};

export default MyOrderPage;
