import React, { useEffect, useState } from "react";
import { Badge, Col, Popover, Row } from "antd";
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
import { useDispatch, useSelector } from "react-redux";
import * as UserService from "../../services/UserService";
import { resetUser } from "../../redux/slides/userSlide";
import Loading from "../Loading/Loading";
import { searchProduct } from "../../redux/slides/productSlide";

const cx = classNames.bind(styles);

const HeaderComponent = ({ isHiddenCart = false, isHiddenSearch = false }) => {
    const navigate = useNavigate();
    const user = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const [isPending, setIsPending] = useState(false);
    const [userAvatar, setUserAvatar] = useState("");

    // Tách riêng 2 state để không bị xung đột giữa 2 giao diện
    const [isOpenPopup, setIsOpenPopup] = useState(false);
    const [isOpenPopupMobile, setIsOpenPopupMobile] = useState(false);

    const order = useSelector((state) => state.order);

    const handleLogin = () => navigate("/sign-in");
    const handleHome = () => navigate("/");

    const handleCartClick = () => {
        if (!user?.access_token) navigate("/sign-in");
        else navigate("/order");
    };

    const handleLogout = async () => {
        if (isPending) return;
        setIsPending(true);
        try {
            await UserService.logoutUser();
        } catch (e) {
            console.error(e);
        } finally {
            localStorage.removeItem("access_token");
            localStorage.removeItem("persist:root");
            dispatch(resetUser());
            setIsPending(false);
            navigate("/");
        }
    };

    useEffect(() => {
        setUserAvatar(user?.avatar);
    }, [user?.avatar]);

    // Hàm điều hướng dùng chung cho cả 2 menu
    const handleClickNavigate = (type) => {
        if (type === "profile") navigate("/profile-user");
        else if (type === "admin") navigate("/system/admin");
        else if (type === "my-order") navigate("/my-order");
        else handleLogout();

        // Đóng cả 2 popup sau khi click menu item
        setIsOpenPopup(false);
        setIsOpenPopupMobile(false);
    };

    const content = (
        <div className={cx("wrapper-content")}>
            <p
                className={cx("wrapper-content-text")}
                onClick={() => handleClickNavigate("profile")}
            >
                Thông tin người dùng
            </p>
            {user?.isAdmin && (
                <p
                    className={cx("wrapper-content-text")}
                    onClick={() => handleClickNavigate("admin")}
                >
                    Quản lí hệ thống
                </p>
            )}
            <p
                className={cx("wrapper-content-text")}
                onClick={() => handleClickNavigate("my-order")}
            >
                Đơn hàng của tôi
            </p>
            <p
                className={cx("wrapper-content-logout")}
                onClick={() => handleClickNavigate("logout")}
            >
                Đăng xuất
            </p>
        </div>
    );

    const onSearch = (e) => {
        dispatch(searchProduct(e.target.value));
    };

    return (
        <div className={cx("header-container")}>
            {/* --- DESKTOP LAYOUT --- */}
            <Row className={cx("wrapper", "wrapper-desktop")} gutter={16}>
                <Col
                    span={4}
                    onClick={handleHome}
                    className={cx("wrapper-logo")}
                >
                    <Logo />
                </Col>
                {!isHiddenSearch && (
                    <Col span={12}>
                        <ButtonInputSearch
                            size="large"
                            placeholder="Tìm kiếm sản phầm ở đây nhé ..."
                            onChange={onSearch}
                        />
                    </Col>
                )}
                <Col span={6} className={cx("wrapper-col--account")}>
                    <Loading isLoading={isPending}>
                        <div className={cx("wrapper-account")}>
                            {userAvatar ? (
                                <img
                                    src={userAvatar}
                                    alt="avatar"
                                    style={{
                                        height: "30px",
                                        width: "30px",
                                        borderRadius: "50%",
                                        objectFit: "cover",
                                    }}
                                />
                            ) : (
                                <UserOutlined
                                    className={cx("wrapper-account--icon")}
                                />
                            )}
                            {user?.access_token ? (
                                <Popover
                                    content={content}
                                    trigger="click"
                                    open={isOpenPopup}
                                    onOpenChange={(v) => setIsOpenPopup(v)}
                                    placement="bottomRight"
                                >
                                    <div style={{ cursor: "pointer" }}>
                                        {user?.name || user?.email}
                                    </div>
                                </Popover>
                            ) : (
                                <div
                                    onClick={handleLogin}
                                    style={{ cursor: "pointer" }}
                                >
                                    <span>Login / Register</span>
                                    <div>
                                        <span>Account</span>{" "}
                                        <CaretDownOutlined />
                                    </div>
                                </div>
                            )}
                        </div>
                    </Loading>
                    {!isHiddenCart && (
                        <div
                            onClick={handleCartClick}
                            style={{ cursor: "pointer" }}
                        >
                            <Badge
                                count={order?.orderItems?.length}
                                size="small"
                            >
                                <ShoppingCartOutlined
                                    className={cx("wrapper-account--icon")}
                                />
                            </Badge>
                            <span>Cart</span>
                        </div>
                    )}
                </Col>
            </Row>

            {/* --- MOBILE TOP (Logo + Search) --- */}
            <div className={cx("wrapper-mobile")}>
                <Row className={cx("wrapper", "wrapper-top")} gutter={16}>
                    <Col
                        span={3}
                        onClick={handleHome}
                        className={cx("wrapper-logo")}
                    >
                        <Logo />
                    </Col>
                    {!isHiddenSearch && (
                        <Col span={20}>
                            <ButtonInputSearch
                                size="large"
                                placeholder="Search..."
                                onChange={onSearch}
                            />
                        </Col>
                    )}
                </Row>
            </div>

            {/* --- MOBILE BOTTOM NAV --- */}
            {(!isHiddenCart || user?.access_token) && (
                <div className={cx("bottom-nav")}>
                    <div className={cx("wrapper-col--account")}>
                        <Loading isLoading={isPending}>
                            <div className={cx("wrapper-account")}>
                                {userAvatar ? (
                                    <img
                                        src={userAvatar}
                                        alt="avatar"
                                        style={{
                                            height: "24px",
                                            width: "24px",
                                            borderRadius: "50%",
                                        }}
                                    />
                                ) : (
                                    <UserOutlined
                                        className={cx("wrapper-account--icon")}
                                    />
                                )}
                                {user?.access_token ? (
                                    <Popover
                                        content={content}
                                        trigger="click"
                                        open={isOpenPopupMobile}
                                        onOpenChange={(v) =>
                                            setIsOpenPopupMobile(v)
                                        }
                                        placement="topRight"
                                        // KHÔNG dùng getPopupContainer ở đây để tránh bị cắt bởi Bottom Nav
                                        overlayStyle={{ zIndex: 2000 }}
                                    >
                                        <div
                                            style={{
                                                cursor: "pointer",
                                                fontSize: "12px",
                                            }}
                                        >
                                            {user?.name || user?.email}
                                        </div>
                                    </Popover>
                                ) : (
                                    <div onClick={handleLogin}>
                                        <span>Login</span>
                                    </div>
                                )}
                            </div>
                        </Loading>

                        {!isHiddenCart && (
                            <div
                                onClick={handleCartClick}
                                className={cx("wrapper-cart")}
                            >
                                <Badge
                                    count={order?.orderItems?.length}
                                    size="small"
                                >
                                    <ShoppingCartOutlined
                                        className={cx("wrapper-account--icon")}
                                    />
                                </Badge>
                                <span>Cart</span>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default HeaderComponent;
