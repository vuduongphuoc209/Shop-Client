import React from "react";
import { Button, DatePicker, Space } from "antd";
import classNames from "classnames/bind";
import styles from "./AdminRevenue.module.scss";

const cx = classNames.bind(styles);
const { RangePicker } = DatePicker;

const PERIOD_OPTIONS = [
    { label: "7 ngày", value: 7 },
    { label: "30 ngày", value: 30 },
    { label: "90 ngày", value: 90 },
    { label: "Tất cả", value: 0 },
];

const RevenueFilterBar = ({
    period,
    rangeValue,
    onPeriodChange,
    onRangeChange,
}) => {
    return (
        <div className={cx("filter-bar")}>
            <Space wrap className={cx("filter-actions")}>
                {PERIOD_OPTIONS.map((option) => (
                    <Button
                        key={option.value}
                        type={period === option.value ? "primary" : "default"}
                        onClick={() => {
                            onRangeChange(null);
                            onPeriodChange(option.value);
                        }}
                        size="small"
                    >
                        {option.label}
                    </Button>
                ))}
            </Space>

            <RangePicker
                value={rangeValue}
                onChange={(dates) => onRangeChange(dates)}
                allowClear
                format="DD/MM/YYYY"
                className={cx("range-picker")}
                size="small"
            />
        </div>
    );
};

export default React.memo(RevenueFilterBar);
