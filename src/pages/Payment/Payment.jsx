import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Form, Radio } from "antd";
import classNames from "classnames/bind";
import styles from "./Payment.module.scss";
import ButtonComponent from "../../components/Button/Button";
import { convertPrice } from "../../utils";
import ModalComponent from "../../components/Modal";
import InputComponent from "../../components/Input";
import { useMutationHooks } from "../../hooks/userMutationHook";
import * as UserService from "../../services/UserService";
import * as OrderService from "../../services/OrderService";
import * as message from "../../components/Message/Message";
import Loading from "../../components/Loading";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { removeAllOrderProduct } from "../../redux/slides/orderSlide";
import { PayPalButtons } from "@paypal/react-paypal-js";
import PaymentService from "../../services/PaymentService";

const cx = classNames.bind(styles);

const PaymentPage = () => {
    const order = useSelector((state) => state.order);
    const user = useSelector((state) => state.user);
    const [isOpenModalUpdateInfo, setIsOpenUpdateInfo] = useState(false);
    const [delivery, setDelivery] = useState("BEST");
    const [payment, setPayment] = useState("later_money");
    const [sdkReady, setSdkReady] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const queryClient = useQueryClient();

    const [stateUserDetails, setStateUserDetails] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
    });

    const [detailForm] = Form.useForm();
    //  Handle

    const handleChangeDetails = (e) => {
        const { name, value } = e.target;
        setStateUserDetails((prev) => ({ ...prev, [name]: value }));
    };

    const handleAddOrder = () => {
        // console.log("click dat hang");
        // console.log({
        //    access_token: user?.access_token,
        //    orderItems: order?.orderItemsSelected,
        //    name: user?.name,
        //    address: user?.address,
        //    phone: user?.phone,
        //    city: user?.city,
        //    priceMemo,
        //    userId: user?.id,
        // });
        if (
            user?.access_token &&
            order?.orderItemsSelected?.length > 0 &&
            user?.name &&
            user?.address &&
            user?.phone &&
            user?.city &&
            priceMemo > 0 &&
            user?.id
        ) {
            mutationAddOrder.mutate(
                {
                    token: user.access_token,
                    orderItems: order?.orderItemsSelected,
                    fullName: user?.name,
                    address: user?.address,
                    phone: user?.phone,
                    city: user?.city,
                    paymentMethod: payment,
                    deliveryMethod: delivery,
                    itemsPrice: priceMemo,
                    shippingPrice: diliveryPriceMemo,
                    totalPrice: totalPriceMemo,
                    user: user?.id,
                },
                {
                    onSuccess: () => {
                        const arrayOrdered = order?.orderItemsSelected?.map(
                            (item) => item.product
                        );
                        dispatch(
                            removeAllOrderProduct({ listChecked: arrayOrdered })
                        );
                        // console.log("ORDER SUCCESS");
                        message.success("Đặt hàng thành công");
                        navigate("/orderSuccess", {
                            state: {
                                delivery,
                                payment,
                                orders: order?.orderItemsSelected,
                                totalPriceMemo: totalPriceMemo,
                            },
                        });
                    },
                    onError: (err) => {
                        console.log("ORDER ERROR", err);
                    },
                }
            );
        }
    };
    // console.log("order", order, user);

    const handleCancleUpdate = () => {
        setIsOpenUpdateInfo(false);
    };

    const mutationUpdate = useMutationHooks(({ id, token, ...data }) =>
        UserService.updateUser(id, data, token)
    );
    const mutationAddOrder = useMutationHooks(({ token, ...data }) =>
        OrderService.createOrder(data, token)
    );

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
                    onSuccess: () => {
                        setIsOpenUpdateInfo(false);
                        detailForm.resetFields();
                        message.success("thanh cong");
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

    const handleDilivery = (e) => {
        setDelivery(e.target.value);
    };

    const handlePayment = (e) => {
        setPayment(e.target.value);
    };

    const addPaypalScript = async () => {
        const res = await PaymentService.getConfig();
        const clientId = res?.data;
        const script = document.createElement("script");
        script.type = "text/javascript";
        script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}`;
        script.async = true;
        script.onload = () => setSdkReady(true);
        document.body.appendChild(script);
    };

    useEffect(() => {
        if (!window.paypal) {
            addPaypalScript();
        } else {
            setSdkReady(true);
        }
    }, []);

    // Hook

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

    const isLoading = mutationAddOrder?.isPending || mutationUpdate?.isPending;

    return (
        <div
            style={{
                background: "#f5f5fa",
                width: "100%",
                height: "100vh",
            }}
        >
            <Loading isLoading={isLoading}>
                <div
                    style={{
                        height: "100%",
                        width: "100%",
                        margin: "0 auto",
                    }}
                >
                    <h3>Thanh toan</h3>
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                        }}
                    >
                        <div className={cx("wrapper-left")}>
                            <div className={cx("wrapper-info")}>
                                <div>
                                    <span className={cx("label")}>
                                        Chọn phương thức giao hàng
                                    </span>
                                    <Radio.Group
                                        className={cx("wrapper-radio")}
                                        onChange={handleDilivery}
                                        value={delivery}
                                    >
                                        <Radio value="BEST">
                                            <span
                                                style={{
                                                    color: "#ea8500",
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                BEST
                                            </span>{" "}
                                            Giao hàng ngoại thành
                                        </Radio>
                                        <Radio value="J&T">
                                            <span
                                                style={{
                                                    color: "#ea8500",
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                J&T
                                            </span>{" "}
                                            Giao hàng ngoại thành
                                        </Radio>
                                        <Radio value="GRAB">
                                            <span
                                                style={{
                                                    color: "#ea8500",
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                GRAB
                                            </span>{" "}
                                            Giao hàng nội thành
                                        </Radio>
                                        <Radio value="AHAMOVE">
                                            <span
                                                style={{
                                                    color: "#ea8500",
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                AHAMOVE
                                            </span>{" "}
                                            Giao hàng nội thành
                                        </Radio>
                                    </Radio.Group>
                                </div>
                            </div>
                            <div className={cx("wrapper-info")}>
                                <div>
                                    <span className={cx("label")}>
                                        Chọn phương thức thanh toán
                                    </span>
                                    <Radio.Group
                                        className={cx("wrapper-radio")}
                                        onChange={handlePayment}
                                        value={payment}
                                    >
                                        <Radio value="later_money">
                                            Thanh toán tiền mặt khi nhận hàng
                                        </Radio>
                                        <Radio value="paypal">
                                            Thanh toán tiền qua ví{" "}
                                            <span
                                                style={{
                                                    color: "#007bff",
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                Paypal
                                            </span>
                                        </Radio>
                                        <Radio value="banking">
                                            Thanh toán tiền qua{" "}
                                            <span
                                                style={{
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                Banking
                                            </span>
                                        </Radio>
                                        <Radio disabled value="momo">
                                            Thanh toán tiền qua ví{" "}
                                            <span
                                                style={{
                                                    color: "#a50064",
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                Mono
                                            </span>
                                        </Radio>
                                        <Radio disabled value="zalopay">
                                            Thanh toán tiền qua ví{" "}
                                            <span
                                                style={{
                                                    color: "#28a745",
                                                    fontWeight: "bold",
                                                }}
                                            >
                                                ZaloPay
                                            </span>
                                        </Radio>
                                    </Radio.Group>
                                </div>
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
                            {payment === "paypal" && sdkReady ? (
                                <div style={{ width: "100%" }}>
                                    <PayPalButtons
                                        style={{ layout: "vertical" }}
                                        createOrder={(data, actions) => {
                                            return actions.order.create({
                                                purchase_units: [
                                                    {
                                                        amount: {
                                                            value: totalPriceMemo,
                                                        },
                                                    },
                                                ],
                                            });
                                        }}
                                        onApprove={(data, actions) => {
                                            return actions.order
                                                .capture()
                                                .then(async (details) => {
                                                    try {
                                                        console.log(
                                                            "PayPal details:",
                                                            details
                                                        );
                                                        const payload = {
                                                            orderItems:
                                                                order?.orderItemsSelected,
                                                            fullName:
                                                                user?.name,
                                                            address:
                                                                user?.address,
                                                            phone: user?.phone,
                                                            city: user?.city,
                                                            paymentMethod:
                                                                "paypal",
                                                            deliveryMethod:
                                                                delivery,
                                                            itemsPrice:
                                                                priceMemo,
                                                            shippingPrice:
                                                                diliveryPriceMemo,
                                                            totalPrice:
                                                                totalPriceMemo,
                                                            user: user?.id,
                                                            paymentResult:
                                                                details,
                                                        };

                                                        console.log(
                                                            "Payload to server:",
                                                            payload
                                                        );
                                                        const res =
                                                            await PaymentService.createPayPalOrder(
                                                                payload,
                                                                user?.access_token
                                                            );

                                                        console.log(
                                                            "Server response:",
                                                            res
                                                        );
                                                        if (
                                                            res?.status ===
                                                                "OK" ||
                                                            res?.status ===
                                                                "SUCCESS"
                                                        ) {
                                                            const arrayOrdered =
                                                                order?.orderItemsSelected?.map(
                                                                    (item) =>
                                                                        item.product
                                                                );
                                                            dispatch(
                                                                removeAllOrderProduct(
                                                                    {
                                                                        listChecked:
                                                                            arrayOrdered,
                                                                    }
                                                                )
                                                            );
                                                            // Refresh user's orders so MyOrder shows paid status
                                                            queryClient.invalidateQueries(
                                                                [
                                                                    "my-orders",
                                                                    user?.id,
                                                                ]
                                                            );
                                                            message.success(
                                                                "Đặt hàng thành công"
                                                            );
                                                            navigate(
                                                                "/orderSuccess",
                                                                {
                                                                    state: {
                                                                        delivery,
                                                                        payment:
                                                                            "paypal",
                                                                        orders: order?.orderItemsSelected,
                                                                        totalPriceMemo:
                                                                            totalPriceMemo,
                                                                    },
                                                                }
                                                            );
                                                        } else {
                                                            message.error(
                                                                "Tạo đơn hàng thất bại"
                                                            );
                                                        }
                                                    } catch (err) {
                                                        console.error(
                                                            "PayPal onApprove error",
                                                            err
                                                        );
                                                    }
                                                });
                                        }}
                                    />
                                </div>
                            ) : (
                                <ButtonComponent
                                    onClick={() => handleAddOrder()}
                                    size={40}
                                    disabled={isLoading}
                                    loading={isLoading}
                                    textButton={"Đặt hàng"}
                                    className={cx("button-buy")}
                                ></ButtonComponent>
                            )}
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
            </Loading>
        </div>
    );
};

export default PaymentPage;
