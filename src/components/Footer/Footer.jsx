import styles from "./Footer.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

function Footer() {
  return (
    <footer className={cx("footer")}>
      <div className={cx("container")}>
        {/* Column 1 */}
        <div className={cx("column")}>
          <h2 className={cx("logo")}>Ecommerce-Shop</h2>
          <p className={cx("desc")}>
            Chuyên cung cấp các thiết bị điện tử chính hãng: điện thoại,
            laptop, phụ kiện công nghệ với giá tốt nhất.
          </p>
        </div>

        {/* Column 2 */}
        <div className={cx("column")}>
          <h3 className={cx("title")}>Liên kết nhanh</h3>
          <ul>
            <li><a href="/">Trang chủ</a></li>
            <li><a href="/">Sản phẩm</a></li>
            <li><a href="/">Khuyến mãi</a></li>
            <li><a href="/">Giới thiệu</a></li>
          </ul>
        </div>

        {/* Column 3 */}
        <div className={cx("column")}>
          <h3 className={cx("title")}>Hỗ trợ khách hàng</h3>
          <ul>
            <li><a href="/">Chính sách bảo hành</a></li>
            <li><a href="/">Chính sách vận chuyển</a></li>
            <li><a href="/">Phương thức thanh toán</a></li>
            <li><a href="/">Liên hệ</a></li>
          </ul>
        </div>

        {/* Column 4 */}
        <div className={cx("column")}>
          <h3 className={cx("title")}>Liên hệ</h3>
          <p>Email: support@ecommerceshop.com</p>
          <p>Hotline: 1900 1234</p>
          <p>Địa chỉ: Hà Nội, Việt Nam</p>
        </div>
      </div>

      <div className={cx("bottom")}>
        © 2026 Ecommerce-Shop. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;