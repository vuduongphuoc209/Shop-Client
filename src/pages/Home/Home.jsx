import { useEffect, useState } from "react";
import classNames from "classnames/bind";
import styles from "./Home.module.scss";
import TypeProduct from "@/components/TypeProduct";
import SliderComponent from "@/components/Slider";
import ProductSection from "@/components/ProductSection";

import ButtonComponent from "@/components/Button";
import { useQuery } from "@tanstack/react-query";
import * as ProductService from "../../services/ProductService";
import { useSelector } from "react-redux";
import Loading from "../../components/Loading/Loading";
import { useDebounce } from "../../hooks/useDebounce";
import SmallSupport from "@/components/S-Support";
import ZaloConsultationBox from "@/components/ZaloConsultationBox";
import { mainMarketingBanners, sideMarketingBanners } from "@/api";

const cx = classNames.bind(styles);

const HomePage = () => {
  const searchProduct = useSelector((state) => state?.product?.search);
  const searchDebounce = useDebounce(searchProduct, 500);
  const [limit, setLimit] = useState(() => {
    // Restore limit from sessionStorage or default to 4
    const savedLimit = sessionStorage.getItem("home-limit");
    return savedLimit ? parseInt(savedLimit, 10) : 4;
  });
  const sectionLimit = 50;
  const [typeProducts, setTypeProducts] = useState([]);

  // test
  // const testtypeProducts = [
  //   "Điện thoại",
  //   "Laptop Gaming",
  //   "MacBook Pro 16 inch M4 Max",
  //   "Tai nghe",
  //   "Tai nghe Bluetooth chống ồn chủ động cao cấp",
  //   "Chuột",
  //   "Bàn phím cơ",
  //   "Màn hình 4K",
  //   "Màn hình Gaming 32 inch 240Hz",
  //   "Ổ cứng SSD",
  //   "Sạc dự phòng",
  //   "Phụ kiện Apple",
  //   "Phụ kiện Samsung",
  //   "Thiết bị nhà thông minh",
  //   "Camera an ninh WiFi",
  //   "Router WiFi 6",
  //   "Máy chiếu",
  //   "Loa Bluetooth",
  //   "Đồng hồ thông minh",
  //   "Gaming Gear",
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
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const { data: productsSection, isPending: isPendingSection } = useQuery({
    queryKey: ["products-section", searchDebounce, sectionLimit],
    queryFn: fetchProductAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
  // console.log("products", products);
  //   console.log("data", product.search);
  //   console.log("isLoading", isLoading);

  useEffect(() => {
    fetchAllTypeProduct();
  }, []);

  // Save limit to sessionStorage whenever it changes
  useEffect(() => {
    sessionStorage.setItem("home-limit", limit.toString());
  }, [limit]);

  const allProducts = productsSection?.data || [];

  // sản phẩm mới nhất (3 sản phẩm)
  const newProducts = allProducts
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // sản phẩm bán chạy
  const bestSellingProducts = allProducts.filter(
    (product) => product.sellCount > 6,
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
        {/* Khu vưc 1: Mới ra mắt */}
        <div className={cx("product-section-wrapper")}>
          <ProductSection
            title="Sản phẩm mới ra mắt"
            content="Khám phá sản phẩm mới nhất và độc đáo của chúng tôi"
            products={newProducts}
            variant="carousel"
            themeColor="#16357d"
            themeGradient="linear-gradient(90deg, #7aa1f4, #5793f5)"
          />
        </div>

        {/* Khu vực 2: Bán chạy nhất - Background Đỏ rực cháy */}
        <div className={cx("product-section-wrapper")}>
          <ProductSection
            title="Sản phẩm bán chạy"
            content="Những sản phẩm hot và được bán chạy nhất ở thị trường"
            products={bestSellingProducts}
            variant="carousel"
            showHotBadge={true}
            themeColor="#9f2332"
            themeGradient="linear-gradient(90deg, #ff2b44, #ff6164)"
          />
        </div>

        {/* Khu vực 3: Khuyến mãi - Background Vàng Flash Sale */}
        <div className={cx("product-section-wrapper")}>
          <ProductSection
            title="Sản phẩm khuyến mãi"
            content="Những sản phẩm hot và được giảm giá hấp dẫn"
            products={discountProducts}
            variant="carousel"
            themeColor="#9d6b13"
            themeGradient="linear-gradient(90deg, #f59e0b, #fbbf24)"
          />
        </div>

        {/* Khu vực 4: Tất cả sản phẩm - Trắng tinh khôi */}
        <div className={cx("product-section-wrapper")}>
          <ProductSection
            title="Tất cả sản phẩm"
            content="Khám phá toàn bộ bộ sưu tập sản phẩm của chúng tôi"
            products={productsMain?.data}
            themeColor="#430ba2"
            themeGradient="linear-gradient(90deg, #7c3aed, #9c72ff)"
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
          {productsMain?.total === productsMain?.data?.length ||
          productsMain?.totalPage === 1 ? (
            // Khi đã hết sản phẩm, hiện nút thu gọn
            limit > 4 && (
              <ButtonComponent
                textButton="Thu gọn"
                type="outline"
                className={cx("button")}
                onClick={() => setLimit((prev) => Math.max(4, prev - limit))}
              />
            )
          ) : (
            // Khi chưa hết sản phẩm, hiện nút xem thêm
            <ButtonComponent
              textButton="Xem thêm"
              type="outline"
              className={cx("button")}
              onClick={() => setLimit((prev) => prev + 4)}
            />
          )}
        </div>

        <SmallSupport />
      </div>

      <ZaloConsultationBox zaloNumber="0983892454" />
    </Loading>
  );
};

export default HomePage;
