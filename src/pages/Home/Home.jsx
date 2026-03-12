import { useEffect, useState } from "react";
import classNames from "classnames/bind";
import styles from "./Home.module.scss";
import TypeProduct from "@/components/TypeProduct";
import SliderComponent from "@/components/Slider";
// import CardComponent from "@/components/Card";
import ProductSection from "@/components/ProductSection";
// Image Slider
import SlideIphone from "@/assets/images/slider/iphone.jpg";
import SlideAppWatch from "@/assets/images/slider/appwatch.jpg";
import SlideMacBook from "@/assets/images/slider/macbook.jpg";
import ButtonComponent from "@/components/Button";
import { useQuery } from "@tanstack/react-query";
import * as ProductService from "../../services/ProductService";
import { useSelector } from "react-redux";
import Loading from "../../components/Loading/Loading";
import { useDebounce } from "../../hooks/useDebounce";

const cx = classNames.bind(styles);

const HomePage = () => {
    const searchProduct = useSelector((state) => state?.product?.search);
    const searchDebounce = useDebounce(searchProduct, 500);
    const [limit, setLimit] = useState(8);
    const sectionLimit = 50;
    const [typeProducts, setTypeProducts] = useState([]);
    // const arr = [
    //   "Mac",
    //   "Iphone",
    //   "Ipad",
    //   "Apple Watch",
    //   "AirPods",
    //   "AirTag",
    //   "Apple TV 4K",
    //   "Phụ Kiện",
    // ];

    const fetchProductAll = async ({ queryKey }) => {
        // const key = queryKey[0];
        const search = queryKey[1];
        const limit = queryKey[2];
        // console.log("FETCH:", { search, limit }); //DEBUG
        return ProductService.getAllProduct(search, limit);
    };

    const fetchAllTypeProduct = async () => {
        const res = await ProductService.getAllTypeProduct();
        setTypeProducts(res?.data);
        // console.log("All Type Product:", res); // DEBUG
    };

    const { data: productsMain, isPending: isPendingMain } = useQuery({
        queryKey: ["products", searchDebounce, limit],
        queryFn: fetchProductAll,
        gcTime: 0,
    });

    const { data: productsSection, isPending: isPendingSection } = useQuery({
        queryKey: ["products-section", searchDebounce, sectionLimit],
        queryFn: fetchProductAll,
        gcTime: 0,
    });
    // console.log("products", products);
    //   console.log("data", product.search);
    //   console.log("isLoading", isLoading);

    useEffect(() => {
        fetchAllTypeProduct();
    }, []);

   const allProducts = productsSection?.data || [];

    // sản phẩm bán chạy
    const bestSellingProducts = allProducts.filter(
    (product) => product.sellCount > 3
    );

    // sản phẩm khuyến mãi
    const discountProducts = allProducts.filter(
    (product) => Number(product.discount) > 20
    );

    return (
        <Loading isLoading={isPendingMain || isPendingSection}>
            <div className={cx("type-product-wrapper")}>
                <div className={cx("type-product")}>
                    {typeProducts.map((item) => {
                        return <TypeProduct name={item} key={item} />;
                    })}
                </div>
            </div>
            <div className={cx("slider")}>
                <SliderComponent
                    autoplay
                    autoplaySpeed={6000}
                    effect="fade"
                    arrImages={[SlideIphone, SlideAppWatch, SlideMacBook]}
                />
                    <ProductSection
                    title="🔥 Bán Chạy Nhất"
                    products={bestSellingProducts}
                    variant="carousel"
                    />

                    <ProductSection
                    title="💸 Sản Phẩm Khuyến Mãi"
                    products={discountProducts}
                    variant="carousel"
                    />

                    <ProductSection
                    title="🛍 Sản Phẩm"
                    products={productsMain?.data}
                    />

                {/* Button */}
                <div
                    style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "center",
                    }}
                >
                    <ButtonComponent
                        disabled={
                            productsMain?.total === productsMain?.data?.length ||
                            productsMain?.totalPage === 1
                        }
                        textButton="More..."
                        type="outline"
                        className={cx("button")}
                        onClick={() => setLimit((prev) => prev + 8)}
                    />
                </div>
            </div>
            
        </Loading>
    );
};

export default HomePage;
