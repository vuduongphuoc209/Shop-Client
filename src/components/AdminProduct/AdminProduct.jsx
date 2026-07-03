import React, {
    useEffect,
    useRef,
    useState,
    useMemo,
    useCallback,
} from "react"; // Thêm useMemo, useCallback
import { Button, Form, Upload, Space, InputNumber, Input, Select } from "antd";
import {
    PlusOutlined,
    DeleteOutlined,
    EditOutlined,
    SearchOutlined,
    UploadOutlined,
} from "@ant-design/icons";

const { TextArea } = Input;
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
import EllipsisText from "../EllipsisText/EllipsisText";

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
        specifications: "",
        reviewContent: "",
        image: "",
        type: "",
        countInStock: "",
        rating: "",
        discount: "",
        memoryOptions: [],
        colors: [],
    });

    const [stateProductDetails, setStateProductDetails] = useState({
        name: "",
        type: "",
        countInStock: "",
        price: "",
        description: "",
        specifications: "",
        reviewContent: "",
        rating: "",
        discount: "",
        image: "",
        memoryOptions: [],
        colors: [],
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
    const mutationCreate = useMutationHooks((data) =>
        ProductService.createProduct(data, user?.access_token),
    );
    const mutationUpdate = useMutationHooks(({ id, token, ...data }) =>
        ProductService.updateProduct(id, data, token),
    );
    const mutationDelete = useMutationHooks(({ id, token }) =>
        ProductService.deleteProduct(id, token),
    );
    const mutationDeleteMany = useMutationHooks(({ token, ...ids }) =>
        ProductService.deleteManyProduct(ids, token),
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
    }, [isOpenDrawer, stateProductDetails, detailForm]);

    const formatType = (value) => {
        if (typeof value !== "string") return value;
        const v = value.trim();
        if (!v) return v;
        return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
    };

    const normalizeMemoryOptions = (value = "") => {
        if (Array.isArray(value)) {
            return value.map((item) => String(item).trim()).filter(Boolean);
        }
        if (typeof value === "string") {
            const v = value.trim();
            if (!v) return [];
            // comma separated
            if (v.includes(","))
                return v
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
            // space separated
            if (/\s+/.test(v))
                return v
                    .split(/\s+/)
                    .map((s) => s.trim())
                    .filter(Boolean);

            // try to extract common memory tokens like 128GB, 256GB, 1TB etc.
            const re = /(\d+\s*(GB|TB|MB|G|B))/gi;
            const matches = Array.from(v.matchAll(re)).map((m) =>
                m[0].replace(/\s+/g, ""),
            );
            if (matches.length)
                return matches.map((s) => s.trim()).filter(Boolean);

            // fallback: return raw string as single option
            return [v];
        }
        return [];
    };

    const addColorVariant = (setter) => {
        setter((prev) => ({
            ...prev,
            colors: [
                ...(prev.colors || []),
                { name: "", code: "#ffffff", image: "", images: [] },
            ],
        }));
    };

    const updateColorVariant = (setter, index, patch) => {
        setter((prev) => {
            const nextColors = [...(prev.colors || [])];
            nextColors[index] = {
                ...(nextColors[index] || {}),
                ...patch,
            };
            return { ...prev, colors: nextColors };
        });
    };

    const handleColorImageChange = async (fileList, setter, index) => {
        const file = fileList[0]?.originFileObj;
        if (!file) return;
        const preview = await getBase64(file);
        updateColorVariant(setter, index, {
            image: preview,
            images: [preview],
        });
    };

    // ----------------- Handlers -----------------
    const handleCreateProduct = (values) => {
        const payload = {
            ...values,
            specifications: values.specifications,
            type: formatType(values.type),
            image: stateProduct.image,
            price: Number(values.price),
            countInStock: Number(values.countInStock),
            rating: Number(values.rating),
            discount: Number(values.discount) || 0,
            memoryOptions: stateProduct.memoryOptions || [],
            colors: stateProduct.colors || [],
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
                            (p) => p._id === patched._id,
                        );
                        const newArr =
                            idx >= 0
                                ? data.map((p) =>
                                      p._id === patched._id ? patched : p,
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
                                user.access_token,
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
                                        p._id === corrected._id ? corrected : p,
                                    );
                                    queryClient.setQueryData(key, newArr);
                                    return;
                                }
                                if (data && Array.isArray(data.data)) {
                                    const arr = data.data.map((p) =>
                                        p._id === corrected._id ? corrected : p,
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
                            err,
                        );
                    }
                })();
            },
            onError: (err) => {
                const status = err?.response?.status;
                if (status === 401 || status === 403) {
                    message.error(
                        "Bạn cần đăng nhập tài khoản Admin để tạo sản phẩm",
                    );
                    return;
                }
                message.error("Tạo sản phẩm thất bại");
            },
        });
    };

    const handleUpdateProduct = (values) => {
        const payload = {
            id: rowSelected,
            token: user.access_token,
            ...values,
            type: formatType(values.type),
            price: Number(values.price),
            countInStock: Number(values.countInStock),
            rating: Number(values.rating),
            discount: Number(values.discount) || 0,
            memoryOptions: stateProductDetails.memoryOptions || [],
            colors: stateProductDetails.colors || [],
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
            },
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
            },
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
                    onClick={() => {
                        setRowSelected(record._id);
                        setIsModalOpenDelete(true);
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
        [],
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
                                e.target.value ? [e.target.value] : [],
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
        [],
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
                render: (text) => <EllipsisText text={text} />,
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
                key: "description",
                width: 300,
                render: (text) => <EllipsisText text={text} />,
                //  ...getColumnSearchProps("description"),
            },
            {
                title: "Specifications",
                dataIndex: "specifications",
                width: 200,
                render: (text) => <EllipsisText text={text} />,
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
        [getColumnSearchProps, renderAction],
    );

    const dataTable =
        products?.map((p) => {
            return {
                ...p,
                key: p._id,
                name: p.name ?? "",
                type: p.type ?? "",
                price: p.price ?? 0,
                description: p.description ?? "",
                rating: p.rating ?? 0,
                discount: Number(p.discount) || 0,
                countInStock: Number(p.countInStock ?? 0),
            };
        }) || [];

    return (
        <div className={cx("admin-product-container")}>
            <div className={cx("hero-card")}>
                <div className={cx("hero-copy")}>
                    <h1 className={cx("wrapper-header")}>Quản lý sản phẩm</h1>
                    <p className={cx("hero-subtitle")}>
                        Theo dõi hàng tồn kho, tìm kiếm sản phẩm nhanh và thao
                        tác quản trị hiệu quả như các nền tảng thương mại hiện
                        đại.
                    </p>
                </div>
                <Button
                    // type="primary"
                    // size="large"
                    icon={<PlusOutlined />}
                    onClick={() => setIsModalOpen(true)}
                    className={cx("add-product-btn")}
                >
                    Thêm sản phẩm mới
                </Button>
            </div>

            <div className={cx("table-section")}>
                <div className={cx("table-toolbar")}>
                    <div>
                        <h2 className={cx("panel-title")}>
                            Danh sách sản phẩm
                        </h2>
                        <p className={cx("panel-subtitle")}>
                            Sắp xếp, tìm kiếm và chỉnh sửa nhanh trong một bảng
                            thống nhất.
                        </p>
                    </div>
                </div>

                <TableComponent
                    pagination={{
                        pageSize: 8,
                        showQuickJumper: true,
                        showTotal: (total) => `Tổng ${total} sản phẩm`,
                    }}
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

            {/* Modal Tạo sản phẩm */}
            <ModalComponent
                title={
                    <span className={cx("modal-title")}>
                        <PlusOutlined /> Tạo sản phẩm mới
                    </span>
                }
                open={isModalOpen}
                onCancel={() => {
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
                        discount: "",
                    });
                }}
                footer={null}
                width={700}
                className={cx("create-modal")}
                destroyOnClose
            >
                <Loading isLoading={mutationCreate.isPending}>
                    <Form
                        form={createForm}
                        layout="vertical"
                        onFinish={handleCreateProduct}
                        className={cx("product-form")}
                    >
                        <div className={cx("form-row")}>
                            {/* Name */}
                            <Form.Item
                                label="Tên sản phẩm"
                                name="name"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập tên sản phẩm",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputComponent placeholder="Nhập tên sản phẩm" />
                            </Form.Item>
                            {/* Type */}
                            <Form.Item
                                label="Loại sản phẩm"
                                name="type"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập loại sản phẩm",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputComponent placeholder="Ví dụ: Điện thoại, Laptop..." />
                            </Form.Item>
                        </div>
                        <div className={cx("form-row")}>
                            {/* Price */}
                            <Form.Item
                                label="Giá (VNĐ)"
                                name="price"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập giá sản phẩm",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputNumber
                                    min={0}
                                    style={{ width: "100%" }}
                                    placeholder="Nhập giá"
                                    formatter={(value) =>
                                        `${value}`.replace(
                                            /\B(?=(\d{3})+(?!\d))/g,
                                            ",",
                                        )
                                    }
                                    parser={(value) =>
                                        value.replace(/\$\s?|(,*)/g, "")
                                    }
                                />
                            </Form.Item>
                            {/* Count in stock */}
                            <Form.Item
                                label="Số lượng tồn kho"
                                name="countInStock"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập số lượng",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputNumber
                                    min={0}
                                    style={{ width: "100%" }}
                                    placeholder="Nhập số lượng"
                                />
                            </Form.Item>
                        </div>
                        {/* Description */}
                        <Form.Item
                            label="Mô tả sản phẩm"
                            name="description"
                            rules={[
                                {
                                    required: true,
                                    message: "Vui lòng nhập mô tả sản phẩm",
                                },
                                {
                                    min: 10,
                                    message: "Mô tả phải có ít nhất 10 ký tự",
                                },
                            ]}
                            className={cx("form-item")}
                        >
                            <TextArea
                                rows={4}
                                placeholder="Nhập mô tả chi tiết về sản phẩm (tính năng, thông số kỹ thuật, ưu điểm...)"
                                showCount
                                maxLength={1000}
                            />
                        </Form.Item>
                        <div className={cx("form-row")}>
                            {/* Rating */}
                            <Form.Item
                                label="Đánh giá (1-5)"
                                name="rating"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập đánh giá",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputNumber
                                    min={1}
                                    max={5}
                                    step={0.1}
                                    style={{ width: "100%" }}
                                    placeholder="1.0 - 5.0"
                                />
                            </Form.Item>
                            {/* Discount */}
                            <Form.Item
                                label="Giảm giá (%)"
                                name="discount"
                                rules={[
                                    {
                                        required: true,
                                        message:
                                            "Vui lòng nhập phần trăm giảm giá",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputNumber
                                    min={0}
                                    max={100}
                                    style={{ width: "100%" }}
                                    placeholder="0 - 100"
                                />
                            </Form.Item>
                            {/* specifications */}
                            <Form.Item
                                label="Thông số kỹ thuật"
                                name="specifications"
                                rules={[
                                    {
                                        required: true,
                                        message:
                                            "Vui lòng nhập thông số kỹ thuật",
                                    },
                                ]}
                            >
                                <TextArea
                                    rows={4}
                                    placeholder="Ví dụ:
                                    - Màn hình: OLED
                                    - Chip: Apple S11
                                    - Pin: 24h
                                    - Chống nước: IP68"
                                />
                            </Form.Item>
                        </div>
                        {/* // Memory Options "bộ nhớ khả dụng" */}
                        <Form.Item
                            label="Bộ nhớ khả dụng"
                            className={cx("form-item")}
                        >
                            <Select
                                mode="tags"
                                tokenSeparators={[",", " "]}
                                placeholder="Nhập và nhấn Enter hoặc , để thêm"
                                value={stateProduct.memoryOptions || []}
                                onChange={(values) =>
                                    setStateProduct((prev) => ({
                                        ...prev,
                                        memoryOptions:
                                            normalizeMemoryOptions(values),
                                    }))
                                }
                                style={{ width: "100%" }}
                            />
                        </Form.Item>
                        {/* // Color Variants */}
                        <Form.Item
                            label="Màu sắc sản phẩm"
                            className={cx("form-item")}
                        >
                            <div className={cx("variant-list")}>
                                {(stateProduct.colors || []).map(
                                    (color, index) => (
                                        <div
                                            key={index}
                                            className={cx("variant-card")}
                                        >
                                            <Input
                                                placeholder="Tên màu"
                                                value={color.name}
                                                onChange={(e) =>
                                                    updateColorVariant(
                                                        setStateProduct,
                                                        index,
                                                        {
                                                            name: e.target
                                                                .value,
                                                        },
                                                    )
                                                }
                                                style={{ marginBottom: 8 }}
                                            />
                                            <div className={cx("variant-row")}>
                                                <Input
                                                    type="color"
                                                    value={
                                                        color.code || "#ffffff"
                                                    }
                                                    onChange={(e) =>
                                                        updateColorVariant(
                                                            setStateProduct,
                                                            index,
                                                            {
                                                                code: e.target
                                                                    .value,
                                                            },
                                                        )
                                                    }
                                                    style={{
                                                        width: 56,
                                                        padding: 2,
                                                    }}
                                                />
                                                <Upload
                                                    onChange={({ fileList }) =>
                                                        handleColorImageChange(
                                                            fileList,
                                                            setStateProduct,
                                                            index,
                                                        )
                                                    }
                                                    maxCount={1}
                                                    showUploadList={false}
                                                    beforeUpload={() => false}
                                                >
                                                    <Button
                                                        icon={
                                                            <UploadOutlined />
                                                        }
                                                    >
                                                        Ảnh màu
                                                    </Button>
                                                </Upload>
                                                <Button
                                                    danger
                                                    onClick={() =>
                                                        setStateProduct(
                                                            (prev) => ({
                                                                ...prev,
                                                                colors: prev.colors.filter(
                                                                    (_, idx) =>
                                                                        idx !==
                                                                        index,
                                                                ),
                                                            }),
                                                        )
                                                    }
                                                >
                                                    Xóa
                                                </Button>
                                            </div>
                                            {color.image && (
                                                <img
                                                    src={color.image}
                                                    alt={
                                                        color.name ||
                                                        `color-${index}`
                                                    }
                                                    className={cx(
                                                        "variant-preview",
                                                    )}
                                                />
                                            )}
                                        </div>
                                    ),
                                )}
                                <Button
                                    onClick={() =>
                                        addColorVariant(setStateProduct)
                                    }
                                >
                                    + Thêm màu
                                </Button>
                            </div>
                        </Form.Item>
                        {/* Image */}
                        <Form.Item
                            label="Hình ảnh sản phẩm"
                            name="image"
                            rules={[
                                {
                                    required: true,
                                    message: "Vui lòng chọn hình ảnh",
                                },
                            ]}
                            className={cx("form-item")}
                        >
                            <div className={cx("upload-section")}>
                                <Upload
                                    onChange={handleOnChangeAvatar}
                                    maxCount={1}
                                    showUploadList={false}
                                    beforeUpload={() => false}
                                    className={cx("upload-wrapper")}
                                >
                                    <Button
                                        icon={<UploadOutlined />}
                                        className={cx("upload-btn")}
                                    >
                                        Chọn hình ảnh
                                    </Button>
                                </Upload>
                                {stateProduct.image && (
                                    <div className={cx("image-preview")}>
                                        <img
                                            src={stateProduct.image}
                                            alt="preview"
                                            className={cx("preview-img")}
                                        />
                                        <span className={cx("preview-label")}>
                                            Ảnh xem trước
                                        </span>
                                    </div>
                                )}
                            </div>
                        </Form.Item>
                        {/* Actions */}
                        <Form.Item className={cx("form-actions")}>
                            <Space>
                                <Button
                                    onClick={() => {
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
                                            discount: "",
                                            memoryOptions: [],
                                            colors: [],
                                        });
                                    }}
                                >
                                    Hủy
                                </Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                >
                                    Tạo sản phẩm
                                </Button>
                            </Space>
                        </Form.Item>
                    </Form>
                </Loading>
            </ModalComponent>

            <DrawerComponent
                title={
                    <span className={cx("drawer-title")}>
                        <EditOutlined /> Chỉnh sửa sản phẩm
                    </span>
                }
                isOpen={isOpenDrawer}
                onClose={() => {
                    setIsOpenDrawer(false);
                    setRowSelected("");
                }}
                width="50%"
                className={cx("edit-drawer")}
                destroyOnClose
            >
                <Loading isLoading={mutationUpdate.isPending}>
                    <Form
                        form={detailForm}
                        layout="vertical"
                        onFinish={handleUpdateProduct}
                        className={cx("product-form")}
                    >
                        <div className={cx("form-row")}>
                            <Form.Item
                                label="Tên sản phẩm"
                                name="name"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập tên sản phẩm",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputComponent placeholder="Nhập tên sản phẩm" />
                            </Form.Item>

                            <Form.Item
                                label="Loại sản phẩm"
                                name="type"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập loại sản phẩm",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputComponent placeholder="Ví dụ: Điện thoại, Laptop..." />
                            </Form.Item>
                        </div>

                        <div className={cx("form-row")}>
                            <Form.Item
                                label="Giá (VNĐ)"
                                name="price"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập giá sản phẩm",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputNumber
                                    min={0}
                                    style={{ width: "100%" }}
                                    placeholder="Nhập giá"
                                    formatter={(value) =>
                                        `${value}`.replace(
                                            /\B(?=(\d{3})+(?!\d))/g,
                                            ",",
                                        )
                                    }
                                    parser={(value) =>
                                        value.replace(/\$\s?|(,*)/g, "")
                                    }
                                />
                            </Form.Item>

                            <Form.Item
                                label="Số lượng tồn kho"
                                name="countInStock"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập số lượng",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputNumber
                                    min={0}
                                    style={{ width: "100%" }}
                                    placeholder="Nhập số lượng"
                                />
                            </Form.Item>
                        </div>

                        <Form.Item
                            label="Mô tả sản phẩm"
                            name="description"
                            rules={[
                                {
                                    required: true,
                                    message: "Vui lòng nhập mô tả sản phẩm",
                                },
                                {
                                    min: 10,
                                    message: "Mô tả phải có ít nhất 10 ký tự",
                                },
                            ]}
                            className={cx("form-item")}
                        >
                            <TextArea
                                rows={5}
                                placeholder="Nhập mô tả chi tiết về sản phẩm (tính năng, thông số kỹ thuật, ưu điểm...)"
                                showCount
                                maxLength={10000}
                                autoSize={{ minRows: 5, maxRows: 10 }}
                                style={{ maxWidth: 500 }}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Thông số kỹ thuật"
                            name="specifications"
                        >
                            <TextArea rows={4} />
                        </Form.Item>

                        <div className={cx("form-row")}>
                            <Form.Item
                                label="Đánh giá (1-5)"
                                name="rating"
                                rules={[
                                    {
                                        required: true,
                                        message: "Vui lòng nhập đánh giá",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputNumber
                                    min={1}
                                    max={5}
                                    step={0.1}
                                    style={{ width: "100%" }}
                                    placeholder="1.0 - 5.0"
                                />
                            </Form.Item>

                            <Form.Item
                                label="Giảm giá (%)"
                                name="discount"
                                rules={[
                                    {
                                        required: true,
                                        message:
                                            "Vui lòng nhập phần trăm giảm giá",
                                    },
                                ]}
                                className={cx("form-item")}
                            >
                                <InputNumber
                                    min={0}
                                    max={100}
                                    style={{ width: "100%" }}
                                    placeholder="0 - 100"
                                />
                            </Form.Item>
                        </div>

                        <Form.Item
                            label="Bộ nhớ khả dụng"
                            className={cx("form-item")}
                        >
                            <Select
                                mode="tags"
                                tokenSeparators={[",", " "]}
                                placeholder="Nhập và nhấn Enter hoặc , để thêm"
                                value={stateProductDetails.memoryOptions || []}
                                onChange={(values) =>
                                    setStateProductDetails((prev) => ({
                                        ...prev,
                                        memoryOptions:
                                            normalizeMemoryOptions(values),
                                    }))
                                }
                                style={{ width: "100%" }}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Màu sắc sản phẩm"
                            className={cx("form-item")}
                        >
                            <div className={cx("variant-list")}>
                                {(stateProductDetails.colors || []).map(
                                    (color, index) => (
                                        <div
                                            key={index}
                                            className={cx("variant-card")}
                                        >
                                            <Input
                                                placeholder="Tên màu"
                                                value={color.name}
                                                onChange={(e) =>
                                                    updateColorVariant(
                                                        setStateProductDetails,
                                                        index,
                                                        {
                                                            name: e.target
                                                                .value,
                                                        },
                                                    )
                                                }
                                                style={{ marginBottom: 8 }}
                                            />
                                            <div className={cx("variant-row")}>
                                                <Input
                                                    type="color"
                                                    value={
                                                        color.code || "#ffffff"
                                                    }
                                                    onChange={(e) =>
                                                        updateColorVariant(
                                                            setStateProductDetails,
                                                            index,
                                                            {
                                                                code: e.target
                                                                    .value,
                                                            },
                                                        )
                                                    }
                                                    style={{
                                                        width: 56,
                                                        padding: 2,
                                                    }}
                                                />
                                                <Upload
                                                    onChange={({ fileList }) =>
                                                        handleColorImageChange(
                                                            fileList,
                                                            setStateProductDetails,
                                                            index,
                                                        )
                                                    }
                                                    maxCount={1}
                                                    showUploadList={false}
                                                    beforeUpload={() => false}
                                                >
                                                    <Button
                                                        icon={
                                                            <UploadOutlined />
                                                        }
                                                    >
                                                        Ảnh màu
                                                    </Button>
                                                </Upload>
                                                <Button
                                                    danger
                                                    onClick={() =>
                                                        setStateProductDetails(
                                                            (prev) => ({
                                                                ...prev,
                                                                colors: prev.colors.filter(
                                                                    (_, idx) =>
                                                                        idx !==
                                                                        index,
                                                                ),
                                                            }),
                                                        )
                                                    }
                                                >
                                                    Xóa
                                                </Button>
                                            </div>
                                            {color.image && (
                                                <img
                                                    src={color.image}
                                                    alt={
                                                        color.name ||
                                                        `color-${index}`
                                                    }
                                                    className={cx(
                                                        "variant-preview",
                                                    )}
                                                />
                                            )}
                                        </div>
                                    ),
                                )}
                                <Button
                                    onClick={() =>
                                        addColorVariant(setStateProductDetails)
                                    }
                                >
                                    + Thêm màu
                                </Button>
                            </div>
                        </Form.Item>

                        <Form.Item
                            label="Hình ảnh sản phẩm"
                            name="image"
                            rules={[
                                {
                                    required: true,
                                    message: "Vui lòng chọn hình ảnh",
                                },
                            ]}
                            className={cx("form-item")}
                        >
                            <div className={cx("upload-section")}>
                                <Upload
                                    onChange={handleOnChangeAvatarDetails}
                                    maxCount={1}
                                    showUploadList={false}
                                    beforeUpload={() => false}
                                    className={cx("upload-wrapper")}
                                >
                                    <Button
                                        icon={<UploadOutlined />}
                                        className={cx("upload-btn")}
                                    >
                                        Chọn hình ảnh
                                    </Button>
                                </Upload>
                                {stateProductDetails.image && (
                                    <div className={cx("image-preview")}>
                                        <img
                                            src={stateProductDetails.image}
                                            alt="preview"
                                            className={cx("preview-img")}
                                        />
                                        <span className={cx("preview-label")}>
                                            Ảnh xem trước
                                        </span>
                                    </div>
                                )}
                            </div>
                        </Form.Item>

                        <Form.Item className={cx("form-actions")}>
                            <Space>
                                <Button
                                    onClick={() => {
                                        setIsOpenDrawer(false);
                                        setRowSelected("");
                                    }}
                                >
                                    Hủy
                                </Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                >
                                    Cập nhật
                                </Button>
                            </Space>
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
