import React from "react";
import { Divider, Radio, Table } from "antd";
import Loading from "../Loading/Loading";

function TableComponent(props) {
  const {
    selectionType = "checkbox",
    columns = [],
    data = [],
    isLoading = false,
  } = props;

  // rowSelection object indicates the need for row selection
  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
      console.log(
        `selectedRowKeys: ${selectedRowKeys}`,
        "selectedRows: ",
        selectedRows
      );
    },
    getCheckboxProps: (record) => ({
      disabled: record.name === "Disabled User", // Column configuration not to be checked
      name: record.name,
    }),
  };

  // console.log("data", data);

  return (
    <div>
      <Loading isLoading={isLoading}>
        <Table
          rowSelection={{ type: selectionType, ...rowSelection }}
          columns={columns}
          dataSource={data}
          loading={isLoading}
          {...props}
        />
      </Loading>
    </div>
  );
}

export default TableComponent;
