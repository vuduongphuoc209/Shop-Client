import React, { useState } from "react";
import {
  SafetyOutlined,
  SearchOutlined,
  ClockCircleOutlined,
  SettingOutlined,
  SwapOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import classNames from "classnames/bind";
import styles from "./Guarantee.module.scss";

const cx = classNames.bind(styles);

const Guarantee = () => {
  const [searchKey, setSearchKey] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    alert(`Đang tra cứu dữ liệu bảo hành cho: ${searchKey}`);
    // Xử lý logic gọi API tra cứu ở đây
  };

  const policies = [
    {
      icon: <SafetyOutlined />,
      title: "Bảo hành chính hãng 100%",
      desc: "Cam kết linh kiện thay thế chuẩn nhà sản xuất, bảo hành từ 12 đến 24 tháng theo đúng tiêu chuẩn.",
    },
    {
      icon: <SwapOutlined />,
      title: "1 đổi 1 trong 30 ngày",
      desc: "Lỗi là đổi mới! Áp dụng cho tất cả các sản phẩm phát sinh lỗi phần cứng từ nhà sản xuất.",
    },
    {
      icon: <SettingOutlined />,
      title: "Sửa chữa Premium",
      desc: "Đội ngũ kỹ thuật viên chứng chỉ cao cấp, xử lý nhanh chóng, lấy ngay trong ngày với lỗi nhẹ.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Kiểm tra điều kiện",
      desc: "Sản phẩm còn trong thời hạn bảo hành và không bị rơi nước, móp méo nặng.",
    },
    {
      num: "02",
      title: "Gửi sản phẩm",
      desc: "Mang trực tiếp ra trung tâm gần nhất hoặc gửi qua đường bưu điện miễn phí.",
    },
    {
      num: "03",
      title: "Nhận máy hoàn tất",
      desc: "Theo dõi tiến độ qua SMS. Nhận lại máy đã sửa chữa hoàn hảo sau 3 - 5 ngày.",
    },
  ];

  return (
    <div className={cx("guarantee-container")}>
      {/* ================= HERO SECTION & LOOKUP ================= */}
      <section className={cx("hero-section")}>
        <div className={cx("hero-badge")}>
          <SafetyOutlined /> Trung tâm Bảo hành Ủy quyền
        </div>
        <h1 className={cx("hero-title")}>Minh bạch - Tốc độ - Tận tâm</h1>
        <p className={cx("hero-subtitle")}>
          Nhập Số điện thoại mua hàng hoặc mã IMEI/Serial để tra cứu hạn bảo
          hành.
        </p>

        {/* Thanh tìm kiếm hình viên thuốc (Pill Shape) */}
        <form onSubmit={handleSearch} className={cx("search-pill")}>
          <SearchOutlined className={cx("search-icon")} />
          <input
            type="text"
            placeholder="Nhập IMEI, Serial number hoặc Số điện thoại..."
            value={searchKey}
            onChange={(e) => setSearchKey(e.target.value)}
          />
          <button type="submit" className={cx("search-btn")}>
            Tra cứu
          </button>
        </form>
      </section>

      {/* ================= WARRANTY POLICIES ================= */}
      <section className={cx("section-content")}>
        <div className={cx("section-header")}>
          <h2>Chính sách bảo hành tiêu chuẩn</h2>
          <p>
            Quyền lợi tối thượng dành riêng cho khách hàng mua sắm tại hệ thống.
          </p>
        </div>

        <div className={cx("policy-grid")}>
          {policies.map((p, index) => (
            <div key={index} className={cx("policy-card")}>
              <div className={cx("policy-icon")}>{p.icon}</div>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= WARRANTY PROCESS ================= */}
      <section className={cx("process-section")}>
        <div className={cx("section-header")}>
          <h2>Quy trình xử lý bảo hành</h2>
          <p>
            3 bước tinh gọn giúp bạn tiết kiệm tối đa thời gian và công sức.
          </p>
        </div>

        <div className={cx("process-timeline")}>
          {steps.map((s, index) => (
            <div key={index} className={cx("process-step")}>
              <div className={cx("step-number")}>{s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= NOTICE / BANNER ================= */}
      <div className={cx("info-banner")}>
        <CheckCircleOutlined className={cx("banner-check-icon")} />
        <div className={cx("banner-text")}>
          <h4>Bạn cần gia tăng đặc quyền?</h4>
          <p>
            Khám phá thêm gói{" "}
            <strong>Bảo hành mở rộng (1 đổi 1 cả rơi vỡ)</strong> khi mua kèm
            sản phẩm với chi phí chỉ từ 1.000đ/ngày.
          </p>
        </div>
        <button className={cx("banner-action-btn")}>Xem chi tiết</button>
      </div>
    </div>
  );
};

export default Guarantee;
