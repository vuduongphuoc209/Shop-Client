import NavbarComponent from "@/components/Navbar";
import CardComponent from "@/components/Card";
import { Row, Col, Pagination } from "antd";
import classNames from "classnames/bind";
import styles from "./TypeProduct.module.scss";

const cx = classNames.bind(styles);

const TypeProductPage = () => {
    return (
        <div style={{ padding: "0 120px", background: "#efefef" }}>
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
                        <CardComponent />
                        <CardComponent />
                        <CardComponent />
                        <CardComponent />
                        <CardComponent />
                        <CardComponent />
                        <CardComponent />
                        <CardComponent />
                        <CardComponent />
                        <CardComponent />
                        <CardComponent />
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
    );
};

export default TypeProductPage;
