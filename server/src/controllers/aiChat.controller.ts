import type { Request, Response } from "express";
import { generateContentfun } from "../ai/aiChat";
import { messages } from "../db/schema";
import db from "../db/db";

export const aiChatController = async (req: Request, res: Response) => {
  try {
    const { prompt, personality, rooms } = req.body;
    const userId = req.user;
    console.log(userId);
    // save user message
    await db.insert(messages).values({
      content: prompt,
      senderId: userId as number,
      userId: userId as number,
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
      userId: userId as number,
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
    console.log("Fetching history for userId:", userId);

    const chatMessages = await db.query.messages.findMany({
      where: (m, { eq, and, isNull }) =>
        and(eq(m.userId, userId as number), isNull(m.roomId)),
      orderBy: (m, { asc }) => [asc(m.createdAt)],
    });

    console.log("Found messages count:", chatMessages.length);
    return res.status(200).json({ messages: chatMessages });
  } catch (error) {
    console.error("AI Chat History Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
