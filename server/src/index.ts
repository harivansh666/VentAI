import { httpServer, io } from "./app";
import { setupSocketHandlers } from "./sockets";

const PORT = process.env.PORT || 3000;

// Setup Sockets
setupSocketHandlers(io);

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`⚡ Socket.io ready`);
});
