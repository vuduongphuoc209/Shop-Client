import React from "react";
import { Modal } from "antd";

const ModalComponent = ({
    title = "modal",
    isOpen = false,
    open,
    children,
    destroyOnClose = true,
    ...rests
}) => {
    const visible = open ?? isOpen;

    return (
        <Modal
            {...rests}
            title={title}
            closable={{ "aria-label": "Custom Close Button" }}
            open={visible}
            destroyOnClose={destroyOnClose}
        >
            {visible ? children : null}
        </Modal>
    );
};

export default ModalComponent;
