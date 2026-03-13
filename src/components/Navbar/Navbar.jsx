import classNames from "classnames/bind";
import styles from "./Navbar.module.scss";
import { Checkbox, Rate } from "antd";

const cx = classNames.bind(styles);

const NavbarComponent = () => {

  const onChange = (checkedValues) => {
    console.log("checked =", checkedValues);
  };

  const renderContent = (type, options) => {
    switch (type) {

      case "text":
        return options.map((option, index) => (
          <div key={index} className={cx("textValue")}>
            {option}
          </div>
        ));

      case "checkbox":
        return (
          <Checkbox.Group className={cx("checkboxGroup")} onChange={onChange}>
            {options.map((option) => (
              <Checkbox key={option.value} value={option.value}>
                {option.label}
              </Checkbox>
            ))}
          </Checkbox.Group>
        );

      case "star":
        return options.map((option, index) => (
          <div key={index} className={cx("ratingItem")}>
            <Rate disabled defaultValue={option} />
            <span>trở lên</span>
          </div>
        ));

      case "price":
        return options.map((option, index) => (
          <div key={index} className={cx("priceItem")}>
            {option}
          </div>
        ));

      default:
        return null;
    }
  };

  return (
    <aside className={cx("wrapper")}>

      <div className={cx("filterSection")}>
        <h4 className={cx("title")}>Danh mục</h4>
        <div className={cx("content")}>
          {renderContent("text", ["Iphone", "Ipad", "Macbook"])}
        </div>
      </div>

      <div className={cx("filterSection")}>
        <h4 className={cx("title")}>Thương hiệu</h4>
        <div className={cx("content")}>
          {renderContent("checkbox", [
            { value: "apple", label: "Apple" },
            { value: "samsung", label: "Samsung" },
          ])}
        </div>
      </div>

      <div className={cx("filterSection")}>
        <h4 className={cx("title")}>Đánh giá</h4>
        <div className={cx("content")}>
          {renderContent("star", [5, 4, 3])}
        </div>
      </div>

      <div className={cx("filterSection")}>
        <h4 className={cx("title")}>Khoảng giá</h4>
        <div className={cx("content")}>
          {renderContent("price", [
            "Dưới 10 triệu",
            "10 - 20 triệu",
            "20 - 40 triệu",
            "Trên 40 triệu",
          ])}
        </div>
      </div>

    </aside>
  );
};

export default NavbarComponent;