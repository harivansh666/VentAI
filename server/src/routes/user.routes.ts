import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import {
  getUsersForSidebar,
  messageSent,
  getMessages,
} from "../controllers/user.controller";

const router: Router = Router();

router.get("/", protect, getUsersForSidebar);
router.get("/:id", protect, getMessages);
router.post("/message-sent", protect, messageSent);

export default router;
