import React from "react";
import { Flex, Steps } from "antd";

const Step = ({ totalPrice = 0 }) => {
   const getCurrentStep = () => {
      if (totalPrice === 0) return 0;
      if (totalPrice < 5_000_000) return 0;
      if (totalPrice <= 10_000_000) return 1;
      return 2;
   };

   const items = [
      {
         title: "100.000 VND",
         description: "Dưới 5.000.000 VND",
      },
      {
         title: "300.000 VND",
         description: "Từ 5.000.000 đến 10.000.000 VND",
      },
      {
         title: "500.000 VND",
         description: "Trên 10.000.000 VND",
      },
   ];

   return (
      <Flex vertical gap="large">
         <Steps size="small" current={getCurrentStep()} items={items} />
      </Flex>
   );
};

export default Step;
