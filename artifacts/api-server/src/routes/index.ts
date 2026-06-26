import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import servicesRouter from "./services";
import ordersRouter from "./orders";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";
import adminChatRouter from "./admin-chat";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/services", servicesRouter);
router.use("/orders", ordersRouter);
router.use("/dashboard", dashboardRouter);
router.use("/admin/chat", adminChatRouter);
router.use("/admin", adminRouter);
router.use("/chat", chatRouter);

export default router;
