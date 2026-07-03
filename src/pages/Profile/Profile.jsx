import React, { useEffect, useState } from "react";
import classNames from "classnames/bind";
import styles from "./Profile.module.scss";
import InputComponent from "../../components/Input";
import ButtonComponent from "../../components/Button/Button";
import { useDispatch, useSelector } from "react-redux";
import { updateUser } from "../../redux/slides/userSlide";
import * as UserService from "../../services/UserService";
import { useMutationHooks } from "../../hooks/userMutationHook";
import Loading from "../../components/Loading/Loading";
import * as message from "../../components/Message/Message";
import { Button, Upload } from "antd";
import {
    LeftOutlined,
    UploadOutlined,
    UserOutlined,
    MailOutlined,
    PhoneOutlined,
    HomeOutlined,
    EnvironmentOutlined,
} from "@ant-design/icons";
import { getBase64 } from "../../utils";
import { useNavigate } from "react-router-dom";

const cx = classNames.bind(styles);

const Profile = () => {
    const navigate = useNavigate();
    const user = useSelector((state) => state.user);
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [avatar, setAvatar] = useState("");

    const mutation = useMutationHooks((data) => {
        const { id, access_token, ...rests } = data;
        return UserService.updateUser(id, rests, access_token);
    });

    const dispatch = useDispatch();
    const { data, isPending, isSuccess, isError } = mutation;
    // console.log("data", data);

    useEffect(() => {
        setEmail(user?.email);
        setName(user?.name);
        setPhone(user?.phone);
        setAddress(user?.address);
        setCity(user?.city);
        setAvatar(user?.avatar);
    }, [user]);

    useEffect(() => {
        if (isSuccess && data?.data) {
            dispatch(
                updateUser({
                    ...data.data,
                    access_token: user.access_token,
                }),
            );
            message.success("Cập nhật thành công");
        }

        if (isError) {
            message.error("Cập nhật thất bại");
        }
    }, [isSuccess, isError, data]);

    const handleOnchangeEmail = (e) => setEmail(e.target.value);
    const handleOnchangeName = (e) => setName(e.target.value);
    const handleOnchangePhone = (e) => setPhone(e.target.value);
    const handleOnchangeAddress = (e) => setAddress(e.target.value);
    const handleOnchangeCity = (e) => setCity(e.target.value);

    const handleOnchangeAvatar = async ({ fileList }) => {
        const file = fileList[0];
        if (!file.url && !file.preview) {
            file.preview = await getBase64(file.originFileObj);
        }
        setAvatar(file.preview);
    };

    const handleUpdate = () => {
        mutation.mutate({
            id: user?.id,
            email,
            name,
            phone,
            address,
            avatar,
            city,
            access_token: user?.access_token,
        });
    };

    return (
        <div className={cx("wrapper")}>
            <div className={cx("wrapper_header-container")}>
                <h1 className={cx("wrapper_header")}>
                    <span onClick={() => navigate("/")}>
                        <LeftOutlined />
                    </span>
                    Thông tin người dùng
                </h1>
            </div>
            <Loading isLoading={isPending}>
                <div className={cx("wrapper_content-profile")}>
                    <div className={cx("profile-hero")}>
                        <div className={cx("avatar-wrap")}>
                            {avatar ? (
                                <img src={avatar} alt="avatar" />
                            ) : (
                                <div className={cx("avatar-placeholder")}>
                                    <UserOutlined />
                                </div>
                            )}
                        </div>
                        <div className={cx("hero-info")}>
                            <p className={cx("eyebrow")}>Tài khoản cá nhân</p>
                            <h2>{name || "Người dùng"}</h2>
                            <p>{email || "Chưa có email"}</p>
                        </div>
                    </div>

                    <div className={cx("form-grid")}>
                        <div className={cx("wrapper_input")}>
                            <div htmlFor="name" className={cx("wrapper_label")}>
                                <UserOutlined /> Name
                            </div>
                            <InputComponent
                                className={cx("inputW300")}
                                id="name"
                                value={name}
                                onChange={handleOnchangeName}
                                placeholder="Nhập tên của bạn"
                            />
                        </div>

                        <div className={cx("wrapper_input")}>
                            <div
                                htmlFor="email"
                                className={cx("wrapper_label")}
                            >
                                <MailOutlined /> Email
                            </div>
                            <InputComponent
                                className={cx("inputW300")}
                                id="email"
                                value={email}
                                onChange={handleOnchangeEmail}
                                placeholder="Nhập email"
                            />
                        </div>

                        <div className={cx("wrapper_input")}>
                            <div
                                htmlFor="phone"
                                className={cx("wrapper_label")}
                            >
                                <PhoneOutlined /> Phone
                            </div>
                            <InputComponent
                                className={cx("inputW300")}
                                id="phone"
                                value={phone}
                                onChange={handleOnchangePhone}
                                placeholder="Nhập số điện thoại"
                            />
                        </div>

                        <div className={cx("wrapper_input")}>
                            <div
                                htmlFor="address"
                                className={cx("wrapper_label")}
                            >
                                <HomeOutlined /> Address
                            </div>
                            <InputComponent
                                className={cx("inputW300")}
                                id="address"
                                value={address}
                                onChange={handleOnchangeAddress}
                                placeholder="Nhập địa chỉ"
                            />
                        </div>

                        <div className={cx("wrapper_input")}>
                            <div htmlFor="city" className={cx("wrapper_label")}>
                                <EnvironmentOutlined /> City
                            </div>
                            <InputComponent
                                className={cx("inputW300")}
                                id="city"
                                value={city}
                                onChange={handleOnchangeCity}
                                placeholder="Nhập thành phố"
                            />
                        </div>

                        <div className={cx("wrapper_input", "avatar-row")}>
                            <div
                                htmlFor="avatar"
                                className={cx("wrapper_label")}
                            >
                                <UploadOutlined /> Avatar
                            </div>
                            <div className={cx("avatar-actions")}>
                                <Upload
                                    className={cx("upload_file")}
                                    onChange={handleOnchangeAvatar}
                                    maxCount={1}
                                >
                                    <Button icon={<UploadOutlined />}>
                                        Chọn ảnh
                                    </Button>
                                </Upload>
                                {avatar && <img src={avatar} alt="avatar" />}
                            </div>
                        </div>
                    </div>

                    <div className={cx("actions-row")}>
                        <ButtonComponent
                            onClick={() => navigate("/")}
                            size={40}
                            styleButton={{
                                height: "44px",
                                borderRadius: "999px",
                                border: "1px solid #d8e5f5",
                                backgroundColor: "#fff",
                            }}
                            textButton={"Quay lại"}
                            styleTextButton={{
                                color: "#0b74e5",
                                fontSize: "14px",
                            }}
                        />
                        <ButtonComponent
                            onClick={handleUpdate}
                            size={40}
                            styleButton={{
                                height: "44px",
                                borderRadius: "999px",
                                backgroundColor: "#0b74e5",
                                border: "none",
                            }}
                            textButton={"Cập nhật"}
                            styleTextButton={{
                                color: "#fff",
                                fontSize: "14px",
                            }}
                        />
                    </div>
                </div>
            </Loading>
        </div>
    );
};

export default Profile;
