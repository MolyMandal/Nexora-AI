
import { io } from "socket.io-client";
import { getToken } from "./api";

const SOCKET_URL = "http://localhost:5000";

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
