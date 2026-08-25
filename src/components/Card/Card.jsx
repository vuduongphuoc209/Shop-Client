import { Card } from "antd";
import { StarFilled } from "@ant-design/icons";
import classNames from "classnames/bind";
import styles from "./Card.module.scss";
import { useNavigate } from "react-router-dom";
import { convertPrice } from "../../utils";

const cx = classNames.bind(styles);

const CardComponent = (props) => {
  const { countInStock, name, price, rating, discount, sellCount, image, id } =
    props;

  const disabled = countInStock === 0;
  const navigate = useNavigate();

  const handleDetailsProduct = (id) => {
    // Save current scroll position before navigating
    sessionStorage.setItem("scroll-home", window.scrollY);
    navigate(`/product-detail/${id}`);
  };

  // Fallback image nếu không có image
  const imageUrl =
    image && image.length > 0
      ? image
      : "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22%3E%3Crect fill=%22%23ddd%22 width=%22200%22 height=%22200%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2216%22 fill=%22%23999%22%3ENo Image%3C/text%3E%3C/svg%3E";

  // Giả lập tính toán giá gốc dựa trên % discount để hiển thị (nếu logic API của bạn khác, có thể tự điều chỉnh lại)
  const originalPrice = discount
    ? (price * 100) / (100 - Number(discount))
    : price;

  return (
    <Card
      hoverable={!disabled}
      className={cx("card", { disabled })}
      styles={{
        body: { padding: "16px 12px" }, // Chỉnh lại padding cho thoáng hơn
      }}
      cover={
        <div className={cx("image-container")}>
          {/* Lớp phủ mờ & Badge khi hết hàng */}
          {disabled && (
            <div className={cx("out-stock-overlay")}>
              <span className={cx("out-stock-badge")}>Tạm hết hàng</span>
            </div>
          )}

          {/* Tag Trả góp 0% */}
          {!disabled && (
            <span className={cx("installment-tag")}>Trả góp 0%</span>
          )}

          {/* Tag Giảm giá góc trên phải */}
          {Number(discount) > 0 && !disabled && (
            <span className={cx("discount-tag")}>Giảm {discount}%</span>
          )}

          <img
            alt={name || "product"}
            src={imageUrl}
            className={cx("card-image")}
          />
        </div>
      }
      onClick={disabled ? undefined : () => handleDetailsProduct(id)}
    >
      <div className={cx("product-name")} title={name}>
        {name}
      </div>

      <div className={cx("rating-row")}>
        <span className={cx("rating-text")}>
          {rating || 0}
          <StarFilled
            style={{ fontSize: "12px", color: "#fadb14", marginLeft: "2px" }}
          />
        </span>
        <span className={cx("divider")}>|</span>
        <span className={cx("sold-text")}>Đã bán {sellCount || 0}</span>
      </div>

      <div className={cx("price-row")}>
        <span className={cx("current-price")}>{convertPrice(price)}</span>
        {Number(discount) > 0 && (
          <span className={cx("original-price")}>
            {convertPrice(originalPrice)}
          </span>
        )}
      </div>
    </Card>
  );
};

export default CardComponent;
