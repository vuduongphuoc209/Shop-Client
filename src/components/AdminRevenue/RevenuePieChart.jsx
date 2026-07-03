import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const CHART_COLORS = ["#ff7a45", "#36cfc9", "#9254de", "#5c7cfa", "#ffc53d"];

const RevenuePieChart = ({ data }) => {
    return (
        <ResponsiveContainer width="100%" height={240}>
            <PieChart>
                <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={48}
                    paddingAngle={4}
                    labelLine={false}
                    label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                    }
                >
                    {data.map((entry, index) => (
                        <Cell
                            key={entry.name}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                    ))}
                </Pie>
            </PieChart>
        </ResponsiveContainer>
    );
};

export default React.memo(RevenuePieChart);
