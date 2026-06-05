import React, { useRef, useState } from "react";
import Slider from "react-slick";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import classNames from "classnames/bind";
import styles from "./Slider.module.scss";

const cx = classNames.bind(styles);

const CustomArrow = ({ direction, onClick }) => (
  <button className={cx("custom-arrow", direction)} onClick={onClick}>
    {direction === "left" ? <LeftOutlined /> : <RightOutlined />}
  </button>
);

const SliderComponent = ({ mainBanners, sideBanners }) => {
  const sliderRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: true,
    prevArrow: <CustomArrow direction="left" />,
    nextArrow: <CustomArrow direction="right" />,
    beforeChange: (current, next) => setActiveSlide(next),
  };

  // THUẬT TOÁN ĐỒNG BỘ: Tự động tính toán cặp 2 ảnh phụ dựa theo vị trí Slide chính đang chạy
  const firstIndex = (activeSlide * 2) % sideBanners.length;
  const secondIndex = (firstIndex + 1) % sideBanners.length;
  const currentSideBanners = [
    sideBanners[firstIndex],
    sideBanners[secondIndex],
  ].filter(Boolean);

  return (
    <div className={cx("marketing-banner-container")}>
      {/* KHỐI TRÁI: Hoàn toàn giữ nguyên cấu trúc gốc của bạn */}
      <div className={cx("main-slider-block")}>
        <div className={cx("slider-wrapper")}>
          <Slider ref={sliderRef} {...settings}>
            {mainBanners.map((banner, index) => (
              <div key={index} className={cx("slide-item")}>
                <img
                  src={banner.image}
                  alt={banner.tabTitle}
                  className={cx("banner-img")}
                />
              </div>
            ))}
          </Slider>
        </div>

        <div className={cx("text-tabs-navigation")}>
          {mainBanners.map((banner, index) => (
            <div
              key={index}
              className={cx("nav-tab", { active: activeSlide === index })}
              onClick={() => sliderRef.current.slickGoTo(index)}
            >
              <span className={cx("tab-title")}>{banner.tabTitle}</span>
              <span className={cx("tab-subtitle")}>{banner.tabSubtitle}</span>
            </div>
          ))}
        </div>
      </div>

      {/* KHỐI PHẢI: Tự động cập nhật và đổi ảnh mượt mà ăn rơ với khối bên trái */}
      <div className={cx("side-banners-block")} key={activeSlide}>
        {currentSideBanners.map((sb, index) => (
          <a href={sb.link} key={index} className={cx("side-banner-item")}>
            <img src={sb.image} alt="sub banner synchronized" />
          </a>
        ))}
      </div>
    </div>
  );
};

export default SliderComponent;
