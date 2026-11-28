import { io } from "socket.io-client";

export const socket = io("https://chatapp-mht6.onrender.com", {
  autoConnect: false,
  withCredentials: true,
});