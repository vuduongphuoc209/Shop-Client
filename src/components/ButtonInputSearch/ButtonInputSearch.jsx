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
        className, // Nhận className từ component cha (Header) truyền vào
        ...inputProps
    } = props;

    return (
        <div className={cx("search-wrapper", className)}>
            <InputComponent
                size={size}
                placeholder={placeholder}
                className={cx("search-input")}
                {...inputProps}
            />

            <ButtonComponent
                size={size}
                icon={<SearchOutlined />}
                className={cx("search-button")}
                textButton={textButton}
            />
        </div>
    );
};

export default ButtonInputSearch;
