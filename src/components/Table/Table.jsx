import React from "react";
import { Button, Table } from "antd";
import Loading from "../Loading/Loading";

function TableComponent({
  selectionType = "checkbox",
  columns = [],
  data = [],
  handleDeleteManyProduct,
  handleDeleteManyUser,
  isLoading = false,
  extraButton,
  ...restProps
}) {
  const [rowSelectedKeys, setRowSelectedKeys] = React.useState([]);

  const rowSelection = {
    onChange: (selectedRowKeys) => setRowSelectedKeys(selectedRowKeys),
  };

  const handleDeleteAll = () => {
    handleDeleteManyUser?.(rowSelectedKeys);
    handleDeleteManyProduct?.(rowSelectedKeys);
    setRowSelectedKeys([]);
  };

  return (
    <Loading isLoading={isLoading}>
      <div style={{ display: "flex", marginBottom: 16 }}>
        {extraButton && <div>{extraButton}</div>}
        {rowSelectedKeys.length > 0 && (
          <Button
            type="primary"
            danger
            style={{ marginLeft: 8 }}
            onClick={handleDeleteAll}
          >
            DeleteAll
          </Button>
        )}
      </div>

      <Table
        rowKey="key"
        rowSelection={{ type: selectionType, ...rowSelection }}
        columns={columns}
        dataSource={data}
        loading={isLoading}
        {...restProps}
      />
    </Loading>
  );
}

export default TableComponent;
