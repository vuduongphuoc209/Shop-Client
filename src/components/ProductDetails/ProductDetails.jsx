import React, { useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createStaticHandler, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import { Row, Col, Image, InputNumber, Rate , Tabs } from "antd";
import imgProduct from "@/assets/images/product/img1.jpeg";
import ButtonComponent from "@/components/Button";
import * as ProductService from "../../services/ProductService";
import Loading from "../Loading/Loading";
// SCSS
import styles from "./ProductDetails.module.scss";
import classNames from "classnames/bind";
import { addOrderProduct } from "../../redux/slides/orderSlide";
import { convertPrice } from "../../utils";
import * as message from "../../components/Message/Message";
// import LikeButton from "../LikeButtonFB/LikeButtonFB";
// import CommentFB from "../CommentFB/CommentFB";

const cx = classNames.bind(styles);

function ProductDetailsComponent({ isProduct }) {
    const [numProduct, setNumProduct] = useState(1);
    const user = useSelector((state) => state.user);
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();

    // console.log("User in ProductDetailsComponent:", user);

    const onChange = (value) => {
        setNumProduct(Number(value));
    };

    const fetchGetDetailsProduct = async ({ queryKey }) => {
        const [, id] = queryKey;
        // console.log("Fetch details for product ID:", id);
        return ProductService.getDetailsProduct(id);
    };

    const { data: productDetails, isPending } = useQuery({
        queryKey: ["product-details", isProduct],
        queryFn: fetchGetDetailsProduct,
        enabled: !!isProduct,
    });
    // console.log("Product Details:", productDetails);

    const handChangeCount = (type) => {
        if (type === "increase") {
            setNumProduct(numProduct + 1);
        } else {
            if (numProduct > 1) {
                setNumProduct(numProduct - 1);
            }
        }
    };

    // console.log("location:", location);

    const handleAddOrderProduct = () => {
        if (!user?.access_token) {
            navigate("/sign-in", { state: location?.pathname });
        } else if (isOutOfStock) {
            message.error("Sản phẩm đã hết hàng");
        } else {
            dispatch(
                addOrderProduct({
                    orderItem: {
                        name: productDetails?.data?.name,
                        amount: numProduct,
                        image: productDetails?.data?.image,
                        price: productDetails?.data?.price,
                        product: productDetails?.data?._id,
                        sellCount: productDetails?.data?.sellCount,
                    },
                })
            );
            message.success("Đã thêm vào giỏ thành công");
        }
    };
    // console.log("productDetails", productDetails, user);
    

    const handleChangeAddress = () => {
        message.warning("Hãy chọn mua và vào giỏ hàng để đổi địa chỉ !!!")
    }

    const handlePayLater = () => {
        message.info("Chức năng chưa được phát triển , hãy đọi thêm nhé!")
    }

    const isOutOfStock = useMemo(() => {
        const stock = productDetails?.data?.countInStock || 0;
        const outOfStock = numProduct > stock || stock === 0;
        // console.log(
        //     "numProduct:",
        //     numProduct,
        //     "stock:",
        //     stock,
        //     "isOutOfStock:",
        //     outOfStock
        // );
        return outOfStock;
    }, [numProduct, productDetails?.data?.countInStock]);
    return (
        <Loading isLoading={isPending}>
            <div className={cx("container-product")}>
                <Row className={cx("row-product")}>
                    <Col 
                        xs={24} 
                        sm={24} 
                        md={24} 
                        lg={10} 
                        xl={10} 
                        className={cx("col-10__product")}
                    >
                        {/* Image large */}
                        <Image
                            src={productDetails?.data?.image || imgProduct}
                            alt="product"
                            preview={false}
                            className={cx("img-product")}
                        />
                        {/* image small */}
                        <Row className={cx("row-small__img")}>
                            <Col xs={4} sm={4} md={4} lg={4} xl={4} className={cx("col-small__img")}>
                                <Image
                                    src={imgProduct}
                                    alt="image small"
                                    preview={false}
                                    className={cx("img-small__img")}
                                ></Image>
                            </Col>
                            <Col xs={4} sm={4} md={4} lg={4} xl={4} className={cx("col-small__img")}>
                                <Image
                                    src={imgProduct}
                                    alt="image small"
                                    preview={false}
                                    className={cx("img-small__img")}
                                ></Image>
                            </Col>
                            <Col xs={4} sm={4} md={4} lg={4} xl={4} className={cx("col-small__img")}>
                                <Image
                                    src={imgProduct}
                                    alt="image small"
                                    preview={false}
                                    className={cx("img-small__img")}
                                ></Image>
                            </Col>
                            <Col xs={4} sm={4} md={4} lg={4} xl={4} className={cx("col-small__img")}>
                                <Image
                                    src={imgProduct}
                                    alt="image small"
                                    preview={false}
                                    className={cx("img-small__img")}
                                ></Image>
                            </Col>
                            <Col xs={4} sm={4} md={4} lg={4} xl={4} className={cx("col-small__img")}>
                                <Image
                                    src={imgProduct}
                                    alt="image small"
                                    preview={false}
                                    className={cx("img-small__img")}
                                ></Image>
                            </Col>
                            <Col xs={4} sm={4} md={4} lg={4} xl={4} className={cx("col-small__img")}>
                                <Image
                                    src={imgProduct}
                                    alt="image small"
                                    preview={false}
                                    className={cx("img-small__img")}
                                ></Image>
                            </Col>
                        </Row>
                    </Col>
                    <Col 
                        xs={24} 
                        sm={24} 
                        md={24} 
                        lg={14} 
                        xl={14} 
                        className={cx("col-14__product")}
                    >
                        <h1 className={cx("title-product")}>
                            {productDetails?.data?.name || "Product Name"}
                        </h1>
                        <div className={cx("star-product")}>
                            <Rate
                                allowHalf
                                defaultValue={productDetails?.data?.rating}
                                value={productDetails?.data?.rating}
                            />
                            <span className={cx("star-product__price")}>
                                {" "}
                                | Buy {productDetails?.data?.sellCount ||
                                    0}+{" "}
                            </span>
                        </div>
                        <div className={cx("price-product")}>
                            <h1 className={cx("price-product__title")}>
                                {convertPrice(productDetails?.data?.price)}
                            </h1>
                        </div>
                        <div className={cx("price-product__address")}>
                            <span>Giao den:</span>
                            <span className={cx("address-text")}>
                                {user?.address}
                            </span>
                            <span onClick={handleChangeAddress} className={cx("change-address")}>
                                Đổi địa chỉ
                            </span>
                        </div>

                        {/* Mô tả sản phẩm */}
                        <Tabs
                            defaultActiveKey="description"
                            className={cx("product-tabs")}
                            items={[
                                {
                                    key: "description",
                                    label: "Mô tả",
                                    children: (
                                        <div className={cx("description-content")}> 
                                            {productDetails?.data?.description}
                                        </div>
                                    ),
                                },
                                {
                                    key: "specifications",
                                    label: "Thông số kỹ thuật",
                                    children: (
                                        <div className={cx("description-content")}>
                                            {productDetails?.data?.specifications ||
                                                "Chưa có thông số kỹ thuật"}
                                        </div>
                                    ),
                                },
                            ]}
                        />
                        {/* Plugins */}
                        {/* <LikeButton
                            dataHref={
                                "https://developers.facebook.com/docs/plugins/"
                            }
                        /> */}
                        <div className={cx("quantity-product")}>
                            <div className={cx("quantity-label")}>
                                Số lượng:
                            </div>
                            <div className={cx("quantity-control")}>
                                <button
                                    onClick={() => handChangeCount("decrease")}
                                >
                                    <MinusOutlined
                                        style={{
                                            color: "#000",
                                            fontSize: "20px",
                                        }}
                                    />
                                </button>
                                <InputNumber
                                    min={1}
                                    defaultValue={1}
                                    onChange={onChange}
                                    value={numProduct}
                                    className={cx("quantity-input")}
                                />
                                <button
                                    onClick={() => handChangeCount("increase")}
                                >
                                    <PlusOutlined
                                        style={{
                                            color: "#000",
                                            fontSize: "20px",
                                        }}
                                    />
                                </button>
                            </div>
                        </div>

                        {isOutOfStock && (
                            <div
                                style={{
                                    color: "red",
                                    marginTop: "10px",
                                    fontWeight: "bold",
                                }}
                            >
                                Sản phẩm đã hết hàng
                            </div>
                        )}

                        <div className={cx("button-product")}>
                            <ButtonComponent
                                onClick={handleAddOrderProduct}
                                className={cx("button-product__style_buy")}
                                size={40}
                                textButton={"Chon mua"}
                                disabled={isOutOfStock}
                            />
                            <ButtonComponent
                                onClick={handlePayLater}
                                className={cx("button-product__style_add")}
                                size={40}
                                textButton={"Tra Sau"}
                                disabled={isOutOfStock}
                            />
                        </div>
                    </Col>
                    {/* <CommentFB
                        dataHref={
                            "https://developers.facebook.com/docs/plugins/comments#configurator"
                        }
                        width="100%"
                    /> */}
                </Row>
            </div>
        </Loading>
    );
}

export default ProductDetailsComponent;
