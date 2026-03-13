import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useDebounce } from "../../hooks/useDebounce";
import { Row, Col, Pagination } from "antd";
import classNames from "classnames/bind";
import NavbarComponent from "@/components/Navbar";
import CardComponent from "@/components/Card";
import styles from "./TypeProduct.module.scss";
import * as ProductService from "@/services/ProductService";
import Loading from "@/components/Loading/Loading";
import { LeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const cx = classNames.bind(styles);

const TypeProductPage = () => {
    const navigate = useNavigate();
    const searchProduct = useSelector((state) => state?.product?.search);
    const searchDebounce = useDebounce(searchProduct, 500);
    const { type } = useParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [panigate, setPanigate] = useState({
        page: 0,
        limit: 3,
        total: 0,
    });
    // console.log("location", location);

    const fetchProductType = async (type, page, limit) => {
        setLoading(true);
        try {
            // Backend sử dụng page 1-indexed, nên cần gửi page + 1
            const res = await ProductService.getProductType(
                type,
                page + 1,
                limit
            );
            if (res?.status === "SUCCESS") {
                setProducts(res.data);
                // Lưu tổng số sản phẩm (total) để Pagination tự tính số trang
                setPanigate((prev) => ({
                    ...prev,
                    total: res.total || 0,
                }));
                // console.log("res", res);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };
    // console.log("search", searchProduct);
    useEffect(() => {
        if (type) {
            fetchProductType(type, panigate.page, panigate.limit);
        }
    }, [type, panigate.page, panigate.limit]);

    // console.log("loading", loading);
    const onChange = (current, pageSize) => {
        console.log({ current, pageSize });
        setPanigate({ ...panigate, page: current - 1, limit: pageSize });
    };

    return (
        <Loading isLoading={loading}>
            <div className={cx("container")}>
                <h2 className={cx("type-product-title")}>
                    <span onClick={() => navigate('/')} className={cx("back-icon")}>
                        <LeftOutlined />
                    </span>
                    Danh mục sản phẩm
                </h2>
                <div style={{ margin: "0 auto" }}>
                    <Row
                        gutter={[24, 24]}
                        style={{
                            paddingTop: "10px",
                        }}
                    >
                        {/* Navbar bên trái */}
                        <Col span={6} className={cx("col-navbar")}>
                            <NavbarComponent />
                        </Col>

                        {/* Vùng sản phẩm và phân trang */}
                        <Col span={18} className={cx("product")}>
                            {/* Vùng hiển thị các Card */}
                            <div className={cx("card-container")}>
                                {/* Danh sách sản phẩm */}
                                {products
                                    ?.filter((pro) => {
                                        if (!searchDebounce) return true;
                                        return pro?.name
                                            ?.toLowerCase()
                                            ?.includes(
                                                searchDebounce.toLowerCase()
                                            );
                                    })
                                    ?.map((product) => {
                                        return (
                                            <CardComponent
                                                key={product._id}
                                                countInStock={
                                                    product.countInStock
                                                }
                                                description={
                                                    product.description
                                                }
                                                image={product.image}
                                                name={product.name}
                                                price={product.price}
                                                rating={product.rating}
                                                type={product.type}
                                                discount={product.discount}
                                                sellCount={product.sellCount}
                                                id={product._id}
                                            />
                                        );
                                    })}
                            </div>

                            {/* Pagination nằm giữa dưới cùng */}
                            {panigate.total > panigate.limit && (
                                <div className={cx("pagination")}>
                                    <Pagination
                                        current={panigate.page + 1}
                                        total={panigate.total}
                                        pageSize={panigate.limit}
                                        showSizeChanger={false}
                                        onChange={onChange}
                                    />
                                </div>
                            )}
                        </Col>
                    </Row>
                </div>
            </div>
        </Loading>
    );
};

export default TypeProductPage;
