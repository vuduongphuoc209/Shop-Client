import React, { useState, useEffect } from "react";
import styles from "./AuthForm.module.scss";
import classNames from "classnames/bind";
import { IconGoogle } from "@/assets/images/svg/index.jsx";
import { useNavigate } from "react-router-dom";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import Loading from "../../components/Loading/Loading";

const cx = classNames.bind(styles);

const AuthForm = ({ mode = "signIn", onSubmit, mutation }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isFormValid, setIsFormValid] = useState(false);

    const navigate = useNavigate();

    const isSignUp = mode === "signUp";

    useEffect(() => {
        const emailValid = email.trim() !== "";
        const passwordValid = password.trim() !== "";
        const confirmValid = isSignUp ? confirmPassword.trim() !== "" : true;

        setIsFormValid(emailValid && passwordValid && confirmValid);
    }, [email, password, confirmPassword, isSignUp]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ email, password, confirmPassword });
    };

    console.log("mutation.data", mutation.data);
    console.log("mutation.error", mutation.error);

    const { data, isPending } = mutation;
    // console.log("isLoading", mutation.isLoading);
    // console.log("mutation.isLoading", mutation?.isLoading);
    // console.log("mutation inside AuthForm:", mutation);
    // console.log("AuthForm props:", { mode, onSubmit, mutation });

    return (
        <div className={cx("container")}>
            <form className={cx("form")} onSubmit={handleSubmit}>
                <h1 className={cx("title")}>
                    {isSignUp ? "Create Account" : "Welcome Back"}
                </h1>
                <p className={cx("subtitle")}>
                    {isSignUp
                        ? "Please enter your details to sign up"
                        : "Please enter your details to sign in"}
                </p>

                {/* Email */}
                <div className={cx("input-group")}>
                    <label>Email</label>
                    <div className={cx("inputForm")}>
                        <input
                            type="email"
                            className={cx("input")}
                            placeholder="Enter your Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                </div>

                {/* Password */}
                <div className={cx("input-group")}>
                    <label>Password</label>
                    <div className={cx("inputForm")}>
                        <input
                            type={showPassword ? "text" : "password"}
                            className={cx("input")}
                            placeholder="Enter your Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <span
                            className={cx("toggle-password")}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? (
                                <EyeInvisibleOutlined />
                            ) : (
                                <EyeOutlined />
                            )}
                        </span>
                    </div>
                </div>

                {/* Confirm Password (chỉ hiện với sign up) */}
                {isSignUp && (
                    <div className={cx("input-group")}>
                        <label>Confirm Password</label>
                        <div className={cx("inputForm")}>
                            <input
                                type={showPassword ? "text" : "password"}
                                className={cx("input")}
                                placeholder="Confirm your Password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                required
                            />
                            <span
                                className={cx("toggle-password")}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <EyeInvisibleOutlined />
                                ) : (
                                    <EyeOutlined />
                                )}
                            </span>
                        </div>
                    </div>
                )}

                {/* Remember me và forgot password */}
                {!isSignUp && (
                    <div className={cx("flex-row")}>
                        <div className={cx("remember-me")}>
                            <input
                                type="checkbox"
                                id="remember"
                                checked={rememberMe}
                                onChange={(e) =>
                                    setRememberMe(e.target.checked)
                                }
                            />
                            <label htmlFor="remember">Remember me</label>
                        </div>
                        <span className={cx("forgot-password")}>
                            Forgot password?
                        </span>
                    </div>
                )}

                {/* Nút Submit */}
                {/* Error message */}
                {(data?.status === "ERR" || data?.status === "ERROR") && (
                    <span style={{ color: "red" }}>{data?.message}</span>
                )}

                <Loading isLoading={isPending}>
                    <button
                        type="submit"
                        className={cx("button-submit")}
                        disabled={!isFormValid || isPending}
                    >
                        {isSignUp ? "Sign Up" : "Sign In"}
                    </button>
                </Loading>
                <div className={cx("divider")}>
                    <span>or continue with</span>
                </div>
                {/* Google button */}
                <div className={cx("social-buttons")}>
                    <button type="button" className={cx("btn", "google")}>
                        <IconGoogle />
                        Google
                    </button>
                </div>

                <p className={cx("signup-text")}>
                    {isSignUp
                        ? "Already have an account?"
                        : "Don't have an account?"}{" "}
                    <span
                        onClick={() =>
                            navigate(isSignUp ? "/sign-in" : "/sign-up")
                        }
                        className={cx("signup-link")}
                    >
                        {isSignUp ? "Sign In" : "Sign Up"}
                    </span>
                </p>
            </form>
        </div>
    );
};

export default AuthForm;
