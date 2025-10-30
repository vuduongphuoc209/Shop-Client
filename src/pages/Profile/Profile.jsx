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
import { UploadOutlined } from "@ant-design/icons";
import { getBase64 } from "../../utils";
import { useNavigate } from "react-router-dom";

const cx = classNames.bind(styles);

const Profile = () => {
    const user = useSelector((state) => state.user);
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [avatar, setAvatar] = useState("");

    const mutation = useMutationHooks((data) => {
        const { id, access_token, ...rests } = data;
        UserService.updateUser(id, rests, access_token);
    });
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { data, isPending, isSuccess, isError } = mutation;
    console.log("data", data);

    useEffect(() => {
        setEmail(user?.email);
        setName(user?.name);
        setPhone(user?.phone);
        setAddress(user?.address);
        setAvatar(user?.avatar);
    }, [user]);

    useEffect(() => {
        if (isSuccess) {
            message.success();
            handleGetDetailsUser(user?.id, user.access_token);
            navigate("/");
        } else if (isError) {
            message.error();
        }
    }, [isSuccess, isError]);

    const handleGetDetailsUser = async (id, token) => {
        try {
            const res = await UserService.getDetailsUser(id, token);
            dispatch(updateUser({ ...res?.data, access_token: token }));
            console.log("res", res);
        } catch (error) {
            console.error("Failed to get user details:", error);
        }
    };

    const handleOnchangeEmail = (e) => setEmail(e.target.value);
    const handleOnchangeName = (e) => setName(e.target.value);
    const handleOnchangePhone = (e) => setPhone(e.target.value);
    const handleOnchangeAddress = (e) => setAddress(e.target.value);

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
            access_token: user?.access_token,
        });
    };

    return (
        <div className={cx("wrapper")}>
            <h1 className={cx("wrapper_header")}>Thong tin nguoi dung</h1>
            <Loading isLoading={isPending}>
                <div className={cx("wrapper_content-profile")}>
                    {/* Name */}
                    <div className={cx("wrapper_input")}>
                        <div htmlFor="name" className={cx("wrapper_label")}>
                            Name
                        </div>
                        <InputComponent
                            className={cx("inputW300")}
                            id="name"
                            value={name}
                            onChange={handleOnchangeName}
                        ></InputComponent>
                        <ButtonComponent
                            onClick={handleUpdate}
                            size={40}
                            styleButton={{
                                height: "30px",
                                border: "1px solid rgb(26,148,255)",
                                borderRadius: "4px",
                                padding: "6px",
                            }}
                            textButton={"Cap nhat"}
                            styleTextButton={{
                                color: "#fff",
                                fontSize: "15px",
                                foneWeight: "700",
                            }}
                        ></ButtonComponent>
                    </div>
                    {/*  Email */}
                    <div className={cx("wrapper_input")}>
                        <div htmlFor="email" className={cx("wrapper_label")}>
                            Email
                        </div>
                        <InputComponent
                            className={cx("inputW300")}
                            id="email"
                            value={email}
                            onChange={handleOnchangeEmail}
                        ></InputComponent>
                        <ButtonComponent
                            onClick={handleUpdate}
                            size={40}
                            styleButton={{
                                height: "30px",
                                border: "1px solid rgb(26,148,255)",
                                borderRadius: "4px",
                                padding: "6px",
                            }}
                            textButton={"Cap nhat"}
                            styleTextButton={{
                                color: "#fff",
                                fontSize: "15px",
                                foneWeight: "700",
                            }}
                        ></ButtonComponent>
                    </div>
                    {/*  Phone */}
                    <div className={cx("wrapper_input")}>
                        <div htmlFor="phone" className={cx("wrapper_label")}>
                            Phone
                        </div>
                        <InputComponent
                            className={cx("inputW300")}
                            id="Phone"
                            value={phone}
                            onChange={handleOnchangePhone}
                        ></InputComponent>
                        <ButtonComponent
                            onClick={handleUpdate}
                            size={40}
                            styleButton={{
                                height: "30px",
                                border: "1px solid rgb(26,148,255)",
                                borderRadius: "4px",
                                padding: "6px",
                            }}
                            textButton={"Cap nhat"}
                            styleTextButton={{
                                color: "#fff",
                                fontSize: "15px",
                                foneWeight: "700",
                            }}
                        ></ButtonComponent>
                    </div>
                    {/* Address */}
                    <div className={cx("wrapper_input")}>
                        <div htmlFor="address" className={cx("wrapper_label")}>
                            Address
                        </div>
                        <InputComponent
                            className={cx("inputW300")}
                            id="address"
                            value={address}
                            onChange={handleOnchangeAddress}
                        ></InputComponent>
                        <ButtonComponent
                            onClick={handleUpdate}
                            size={40}
                            styleButton={{
                                height: "30px",
                                border: "1px solid rgb(26,148,255)",
                                borderRadius: "4px",
                                padding: "6px",
                            }}
                            textButton={"Cap nhat"}
                            styleTextButton={{
                                color: "#fff",
                                fontSize: "15px",
                                foneWeight: "700",
                            }}
                        ></ButtonComponent>
                    </div>
                    {/*  Avatar */}
                    <div className={cx("wrapper_input")}>
                        <div htmlFor="avatar" className={cx("wrapper_label")}>
                            Avatar
                        </div>
                        <Upload
                            className={cx("upload_file")}
                            onChange={handleOnchangeAvatar}
                            maxCount={1}
                        >
                            <Button icon={<UploadOutlined />}>
                                Select File
                            </Button>
                        </Upload>
                        {avatar && (
                            <img
                                src={avatar}
                                style={{
                                    height: "60px",
                                    width: "60px",
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                }}
                                alt="avatar"
                            />
                        )}
                        {/* <InputComponent
                            className={cx("inputW300")}
                            id="avatar"
                            value={avatar}
                            onChange={handleOnchangeAvatar}
                        ></InputComponent> */}
                        <ButtonComponent
                            onClick={handleUpdate}
                            size={40}
                            styleButton={{
                                height: "30px",
                                border: "1px solid rgb(26,148,255)",
                                borderRadius: "4px",
                                padding: "6px",
                            }}
                            textButton={"Cap nhat"}
                            styleTextButton={{
                                color: "#fff",
                                fontSize: "15px",
                                foneWeight: "700",
                            }}
                        ></ButtonComponent>
                    </div>
                </div>
            </Loading>
        </div>
    );
};

export default Profile;
