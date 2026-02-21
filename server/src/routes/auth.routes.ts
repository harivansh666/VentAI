import { Router, type IRouter } from "express";
import { signup, login, logout } from "../controllers/auth.controller";

const router: IRouter = Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

export default router;
