import type { Request, Response } from "express";
import { generateContentfun } from "../ai/aiChat";
import { messages } from "../db/schema";
import db from "../db/db";

export const aiChatController = async (req: Request, res: Response) => {
  try {
    const { prompt, personality, rooms } = req.body;
    const userId = req.user;

    // save user message
    await db.insert(messages).values({
      content: prompt,
      senderId: userId,
      isAI: false,
    });

    // 3. Call AI with History + System Prompt
    const aiResponse = await generateContentfun({
      prompt,
      personality: personality as "COMFORT" | "MENTOR" | "SAVAGE",
      rooms: rooms || "",
    });

    await db.insert(messages).values({
      content: aiResponse,
      personality: personality,
      isAI: true,
    });

    res
      .status(200)
      .json({ message: "Content generated successfully", aiResponse });
  } catch (error) {
    console.error("AI Chat Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const aiChatHistoryController = async (
  req: Request,
  res: Response,
): Promise<Response> => {
  try {
    const userId = req.user;
    console.log(userId);
    const chatMessages = await db.query.messages.findMany({
      where: (m, { eq }) => eq(m.senderId, userId as number),
      orderBy: (m, { desc }) => [desc(m.createdAt)],
    });
    console.log(chatMessages);
    return res.status(200).json({ messages: chatMessages });
  } catch (error) {
    console.error("AI Chat History Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
