import React from "react";
import styles from "./Footer.module.scss";
import classNames from "classnames/bind";
import {
  FacebookFilled,
  YoutubeFilled,
  InstagramFilled,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { Logo3 } from "@/assets/images/svg/index.jsx";

const cx = classNames.bind(styles);

function Footer() {
  return (
    <footer className={cx("footer")}>
      <div className={cx("container")}>
        {/* Column 1: Giới thiệu */}
        <div className={cx("column", "brand-col")}>
          <h3 className={cx("title")}>Về PVI Shop</h3>
          <p className={cx("desc")}>
            Hệ thống bán lẻ thiết bị điện tử chính hãng hàng đầu. Cung cấp trải
            nghiệm mua sắm đẳng cấp, uy tín và dịch vụ khách hàng tận tâm.
          </p>
          <div className={cx("social-links")}>
            <a href="#" className={cx("social-icon")} title="Facebook">
              <FacebookFilled />
            </a>
            <a href="#" className={cx("social-icon")} title="Youtube">
              <YoutubeFilled />
            </a>
            <a href="#" className={cx("social-icon")} title="Instagram">
              <InstagramFilled />
            </a>
          </div>
        </div>

        {/* Column 2: Liên kết nhanh */}
        <div className={cx("column")}>
          <h3 className={cx("title")}>Liên kết nhanh</h3>
          <ul className={cx("nav-list")}>
            <li>
              <a href="/">Trang chủ</a>
            </li>
            <li>
              <a href="/">Sản phẩm</a>
            </li>
            <li>
              <a href="/">Khuyến mãi</a>
            </li>
            <li>
              <a href="/">Tin tức</a>
            </li>
            <li>
              <a href="/">Tuyển dụng</a>
            </li>
          </ul>
        </div>

        {/* Column 3: Chính sách */}
        <div className={cx("column")}>
          <h3 className={cx("title")}>Chính sách</h3>
          <ul className={cx("nav-list")}>
            <li>
              <a href="/">Chính sách bảo hành</a>
            </li>
            <li>
              <a href="/">Chính sách đổi trả</a>
            </li>
            <li>
              <a href="/">Chính sách giao hàng</a>
            </li>
            <li>
              <a href="/">Chính sách bảo mật</a>
            </li>
            <li>
              <a href="/">Điều khoản sử dụng</a>
            </li>
            <li>
              <a href="/">Chính sách hoàn tiền</a>
            </li>
          </ul>
        </div>

        {/* Column 4: Liên hệ & Newsletter */}
        <div className={cx("column")}>
          <h3 className={cx("title")}>Liên hệ</h3>
          <ul className={cx("contact-list")}>
            <li>
              <EnvironmentOutlined className={cx("contact-icon")} />
              <span>Tầng 5, Tòa nhà Tech, Cầu Giấy, Hà Nội</span>
            </li>
            <li>
              <PhoneOutlined className={cx("contact-icon")} />
              <span>1900 1234 (Miễn phí)</span>
            </li>
            <li>
              <MailOutlined className={cx("contact-icon")} />
              <span>support@pvishop.com</span>
            </li>
          </ul>
          <div className={cx("newsletter")}>
            <p className={cx("newsletter-label")}>Đăng ký nhận tin</p>
            <div className={cx("newsletter-form")}>
              <input
                type="email"
                placeholder="Email của bạn"
                className={cx("newsletter-input")}
              />
              <button className={cx("newsletter-btn")}>
                <MailOutlined />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Area: Copyright & Payment Methods */}
      <div className={cx("bottom-wrapper")}>
        <div className={cx("bottom-container")}>
          <div className={cx("copyright")}>
            2026 PVI Shop. All rights reserved.
          </div>
          <div className={cx("payment-methods")}>
            <img src="https://img.icons8.com/color/48/visa.png" alt="Visa" />
            <img
              src="https://img.icons8.com/color/48/mastercard-logo.png"
              alt="Mastercard"
            />
            <img
              src="https://img.icons8.com/color/48/paypal.png"
              alt="Paypal"
            />
            <div className={cx("momo-logo")}>MoMo</div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
