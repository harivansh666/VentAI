import { type Request, type Response } from "express";
import db from "../db/db";
import { users } from "../db/schema";
import { ne } from "drizzle-orm";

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
