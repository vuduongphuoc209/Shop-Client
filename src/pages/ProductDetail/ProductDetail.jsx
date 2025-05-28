import ProductDetailsComponent from "@/components/ProductDetails";

const ProductDetailPage = () => {
    return (
        <div
            style={{
                padding: "0 120px",
                background: "#efefef",
                height: "1000px",
            }}
        >
            <h5>Trang chu</h5>
            <ProductDetailsComponent />
        </div>
    );
};

export default ProductDetailPage;
