
import { GoogleGenAI, Modality } from "@google/genai";
import type { UploadedImage, GeneratedImage } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateSingleImage(
  images: UploadedImage[], 
  prompt: string, 
  filename: string
): Promise<GeneratedImage | null> {
  try {
    const imageParts = images.map(image => ({
      inlineData: {
        data: image.base64,
        mimeType: image.mimeType,
      },
    }));
    
    const parts = [...imageParts, { text: prompt }];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts,
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const candidate = response.candidates?.[0];

    if (!candidate) {
      throw new Error("API 未返回有效的生成結果。");
    }

    if (candidate.finishReason && ['SAFETY', 'RECITATION', 'OTHER'].includes(candidate.finishReason)) {
      // FIX: Explicitly type reasonText as string to allow assignment of translated strings.
      let reasonText: string = candidate.finishReason;
      if (candidate.finishReason === 'SAFETY') reasonText = '安全設定';
      if (candidate.finishReason === 'RECITATION') reasonText = '引用問題';
      if (candidate.finishReason === 'OTHER') reasonText = '其他原因';
      throw new Error(`圖片生成因'${reasonText}'而終止。`);
    }

    if (candidate.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          return {
            id: self.crypto.randomUUID(),
            src: `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`,
            prompt: prompt,
            filename: filename,
            personCount: images.length,
          };
        }
      }
    }

    const textResponse = response.text?.trim();
    if (textResponse) {
      throw new Error(`模型返回了文字而非圖片: "${textResponse}"`);
    }

    throw new Error("模型未返回任何有效的圖片內容。");

  } catch (error) {
    console.error(`Error generating image for prompt "${prompt}":`, error);
        
    let userFriendlyMessage = "圖片生成時發生未知錯誤。";
    const promptDetails = (prompt.split('：')[1] || prompt).substring(0, 20);

    if (error instanceof Error && error.message) {
      let apiMessage = error.message;
      
      if (apiMessage.toLowerCase().includes('quota')) {
        userFriendlyMessage = "API 使用量已達上限。請檢查您的方案與用量，或稍後再試。";
      } else {
        // The SDK sometimes stringifies a JSON error object, sometimes with prefixes.
        try {
          const jsonMatch = apiMessage.match(/{.*}/);
          if (!jsonMatch) throw new Error("Not a JSON error");

          const parsedError = JSON.parse(jsonMatch[0]);
          if (parsedError.error) {
            const { code, status, message } = parsedError.error;
            
            if (code === 401 || status === 'UNAUTHENTICATED') {
              userFriendlyMessage = "API 金鑰驗證失敗。請檢查您的 API 金鑰是否正確、有效，且相關 API 服務已啟用。";
            } else if (code === 500 || status === 'UNKNOWN') {
              userFriendlyMessage = "模型暫時無法處理您的請求。這可能是因為指令過於複雜或伺服器暫時出錯。請嘗試簡化選項後再生成。";
            } else {
              userFriendlyMessage = `API 請求失敗: ${message || '未知 API 錯誤'}`;
            }
          }
        } catch (e) {
            // Not a parsable JSON error from Google, use a simplified version of the message.
            userFriendlyMessage = apiMessage.split('\n')[0];
        }
      }
    }

    throw new Error(`[${promptDetails}...] ${userFriendlyMessage}`);
  }
}


export async function generateExpressionImages(
  images: UploadedImage[],
  promptsWithFilenames: { prompt: string; filename: string }[],
  onImageGenerated: (image: GeneratedImage) => void
) {
  let successCount = 0;
  let firstError: Error | null = null;

  for (const { prompt, filename } of promptsWithFilenames) {
    try {
      const result = await generateSingleImage(images, prompt, filename);
      if (result) {
        onImageGenerated(result);
        successCount++;
      }
    } catch (err) {
      console.error(`Error during sequential generation for prompt "${prompt}":`, err);
      if (!firstError) {
        firstError = err instanceof Error ? err : new Error(String(err));
      }
    }
  }

  if (successCount === 0 && promptsWithFilenames.length > 0) {
    if (firstError) throw firstError;
    throw new Error("所有圖片生成均失敗，但未收到具體錯誤。請檢查您的提示詞或重試。");
  }
}
