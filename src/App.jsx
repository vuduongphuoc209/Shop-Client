import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { routes } from ".//routes/index.js";
import DefaultComponent from "./components/DefaultComponent/DefaultComponent.jsx";
// import axios from "axios";
// import { useQuery } from "@tanstack/react-query";

const App = () => {
    // Queries

    // useEffect(() => {
    //     fetchApi();
    // }, []);
    // console.log("API BACKEND:", import.meta.env.VITE_API_URL_BACKEND);
    // const fetchApi = async () => {
    //     const res = await axios.get(
    //         `${import.meta.env.VITE_API_URL_BACKEND}/product/get-all`
    //     );
    //     return res.data;
    // };
    // const query = useQuery({ queryKey: ["todos"], queryFn: fetchApi });
    // console.log("query", query);
    return (
        <div>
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
        </div>
    );
};

export default App;
