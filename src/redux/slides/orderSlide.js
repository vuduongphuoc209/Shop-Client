import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  orderItems: [],
  shippingAddress: {},
  paymentMethod: "",
  itemsPrice: 0,
  shippingPrice: 0,
  totalPrice: 0,
  user: "",
  isPaid: false,
  paidAt: "",
  isDelivered: false,
  deliveredAt: "",
};

export const orderSilde = createSlice({
  name: "order",
  initialState,
  reducers: {
    addOrderProduct: (state, action) => {
      //   console.log({ state, action });
      const [orderItem] = [action.payload.orderItem];
      const itemOrder = state?.orderItems?.find(
        (item) => item?.product === orderItem.product
      );
      if (itemOrder) {
        itemOrder.amount += orderItem.amount;
      } else {
        state.orderItems.push(orderItem);
      }
    },
    increaseAmount: (state, action) => {
      const [isProduct] = [action.payload.idProduct];
      const itemOrder = state?.orderItems?.find(
        (item) => item?.product === isProduct
      );
      itemOrder.amount++;
    },
    decreaseAmount: (state, action) => {
      const [isProduct] = [action.payload.idProduct];
      const itemOrder = state?.orderItems?.find(
        (item) => item?.product === isProduct
      );
      itemOrder.amount--;
    },
    //  Remove product from order
    removeOrderProduct: (state, action) => {
      const [idProduct] = [action.payload.idProduct];
      const itemOrder = state?.orderItems?.find(
        (item) => item?.product === orderItem.product
      );
      itemOrder.orderItems = itemOrder;
    },
  },
});

// Action creators are generated for each case reducer function
export const { addOrderProduct } = orderSilde.actions;

export default orderSilde.reducer;
