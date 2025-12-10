import { Painting, PaintingData } from "./Painting";
import fs from "fs/promises";
import path from "path";

export class PaintingRepository {
  private paintings: Painting[] = [];
  private storagePath: string;

  constructor(storagePath: string = "./data") {
    this.storagePath = storagePath;
  }

  /**
   * 初始化存储库
   */
  async initialize(): Promise<void> {
    try {
      // 确保存储目录存在
      await fs.mkdir(this.storagePath, { recursive: true });

      // 尝试加载现有数据
      const dataPath = path.join(this.storagePath, "paintings.json");
      try {
        const data = await fs.readFile(dataPath, "utf8");
        const paintingsData: PaintingData[] = JSON.parse(data);
        this.paintings = paintingsData.map((p) => new Painting(p));
      } catch (err) {
        // 如果文件不存在或解析失败，初始化为空数组
        this.paintings = [];
      }
    } catch (error: any) {
      throw new Error(`初始化存储库失败: ${error.message}`);
    }
  }

  /**
   * 保存所有绘画数据到文件
   */
  private async saveToFile(): Promise<void> {
    try {
      const dataPath = path.join(this.storagePath, "paintings.json");
      await fs.writeFile(dataPath, JSON.stringify(this.paintings, null, 2));
    } catch (error: any) {
      throw new Error(`保存数据失败: ${error.message}`);
    }
  }

  /**
   * 添加新绘画
   * @param painting 绘画对象
   */
  async addPainting(painting: Painting): Promise<void> {
    this.paintings.push(painting);
    await this.saveToFile();
  }

  /**
   * 获取所有绘画
   * @returns Painting[] 绘画数组
   */
  getAllPaintings(): Painting[] {
    return [...this.paintings]; // 返回副本以防止外部修改
  }

  /**
   * 根据ID查找绘画
   * @param id 绘画ID
   * @returns Painting | undefined
   */
  findPaintingById(id: string): Painting | undefined {
    return this.paintings.find((p) => p.id === id);
  }

  /**
   * 根据哈希值查找绘画
   * @param hash 哈希值
   * @returns Painting | undefined
   */
  findPaintingByHash(hash: string): Painting | undefined {
    return this.paintings.find((p) => p.hash === hash);
  }

  /**
   * 查找最相似的绘画
   * @param hash 查询哈希值
   * @param similarityThreshold 相似度阈值
   * @returns { painting: Painting | null, similarity: number } 最相似的绘画和相似度
   */
  findMostSimilarPainting(
    hash: string,
    similarityThreshold: number = 90
  ): { painting: Painting | null; similarity: number } {
    let mostSimilar: Painting | null = null;
    let highestSimilarity = 0;

    // 这里简化实现，实际应该使用汉明距离计算相似度
    // 在这个简化的版本中，我们直接比较哈希值
    for (const painting of this.paintings) {
      // 在实际应用中，这里应该计算汉明距离并转换为相似度百分比
      // 这里我们简化处理，只做完全匹配检查
      if (painting.hash === hash) {
        return { painting, similarity: 100 };
      }
    }

    return { painting: mostSimilar, similarity: highestSimilarity };
  }
}
