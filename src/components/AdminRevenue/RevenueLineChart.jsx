import React from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer,
} from "recharts";
import { convertPrice } from "../../utils";

const RevenueLineChart = ({ data }) => {
    return (
        <ResponsiveContainer width="100%" height={320}>
            <LineChart
                data={data}
                margin={{ top: 16, right: 24, left: 0, bottom: 0 }}
            >
                <CartesianGrid stroke="#f0f3f9" strokeDasharray="4 4" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} />
                <YAxis
                    tickFormatter={(value) => `${value / 1000000}M`}
                    width={72}
                />
                <Tooltip formatter={(value) => convertPrice(value)} />
                <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#ff7a45"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default React.memo(RevenueLineChart);
