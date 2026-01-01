import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Row, Col, Pagination } from "antd";
import classNames from "classnames/bind";
import NavbarComponent from "@/components/Navbar";
import CardComponent from "@/components/Card";
import styles from "./TypeProduct.module.scss";
import * as ProductService from "@/services/ProductService";
import Loading from "@/components/Loading/Loading";

const cx = classNames.bind(styles);

const TypeProductPage = () => {
  const { type } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  // console.log("location", location);

  const fetchProductType = async (type) => {
    setLoading(true);
    try {
      const res = await ProductService.getProductType(type);
      if (res?.status === "SUCCESS") {
        setProducts(res.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (type) {
      fetchProductType(type);
    }
  }, [type]);

  // console.log("loading", loading);

  return (
    <Loading isLoading={loading}>
      <div style={{ width: "100%", padding: "0 120px", background: "#efefef" }}>
        <div style={{ margin: "0 auto" }}>
          <Row
            style={{
              flexWrap: "nowrap",
              paddingTop: "10px",
            }}
          >
            {/* Navbar bên trái */}
            <Col span={4} className={cx("col-navbar")}>
              <NavbarComponent />
            </Col>

            {/* Vùng sản phẩm và phân trang */}
            <Col span={20} className={cx("product")}>
              {/* Vùng hiển thị các Card */}
              <div className={cx("card-container")}>
                {/* Danh sách sản phẩm */}
                {products?.map((product) => {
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

              {/* Pagination nằm giữa dưới cùng */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginTop: "20px",
                }}
              >
                <Pagination total={85} showSizeChanger={false} />
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </Loading>
  );
};

export default TypeProductPage;
