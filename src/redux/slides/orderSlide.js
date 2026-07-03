import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    orderItems: [],
    orderItemsSelected: [],
};

export const orderSlice = createSlice({
    name: "order",
    initialState,
    reducers: {
        addOrderProduct: (state, action) => {
            const { orderItem } = action.payload;
            const item = state.orderItems.find(
                (i) =>
                    i.product === orderItem.product &&
                    i.memory === orderItem.memory &&
                    i.color === orderItem.color,
            );
            if (item) {
                item.amount += orderItem.amount;
            } else {
                state.orderItems.push(orderItem);
            }
        },

        increaseAmount: (state, action) => {
            const { idProduct } = action.payload;
            const item = state.orderItems.find(
                (i) => i.id === idProduct || i.product === idProduct,
            );
            const itemOrderSelected = state.orderItemsSelected.find(
                (item) => item?.id === idProduct || item?.product === idProduct,
            );
            if (item) item.amount++;
            if (itemOrderSelected) itemOrderSelected.amount++;
        },

        decreaseAmount: (state, action) => {
            const { idProduct } = action.payload;
            const item = state.orderItems.find(
                (i) => i.id === idProduct || i.product === idProduct,
            );
            const itemOrderSelected = state.orderItemsSelected.find(
                (item) => item?.id === idProduct || item?.product === idProduct,
            );
            if (item && item.amount > 1) {
                item.amount--;
            }

            if (itemOrderSelected && itemOrderSelected.amount > 1) {
                itemOrderSelected.amount--;
            }
        },

        removeOrderProduct: (state, action) => {
            const { idProduct } = action.payload;
            state.orderItems = state.orderItems.filter(
                (item) => item.id !== idProduct && item.product !== idProduct,
            );
            state.orderItemsSelected = state.orderItemsSelected.filter(
                (item) => item.id !== idProduct && item.product !== idProduct,
            );
        },

        removeAllOrderProduct: (state, action) => {
            const listChecked = action.payload?.listChecked || [];
            state.orderItems = state.orderItems.filter(
                (item) =>
                    !listChecked.includes(item.id) &&
                    !listChecked.includes(item.product),
            );
            state.orderItemsSelected = state.orderItemsSelected.filter(
                (item) =>
                    !listChecked.includes(item.id) &&
                    !listChecked.includes(item.product),
            );
        },

        selectedOrder: (state, action) => {
            const { listChecked } = action.payload;
            const orderSelected = [];
            state.orderItems.forEach((order) => {
                if (
                    listChecked.includes(order.id) ||
                    listChecked.includes(order.product)
                ) {
                    orderSelected.push(order);
                }
            });
            state.orderItemsSelected = orderSelected;
            // console.log("selected", state, action);
        },
    },
});

export const {
    addOrderProduct,
    increaseAmount,
    decreaseAmount,
    removeOrderProduct,
    removeAllOrderProduct,
    selectedOrder,
} = orderSlice.actions;

export default orderSlice.reducer;
