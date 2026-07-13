import React, { useState, useEffect } from "react";
import styles from "./AuthForm.module.scss";
import classNames from "classnames/bind";
import { useLocation, useNavigate } from "react-router-dom";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import Loading from "../../components/Loading/Loading";
import * as UserService from "../../services/UserService";
import * as message from "../../components/Message/Message";
import { jwtDecode } from "jwt-decode";
import { useDispatch } from "react-redux";
import { updateUser } from "../../redux/slides/userSlide";
import { GoogleLogin } from "@react-oauth/google";

const cx = classNames.bind(styles);

const AuthForm = ({ mode = "signIn", onSubmit, mutation }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const location = useLocation();
  const dispatch = useDispatch();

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

  // console.log("mutation.data", mutation.data);
  // console.log("mutation.error", mutation.error);

  const { data, isPending, isSuccess, isError, error } = mutation;

  useEffect(() => {
    // console.log("location state:", location.state);

    if (isSuccess && data?.status === "SUCCESS" && !isSignUp) {
      const decoded = jwtDecode(data.access_token);

      if (decoded?.id) {
        handleGetDetailsUser(decoded.id, data.access_token);
      }

      localStorage.setItem("access_token", data.access_token);
      message.success("Đăng nhập thành công");

      if (location?.state) {
        navigate(location.state, { replace: true });
        return; // CHẶN navigate("/") BÊN DƯỚI
      }

      navigate("/", { replace: true });
    }

    if (isSuccess && data?.status === "SUCCESS" && isSignUp) {
      message.success(data?.message || "Đăng ký thành công");
      navigate("/sign-in", { replace: true });
    }

    if (isSuccess && (data?.status === "ERR" || data?.status === "ERROR")) {
      message.error(data?.message || "Thao tác thất bại");
    }
    if (isError) {
      const serverMessage =
        error?.response?.data?.message || error?.message || "Thao tác thất bại";
      message.error(serverMessage);
    }
  }, [isSuccess, data, isError, error]);

  // ========= //
  const handleGetDetailsUser = async (id, token) => {
    try {
      const res = await UserService.getDetailsUser(id, token);
      dispatch(updateUser({ ...res?.data, access_token: token }));
      console.log("res", res);
    } catch (error) {
      console.error("Failed to get user details:", error);
    }
  };

  const handNavigate = () => {
    navigate(isSignUp ? "/sign-in" : "/sign-up");
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      console.log("Google credential response:", credentialResponse);
      const credential = credentialResponse?.credential;
      if (!credential) {
        console.error("No credential in response");
        message.error("Đăng nhập Google thất bại");
        return;
      }

      const data = await UserService.googleSignIn(credential);
      console.log("Google sign in response:", data);
      if (data?.status !== "SUCCESS") {
        console.error("Google sign in failed:", data);
        message.error(data?.message || "Đăng nhập Google thất bại");
        return;
      }

      const decoded = jwtDecode(data.access_token);
      if (decoded?.id) {
        await handleGetDetailsUser(decoded.id, data.access_token);
      }
      localStorage.setItem("access_token", data.access_token);
      message.success("Đăng nhập Google thành công");

      if (location?.state) {
        navigate(location.state, { replace: true });
        return;
      }
      navigate("/", { replace: true });
    } catch (e) {
      console.error("Google login error:", e);
      message.error("Đăng nhập Google thất bại");
    }
  };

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
              {showPassword ? <EyeInvisibleOutlined /> : <EyeOutlined />}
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
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <span
                className={cx("toggle-password")}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeInvisibleOutlined /> : <EyeOutlined />}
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
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label htmlFor="remember">Remember me</label>
            </div>
            <span className={cx("forgot-password")}>Forgot password?</span>
          </div>
        )}

        {/* Nút Submit */}
        {/* Error message */}
        {(data?.status === "ERR" ||
          data?.status === "ERROR" ||
          (isError && (error?.response?.data?.message || error?.message))) && (
          <span style={{ color: "red" }}>
            {data?.message || error?.response?.data?.message || error?.message}
          </span>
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
        <div className={cx("button-google")}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => message.error("Đăng nhập Google thất bại")}
            width="100%"
            type="standard"
            theme="outline"
            text="signin_with"
            size="large"
            shape="rectangular"
          />
        </div>
        <p className={cx("signup-text")}>
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <span onClick={handNavigate} className={cx("signup-link")}>
            {isSignUp ? "Sign In" : "Sign Up"}
          </span>
        </p>
      </form>
    </div>
  );
};

export default AuthForm;
