
import { GoogleGenAI } from "@google/genai";
import { StoryboardConfig, CameraShot, GeneratedFrame } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const buildPrompt = (config: StoryboardConfig, shot: CameraShot) => {
  return `
Professional Storyboard Frame. 
Character Consistency ID: ${config.character.slice(0, 10).toUpperCase()}

[SHOT TYPE]: ${shot}
[CHARACTER]: ${config.character}
[SCENE]: ${config.scene}
[CAMERA LENS]: ${config.lens}
[ASPECT RATIO]: ${config.ratio}
[VISUAL STYLE]: ${config.style}

Core Directives:
- Maintain identical facial features and character identity across all frames.
- High-end cinematic lighting and composition.
- Film still quality from a professional movie production.
- No text, no watermarks, no collage, no split screens.
- Use realistic textures and depth of field.
`;
};

export const generateStoryboardFrame = async (
  config: StoryboardConfig,
  shot: CameraShot
): Promise<GeneratedFrame> => {
  const ai = getAI();
  const prompt = buildPrompt(config, shot);
  
  const parts: any[] = [{ text: prompt }];
  
  if (config.referenceImage) {
    parts.unshift({
      inlineData: {
        mimeType: 'image/jpeg',
        data: config.referenceImage
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: config.ratio
        }
      }
    });

    const candidate = response.candidates?.[0];
    if (!candidate) throw new Error("No candidates returned from API");

    const imagePart = candidate.content.parts.find(p => p.inlineData);
    if (!imagePart || !imagePart.inlineData) {
      throw new Error("No image data found in response");
    }

    return {
      id: crypto.randomUUID(),
      imageUrl: `data:image/png;base64,${imagePart.inlineData.data}`,
      shotType: shot,
      timestamp: Date.now()
    };
  } catch (error) {
    console.error("Frame generation failed:", error);
    throw error;
  }
};
