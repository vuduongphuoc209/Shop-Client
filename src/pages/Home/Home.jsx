import classNames from "classnames/bind";
import styles from "./Home.module.scss";
import TypeProduct from "@/components/TypeProduct";
import SliderComponent from "@/components/Slider";
import CardComponent from "@/components/Card";
// Image Slider
import SlideIphone from "@/assets/images/slider/iphone.jpg";
import SlideAppWatch from "@/assets/images/slider/appwatch.jpg";
import SlideMacBook from "@/assets/images/slider/macbook.jpg";
import NavbarComponent from "@/components/Navbar";
import ButtonComponent from "@/components/Button";
import { useQuery } from "@tanstack/react-query";
import * as ProductService from "../../services/ProductService";

const cx = classNames.bind(styles);

const HomePage = () => {
    const arr = [
        "Mac",
        "Iphone",
        "Ipad",
        "Apple Watch",
        "AirPods",
        "AirTag",
        "Apple TV 4K",
        "Phụ Kiện",
    ];

    const fetchProductAll = async () => {
        const res = await ProductService.getAllProduct();
        console.log('res', res);
        return res;
    };
    const { data: products, isLoading } = useQuery(
        { queryKey: ["products"], queryFn: fetchProductAll, retry: 3, retryDelay: 1000 }
    );
    console.log("data", products);
    console.log("isLoading", isLoading);

    return (
        <>
            <div style={{ padding: "0 120px" }}>
                <div className={cx("type-product")}>
                    {arr.map((item) => {
                        return <TypeProduct name={item} key={item} />;
                    })}
                </div>
            </div>
            <div className={cx("slider")}>
                <SliderComponent
                    arrImages={[SlideIphone, SlideAppWatch, SlideMacBook]}
                />
                <div className={cx("card")}>
                    {products?.data?.map((product) => {
                        return <CardComponent key={product._id} 
                        countInStock={product.countInStock}
                        description={product.description}
                        images={product.images}
                        name={product.name}
                        price={product.price}
                        rating={product.rating}
                        type={product.type}
                        discount={product.discount}
                        sellCount={product.sellCount}
                        />;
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
                        textButton="More..."
                        type="outline"
                        className={cx("button")}
                    />
                </div>
            </div>
        </>
    );
};

export default HomePage;