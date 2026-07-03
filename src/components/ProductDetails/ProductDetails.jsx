import React, { useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
    MinusOutlined,
    PlusOutlined,
    HomeOutlined,
    GiftOutlined,
    SafetyCertificateOutlined,
    SyncOutlined,
    CarOutlined,
} from "@ant-design/icons";
import {
    Row,
    Col,
    Image,
    InputNumber,
    Rate,
    Tabs,
    Breadcrumb,
    Tag,
    Divider,
    Card,
} from "antd";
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
import ProductReviews from "../Review/ProductReviews";

const cx = classNames.bind(styles);

function ProductDetailsComponent({ isProduct }) {
    // ==========================================
    // GIỮ NGUYÊN TOÀN BỘ LOGIC CỦA BẠN BÊN DƯỚI
    // ==========================================
    const [numProduct, setNumProduct] = useState(1);
    const [selectedMemory, setSelectedMemory] = useState("");
    const [selectedColor, setSelectedColor] = useState("");
    const [selectedImage, setSelectedImage] = useState("");
    const user = useSelector((state) => state.user);
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();

    const onChange = (value) => {
        setNumProduct(Number(value));
    };

    const fetchGetDetailsProduct = async ({ queryKey }) => {
        const [, id] = queryKey;
        return ProductService.getDetailsProduct(id);
    };

    const { data: productDetails, isPending } = useQuery({
        queryKey: ["product-details", isProduct],
        queryFn: fetchGetDetailsProduct,
        enabled: !!isProduct,
    });

    const handChangeCount = (type) => {
        if (type === "increase") {
            setNumProduct(numProduct + 1);
        } else {
            if (numProduct > 1) {
                setNumProduct(numProduct - 1);
            }
        }
    };

    const handleAddOrderProduct = () => {
        if (!user?.access_token) {
            navigate("/sign-in", { state: location?.pathname });
        } else if (isOutOfStock) {
            message.error("Sản phẩm đã hết hàng");
        } else {
            const orderItem = {
                id: `${productDetails?.data?._id}-${selectedMemory || "default"}-${selectedColor || "default"}`,
                name: productDetails?.data?.name,
                amount: numProduct,
                image: selectedImage || productDetails?.data?.image,
                price: productDetails?.data?.price,
                product: productDetails?.data?._id,
                sellCount: productDetails?.data?.sellCount,
                memory: selectedMemory || "",
                color: selectedColor || "",
            };

            dispatch(addOrderProduct({ orderItem }));
            message.success("Đã thêm vào giỏ thành công");
        }
    };

    const handleChangeAddress = () => {
        message.warning("Hãy chọn mua và vào giỏ hàng để đổi địa chỉ !!!");
    };

    const handlePayLater = () => {
        message.info("Chức năng chưa được phát triển , hãy đọi thêm nhé!");
    };

    const productData = productDetails?.data;

    const normalizeMemoryOptions = (value) => {
        if (Array.isArray(value)) {
            return value.map((item) => String(item).trim()).filter(Boolean);
        }
        if (typeof value === "string") {
            return value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean);
        }
        return [];
    };

    const memoryOptions = useMemo(() => {
        return normalizeMemoryOptions(productData?.memoryOptions);
    }, [productData?.memoryOptions]);

    const colorOptions = useMemo(() => {
        return productData?.colors?.filter((item) => item?.name) || [];
    }, [productData?.colors]);

    useMemo(() => {
        if (!colorOptions.length) {
            setSelectedColor("");
            setSelectedImage(productData?.image || imgProduct);
            return;
        }

        if (!selectedColor) {
            const firstColor = colorOptions[0];
            setSelectedColor(firstColor.name);
            const firstImage =
                firstColor.images?.[0] ||
                firstColor.image ||
                productData?.image ||
                imgProduct;
            setSelectedImage(firstImage);
            return;
        }

        const matchedColor = colorOptions.find(
            (item) => item.name === selectedColor,
        );
        if (matchedColor) {
            const colorImage =
                matchedColor.images?.[0] ||
                matchedColor.image ||
                productData?.image ||
                imgProduct;
            setSelectedImage(colorImage);
        }
    }, [colorOptions, productData?.image, selectedColor]);

    useMemo(() => {
        if (!memoryOptions.length && selectedMemory) {
            setSelectedMemory("");
        }
        if (memoryOptions.length && !selectedMemory) {
            setSelectedMemory(memoryOptions[0]);
        }
    }, [memoryOptions, selectedMemory]);

    const isOutOfStock = useMemo(() => {
        const stock = productDetails?.data?.countInStock || 0;
        const outOfStock = numProduct > stock || stock === 0;
        return outOfStock;
    }, [numProduct, productDetails?.data?.countInStock]);

    // ==========================================
    // RENDER UI MỚI
    // ==========================================
    return (
        <Loading isLoading={isPending}>
            <div className={cx("container-product")}>
                {/* 1. THÊM BREADCRUMB NÀY ĐỂ GIỐNG CÁC TRANG E-COMMERCE LỚN */}
                <div style={{ marginBottom: "20px" }}>
                    <Breadcrumb
                        items={[
                            { href: "/", title: <HomeOutlined /> },
                            { href: "", title: "Điện thoại" },
                            {
                                title:
                                    productDetails?.data?.name ||
                                    "Chi tiết sản phẩm",
                            },
                        ]}
                    />
                </div>

                <Row className={cx("row-product")} gutter={[24, 24]}>
                    <Col
                        xs={24}
                        sm={24}
                        md={24}
                        lg={10}
                        xl={10}
                        className={cx("col-10__product")}
                    >
                        {/* Image large */}
                        <div style={{ position: "relative" }}>
                            <Image
                                src={
                                    selectedImage ||
                                    productData?.image ||
                                    imgProduct
                                }
                                alt="product"
                                preview={false}
                                className={cx("img-product")}
                                style={{
                                    borderRadius: "8px",
                                    border: "1px solid #f0f0f0",
                                }}
                            />
                            {/* Nút Tag Trả góp 0% */}
                            <Tag
                                color="orange"
                                style={{
                                    position: "absolute",
                                    top: 10,
                                    left: 10,
                                    fontWeight: "bold",
                                }}
                            >
                                Trả góp 0%
                            </Tag>
                        </div>

                        {/* image small */}
                        <Row
                            className={cx("row-small__img")}
                            style={{ marginTop: "15px" }}
                            gutter={[8, 8]}
                        >
                            {/* Dùng Array map để render ảnh nhỏ cho code sạch hơn */}
                            {(colorOptions.length
                                ? colorOptions
                                : [
                                      {
                                          name: "Mặc định",
                                          image:
                                              productData?.image || imgProduct,
                                          images: [
                                              productData?.image || imgProduct,
                                          ],
                                      },
                                  ]
                            ).map((color) => {
                                const thumb =
                                    color.images?.[0] ||
                                    color.image ||
                                    productData?.image ||
                                    imgProduct;
                                return (
                                    <Col
                                        xs={4}
                                        sm={4}
                                        md={4}
                                        lg={4}
                                        xl={4}
                                        className={cx("col-small__img")}
                                        key={color.name}
                                    >
                                        <Image
                                            src={thumb}
                                            alt={`image ${color.name}`}
                                            preview={false}
                                            onClick={() => {
                                                setSelectedColor(color.name);
                                                setSelectedImage(thumb);
                                            }}
                                            className={cx("img-small__img")}
                                            style={{
                                                border:
                                                    selectedColor === color.name
                                                        ? "1px solid #d70018"
                                                        : "1px solid #d9d9d9",
                                                borderRadius: "4px",
                                                cursor: "pointer",
                                            }}
                                        />
                                    </Col>
                                );
                            })}
                        </Row>

                        {/* 2. THÊM BOX TÍNH NĂNG NỔI BẬT HOẶC CHÍNH SÁCH DƯỚI ẢNH */}
                        <div style={{ marginTop: "20px" }}>
                            <Row gutter={[10, 10]}>
                                <Col span={24}>
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            fontSize: "14px",
                                        }}
                                    >
                                        <SafetyCertificateOutlined
                                            style={{
                                                fontSize: "20px",
                                                color: "blue",
                                            }}
                                        />
                                        <span>
                                            Bảo hành chính hãng 12 tháng tại
                                            trung tâm bảo hành ủy quyền.
                                        </span>
                                    </div>
                                </Col>
                                <Col span={24}>
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            fontSize: "14px",
                                        }}
                                    >
                                        <SyncOutlined
                                            style={{
                                                fontSize: "20px",
                                                color: "green",
                                            }}
                                        />
                                        <span>
                                            1 ĐỔI 1 trong 30 ngày nếu có lỗi
                                            phần cứng từ nhà sản xuất.
                                        </span>
                                    </div>
                                </Col>
                            </Row>
                        </div>
                    </Col>

                    <Col
                        xs={24}
                        sm={24}
                        md={24}
                        lg={14}
                        xl={14}
                        className={cx("col-14__product")}
                    >
                        {/* Title & Rating */}
                        <div
                            style={{
                                borderBottom: "1px solid #f0f0f0",
                                paddingBottom: "10px",
                                marginBottom: "15px",
                            }}
                        >
                            <h1
                                className={cx("title-product")}
                                style={{
                                    fontSize: "24px",
                                    fontWeight: "bold",
                                    margin: 0,
                                }}
                            >
                                {productDetails?.data?.name || "Product Name"}
                            </h1>
                            <div
                                className={cx("star-product")}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    marginTop: "8px",
                                }}
                            >
                                <Rate
                                    allowHalf
                                    defaultValue={productDetails?.data?.rating}
                                    value={productDetails?.data?.rating}
                                    style={{ fontSize: "14px" }}
                                />
                                <span
                                    className={cx("star-product__price")}
                                    style={{
                                        color: "#888",
                                        marginLeft: "10px",
                                    }}
                                >
                                    | Đã bán{" "}
                                    {productDetails?.data?.sellCount || 0}+
                                </span>
                                <Tag
                                    color="blue"
                                    style={{ marginLeft: "15px" }}
                                >
                                    Chính hãng VN/A
                                </Tag>
                            </div>
                        </div>

                        {/* Price */}
                        <div
                            className={cx("price-product")}
                            style={{
                                backgroundColor: "#fafafa",
                                padding: "15px",
                                borderRadius: "8px",
                                marginBottom: "20px",
                            }}
                        >
                            <h1
                                className={cx("price-product__title")}
                                style={{
                                    color: "#d70018",
                                    fontSize: "28px",
                                    fontWeight: "bold",
                                    margin: 0,
                                    display: "inline-block",
                                }}
                            >
                                {convertPrice(productDetails?.data?.price)}
                            </h1>
                            {/* Mock giá cũ để tạo hiệu ứng giảm giá */}
                            <span
                                style={{
                                    textDecoration: "line-through",
                                    color: "#999",
                                    fontSize: "16px",
                                    marginLeft: "15px",
                                }}
                            >
                                {convertPrice(
                                    (productDetails?.data?.price || 0) * 1.2,
                                )}
                            </span>
                            <Tag color="#d70018" style={{ marginLeft: "10px" }}>
                                {productDetails?.data?.discount}% giảm
                            </Tag>
                        </div>

                        {/* 3. THÊM OPTIONS BỘ NHỚ / MÀU SẮC */}
                        {memoryOptions.length > 0 && (
                            <div style={{ marginBottom: "20px" }}>
                                <h4 style={{ marginBottom: "10px" }}>
                                    Chọn phiên bản bộ nhớ:
                                </h4>
                                <div
                                    style={{
                                        display: "flex",
                                        gap: "10px",
                                        flexWrap: "wrap",
                                    }}
                                >
                                    {memoryOptions.map((memory) => (
                                        <ButtonComponent
                                            key={memory}
                                            onClick={() =>
                                                setSelectedMemory(memory)
                                            }
                                            textButton={memory}
                                            style={{
                                                borderRadius: "8px",
                                                border:
                                                    selectedMemory === memory
                                                        ? "1px solid #d70018"
                                                        : "1px solid #d9d9d9",
                                                color:
                                                    selectedMemory === memory
                                                        ? "#d70018"
                                                        : "#333",
                                                fontWeight:
                                                    selectedMemory === memory
                                                        ? "bold"
                                                        : "normal",
                                                padding: "5px 15px",
                                                height: "auto",
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {colorOptions.length > 0 && (
                            <div style={{ marginBottom: "20px" }}>
                                <h4 style={{ marginBottom: "10px" }}>
                                    Chọn màu sắc:
                                </h4>
                                <div
                                    style={{
                                        display: "flex",
                                        gap: "10px",
                                        flexWrap: "wrap",
                                    }}
                                >
                                    {colorOptions.map((color) => (
                                        <ButtonComponent
                                            key={color.name}
                                            onClick={() => {
                                                setSelectedColor(color.name);
                                                setSelectedImage(
                                                    color.images?.[0] ||
                                                        color.image ||
                                                        productData?.image ||
                                                        imgProduct,
                                                );
                                            }}
                                            textButton={color.name}
                                            style={{
                                                borderRadius: "8px",
                                                border:
                                                    selectedColor === color.name
                                                        ? "1px solid #d70018"
                                                        : "1px solid #d9d9d9",
                                                color:
                                                    selectedColor === color.name
                                                        ? "#d70018"
                                                        : "#333",
                                                fontWeight:
                                                    selectedColor === color.name
                                                        ? "bold"
                                                        : "normal",
                                                padding: "5px 15px",
                                                height: "auto",
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 4. THÊM BOX KHUYẾN MÃI */}
                        <Card
                            title={
                                <>
                                    <GiftOutlined
                                        style={{ color: "#d70018" }}
                                    />{" "}
                                    KHUYẾN MÃI ĐẶC BIỆT
                                </>
                            }
                            size="small"
                            style={{
                                borderColor: "#fed1d1",
                                marginBottom: "20px",
                            }}
                            headStyle={{
                                backgroundColor: "#fee2e2",
                                color: "#d70018",
                                fontWeight: "bold",
                            }}
                        >
                            <ul
                                style={{
                                    margin: 0,
                                    paddingLeft: "20px",
                                    fontSize: "14px",
                                    lineHeight: "2",
                                }}
                            >
                                <li>
                                    Giảm thêm 5% tối đa 500.000đ khi thanh toán
                                    qua thẻ tín dụng VIB.
                                </li>
                                <li>
                                    Tặng ốp lưng chính hãng trị giá 300.000đ.
                                </li>
                                <li>
                                    Thu cũ đổi mới: Trợ giá thêm 1.500.000đ.
                                </li>
                            </ul>
                        </Card>

                        {/* Thông tin giao hàng */}
                        <div
                            className={cx("price-product__address")}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                backgroundColor: "#f5f5f5",
                                padding: "10px",
                                borderRadius: "8px",
                                marginBottom: "20px",
                            }}
                        >
                            <CarOutlined
                                style={{
                                    fontSize: "20px",
                                    color: "#2f80ed",
                                    marginRight: "10px",
                                }}
                            />
                            <span>Giao đến:</span>
                            <span
                                className={cx("address-text")}
                                style={{
                                    fontWeight: "bold",
                                    margin: "0 10px",
                                    color: "#333",
                                }}
                            >
                                {user?.address || "Chưa thiết lập địa chỉ"}
                            </span>
                            <span
                                onClick={handleChangeAddress}
                                className={cx("change-address")}
                                style={{
                                    color: "#2f80ed",
                                    cursor: "pointer",
                                    fontWeight: "500",
                                }}
                            >
                                Thay đổi
                            </span>
                        </div>

                        {/* Quantity */}
                        <div
                            className={cx("quantity-product")}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                marginBottom: "20px",
                            }}
                        >
                            <div
                                className={cx("quantity-label")}
                                style={{
                                    marginRight: "15px",
                                    fontWeight: "500",
                                }}
                            >
                                Số lượng:
                            </div>
                            <div
                                className={cx("quantity-control")}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    border: "1px solid #d9d9d9",
                                    borderRadius: "4px",
                                }}
                            >
                                <button
                                    onClick={() => handChangeCount("decrease")}
                                    style={{
                                        border: "none",
                                        background: "transparent",
                                        padding: "5px 10px",
                                        cursor: "pointer",
                                        borderRight: "1px solid #d9d9d9",
                                    }}
                                >
                                    <MinusOutlined
                                        style={{
                                            color: "#000",
                                            fontSize: "14px",
                                        }}
                                    />
                                </button>
                                <InputNumber
                                    min={1}
                                    defaultValue={1}
                                    onChange={onChange}
                                    value={numProduct}
                                    className={cx("quantity-input")}
                                    controls={false}
                                    style={{
                                        border: "none",
                                        textAlign: "center",
                                        width: "50px",
                                    }}
                                />
                                <button
                                    onClick={() => handChangeCount("increase")}
                                    style={{
                                        border: "none",
                                        background: "transparent",
                                        padding: "5px 10px",
                                        cursor: "pointer",
                                        borderLeft: "1px solid #d9d9d9",
                                    }}
                                >
                                    <PlusOutlined
                                        style={{
                                            color: "#000",
                                            fontSize: "14px",
                                        }}
                                    />
                                </button>
                            </div>
                        </div>

                        {isOutOfStock && (
                            <div
                                style={{
                                    color: "red",
                                    marginBottom: "15px",
                                    fontWeight: "bold",
                                }}
                            >
                                Sản phẩm hiện đang tạm hết hàng
                            </div>
                        )}

                        {/* Buttons Mua hàng - Layout lại giống Cellphones */}
                        <div
                            className={cx("button-product")}
                            style={{
                                display: "flex",
                                gap: "10px",
                                marginBottom: "30px",
                            }}
                        >
                            <ButtonComponent
                                onClick={handleAddOrderProduct}
                                className={cx("button-product__style_buy")}
                                disabled={isOutOfStock}
                                style={{
                                    flex: 1,
                                    height: "60px",
                                    backgroundColor: isOutOfStock
                                        ? "#ccc"
                                        : "#d70018",
                                    color: "#fff",
                                    fontWeight: "bold",
                                    fontSize: "16px",
                                    borderRadius: "8px",
                                    border: "none",
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    alignItems: "center",
                                }}
                                textButton={
                                    <>
                                        <div>MUA NGAY</div>
                                        <div
                                            style={{
                                                fontSize: "12px",
                                                fontWeight: "normal",
                                            }}
                                        >
                                            (Giao tận nơi hoặc nhận tại cửa
                                            hàng)
                                        </div>
                                    </>
                                }
                            />
                            <div
                                style={{
                                    display: "flex",
                                    flex: 1,
                                    gap: "10px",
                                }}
                            >
                                <ButtonComponent
                                    onClick={handlePayLater}
                                    className={cx("button-product__style_add")}
                                    disabled={isOutOfStock}
                                    style={{
                                        flex: 1,
                                        height: "60px",
                                        backgroundColor: "#2f80ed",
                                        color: "#fff",
                                        fontWeight: "bold",
                                        borderRadius: "8px",
                                        border: "none",
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "center",
                                        alignItems: "center",
                                    }}
                                    textButton={
                                        <>
                                            <div>TRẢ GÓP 0%</div>
                                            <div
                                                style={{
                                                    fontSize: "12px",
                                                    fontWeight: "normal",
                                                }}
                                            >
                                                Duyệt nhanh qua ĐT
                                            </div>
                                        </>
                                    }
                                />
                            </div>
                        </div>

                        {/* Mô tả sản phẩm */}
                        <Divider style={{ marginTop: 0 }} />
                        <Tabs
                            defaultActiveKey="description"
                            className={cx("product-tabs")}
                            items={[
                                {
                                    key: "description",
                                    label: (
                                        <span
                                            style={{
                                                fontWeight: "bold",
                                                fontSize: "16px",
                                            }}
                                        >
                                            Mô tả sản phẩm
                                        </span>
                                    ),
                                    children: (
                                        <div
                                            className={cx(
                                                "description-content",
                                            )}
                                            style={{
                                                lineHeight: "1.8",
                                                fontSize: "15px",
                                                color: "#444",
                                            }}
                                        >
                                            {productDetails?.data
                                                ?.description ||
                                                "Đang cập nhật..."}
                                        </div>
                                    ),
                                },
                                {
                                    key: "specifications",
                                    label: (
                                        <span
                                            style={{
                                                fontWeight: "bold",
                                                fontSize: "16px",
                                            }}
                                        >
                                            Thông số kỹ thuật
                                        </span>
                                    ),
                                    children: (
                                        <div
                                            className={cx(
                                                "description-content",
                                            )}
                                            style={{
                                                lineHeight: "1.8",
                                                fontSize: "15px",
                                                color: "#444",
                                            }}
                                        >
                                            {productDetails?.data
                                                ?.specifications ||
                                                "Chưa có thông số kỹ thuật"}
                                        </div>
                                    ),
                                },
                            ]}
                        />
                    </Col>
                </Row>
            </div>
            <div>
                <ProductReviews
                    productId={isProduct}
                    productName={productDetails?.data?.name || "Sản phẩm"}
                />
            </div>
        </Loading>
    );
}

export default ProductDetailsComponent;
