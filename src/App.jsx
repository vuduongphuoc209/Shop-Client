import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { routes } from ".//routes/index.js";
import DefaultComponent from "./components/DefaultComponent/DefaultComponent.jsx";
import { jwtDecode } from "jwt-decode";
import * as UserService from "./services/UserService.js";
import { useDispatch } from "react-redux";
import { updateUser } from "./redux/slides/userSlide.js";
import { useSelector } from "react-redux";
import Loading from "./components/Loading/Loading.jsx";

const App = () => {
    const dispatch = useDispatch();
    const [isLoading , setIsLoading] = useState(true)
    const user = useSelector((state) => state.user);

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
        <Loading isLoading={isLoading}> 
            <Router>
                <Routes>
                    {routes.map((route, index) => {
                        const Page = route.page;
                        const Layout = route.isShowHeader
                            ? DefaultComponent
                            : React.Fragment;
                        const isCheckAuth = !route.isPrivate || user.isAdmin;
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
    );
};

export default App;