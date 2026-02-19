
import { ImageFormat } from '../types';

export const convertImage = (
  imageUrl: string, 
  format: ImageFormat, 
  quality: number, 
  scale: number
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error("Impossibile creare il contesto Canvas"));
        return;
      }

      const targetWidth = img.width * (scale / 100);
      const targetHeight = img.height * (scale / 100);

      canvas.width = targetWidth;
      canvas.height = targetHeight;
      
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      
      const dataUrl = canvas.toDataURL(format, quality / 100);
      resolve(dataUrl);
    };
    img.onerror = reject;
    img.src = imageUrl;
  });
};

export const getBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};
