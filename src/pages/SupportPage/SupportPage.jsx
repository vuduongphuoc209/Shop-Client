import React, { useState } from "react";
import {
  PhoneOutlined,
  MessageOutlined,
  FileProtectOutlined,
  ContainerOutlined,
  RightOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  MailOutlined,
  CustomerServiceOutlined,
  CheckCircleOutlined,
  QuestionCircleOutlined,
  ArrowUpOutlined,
} from "@ant-design/icons";
import classNames from "classnames/bind";
import styles from "./SupportPage.module.scss";

const cx = classNames.bind(styles);

const SupportPage = () => {
  const [activeFaq, setActiveFaq] = useState(null);

  const supportChannels = [
    {
      icon: <PhoneOutlined />,
      title: "Tổng đài miễn phí",
      desc: "Tư vấn mua hàng, hỗ trợ kỹ thuật hoặc khiếu nại dịch vụ nhanh chóng.",
      actionText: "1800.6011 (7:30 - 22:00)",
      link: "tel:18006011",
      className: "phone",
      hot: true,
    },
    {
      icon: <MessageOutlined />,
      title: "Chat với tư vấn viên",
      desc: "Nhận câu trả lời ngay lập tức từ đội ngũ chăm sóc khách hàng qua Zalo hoặc Messenger.",
      actionText: "Trò chuyện ngay",
      link: "/chat",
      className: "chat",
      hot: true,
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

  const faqData = [
    {
      question: "Thời gian bảo hành sản phẩm là bao lâu?",
      answer:
        "Thời gian bảo hành tùy thuộc vào từng loại sản phẩm. Điện thoại thông thường được bảo hành 12 tháng, laptop 24 tháng, và các phụ kiện từ 6-12 tháng. Chi tiết bảo hành được ghi rõ trong phiếu bảo hành đi kèm sản phẩm.",
    },
    {
      question: "Quy trình đổi trả sản phẩm như thế nào?",
      answer:
        "Sản phẩm có thể đổi trả trong vòng 30 ngày kể từ ngày mua nếu còn nguyên seal, không có dấu hiệu sử dụng và còn đầy đủ phụ kiện. Bạn có thể mang sản phẩm đến bất kỳ cửa hàng nào trong hệ thống hoặc liên hệ tổng đài để được hướng dẫn đổi trả tại nhà.",
    },
    {
      question: "Làm thế nào để tra cứu đơn hàng?",
      answer:
        "Bạn có thể tra cứu đơn hàng bằng cách nhập mã đơn hàng hoặc số điện thoại dùng khi đặt hàng tại mục 'Tra cứu đơn hàng' hoặc liên hệ tổng đài 1800.6011 để được hỗ trợ.",
    },
    {
      question: "Các phương thức thanh toán được chấp nhận?",
      answer:
        "Chúng tôi chấp nhận thanh toán bằng tiền mặt, thẻ tín dụng/debit (Visa, MasterCard, JCB), ví điện tử (Momo, ZaloPay), và chuyển khoản ngân hàng. Đối với khách hàng doanh nghiệp, chúng tôi cũng hỗ trợ thanh toán theo hóa đơn.",
    },
    {
      question: "Thời gian giao hàng thường mất bao lâu?",
      answer:
        "Thời gian giao hàng nội thành Hà Nội và TP.HCM là 1-2 ngày làm việc. Các tỉnh thành khác là 2-4 ngày làm việc. Đối với các khu vực vùng sâu vùng xa, thời gian có thể kéo dài 5-7 ngày làm việc.",
    },
  ];

  const contactInfo = [
    {
      icon: <PhoneOutlined />,
      title: "Hotline",
      value: "1800.6011",
      desc: "Miễn phí (7:30 - 22:00)",
    },
    {
      icon: <MailOutlined />,
      title: "Email",
      value: "support@shop.vn",
      desc: "Phản hồi trong 24h",
    },
    {
      icon: <EnvironmentOutlined />,
      title: "Địa chỉ",
      value: "123 Nguyễn Huệ, Q.1, TP.HCM",
      desc: "Trụ sở chính",
    },
  ];

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className={cx("support-page")}>
      {/* --- HERO SECTION --- */}
      <section className={cx("hero-section")}>
        <div className={cx("hero-content")}>
          <div className={cx("hero-badge")}>
            <CustomerServiceOutlined />
            <span>Hỗ trợ 24/7</span>
          </div>
          <h1 className={cx("hero-title")}>
            Chúng tôi luôn sẵn sàng hỗ trợ bạn
          </h1>
          <p className={cx("hero-subtitle")}>
            Đội ngũ chăm sóc khách hàng chuyên nghiệp, hệ thống hỗ trợ kỹ thuật
            tiêu chuẩn Premium. Giải pháp nhanh chóng, hiệu quả cho mọi vấn đề
            của bạn.
          </p>
          <div className={cx("hero-stats")}>
            <div className={cx("stat-item")}>
              <span className={cx("stat-number")}>50K+</span>
              <span className={cx("stat-label")}>Khách hàng</span>
            </div>
            <div className={cx("stat-item")}>
              <span className={cx("stat-number")}>99%</span>
              <span className={cx("stat-label")}>Hài lòng</span>
            </div>
            <div className={cx("stat-item")}>
              <span className={cx("stat-number")}>{"<5min"}</span>
              <span className={cx("stat-label")}>Phản hồi</span>
            </div>
          </div>
        </div>
        <div className={cx("hero-decoration")}>
          <div className={cx("decoration-circle", "circle-1")}></div>
          <div className={cx("decoration-circle", "circle-2")}></div>
          <div className={cx("decoration-circle", "circle-3")}></div>
        </div>
      </section>

      {/* --- SUPPORT CHANNELS --- */}
      <section className={cx("channels-section")}>
        <div className={cx("section-header")}>
          <h2 className={cx("section-title")}>Kênh hỗ trợ</h2>
          <p className={cx("section-desc")}>
            Chọn phương thức liên lạc phù hợp nhất với bạn
          </p>
        </div>
        <div className={cx("channels-grid")}>
          {supportChannels.map((item, index) => (
            <div key={index} className={cx("channel-card", item.className)}>
              {item.hot && <div className={cx("hot-badge")}>HOT</div>}
              <div className={cx("card-icon-wrapper")}>{item.icon}</div>
              <h3 className={cx("card-title")}>{item.title}</h3>
              <p className={cx("card-desc")}>{item.desc}</p>
              <a href={item.link} className={cx("card-link")}>
                <span>{item.actionText}</span>
                <RightOutlined className={cx("arrow-icon")} />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* --- FAQ SECTION --- */}
      <section className={cx("faq-section")}>
        <div className={cx("section-header")}>
          <h2 className={cx("section-title")}>
            <QuestionCircleOutlined /> Câu hỏi thường gặp
          </h2>
          <p className={cx("section-desc")}>
            Tìm câu trả lời cho các thắc mắc phổ biến
          </p>
        </div>
        <div className={cx("faq-container")}>
          {faqData.map((item, index) => (
            <div
              key={index}
              className={cx("faq-item", { active: activeFaq === index })}
              onClick={() => toggleFaq(index)}
            >
              <div className={cx("faq-question")}>
                <span>{item.question}</span>
                <ArrowUpOutlined
                  className={cx("faq-arrow", { rotated: activeFaq === index })}
                />
              </div>
              <div
                className={cx("faq-answer", { expanded: activeFaq === index })}
              >
                <p>{item.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- CONTACT INFO SECTION --- */}
      <section className={cx("contact-section")}>
        <div className={cx("section-header")}>
          <h2 className={cx("section-title")}>Thông tin liên hệ</h2>
          <p className={cx("section-desc")}>
            Kết nối với chúng tôi qua nhiều kênh khác nhau
          </p>
        </div>
        <div className={cx("contact-grid")}>
          {contactInfo.map((item, index) => (
            <div key={index} className={cx("contact-card")}>
              <div className={cx("contact-icon")}>{item.icon}</div>
              <h4 className={cx("contact-title")}>{item.title}</h4>
              <p className={cx("contact-value")}>{item.value}</p>
              <p className={cx("contact-desc")}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* --- STORE BANNER --- */}
      <section className={cx("store-banner")}>
        <div className={cx("banner-content")}>
          <div className={cx("banner-icon")}>
            <EnvironmentOutlined />
          </div>
          <h2>Hệ thống Trung tâm bảo hành ủy quyền</h2>
          <p>
            Mang thiết bị của bạn đến trực tiếp các trung tâm sửa chữa và bảo
            hành ủy quyền trên toàn quốc để được phục vụ tốt nhất với đội ngũ kỹ
            thuật viên lành nghề và linh kiện chính hãng.
          </p>
          <div className={cx("banner-features")}>
            <div className={cx("feature-item")}>
              <CheckCircleOutlined />
              <span>50+ trung tâm toàn quốc</span>
            </div>
            <div className={cx("feature-item")}>
              <CheckCircleOutlined />
              <span>Kỹ thuật viên chứng chỉ</span>
            </div>
            <div className={cx("feature-item")}>
              <CheckCircleOutlined />
              <span>Linh kiện chính hãng</span>
            </div>
          </div>
          <button className={cx("banner-btn")}>
            <EnvironmentOutlined />
            Tìm cửa hàng gần nhất
          </button>
        </div>
        <div className={cx("banner-visual")}>
          <div className={cx("map-mockup")}>
            <div className={cx("map-pin", "pin-1")}></div>
            <div className={cx("map-pin", "pin-2")}></div>
            <div className={cx("map-pin", "pin-3")}></div>
            <div className={cx("map-pin", "pin-4")}></div>
          </div>
        </div>
      </section>

      {/* --- WORKING HOURS --- */}
      <section className={cx("hours-section")}>
        <div className={cx("hours-content")}>
          <div className={cx("hours-icon")}>
            <ClockCircleOutlined />
          </div>
          <h2>Thời gian làm việc</h2>
          <div className={cx("hours-grid")}>
            <div className={cx("hours-item")}>
              <span className={cx("hours-day")}>Thứ 2 - Thứ 6</span>
              <span className={cx("hours-time")}>7:30 - 22:00</span>
            </div>
            <div className={cx("hours-item")}>
              <span className={cx("hours-day")}>Thứ 7</span>
              <span className={cx("hours-time")}>8:00 - 21:00</span>
            </div>
            <div className={cx("hours-item")}>
              <span className={cx("hours-day")}>Chủ nhật</span>
              <span className={cx("hours-time")}>9:00 - 18:00</span>
            </div>
          </div>
          <p className={cx("hours-note")}>
            * Hỗ trợ online 24/7 qua chat và email
          </p>
        </div>
      </section>

      {/* --- CTA SECTION --- */}
      <section className={cx("cta-section")}>
        <div className={cx("cta-content")}>
          <h2>Vẫn cần thêm hỗ trợ?</h2>
          <p>
            Đừng ngần ngại liên hệ với chúng tôi. Đội ngũ hỗ trợ luôn sẵn sàng
            giải đáp mọi thắc mắc của bạn.
          </p>
          <div className={cx("cta-buttons")}>
            <button className={cx("cta-btn", "primary")}>
              <MessageOutlined />
              Chat ngay
            </button>
            <button className={cx("cta-btn", "secondary")}>
              <PhoneOutlined />
              Gọi hotline
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SupportPage;
