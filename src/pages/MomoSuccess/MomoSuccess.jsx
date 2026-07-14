import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import classNames from "classnames/bind";
import styles from "./MomoSuccess.module.scss";
import Loading from "../../components/Loading";
import * as message from "../../components/Message/Message";
import * as OrderService from "../../services/OrderService";
import { useSelector } from "react-redux";

const cx = classNames.bind(styles);

const MomoSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const user = useSelector((state) => state.user);

  useEffect(() => {
    const handleMomoCallback = async () => {
      try {
        // Get MoMo callback parameters
        const errorCode = searchParams.get("errorCode");
        const orderId = searchParams.get("orderId");
        const requestId = searchParams.get("requestId");

        if (errorCode === "0") {
          // Payment successful
          setPaymentStatus("success");
          message.success("Thanh toán MoMo thành công!");

          // Redirect to order success page after 2 seconds
          setTimeout(() => {
            navigate("/orderSuccess", {
              state: {
                payment: "momo",
                orders: [],
                totalPriceMemo: 0,
              },
            });
          }, 2000);
        } else {
          // Payment failed - cancel the order
          setPaymentStatus("failed");
          message.error("Thanh toán MoMo thất bại!");

          if (orderId && user?.access_token) {
            try {
              await OrderService.cancelOrder(orderId, user.access_token);
              console.log("Cancelled order:", orderId);
            } catch (error) {
              console.error("Failed to cancel order:", error);
            }
          }

          // Redirect to payment page after 2 seconds
          setTimeout(() => {
            navigate("/payment");
          }, 2000);
        }
      } catch (error) {
        console.error("Momo callback error:", error);
        setPaymentStatus("failed");
        message.error("Lỗi xử lý thanh toán MoMo!");

        setTimeout(() => {
          navigate("/payment");
        }, 2000);
      } finally {
        setIsLoading(false);
      }
    };

    handleMomoCallback();
  }, [searchParams, navigate, user]);

  if (isLoading) {
    return (
      <div className={cx("momo-success-container")}>
        <Loading isLoading={true}>
          <div className={cx("loading-message")}>
            <p>Đang xử lý thanh toán...</p>
          </div>
        </Loading>
      </div>
    );
  }

  return (
    <div className={cx("momo-success-container")}>
      <div className={cx("result-card")}>
        {paymentStatus === "success" ? (
          <>
            <div className={cx("success-icon")}>✓</div>
            <h2>Thanh toán thành công!</h2>
            <p>Đơn hàng của bạn đã được thanh toán qua MoMo thành công.</p>
            <p className={cx("redirect-message")}>
              Đang chuyển hướng đến trang đơn hàng...
            </p>
          </>
        ) : (
          <>
            <div className={cx("failed-icon")}>✗</div>
            <h2>Thanh toán thất bại!</h2>
            <p>Đã xảy ra lỗi trong quá trình thanh toán qua MoMo.</p>
            <p className={cx("redirect-message")}>
              Đang chuyển hướng đến trang thanh toán...
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default MomoSuccess;
