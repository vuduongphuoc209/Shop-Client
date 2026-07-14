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
import DetailsOrderPage from "../pages/DetailOrder/DetailOrder";
import GuaranteePage from "../pages/Guarantee/Guarantee";
import TrackingPage from "../pages/Tracking/Tracking";
import SupportPage from "../pages/SupportPage/SupportPage";
import MomoSuccess from "../pages/MomoSuccess/MomoSuccess";

export const routes = [
  {
    path: "/",
    page: HomePage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/order",
    page: OrderPage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/my-order",
    page: MyOrderPage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/supportPage",
    page: SupportPage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/details-order/:id",
    page: DetailsOrderPage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/payment",
    page: PaymentPage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/orderSuccess",
    page: OrderSuccess,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/payment/momo/success",
    page: MomoSuccess,
    isShowHeader: false,
    isShowFooter: false,
  },
  {
    path: "/products",
    page: ProductsPage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/product/:type",
    page: TypeProductPage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/sign-in",
    page: SignInPage,
    isShowHeader: false,
    isShowFooter: false,
  },
  {
    path: "/sign-up",
    page: SignUpPage,
    isShowHeader: false,
    isShowFooter: false,
  },
  {
    path: "/product-detail/:id",
    page: ProductDetailPage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/profile-user",
    page: Profile,
    isShowHeader: true,
    isShowFooter: false,
  },
  {
    path: "*",
    page: NotFoundPage,
    isShowHeader: false,
    isShowFooter: false,
  },
  {
    path: "/guarantee",
    page: GuaranteePage,
    isShowHeader: true,
    isShowFooter: true,
  },
  {
    path: "/tracking",
    page: TrackingPage,
    isShowHeader: true,
    isShowFooter: true,
  },
  // admin
  {
    path: "/system/admin",
    page: AdminPage,
    isShowHeader: false,
    isPrivate: true,
  },
];
