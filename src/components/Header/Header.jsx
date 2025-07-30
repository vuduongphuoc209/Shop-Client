import { Badge, Col, Row } from "antd";
import classNames from "classnames/bind";
import styles from "./Header.module.scss";
import {
    UserOutlined,
    CaretDownOutlined,
    ShoppingCartOutlined,
} from "@ant-design/icons";
import { Logo } from "@/assets/images/svg/index.jsx";
import ButtonInputSearch from "@/components/ButtonInputSearch";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const cx = classNames.bind(styles);

const HeaderComponent = () => {
    const navigate = useNavigate();
    const user = useSelector((state) => state.user);
    const handleLogin = () => {
        navigate("/sign-in");
    };
    console.log("user", user);

    return (
        <div>
            <Row className={cx("wrapper")} gutter={16}>
                <Col span={6}>
                    <span className={cx("wrapper-text")}>
                        <Logo />
                    </span>
                </Col>
                <Col span={12}>
                    <ButtonInputSearch
                        size="large"
                        textButton="Search"
                        placeholder="Search for products, brands and more"
                    />
                </Col>
                <Col span={6} className={cx("wrapper-col--account")}>
                    <div className={cx("wrapper-account")}>
                        <UserOutlined className={cx("wrapper-account--icon")} />
                        {user?.name ? (
                            <div>{user.name}</div>
                        ) : (
                            <div
                                onClick={handleLogin}
                                style={{ cursor: "pointer" }}
                            >
                                <span>Login / Register</span>
                                <div>
                                    <span>Account</span>
                                    <CaretDownOutlined />
                                </div>
                            </div>
                        )}
                    </div>
                    <div>
                        <Badge count={4} size="'small">
                            <ShoppingCartOutlined
                                className={cx("wrapper-account--icon")}
                            />
                        </Badge>
                        <span>Cart</span>
                    </div>
                </Col>
            </Row>
        </div>
    );
};

export default HeaderComponent;
