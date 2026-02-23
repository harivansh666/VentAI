import { type Request, type Response } from "express";
import db from "../db/db";
import { messages, users } from "../db/schema";
import { ne, or, and, eq, asc } from "drizzle-orm";
import { getReceiverSocketIds, io } from "../sockets";

export const getUsersForSidebar = async (req: Request, res: Response) => {
  try {
    const loggedInUserId = req.user;

    const filteredUsers = await db
      .select({
        id: users.id,
        nickname: users.nickname,
        avatar: users.avatar,
      })
      .from(users)
      .where(ne(users.id, loggedInUserId));

    res.status(200).json(filteredUsers);
  } catch (error: any) {
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const messageSent = async (req: Request, res: Response) => {
  const senderId = req.user;
  const { content, receiverId } = req.body;

  if (!content) {
    return res.status(400).json({ error: "Message content required" });
  }
  try {
    const optimisticMessage = {
      content,
      senderId: Number(senderId),
      recipientId: Number(receiverId),
      isAI: false,
      createdAt: new Date(),
    };

    const receiverSocketIds = getReceiverSocketIds(receiverId);
    if (receiverSocketIds.length > 0) {
      io.to(receiverSocketIds).emit("new-message", optimisticMessage);
    }
    const senderSocketIds = getReceiverSocketIds(senderId.toString());
    if (senderSocketIds.length > 0) {
      io.to(senderSocketIds).emit("new-message", optimisticMessage);
    }

    db.insert(messages)
      .values({
        senderId: Number(senderId),
        recipientId: Number(receiverId),
        content,
      })
      .returning()
      .then(([saved]) => {
        if (receiverSocketIds.length > 0) {
          io.to(receiverSocketIds).emit("message-saved", saved);
        }
        if (senderSocketIds.length > 0) {
          io.to(senderSocketIds).emit("message-saved", saved);
        }
      })
      .catch((err) => {
        console.error("Background DB save failed:", err.message);
      });

    res.status(200).json(optimisticMessage);
  } catch (error: any) {
    console.error("Error in messageSent: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMessages = async (req: Request, res: Response) => {
  try {
    const { id: userToChatId } = req.params;
    const senderId = req.user;

    const chatMessages = await db
      .select()
      .from(messages)
      .where(
        or(
          and(
            eq(messages.senderId, senderId),
            eq(messages.recipientId, Number(userToChatId)),
          ),
          and(
            eq(messages.senderId, Number(userToChatId)),
            eq(messages.recipientId, senderId),
          ),
        ),
      )
      .orderBy(asc(messages.createdAt));

    res.status(200).json(chatMessages);
  } catch (error: any) {
    console.error("Error in getMessages: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
