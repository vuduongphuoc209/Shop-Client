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

const cx = classNames.bind(styles);

function Footer() {
    return (
        <footer className={cx("footer")}>
            <div className={cx("container")}>
                {/* Column 1: Thương hiệu & Kết nối */}
                <div className={cx("column", "brand-col")}>
                    <h2 className={cx("logo")}>
                        PVI<span> - Shop</span>
                    </h2>
                    <p className={cx("desc")}>
                        Hệ thống bán lẻ thiết bị điện tử chính hãng hàng đầu.
                        Cung cấp trải nghiệm mua sắm đẳng cấp, uy tín và dịch vụ
                        khách hàng tận tâm.
                    </p>
                    <div className={cx("social-links")}>
                        <a
                            href="#"
                            className={cx("social-icon")}
                            title="Facebook"
                        >
                            <FacebookFilled />
                        </a>
                        <a
                            href="#"
                            className={cx("social-icon")}
                            title="Youtube"
                        >
                            <YoutubeFilled />
                        </a>
                        <a
                            href="#"
                            className={cx("social-icon")}
                            title="Instagram"
                        >
                            <InstagramFilled />
                        </a>
                    </div>
                </div>

                {/* Column 2: Liên kết nhanh */}
                <div className={cx("column")}>
                    <h3 className={cx("title")}>Về chúng tôi</h3>
                    <ul className={cx("nav-list")}>
                        <li>
                            <a href="/">Trang chủ</a>
                        </li>
                        <li>
                            <a href="/">Sản phẩm & Dịch vụ</a>
                        </li>
                        <li>
                            <a href="/">Chương trình Khuyến mãi</a>
                        </li>
                        <li>
                            <a href="/">Tin tức công nghệ</a>
                        </li>
                    </ul>
                </div>

                {/* Column 3: Hỗ trợ khách hàng */}
                <div className={cx("column")}>
                    <h3 className={cx("title")}>Chính sách</h3>
                    <ul className={cx("nav-list")}>
                        <li>
                            <a href="/">Chính sách bảo hành</a>
                        </li>
                        <li>
                            <a href="/">Chính sách đổi trả 30 ngày</a>
                        </li>
                        <li>
                            <a href="/">Chính sách giao hàng</a>
                        </li>
                        <li>
                            <a href="/">Chính sách bảo mật</a>
                        </li>
                    </ul>
                </div>

                {/* Column 4: Liên hệ */}
                <div className={cx("column")}>
                    <h3 className={cx("title")}>Liên hệ với chúng tôi</h3>
                    <ul className={cx("contact-list")}>
                        <li>
                            <EnvironmentOutlined
                                className={cx("contact-icon")}
                            />
                            <span>Tầng 5, Tòa nhà Tech, Cầu Giấy, Hà Nội</span>
                        </li>
                        <li>
                            <PhoneOutlined className={cx("contact-icon")} />
                            <span>1900 1234 (Miễn phí cước)</span>
                        </li>
                        <li>
                            <MailOutlined className={cx("contact-icon")} />
                            <span>support@ecommerceshop.com</span>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Bottom Area: Copyright & Payment Methods */}
            <div className={cx("bottom-wrapper")}>
                <div className={cx("bottom-container")}>
                    <div className={cx("copyright")}>
                        © 2026 PVI-Shop. All rights reserved. Designed with ❤️
                    </div>
                    <div className={cx("payment-methods")}>
                        {/* Sử dụng ảnh logo thanh toán (Bạn có thể thay bằng ảnh có sẵn trong dự án) */}
                        <img
                            src="https://frontends.supercell.com/supercell-id/assets/images/payments/visa.svg"
                            alt="Visa"
                        />
                        <img
                            src="https://frontends.supercell.com/supercell-id/assets/images/payments/mastercard.svg"
                            alt="Mastercard"
                        />
                        <img
                            src="https://frontends.supercell.com/supercell-id/assets/images/payments/paypal.svg"
                            alt="Paypal"
                        />
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
