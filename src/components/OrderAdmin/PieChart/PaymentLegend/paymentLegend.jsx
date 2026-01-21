import { PAYMENT_LEGEND } from "../../../../config/paymentLegend.config";

const PaymentLegend = ({ data }) => {
    return (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {data.map((item) => {
                const legend = PAYMENT_LEGEND[item.name];
                if (!legend) return null;

                return (
                    <div
                        key={item.name}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                        }}
                    >
                        <span
                            style={{
                                width: 12,
                                height: 12,
                                borderRadius: 4,
                                backgroundColor: legend.color,
                            }}
                        />
                        <span style={{ fontSize: 13 }}>{legend.label}</span>
                    </div>
                );
            })}
        </div>
    );
};

export default PaymentLegend;
