import { Server, Socket } from "socket.io";

export const setupSocketHandlers = (io: Server) => {
  io.on("connection", (socket: Socket) => {
    console.log(`👤 User connected: ${socket.id}`);

    // Join a room
    socket.on("join-room", (roomId: string) => {
      socket.join(roomId);
      console.log(`🚪 User ${socket.id} joined room ${roomId}`);
    });

    // Handle messages
    socket.on("send-message", (data: { roomId: string; content: string; sender: string }) => {
      console.log(`💬 Message in ${data.roomId}: ${data.content}`);
      
      // Broadcast to room
      io.to(data.roomId).emit("new-message", {
        ...data,
        id: Date.now().toString(),
        timestamp: new Date(),
      });
    });

    // Handle AI requests
    socket.on("ai-request", async (data: { content: string; personality: string }) => {
      console.log(`🤖 AI request: ${data.content} (${data.personality})`);
      // We will integrate LangChain here later
      socket.emit("ai-typing", true);
      
      // Placeholder response
      setTimeout(() => {
        socket.emit("ai-response", {
          id: Date.now().toString(),
          content: `(AI Placeholder) I heard you say: "${data.content}"`,
          sender: "VentBot",
          timestamp: new Date(),
          isAI: true,
          personality: data.personality,
        });
        socket.emit("ai-typing", false);
      }, 1000);
    });

    socket.on("disconnect", () => {
      console.log(`👋 User disconnected: ${socket.id}`);
    });
  });
};
