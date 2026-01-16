import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Button, Checkbox, Form, InputNumber } from "antd";
import classNames from "classnames/bind";
import styles from "./Order.module.scss";
import { DeleteOutlined, MinusOutlined, PlusOutlined } from "@ant-design/icons";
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
        // console.log(`checked = ${e.target.checked}`);
        // console.log("id", idProduct);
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
    };

    const handleAllDeletedOrder = () => {
        if (listCheck.length > 0) {
            dispatch(removeAllOrderProduct({ listChecked: listCheck }));
            setListCheck([]); // reset checkbox sau khi xóa
        }
    };

    const handleOnchangeCheckAll = (e) => {
        // console.log("checked all = ", e.target.checked);
        if (e.target.checked) {
            const newListCheck = [];
            order.orderItems.forEach((item) => {
                newListCheck.push(item.product);
            });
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
                            })
                        );

                        setIsOpenUpdateInfo(false);
                        detailForm.resetFields();
                        message.success("Cập nhật thông tin thành công");
                    },
                    onError: () => {
                        message.error("Cập nhật thất bại");
                    },
                }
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
    }, [listCheck]);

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
        <div
            style={{
                background: "#f5f7fa",
                width: "100%",
                minHeight: "100vh",
                paddingBottom: "40px",
            }}
        >
            <div
                style={{
                    maxWidth: "1350px",
                    margin: "0 auto",
                    paddingTop: "20px",
                }}
            >
                <div
                    style={{
                        marginBottom: "24px",
                    }}
                >
                    <h2
                        style={{
                            fontSize: "32px",
                            fontWeight: 700,
                            color: "#1a1a1a",
                            margin: 0,
                            marginBottom: "8px",
                        }}
                    >
                        🛒 Giỏ hàng của bạn
                    </h2>
                    <p
                        style={{
                            color: "#999",
                            fontSize: "14px",
                            margin: 0,
                        }}
                    >
                        {order?.orderItems?.length || 0} sản phẩm trong giỏ
                    </p>
                </div>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: "24px",
                    }}
                >
                    <div className={cx("wrapper-left")}>
                        <div className={cx("wrapper-step")}>
                            <Step totalPrice={priceMemo} />
                        </div>
                        <div className={cx("wrapper-header")}>
                            <span
                                style={{
                                    display: "inline-block",
                                    width: "390px",
                                }}
                            >
                                <Checkbox
                                    onChange={handleOnchangeCheckAll}
                                    checked={
                                        listCheck.length ===
                                        order?.orderItems?.length
                                    }
                                >
                                    <span
                                        style={{
                                            fontWeight: 500,
                                        }}
                                    >
                                        {" "}
                                        Tất cả ({order?.orderItems?.length} sản
                                        phẩm)
                                    </span>
                                </Checkbox>
                            </span>
                            <div
                                style={{
                                    flex: 1,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    paddingRight: "12px",
                                }}
                            >
                                <span>Đơn giá</span>
                                <span>Số lượng</span>
                                <span>Thành tiền</span>
                                <DeleteOutlined
                                    style={{
                                        cursor: "pointer",
                                        color: "var(--color-red)",
                                        fontSize: "16px",
                                        transition: "all 0.2s ease",
                                    }}
                                    onMouseEnter={(e) =>
                                        (e.target.style.transform =
                                            "scale(1.1)")
                                    }
                                    onMouseLeave={(e) =>
                                        (e.target.style.transform = "scale(1)")
                                    }
                                    onClick={() => handleAllDeletedOrder()}
                                />
                            </div>
                        </div>
                        <div className={cx("wrapper-list-order")}>
                            {order?.orderItems?.length > 0 ? (
                                order?.orderItems?.map((order) => {
                                    const priceProduct = convertPrice(
                                        order?.price * order?.amount
                                    );
                                    return (
                                        <div
                                            key={order.product}
                                            className={cx("wrapper-item-order")}
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 18,
                                                }}
                                            >
                                                <Checkbox
                                                    onChange={onChange(
                                                        order?.product
                                                    )}
                                                    checked={listCheck.includes(
                                                        order?.product
                                                    )}
                                                ></Checkbox>
                                                <img
                                                    src={order?.image}
                                                    style={{
                                                        width: "77px",
                                                        height: "79px",
                                                        objectFit: "cover",
                                                        borderRadius: "8px",
                                                        border: "1px solid #eee",
                                                        transition:
                                                            "all 0.3s ease",
                                                        cursor: "pointer",
                                                    }}
                                                    onMouseEnter={(e) =>
                                                        (e.target.style.transform =
                                                            "scale(1.05)")
                                                    }
                                                    onMouseLeave={(e) =>
                                                        (e.target.style.transform =
                                                            "scale(1)")
                                                    }
                                                />
                                                <div
                                                    style={{
                                                        width: 260,
                                                        overflow: "hidden",
                                                        textOverflow:
                                                            "ellipsis",
                                                        whiteSpace: "nowrap",
                                                        fontSize: "14px",
                                                        fontWeight: 500,
                                                        color: "#1a1a1a",
                                                    }}
                                                >
                                                    {order?.name}
                                                </div>
                                            </div>
                                            <div
                                                style={{
                                                    flex: 1,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent:
                                                        "space-between",
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        fontSize: "14px",
                                                        color: "#666",
                                                        fontWeight: 500,
                                                    }}
                                                >
                                                    {convertPrice(order?.price)}
                                                </span>
                                                <div
                                                    className={cx(
                                                        "wrapper-count-order"
                                                    )}
                                                >
                                                    <button
                                                        className={cx(
                                                            "btn-change-count"
                                                        )}
                                                        onClick={() =>
                                                            handleChangeCount(
                                                                "decrease",
                                                                order?.product
                                                            )
                                                        }
                                                    >
                                                        <MinusOutlined
                                                            style={{
                                                                color: "#666",
                                                                fontSize:
                                                                    "12px",
                                                            }}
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
                                                            "btn-change-count"
                                                        )}
                                                        onClick={() =>
                                                            handleChangeCount(
                                                                "increase",
                                                                order?.product
                                                            )
                                                        }
                                                    >
                                                        <PlusOutlined
                                                            style={{
                                                                color: "#666",
                                                                fontSize:
                                                                    "12px",
                                                            }}
                                                        />
                                                    </button>
                                                </div>
                                                <span
                                                    style={{
                                                        color: "var(--color-red)",
                                                        fontSize: "15px",
                                                        fontWeight: 600,
                                                        minWidth: "70px",
                                                        textAlign: "right",
                                                    }}
                                                >
                                                    {priceProduct}
                                                </span>
                                                <DeleteOutlined
                                                    style={{
                                                        cursor: "pointer",
                                                        color: "#999",
                                                        fontSize: "16px",
                                                        transition:
                                                            "all 0.2s ease",
                                                        marginLeft: "12px",
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.color =
                                                            "var(--color-red)";
                                                        e.target.style.transform =
                                                            "scale(1.2)";
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.color =
                                                            "#999";
                                                        e.target.style.transform =
                                                            "scale(1)";
                                                    }}
                                                    onClick={() =>
                                                        handleDeletedOrder(
                                                            order?.product
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div
                                    style={{
                                        padding: "40px 20px",
                                        textAlign: "center",
                                        color: "#999",
                                        fontSize: "16px",
                                    }}
                                >
                                    📭 Giỏ hàng của bạn đang trống
                                </div>
                            )}
                        </div>
                    </div>
                    <div className={cx("wrapper-right")}>
                        <div
                            style={{
                                width: "100%",
                            }}
                        >
                            <div className={cx("wrapper-info")}>
                                <div>
                                    <span>📍 Địa chỉ giao hàng</span>
                                    <div></div>
                                </div>
                                <div
                                    style={{
                                        marginTop: "10px",
                                        fontSize: "13px",
                                    }}
                                >
                                    <span
                                        style={{
                                            fontWeight: "600",
                                            color: "#1a1a1a",
                                        }}
                                    >
                                        {`${user?.address || "Chưa cập nhật"} ${
                                            user?.city || ""
                                        }`.trim()}
                                    </span>
                                    <span
                                        onClick={handleChangeAddress}
                                        style={{
                                            color: "var(--color-red)",
                                            cursor: "pointer",
                                            fontWeight: 500,
                                            marginLeft: "12px",
                                            transition: "all 0.2s ease",
                                        }}
                                        onMouseEnter={(e) =>
                                            (e.target.style.textDecoration =
                                                "underline")
                                        }
                                        onMouseLeave={(e) =>
                                            (e.target.style.textDecoration =
                                                "none")
                                        }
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
                                    <span
                                        style={{
                                            color: "var(--color-red)",
                                        }}
                                    >{`${priceDiscountMemo} %`}</span>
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
                                <span
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "flex-end",
                                    }}
                                >
                                    <span
                                        style={{
                                            color: "var(--color-red)",
                                            fontSize: "26px",
                                            fontWeight: 700,
                                        }}
                                    >
                                        {convertPrice(totalPriceMemo)}
                                    </span>
                                    <span
                                        style={{
                                            color: "#999",
                                            fontSize: "12px",
                                            marginTop: "4px",
                                        }}
                                    >
                                        (Đã bao gồm VAT nếu có)
                                    </span>
                                </span>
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
                                    style={{
                                        borderRadius: "8px",
                                    }}
                                />
                            </Form.Item>
                        )
                    )}
                </Form>
            </ModalComponent>
        </div>
    );
};

export default OrderPage;
