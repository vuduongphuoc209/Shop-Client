import { Button, Form, Upload, Space } from "antd";
import React, { useEffect, useRef, useState } from "react";
import styles from "./AdminProduct.module.scss";
import classNames from "classnames/bind";
import {
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import TableComponent from "../Table/Table";
import InputComponent from "../Input";
import { getBase64 } from "../../utils";
import * as ProductService from "../../services/ProductService";
import { useMutationHooks } from "../../hooks/userMutationHook";
import Loading from "../Loading/Loading";
import * as message from "../../components/Message/Message";
import { useQuery } from "@tanstack/react-query";
import DrawerComponent from "../Drawer/Drawer";
import { useSelector } from "react-redux";
import ModalComponent from "../Modal/modal";
import ExportExcel from "../ExportExcel/ExportExcel";

const cx = classNames.bind(styles);

function AdminProduct() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowSelected, setRowSelected] = useState("");
  const [isOpenDrawer, setIsOpenDrawer] = useState(false);
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
  const searchInput = useRef(null);
  const user = useSelector((state) => state?.user);

  const [stateProduct, setStateProduct] = useState({
    name: "",
    price: "",
    description: "",
    image: "",
    type: "",
    countInStock: "",
    rating: "",
  });

  const [stateProductDetails, setStateProductDetails] = useState({
    name: "",
    type: "",
    countInStock: "",
    price: "",
    description: "",
    rating: "",
    image: "",
  });

  const [createForm] = Form.useForm();
  const [detailForm] = Form.useForm();

  // ----------------- React Query -----------------
  const {
    data: products,
    isLoading: isLoadingProducts,
    refetch,
  } = useQuery({
    queryKey: ["products"],
    queryFn: ProductService.getAllProduct,
  });

  const mutationCreate = useMutationHooks(ProductService.createProduct);
  const mutationUpdate = useMutationHooks(({ id, token, ...data }) =>
    ProductService.updateProduct(id, data, token)
  );
  const mutationDelete = useMutationHooks(({ id, token }) =>
    ProductService.deleteProduct(id, token)
  );
  const mutationDeleteMany = useMutationHooks(({ token, ...ids }) =>
    ProductService.deleteManyProduct(ids, token)
  );

  console.log(mutationDeleteMany);

  // ----------------- Fetch chi tiết sản phẩm -----------------
  const fetchGetDetailsProduct = async (id) => {
    if (!id) return;
    try {
      const res = await ProductService.getDetailsProduct(id);
      if (res?.data) {
        setStateProductDetails({
          name: res.data.name,
          type: res.data.type,
          countInStock: res.data.countInStock,
          price: res.data.price,
          description: res.data.description,
          rating: res.data.rating,
          image: res.data.image,
        });
      }
    } catch (error) {
      console.error("Fetch details product error:", error);
      message.error("Không thể lấy chi tiết sản phẩm");
    }
  };

  useEffect(() => {
    if (rowSelected) fetchGetDetailsProduct(rowSelected);
  }, [rowSelected]);

  useEffect(() => {
    if (isOpenDrawer) {
      detailForm.resetFields();
      detailForm.setFieldsValue(stateProductDetails);
    }
  }, [isOpenDrawer, stateProductDetails, detailForm]);

  // ----------------- Create Product -----------------
  useEffect(() => {
    if (mutationCreate.isSuccess) {
      message.success("Tạo sản phẩm thành công");
      setIsModalOpen(false);
      createForm.resetFields();
      setStateProduct({
        name: "",
        price: "",
        description: "",
        image: "",
        type: "",
        countInStock: "",
        rating: "",
      });
      refetch(); // refresh table
    }
    if (mutationCreate.isError) {
      message.error("Có lỗi xảy ra khi tạo sản phẩm");
    }
  }, [mutationCreate.isSuccess, mutationCreate.isError, createForm, refetch]);

  const handleCancelDelete = () => {
    setIsModalOpenDelete(false);
  };

  const handDeleteProduct = () => {
    if (!rowSelected || !user?.access_token) {
      message.error("Bạn chưa chọn sản phẩm hoặc chưa đăng nhập");
      return;
    }

    mutationDelete.mutate(
      { id: rowSelected, token: user.access_token },
      {
        onSuccess: () => {
          message.success("Xóa sản phẩm thành công");
          setIsModalOpenDelete(false);
          setRowSelected("");
          refetch();
        },
        onError: () => {
          message.error("Xóa sản phẩm thất bại");
        },
      }
    );
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    createForm.resetFields();
    setStateProduct({
      name: "",
      price: "",
      description: "",
      image: "",
      type: "",
      countInStock: "",
      rating: "",
    });
  };

  const onFinishCreate = (values) => {
    const payload = {
      ...values,
      image: stateProduct.image,
      price: Number(values.price),
      countInStock: Number(values.countInStock),
      rating: Number(values.rating),
    };
    mutationCreate.mutate(payload);
  };

  // ----------------- Drawer Update -----------------
  const handleOnchangeDetails = (e) => {
    setStateProductDetails({
      ...stateProductDetails,
      [e.target.name]: e.target.value,
    });
  };

  const handleOnchangeAvatar = async ({ fileList }) => {
    const file = fileList[0]?.originFileObj;
    if (!file) return;

    const preview = await getBase64(file);

    setStateProduct((prev) => ({
      ...prev,
      image: preview,
    }));
  };

  const handleOnchangeAvatarDetails = async ({ fileList }) => {
    const file = fileList[0]?.originFileObj;
    if (!file) return;

    const preview = await getBase64(file);

    setStateProductDetails((prev) => ({
      ...prev,
      image: preview,
    }));
  };

  const onUpdateProduct = () => {
    if (!rowSelected || !user?.access_token) {
      message.error("Bạn chưa chọn sản phẩm hoặc chưa đăng nhập");
      return;
    }
    mutationUpdate.mutate({
      id: rowSelected,
      token: user.access_token,
      ...stateProductDetails,
    });
  };

  // ----------------- Handle Mutation Success -----------------
  useEffect(() => {
    if (mutationUpdate.isSuccess) {
      message.success("Cập nhật sản phẩm thành công");
      setIsOpenDrawer(false); // đóng Drawer
      refetch(); // refresh Table
    }
    if (mutationUpdate.isError) {
      message.error("Cập nhật sản phẩm thất bại");
    }
  }, [mutationUpdate.isSuccess, mutationUpdate.isError, refetch]);

  // ----------------- Table Actions -----------------
  const handleDetailsProduct = () => {
    if (rowSelected) fetchGetDetailsProduct(rowSelected);
    setIsOpenDrawer(true);
  };

  const handleDeleteManyProduct = (ids) => {
    // console.log("_id", { _id });
    mutationDeleteMany.mutate(
      { ids: ids, token: user.access_token },
      {
        onSuccess: () => {
          message.success("Xóa sản phẩm thành công");
          setIsModalOpenDelete(false);
          setRowSelected("");
          refetch();
        },
        onError: () => {
          message.error("Xóa sản phẩm thất bại");
        },
      }
    );
  };

  const renderAction = () => (
    <div style={{ display: "flex", gap: 10, cursor: "pointer", fontSize: 18 }}>
      <DeleteOutlined
        style={{ color: "red" }}
        onClick={() => {
          setIsModalOpenDelete(true);
        }}
      />
      <EditOutlined style={{ color: "blue" }} onClick={handleDetailsProduct} />
    </div>
  );

  const handleSearch = (confirm) => {
    confirm();
  };
  const handleReset = (clearFilters) => {
    clearFilters();
  };

  const getColumnSearchProps = (dataIndex) => ({
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters,
    }) => (
      <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
        <InputComponent
          ref={searchInput}
          placeholder={`Search ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={(e) =>
            setSelectedKeys(e.target.value ? [e.target.value] : [])
          }
          onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
          style={{ marginBottom: 8, display: "block" }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
            icon={<SearchOutlined />}
            size="small"
            style={{ width: 90 }}
          >
            Search
          </Button>
          <Button
            onClick={() => clearFilters && handleReset(clearFilters)}
            size="small"
            style={{ width: 90 }}
          >
            Reset
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered) => (
      <SearchOutlined style={{ color: filtered ? "#1677ff" : undefined }} />
    ),
    onFilter: (value, record) =>
      record[dataIndex].toString().toLowerCase().includes(value.toLowerCase()),
    filterDropdownProps: {
      onOpenChange(open) {
        if (open) {
          setTimeout(() => searchInput.current?.select(), 100);
        }
      },
    },
    // render: (text) =>
    //   searchedColumn === dataIndex ? (
    //     <Highlighter
    //       highlightStyle={{ backgroundColor: "#ffc069", padding: 0 }}
    //       searchWords={[searchText]}
    //       autoEscape
    //       textToHighlight={text ? text.toString() : ""}
    //     />
    //   ) : (
    //     text
    //   ),
  });

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      sorter: (a, b) => a.name.length - b.name.length,
      ...getColumnSearchProps("name"),
    },
    {
      title: "Price",
      dataIndex: "price",
      render: (value) => value?.toLocaleString("vi-VN"),
      sorter: (a, b) => a.price - b.price,
      filters: [
        {
          text: ">= 50",
          value: ">=",
        },
        {
          text: "<= 50",
          value: "<=",
        },
      ],
      onFilter: (value, record) => {
        console.log(value, record);
        if (value === ">=") {
          return record.price >= 50;
        }
        return record.price <= 50;
      },
    },
    {
      title: "Rating",
      dataIndex: "rating",
      sorter: (a, b) => a.rating - b.rating,
      filters: [
        {
          text: ">= 3",
          value: ">=",
        },
        {
          text: "<= 3",
          value: "<=",
        },
      ],
      onFilter: (value, record) => {
        console.log(value, record);
        if (value === ">=") {
          return Number(record.rating) >= 3;
        }
        return Number(record.rating) <= 3;
      },
    },
    { title: "Type", dataIndex: "type", ...getColumnSearchProps("type") },
    { title: "Action", dataIndex: "action", render: renderAction },
  ];

  const dataTable =
    products?.data?.length && products.data.map((p) => ({ ...p, key: p._id }));

  return (
    <div>
      <h1 className={cx("wrapper-header")}>Quản lý sản phẩm</h1>

      {/* Button Create */}
      <Button
        style={{
          marginTop: 10,
          height: 150,
          width: 150,
          borderRadius: 6,
          borderStyle: "dashed",
        }}
        onClick={() => setIsModalOpen(true)}
      >
        <PlusOutlined />
      </Button>

      {/* Table */}
      <div style={{ marginTop: 20 }}>
        <TableComponent
          handleDeleteManyProduct={handleDeleteManyProduct}
          isLoading={isLoadingProducts}
          columns={columns}
          data={dataTable || []}
          onRow={(record) => ({ onClick: () => setRowSelected(record._id) })}
          extraButton={
            <ExportExcel
              data={dataTable || []}
              fileName="products_export"
              columnMapping={{
                name: "Name",
                price: "Price",
                rating: "Rating",
                type: "Type",
                description: "Description",
                countInStock: "Count In Stock",
              }}
            />
          }
        />
      </div>

      {/* Modal Create */}
      <ModalComponent
        title="Tạo sản phẩm"
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
      >
        <Loading isLoading={mutationCreate.isPending}>
          <Form
            form={createForm}
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 18 }}
            style={{ maxWidth: 600 }}
            onFinish={onFinishCreate}
          >
            {[
              "name",
              "type",
              "countInStock",
              "price",
              "description",
              "rating",
            ].map((field) => (
              <Form.Item
                key={field}
                label={field.charAt(0).toUpperCase() + field.slice(1)}
                name={field}
                rules={[{ required: true, message: `Please input ${field}!` }]}
              >
                <InputComponent />
              </Form.Item>
            ))}

            <Upload
              className={cx("upload_file")}
              onChange={handleOnchangeAvatar}
              maxCount={1}
              showUploadList={false}
              beforeUpload={() => false}
            >
              <Button>Select File</Button>
              {stateProduct?.image && (
                <img
                  src={stateProduct.image}
                  alt="avatar"
                  style={{
                    height: 60,
                    width: 60,
                    borderRadius: "50%",
                    objectFit: "cover",
                    marginLeft: 10,
                  }}
                />
              )}
            </Upload>

            <Form.Item style={{ textAlign: "right", marginTop: 10 }}>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
            </Form.Item>
          </Form>
        </Loading>
      </ModalComponent>

      {/* Drawer Update */}
      <DrawerComponent
        title="Chi tiết sản phẩm"
        isOpen={isOpenDrawer}
        onClose={() => setIsOpenDrawer(false)}
        width="80%"
      >
        <Loading isLoading={mutationUpdate.isPending}>
          <Form
            form={detailForm}
            labelCol={{ span: 3 }}
            wrapperCol={{ span: 22 }}
            onFinish={onUpdateProduct}
          >
            {[
              "name",
              "type",
              "countInStock",
              "price",
              "description",
              "rating",
            ].map((field) => (
              <Form.Item
                key={field}
                label={field.charAt(0).toUpperCase() + field.slice(1)}
              >
                <InputComponent
                  name={field}
                  value={stateProductDetails[field]}
                  onChange={handleOnchangeDetails}
                />
              </Form.Item>
            ))}

            <Upload
              className={cx("upload_file")}
              onChange={handleOnchangeAvatarDetails}
              maxCount={1}
              showUploadList={false}
              beforeUpload={() => false}
            >
              <Button>Select File</Button>
              {stateProductDetails?.image && (
                <img
                  src={stateProductDetails.image}
                  alt="avatar"
                  style={{
                    height: 60,
                    width: 60,
                    borderRadius: "50%",
                    objectFit: "cover",
                    marginLeft: 10,
                  }}
                />
              )}
            </Upload>

            <Form.Item style={{ textAlign: "right", marginTop: 10 }}>
              <Button type="primary" htmlType="submit">
                Apply
              </Button>
            </Form.Item>
          </Form>
        </Loading>
      </DrawerComponent>

      {/* {Modal delete} */}
      <ModalComponent
        title="Xoa San Pham"
        open={isModalOpenDelete}
        onCancel={handleCancelDelete}
        onOk={handDeleteProduct}
      >
        <Loading isLoading={mutationDelete.isPending}>
          <div>Ban co chac muon xoa san pham nay khong?</div>
        </Loading>
      </ModalComponent>
    </div>
  );
}

export default AdminProduct;
