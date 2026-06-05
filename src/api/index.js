import SlideIphone from "@/assets/images/slider/iphone.jpg";
import SlideAppWatch from "@/assets/images/slider/appwatch.jpg";
import SlideMacBook from "@/assets/images/slider/macbook.jpg";

// Khối chính giữ nguyên
const mainMarketingBanners = [
  {
    image: SlideIphone,
    tabTitle: "iPhone 15 Pro",
    tabSubtitle: "Trợ giá đến 2 triệu",
  },
  {
    image: SlideAppWatch,
    tabTitle: "Apple Watch S9",
    tabSubtitle: "Giảm thẳng 15%",
  },
  {
    image: SlideMacBook,
    tabTitle: "MacBook M3 Mới",
    tabSubtitle: "Trả góp 0% kỳ hạn dài",
  },
];

// Nâng cấp khối phụ thành 6 ảnh để tự động thay đổi đồng bộ theo slide chính
const sideMarketingBanners = [
  // 2 Banner phụ hiển thị đi kèm khi Khối trái là iPhone
  {
    image:
      "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500&auto=format&fit=crop&q=60",
    link: "#",
  },
  {
    image:
      "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=500&auto=format&fit=crop&q=60",
    link: "#",
  },

  // 2 Banner phụ hiển thị đi kèm khi Khối trái là Apple Watch
  {
    image:
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500&auto=format&fit=crop&q=60",
    link: "#",
  },
  {
    image:
      "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=500&auto=format&fit=crop&q=60",
    link: "#",
  },

  // 2 Banner phụ hiển thị đi kèm khi Khối trái là MacBook
  {
    image:
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500&auto=format&fit=crop&q=60",
    link: "#",
  },
  {
    image:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60",
    link: "#",
  },
];

export { mainMarketingBanners, sideMarketingBanners };
