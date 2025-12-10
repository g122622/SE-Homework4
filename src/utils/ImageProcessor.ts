import sharp from "sharp";
import { createHash } from "crypto";

export class ImageProcessor {
  /**
   * 生成图像的感知哈希(pHash)
   * @param imagePath 图像路径
   * @returns Promise<string> 返回哈希值
   */
  static async generatePHash(imagePath: string): Promise<string> {
    try {
      // 调整图像大小为32x32并转换为灰度图
      const resizedImageBuffer = await sharp(imagePath)
        .resize(32, 32)
        .grayscale()
        .toBuffer();

      // 将图像数据转换为数组
      const pixels: number[] = [];
      for (let i = 0; i < resizedImageBuffer.length; i += 3) {
        // 对于灰度图，只需要一个通道的值
        pixels.push(resizedImageBuffer[i]);
      }

      // 计算平均值
      const average = pixels.reduce((sum, val) => sum + val, 0) / pixels.length;

      // 构建二进制字符串
      let binaryString = "";
      for (let i = 0; i < pixels.length; i++) {
        binaryString += pixels[i] >= average ? "1" : "0";
      }

      // 将二进制字符串转换为十六进制哈希
      let hexHash = "";
      for (let i = 0; i < binaryString.length; i += 4) {
        const chunk = binaryString.substr(i, 4);
        const decimal = parseInt(chunk, 2);
        hexHash += decimal.toString(16);
      }

      return hexHash;
    } catch (error: any) {
      throw new Error(`生成pHash失败: ${error.message}`);
    }
  }

  /**
   * 计算两个哈希值之间的汉明距离
   * @param hash1 第一个哈希值
   * @param hash2 第二个哈希值
   * @returns number 汉明距离
   */
  static calculateHammingDistance(hash1: string, hash2: string): number {
    // 将十六进制转换为二进制字符串
    const bin1 = parseInt(hash1, 16)
      .toString(2)
      .padStart(hash1.length * 4, "0");
    const bin2 = parseInt(hash2, 16)
      .toString(2)
      .padStart(hash2.length * 4, "0");

    // 计算不同位的数量
    let distance = 0;
    for (let i = 0; i < bin1.length; i++) {
      if (bin1[i] !== bin2[i]) {
        distance++;
      }
    }

    return distance;
  }

  /**
   * 计算相似度百分比
   * @param hammingDistance 汉明距离
   * @param hashLength 哈希长度（位数）
   * @returns number 相似度百分比
   */
  static calculateSimilarity(
    hammingDistance: number,
    hashLength: number
  ): number {
    return ((hashLength - hammingDistance) / hashLength) * 100;
  }
}
