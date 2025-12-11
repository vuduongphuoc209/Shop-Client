import React, { forwardRef } from "react";
import { Input } from "antd";

const InputComponent = forwardRef(
  ({ size, placeholder, style, name, onChange, value, ...rest }, ref) => {
    return (
      <Input
        ref={ref} // gắn ref cho Antd Input
        size={size}
        placeholder={placeholder}
        style={style}
        name={name}
        value={value}
        onChange={onChange}
        {...rest}
      />
    );
  }
);

export default InputComponent;
