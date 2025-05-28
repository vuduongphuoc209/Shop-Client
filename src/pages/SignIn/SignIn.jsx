import React, { useState } from "react";
import styles from "./SignIn.module.scss";
import classNames from "classnames/bind";
import { IconGoogle } from "@/assets/images/svg/index.jsx";
import { useNavigate } from "react-router-dom";

const cx = classNames.bind(styles);

const LoginForm = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log({ email, password, rememberMe });
        // TODO: Handle actual login
    };
    // navigate
    const navigate = useNavigate();

    const handleSignUp = () => {
        navigate("/sign-up");
    };

    return (
        <div className={cx("container")}>
            <form className={cx("form")} onSubmit={handleSubmit}>
                <h1 className={cx("title")}>Welcome Back</h1>
                <p className={cx("subtitle")}>
                    Please enter your details to sign in
                </p>

                <div className={cx("input-group")}>
                    <label>Email</label>
                    <div className={cx("inputForm")}>
                        <input
                            type="text"
                            className={cx("input")}
                            placeholder="Enter your Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                </div>

                <div className={cx("input-group")}>
                    <label>Password</label>
                    <div className={cx("inputForm")}>
                        <input
                            type="password"
                            className={cx("input")}
                            placeholder="Enter your Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                </div>

                <div className={cx("flex-row")}>
                    <div className={cx("remember-me")}>
                        <input
                            type="checkbox"
                            id="remember"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                        />
                        <label htmlFor="remember">Remember me</label>
                    </div>
                    <span className={cx("forgot-password")}>
                        Forgot password?
                    </span>
                </div>

                <button type="submit" className={cx("button-submit")}>
                    Sign In
                </button>

                <div className={cx("divider")}>
                    <span>or continue with</span>
                </div>

                <div className={cx("social-buttons")}>
                    <button type="button" className={cx("btn", "google")}>
                        <IconGoogle />
                        Google
                    </button>
                </div>

                <p className={cx("signup-text")}>
                    Don't have an account?{" "}
                    <span onClick={handleSignUp} className={cx("signup-link")}>
                        Sign Up
                    </span>
                </p>
            </form>
        </div>
    );
};

export default LoginForm;
