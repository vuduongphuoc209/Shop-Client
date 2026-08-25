import React from "react";
import styles from "./DetailOrder.module.scss";
import classNames from "classnames/bind";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import * as OrderService from "../../services/OrderService";
import Loading from "../../components/Loading";
import { convertPrice } from "../../utils";
import { orderConstant } from "../../constant";
import ButtonComponent from "../../components/Button";

const cx = classNames.bind(styles);

const DetailOrderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user);

  const fetchOrderDetail = async () => {
    const res = await OrderService.getOrderById(id, user?.access_token);
    return res;
  };

  const { isLoading, data } = useQuery({
    queryKey: ["order-detail", id],
    queryFn: fetchOrderDetail,
    enabled: !!id && !!user?.access_token,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const order = data?.data;

  const handleGoBack = () => {
    navigate("/my-order");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Loading isLoading={isLoading}>
      <div className={cx("wrapper-container")}>
        <div className={cx("wrapper-content")}>
          <div className={cx("wrapper-header")}>
            <h3>Chi tiết đơn hàng</h3>
            <ButtonComponent
              onClick={handleGoBack}
              size={40}
              styleButton={{
                height: "36px",
                border: "1px solid rgb(11, 116, 229)",
                borderRadius: "4px",
                backgroundColor: "#fff",
              }}
              textButton={"Quay lại"}
              styleTextButton={{
                color: "rgb(11, 116, 229)",
                fontSize: "14px",
              }}
            />
          </div>

          {order && (
            <>
              {/* Thông tin đơn hàng */}
              <div className={cx("wrapper-info")}>
                <div className={cx("info-section")}>
                  <span className={cx("label")}>Mã đơn hàng</span>
                  <div className={cx("value")}>{order._id}</div>
                </div>
                <div className={cx("info-section")}>
                  <span className={cx("label")}>Ngày đặt hàng</span>
                  <div className={cx("value")}>
                    {formatDate(order.createdAt)}
                  </div>
                </div>
                <div className={cx("info-section")}>
                  <span className={cx("label")}>Trạng thái giao hàng</span>
                  <div className={cx("value")}>
                    <span
                      style={{
                        color: order.isDelivered
                          ? "rgb(0, 171, 86)"
                          : "rgb(255, 66, 78)",
                        fontWeight: "bold",
                      }}
                    >
                      {order.isDelivered ? "Đã giao hàng" : "Chưa giao hàng"}
                    </span>
                  </div>
                </div>
                <div className={cx("info-section")}>
                  <span className={cx("label")}>Trạng thái thanh toán</span>
                  <div className={cx("value")}>
                    <span
                      style={{
                        color: order.isPaid
                          ? "rgb(0, 171, 86)"
                          : "rgb(255, 66, 78)",
                        fontWeight: "bold",
                      }}
                    >
                      {order.isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Thông tin giao hàng */}
              <div className={cx("wrapper-info")}>
                <span className={cx("label")}>Thông tin giao hàng</span>
                <div className={cx("wrapper-radio")}>
                  <div>
                    <strong>Họ tên:</strong> {order.shippingAddress?.fullName}
                  </div>{" "}
                  <div>
                    <strong>Email:</strong> {user?.email}
                  </div>
                  <div>
                    <strong>Số điện thoại:</strong>{" "}
                    {order.shippingAddress?.phone}
                  </div>
                  <div>
                    <strong>Địa chỉ:</strong> {order.shippingAddress?.address}
                  </div>
                  <div>
                    <strong>Thành phố:</strong> {order.shippingAddress?.city}
                  </div>
                </div>
              </div>

              {/* Phương thức giao hàng */}
              <div className={cx("wrapper-info")}>
                <span className={cx("label")}>Phương thức giao hàng</span>
                <div className={cx("wrapper-radio")}>
                  <div>
                    <span
                      style={{
                        color: "#ea8500",
                        fontWeight: "bold",
                      }}
                    >
                      {orderConstant.delivery[order.deliveryMethod] ||
                        order.deliveryMethod ||
                        "FAST"}
                    </span>{" "}
                    Giao hàng tiết kiệm
                  </div>
                </div>
              </div>

              {/* Phương thức thanh toán */}
              <div className={cx("wrapper-info")}>
                <span className={cx("label")}>Phương thức thanh toán</span>
                <div className={cx("wrapper-radio")}>
                  <div>
                    {orderConstant.payment[order.paymentMethod] ||
                      "Thanh toán tiền mặt khi nhận hàng"}
                  </div>
                </div>
              </div>

              {/* Danh sách sản phẩm */}
              <div className={cx("wrapper-info")}>
                <span className={cx("label")}>Sản phẩm đã đặt</span>
                <div className={cx("wrapper-list-order")}>
                  {order.orderItems?.map((orderItem, index) => (
                    <div
                      key={orderItem?.product || index}
                      className={cx("wrapper-item-order")}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 18,
                          flex: 1,
                        }}
                      >
                        <img
                          src={orderItem?.image}
                          alt={orderItem?.name}
                          style={{
                            width: "77px",
                            height: "79px",
                            objectFit: "cover",
                            border: "1px solid rgb(238, 238, 238)",
                            borderRadius: "4px",
                          }}
                        />
                        <div
                          style={{
                            width: 260,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {orderItem?.name}
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: "8px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "14px",
                            color: "#242424",
                          }}
                        >
                          Giá: {convertPrice(orderItem?.price)}
                        </span>
                        <span
                          style={{
                            fontSize: "14px",
                            color: "#242424",
                          }}
                        >
                          Số lượng: {orderItem?.amount}
                        </span>
                        <span
                          style={{
                            fontSize: "16px",
                            color: "rgb(255, 66, 78)",
                            fontWeight: "bold",
                          }}
                        >
                          Thành tiền:{" "}
                          {convertPrice(orderItem?.price * orderItem?.amount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tổng tiền */}
              <div className={cx("wrapper-info", "wrapper-total")}>
                <div className={cx("total-row")}>
                  <span>Tạm tính:</span>
                  <span>{convertPrice(order.itemsPrice)}</span>
                </div>
                <div className={cx("total-row")}>
                  <span>Phí vận chuyển:</span>
                  <span>{convertPrice(order.shippingPrice)}</span>
                </div>
                <div className={cx("total-row", "total-final")}>
                  <span>Tổng tiền:</span>
                  <span className={cx("total-price")}>
                    {convertPrice(order.totalPrice)}
                  </span>
                </div>
              </div>
            </>
          )}

          {!isLoading && !order && (
            <div className={cx("wrapper-empty")}>
              <p>Không tìm thấy đơn hàng</p>
            </div>
          )}
        </div>
      </div>
    </Loading>
  );
};

export default DetailOrderPage;
