// src/pages/signUp/SignUp.jsx
import AuthForm from "../../components/AuthForm";
import { useMutationHooks } from "../../hooks/userMutationHook";
import * as UserService from "../../services/UserService";

const SignUp = () => {
    const mutation = useMutationHooks(UserService.signupUser);

    const handleRegister = (data) => {
        mutation.mutate(data);
    };

    return (
        <AuthForm mode="signUp" onSubmit={handleRegister} mutation={mutation} />
    );
};

export default SignUp;
