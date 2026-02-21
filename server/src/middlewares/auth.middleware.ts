import jwt from "jsonwebtoken";
import { type Request, type Response, type NextFunction } from "express";
import db from "../db/db";
import { users } from "../db/schema";
import { eq } from "drizzle-orm";

interface DecodedToken {
  userId: number;
}

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: any; // You can refine this with a proper user type
    }
  }
}

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies.jwt;

    if (!token) {
      return res
        .status(401)
        .json({ error: "Unauthorized - No Token Provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as DecodedToken;

    if (!decoded) {
      return res.status(401).json({ error: "Unauthorized - Invalid Token" });
    }

    const [user] = await db
      .select({
        id: users.id,
        nickname: users.nickname,
        email: users.email,
        avatar: users.avatar,
      })
      .from(users)
      .where(eq(users.id, decoded.userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    req.user = user.id;
    next();
  } catch (error: any) {
    console.log("Error in protect middleware", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
