import classNames from "classnames/bind";
import styles from "./MyOrder.module.scss";
import { useQuery } from "@tanstack/react-query";
import Loading from "../../components/Loading";
import * as OrderService from "../../services/OrderService";
import { useSelector } from "react-redux";

const cx = classNames.bind(styles);

const MyOrderPage = () => {
    const user = useSelector((state) => state.user);

    const fetchMyOrder = async () => {
        const res = await OrderService.getOrderByUserId(
            user?.id,
            user?.access_token
        );
        console.log("res", res);
        return res; // getOrderByUserId đã return res.data rồi
    };

    const { isLoading, data } = useQuery({
        queryKey: ["my-orders", user?.id],
        queryFn: fetchMyOrder,
        enabled: !!user?.id && !!user?.access_token,
    });

    console.log("My Orders:", data);

    return (
        <Loading isLoading={isLoading}>
            <div>My Order</div>
        </Loading>
    );
};

export default MyOrderPage;
