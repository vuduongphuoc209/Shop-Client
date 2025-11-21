import { Input } from "antd";

const InputComponent = ({ size, placeholder, style, name, ...rests }) => {
  return (
    <Input
      size={size}
      placeholder={placeholder}
      style={style}
      name={name} // ⚡ thêm name vào đây
      {...rests}
    />
  );
};

export default InputComponent;
