import React, { useState } from "react";
import { UserOutlined, ProductOutlined } from "@ant-design/icons";
import { Menu } from "antd";
import Header from "../../components/Header";

function AdminPage() {
  const [keySelected, setKeySelected] = useState("");

  const onClick = ({ key }) => {
    setKeySelected(key);
  };

  const items = [
    {
      key: "sub1",
      label: "User",
      icon: <UserOutlined />,
      children: [
        { key: "1", label: "Option 1" },
        { key: "2", label: "Option 2" },
        { key: "3", label: "Option 3" },
        { key: "4", label: "Option 4" },
      ],
    },
    {
      key: "sub2",
      label: "Product",
      icon: <ProductOutlined />,
      children: [
        { key: "5", label: "Option 5" },
        { key: "6", label: "Option 6" },
        {
          key: "sub3",
          label: "Submenu",
          children: [
            { key: "7", label: "Option 7" },
            { key: "8", label: "Option 8" },
          ],
        },
      ],
    },
  ];

  return (
    <>
      <Header isHiddenCart isHiddenSearch />
      <div style={{ display: "flex" }}>
        <Menu
          onClick={onClick}
          style={{ width: 256 }}
          defaultOpenKeys={["sub1"]}
          selectedKeys={[keySelected]}
          mode="inline"
          items={items}
        />
        <div style={{ flex: 1 }}>
          {keySelected === "6" && <span>key laf 6</span>}
          <span>test</span>
        </div>
      </div>
    </>
  );
}

export default AdminPage;
