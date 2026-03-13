import ProductDetailsComponent from "@/components/ProductDetails";
import { useParams, useNavigate } from "react-router-dom";
import { LeftOutlined } from "@ant-design/icons";
import styles from "./ProductDetail.module.scss";
import classNames from "classnames/bind";

const cx = classNames.bind(styles);


const ProductDetailPage = () => {
    const Navigate = useNavigate();
    const { id } = useParams();
    return (
        <div
            style={{
                background: "#efefef",
            }}
        >
            <div className={cx("product-header")}>
                <span
                    className={cx("back-btn")}
                    onClick={() => {
                    Navigate("/");
                    }}
                >
                    <LeftOutlined />
                </span>

                <span className="title">Chi tiết sản phẩm</span>
            </div>
            <ProductDetailsComponent isProduct={id} />
        </div>
    );
};

export default ProductDetailPage;
