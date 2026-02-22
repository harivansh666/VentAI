import express, { type Express } from "express";
import cors from "cors";
import { createServer, type Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import cookieParser from "cookie-parser";
import * as dotenv from "dotenv";

dotenv.config();

const app: Express = express();

// Middleware
app.use(
  cors({
    origin: "http://localhost:8080",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
import authRoutes from "./routes/auth.routes";
import aiChatRoutes from "./routes/aiChat.routes";
import userRoutes from "./routes/user.routes";

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api", aiChatRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

// app.use("/api/auth", authRoutes);
// app.use("/api/chat", chatRoutes);

const httpServer: HttpServer = createServer(app);
const io: SocketIOServer = new SocketIOServer(httpServer, {
  cors: {
    origin: "http://localhost:8080",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

export { app, httpServer, io };
