import React, {
    useEffect,
    useRef,
    useState,
    useMemo,
    useCallback,
} from "react"; // Thêm useMemo, useCallback
import { Button, Form, Upload, Space, InputNumber } from "antd";
import {
    PlusOutlined,
    DeleteOutlined,
    EditOutlined,
    SearchOutlined,
} from "@ant-design/icons";
import { useSelector } from "react-redux";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import classNames from "classnames/bind";
import styles from "./AdminProduct.module.scss";

import TableComponent from "../Table/Table";
import InputComponent from "../Input";
import ModalComponent from "../Modal";
import DrawerComponent from "../Drawer/Drawer";
import Loading from "../Loading/Loading";
import ExportExcel from "../ExportExcel/ExportExcel";

import * as ProductService from "../../services/ProductService";
import { useMutationHooks } from "../../hooks/userMutationHook";
import { getBase64 } from "../../utils";
import * as message from "../Message/Message";

const cx = classNames.bind(styles);

function AdminProduct() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);
    const [isOpenDrawer, setIsOpenDrawer] = useState(false);
    const [rowSelected, setRowSelected] = useState("");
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
        discount: "",
    });

    const [stateProductDetails, setStateProductDetails] = useState({
        name: "",
        type: "",
        countInStock: "",
        price: "",
        description: "",
        rating: "",
        discount: "",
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
        queryFn: async () => {
            const res = await ProductService.getAllProduct();
            return res.data || [];
        },
    });

    const queryClient = useQueryClient();

    // ----------------- Mutations -----------------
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

    // ----------------- Fetch Product Details -----------------
    const fetchProductDetails = async (id) => {
        if (!id) return;
        try {
            const res = await ProductService.getDetailsProduct(id);
            if (res?.data) setStateProductDetails(res.data);
        } catch {
            message.error("Không thể lấy chi tiết sản phẩm");
        }
    };

    useEffect(() => {
        if (rowSelected) fetchProductDetails(rowSelected);
    }, [rowSelected]);

    useEffect(() => {
        if (isOpenDrawer && stateProductDetails?._id) {
            detailForm.setFieldsValue(stateProductDetails);
        }
    }, [isOpenDrawer, stateProductDetails]);

    // ----------------- Handlers -----------------
    const handleCreateProduct = (values) => {
        // console.log("onFinish values:", values);
        // console.log("createForm fields:", createForm.getFieldsValue());
        // console.log("discount type:", typeof values.discount, values.discount);
        const payload = {
            ...values,
            image: stateProduct.image,
            price: Number(values.price),
            countInStock: Number(values.countInStock),
            rating: Number(values.rating),
            discount: Number(values.discount) || 0,
        };
        // console.log("Create product payload:", payload);
        mutationCreate.mutate(payload, {
            onSuccess: (res) => {
                console.log("Create product response:", res);
                message.success("Tạo sản phẩm thành công");
                setIsModalOpen(false);
                createForm.resetFields();

                // Backend currently returns discount=0 on create; patch cache
                const created = res?.data;
                const sentDiscount = payload.discount;

                const productQueries = queryClient.getQueriesData({
                    predicate: (q) => q.queryKey?.[0] === "products",
                });

                productQueries.forEach(([key, data]) => {
                    if (!data) return;

                    // Admin list shape: Array of products
                    if (Array.isArray(data)) {
                        const patched = {
                            ...(created || {}),
                            discount: sentDiscount,
                        };
                        const idx = data.findIndex(
                            (p) => p._id === patched._id
                        );
                        const newArr =
                            idx >= 0
                                ? data.map((p) =>
                                      p._id === patched._id ? patched : p
                                  )
                                : [patched, ...data];
                        queryClient.setQueryData(key, newArr);
                        return;
                    }

                    // Home shape: { data: [...], total, totalPage }
                    if (data && Array.isArray(data.data)) {
                        const patched = {
                            ...(created || {}),
                            discount: sentDiscount,
                        };
                        const arr = [...data.data];
                        const idx = arr.findIndex((p) => p._id === patched._id);
                        if (idx >= 0) arr[idx] = patched;
                        else arr.unshift(patched);
                        queryClient.setQueryData(key, { ...data, data: arr });
                        return;
                    }
                });
                // Try to patch server-side discount (create endpoint returns discount=0)
                (async () => {
                    try {
                        if (
                            created?._id &&
                            user?.access_token &&
                            sentDiscount
                        ) {
                            // console.log(
                            //   "Patching created product discount on server",
                            //   created._id,
                            //   sentDiscount
                            // );
                            const resp = await ProductService.updateProduct(
                                created._id,
                                { discount: sentDiscount },
                                user.access_token
                            );
                            // console.log("Patch discount response:", resp);

                            const corrected = resp?.data || {
                                ...created,
                                discount: sentDiscount,
                            };
                            const productQueries2 = queryClient.getQueriesData({
                                predicate: (q) =>
                                    q.queryKey?.[0] === "products",
                            });
                            productQueries2.forEach(([key, data]) => {
                                if (!data) return;
                                if (Array.isArray(data)) {
                                    const newArr = data.map((p) =>
                                        p._id === corrected._id ? corrected : p
                                    );
                                    queryClient.setQueryData(key, newArr);
                                    return;
                                }
                                if (data && Array.isArray(data.data)) {
                                    const arr = data.data.map((p) =>
                                        p._id === corrected._id ? corrected : p
                                    );
                                    queryClient.setQueryData(key, {
                                        ...data,
                                        data: arr,
                                    });
                                    return;
                                }
                            });
                        }
                    } catch (err) {
                        console.error(
                            "Failed to patch discount on server:",
                            err
                        );
                    }
                })();
            },
            onError: () => message.error("Tạo sản phẩm thất bại"),
        });
    };

    const handleUpdateProduct = (values) => {
        const payload = {
            id: rowSelected,
            token: user.access_token,
            ...values,
            price: Number(values.price),
            countInStock: Number(values.countInStock),
            rating: Number(values.rating),
            discount: Number(values.discount) || 0,
        };

        mutationUpdate.mutate(payload, {
            onSuccess: () => {
                message.success("Cập nhật thành công");
                setIsOpenDrawer(false);
                queryClient.invalidateQueries({
                    predicate: (q) => q.queryKey?.[0] === "products",
                });
            },
        });
    };

    const handleDeleteProduct = () => {
        if (!rowSelected || !user?.access_token)
            return message.error("Chưa chọn sản phẩm hoặc chưa đăng nhập");
        mutationDelete.mutate(
            { id: rowSelected, token: user.access_token },
            {
                onSuccess: () => {
                    message.success("Xóa thành công");
                    setIsModalOpenDelete(false);
                    setRowSelected("");
                    refetch();
                },
                onError: () => message.error("Xóa thất bại"),
            }
        );
    };

    const handleDeleteManyProduct = (ids) => {
        if (!user?.access_token) return message.error("Chưa đăng nhập");
        mutationDeleteMany.mutate(
            { ids, token: user.access_token },
            {
                onSuccess: () => {
                    message.success("Xóa thành công");
                    refetch();
                },
                onError: () => message.error("Xóa thất bại"),
            }
        );
    };

    const handleOnChangeAvatar = async ({ fileList }) => {
        const file = fileList[0]?.originFileObj;
        if (!file) return;
        const preview = await getBase64(file);
        setStateProduct((prev) => ({ ...prev, image: preview }));
    };

    const handleOnChangeAvatarDetails = async ({ fileList }) => {
        const file = fileList[0]?.originFileObj;
        if (!file) return;

        const preview = await getBase64(file);

        // Cập nhật preview UI
        setStateProductDetails((prev) => ({
            ...prev,
            image: preview,
        }));

        //  QUAN TRỌNG: set cho Form
        detailForm.setFieldValue("image", preview);
    };

    const renderAction = useCallback(
        (_, record) => (
            <div style={{ display: "flex", gap: 10, cursor: "pointer" }}>
                <DeleteOutlined
                    style={{ color: "red" }}
                    onClick={async () => {
                        setRowSelected(record._id);
                        await fetchProductDetails(record._id);
                        setIsOpenDrawer(true);
                    }}
                />
                <EditOutlined
                    style={{ color: "blue" }}
                    onClick={() => {
                        setRowSelected(record._id);
                        setIsOpenDrawer(true);
                    }}
                />
            </div>
        ),
        []
    );

    // ----------------- Search & Filter -----------------

    const getColumnSearchProps = useCallback(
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
                            setSelectedKeys(
                                e.target.value ? [e.target.value] : []
                            )
                        }
                        onPressEnter={() => confirm()}
                        style={{ marginBottom: 8, display: "block" }}
                    />
                    <Space>
                        <Button
                            type="primary"
                            onClick={() => confirm()}
                            icon={<SearchOutlined />}
                            size="small"
                        >
                            Search
                        </Button>
                        <Button onClick={() => clearFilters?.()} size="small">
                            Reset
                        </Button>
                    </Space>
                </div>
            ),
            filterIcon: (filtered) => (
                <SearchOutlined
                    style={{ color: filtered ? "#1677ff" : undefined }}
                />
            ),
            onFilter: (value, record) =>
                (record[dataIndex] ?? "")
                    .toString()
                    .toLowerCase()
                    .includes(value.toLowerCase()),
        }),
        []
    );

    // --- FIX: Sử dụng useMemo cho columns ---
    const columns = useMemo(
        () => [
            {
                title: "Name",
                dataIndex: "name",
                // Quan trọng: sortDirections và defaultSortOrder nếu cần
                sorter: (a, b) =>
                    String(a.name ?? "").localeCompare(String(b.name ?? "")),
                ...getColumnSearchProps("name"),
            },
            {
                title: "Type",
                dataIndex: "type",
                //  sorter: (a, b) =>
                //      String(a.type ?? "").localeCompare(String(b.type ?? "")),
                //  ...getColumnSearchProps("type"),
            },
            {
                title: "Quantity",
                dataIndex: "countInStock",
            },
            {
                title: "Price",
                dataIndex: "price",
                filters: [
                    { text: ">=5000000", value: ">=" },
                    { text: "<=5000000", value: "<=" },
                ],
                onFilter: (value, record) => {
                    if (value === ">=") {
                        return record.price >= 5000000;
                    }
                    return record.price <= 5000000;
                },
                render: (v) => v?.toLocaleString("vi-VN"),
            },
            {
                title: "Description",
                dataIndex: "description",
                //  ...getColumnSearchProps("description"),
            },
            {
                title: "Discount (%)",
                dataIndex: "discount",
                //  sorter: (a, b) => a.discount - b.discount,
                render: (v) => `${v}%`,
            },
            {
                title: "Rating",
                dataIndex: "rating",
                filters: [
                    {
                        text: ">=3",
                        value: ">=3",
                    },
                    {
                        text: "<3",
                        value: "<3",
                    },
                ],
                onFilter: (value, record) => {
                    if (value === ">=3") {
                        return record.rating >= 3;
                    }
                    return record.rating < 3;
                },
            },

            { title: "Action", dataIndex: "action", render: renderAction },
        ],
        [getColumnSearchProps, renderAction]
    );

    const dataTable =
        products?.map((p) => {
            // console.log("PRODUCT:", p); // 👈 THÊM DÒNG NÀY
            return {
                ...p,
                key: p._id,
                name: p.name ?? "",
                type: p.type ?? "",
                price: p.price ?? 0,
                description: p.description ?? "",
                rating: p.rating ?? 0,
                discount: Number(p.discount) || 0,
            };
        }) || [];

    return (
        <div>
            <h1 className={cx("wrapper-header")}>Quản lý sản phẩm</h1>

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

            <div style={{ marginTop: 20 }}>
                <TableComponent
                    pagination={{ pageSize: 8 }}
                    handleDeleteManyProduct={handleDeleteManyProduct}
                    isLoading={isLoadingProducts}
                    columns={columns}
                    data={dataTable}
                    onRow={(record) => ({
                        onClick: () => setRowSelected(record._id),
                    })}
                    extraButton={
                        <ExportExcel
                            data={dataTable}
                            fileName="products_export"
                        />
                    }
                />
            </div>

            {/* ... Phần Modal và Drawer giữ nguyên ... */}
            <ModalComponent
                title="Tạo sản phẩm"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
            >
                <Loading isLoading={mutationCreate.isPending}>
                    <Form
                        form={createForm}
                        labelCol={{ span: 6 }}
                        wrapperCol={{ span: 18 }}
                        onFinish={handleCreateProduct}
                    >
                        {[
                            "name",
                            "type",
                            "countInStock",
                            "price",
                            "description",
                            "rating",
                            "discount",
                            "image",
                        ].map((f) => (
                            <Form.Item
                                key={f}
                                label={f}
                                name={f}
                                rules={[
                                    {
                                        required: true,
                                        message: `Please input ${f}`,
                                    },
                                ]}
                            >
                                {f === "image" ? (
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 10,
                                        }}
                                    >
                                        <Upload
                                            onChange={handleOnChangeAvatar}
                                            maxCount={1}
                                            showUploadList={false}
                                            beforeUpload={() => false}
                                        >
                                            <Button>Select File</Button>
                                        </Upload>

                                        {stateProduct.image && (
                                            <img
                                                src={stateProduct.image}
                                                alt="avatar"
                                                style={{
                                                    height: 60,
                                                    width: 60,
                                                    borderRadius: "50%",
                                                    objectFit: "cover",
                                                }}
                                            />
                                        )}
                                    </div>
                                ) : f === "discount" ? (
                                    <InputNumber
                                        min={0}
                                        max={100}
                                        style={{ width: "100%" }}
                                    />
                                ) : (
                                    <InputComponent />
                                )}
                            </Form.Item>
                        ))}

                        <Form.Item
                            style={{ textAlign: "right", marginTop: 10 }}
                        >
                            <Button type="primary" htmlType="submit">
                                Submit
                            </Button>
                        </Form.Item>
                    </Form>
                </Loading>
            </ModalComponent>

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
                        onFinish={handleUpdateProduct}
                    >
                        {[
                            "name",
                            "type",
                            "countInStock",
                            "price",
                            "description",
                            "rating",
                            "discount",
                            "image",
                        ].map((f) => (
                            <Form.Item
                                key={f}
                                name={f}
                                label={f}
                                rules={[
                                    {
                                        required: true,
                                        message: `Please input ${f}`,
                                    },
                                ]}
                            >
                                {f === "image" ? (
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Upload
                                            onChange={
                                                handleOnChangeAvatarDetails
                                            }
                                            maxCount={1}
                                            showUploadList={false}
                                            beforeUpload={() => false}
                                        >
                                            <Button>Select File</Button>
                                        </Upload>

                                        {stateProductDetails.image && (
                                            <img
                                                src={stateProductDetails.image}
                                                alt="avatar"
                                                style={{
                                                    height: 60,
                                                    width: 60,
                                                    borderRadius: "50%",
                                                    objectFit: "cover",
                                                }}
                                            />
                                        )}
                                    </div>
                                ) : (
                                    <InputComponent />
                                )}
                            </Form.Item>
                        ))}

                        <Form.Item
                            style={{ textAlign: "right", marginTop: 10 }}
                        >
                            <Button type="primary" htmlType="submit">
                                Apply
                            </Button>
                        </Form.Item>
                    </Form>
                </Loading>
            </DrawerComponent>

            <ModalComponent
                title="Xóa sản phẩm"
                open={isModalOpenDelete}
                onCancel={() => setIsModalOpenDelete(false)}
                onOk={handleDeleteProduct}
            >
                <Loading isLoading={mutationDelete.isPending}>
                    <div>Bạn có chắc muốn xóa sản phẩm này không?</div>
                </Loading>
            </ModalComponent>
        </div>
    );
}

export default AdminProduct;
