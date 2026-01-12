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
        console.log("checked all = ", e.target.checked);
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
                background: "#f5f5fa",
                width: "100%",
                height: "100vh",
            }}
        >
            <div
                style={{
                    height: "100%",
                    width: "100%",
                    margin: "0 auto",
                }}
            >
                <h3>Giỏ hàng</h3>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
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
                                    <span>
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
                                }}
                            >
                                <span>Đơn giá</span>
                                <span>Số lượng</span>
                                <span>Thành tiền</span>
                                <DeleteOutlined
                                    style={{
                                        cursor: "pointer",
                                    }}
                                    onClick={() => handleAllDeletedOrder()}
                                />
                            </div>
                        </div>
                        <div className={cx("wrapper-list-order")}>
                            {order?.orderItems?.map((order) => {
                                const priceProduct = convertPrice(
                                    order?.price * order?.amount
                                );
                                // console.log("map", order);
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
                                                }}
                                            />
                                            <div
                                                style={{
                                                    width: 260,
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap",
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
                                                justifyContent: "space-between",
                                            }}
                                        >
                                            <span>
                                                <span
                                                    style={{
                                                        fontSize: "13px",
                                                        color: "#242424",
                                                    }}
                                                >
                                                    {convertPrice(order?.price)}
                                                </span>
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
                                                            color: "#000",
                                                            fontSize: "10px",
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
                                                            color: "#000",
                                                            fontSize: "10px",
                                                        }}
                                                    />
                                                </button>
                                            </div>
                                            <span
                                                style={{
                                                    color: "rgb(255, 66, 78)",
                                                    fontSize: "13px",
                                                    fontWeight: 500,
                                                }}
                                            >
                                                {priceProduct}
                                            </span>
                                            <DeleteOutlined
                                                style={{
                                                    cursor: "pointer",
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
                            })}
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
                                    <span>Dia chi:</span>
                                    <span
                                        style={{
                                            fontWeight: "bold",
                                            padding: "0 5px",
                                        }}
                                    >{`${user?.address} ${user?.city}`}</span>
                                    <span
                                        onClick={handleChangeAddress}
                                        style={{
                                            color: "blue",
                                            cursor: "pointer",
                                        }}
                                    >
                                        Thay doi
                                    </span>
                                </div>
                            </div>
                            <div className={cx("wrapper-info")}>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                    }}
                                >
                                    <span>Tạm tính</span>
                                    <span
                                        style={{
                                            color: "#000",
                                            fontSize: "14px",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        {convertPrice(priceMemo)}
                                    </span>
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                    }}
                                >
                                    <span>Giảm giá</span>
                                    <span
                                        style={{
                                            color: "#000",
                                            fontSize: "14px",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        {`${priceDiscountMemo} %`}
                                    </span>
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                    }}
                                >
                                    <span>Thuế</span>
                                    <span
                                        style={{
                                            color: "#000",
                                            fontSize: "14px",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        0
                                    </span>
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                    }}
                                >
                                    <span>Phí giao hàng</span>
                                    <span
                                        style={{
                                            color: "#000",
                                            fontSize: "14px",
                                            fontWeight: "bold",
                                        }}
                                    >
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
                                    }}
                                >
                                    <span
                                        style={{
                                            color: "rgb(254, 56, 52)",
                                            fontSize: "24px",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        {convertPrice(totalPriceMemo)}
                                    </span>
                                    <span
                                        style={{
                                            color: "#000",
                                            fontSize: "11px",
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
                            textButton={"Mua hàng"}
                            className={cx("button-buy")}
                        ></ButtonComponent>
                    </div>
                </div>
            </div>
            <ModalComponent
                title="Cap nhat thong tin nguoi dung"
                open={isOpenModalUpdateInfo}
                onCancel={handleCancleUpdate}
                onOk={handleUpdateInfoUser}
            >
                <Form
                    form={detailForm}
                    labelCol={{ span: 3 }}
                    wrapperCol={{ span: 22 }}
                >
                    {["name", "email", "phone", "address", "city"].map(
                        (field) => (
                            <Form.Item
                                key={field}
                                label={
                                    field.charAt(0).toUpperCase() +
                                    field.slice(1)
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
                        )
                    )}
                </Form>
            </ModalComponent>
        </div>
    );
};

export default OrderPage;
