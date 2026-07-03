import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Button, Checkbox, Form, InputNumber } from "antd";
import classNames from "classnames/bind";
import styles from "./Order.module.scss";
import {
    DeleteOutlined,
    LeftOutlined,
    MinusOutlined,
    PlusOutlined,
} from "@ant-design/icons";
import ButtonComponent from "../../components/Button/Button";
import { convertPrice } from "../../utils";
import ModalComponent from "../../components/Modal";
import InputComponent from "../../components/Input";
import { useMutationHooks } from "../../hooks/userMutationHook";
import * as UserService from "../../services/UserService";
import * as message from "../../components/Message/Message";
import {
    decreaseAmount,
    increaseAmount,
    removeOrderProduct,
    removeAllOrderProduct,
    selectedOrder,
} from "../../redux/slides/orderSlide";
import Step from "../../components/Step/Step";
import { updateUser } from "../../redux/slides/userSlide";

const cx = classNames.bind(styles);

const OrderPage = () => {
    const navigate = useNavigate();
    const order = useSelector((state) => state.order);
    const user = useSelector((state) => state.user);
    const [isOpenModalUpdateInfo, setIsOpenUpdateInfo] = useState(false);
    const dispatch = useDispatch();
    const [listCheck, setListCheck] = useState([]);

    const [stateUserDetails, setStateUserDetails] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
    });

    // hàm kiểm tra thông tin user
    const isUserInfoComplete = (user) => {
        return (
            user?.name &&
            user?.email &&
            user?.phone &&
            user?.address &&
            user?.city
        );
    };

    const [detailForm] = Form.useForm();

    const onChange = (idProduct) => (e) => {
        if (e.target.checked) {
            setListCheck((prev) => [...prev, idProduct]);
        } else {
            setListCheck((prev) => prev.filter((id) => id !== idProduct));
        }
    };
    // console.log("listCheck:", listCheck);

    //  Handle

    const handleChangeDetails = (e) => {
        const { name, value } = e.target;
        setStateUserDetails((prev) => ({ ...prev, [name]: value }));
    };

    const handleChangeCount = (type, idProduct) => {
        if (type === "increase") {
            dispatch(increaseAmount({ idProduct }));
        } else {
            dispatch(decreaseAmount({ idProduct }));
        }
    };

    const handleDeletedOrder = (idProduct) => {
        dispatch(removeOrderProduct({ idProduct }));
        setListCheck((prev) => prev.filter((id) => id !== idProduct));
    };

    const handleAllDeletedOrder = () => {
        if (listCheck.length > 0) {
            dispatch(removeAllOrderProduct({ listChecked: listCheck }));
            setListCheck([]); // reset checkbox sau khi xóa
        }
    };

    const handleOnchangeCheckAll = (e) => {
        if (e.target.checked) {
            const newListCheck = (order?.orderItems || []).map(
                (item) => item.id || item.product,
            );
            setListCheck(newListCheck);
        } else {
            setListCheck([]);
        }
    };

    const handleAddCard = () => {
        if (!order.orderItemsSelected?.length) {
            message.error("Vui lòng chọn sản phẩm");
            return;
        }
        // Nếu đã đủ thông tin user → chuyển trang
        if (isUserInfoComplete(user)) {
            navigate("/payment"); // hoặc route bạn muốn
            return;
        }

        setIsOpenUpdateInfo(true);
        // Prefill dữ liệu user vào form
        detailForm.setFieldsValue({
            name: user?.name || "",
            email: user?.email || "",
            phone: user?.phone || "",
            address: user?.address || "",
            city: user?.city || "",
        });
    };

    const handleCancleUpdate = () => {
        setIsOpenUpdateInfo(false);
    };

    const mutationUpdate = useMutationHooks(({ id, token, ...data }) => {
        return UserService.updateUser(id, data, token);
    });

    const handleUpdateInfoUser = async () => {
        try {
            const values = await detailForm.validateFields();

            mutationUpdate.mutate(
                {
                    id: user?.id,
                    token: user.access_token,
                    ...values,
                },
                {
                    onSuccess: (res) => {
                        // UPDATE REDUX NGAY
                        dispatch(
                            updateUser({
                                ...res.data,
                                access_token: user.access_token,
                            }),
                        );

                        setIsOpenUpdateInfo(false);
                        detailForm.resetFields();
                        message.success("Cập nhật thông tin thành công");
                    },
                    onError: () => {
                        message.error("Cập nhật thất bại");
                    },
                },
            );
        } catch (error) {
            console.log("Form validation failed", error);
        }
    };

    const handleChangeAddress = () => {
        setIsOpenUpdateInfo(true);
        detailForm.setFieldsValue({
            name: user?.name || "",
            email: user?.email || "",
            phone: user?.phone || "",
            address: user?.address || "",
            city: user?.city || "",
        });
    };

    // Hook
    useEffect(() => {
        dispatch(selectedOrder({ listChecked: listCheck }));
    }, [dispatch, listCheck]);

    //  func calculate
    const priceMemo = useMemo(() => {
        const result = order?.orderItemsSelected?.reduce((total, cur) => {
            return total + cur.price * cur.amount;
        }, 0);
        return result;
    }, [order]);

    const priceDiscountMemo = useMemo(() => {
        const result = order?.orderItemsSelected?.reduce((total, cur) => {
            return total + cur.discount * cur.amount;
        }, 0);
        if (Number(result)) {
            return result;
        }
        return 0;
    }, [order]);

    const diliveryPriceMemo = useMemo(() => {
        if (priceMemo === 0) return 0;
        if (priceMemo < 1_000_000) {
            return 100_000;
        }
        if (priceMemo >= 5_000_000 && priceMemo <= 10_000_000) {
            return 300_000;
        }
        if (priceMemo > 10_000_000) {
            return 500_000;
        }
        // khoảng 1tr – dưới 5tr (chưa định nghĩa rõ)
        return 100_000;
    }, [priceMemo]);

    const totalPriceMemo = useMemo(() => {
        const result =
            priceMemo -
            (priceMemo * priceDiscountMemo) / 100 +
            diliveryPriceMemo;
        return result;
    }, [priceMemo, priceDiscountMemo, diliveryPriceMemo]);

    //   console.log("order:", order);

    return (
        <div className={cx("order-page")}>
            <div className={cx("order-container")}>
                <div className={cx("order-header")}>
                    <h2 className={cx("order-title")}>
                        <span
                            onClick={() => navigate("/")}
                            className={cx("back-icon")}
                        >
                            <LeftOutlined />
                        </span>
                        <span className={cx("cart-icon")}>🛒</span>
                        Giỏ hàng của bạn
                    </h2>
                    <p className={cx("order-subtitle")}>
                        {order?.orderItems?.length || 0} sản phẩm trong giỏ
                    </p>
                </div>
                <div className={cx("order-content")}>
                    <div className={cx("wrapper-left")}>
                        <div className={cx("wrapper-step")}>
                            <Step totalPrice={priceMemo} />
                        </div>
                        <div className={cx("wrapper-header")}>
                            <div className={cx("header-row")}>
                                <Checkbox
                                    onChange={handleOnchangeCheckAll}
                                    checked={
                                        listCheck.length ===
                                        order?.orderItems?.length
                                    }
                                >
                                    <span
                                        className={cx("header-checkbox-label")}
                                    >
                                        Tất cả ({order?.orderItems?.length} sản
                                        phẩm)
                                    </span>
                                </Checkbox>
                                <div className={cx("header-actions")}>
                                    <span>Đơn giá</span>
                                    <span>Số lượng</span>
                                    <span>Thành tiền</span>
                                    <DeleteOutlined
                                        className={cx("delete-action")}
                                        onClick={() => handleAllDeletedOrder()}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className={cx("wrapper-list-order")}>
                            {order?.orderItems?.length > 0 ? (
                                order?.orderItems?.map((order) => {
                                    const priceProduct = convertPrice(
                                        order?.price * order?.amount,
                                    );
                                    return (
                                        <div
                                            key={order.id || order.product}
                                            className={cx("wrapper-item-order")}
                                        >
                                            <div
                                                className={cx(
                                                    "order-item-left",
                                                )}
                                            >
                                                <Checkbox
                                                    onChange={onChange(
                                                        order?.id ||
                                                            order?.product,
                                                    )}
                                                    checked={listCheck.includes(
                                                        order?.id ||
                                                            order?.product,
                                                    )}
                                                />
                                                <div
                                                    className={cx(
                                                        "order-item-image",
                                                    )}
                                                >
                                                    <img
                                                        src={order?.image}
                                                        alt={order?.name}
                                                    />
                                                </div>
                                                <div
                                                    className={cx(
                                                        "order-item-info",
                                                    )}
                                                >
                                                    <div
                                                        className={cx(
                                                            "order-item-title",
                                                        )}
                                                    >
                                                        {order?.name}
                                                    </div>
                                                    <div
                                                        className={cx(
                                                            "order-item-variants",
                                                        )}
                                                    >
                                                        {order?.memory && (
                                                            <span
                                                                className={cx(
                                                                    "variant-pill",
                                                                )}
                                                            >
                                                                Bộ nhớ:{" "}
                                                                {order.memory}
                                                            </span>
                                                        )}
                                                        {order?.color && (
                                                            <span
                                                                className={cx(
                                                                    "variant-pill",
                                                                )}
                                                            >
                                                                Màu:{" "}
                                                                {order.color}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div
                                                className={cx(
                                                    "order-item-meta",
                                                )}
                                            >
                                                <span
                                                    className={cx(
                                                        "order-item-price",
                                                    )}
                                                >
                                                    {convertPrice(order?.price)}
                                                </span>
                                                <div
                                                    className={cx(
                                                        "wrapper-count-order",
                                                    )}
                                                >
                                                    <button
                                                        className={cx(
                                                            "btn-change-count",
                                                        )}
                                                        onClick={() =>
                                                            handleChangeCount(
                                                                "decrease",
                                                                order?.id ||
                                                                    order?.product,
                                                            )
                                                        }
                                                    >
                                                        <MinusOutlined
                                                            className={cx(
                                                                "icon-control",
                                                            )}
                                                        />
                                                    </button>
                                                    <InputNumber
                                                        className={cx("input")}
                                                        size="small"
                                                        value={order?.amount}
                                                        readOnly
                                                    />
                                                    <button
                                                        className={cx(
                                                            "btn-change-count",
                                                        )}
                                                        onClick={() =>
                                                            handleChangeCount(
                                                                "increase",
                                                                order?.id ||
                                                                    order?.product,
                                                            )
                                                        }
                                                    >
                                                        <PlusOutlined
                                                            className={cx(
                                                                "icon-control",
                                                            )}
                                                        />
                                                    </button>
                                                </div>
                                                <span
                                                    className={cx(
                                                        "order-item-total",
                                                    )}
                                                >
                                                    {priceProduct}
                                                </span>
                                                <DeleteOutlined
                                                    className={cx(
                                                        "order-item-delete",
                                                    )}
                                                    onClick={() =>
                                                        handleDeletedOrder(
                                                            order?.id ||
                                                                order?.product,
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className={cx("empty-cart")}>
                                    📭 Giỏ hàng của bạn đang trống
                                </div>
                            )}
                        </div>
                    </div>
                    <div className={cx("wrapper-right")}>
                        <div className={cx("right-panel")}>
                            <div className={cx("wrapper-info")}>
                                <div>
                                    <span>📍 Địa chỉ giao hàng</span>
                                    <div></div>
                                </div>
                                <div className={cx("address-row")}>
                                    <span className={cx("address-value")}>
                                        {`${user?.address || "Chưa cập nhật"} ${
                                            user?.city || ""
                                        }`.trim()}
                                    </span>
                                    <span
                                        className={cx("address-change")}
                                        onClick={handleChangeAddress}
                                    >
                                        Thay đổi
                                    </span>
                                </div>
                            </div>
                            <div className={cx("wrapper-info")}>
                                <div>
                                    <span>Tạm tính</span>
                                    <span>{convertPrice(priceMemo)}</span>
                                </div>
                                <div>
                                    <span>Giảm giá</span>
                                    <span className={cx("price-discount")}>
                                        {`${priceDiscountMemo} %`}
                                    </span>
                                </div>
                                <div>
                                    <span>Thuế</span>
                                    <span>0 ₫</span>
                                </div>
                                <div>
                                    <span>Phí giao hàng</span>
                                    <span>
                                        {convertPrice(diliveryPriceMemo)}
                                    </span>
                                </div>
                            </div>
                            <div className={cx("wrapper-total")}>
                                <span>Tổng tiền</span>
                                <div className={cx("order-summary-total")}>
                                    <span
                                        className={cx("order-summary-amount")}
                                    >
                                        {convertPrice(totalPriceMemo)}
                                    </span>
                                    <span className={cx("order-summary-note")}>
                                        (Đã bao gồm VAT nếu có)
                                    </span>
                                </div>
                            </div>
                        </div>
                        <ButtonComponent
                            onClick={() => handleAddCard()}
                            size={40}
                            textButton={"Tiếp tục thanh toán"}
                            className={cx("button-buy")}
                        ></ButtonComponent>
                    </div>
                </div>
            </div>
            <ModalComponent
                title="Cập nhật thông tin giao hàng"
                open={isOpenModalUpdateInfo}
                onCancel={handleCancleUpdate}
                onOk={handleUpdateInfoUser}
            >
                <Form
                    form={detailForm}
                    labelCol={{ span: 6 }}
                    wrapperCol={{ span: 18 }}
                >
                    {["name", "email", "phone", "address", "city"].map(
                        (field) => (
                            <Form.Item
                                key={field}
                                label={
                                    field === "name"
                                        ? "Họ tên"
                                        : field === "email"
                                          ? "Email"
                                          : field === "phone"
                                            ? "Điện thoại"
                                            : field === "address"
                                              ? "Địa chỉ"
                                              : "Thành phố"
                                }
                                name={field}
                                rules={[
                                    {
                                        required: true,
                                        message: `Vui lòng nhập ${field}`,
                                    },
                                ]}
                            >
                                <InputComponent
                                    name={field}
                                    value={stateUserDetails[field]}
                                    onChange={handleChangeDetails}
                                />
                            </Form.Item>
                        ),
                    )}
                </Form>
            </ModalComponent>
        </div>
    );
};

export default OrderPage;
