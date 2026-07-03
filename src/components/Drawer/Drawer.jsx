import { Drawer } from "antd";
import React from "react";

const DrawerComponent = ({
    title = "Drawer",
    placement = "right",
    isOpen = false,
    open,
    children,
    destroyOnClose = true,
    ...rests
}) => {
    const visible = open ?? isOpen;

    return (
        <Drawer
            {...rests}
            title={title}
            placement={placement}
            open={visible}
            destroyOnClose={destroyOnClose}
        >
            {visible ? children : null}
        </Drawer>
    );
};

export default DrawerComponent;
