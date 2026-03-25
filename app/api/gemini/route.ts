import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

type StoryboardRequest = {
  action: "storyboard";
  storyText: string;
};

type ImageRequest = {
  action: "panel-image";
  prompt: string;
};

type GeminiRequest = StoryboardRequest | ImageRequest;

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  let body: GeminiRequest;
  try {
    body = (await req.json()) as GeminiRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    if (body.action === "storyboard") {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `You are an expert Manga Storyboard Artist. Transform the following story into a 4-6 panel manga layout.
    
    Story: ${body.storyText}
    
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

      return NextResponse.json({ text: response.text ?? "{}" });
    }

    if (body.action === "panel-image") {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [
            {
              text: `High-quality modern manga panel, black and white, professional screentones, clean line art, dynamic composition: ${body.prompt}`,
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
        if (part.inlineData?.data) {
          return NextResponse.json({ imageUrl: `data:image/png;base64,${part.inlineData.data}` });
        }
      }

      return NextResponse.json({ error: "Failed to generate image" }, { status: 502 });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gemini request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
