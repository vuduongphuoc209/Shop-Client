// src/pages/signIn/SignIn.jsx
import AuthForm from "../../components/AuthForm";
import * as UserService from "../../services/UserService";
import { useMutationHooks } from "../../hooks/userMutationHook";

const SignIn = () => {
    // Phải đặt lên trước
    const mutation = useMutationHooks(UserService.loginUser);

    const handleLogin = (data) => {
        mutation.mutate(data);
    };

    // Truyền mutation vào AuthForm
    return (
        <AuthForm mode="signIn" onSubmit={handleLogin} mutation={mutation} />
    );
};

export default SignIn;
