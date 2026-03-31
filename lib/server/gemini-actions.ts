"use server";

import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function generateStoryboardAction(storyText: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `You are an expert Manga Storyboard Artist. Transform the following story into a 4-6 panel manga layout.
    
    Story: ${storyText}
    
    Art Style: Modern High-Quality Manga (clean line art, screentones, dynamic ink strokes).
    
    Output strictly in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            story_summary: { type: Type.STRING },
            panels: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  panel_number: { type: Type.INTEGER },
                  description: { type: Type.STRING },
                  dialogue: { type: Type.STRING },
                  image_prompt: { type: Type.STRING },
                },
                required: ["panel_number", "description", "dialogue", "image_prompt"],
              },
            },
          },
          required: ["story_summary", "panels"],
        },
      },
    });

    return {
      data: JSON.parse(response.text || "{}"),
      error: null as string | null,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[generateStoryboard] SDK error:", msg);
    return {
      data: null,
      error: msg,
    };
  }
}

export async function generatePanelImageAction(prompt: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            text: `High-quality modern manga panel, black and white, professional screentones, clean line art, dynamic composition: ${prompt}`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return {
          data: `data:image/png;base64,${part.inlineData.data}`,
          error: null as string | null,
        };
      }
    }

    return {
      data: null,
      error: "Failed to generate image",
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[generatePanelImage] SDK error:", msg);
    return {
      data: null,
      error: msg,
    };
  }
}
