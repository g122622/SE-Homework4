import express from "express";
import { PaintingRepository } from "../models/PaintingRepository";
import { PaintingController, upload } from "../controllers/PaintingController";

const router = express.Router();

// 初始化存储库
const repository = new PaintingRepository("./data");
repository.initialize().catch(console.error);

// 初始化控制器
const controller = new PaintingController(repository);

// 登记绘画版权
router.post("/register", upload.single("painting"), (req, res) => {
  controller.registerCopyright(req, res);
});

// 获取所有已登记的绘画
router.get("/", (req, res) => {
  controller.getAllPaintings(req, res);
});

export default router;
