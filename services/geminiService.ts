
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

export const editImageWithAI = async (base64Data: string, mimeType: string, prompt: string): Promise<string | null> => {
  if (!API_KEY) {
    console.error("API Key non trovata");
    return null;
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data.split(',')[1], // Remove the data:image/xxx;base64, part
              mimeType: mimeType,
            },
          },
          {
            text: `Modifica questa immagine seguendo queste istruzioni: ${prompt}. Restituisci l'immagine modificata.`,
          },
        ],
      },
    });

    if (!response.candidates || response.candidates.length === 0) return null;

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    return null;
  } catch (error) {
    console.error("Errore durante l'editing AI:", error);
    throw error;
  }
};
