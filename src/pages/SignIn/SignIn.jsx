// src/pages/signIn/SignIn.jsx
import { useEffect } from "react";
import { useSelector } from "react-redux";
import AuthForm from "../../components/AuthForm";
import * as UserService from "../../services/UserService";
import { useMutationHooks } from "../../hooks/userMutationHook";

const SignIn = () => {
  const user = useSelector((state) => state?.user);
  // Phải đặt lên trước
  const mutation = useMutationHooks(UserService.loginUser);

  const handleLogin = (data) => {
    mutation.mutate(data, {
      onSuccess: (data) => {
        // Update lastActive immediately after successful login
        if (data?.data?.access_token && data?.data?._id) {
          UserService.updateLastActive(data.data._id, data.data.access_token);
        }
      },
    });
  };

  // Truyền mutation vào AuthForm
  return <AuthForm mode="signIn" onSubmit={handleLogin} mutation={mutation} />;
};

export default SignIn;
