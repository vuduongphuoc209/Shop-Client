import { useEffect } from "react";

function LikeButton({ dataHref }) {
    useEffect(() => {
        if (window.FB) {
            requestIdleCallback(() => {
                window.FB.XFBML.parse();
            });
        }
    }, []);

    return (
        <div
            style={{
                marginTop: "50px",
                paddingTop: "50px",
            }}
            className="fb-comments"
            data-href={dataHref}
            data-width="100%"
            data-numposts="5"
        ></div>
    );
}

export default LikeButton;
