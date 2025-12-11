import { SearchOutlined } from "@ant-design/icons";
import classNames from "classnames/bind";
import styles from "./ButtonInputSearch.module.scss";
import InputComponent from "@/components/Input";
import ButtonComponent from "@/components/Button";

const cx = classNames.bind(styles);

const ButtonInputSearch = (props) => {
  const {
    size,
    placeholder,
    textButton,
    backgroundColorInput,
    backgroundColorButton,
    colorButton,
    ...inputProps // Tất cả prop dành cho input
  } = props;

  return (
    <div style={{ display: "flex", backgroundColor: "var(--color-white)" }}>
      <InputComponent
        size={size}
        placeholder={placeholder}
        style={{
          backgroundColor: backgroundColorInput,
          border: "none",
        }}
        {...inputProps}
      />

      <ButtonComponent
        size={size}
        icon={<SearchOutlined style={{ color: colorButton }} />}
        className={cx("custom-button")}
        styleButton={{
          backgroundColor: backgroundColorButton,
          borderRadius: 0,
          border: "none",
          color: colorButton,
        }}
        styleTextButton={{ color: colorButton }}
        textButton={textButton}
      />
    </div>
  );
};

export default ButtonInputSearch;
