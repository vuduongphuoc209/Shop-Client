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
    const [userName, setUserName] = useState("");
    const [userAvatar, setUserAvatar] = useState("");
    const [search, setSearch] = useState("");
    const [isOpenPopup, setIsOpenPopup] = useState(false);
    const order = useSelector((state) => state.order);

    const handleLogin = () => {
        navigate("/sign-in");
    };
    // console.log("user", user);
    const handleHome = () => {
        navigate("/");
    };

    const handleCartClick = () => {
        if (!user?.access_token) {
            navigate("/sign-in");
        } else {
            navigate("/order");
        }
    };

    const handleLogout = async () => {
        if (isPending) return;
        setIsPending(true);
        try {
            await UserService.logoutUser(); // gọi API xoá cookie (với credentials)
        } catch (e) {
            console.error(e);
            // vẫn tiếp tục dọn local cho chắc
        } finally {
            // DỌN SẠCH CLIENT
            localStorage.removeItem("access_token"); // QUAN TRỌNG: bạn đang lưu token tại đây
            localStorage.removeItem("persist:root"); // nếu dùng redux-persist

            dispatch(resetUser());

            setIsPending(false);

            navigate("/");
        }
    };

    useEffect(() => {
        setIsPending(true);
        setUserName(user?.name);
        setUserAvatar(user?.avatar);
        setIsPending(false);
    }, [user?.name, user?.avatar]);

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
                Don hang cua toi
            </p>
            <p
                className={cx("wrapper-content-logout")}
                onClick={() => handleClickNavigate()}
            >
                Đăng xuất
            </p>
        </div>
    );

    const handleClickNavigate = (type) => {
        if (type === "profile") {
            navigate("/profile-user");
        } else if (type === "admin") {
            navigate("/system/admin");
        } else if (type === "my-order") {
            navigate("/my-order");
        } else {
            handleLogout();
        }
        setIsOpenPopup(false);
    };
    // console.log("user", userName?.length ? userName : user?.email);
    const onSearch = (e) => {
        setSearch(e.target.value);
        dispatch(searchProduct(e.target.value));
    };
    return (
        <div>
            <Row
                style={{
                    justifyContent:
                        isHiddenSearch && isHiddenCart
                            ? "space-between"
                            : "unset",
                }}
                className={cx("wrapper")}
                gutter={16}
            >
                <Col
                    span={6}
                    onClick={handleHome}
                    className={cx("wrapper-logo")}
                >
                    <span className={cx("wrapper-text")}>
                        <Logo />
                    </span>
                </Col>
                {!isHiddenSearch && (
                    <Col span={12}>
                        <ButtonInputSearch
                            size="large"
                            placeholder="Search for products, brands and more"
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
                                    alt="user-avatar"
                                    style={{
                                        height: "30px",
                                        width: "30px",
                                        borderRadius: "50%",
                                        objectFit: "cover",
                                    }}
                                ></img>
                            ) : (
                                <UserOutlined
                                    className={cx("wrapper-account--icon")}
                                />
                            )}
                            {user?.access_token ? (
                                <>
                                    <Popover
                                        align={{ offset: [0, -25] }}
                                        content={content}
                                        trigger="click"
                                        open={isOpenPopup}
                                    >
                                        <div
                                            onClick={() =>
                                                setIsOpenPopup((prev) => !prev)
                                            }
                                        >
                                            {user?.name?.length
                                                ? user?.name
                                                : user?.email}
                                        </div>
                                    </Popover>
                                </>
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
                    </Loading>
                    {!isHiddenCart && (
                        <div
                            onClick={() => handleCartClick()}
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
        </div>
    );
};

export default HeaderComponent;
