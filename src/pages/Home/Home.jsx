import { useEffect, useState } from "react";
import classNames from "classnames/bind";
import styles from "./Home.module.scss";
import TypeProduct from "@/components/TypeProduct";
import SliderComponent from "@/components/Slider";
import CardComponent from "@/components/Card";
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

    const { data: products, isPending } = useQuery({
        queryKey: ["products", searchDebounce, limit],
        queryFn: fetchProductAll,
        gcTime: 0,
    });
    // console.log("products", products);
    //   console.log("data", product.search);
    //   console.log("isLoading", isLoading);

    useEffect(() => {
        fetchAllTypeProduct();
    }, []);

    return (
        <Loading isLoading={isPending}>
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
                <div className={cx("card")}>
                    {products?.data?.map((product) => {
                        return (
                            <CardComponent
                                key={product._id}
                                countInStock={product.countInStock}
                                description={product.description}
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
                <div
                    style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "center",
                    }}
                >
                    <ButtonComponent
                        disabled={
                            products?.total === products?.data?.length ||
                            products?.totalPage === 1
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
