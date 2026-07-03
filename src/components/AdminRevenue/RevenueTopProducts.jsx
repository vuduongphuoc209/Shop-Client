import React from "react";
import { Tag } from "antd";
import classNames from "classnames/bind";
import styles from "./AdminRevenue.module.scss";

const cx = classNames.bind(styles);

const RevenueTopProducts = ({ products }) => {
    return (
        <div className={cx("top-products")}>
            {products.length ? (
                products.map((product) => (
                    <div key={product.name} className={cx("product-row")}>
                        <div>
                            <p className={cx("product-name")}>{product.name}</p>
                            <p className={cx("product-meta")}>
                                {product.quantity} sản phẩm • {product.revenue}
                            </p>
                        </div>
                        <Tag color="geekblue">Top</Tag>
                    </div>
                ))
            ) : (
                <div className={cx("empty-state")}>
                    Không có dữ liệu sản phẩm.
                </div>
            )}
        </div>
    );
};

export default React.memo(RevenueTopProducts);
