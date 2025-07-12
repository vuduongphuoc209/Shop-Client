// src/pages/signUp/SignUp.jsx
import AuthForm from "../../components/AuthForm";

const SignUp = () => {
    const handleRegister = (data) => {
        console.log("Register data:", data);
        // TODO: Handle register logic
    };

    return <AuthForm mode="signUp" onSubmit={handleRegister} />;
};

export default SignUp;
