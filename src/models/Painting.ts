export interface PaintingData {
  id: string;
  title: string;
  author: string;
  registrationDate: Date;
  artworkType: string;
  imagePath: string;
  hash: string;
  width: number;
  height: number;
}

export class Painting {
  id: string;
  title: string;
  author: string;
  registrationDate: Date;
  artworkType: string;
  imagePath: string;
  hash: string;
  width: number;
  height: number;

  constructor(data: PaintingData) {
    this.id = data.id;
    this.title = data.title;
    this.author = data.author;
    this.registrationDate = data.registrationDate;
    this.artworkType = data.artworkType;
    this.imagePath = data.imagePath;
    this.hash = data.hash;
    this.width = data.width;
    this.height = data.height;
  }

  // 检查分辨率是否符合要求(至少800*600)
  isValidResolution(): boolean {
    return this.width >= 800 && this.height >= 600;
  }
}
