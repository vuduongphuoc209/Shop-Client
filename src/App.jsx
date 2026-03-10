import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { routes } from ".//routes/index.js";
import DefaultComponent from "./components/DefaultComponent/DefaultComponent.jsx";
import { jwtDecode } from "jwt-decode";
import * as UserService from "./services/UserService.js";
import { useDispatch } from "react-redux";
import { updateUser } from "./redux/slides/userSlide.js";
import { useSelector } from "react-redux";
import Loading from "./components/Loading/Loading.jsx";
import PaymentService from "./services/PaymentService.js";

const App = () => {
    const dispatch = useDispatch();
    const [isLoading, setIsLoading] = useState(true);
    const [paypalClientId, setPaypalClientId] = useState(null);
    const user = useSelector((state) => state.user);

    // Load PayPal configuration
    useEffect(() => {
        const loadPayPalConfig = async () => {
            try {
                const config = await PaymentService.getConfig();
                if (config?.status === "OK" && config?.data) {
                    setPaypalClientId(config.data);
                }
            } catch (error) {
                console.warn("Failed to load PayPal config:", error);
            }
        };
        loadPayPalConfig();
    }, []);

    // Load user data
    useEffect(() => {
        const token = localStorage.getItem("access_token");
        let decoded = {};
        if (token) {
            try {
                decoded = jwtDecode(token);
            } catch (e) {
                // token hỏng -> xoá để tránh lỗi lặp
                console.log(e);
                localStorage.removeItem("access_token");
            }
        }
        if (decoded?.id && token) {
            fetchMe(decoded.id, token);
        } else {
            setIsLoading(false);
        }
    }, []);

    const fetchMe = async (id, token) => {
        try {
            const res = await UserService.getDetailsUser(id, token);
            if (res?.status === "SUCCESS") {
                dispatch(updateUser({ ...res.data, access_token: token }));
            }
        } catch (error) {
            console.error("Failed to get user details:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <PayPalScriptProvider
            options={{
                clientId: paypalClientId || "test",
                components: "buttons",
                currency: "USD",
                intent: "capture",
                disableFunding: "credit,card",
            }}
        >
            <Loading isLoading={isLoading}>
                <Router>
                    <Routes>
                        {routes.map((route, index) => {
                            const Page = route.page;
                            const Layout = route.isShowHeader
                                && route.isShowFooter
                                ? DefaultComponent
                                : React.Fragment;
                            const isCheckAuth =
                                !route.isPrivate || user.isAdmin;
                            return isCheckAuth ? (
                                <Route
                                    key={index}
                                    path={route.path}
                                    element={
                                        <Layout>
                                            <Page />
                                        </Layout>
                                    }
                                />
                            ) : null;
                        })}
                    </Routes>
                </Router>
            </Loading>
        </PayPalScriptProvider>
    );
};

export default App;
