import React, { useEffect, useRef, useState, useMemo } from "react";
import { Button, Form, Upload, Space } from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
  UserOutlined,
  CheckCircleOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import classNames from "classnames/bind";
import styles from "./AdminUser.module.scss";

import TableComponent from "../Table";
import ModalComponent from "../Modal";
import DrawerComponent from "../Drawer";
import Loading from "../Loading";
import InputComponent from "../Input";
import ExportExcel from "../ExportExcel/ExportExcel";
import { getBase64 } from "../../utils";
import { useMutationHooks } from "../../hooks/userMutationHook";
import * as UserService from "../../services/UserService";
import * as message from "../Message/Message";

const cx = classNames.bind(styles);

// Helper function to format time ago
const formatTimeAgo = (dateString) => {
  if (!dateString) return "Chưa hoạt động";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Vừa xong";
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  return `${diffDays} ngày trước`;
};

// Helper to check if user is online (last active within 5 minutes)
const isUserOnline = (lastActive) => {
  if (!lastActive) return false;
  const diffMs = new Date() - new Date(lastActive);
  return diffMs < 300000; // 5 minutes
};

function AdminUser() {
  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
  const [isOpenDrawer, setIsOpenDrawer] = useState(false);
  const [rowSelected, setRowSelected] = useState("");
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

  // ----------------- User Statistics -----------------
  const userStats = useMemo(() => {
    const allUsers = users?.data || [];
    const onlineUsers = allUsers.filter((u) => {
      const lastActive = u.lastActive || u.updatedAt || u.createdAt;
      return isUserOnline(lastActive);
    });
    const offlineUsers = allUsers.length - onlineUsers.length;

    return {
      total: allUsers.length,
      online: onlineUsers.length,
      offline: offlineUsers,
    };
  }, [users]);

  // ----------------- Mutations -----------------
  const mutationUpdate = useMutationHooks(({ id, token, ...data }) =>
    UserService.updateUser(id, data, token),
  );
  const mutationDelete = useMutationHooks(({ id, token }) =>
    UserService.deleteUser(id, token),
  );
  const mutationDeleteMany = useMutationHooks(({ token, ...ids }) =>
    UserService.deleteManyUser(ids, token),
  );

  // ----------------- Fetch User Details -----------------
  const fetchUserDetails = async (id) => {
    if (!id) return;
    try {
      const res = await UserService.getDetailsUser(id);
      if (res?.data) setStateUserDetails(res.data);
    } catch {
      message.error("Không thể lấy chi tiết user");
    }
  };

  useEffect(() => {
    if (rowSelected) fetchUserDetails(rowSelected);
  }, [rowSelected]);

  useEffect(() => {
    if (isOpenDrawer) {
      detailForm.setFieldsValue(stateUserDetails);
    }
  }, [stateUserDetails, isOpenDrawer, detailForm]);

  // ----------------- Handlers -----------------
  const handleDeleteUser = () => {
    if (!rowSelected || !user?.access_token)
      return message.error("Chưa chọn user hoặc chưa đăng nhập");
    mutationDelete.mutate(
      { id: rowSelected, token: user.access_token },
      {
        onSuccess: () => {
          message.success("Xóa user thành công");
          setIsModalOpenDelete(false);
          setRowSelected("");
          refetch();
        },
        onError: () => message.error("Xóa user thất bại"),
      },
    );
  };

  const handleDeleteManyUser = (ids) => {
    if (!user?.access_token) return message.error("Chưa đăng nhập");
    mutationDeleteMany.mutate(
      { ids, token: user.access_token },
      {
        onSuccess: () => {
          message.success("Xóa nhiều user thành công");
          refetch();
        },
        onError: () => message.error("Xóa nhiều user thất bại"),
      },
    );
  };

  const handleChangeDetails = (e) => {
    const { name, value } = e.target;
    setStateUserDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangeAvatar = async ({ fileList }) => {
    const file = fileList[0]?.originFileObj;
    if (!file) return;
    const preview = await getBase64(file);
    setStateUserDetails((prev) => ({ ...prev, avatar: preview }));
  };

  const handleUpdateUser = async () => {
    try {
      await detailForm.validateFields(); // validate chạy
      mutationUpdate.mutate({
        id: rowSelected,
        token: user.access_token,
        ...stateUserDetails,
      });
    } catch {
      console.log("Loi form , khong submit");
    }
  };

  useEffect(() => {
    if (mutationUpdate.isSuccess) {
      message.success("Cập nhật user thành công");
      setIsOpenDrawer(false);
      refetch();
    }
    if (mutationUpdate.isError) message.error("Cập nhật user thất bại");
  }, [mutationUpdate.isSuccess, mutationUpdate.isError, refetch]);

  const handleOpenDrawer = () => {
    if (rowSelected) fetchUserDetails(rowSelected);
    setIsOpenDrawer(true);
  };

  const renderAction = () => (
    <div
      style={{
        display: "flex",
        gap: 10,
        cursor: "pointer",
        fontSize: 18,
      }}
    >
      <DeleteOutlined
        style={{ color: "red" }}
        onClick={() => setIsModalOpenDelete(true)}
      />
      <EditOutlined style={{ color: "blue" }} onClick={handleOpenDrawer} />
    </div>
  );

  // ----------------- Search & Filter -----------------

  const getColumnSearchProps = React.useCallback(
    (dataIndex) => ({
      filterDropdown: ({
        setSelectedKeys,
        selectedKeys,
        confirm,
        clearFilters,
      }) => (
        <div style={{ padding: 8 }}>
          <InputComponent
            ref={searchInput}
            placeholder={`Search ${dataIndex}`}
            value={selectedKeys[0]}
            onChange={(e) =>
              setSelectedKeys(e.target.value ? [e.target.value] : [])
            }
            onPressEnter={() => confirm()}
            style={{ marginBottom: 8, display: "block" }}
          />
          <Space>
            <Button type="primary" onClick={() => confirm()}>
              Search
            </Button>
            <Button onClick={() => clearFilters?.()}>Reset</Button>
          </Space>
        </div>
      ),
      filterIcon: (filtered) => (
        <SearchOutlined style={{ color: filtered ? "#1677ff" : undefined }} />
      ),
      onFilter: (value, record) =>
        (record[dataIndex] ?? "")
          .toString()
          .toLowerCase()
          .includes(value.toLowerCase()),
    }),
    [],
  );

  // ----------------- Table Columns -----------------
  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      sorter: (a, b) =>
        String(a.name ?? "").localeCompare(String(b.name ?? "")),
      ...getColumnSearchProps("name"),
    },
    {
      title: "Email",
      dataIndex: "email",
      sorter: (a, b) =>
        String(a.email ?? "").localeCompare(String(b.email ?? "")),
      ...getColumnSearchProps("email"),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (_, record) => {
        const lastActive = record.lastActive || record.updatedAt;
        const online = isUserOnline(lastActive);
        return (
          <Space>
            {online ? (
              <CheckCircleOutlined style={{ color: "#52c41a" }} />
            ) : (
              <StopOutlined style={{ color: "#ff4d4f" }} />
            )}
            <span>{online ? "Online" : "Offline"}</span>
          </Space>
        );
      },
      filters: [
        { text: "Online", value: "online" },
        { text: "Offline", value: "offline" },
      ],
      onFilter: (value, record) => {
        const lastActive = record.lastActive || record.updatedAt;
        const online = isUserOnline(lastActive);
        return value === "online" ? online : !online;
      },
    },
    {
      title: "Last Active",
      dataIndex: "lastActive",
      render: (_, record) =>
        formatTimeAgo(record.lastActive || record.updatedAt),
      sorter: (a, b) => {
        const dateA = new Date(a.lastActive || a.updatedAt || 0);
        const dateB = new Date(b.lastActive || b.updatedAt || 0);
        return dateB - dateA;
      },
    },
    {
      title: "Address",
      dataIndex: "address",
      sorter: (a, b) =>
        String(a.address ?? "").localeCompare(String(b.address ?? "")),
      ...getColumnSearchProps("address"),
    },
    {
      title: "Admin",
      dataIndex: "isAdmin",
      filters: [
        { text: "True", value: "TRUE" },
        { text: "False", value: "FALSE" },
      ],
      onFilter: (value, record) => record.isAdmin === value,
    },
    {
      title: "Phone",
      dataIndex: "phone",
      sorter: (a, b) =>
        String(a.phone ?? "").localeCompare(String(b.phone ?? "")),
      ...getColumnSearchProps("phone"),
    },
    { title: "Action", dataIndex: "action", render: renderAction },
  ];

  const dataTable =
    users?.data?.map((u) => ({
      ...u,
      key: u._id,
      name: u.name ?? "",
      email: u.email ?? "",
      address: u.address ?? "",
      phone: u.phone ?? "",
      isAdmin: u.isAdmin ? "TRUE" : "FALSE",
    })) || [];

  return (
    <div>
      <h1 className={cx("wrapper-header")}>Quản lý người dùng</h1>

      {/* Statistics Cards */}
      <div className={cx("stats-container")}>
        <div className={cx("stat-card", "total")}>
          <UserOutlined className={cx("stat-icon")} />
          <div className={cx("stat-content")}>
            <div className={cx("stat-value")}>{userStats.total}</div>
            <div className={cx("stat-label")}>Tổng User</div>
          </div>
        </div>
        <div className={cx("stat-card", "online")}>
          <CheckCircleOutlined className={cx("stat-icon")} />
          <div className={cx("stat-content")}>
            <div className={cx("stat-value")}>{userStats.online}</div>
            <div className={cx("stat-label")}>Đang Online</div>
          </div>
        </div>
        <div className={cx("stat-card", "offline")}>
          <StopOutlined className={cx("stat-icon")} />
          <div className={cx("stat-content")}>
            <div className={cx("stat-value")}>{userStats.offline}</div>
            <div className={cx("stat-label")}>Offline</div>
          </div>
        </div>
      </div>

      <TableComponent
        pagination={{ pageSize: 10 }}
        handleDeleteManyUser={handleDeleteManyUser}
        isLoading={isLoadingUsers}
        columns={columns}
        data={dataTable}
        onRow={(record) => ({
          onClick: () => setRowSelected(record._id),
        })}
        extraButton={
          <ExportExcel
            data={dataTable}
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

      {/* Drawer Update */}
      <DrawerComponent
        title="Chi tiết user"
        isOpen={isOpenDrawer}
        onClose={() => setIsOpenDrawer(false)}
        width="80%"
      >
        <Loading isLoading={mutationUpdate.isPending}>
          <Form
            form={detailForm}
            labelCol={{ span: 3 }}
            wrapperCol={{ span: 22 }}
            onFinish={handleUpdateUser}
          >
            {["name", "email", "phone", "address", "city"].map((field) => (
              <Form.Item
                key={field}
                name={field}
                label={field.charAt(0).toUpperCase() + field.slice(1)}
                rules={[
                  {
                    required: true,
                    message: `Vui long nhap ${field}`,
                  },
                ]}
              >
                <InputComponent
                  name={field}
                  value={stateUserDetails[field]}
                  onChange={handleChangeDetails}
                />
              </Form.Item>
            ))}
            <Upload
              onChange={handleChangeAvatar}
              maxCount={1}
              showUploadList={false}
              beforeUpload={() => false}
            >
              <Button>Select File</Button>
              {stateUserDetails.avatar && (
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

      {/* Modal Delete */}
      <ModalComponent
        title="Xóa User"
        open={isModalOpenDelete}
        onCancel={() => setIsModalOpenDelete(false)}
        onOk={handleDeleteUser}
      >
        <Loading isLoading={mutationDelete.isPending}>
          <div>Bạn có chắc muốn xóa người dùng này không?</div>
        </Loading>
      </ModalComponent>
    </div>
  );
}

export default AdminUser;
