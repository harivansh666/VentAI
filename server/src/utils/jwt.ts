import jwt from "jsonwebtoken";
import { type Response } from "express";
import { config } from "../config/config";

export const generateTokenAndSetCookie = (userId: number, res: Response) => {
  const token = jwt.sign({ userId }, config.jwtSecret, {
    expiresIn: "15d",
  });

  res.cookie("jwt", token, {
    maxAge: 15 * 24 * 60 * 60 * 1000, // MS
    httpOnly: true, // prevent XSS attacks cross-site scripting attacks
    sameSite: "strict", // CSRF attacks cross-site request forgery attacks
    secure: config.nodeEnv !== "development",
  });

  return token;
};
