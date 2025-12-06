import React from "react";
import { Button, Table } from "antd";
import Loading from "../Loading/Loading";

function TableComponent(props) {
  const {
    selectionType = "checkbox",
    columns = [],
    data = [],
    handleDeleteManyProduct,
    handleDeleteManyUser,
    isLoading = false,
    extraButton,
  } = props;
  const [rowSelectedKeys, setRowSelectedKeys] = React.useState([]);

  // rowSelection object indicates the need for row selection
  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
      setRowSelectedKeys(selectedRowKeys);
      // console.log(
      //   `selectedRowKeys: ${selectedRowKeys}`,
      //   "selectedRows: ",
      selectedRows;
      // );
    },
  };

  // console.log("data", data);
  const handleDeleteAll = () => {
    handleDeleteManyUser?.(rowSelectedKeys);
    handleDeleteManyProduct?.(rowSelectedKeys);
    setRowSelectedKeys([]);
  };

  return (
    <div>
      <Loading isLoading={isLoading}>
        <div style={{ display: "flex" }}>
          {extraButton && <div style={{ marginBottom: 16 }}>{extraButton}</div>}
          {rowSelectedKeys.length > 0 && (
            <Button
              type="primary"
              danger
              style={{ margin: "0 0 16px 8px" }}
              onClick={handleDeleteAll}
            >
              DeleteAll
            </Button>
          )}
        </div>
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
