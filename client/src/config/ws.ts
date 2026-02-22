import { io } from "socket.io-client";
export const socketConnection = () => {
  return io("http://localhost:3000");
};
