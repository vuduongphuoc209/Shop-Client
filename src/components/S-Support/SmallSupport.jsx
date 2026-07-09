import React from "react";
import {
  PhoneOutlined,
  MessageOutlined,
  FileProtectOutlined,
  ContainerOutlined,
  RightOutlined,
} from "@ant-design/icons";
import classNames from "classnames/bind";
import styles from "./SmallSupport.module.scss";

const cx = classNames.bind(styles);

const SmallSupport = () => {
  const supportChannels = [
    {
      icon: <PhoneOutlined />,
      title: "Tổng đài miễn phí",
      desc: "Tư vấn mua hàng, hỗ trợ kỹ thuật hoặc khiếu nại dịch vụ nhanh chóng.",
      actionText: "1800.6011 (7:30 - 22:00)",
      link: "tel:18006011",
      className: "phone",
    },
    {
      icon: <MessageOutlined />,
      title: "Chat với tư vấn viên",
      desc: "Nhận câu trả lời ngay lập tức từ đội ngũ chăm sóc khách hàng qua Zalo hoặc Messenger.",
      actionText: "Trò chuyện ngay",
      link: "/chat",
      className: "chat",
    },
    {
      icon: <FileProtectOutlined />,
      title: "Chính sách bảo hành",
      desc: "Tra cứu thời hạn bảo hành, quy định đổi trả và chính sách hoàn tiền sản phẩm.",
      actionText: "Xem quy định",
      link: "/guarantee",
      className: "policy",
    },
    {
      icon: <ContainerOutlined />,
      title: "Tra cứu đơn hàng",
      desc: "Kiểm tra chi tiết lộ trình vận chuyển và trạng thái xử lý đơn hàng của bạn.",
      actionText: "Kiểm tra ngay",
      link: "/tracking",
      className: "tracking",
    },
  ];

  return (
    <div className={cx("support-wrapper")}>
      {/* --- HERO SECTION --- */}
      <section className={cx("support-hero")}>
        <h1 className={cx("hero-title")}>
          Xin chào, chúng tôi có thể giúp gì cho bạn?
        </h1>
        <p className={cx("hero-subtitle")}>
          Hệ thống hỗ trợ kỹ thuật và chăm sóc khách hàng tiêu chuẩn Premium.
        </p>
      </section>

      {/* --- GRID CARDS (Kênh hỗ trợ chính) --- */}
      <div className={cx("support-container")}>
        <div className={cx("support-grid")}>
          {supportChannels.map((item, index) => (
            <div key={index} className={cx("support-card")}>
              <div className={cx("card-icon")}>{item.icon}</div>
              <h3 className={cx("card-title")}>{item.title}</h3>
              <p className={cx("card-desc")}>{item.desc}</p>
              <a href={item.link} className={cx("card-link", item.className)}>
                <span>{item.actionText}</span>
                <RightOutlined className={cx("arrow-icon")} />
              </a>
            </div>
          ))}
        </div>

        {/* --- BANNER PHỤ (Tra cứu hệ thống cửa hàng) --- */}
        <div className={cx("store-banner")}>
          <div className={cx("banner-content")}>
            <h2>Hệ thống Trung tâm bảo hành ủy quyền</h2>
            <p>
              Mang thiết bị của bạn đến trực tiếp các trung tâm sửa chữa và bảo
              hành ủy quyền trên toàn quốc để được phục vụ tốt nhất.
            </p>
            <button className={cx("banner-btn")}>Tìm cửa hàng gần nhất</button>
          </div>
          <div className={cx("banner-image-mock")}>
            {/* Có thể chèn hình minh họa hoặc map tại đây */}
            <div className={cx("circle-decor")}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmallSupport;
