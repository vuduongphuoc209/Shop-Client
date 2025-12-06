import { Button, Form, message, Space, Upload } from "antd";
import React, { useEffect, useRef, useState } from "react";
import styles from "./AdminUser.module.scss";
import classNames from "classnames/bind";
import {
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import TableComponent from "../Table/Table";
import ModalComponent from "../Modal/modal";
import Loading from "../Loading/Loading";
import DrawerComponent from "../Drawer/Drawer";
import InputComponent from "../Input";
import { getBase64 } from "../../utils";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { useMutationHooks } from "../../hooks/userMutationHook";
import ExportExcel from "../ExportExcel/ExportExcel";

import * as UserService from "../../services/UserService";

const cx = classNames.bind(styles);

function AdminUser() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rowSelected, setRowSelected] = useState("");
  const [isOpenDrawer, setIsOpenDrawer] = useState(false);
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
  const searchInput = useRef(null);
  const user = useSelector((state) => state?.user);

  const [stateUserDetails, setStateUserDetails] = useState({
    name: "",
    email: "",
    phone: "",
    avatar: "",
    address: "",
    isAdmin: false,
  });

  const [createForm] = Form.useForm();
  const [detailForm] = Form.useForm();

  // ----------------- React Query -----------------
  const {
    data: users,
    isLoading: isLoadingUsers,
    refetch,
  } = useQuery({
    queryKey: ["users"],
    queryFn: UserService.getAllUser,
  });
  const mutationUpdate = useMutationHooks(({ id, token, ...data }) =>
    UserService.updateUser(id, data, token)
  );
  const mutationDelete = useMutationHooks(({ id, token }) =>
    UserService.deleteUser(id, token)
  );

  const mutationDeleteMany = useMutationHooks(({ token, ...ids }) =>
    UserService.deleteManyUser(ids, token)
  );

  console.log(mutationDeleteMany);

  // ----------------- Fetch chi tiết sản phẩm -----------------
  const fetchGetDetailsUser = async (id) => {
    if (!id) return;
    try {
      const res = await UserService.getDetailsUser(id);
      if (res?.data) {
        setStateUserDetails({
          name: res.data.name,
          email: res.data.email,
          phone: res.data.phone,
          isAdmin: res.data.isAdmin,
          avatar: res.data.avatar,
          address: res.data.address,
        });
      }
    } catch (error) {
      console.error("Fetch details product error:", error);
      message.error("Không thể lấy chi tiết sản phẩm");
    }
  };

  useEffect(() => {
    if (rowSelected) fetchGetDetailsUser(rowSelected);
  }, [rowSelected]);

  useEffect(() => {
    if (isOpenDrawer) {
      detailForm.resetFields();
      detailForm.setFieldsValue(stateUserDetails);
    }
  }, [isOpenDrawer, stateUserDetails, detailForm]);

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

  const handleDeleteManyUser = (ids) => {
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

  const handleCancel = () => {
    setIsModalOpen(false);
    createForm.resetFields();
  };
  // ----------------- Drawer Update -----------------
  const handleOnchangeDetails = (e) => {
    setStateUserDetails({
      ...stateUserDetails,
      [e.target.name]: e.target.value,
    });
  };

  const handleOnchangeAvatarDetails = async ({ fileList }) => {
    const file = fileList[0]?.originFileObj;
    if (!file) return;

    const preview = await getBase64(file);

    setStateUserDetails((prev) => ({
      ...prev,
      avatar: preview,
    }));
  };

  const onUpdateUser = () => {
    if (!rowSelected || !user?.access_token) {
      message.error("Bạn chưa chọn user hoặc chưa đăng nhập");
      return;
    }
    mutationUpdate.mutate({
      id: rowSelected,
      token: user.access_token,
      ...stateUserDetails,
    });
  };

  // ----------------- Handle Mutation Success -----------------
  useEffect(() => {
    if (mutationUpdate.isSuccess) {
      message.success("Cập nhật user thành công");
      setIsOpenDrawer(false); // đóng Drawer
      refetch(); // refresh Table
    }
    if (mutationUpdate.isError) {
      message.error("Cập nhật user thất bại");
    }
  }, [mutationUpdate.isSuccess, mutationUpdate.isError, refetch]);

  // ----------------- Table Actions -----------------
  const handleDetailsUser = () => {
    if (rowSelected) fetchGetDetailsUser(rowSelected);
    setIsOpenDrawer(true);
  };

  const renderAction = () => (
    <div style={{ display: "flex", gap: 10, cursor: "pointer", fontSize: 18 }}>
      <DeleteOutlined
        style={{ color: "red" }}
        onClick={() => {
          setIsModalOpenDelete(true);
        }}
      />
      <EditOutlined style={{ color: "blue" }} onClick={handleDetailsUser} />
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
  });

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      sorter: (a, b) => a.name.length - b.name.length,
      ...getColumnSearchProps("name"),
    },
    {
      title: "Email",
      dataIndex: "email",
      sorter: (a, b) => a.email.length - b.email.length,
      ...getColumnSearchProps("email"),
    },
    {
      title: "Address",
      dataIndex: "address",
      sorter: (a, b) => a.address.length - b.address.length,
      ...getColumnSearchProps("address"),
    },
    {
      title: "Admin",
      dataIndex: "isAdmin",
      filters: [
        {
          text: "True",
          value: "true",
        },
        {
          text: "False",
          value: "false",
        },
      ],
    },
    {
      title: "Phone",
      dataIndex: "phone",
      sorter: (a, b) => a.phone - b.phone,
      ...getColumnSearchProps("phone"),
    },
    { title: "Action", dataIndex: "action", render: renderAction },
  ];

  const dataTable =
    users?.data?.length &&
    users.data.map((user) => ({
      ...user,
      key: user._id,
      isAdmin: user.isAdmin ? "TRUE" : "FALSE",
    }));
  return (
    <div>
      <h1 className={cx("wrapper-header")}>Quan Ly Nguoi Dung</h1>
      <div></div>
      <div style={{ marginTop: 20 }}>
        <TableComponent
          handleDeleteManyUser={handleDeleteManyUser}
          isLoading={isLoadingUsers}
          columns={columns}
          data={dataTable || []}
          onRow={(record) => ({ onClick: () => setRowSelected(record._id) })}
          extraButton={
            <ExportExcel
              data={dataTable || []}
              fileName="users_export"
              columnMapping={{
                name: "Name",
                email: "Email",
                address: "Address",
                phone: "Phone",
                isAdmin: "Admin",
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
      ></ModalComponent>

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
            onFinish={onUpdateUser}
          >
            {["name", "email", "phone", "address"].map((field) => (
              <Form.Item
                key={field}
                label={field.charAt(0).toUpperCase() + field.slice(1)}
              >
                <InputComponent
                  name={field}
                  value={stateUserDetails[field]}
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
              <Button className={cx("button_user")}>Select File</Button>
              {stateUserDetails?.avatar && (
                <img
                  src={stateUserDetails.avatar}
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
        title="Xoa User"
        open={isModalOpenDelete}
        onCancel={handleCancelDelete}
        onOk={handDeleteProduct}
      >
        <Loading isLoading={mutationDelete.isPending}>
          <div>Ban co chac muon xoa nguoi dung nay khong?</div>
        </Loading>
      </ModalComponent>
    </div>
  );
}

export default AdminUser;
