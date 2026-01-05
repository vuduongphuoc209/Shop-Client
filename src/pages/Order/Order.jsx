import { Checkbox, InputNumber } from "antd";
import classNames from "classnames/bind";
import styles from "./Order.module.scss";
import { DeleteOutlined, MinusOutlined, PlusOutlined } from "@ant-design/icons";
import ButtonComponent from "../../components/Button/Button";
import { useDispatch, useSelector } from "react-redux";
import {
   decreaseAmount,
   increaseAmount,
   removeOrderProduct,
   removeAllOrderProduct,
} from "../../redux/slides/orderSlide";
import { useMemo, useState } from "react";
import { converPrice } from "../../utils";

const cx = classNames.bind(styles);

const OrderPage = () => {
   const order = useSelector((state) => state.order);
   const dispatch = useDispatch();
   const [listCheck, setListCheck] = useState([]);

   const onChange = (idProduct) => (e) => {
      // console.log(`checked = ${e.target.checked}`);
      // console.log("id", idProduct);
      if (e.target.checked) {
         setListCheck((prev) => [...prev, idProduct]);
      } else {
         setListCheck((prev) => prev.filter((id) => id !== idProduct));
      }
   };
   console.log("listCheck:", listCheck);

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

   const priceMemo = useMemo(() => {
      const result = order?.orderItems?.reduce((total, cur) => {
         return total + cur.price * cur.amount;
      }, 0);
      return result;
   }, [order]);

   const priceDiscountMemo = useMemo(() => {
      const result = order?.orderItems?.reduce((total, cur) => {
         return total + cur.discount * cur.amount;
      }, 0);
      if (Number(result)) {
         return result;
      }
      return 0;
   }, [order]);

   const diliveryPriceMemo = useMemo(() => {
      if (priceMemo >= 500000) {
         return 150000;
      }
      return 200000;
   }, [order]);

   const totalPriceMemo = useMemo(() => {
      const result =
         priceMemo - (priceMemo * priceDiscountMemo) / 100 + diliveryPriceMemo;
      return result;
   }, [order]);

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
                              listCheck.length === order?.orderItems?.length
                           }
                        >
                           <span>
                              {" "}
                              Tất cả ({order?.orderItems?.length} sản phẩm)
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
                        const priceProduct = converPrice(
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
                                    onChange={onChange(order?.product)}
                                    checked={listCheck.includes(order?.product)}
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
                                       {converPrice(order?.price)}
                                    </span>
                                 </span>
                                 <div className={cx("wrapper-count-order")}>
                                    <button
                                       className={cx("btn-change-count")}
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
                                       className={cx("btn-change-count")}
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
                                       handleDeletedOrder(order?.product)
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
                              {converPrice(priceMemo)}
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
                              {converPrice(diliveryPriceMemo)}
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
                              {converPrice(totalPriceMemo)}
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
                     // onClick={() => handleAddCard(productDetails, numProduct)}
                     size={40}
                     styleButton={{
                        background: "rgb(255, 57, 69)",
                        height: "48px",
                        width: "220px",
                        border: "none",
                        borderRadius: "4px",
                     }}
                     textButton={"Mua hàng"}
                     styleTextButton={{
                        color: "#fff",
                        fontSize: "15px",
                        fontWeight: "700",
                     }}
                  ></ButtonComponent>
               </div>
            </div>
         </div>
      </div>
   );
};

export default OrderPage;
