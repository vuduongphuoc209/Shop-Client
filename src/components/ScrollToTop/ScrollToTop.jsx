import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    console.log(
      "ScrollToTop - pathname:",
      pathname,
      "navigationType:",
      navigationType,
    );

    // Handle scroll restoration based on navigation type
    if (navigationType === "POP" && pathname === "/") {
      // On back navigation to home, restore scroll position from Card component
      const savedScrollY = sessionStorage.getItem("scroll-home");
      console.log("POP navigation to home - saved scroll:", savedScrollY);

      if (savedScrollY && parseInt(savedScrollY, 10) > 0) {
        const targetScroll = parseInt(savedScrollY, 10);
        console.log("Restoring scroll to:", targetScroll);

        // Use requestAnimationFrame for better timing
        requestAnimationFrame(() => {
          window.scrollTo(0, targetScroll);

          // Verify and retry if needed
          setTimeout(() => {
            if (window.scrollY !== targetScroll) {
              console.log("Scroll not restored, retrying...");
              window.scrollTo(0, targetScroll);
            }
          }, 100);
        });
      }
    } else {
      // On new navigation (PUSH), scroll to top
      console.log("PUSH navigation - scrolling to top");
      window.scrollTo(0, 0);
    }
  }, [pathname, navigationType]);

  return null;
};

export default ScrollToTop;
