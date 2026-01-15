import ProductDetailsComponent from "@/components/ProductDetails";
import { useParams, useNavigate } from "react-router-dom";

const ProductDetailPage = () => {
    const Navigate = useNavigate();
    const { id } = useParams();
    return (
        <div
            style={{
                padding: "0 120px",
                background: "#efefef",
            }}
        >
            <div style={{ padding: "15px 0" }}>
                <span
                    style={{ fontWeight: "bold", cursor: "pointer" }}
                    onClick={() => {
                        Navigate("/");
                    }}
                >
                    Trang chu
                </span>{" "}
                &gt; <span>Chi tiet san pham</span>
            </div>
            <ProductDetailsComponent isProduct={id} />
        </div>
    );
};

export default ProductDetailPage;
