import { Server, Socket } from "socket.io";

export let io: Server;

// used to store online users.
const activeUsers = new Map<string, Set<string>>(); // userId -> socketId

// it will return a reciever socket id when we pass userId.
export const getReceiverSocketIds = (userId: string) => {
  const sockets = activeUsers.get(userId);
  return sockets ? Array.from(sockets) : [];
};

export const setupSocketHandlers = (ioInstance: Server) => {
  io = ioInstance;
  io.on("connection", (socket: Socket) => {
    console.log(`👤 User connected: ${socket.id}`);

    const userId = socket.handshake.query.userId as string;

    if (userId) {
      if (!activeUsers.has(userId)) {
        activeUsers.set(userId, new Set());
      }
      activeUsers.get(userId)?.add(socket.id);

      console.log(`👥 Active users: ${activeUsers.size}`);
    }

    io.emit("getOnlineUsers", Array.from(activeUsers.keys()));

    // Join a room
    socket.on("join-room", (roomId: string) => {
      socket.join(roomId);
      console.log(`🚪 User ${socket.id} joined room ${roomId}`);
    });

    // Handle messages
    socket.on(
      "send-message",
      (data: { roomId: string; content: string; sender: string }) => {
        console.log(`💬 Message in ${data.roomId}: ${data.content}`);

        // Broadcast to room
        io.to(data.roomId).emit("new-message", {
          ...data,
          id: Date.now().toString(),
          timestamp: new Date(),
        });
      },
    );

    // Handle typing indicator
    socket.on("typing", ({ receiverId }: { receiverId: string }) => {
      const receiverSockets = getReceiverSocketIds(receiverId);
      if (receiverSockets.length > 0) {
        io.to(receiverSockets).emit("user-typing", { senderId: userId });
      }
    });

    socket.on("stop-typing", ({ receiverId }: { receiverId: string }) => {
      const receiverSockets = getReceiverSocketIds(receiverId);
      if (receiverSockets.length > 0) {
        io.to(receiverSockets).emit("user-stop-typing", { senderId: userId });
      }
    });

    socket.on("disconnect", () => {
      console.log(`👋 User disconnected: ${socket.id}`);

      if (!userId) return;

      const userSockets = activeUsers.get(userId);

      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          activeUsers.delete(userId);
        }
      }

      io.emit("getOnlineUsers", Array.from(activeUsers.keys()));
    });
  });
};
