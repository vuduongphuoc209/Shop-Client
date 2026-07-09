import { useMemo, useRef } from "react";
import classNames from "classnames/bind";
import styles from "./ProductSection.module.scss";
import CardComponent from "../Card";

const cx = classNames.bind(styles);

const ProductSection = ({
  title,
  products,
  variant = "grid",
  content,
  showHotBadge = false,
  themeColor = "#d70018",
  themeGradient = "linear-gradient(90deg, #d70018, #ff4d4f)",
}) => {
  if (!products || products.length === 0) return null;

  const trackRef = useRef(null);
  const hasMoreThanFour = useMemo(() => products.length > 4, [products]);

  const handlePrev = () => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: -trackRef.current.clientWidth,
      behavior: "smooth",
    });
  };

  const handleNext = () => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: trackRef.current.clientWidth,
      behavior: "smooth",
    });
  };

  return (
    <div
      className={cx("section")}
      style={{ "--theme-color": themeColor, "--theme-gradient": themeGradient }}
    >
      <div className={cx("title")}>
        <div className={cx("title-content")}>
          <h1>
            {title}
            {showHotBadge && <span className={cx("hot-badge")}>🔥 HOT</span>}
          </h1>
          <p>{content}</p>
        </div>
      </div>

      {variant === "carousel" ? (
        <div className={cx("carousel")}>
          {hasMoreThanFour && (
            <button
              type="button"
              className={cx("carousel-btn", "prev")}
              onClick={handlePrev}
            >
              ‹
            </button>
          )}

          <div ref={trackRef} className={cx("carousel-track")}>
            {products.map((product) => (
              <div key={product._id} className={cx("carousel-item")}>
                <CardComponent
                  countInStock={product.countInStock}
                  description={product.description}
                  image={product.image}
                  name={product.name}
                  price={product.price}
                  rating={product.rating}
                  type={product.type}
                  discount={product.discount}
                  sellCount={product.sellCount}
                  id={product._id}
                />
              </div>
            ))}
          </div>

          {hasMoreThanFour && (
            <button
              type="button"
              className={cx("carousel-btn", "next")}
              onClick={handleNext}
            >
              ›
            </button>
          )}
        </div>
      ) : (
        <div className={cx("card-grid")}>
          {products.map((product) => (
            <CardComponent
              key={product._id}
              countInStock={product.countInStock}
              description={product.description}
              image={product.image}
              name={product.name}
              price={product.price}
              rating={product.rating}
              type={product.type}
              discount={product.discount}
              sellCount={product.sellCount}
              id={product._id}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductSection;
