import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { converDataChart } from "../../../utils";
import PaymentLegend from "./PaymentLegend/paymentLegend";
import { PAYMENT_LEGEND } from "../../../config/paymentLegend.config";

const RADIAN = Math.PI / 180;

const PieChartComponent = ({ data = [] }) => {
    // Ví dụ: thống kê đơn đã thanh toán / chưa thanh toán

    const chartData = converDataChart(data, "paymentMethod");

    const renderCustomizedLabel = ({
        cx,
        cy,
        midAngle,
        innerRadius,
        outerRadius,
        percent,
    }) => {
        if (cx == null || cy == null || outerRadius == null) return null;

        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;

        const x = cx + radius * Math.cos(-(midAngle || 0) * RADIAN);
        const y = cy + radius * Math.sin(-(midAngle || 0) * RADIAN);

        return (
            <text
                x={x}
                y={y}
                fill="white"
                textAnchor={x > cx ? "start" : "end"}
                dominantBaseline="central"
            >
                {`${Math.round((percent || 0) * 100)}%`}
            </text>
        );
    };

    return (
        <div style={{ display: "flex" }}>
            <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                    <Pie
                        data={chartData}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        labelLine={false}
                        label={renderCustomizedLabel}
                        isAnimationActive={true}
                    >
                        {chartData.map((entry, index) => (
                            <Cell
                                key={index}
                                fill={PAYMENT_LEGEND[entry.name]?.color}
                            />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
            {/* LEGEND */}
            <div style={{ marginTop: 12 }}>
                <PaymentLegend data={chartData} />
            </div>
        </div>
    );
};

export default PieChartComponent;
