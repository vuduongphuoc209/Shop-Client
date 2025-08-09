import React, { useEffect } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { routes } from ".//routes/index.js";
import DefaultComponent from "./components/DefaultComponent/DefaultComponent.jsx";
import { jwtDecode } from "jwt-decode";
import * as UserService from "./services/UserService.js";
import { useDispatch } from "react-redux";
import { updateUser } from "./redux/slides/userSlide.js";

const App = () => {
    const dispatch = useDispatch();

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
        }
    };

    return (
        <Router>
            <Routes>
                {routes.map((route, index) => {
                    const Page = route.page;
                    const Layout = route.isShowHeader
                        ? DefaultComponent
                        : React.Fragment;
                    return (
                        <Route
                            key={index}
                            path={route.path}
                            element={
                                <Layout>
                                    <Page />
                                </Layout>
                            }
                        />
                    );
                })}
            </Routes>
        </Router>
    );
};

export default App;
