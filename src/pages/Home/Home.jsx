import { useEffect, useState } from "react";
import classNames from "classnames/bind";
import styles from "./Home.module.scss";
import TypeProduct from "@/components/TypeProduct";
import SliderComponent from "@/components/Slider";
// import CardComponent from "@/components/Card";
import ProductSection from "@/components/ProductSection";

import ButtonComponent from "@/components/Button";
import { useQuery } from "@tanstack/react-query";
import * as ProductService from "../../services/ProductService";
import { useSelector } from "react-redux";
import Loading from "../../components/Loading/Loading";
import { useDebounce } from "../../hooks/useDebounce";
import Support from "@/components/Support";
import { mainMarketingBanners, sideMarketingBanners } from "@/api";

const cx = classNames.bind(styles);

const HomePage = () => {
  const searchProduct = useSelector((state) => state?.product?.search);
  const searchDebounce = useDebounce(searchProduct, 500);
  const [limit, setLimit] = useState(8);
  const sectionLimit = 50;
  const [typeProducts, setTypeProducts] = useState([]);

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

  // sản phẩm mới nhất (3 sản phẩm)
  const newProducts = allProducts
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  // sản phẩm bán chạy
  const bestSellingProducts = allProducts.filter(
    (product) => product.sellCount > 5,
  );

  // sản phẩm khuyến mãi
  const discountProducts = allProducts.filter(
    (product) => Number(product.discount) > 10,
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
          mainBanners={mainMarketingBanners}
          sideBanners={sideMarketingBanners}
        />
        <div className={cx("product-section-wrapper", "highlight-new")}>
          <ProductSection
            title="✨ MỚI RA MẮT"
            products={newProducts}
            variant="carousel"
          />
        </div>

        {/* Khu vực 2: Bán chạy nhất - Background Đỏ rực cháy */}
        <div className={cx("product-section-wrapper", "highlight-hot")}>
          <ProductSection
            title="🔥 TOP BÁN CHẠY NHẤT"
            products={bestSellingProducts}
            variant="carousel"
          />
        </div>

        {/* Khu vực 3: Khuyến mãi - Background Vàng Flash Sale */}
        <div className={cx("product-section-wrapper", "highlight-discount")}>
          <ProductSection
            title="⚡ GIẢM GIÁ SỐC"
            products={discountProducts}
            variant="carousel"
          />
        </div>

        {/* Khu vực 4: Tất cả sản phẩm - Trắng tinh khôi */}
        <div className={cx("product-section-wrapper", "highlight-all")}>
          <ProductSection
            title="🛍️ DÀNH RIÊNG CHO BẠN"
            products={productsMain?.data}
          />
        </div>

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

        <Support />
      </div>
    </Loading>
  );
};

export default HomePage;
