import React from "react";
import classNames from "classnames/bind";
import styles from "./ZaloConsultationBox.module.scss";
import { ZaloIcon } from "@/assets/images/svg";

const cx = classNames.bind(styles);

const ZaloConsultationBox = ({ zaloNumber = "0983892454" }) => {
  const handleOpenZalo = () => {
    // Mở Zalo qua link scheme
    window.open(`https://zalo.me/${zaloNumber}`, "_blank");
  };

  return (
    <div className={cx("zalo-consultation")} onClick={handleOpenZalo}>
      <div className={cx("zalo-icon")}>
        <ZaloIcon />
      </div>
      <span className={cx("zalo-text")}>Tư vấn ngay</span>
    </div>
  );
};

export default ZaloConsultationBox;
