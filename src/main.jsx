import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./global.css";
import App from "./App.jsx";
// Redux
import { persistor, store } from "./redux/store.js";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
//
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { GoogleOAuthProvider } from "@react-oauth/google";
import PaymentService from "./services/PaymentService";
import { useState, useEffect } from "react";

// Create a client
const queryClient = new QueryClient();

// Component to handle PayPal config loading
const RootApp = () => {
    const [clientId, setClientId] = useState("test");

    useEffect(() => {
        const loadPayPalConfig = async () => {
            try {
                const config = await PaymentService.getConfig();
                setClientId(config?.data || "test");
            } catch (error) {
                console.error("Failed to load PayPal config:", error);
                setClientId("test");
            }
        };

        loadPayPalConfig();
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <Provider store={store}>
                <PersistGate loading={null} persistor={persistor}>
                    <GoogleOAuthProvider clientId="263079252814-ks9lccnjrf34d2rvmt59eai1l8966iln.apps.googleusercontent.com">
                        <PayPalScriptProvider options={{ "client-id": clientId }}>
                            <App />
                        </PayPalScriptProvider>
                    </GoogleOAuthProvider>
                </PersistGate>
            </Provider>
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    );
};

createRoot(document.getElementById("root")).render(
    // <StrictMode>
    <RootApp />
    // </StrictMode>
);
