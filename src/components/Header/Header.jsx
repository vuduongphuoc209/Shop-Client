import React, { useEffect, useState } from "react";
import { Badge, Col, Popover, Row } from "antd";
import classNames from "classnames/bind";
import styles from "./Header.module.scss";
import {
  UserOutlined,
  ShoppingCartOutlined,
  HomeOutlined,
  SearchOutlined,
  MenuOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { Logo1, Logo2 } from "@/assets/images/svg/index.jsx";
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
  const [isSearchPanelOpen, setIsSearchPanelOpen] = useState(false);
  const [isMenuPanelOpen, setIsMenuPanelOpen] = useState(false);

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
      // Set lastActive to null when logout
      if (user?.id && user?.access_token) {
        await UserService.updateLastActive(user.id, user.access_token, null);
      }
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
    else if (type === "support") navigate("/supportPage");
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
      <a href="/supportPage">
        <p className={cx("wrapper-content-text", "text-support")}>→ Hỗ trợ</p>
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
            <div onClick={handleHome} className={cx("wrapper-logo")}>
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
                {user?.access_token ? (
                  <Popover
                    content={content}
                    trigger="click"
                    open={isOpenPopup}
                    onOpenChange={(v) => setIsOpenPopup(v)}
                    placement="bottomRight"
                  >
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
                      <div className={cx("action-text")}>
                        <span className={cx("text-title")}>Tài khoản</span>
                        <span className={cx("text-sub")}>
                          {user?.name || user?.email}
                        </span>
                      </div>
                    </div>
                  </Popover>
                ) : (
                  <div onClick={handleLogin} className={cx("action-item")}>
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
                    <div className={cx("action-text")}>
                      <span className={cx("text-title")}>Đăng nhập</span>
                      <span className={cx("text-sub")}>Đăng ký</span>
                    </div>
                  </div>
                )}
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
                    <span className={cx("text-title")}>Giỏ hàng</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* --- MOBILE HEADER (Menu - Logo - Search) --- */}
        <div className={cx("wrapper-mobile")}>
          {/* Nút Menu bên trái */}
          <div
            className={cx("mobile-menu-btn")}
            onClick={() => setIsMenuPanelOpen(true)}
          >
            <MenuOutlined className={cx("mobile-icon")} />
          </div>

          {/* Logo ở giữa */}
          <div onClick={handleHome} className={cx("wrapper-logo-mobile")}>
            <Logo2 />
          </div>

          {/* Nút Search bên phải */}
          {!isHiddenSearch && (
            <div
              className={cx("mobile-search-btn")}
              onClick={() => setIsSearchPanelOpen(true)}
            >
              <SearchOutlined className={cx("mobile-icon")} />
            </div>
          )}
        </div>
      </div>

      {/* --- MOBILE SEARCH PANEL --- */}
      {isSearchPanelOpen && (
        <div className={cx("search-panel")}>
          <div className={cx("search-panel-content")}>
            <ButtonInputSearch
              size="large"
              placeholder="Bạn đang tìm gì hôm nay?"
              onChange={onSearch}
              className={cx("search-input-custom")}
              autoFocus
            />
            <div
              className={cx("search-panel-close")}
              onClick={() => setIsSearchPanelOpen(false)}
            >
              <CloseOutlined />
            </div>
          </div>
        </div>
      )}

      {/* --- MOBILE MENU PANEL OVERLAY --- */}
      {isMenuPanelOpen && (
        <div
          className={cx("menu-panel-overlay")}
          onClick={() => setIsMenuPanelOpen(false)}
        >
          <div
            className={cx("menu-panel")}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={cx("menu-panel-header")}>
              <div className={cx("menu-panel-title")}>Menu</div>
              <div
                className={cx("menu-panel-close")}
                onClick={() => setIsMenuPanelOpen(false)}
              >
                <CloseOutlined />
              </div>
            </div>
            <div className={cx("menu-panel-content")}>
              {/* Account Section */}
              <Loading isLoading={isPending}>
                <div className={cx("menu-section")}>
                  <div className={cx("menu-section-title")}>Tài khoản</div>
                  {user?.access_token ? (
                    <div className={cx("menu-user-info")}>
                      {userAvatar ? (
                        <img
                          src={userAvatar}
                          alt="avatar"
                          className={cx("menu-avatar")}
                        />
                      ) : (
                        <div className={cx("menu-avatar-placeholder")}>
                          <UserOutlined />
                        </div>
                      )}
                      <div className={cx("menu-user-name")}>
                        {user?.name || user?.email}
                      </div>
                    </div>
                  ) : (
                    <div className={cx("menu-login-btn")} onClick={handleLogin}>
                      <UserOutlined />
                      <span>Đăng nhập / Đăng ký</span>
                    </div>
                  )}
                </div>

                {/* Account Actions */}
                {user?.access_token && (
                  <div className={cx("menu-section")}>
                    <div
                      className={cx("menu-action-item")}
                      onClick={() => handleClickNavigate("profile")}
                    >
                      <UserOutlined />
                      <span>Thông tin tài khoản</span>
                    </div>
                    {user?.isAdmin && (
                      <div
                        className={cx("menu-action-item")}
                        onClick={() => handleClickNavigate("admin")}
                      >
                        <UserOutlined />
                        <span>Quản lý hệ thống</span>
                      </div>
                    )}
                    <div
                      className={cx("menu-action-item")}
                      onClick={() => handleClickNavigate("my-order")}
                    >
                      <ShoppingCartOutlined />
                      <span>Đơn hàng của tôi</span>
                    </div>
                    <a href="#support">
                      <div className={cx("menu-action-item")}>
                        <span>→ Hỗ trợ</span>
                      </div>
                    </a>
                    <div
                      className={cx("menu-action-item", "menu-logout")}
                      onClick={() => handleClickNavigate("logout")}
                    >
                      <span>Đăng xuất</span>
                    </div>
                  </div>
                )}
              </Loading>

              {/* Cart Section */}
              {!isHiddenCart && (
                <div className={cx("menu-section")}>
                  <div className={cx("menu-section-title")}>Giỏ hàng</div>
                  <div
                    className={cx("menu-cart-item")}
                    onClick={handleCartClick}
                  >
                    <Badge
                      count={order?.orderItems?.length}
                      size="small"
                      offset={[5, 0]}
                    >
                      <ShoppingCartOutlined className={cx("menu-cart-icon")} />
                    </Badge>
                    <span>{order?.orderItems?.length || 0} sản phẩm</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Spacer để nội dung không bị Header đè lên */}
      <div className={cx("header-spacer")}></div>
    </>
  );
};

export default HeaderComponent;
