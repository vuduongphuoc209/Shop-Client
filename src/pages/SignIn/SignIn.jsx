// src/pages/signIn/SignIn.jsx
import AuthForm from "../../components/AuthForm";

const SignIn = () => {
    const handleLogin = (data) => {
        console.log("Login data:", data);
        // TODO: Handle login logic
    };

    return <AuthForm mode="signIn" onSubmit={handleLogin} />;
};

export default SignIn;
