import { Request, Response } from "express";
import { Painting } from "../models/Painting";
import { ImageProcessor } from "../utils/ImageProcessor";
import { PaintingRepository } from "../models/PaintingRepository";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

export const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    // 只允许图像文件
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("只允许上传图像文件!") as any);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB限制
  },
});

export class PaintingController {
  private repository: PaintingRepository;

  constructor(repository: PaintingRepository) {
    this.repository = repository;
  }

  /**
   * 处理绘画版权登记
   */
  async registerCopyright(req: Request, res: Response): Promise<void> {
    try {
      // 检查是否有文件上传
      if (!req.file) {
        res.status(400).json({
          success: false,
          message: "请上传绘画文件",
        });
        return;
      }

      // 获取表单数据
      const { title, author, artworkType } = req.body;

      // 验证必填字段
      if (!title || !author || !artworkType) {
        // 删除已上传的文件
        await fs.unlink(req.file.path).catch(() => {});

        res.status(400).json({
          success: false,
          message: "请填写所有必填信息",
        });
        return;
      }

      // 使用sharp获取图像尺寸
      const imageMetadata = await sharp(req.file.path).metadata();
      const { width, height } = imageMetadata;

      // 检查是否存在宽度和高度信息
      if (width === undefined || height === undefined) {
        // 删除已上传的文件
        await fs.unlink(req.file.path).catch(() => {});

        res.status(400).json({
          success: false,
          message: "无法读取图像尺寸信息",
        });
        return;
      }

      // 检查分辨率是否符合要求(至少800*600)
      if (width < 800 || height < 600) {
        // 删除已上传的文件
        await fs.unlink(req.file.path).catch(() => {});

        res.status(400).json({
          success: false,
          message: "图像分辨率不符合要求，至少需要800*600像素",
          details: { width, height },
        });
        return;
      }

      // 生成图像的pHash
      const hash = await ImageProcessor.generatePHash(req.file.path);

      // 检查是否与已有绘画重复
      const similarResult = this.repository.findMostSimilarPainting(hash);

      // 设置相似度阈值为90%
      const SIMILARITY_THRESHOLD = 90;

      if (
        similarResult.similarity >= SIMILARITY_THRESHOLD &&
        similarResult.painting
      ) {
        // 存在高度相似的绘画，拒绝登记
        // 删除已上传的文件
        await fs.unlink(req.file.path).catch(() => {});

        res.status(409).json({
          success: false,
          message: "检测到重复作品，版权登记被拒绝",
          duplicate: {
            id: similarResult.painting.id,
            title: similarResult.painting.title,
            author: similarResult.painting.author,
            similarity: similarResult.similarity,
          },
        });
        return;
      }

      // 创建新的绘画对象
      const newPainting = new Painting({
        id: uuidv4(),
        title,
        author,
        registrationDate: new Date(),
        artworkType,
        imagePath: req.file.path,
        hash,
        width: width!, // 使用非空断言操作符，因为我们已经验证过width不为undefined
        height: height!, // 使用非空断言操作符，因为我们已经验证过height不为undefined
      });

      // 保存到存储库
      await this.repository.addPainting(newPainting);

      // 返回成功响应
      res.status(201).json({
        success: true,
        message: "版权登记成功",
        painting: {
          id: newPainting.id,
          title: newPainting.title,
          author: newPainting.author,
          registrationDate: newPainting.registrationDate,
          artworkType: newPainting.artworkType,
          width: newPainting.width,
          height: newPainting.height,
          hash: newPainting.hash,
        },
      });
    } catch (error: any) {
      // 如果有文件已上传，删除它
      if (req.file) {
        await fs.unlink(req.file.path).catch(() => {});
      }

      console.error("版权登记错误:", error);
      res.status(500).json({
        success: false,
        message: "服务器内部错误",
        error: error.message,
      });
    }
  }

  /**
   * 获取所有已登记的绘画
   */
  async getAllPaintings(req: Request, res: Response): Promise<void> {
    try {
      const paintings = this.repository.getAllPaintings();
      res.json({
        success: true,
        paintings: paintings.map((p) => ({
          id: p.id,
          title: p.title,
          author: p.author,
          registrationDate: p.registrationDate,
          artworkType: p.artworkType,
          width: p.width,
          height: p.height,
        })),
      });
    } catch (error: any) {
      console.error("获取绘画列表错误:", error);
      res.status(500).json({
        success: false,
        message: "服务器内部错误",
        error: error.message,
      });
    }
  }
}
