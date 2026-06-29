import React, { useEffect, useState } from "react";
import { Badge, Col, Popover, Row } from "antd";
import classNames from "classnames/bind";
import styles from "./Header.module.scss";
import {
    UserOutlined,
    ShoppingCartOutlined,
    HomeOutlined,
    SearchOutlined,
} from "@ant-design/icons";
import { Logo1 } from "@/assets/images/svg/index.jsx";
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

    const handleClickNavigate = (type) => {
        if (type === "profile") navigate("/profile-user");
        else if (type === "admin") navigate("/system/admin");
        else if (type === "my-order") navigate("/my-order");
        else handleLogout();

        setIsOpenPopup(false);
        setIsOpenPopupMobile(false);
    };

    const content = (
        <div className={cx("wrapper-content")}>
            <p
                className={cx("wrapper-content-text", "text-profile")}
                onClick={() => handleClickNavigate("profile")}
            >
                Thông tin tài khoản
            </p>
            {user?.isAdmin && (
                <p
                    className={cx("wrapper-content-text", "text-admin")}
                    onClick={() => handleClickNavigate("admin")}
                >
                    Quản lý hệ thống
                </p>
            )}
            <p
                className={cx("wrapper-content-text", "text-order")}
                onClick={() => handleClickNavigate("my-order")}
            >
                Đơn hàng của tôi
            </p>
            <a href="#support">
                <p className={cx("wrapper-content-text", "text-support")}>
                    → Hỗ trợ
                </p>
            </a>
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
        <>
            <div className={cx("header-container")}>
                {/* --- DESKTOP LAYOUT --- */}
                <div className={cx("wrapper-desktop")}>
                    <div className={cx("container-inner")}>
                        <div
                            onClick={handleHome}
                            className={cx("wrapper-logo")}
                        >
                            <Logo1 />
                        </div>

                        {!isHiddenSearch && (
                            <div className={cx("wrapper-search")}>
                                <ButtonInputSearch
                                    size="large"
                                    placeholder="Bạn đang tìm gì hôm nay?"
                                    onChange={onSearch}
                                    className={cx("search-input-custom")}
                                />
                            </div>
                        )}

                        <div className={cx("wrapper-actions")}>
                            <Loading isLoading={isPending}>
                                <div className={cx("action-item")}>
                                    {userAvatar ? (
                                        <img
                                            src={userAvatar}
                                            alt="avatar"
                                            className={cx("avatar-img")}
                                        />
                                    ) : (
                                        <div className={cx("icon-circle")}>
                                            <UserOutlined />
                                        </div>
                                    )}
                                    {user?.access_token ? (
                                        <Popover
                                            content={content}
                                            trigger="click"
                                            open={isOpenPopup}
                                            onOpenChange={(v) =>
                                                setIsOpenPopup(v)
                                            }
                                            placement="bottomRight"
                                        >
                                            <div className={cx("action-text")}>
                                                <span
                                                    className={cx("text-title")}
                                                >
                                                    Tài khoản
                                                </span>
                                                <span
                                                    className={cx("text-sub")}
                                                >
                                                    {user?.name || user?.email}
                                                </span>
                                            </div>
                                        </Popover>
                                    ) : (
                                        <div
                                            onClick={handleLogin}
                                            className={cx("action-text")}
                                        >
                                            <span className={cx("text-title")}>
                                                Đăng nhập
                                            </span>
                                            <span className={cx("text-sub")}>
                                                Đăng ký
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </Loading>

                            {!isHiddenCart && (
                                <div
                                    onClick={handleCartClick}
                                    className={cx("action-item", "cart-item")}
                                >
                                    <Badge
                                        count={order?.orderItems?.length}
                                        size="small"
                                        offset={[-2, 2]}
                                    >
                                        <div className={cx("icon-circle")}>
                                            <ShoppingCartOutlined />
                                        </div>
                                    </Badge>
                                    <div className={cx("action-text")}>
                                        <span className={cx("text-title")}>
                                            Giỏ hàng
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- MOBILE TOP (Logo + Search nằm ngang hàng) --- */}
                <div className={cx("wrapper-mobile")}>
                    <div
                        onClick={handleHome}
                        className={cx("wrapper-logo-mobile")}
                    >
                        <Logo1 />
                    </div>

                    {!isHiddenSearch && (
                        <div className={cx("mobile-search-bar")}>
                            <ButtonInputSearch
                                size="large"
                                placeholder="Tìm kiếm sản phẩm..."
                                onChange={onSearch}
                                className={cx("search-input-custom")}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* --- MOBILE BOTTOM NAV (App-like experience) --- */}
            <div className={cx("bottom-nav")}>
                <div className={cx("bottom-nav-inner")}>
                    {/* 1. Nút Tài Khoản (Đã thay thế vị trí của Trang chủ) */}
                    <div className={cx("nav-item-wrapper")}>
                        <Loading isLoading={isPending}>
                            <div className={cx("nav-item")}>
                                {user?.access_token ? (
                                    <Popover
                                        content={content}
                                        trigger="click"
                                        open={isOpenPopupMobile}
                                        onOpenChange={(v) =>
                                            setIsOpenPopupMobile(v)
                                        }
                                        placement="top" // Chỉnh lại để popup bật thẳng lên trên
                                        overlayStyle={{ zIndex: 2000 }}
                                    >
                                        <div className={cx("nav-item-content")}>
                                            {userAvatar ? (
                                                <img
                                                    src={userAvatar}
                                                    alt="avatar"
                                                    className={cx("nav-avatar")}
                                                />
                                            ) : (
                                                <UserOutlined
                                                    className={cx("nav-icon")}
                                                />
                                            )}
                                            <span>Tài khoản</span>
                                        </div>
                                    </Popover>
                                ) : (
                                    <div
                                        className={cx("nav-item-content")}
                                        onClick={handleLogin}
                                    >
                                        <UserOutlined
                                            className={cx("nav-icon")}
                                        />
                                        <span>Đăng nhập</span>
                                    </div>
                                )}
                            </div>
                        </Loading>
                    </div>

                    {/* 2. Nút Giỏ Hàng */}
                    {!isHiddenCart && (
                        <div
                            className={cx("nav-item-wrapper")}
                            onClick={handleCartClick}
                        >
                            <div className={cx("nav-item")}>
                                <div className={cx("nav-item-content")}>
                                    <Badge
                                        count={order?.orderItems?.length}
                                        size="small"
                                        offset={[5, 0]}
                                    >
                                        <ShoppingCartOutlined
                                            className={cx("nav-icon")}
                                        />
                                    </Badge>
                                    <span>Giỏ hàng</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Spacer để nội dung không bị Header đè lên */}
            <div className={cx("header-spacer")}></div>
        </>
    );
};

export default HeaderComponent;
