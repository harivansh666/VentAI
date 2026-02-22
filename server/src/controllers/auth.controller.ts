import { type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import db from "../db/db";
import { users } from "../db/schema";
import { eq } from "drizzle-orm";
import { generateTokenAndSetCookie } from "../utils/jwt";

export const signup = async (req: Request, res: Response) => {
  try {
    const { nickname, email, password } = req.body;

    console.log(nickname, email, password);

    // if (!nickname || !email || !password) {
    //   return res.status(400).json({ error: "All fields are required" });
    // }

    // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // if (!emailRegex.test(email)) {
    //   return res.status(400).json({ error: "Invalid email format" });
    // }

    // if (password.length < 6) {
    //   return res
    //     .status(400)
    //     .json({ error: "Password must be at least 6 characters long" });
    // }

    const [existingUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email));

    console.log("existingUser", existingUser);
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [newUser] = await db
      .insert(users)
      .values({
        nickname,
        email,
        password: hashedPassword,
      })
      .returning();

    if (newUser) {
      generateTokenAndSetCookie(newUser.id, res);

      res.status(201).json({
        user: {
          id: newUser.id,
          nickname: newUser.nickname,
          email: newUser.email,
          avatar: newUser.avatar,
        },
      });
    } else {
      res.status(400).json({ error: "Invalid user data" });
    }
  } catch (error: any) {
    console.log("Error in signup controller", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const [user] = await db
      .select({
        id: users.id,
        password: users.password,
        nickname: users.nickname,
        email: users.email,
        avatar: users.avatar,
      })
      .from(users)
      .where(eq(users.email, email));

    console.log(user);

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user?.password || "",
    );

    if (!user || !isPasswordCorrect) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    generateTokenAndSetCookie(user.id, res);

    res.status(200).json({
      user: {
        id: user.id,
        nickname: user.nickname,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error: any) {
    console.log("Error in login controller", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    res.cookie("jwt", "", { maxAge: 0 });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error: any) {
    console.log("Error in logout controller", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
