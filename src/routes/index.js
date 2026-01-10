import HomePage from "../pages/Home/Home";
import NotFoundPage from "../pages/NotFound/NotFound";
import OrderPage from "../pages/Order/Order";
import ProductsPage from "../pages/Products/Products";
import TypeProductPage from "../pages/TypeProduct/TypeProduct";
import SignInPage from "../pages/SignIn/SignIn";
import SignUpPage from "../pages/SignUp/SignUp";
import ProductDetailPage from "../pages/ProductDetail/ProductDetail";
import Profile from "../pages/Profile/Profile";
import AdminPage from "../pages/AdminPage/Admin";
import PaymentPage from "../pages/Payment/Payment";
import OrderSuccess from "../pages/OrderSuccess/OrderSuccess";
import MyOrderPage from "../pages/MyOrder/MyOrder";

export const routes = [
    {
        path: "/",
        page: HomePage,
        isShowHeader: true,
    },
    {
        path: "/order",
        page: OrderPage,
        isShowHeader: true,
    },
    {
        path: "/my-order",
        page: MyOrderPage,
        isShowHeader: true,
    },
    {
        path: "/payment",
        page: PaymentPage,
        isShowHeader: true,
    },
    {
        path: "/orderSuccess",
        page: OrderSuccess,
        isShowHeader: true,
    },
    {
        path: "/products",
        page: ProductsPage,
        isShowHeader: true,
    },
    {
        path: "/product/:type",
        page: TypeProductPage,
        isShowHeader: true,
    },
    {
        path: "/sign-in",
        page: SignInPage,
        isShowHeader: false,
    },
    {
        path: "/sign-up",
        page: SignUpPage,
        isShowHeader: false,
    },
    {
        path: "/product-detail/:id",
        page: ProductDetailPage,
        isShowHeader: true,
    },
    {
        path: "/profile-user",
        page: Profile,
        isShowHeader: true,
    },
    {
        path: "*",
        page: NotFoundPage,
        isShowHeader: false,
    },
    // admin
    {
        path: "/system/admin",
        page: AdminPage,
        isShowHeader: false,
        isPrivate: true,
    },
];
