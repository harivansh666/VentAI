import { Router } from "express";
import {
  aiChatController,
  aiChatHistoryController,
} from "../controllers/aiChat.controller";
import { protect } from "../middlewares/auth.middleware";

const router: Router = Router();

router.post("/ai-chat", protect, aiChatController);
router.get("/ai-history", protect, aiChatHistoryController);

export default router;
