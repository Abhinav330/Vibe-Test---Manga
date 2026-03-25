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

async function callGeminiProxy(payload: Record<string, unknown>) {
  const res = await fetch("/api/gemini", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok || data?.error) {
    throw new Error(data?.error || `Gemini proxy request failed (${res.status})`);
  }

  return data;
}

export async function generateStoryboard(storyText: string): Promise<Storyboard> {
  const data = await callGeminiProxy({
    action: "generateStoryboard",
    storyText,
  });

  return data.storyboard as Storyboard;
}

export async function generatePanelImage(prompt: string): Promise<string> {
  const data = await callGeminiProxy({
    action: "generatePanelImage",
    prompt,
  });

  return data.imageUrl as string;
}
