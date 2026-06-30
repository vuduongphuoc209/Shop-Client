const EllipsisText = ({ text, width = 80 }) => (
    <div
        style={{
            maxWidth: width,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
        }}
        title={text}
    >
        {text}
    </div>
);

export default EllipsisText;
