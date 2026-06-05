import React, { useState } from "react";
import {
  SearchOutlined,
  TruckOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  InboxOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import classNames from "classnames/bind";
import styles from "./Tracking.module.scss";

const cx = classNames.bind(styles);

const OrderTracking = () => {
  const [orderId, setOrderId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showResult, setShowResult] = useState(false);

  const handleTracking = (e) => {
    e.preventDefault();
    if (!orderId || !phoneNumber) {
      alert("Vui lòng nhập đầy đủ Mã đơn hàng và Số điện thoại!");
      return;
    }
    // Giả lập kích hoạt hiển thị kết quả
    setShowResult(true);
  };

  // Dữ liệu mẫu hành trình đơn hàng (Mock Data)
  const mockOrder = {
    id: "CPS123456789",
    date: "05/06/2026",
    status: "Đang giao hàng",
    customer: "Nguyễn Văn A",
    phone: "0901234567",
    address: "Số 123 Đường Lê Lợi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh",
    timeline: [
      {
        status: "Giao hàng thành công",
        time: "Dự kiến: Hôm nay",
        desc: "Shipper đang trên đường giao đến bạn.",
        active: true,
        current: true,
      },
      {
        status: "Đã đến kho phân loại",
        time: "22:15 - 04/06/2026",
        desc: "Đơn hàng đã cập bến Kho trung chuyển TP.HCM.",
        active: true,
        current: false,
      },
      {
        status: "Đang vận chuyển",
        time: "09:30 - 04/06/2026",
        desc: "Hàng đang được chuyển từ kho tổng Hà Nội vào TP.HCM.",
        active: true,
        current: false,
      },
      {
        status: "Đã xác nhận đơn hàng",
        time: "18:00 - 03/06/2026",
        desc: "Hệ thống đã xác nhận và đóng gói sản phẩm thành công.",
        active: true,
        current: false,
      },
    ],
  };

  return (
    <div className={cx("tracking-wrapper")}>
      {/* ================= HERO & SEARCH FORM ================= */}
      <section className={cx("hero-section")}>
        <div className={cx("hero-icon-box")}>
          <TruckOutlined />
        </div>
        <h1 className={cx("hero-title")}>Theo dõi đơn hàng của bạn</h1>
        <p className={cx("hero-subtitle")}>
          Kiểm tra trạng thái xử lý, vị trí gói hàng và thời gian giao hàng dự
          kiến.
        </p>

        <form onSubmit={handleTracking} className={cx("search-card")}>
          <div className={cx("input-group")}>
            <div className={cx("input-field")}>
              <label>Mã đơn hàng</label>
              <input
                type="text"
                placeholder="Ví dụ: CPS123456"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />
            </div>
            <div className={cx("divider-line")}></div>
            <div className={cx("input-field")}>
              <label>Số điện thoại mua hàng</label>
              <input
                type="tel"
                placeholder="Nhập số điện thoại..."
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className={cx("btn-submit")}>
            <SearchOutlined /> Tra cứu ngay
          </button>
        </form>
      </section>

      {/* ================= TRACKING RESULTS ================= */}
      {showResult && (
        <section className={cx("result-container")}>
          <div className={cx("result-grid")}>
            {/* 1. THÔNG TIN ĐƠN HÀNG */}
            <div className={cx("info-card")}>
              <h3 className={cx("card-title")}>Chi tiết nhận hàng</h3>
              <div className={cx("info-item")}>
                <span className={cx("label")}>Mã đơn hàng:</span>
                <span className={cx("value", "highlight")}>{mockOrder.id}</span>
              </div>
              <div className={cx("info-item")}>
                <span className={cx("label")}>Ngày đặt hàng:</span>
                <span className={cx("value")}>{mockOrder.date}</span>
              </div>
              <div className={cx("info-item")}>
                <span className={cx("label")}>Người nhận:</span>
                <span className={cx("value")}>
                  {mockOrder.customer} ({mockOrder.phone})
                </span>
              </div>
              <div className={cx("info-item", "address")}>
                <EnvironmentOutlined className={cx("icon")} />
                <div className={cx("address-text")}>
                  <span className={cx("label")}>Địa chỉ giao hàng:</span>
                  <p>{mockOrder.address}</p>
                </div>
              </div>
            </div>

            {/* 2. HÀNH TRÌNH VẬN CHUYỂN (TIMELINE) */}
            <div className={cx("timeline-card")}>
              <h3 className={cx("card-title")}>Trạng thái vận chuyển</h3>

              <div className={cx("timeline")}>
                {mockOrder.timeline.map((step, index) => (
                  <div
                    key={index}
                    className={cx("timeline-item", {
                      active: step.active,
                      current: step.current,
                    })}
                  >
                    <div className={cx("timeline-node")}>
                      {step.current ? (
                        <ClockCircleOutlined />
                      ) : (
                        <CheckCircleOutlined />
                      )}
                    </div>
                    <div className={cx("timeline-content")}>
                      <div className={cx("timeline-header")}>
                        <h4>{step.status}</h4>
                        <span className={cx("time")}>{step.time}</span>
                      </div>
                      <p className={cx("desc")}>{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= FOOTER SUPPORT ================= */}
      <div className={cx("support-bar")}>
        <p>
          Bạn gặp khó khăn khi tìm kiếm đơn hàng? Gọi ngay hotline miễn phí{" "}
          <a href="tel:18006011">
            <PhoneOutlined /> 1800.6011
          </a>{" "}
          để được hỗ trợ tức thì.
        </p>
      </div>
    </div>
  );
};

export default OrderTracking;
