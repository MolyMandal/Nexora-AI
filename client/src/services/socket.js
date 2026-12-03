
import { io } from "socket.io-client";
import { getToken } from "./api";

const SOCKET_URL = "https://nexora-ai-backend-dpum.onrender.com";

export const createSocketConnection = () => {
  const token = getToken();

  if (!token) {
    return null;
  }

  return io(SOCKET_URL, {
    auth: {
      token,
    },
    transports: ["websocket", "polling"],
    autoConnect: true,
  });
};
