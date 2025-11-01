import { Button } from "antd";
import React from "react";
import styles from "./AdminProduct.module.scss";
import classNames from "classnames/bind";
import { PlusOutlined } from "@ant-design/icons";
import TableComponent from "../Table/Table";

const cx = classNames.bind(styles);

function AdminProduct() {
  return (
    <div>
      <h1 className={cx("wrapper-header")}>Quan Ly San Pham</h1>
      <div>
        <Button
          style={{
            marginTop: "10px",
            height: "150px",
            width: "150px",
            borderRadius: "6px",
            borderStyle: "dashed",
          }}
        >
          <PlusOutlined />
        </Button>
      </div>
      <div style={{ marginTop: "20px" }}>
        <TableComponent />
      </div>
    </div>
  );
}

export default AdminProduct;
