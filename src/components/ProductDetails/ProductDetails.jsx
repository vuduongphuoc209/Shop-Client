import React, { useState } from "react";
import { Row, Col, Image, InputNumber } from "antd";
import { StarOutlined } from "@ant-design/icons";
import imgProduct from "@/assets/images/product/img1.jpeg";
import ButtonComponent from "@/components/Button";
// SCSS
import styles from "./ProductDetails.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);

function ProductDetailsComponent() {
    const [quantity, setQuantity] = useState(1);

    const handleQuantityChange = (value) => {
        setQuantity(value);
    };

    return (
        <div className={cx("container-product")}>
            <Row className={cx("row-product")}>
                <Col span={10} className={cx("col-10__product")}>
                    <Image
                        src={imgProduct}
                        alt="product"
                        preview={false}
                        className={cx("img-product")}
                    />
                    <Row className={cx("row-small__img")}>
                        <Col span={4} className={cx("col-small__img")}>
                            <Image
                                src={imgProduct}
                                alt="image small"
                                preview={false}
                                className={cx("img-small__img")}
                            ></Image>
                        </Col>
                        <Col span={4} className={cx("col-small__img")}>
                            <Image
                                src={imgProduct}
                                alt="image small"
                                preview={false}
                                className={cx("img-small__img")}
                            ></Image>
                        </Col>
                        <Col span={4} className={cx("col-small__img")}>
                            <Image
                                src={imgProduct}
                                alt="image small"
                                preview={false}
                                className={cx("img-small__img")}
                            ></Image>
                        </Col>
                        <Col span={4} className={cx("col-small__img")}>
                            <Image
                                src={imgProduct}
                                alt="image small"
                                preview={false}
                                className={cx("img-small__img")}
                            ></Image>
                        </Col>
                        <Col span={4} className={cx("col-small__img")}>
                            <Image
                                src={imgProduct}
                                alt="image small"
                                preview={false}
                                className={cx("img-small__img")}
                            ></Image>
                        </Col>
                        <Col span={4} className={cx("col-small__img")}>
                            <Image
                                src={imgProduct}
                                alt="image small"
                                preview={false}
                                className={cx("img-small__img")}
                            ></Image>
                        </Col>
                    </Row>
                </Col>
                <Col span={14} className={cx("col-14__product")}>
                    <h1 className={cx("title-product")}>
                        MacBook Air 2020 13 inch Apple M1 8GB RAM 256GB SSD –
                        Like New
                    </h1>
                    <div className={cx("star-product")}>
                        <StarOutlined className={cx("star-product__icon")} />
                        <StarOutlined className={cx("star-product__icon")} />
                        <StarOutlined className={cx("star-product__icon")} />
                        <StarOutlined className={cx("star-product__icon")} />
                        <StarOutlined className={cx("star-product__icon")} />
                        <span className={cx("star-product__price")}>
                            {" "}
                            | Da ban 1000+{" "}
                        </span>
                    </div>
                    <div className={cx("price-product")}>
                        <h1 className={cx("price-product__title")}>
                            20.000.000đ
                        </h1>
                    </div>
                    <div className={cx("price-product__address")}>
                        <span>Giao den:</span>
                        <span className={cx("address-text")}>
                            Q2, An Khanh, HCM
                        </span>
                        <span className={cx("change-address")}>
                            Đổi địa chỉ
                        </span>
                    </div>
                    <div className={cx("quantity-product")}>
                        <div className={cx("quantity-label")}>Số lượng:</div>
                        <div className={cx("quantity-control")}>
                            <InputNumber
                                min={1}
                                max={10}
                                value={quantity}
                                onChange={handleQuantityChange}
                                className={cx("quantity-input")}
                            />
                        </div>
                    </div>

                    <div className={cx("button-product")}>
                        <ButtonComponent
                            className={cx("button-product__style_buy")}
                            size={40}
                            textButton={"Chon mua"}
                        />
                        <ButtonComponent
                            className={cx("button-product__style_add")}
                            size={40}
                            textButton={"Tra Sau"}
                        />
                    </div>
                </Col>
            </Row>
        </div>
    );
}

export default ProductDetailsComponent;
