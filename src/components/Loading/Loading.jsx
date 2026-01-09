import { Spin } from "antd";

const Loading = ({ children, isLoading = false, delay = 200 }) => {
   return (
      <Spin spinning={!!isLoading} delay={delay}>
         {children}
      </Spin>
   );
};

export default Loading;
