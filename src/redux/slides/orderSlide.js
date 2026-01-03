import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  orderItems: [],
};

export const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    addOrderProduct: (state, action) => {
      const { orderItem } = action.payload;
      const item = state.orderItems.find(
        (i) => i.product === orderItem.product
      );
      if (item) {
        item.amount += orderItem.amount;
      } else {
        state.orderItems.push(orderItem);
      }
    },

    increaseAmount: (state, action) => {
      const { idProduct } = action.payload;
      const item = state.orderItems.find((i) => i.product === idProduct);
      if (item) item.amount += 1;
    },

    decreaseAmount: (state, action) => {
      const { idProduct } = action.payload;
      const item = state.orderItems.find((i) => i.product === idProduct);
      if (item && item.amount > 1) item.amount -= 1;
    },

    removeOrderProduct: (state, action) => {
      const { idProduct } = action.payload;
      state.orderItems = state.orderItems.filter(
        (item) => item.product !== idProduct
      );
    },

    removeAllOrderProduct: (state, action) => {
      const listChecked = action.payload?.listChecked || [];
      state.orderItems = state.orderItems.filter(
        (item) => !listChecked.includes(item.product)
      );
    },
  },
});

export const {
  addOrderProduct,
  increaseAmount,
  decreaseAmount,
  removeOrderProduct,
  removeAllOrderProduct,
} = orderSlice.actions;

export default orderSlice.reducer;
