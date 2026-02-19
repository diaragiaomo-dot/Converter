
export enum ImageFormat {
  PNG = 'image/png',
  JPEG = 'image/jpeg',
  WEBP = 'image/webp'
}

export interface ImageState {
  originalUrl: string | null;
  processedUrl: string | null;
  fileName: string;
  mimeType: string;
  width: number;
  height: number;
}

export interface ModificationOptions {
  format: ImageFormat;
  quality: number;
  scale: number;
  aiPrompt?: string;
}
