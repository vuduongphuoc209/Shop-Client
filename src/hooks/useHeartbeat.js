import { useEffect } from "react";
import { useSelector } from "react-redux";
import * as UserService from "../services/UserService";

const useHeartbeat = (interval = 60000) => {
  // Default: update every 1 minute
  const user = useSelector((state) => state?.user);

  useEffect(() => {
    if (!user?.id || !user?.access_token) return;

    // Update lastActive immediately when hook mounts
    UserService.updateLastActive(user.id, user.access_token);

    // Set up interval to update lastActive periodically
    const intervalId = setInterval(() => {
      UserService.updateLastActive(user.id, user.access_token);
    }, interval);

    // Cleanup interval on unmount or when user logs out
    return () => clearInterval(intervalId);
  }, [user?.id, user?.access_token, interval]);
};

export default useHeartbeat;
