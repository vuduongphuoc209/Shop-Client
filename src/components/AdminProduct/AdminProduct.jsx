import { Button, Modal, Form, Input, Checkbox, Upload } from "antd";
import React, { useEffect, useState } from "react";
import styles from "./AdminProduct.module.scss";
import classNames from "classnames/bind";
import { PlusOutlined } from "@ant-design/icons";
import TableComponent from "../Table/Table";
import InputComponent from "../Input";
import { getBase64 } from "../../utils";
import * as ProductService from "../../services/ProductService";
import { useMutationHooks } from "../../hooks/userMutationHook";
import Loading from "../Loading/Loading";
import * as message from "../../components/Message/Message";

const cx = classNames.bind(styles);

function AdminProduct() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [stateProduct, setStateProduct] = useState({
    name: "",
    price: "",
    description: "",
    image: "",
    type: "",
    countInStock: "",
    rating: "",
  });

  // 1. Tạo form instance
  const [form] = Form.useForm();

  const mutation = useMutationHooks((body) => {
    return ProductService.createProduct(body); // body là object đầy đủ
  });

  const { isPending, isSuccess, isError } = mutation;

  useEffect(() => {
    // Chỉ cần `isSuccess` là true,  thành công
    if (isSuccess) {
      message.success("Tạo sản phẩm thành công");

      //  Đóng modal
      setIsModalOpen(false);

      // Reset form và state (cho lần mở sau)
      form.resetFields();
      setStateProduct({
        name: "",
        price: "",
        description: "",
        image: "",
        type: "",
        countInStock: "",
        rating: "",
      });
    }

    if (isError) {
      message.error("Có lỗi xảy ra khi tạo sản phẩm");
    }

    // Xóa data khỏi dependency array để tránh race condition
  }, [isSuccess, isError, form]);

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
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
  // 4. Sửa onFinish để nhận `values`
  const onFinish = (values) => {
    // `values` là object chứa (name, type, countInStock, price, description, rating)
    const payload = {
      ...values,
      image: stateProduct.image, // Lấy `image` từ state riêng
      price: Number(values.price),
      countInStock: Number(values.countInStock),
      rating: Number(values.rating),
    };
    mutation.mutate(payload);
    console.log("Success:", payload);
  };

  const handleOnchangeAvatar = async ({ fileList }) => {
    const file = fileList[0];
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }
    setStateProduct({
      ...stateProduct,
      image: file.preview,
    });
  };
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
          onClick={() => setIsModalOpen(true)}
        >
          <PlusOutlined />
        </Button>
      </div>
      <div style={{ marginTop: "20px" }}>
        <TableComponent />
      </div>
      <Modal
        title="Tao san pham"
        open={isModalOpen}
        onCancel={handleCancel}
        okText=""
      >
        <Loading isLoading={isPending}>
          <Form
            form={form}
            name="basic"
            labelCol={{ span: 8 }}
            wrapperCol={{ span: 16 }}
            style={{ maxWidth: 600 }}
            onFinish={onFinish}
            autoComplete="off"
          >
            <Form.Item
              label="Name"
              name="name"
              rules={[{ required: true, message: "Please input your name!" }]}
            >
              <InputComponent />
            </Form.Item>

            <Form.Item
              label="Type"
              name="type"
              rules={[{ required: true, message: "Please input your Type!" }]}
            >
              <InputComponent />
            </Form.Item>
            <Form.Item
              label="CountInStock"
              name="countInStock"
              rules={[
                { required: true, message: "Please input your CountInStock!" },
              ]}
            >
              <InputComponent />
            </Form.Item>
            <Form.Item
              label="Price"
              name="price"
              rules={[{ required: true, message: "Please input your Price!" }]}
            >
              <InputComponent />
            </Form.Item>
            <Form.Item
              label="Description"
              name="description"
              rules={[
                { required: true, message: "Please input your Description" },
              ]}
            >
              <InputComponent />
            </Form.Item>
            <Form.Item
              label="Rating"
              name="rating"
              rules={[{ required: true, message: "Please input your Rating!" }]}
            >
              <InputComponent />
            </Form.Item>
            <Form.Item
              label="Image"
              name="image"
              rules={[{ required: true, message: "Please input your Image!" }]}
            >
              <Upload
                className={cx("upload_file")}
                onChange={handleOnchangeAvatar}
                maxCount={1}
                showUploadList={false}
              >
                <Button>Select File</Button>
                {stateProduct?.image && (
                  <img
                    src={stateProduct?.image}
                    style={{
                      height: "60px",
                      width: "60px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      marginLeft: "10px",
                    }}
                    alt="avatar"
                  />
                )}
              </Upload>
            </Form.Item>
            <Form.Item label={null}>
              <Button type="primary" htmlType="submit">
                Submit
              </Button>
            </Form.Item>
          </Form>
        </Loading>
      </Modal>
    </div>
  );
}
export default AdminProduct;
