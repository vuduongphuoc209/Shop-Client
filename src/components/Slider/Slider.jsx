import Slider from "react-slick";
import { Image } from "antd";

const SliderComponent = ({ arrImages }) => {
    const settings = {
        dots: false,
        infinite: true,
        speed: 800,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 2000,
        arrows: false,
    };

    return (
        <Slider {...settings}>
            {arrImages.map((image, index) => (
                <Image
                    key={index}
                    src={image}
                    alt="slider"
                    preview={false}
                    width="100%"
                    height="450px"
                />
            ))}
        </Slider>
    );
};

export default SliderComponent;
