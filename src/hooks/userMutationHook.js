// hooks/userMutationHook.js
import { useMutation } from "@tanstack/react-query";

export const useMutationHooks = (fnCallback) => {
    return useMutation({
        mutationFn: fnCallback,
    });
};
