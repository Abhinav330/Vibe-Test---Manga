export interface Panel {
  panel_number: number;
  description: string;
  dialogue: string;
  image_prompt: string;
  image_url?: string;
}

export interface Storyboard {
  story_summary: string;
  panels: Panel[];
}

async function postGemini(body: Record<string, unknown>) {
  const response = await fetch("/api/gemini", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorMessage =
      data && typeof data.error === "string"
        ? data.error
        : `API error: ${response.status}`;
    throw new Error(errorMessage);
  }

  return data;
}

export async function generateStoryboard(storyText: string): Promise<Storyboard> {
  const data = await postGemini({ action: "storyboard", storyText });
  return JSON.parse((data?.text as string) || "{}");
}

export async function generatePanelImage(prompt: string): Promise<string> {
  const data = await postGemini({ action: "panel-image", prompt });
  if (typeof data?.imageUrl === "string") {
    return data.imageUrl;
  }
  throw new Error("Failed to generate image");
}
