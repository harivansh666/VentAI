import { Router } from "express";
import { protect } from "../middlewares/auth.middleware";
import { getUsersForSidebar } from "../controllers/user.controller";

const router: Router = Router();

router.get("/", protect, getUsersForSidebar);

export default router;
