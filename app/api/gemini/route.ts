import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

function getClient() {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  return new GoogleGenAI({ apiKey });
}

async function generateStoryboard(storyText: string) {
  const ai = getClient();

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

  return JSON.parse(response.text || "{}");
}

async function generatePanelImage(prompt: string) {
  const ai = getClient();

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
    if (part.inlineData?.data) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate image");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = body?.action;

    if (action === "generateStoryboard") {
      const storyboard = await generateStoryboard(String(body.storyText || ""));
      return NextResponse.json({ storyboard });
    }

    if (action === "generatePanelImage") {
      const imageUrl = await generatePanelImage(String(body.prompt || ""));
      return NextResponse.json({ imageUrl });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
