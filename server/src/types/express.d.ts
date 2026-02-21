import "express";

declare module "express-serve-static-core" {
  interface Request {
    user?: number; // ya string (jwt payload pe depend)
  }
}
