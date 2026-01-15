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
            className="fb-like"
            data-href={dataHref}
            data-layout="standard"
            data-action="like"
            data-size="large"
            data-share="true"
        />
    );
}

export default LikeButton;
